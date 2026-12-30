/* Service worker: makes the itinerary work offline.
   - app files: network first (so updates arrive), cached copy when offline
   - photos, map fonts/sprites, vendor libraries: cache first (the UI uses the phone's system font)
   - the .pmtiles map: answers HTTP Range requests from the full file saved by "Save for offline",
     else from ranges cached as you browsed, else the network (and caches that range) */
const SHELL = "jp26-shell-v12";
const MEDIA = "jp26-media";
const RANGES = "jp26-ranges";
const SHELL_FILES = [
  "./", "index.html", "app.js", "cards.js", "style.css", "data.js", "manifest.webmanifest",
  "vendor/maplibre-gl.js", "vendor/maplibre-gl.css", "vendor/pmtiles.js", "vendor/basemaps.js", "vendor/marked.min.js", "vendor/ts-fsrs.umd.js",
  "icons/icon-192.png", "icons/apple-touch-icon.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("jp26-shell") && k !== SHELL).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function networkFirst(req) {
  const cache = await caches.open(SHELL);
  const key = req.mode === "navigate" ? "index.html" : req;
  const cached = await cache.match(key, { ignoreSearch: true });
  // no-cache: always revalidate with the server, so a stale HTTP-cache copy never masks a new deploy
  const net = fetch(req, { cache: "no-cache" }).then((res) => {
    if (res.ok) cache.put(key, res.clone());
    return res;
  });
  if (!cached) return net.catch(() => Response.error());
  // weak signal: don't wait more than 4 s for the network when we have a copy
  const timeout = new Promise((r) => setTimeout(() => r(cached), 4000));
  return Promise.race([net.catch(() => cached), timeout]);
}

async function cacheFirst(req) {
  const hit = (await (await caches.open(MEDIA)).match(req, { ignoreSearch: true })) || (await (await caches.open(SHELL)).match(req, { ignoreSearch: true }));
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") (await caches.open(MEDIA)).put(req, res.clone());
  return res;
}

// --- .pmtiles range requests
let full = null; // { url, blob } of the saved map file, kept in memory once read
async function fullFile(url) {
  if (full && full.url === url) return full.blob;
  // exact URL in the media cache only — cached ranges live under "?range=" keys in another cache
  const hit = await (await caches.open(MEDIA)).match(url);
  if (!hit) return null;
  full = { url, blob: await hit.blob() };
  return full.blob;
}
function parseRange(h, size) {
  const m = /bytes=(\d+)-(\d*)/.exec(h || "");
  if (!m) return null;
  const start = Number(m[1]);
  const end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  return [start, end];
}
async function rangeRequest(req) {
  const url = req.url.split("#")[0];
  const range = req.headers.get("Range");
  if (!range) return fetch(req);
  const blob = await fullFile(url);
  if (blob) {
    const [start, end] = parseRange(range, blob.size) || [0, blob.size - 1];
    return new Response(blob.slice(start, end + 1), { status: 206, headers: {
      "Content-Type": "application/octet-stream", "Content-Range": `bytes ${start}-${end}/${blob.size}`, "Content-Length": String(end - start + 1) } });
  }
  const key = `${url}?range=${encodeURIComponent(range)}`;
  const cache = await caches.open(RANGES);
  const hit = await cache.match(key);
  if (hit) {
    return new Response(hit.body, { status: 206, headers: {
      "Content-Type": "application/octet-stream", "Content-Range": hit.headers.get("X-Content-Range"), "Content-Length": hit.headers.get("Content-Length") } });
  }
  const res = await fetch(req);
  if (res.status === 206) {
    const buf = await res.clone().arrayBuffer();
    cache.put(key, new Response(buf, { headers: { "X-Content-Range": res.headers.get("Content-Range"), "Content-Length": String(buf.byteLength) } }));
  }
  // drop the ETag so the map library never sees two versions of the (dated, immutable) file disagree
  const h = new Headers(res.headers);
  h.delete("ETag");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.endsWith(".pmtiles")) return e.respondWith(rangeRequest(req));
    if (req.mode === "navigate" || /\/(index\.html|app\.js|cards\.js|style\.css|data\.js|manifest\.webmanifest)$/.test(url.pathname) || url.pathname.endsWith("/")) {
      return e.respondWith(networkFirst(req));
    }
    if (/\/(img|map|vendor|icons)\//.test(url.pathname)) return e.respondWith(cacheFirst(req));
    return;
  }
});
