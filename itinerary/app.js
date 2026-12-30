/* Visual itinerary — renders window.TRIP (built by build/build.py) with a MapLibre map.
   Routes: #all · #d3 · #d3/sensoji · #map/d3 · #doc · #prep · #basics · #cards · #cards/study
   Desktop: sidebar pages + map. Phones (≤ 860 px): full-screen pages, a tab bar, and a Map tab. */
(() => {
  const T = window.TRIP;
  const P = T.places;
  const YEN_PER_USD = T.yenPerUsd || 158;

  const TRIP_COLOR = "#dc3f2b"; // the whole trip in one colour; per-line colours only on a single day
  const DAY_COLORS = {
    d0: "#5c6f87", d1: "#2f4b6e", d2: "#b5432f", d3: "#6a4c93", d4: "#1b8a7a",
    d5: "#d07a12", d6: "#1450a0", d7: "#a12c4a", d8: "#4f7a2e", d9: "#9a5b13", d10: "#5c6f87",
  };
  // Line icons on a 24 px grid; stroked with currentColor (see .ic in style.css). "fill" ones are solid.
  const ICONS = {
    chevR: '<path d="m9.5 6 6 6-6 6"/>', chevL: '<path d="m14.5 6-6 6 6 6"/>', chevD: '<path d="m6 9.5 6 6 6-6"/>',
    route: '<circle cx="6" cy="18.5" r="2.5"/><circle cx="18" cy="5.5" r="2.5"/><path d="M8.5 18.5h8a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7h8"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    play: '<path class="f" d="M8 5.8v12.4a1 1 0 0 0 1.5.86l10.2-6.2a1 1 0 0 0 0-1.72L9.5 4.94A1 1 0 0 0 8 5.8z"/>',
    locate: '<path class="f" d="M20.2 3.8 3.9 10.6c-.8.3-.7 1.5.1 1.7l6.6 1.6 1.6 6.6c.2.8 1.4.9 1.7.1l6.8-16.3c.3-.6-.3-1.2-.9-.9z"/>',
    map: '<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13l-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    pin: '<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.4-2h4.6l1.4 2h1.8A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.4"/>',
    walk: '<circle cx="13.5" cy="4.3" r="1.7"/><path d="m9.5 21 2.3-6.2M11.8 14.8l2.7 2.4V21M11.8 14.8l1.5-6.3M13.3 8.5l-3.6 1.6-1.4 3M13.3 8.5l1.6 3.1 2.8 1"/>',
    train: '<rect x="5.5" y="3" width="13" height="14" rx="3.5"/><path d="M5.5 10.5h13M9 13.8h.01M15 13.8h.01M8.5 17l-2 4M15.5 17l2 4"/>',
    van: '<path d="M3.5 16.5V8.5A1.5 1.5 0 0 1 5 7h9.6a2 2 0 0 1 1.6.8l3.8 4.9v3.8a.5.5 0 0 1-.5.5h-1M3.5 16.5c0 .3.2.5.5.5h1M9 17h6M3.5 12h16.5"/><circle cx="7" cy="17" r="1.9"/><circle cx="17" cy="17" r="1.9"/>',
    bus: '<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11.5h14M8.5 14.8h.01M15.5 14.8h.01M7.5 18v2.5M16.5 18v2.5"/>',
    plane: '<path d="M12 2.8c.8 0 1.4.7 1.4 1.5v4.9l7.1 4.3v2l-7.1-2.1v4.2l2 1.6v1.6L12 20l-3.4.8v-1.6l2-1.6v-4.2l-7.1 2.1v-2l7.1-4.3V4.3c0-.8.6-1.5 1.4-1.5z"/>',
    sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.8v2M12 19.2v2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M2.8 12h2M19.2 12h2M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/>',
    sunrise: '<path d="M3.5 18.5h17M7.2 18.5a4.8 4.8 0 0 1 9.6 0M12 4.5v5M9.5 7 12 4.5 14.5 7M4.6 13.3l1.5.9M19.4 13.3l-1.5.9"/>',
    thermo: '<path d="M10 14.3V5a2 2 0 0 1 4 0v9.3a4 4 0 1 1-4 0z"/><path d="M12 10.5v6"/>',
    leaf: '<path d="M5 19c0-8.3 5.2-14 15-14 0 9.8-5.7 15-14 15"/><path d="m5 19 7.5-7.5"/>',
    yen: '<path d="m7 4 5 7 5-7M12 11v9M8 13.5h8M8 17h8"/>',
    bed: '<path d="M3 6v13M3 15h18M21 19v-6.5a2.5 2.5 0 0 0-2.5-2.5H11v5"/><circle cx="7" cy="11.5" r="1.8"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 14.8h3"/>',
    ticket: '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z"/><path d="M14.5 6v2M14.5 11v2M14.5 16v2"/>',
    hourglass: '<path d="M7.5 3.5h9M7.5 20.5h9M8.5 3.5V6c0 2 3.5 4 3.5 6s-3.5 4-3.5 6v2.5M15.5 3.5V6c0 2-3.5 4-3.5 6s3.5 4 3.5 6v2.5"/>',
    umbrella: '<path d="M3 12.5a9 9 0 0 1 18 0z"/><path d="M12 12.5v6a2 2 0 0 1-4 0M12 3.5v0"/>',
    sparkle: '<path d="M12 3.5c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/>',
    bulb: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2v.1h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17A2.5 2.5 0 0 1 4 14.5z"/>',
    bag: '<path d="M5.2 8h13.6l-1 12.5H6.2z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
    doc: '<path d="M7 3h7l4.5 4.5V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v4.5h4.5M9 13h6M9 16.5h6"/>',
    book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    ext: '<path d="M8 16 16 8M9.5 8H16v6.5"/>',
    directions: '<path d="M10.9 3.2a1.6 1.6 0 0 1 2.2 0l7.7 7.7a1.6 1.6 0 0 1 0 2.2l-7.7 7.7a1.6 1.6 0 0 1-2.2 0l-7.7-7.7a1.6 1.6 0 0 1 0-2.2z"/><path d="M9.5 14v-2a1 1 0 0 1 1-1h4.5M13 9l2 2-2 2"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
    torii: '<path d="M3.5 5.5c3.5.8 13.5.8 17 0M5 9.5h14M7 6.3V21M17 6.3V21M12 6.8v2.7"/>',
    bowl: '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0zM9 20.5h6M13.5 3l-2.5 6.5M18 3.5l-4.5 6"/>',
    mountain: '<path d="M2.5 19.5 9 8l3.3 5.6L15 9.5l6.5 10z"/><path d="m7.2 11.2 1.8.9 1.8-1"/>',
    copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 8.5V6.5A2.5 2.5 0 0 0 13 4H6.5A2.5 2.5 0 0 0 4 6.5V13a2.5 2.5 0 0 0 2.5 2.5h2"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
    checks: '<path d="m4 7 2 2 3.5-3.5M4 16l2 2 3.5-3.5M13 7.5h7M13 16.5h7"/>',
    cards: '<rect x="3.5" y="7" width="13" height="13.5" rx="2.5"/><path d="M7.5 7V5.5A2.5 2.5 0 0 1 10 3h8a2.5 2.5 0 0 1 2.5 2.5V15a2.5 2.5 0 0 1-2.5 2.5h-1.5"/>',
    speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    speakerOff: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
    undo: '<path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"/>',
    signal: '<path d="M5 19v-3M9.5 19v-6.5M14 19V9M18.5 19V5"/>',
    health: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M12 8v8M8 12h8"/>',
    alert: '<path d="M10.3 4.3 2.9 17.5A2 2 0 0 0 4.6 20.5h14.8a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4.5M12 17.2h.01"/>',
  };
  const icon = (name, cls = "") => `<svg class="ic${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.pin}</svg>`;
  const REGION = {
    journey: { ic: "plane", label: "Travel" }, tokyo: { ic: "pin", label: "Tokyo" }, fuji: { ic: "mountain", label: "Mt Fuji" },
    transfer: { ic: "train", label: "Tokyo → Kyoto" }, kyoto: { ic: "torii", label: "Kyoto" },
  };
  // Official-ish line colours so the map reads like a transit map.
  const LINE_COLORS = {
    "Tokyo Monorail": "#0e7fa8", "JR Keihin-Tohoku line": "#00a7db", "Tokyo Metro Ginza line": "#f39700",
    "JR Chuo-Sobu line": "#e3b900", "Tokaido Shinkansen (Nozomi)": "#1450a0", "JR Nara line": "#a07a3a",
    "Keihan main line": "#174a8b", "Karasuma subway line": "#2e8b57", "JR Sagano line": "#9c2b4a",
    "Randen Arashiyama line": "#6b3f8f", "Randen Kitano line": "#6b3f8f",
  };
  const MODE = {
    walk: { ic: "walk", color: "#5f4f43", label: "Walk", dash: "1 8", weight: 5 },
    train: { ic: "train", color: "#1450a0", label: "Train", dash: null, weight: 5 },
    car: { ic: "van", color: "#e2571d", label: "Tour van", dash: null, weight: 5 },
    bus: { ic: "bus", color: "#8a6d3b", label: "Bus / taxi", dash: "8 6", weight: 4 },
    flight: { ic: "plane", color: "#5c6f87", label: "Flight", dash: "10 8", weight: 2.5 },
  };
  const KIND_ICON = { airport: "plane", hotel: "bed", station: "train", temple: "torii", park: "leaf", shop: "bag", food: "bowl", sight: "camera" };
  const kindIcon = (p) => icon(KIND_ICON[p.kind] || "pin");
  const FACT_ROWS = [
    ["hours", "clock", "Hours"], ["cost", "yen", "Cost"], ["time", "hourglass", "Time to allow"], ["best_time", "sun", "Best time"],
    ["booking", "ticket", "Booking"], ["getting_there", "train", "Getting there"], ["payment", "card", "Paying"], ["closed", "calendar", "Closed"],
  ];
  const JAPAN = [[34.35, 135.1], [35.78, 139.95]];

  // ---------- helpers
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (sel, el = document) => el.querySelector(sel);
  const legColor = (leg) => (leg.mode === "train" && LINE_COLORS[leg.line]) || MODE[leg.mode].color;
  const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}` : `${m} min`);
  const fmtKm = (km) => (km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString());
  const dayNum = (d) => Number(d.date.slice(8));
  const dayById = (id) => T.days.find((d) => d.id === id);
  const usd = (jpy) => { const v = jpy / YEN_PER_USD; return "$" + (v < 20 ? v.toFixed(2) : Math.round(v).toLocaleString()); };
  const money = (jpy) => `${usd(jpy)} <span class="yen">¥${jpy.toLocaleString()}</span>`;
  const thumbOf = (o) => (o && (o.thumb || o.img)) || null;
  const gmPlace = (p) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.jp || p.name)}`;
  const gmLeg = (leg) => {
    const a = leg.geom[0], b = leg.geom[leg.geom.length - 1];
    const mode = { walk: "walking", train: "transit", bus: "transit", car: "driving" }[leg.mode] || "transit";
    return `https://www.google.com/maps/dir/?api=1&origin=${a[0]},${a[1]}&destination=${b[0]},${b[1]}&travelmode=${mode}`;
  };
  const stops = (items) => items.filter((i) => i.type === "stop");
  const photosOf = (p) => (p ? [p.img && { img: p.img, thumb: p.thumb, caption: p.caption || p.name, credit: p.credit }, ...(p.gallery || [])].filter(Boolean) : []);
  const stats = (items) => {
    const s = { walk: 0, train: 0, car: 0, bus: 0, flight: 0, walkMin: 0 };
    items.filter((i) => i.type === "leg").forEach((l) => { s[l.mode] += l.km; if (l.mode === "walk") s.walkMin += l.min; });
    return s;
  };
  const dayFares = (d) => d.items.filter((i) => i.type === "leg" && i.fare && i.fare.ic_jpy).reduce((a, l) => a + l.fare.ic_jpy, 0);
  const dayEntries = (d) => {
    const seen = new Set();
    return stops(d.items).reduce((a, s) => {
      const p = P[s.place];
      if (seen.has(s.place) || !p || p.entry_jpy == null) return a;
      seen.add(s.place);
      return a + p.entry_jpy;
    }, 0);
  };
  const mqMobile = matchMedia("(max-width: 860px)");
  const isMobile = () => mqMobile.matches;
  const safeTop = () => parseFloat(getComputedStyle($("#probe")).paddingTop) || 0; // env(safe-area-inset-top)
  const safeBottom = () => parseFloat(getComputedStyle($("#probe")).paddingBottom) || 0;
  const canHover = matchMedia("(hover: hover)").matches;
  const store = {
    get: (k) => { try { return JSON.parse(localStorage.getItem("jp26:" + k)); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem("jp26:" + k, JSON.stringify(v)); } catch { /* file:// may block storage */ } },
  };

  // Days with alternative routes (build/days/*.py `variants`). The build writes the default route into the day
  // itself; picking another copies that variant's fields over the day, so every view and the map follow it.
  const SWAP = ["title", "summary", "todo", "info", "focus", "items"];
  function applyVariant(d, id) {
    const v = d.variants.find((x) => x.id === id) || d.variants[0];
    SWAP.forEach((k) => { if (k in v) d[k] = v[k]; else delete d[k]; });
    d.variant = v.id;
  }
  T.days.forEach((d) => {
    if (!d.variants) return;
    SWAP.forEach((k) => { if (k in d) d.variants[0][k] = d[k]; });
    applyVariant(d, store.get("route:" + d.id));
  });
  const variantOf = (d) => d.variants && d.variants.find((v) => v.id === d.variant);

  // ---------- map: MapLibre on an offline-capable Protomaps basemap (tiles/japan-*.pmtiles, cut by build/maptiles.py)
  const ll = (pt) => [pt[1], pt[0]]; // data is [lat, lon]; MapLibre wants [lon, lat]
  const BASE = location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
  const darkMap = matchMedia("(prefers-color-scheme: dark)");
  const tilesUrl = BASE + (T.tiles || "tiles/japan.pmtiles");
  const pmProtocol = new pmtiles.Protocol();
  maplibregl.addProtocol("pmtiles", pmProtocol.tile);
  const OWN = new Set(); // ids of our overlay layers/sources, kept when the basemap style is swapped
  // warmer land and calmer water than the stock light flavor, to sit with the cream panel
  const WARM = { background: "#e6dfd2", earth: "#ece6da", water: "#a9d1dc" };
  function baseStyle() {
    const flavor = darkMap.matches ? "dark" : "light";
    return {
      version: 8,
      glyphs: BASE + "map/fonts/{fontstack}/{range}.pbf",
      sprite: BASE + "map/sprites/" + flavor,
      sources: { protomaps: { type: "vector", url: "pmtiles://" + tilesUrl, attribution: '<a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap</a> · <a href="https://protomaps.com" target="_blank">Protomaps</a> · routes OSRM' } },
      layers: basemaps.layers("protomaps", { ...basemaps.namedFlavor(flavor), ...(flavor === "light" ? WARM : {}) }, { lang: "en" }),
    };
  }
  const JAPAN_B = new maplibregl.LngLatBounds(ll(JAPAN[0]), ll(JAPAN[1]));
  const map = new maplibregl.Map({
    container: "map", style: baseStyle(), bounds: JAPAN_B, fitBoundsOptions: { padding: 20 },
    attributionControl: { compact: true }, maxPitch: 60, maxZoom: 18.5, minZoom: 4,
    localIdeographFontFamily: "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', 'Yu Gothic', sans-serif",
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true, showZoom: !isMobile() }), "top-right");
  map.touchZoomRotate.enableRotation();
  window.jpMap = map; // handy in the console
  // start with the credits folded into the "i" button
  map.once("load", () => map.getContainer().querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show"));
  // a few POI icons the basemap asks for aren't in the sprite; give it a blank one instead of a console warning
  map.on("styleimagemissing", (e) => { if (!map.hasImage(e.id)) map.addImage(e.id, { width: 1, height: 1, data: new Uint8Array(4) }); });
  const tilted = () => document.body.classList.toggle("map-rotated", Math.abs(map.getBearing()) > 0.5 || map.getPitch() > 0.5);
  map.on("rotate", tilted);
  map.on("pitch", tilted);
  darkMap.addEventListener("change", () => map.setStyle(baseStyle(), {
    transformStyle: (prev, next) => ({
      ...next,
      sources: { ...next.sources, ...Object.fromEntries(Object.entries(prev.sources).filter(([id]) => OWN.has(id))) },
      layers: [...next.layers, ...prev.layers.filter((l) => OWN.has(l.id))],
    }),
  }));

  // overlay state lives in plain objects; sync() pushes it into the style once the style is ready
  const fc = (features) => ({ type: "FeatureCollection", features });
  const overlay = { legs: fc([]), stations: fc([]), overview: fc([]), acc: fc([]) };
  let styleReady = false;
  function addSource(id, opts) { OWN.add(id); map.addSource(id, { type: "geojson", data: overlay[id], ...opts }); }
  function addLayer(l) { OWN.add(l.id); map.addLayer(l); }
  map.on("load", () => {
    addSource("acc", {});
    addLayer({ id: "acc", type: "fill", source: "acc", paint: { "fill-color": "#2f7cf6", "fill-opacity": 0.12 } });
    addSource("legs", { promoteId: "k" });
    const width = ["+", ["get", "w"], ["case", ["boolean", ["feature-state", "hl"], false], 4, ["boolean", ["feature-state", "focus"], false], 2.5, 0]];
    const opacity = ["case", ["boolean", ["feature-state", "dim"], false], 0.18, ["get", "o"]];
    addLayer({ id: "legs-casing", type: "line", source: "legs", filter: ["==", ["get", "casing"], true],
      layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#fff", "line-width": ["+", width, 4], "line-opacity": ["*", opacity, 0.9] } });
    for (const [id, dash] of [["solid", null], ["dot", [0, 1.7]], ["dash", [2, 1.5]]]) {
      addLayer({ id: "legs-" + id, type: "line", source: "legs", filter: ["==", ["get", "dash"], id],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": ["get", "color"], "line-width": width, "line-opacity": opacity, ...(dash ? { "line-dasharray": dash } : {}) } });
    }
    addLayer({ id: "legs-hit", type: "line", source: "legs", paint: { "line-color": "#000", "line-width": 18, "line-opacity": 0 } });
    addSource("stations", {});
    addLayer({ id: "stations", type: "circle", source: "stations", minzoom: 11,
      paint: { "circle-radius": 4.5, "circle-color": "#fff", "circle-stroke-color": ["get", "color"], "circle-stroke-width": 2.5 } });
    addSource("overview", { cluster: true, clusterRadius: 26, clusterMaxZoom: 12 });
    addLayer({ id: "ov-cluster", type: "circle", source: "overview", filter: ["has", "point_count"],
      paint: { "circle-radius": ["step", ["get", "point_count"], 12, 5, 15, 10, 18], "circle-color": "#2a2420", "circle-stroke-color": "#fff", "circle-stroke-width": 2.5 } });
    addLayer({ id: "ov-count", type: "symbol", source: "overview", filter: ["has", "point_count"],
      layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Medium"], "text-size": 12, "text-allow-overlap": true },
      paint: { "text-color": "#fff" } });
    addLayer({ id: "ov-point", type: "circle", source: "overview", filter: ["!", ["has", "point_count"]],
      paint: { "circle-radius": 7, "circle-color": ["get", "color"], "circle-stroke-color": "#fff", "circle-stroke-width": 2.5,
        "circle-opacity": ["case", ["boolean", ["feature-state", "dim"], false], 0.25, 1], "circle-stroke-opacity": ["case", ["boolean", ["feature-state", "dim"], false], 0.25, 1] } });
    styleReady = true;
    sync();
  });
  function sync() {
    if (!styleReady) return;
    for (const id of ["legs", "stations", "overview", "acc"]) map.getSource(id)?.setData(overlay[id]);
  }
  function setState(source, id, state) { if (styleReady && id != null) map.setFeatureState({ source, id }, state); }

  let markers = [];   // HTML markers on the map now
  let pins = {};      // key -> marker element (.pin)
  let legGeo = {};    // key -> leg item, for camera and info
  let drawn = null;   // what is on the map now ("all" or a day id)
  let route = { tab: "trip", day: "all", place: null };
  let trace = null;
  const tip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: "map-tip", offset: 14, maxWidth: "280px" });

  // size: "full" (photo pin) · "icon" (hotel/airport emoji)
  function pinEl(place, n, color, size = "full") {
    const t = size === "full" ? thumbOf(place) : null;
    const inner = t ? `<img src="${esc(t)}" alt="" loading="lazy">` : kindIcon(place);
    const el = document.createElement("div");
    el.className = "pin-wrap";
    el.innerHTML = `<div class="pin ${size}" style="--c:${color}"><div class="ring">${inner}</div>${n ? `<span class="badge">${n}</span>` : ""}</div>`;
    return el;
  }
  function addMarker(el, pt, onClick, tipHtml, offset) {
    const mk = new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat(ll(pt)).addTo(map);
    if (onClick) el.addEventListener("click", (e) => { e.stopPropagation(); onClick(); });
    if (canHover && tipHtml) {
      el.addEventListener("mouseenter", () => tip.setOffset(offset).setLngLat(ll(pt)).setHTML(tipHtml).addTo(map));
      el.addEventListener("mouseleave", () => tip.remove());
    }
    markers.push(mk);
    return mk;
  }

  function legFeature(it, k, opts = {}) {
    const m = MODE[it.mode];
    return { type: "Feature", properties: {
      k, color: opts.color || legColor(it), w: opts.weight || m.weight, o: opts.opacity ?? 0.95,
      dash: opts.dash !== undefined ? opts.dash : it.mode === "walk" ? "dot" : m.dash ? "dash" : "solid",
      casing: !opts.color && it.mode === "train",
    }, geometry: { type: "LineString", coordinates: it.geom.map(ll) } };
  }
  function drawLegs(items, key, opts = {}) {
    items.forEach((it, i) => {
      if (it.type !== "leg") return;
      const k = `${key}-${i}`;
      overlay.legs.features.push(legFeature(it, k, opts));
      legGeo[k] = it;
      if (!opts.color && it.mode === "train") {
        [[it.geom[0], it.aName], [it.geom.at(-1), it.bName]].forEach(([pt, name]) =>
          overlay.stations.features.push({ type: "Feature", properties: { color: legColor(it), name }, geometry: { type: "Point", coordinates: ll(pt) } }));
      }
    });
  }

  function drawStops(items, key, color) {
    let n = 0;
    const seen = new Set();
    items.forEach((it, i) => {
      if (it.type !== "stop") return;
      n += 1;
      const place = P[it.place];
      const el = pinEl(place, n, color, "full");
      addMarker(el, [place.lat, place.lon], () => (isMobile() && route.tab === "map" ? placeCard(key, it.place) : go(`#${key}/${it.place}`)), `<b>${esc(it.time)}</b> ${esc(place.name)}`, 26);
      const pin = el.firstElementChild;
      pins[`${key}-${i}`] = pin;
      pins[`${key}:${it.place}`] ??= pin;
      seen.add(it.place);
    });
    // hotels / airports a day starts or ends at without a stop of its own
    items.filter((it) => it.type === "leg").forEach((it) => {
      [it.a, it.b].forEach((id) => {
        const p = P[id];
        if (!p || seen.has(id) || !["hotel", "airport"].includes(p.kind)) return;
        seen.add(id);
        addMarker(pinEl(p, 0, "#2a2420", "icon"), [p.lat, p.lon], null, esc(p.name), 14);
      });
    });
  }

  // bounds helpers ([lat, lon] in, LngLatBounds out)
  function boundsOf(items) {
    const b = new maplibregl.LngLatBounds();
    items.forEach((it) => {
      if (it.type === "leg") it.geom.forEach((pt) => b.extend(ll(pt)));
      else b.extend(ll([P[it.place].lat, P[it.place].lon]));
    });
    return b;
  }
  const boundsOfPts = (pts) => pts.reduce((b, pt) => b.extend(ll(pt)), new maplibregl.LngLatBounds());
  function pad(b, f) {
    const sw = b.getSouthWest(), ne = b.getNorthEast();
    const dx = (ne.lng - sw.lng) * f || 0.002, dy = (ne.lat - sw.lat) * f || 0.002;
    return new maplibregl.LngLatBounds([sw.lng - dx, sw.lat - dy], [ne.lng + dx, ne.lat + dy]);
  }

  function drawAll() {
    if (drawn === "all") return;
    clearMap();
    T.days.forEach((d) => {
      drawLegs(d.items, d.id, { color: TRIP_COLOR, weight: d.id === "d0" || d.id === "d10" ? 2 : 3.5, opacity: 0.85, dash: d.items.some((i) => i.mode === "flight") ? "dash" : "solid" });
      const seen = new Set();
      stops(d.items).forEach((s) => {
        const p = P[s.place];
        if (seen.has(s.place)) return;
        seen.add(s.place);
        overlay.overview.features.push({ type: "Feature", id: overlay.overview.features.length,
          properties: { day: d.id, color: TRIP_COLOR, name: p.name, time: s.time, label: `${d.dow} ${dayNum(d)}` },
          geometry: { type: "Point", coordinates: ll([p.lat, p.lon]) } });
      });
    });
    sync();
    drawn = "all";
  }

  function drawDay(d) {
    if (drawn === d.id) return false;
    clearMap();
    drawLegs(d.items, d.id);
    drawStops(d.items, d.id, DAY_COLORS[d.id]);
    sync();
    drawn = d.id;
    return true;
  }

  // ---------- camera: keep what we show clear of the floating controls
  function visibleBox() {
    if (!isMobile()) return { top: 30, bottom: 30, left: 30, right: 60 };
    if (inlineMap) return { top: 26, bottom: 44, left: 26, right: 26 };
    const card = $("#mapcard");
    return { top: safeTop() + 112, bottom: tabbarH() + 20 + (card.hidden ? 0 : card.offsetHeight + 10), left: 24, right: 72 };
  }
  function fitView(bounds, maxZoom = 16, animate = true) {
    const v = visibleBox();
    const c = map.getContainer();
    if (v.top + v.bottom >= c.clientHeight - 40 || v.left + v.right >= c.clientWidth - 40) return;
    map.fitBounds(bounds, { padding: v, duration: animate ? 800 : 0, maxZoom, bearing: map.getBearing() });
  }
  function flyToPoint(pt, zoom, animate = true) {
    const v = visibleBox();
    const opts = { center: ll(pt), zoom, offset: [(v.left - v.right) / 2, (v.top - v.bottom) / 2] };
    if (animate) map.flyTo({ ...opts, duration: 800 }); else map.jumpTo({ center: opts.center, zoom });
  }

  function clearMap() {
    markers.forEach((m) => m.remove());
    markers = []; pins = {}; legGeo = {};
    overlay.legs = fc([]); overlay.stations = fc([]); overlay.overview = fc([]);
    tip.remove(); legPopup.remove(); hideMapCard();
    drawn = null;
    stopTrace();
    sync();
  }

  function highlight(k, on) {
    pins[k]?.classList.toggle("hl", on);
    if (legGeo[k]) setState("legs", k, { hl: on });
    document.querySelectorAll(`[data-k="${k}"]`).forEach((el) => el.classList.toggle("hl", on));
  }

  function markSelected(key) {
    document.querySelectorAll(".pin.sel").forEach((el) => { el.classList.remove("sel"); el.parentElement.style.zIndex = ""; });
    const pin = pins[key];
    if (pin) { pin.classList.add("sel"); pin.parentElement.style.zIndex = 5; }
  }

  // ---------- map interactions: legs (hover tooltip, tap card), overview clusters and dots, tap empty map → close the card
  const legPopup = new maplibregl.Popup({ closeButton: true, className: "map-leg", offset: 10, maxWidth: "290px" });
  function legInfo(it) {
    const m = MODE[it.mode];
    const fare = it.fare && it.fare.ic_jpy ? ` · ${usd(it.fare.ic_jpy)}` : "";
    return `<div class="li-h">${icon(m.ic)}<b>${esc(it.line || m.label)}</b></div>
      <div class="li-r">${esc(it.aName)} → ${esc(it.bName)}</div>
      <div class="li-r">${fmtMin(it.min)}${it.km >= 0.05 ? ` · ${fmtKm(it.km)} km` : ""}${fare}</div>
      ${it.note ? `<div class="li-n">${esc(it.note)}</div>` : ""}
      ${it.mode !== "flight" ? `<a class="gm" href="${gmLeg(it)}" target="_blank" rel="noopener">${icon("directions")}Directions in Google Maps</a>` : ""}`;
  }
  const HITS = ["legs-hit", "ov-point", "ov-cluster"];
  map.on("click", (e) => {
    const f = styleReady ? map.queryRenderedFeatures([[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]], { layers: HITS }) : [];
    const cl = f.find((x) => x.layer.id === "ov-cluster");
    const pt = f.find((x) => x.layer.id === "ov-point");
    const leg = f.find((x) => x.layer.id === "legs-hit");
    if (cl) {
      map.getSource("overview").getClusterExpansionZoom(cl.properties.cluster_id).then((z) => flyToPoint(ll(cl.geometry.coordinates), Math.min(z + 0.5, 15)));
    } else if (pt) {
      go((isMobile() ? "#map/" : "#") + pt.properties.day);
    } else if (leg && drawn !== "all") {
      const it = legGeo[leg.properties.k];
      if (!it) return;
      if (isMobile()) showLegCard(it, leg.properties.k);
      else legPopup.setLngLat(e.lngLat).setHTML(legInfo(it)).addTo(map);
    } else if (leg && drawn === "all") {
      go((isMobile() ? "#map/" : "#") + leg.properties.k.split("-")[0]);
    } else if (isMobile()) {
      hideMapCard();
      markSelected(null);
    }
  });
  // phones: route details as a card above the tab bar instead of a popup that can run off-screen
  let legCardK = null;
  function showLegCard(it, k) {
    hideMapCard();
    showMapCard(`<div class="map-leg">${legInfo(it)}</div>`);
    legCardK = k;
    highlight(k, true);
  }
  if (canHover) {
    let hovered = null;
    map.on("mousemove", (e) => {
      const f = styleReady ? map.queryRenderedFeatures(e.point, { layers: HITS }) : [];
      map.getCanvas().style.cursor = f.length ? "pointer" : "";
      const leg = f.find((x) => x.layer.id === "legs-hit");
      const pt = f.find((x) => x.layer.id === "ov-point");
      const k = leg && leg.properties.k;
      if (hovered && hovered !== k) { highlight(hovered, false); hovered = null; }
      if (pt) { tip.setOffset(10).setLngLat(e.lngLat).setHTML(`<b>${esc(pt.properties.label)}</b> ${esc(pt.properties.name)}`).addTo(map); return; }
      if (k && legGeo[k] && drawn !== "all") {
        const it = legGeo[k], m = MODE[it.mode];
        const fare = it.fare && it.fare.ic_jpy ? ` · ${usd(it.fare.ic_jpy)}` : "";
        tip.setOffset(12).setLngLat(e.lngLat).setHTML(`${icon(m.ic)} ${esc(it.line || m.label)} · ${fmtMin(it.min)} · ${fmtKm(it.km)} km${fare}`).addTo(map);
        if (hovered !== k) { highlight(k, true); hovered = k; }
        return;
      }
      if (!f.length && !document.querySelector(".pin-wrap:hover")) tip.remove();
    });
  }


  // ---------- my location: blue dot + accuracy circle + compass cone; button centres on me
  const me = { pos: null, marker: null, watch: null, heading: null, centred: false };
  function circle(lat, lon, m) {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * 2 * Math.PI;
      pts.push([lon + (m / (111320 * Math.cos((lat * Math.PI) / 180))) * Math.cos(a), lat + (m / 110540) * Math.sin(a)]);
    }
    return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [pts] } };
  }
  function showMe() {
    const { lat, lon, acc } = me.pos;
    if (!me.marker) {
      const el = document.createElement("div");
      el.className = "me";
      el.innerHTML = '<div class="cone"></div><div class="dot"></div>';
      me.marker = new maplibregl.Marker({ element: el, rotationAlignment: "map", pitchAlignment: "map" }).setLngLat([lon, lat]).addTo(map);
    }
    me.marker.setLngLat([lon, lat]);
    me.marker.getElement().classList.toggle("has-heading", me.heading != null);
    if (me.heading != null) me.marker.setRotation(me.heading);
    overlay.acc = fc(acc > 15 ? [circle(lat, lon, Math.min(acc, 2000))] : []);
    sync();
  }
  function onHeading(e) {
    const h = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null);
    if (h == null) return;
    me.heading = h;
    if (me.marker) { me.marker.setRotation(h); me.marker.getElement().classList.add("has-heading"); }
  }
  function toast(msg, ms = 3200) {
    const el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { el.hidden = true; }, ms);
  }
  function locate() {
    const btn = $("#locbtn");
    if (me.pos) { flyToPoint([me.pos.lat, me.pos.lon], Math.max(map.getZoom(), 15)); return; }
    if (!navigator.geolocation) { toast("Location isn't available in this browser."); return; }
    // iOS asks for compass access separately, and only from a tap
    if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission) {
      DeviceOrientationEvent.requestPermission().then((r) => { if (r === "granted") addEventListener("deviceorientation", onHeading); }).catch(() => {});
    } else {
      addEventListener("ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation", onHeading);
    }
    btn.classList.add("wait");
    me.watch = navigator.geolocation.watchPosition((p) => {
      me.pos = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy };
      if (p.coords.heading != null && !Number.isNaN(p.coords.heading) && p.coords.speed > 0.5) me.heading = p.coords.heading;
      btn.classList.remove("wait");
      btn.classList.add("on");
      showMe();
      if (!me.centred) { me.centred = true; flyToPoint([me.pos.lat, me.pos.lon], Math.max(map.getZoom(), 15)); }
      renderNext();
    }, (err) => {
      btn.classList.remove("wait", "on");
      navigator.geolocation.clearWatch(me.watch);
      me.watch = null;
      toast(err.code === 1 ? "Location is blocked — allow it for this site in your browser settings." : "Couldn't get your location. Try again outside.");
    }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
  }
  const distKm = (a, b) => {
    const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r), y = (b.lat - a.lat) * r;
    return Math.hypot(x, y) * 6371;
  };

  // ---------- next stop (only on the trip day itself, Japan time). ?now=2026-11-08T17:20 fakes the clock for testing
  const NOW_Q = new URLSearchParams(location.search).get("now");
  const toMin = (hhmm) => { const [h, m] = String(hhmm).split(":").map(Number); return h * 60 + (m || 0); };
  function jstNow() {
    if (NOW_Q) { const [date, t = "00:00"] = NOW_Q.split("T"); return { date, min: toMin(t) }; }
    const j = new Date(Date.now() + 9 * 3600000).toISOString();
    return { date: j.slice(0, 10), min: toMin(j.slice(11, 16)) };
  }
  const todayDay = () => T.days.find((d) => d.date === jstNow().date && d.region !== "journey");
  function nextStop(d) {
    const now = jstNow().min;
    const list = stops(d.items).map((s, n) => ({ ...s, n: n + 1, k: `${d.id}-${d.items.indexOf(s)}` })).filter((s) => /^\d\d:\d\d/.test(s.time));
    let cur = null;
    for (const s of list) if (toMin(s.time) <= now) cur = s;
    const next = list.find((s) => toMin(s.time) > now) || null;
    return { cur, next, now };
  }
  function renderNext() {
    const box = $("#nextcard");
    document.querySelectorAll(".pin.next").forEach((el) => el.classList.remove("next"));
    if (!box) return;
    const d = dayById(route.day);
    if (!d || d !== todayDay()) { box.hidden = true; return; }
    const { cur, next, now } = nextStop(d);
    const target = next || (d.sleep && P[d.sleep] ? { place: d.sleep, time: "", n: 0, k: null } : null);
    if (!target) { box.hidden = true; return; }
    const p = P[target.place];
    const mins = next ? toMin(next.time) - now : null;
    const far = me.pos ? distKm(me.pos, p) : null;
    const mode = far != null && far < 1.6 ? "walking" : "transit";
    const dir = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=${mode}`;
    const dist = far == null ? "" : far < 1 ? ` · ${Math.round(far * 100) * 10} m from you` : ` · ${far.toFixed(1)} km from you`;
    box.hidden = false;
    const t = thumbOf(p);
    box.innerHTML = `
      <div class="nx-k"><i></i>${next ? "Up next" : "Done for today, back to"}${mins != null ? ` · ${next.time}, ${mins <= 1 ? "now" : `in ${fmtMin(mins)}`}` : ""}</div>
      <a class="nx-p" href="${target.n ? `#${d.id}/${target.place}` : dir}">${t ? `<img src="${esc(t)}" alt="">` : `<span class="mc-ph">${icon("bed")}</span>`}
        <span class="rb"><span class="rt">${esc(p.name)}</span>${cur && next ? `<span class="rs">Now: ${esc(short(P[cur.place]))}, since ${esc(cur.time)}</span>` : ""}</span></a>
      <a class="btn primary wide" href="${dir}" target="_blank" rel="noopener">${icon("directions")}Directions${esc(dist)}</a>`;
    if (target.k) pins[target.k]?.classList.add("next");
  }
  setInterval(() => { if (route.tab === "trip" && route.day !== "all" && !route.place) renderNext(); }, 60000);

  // ---------- desktop: as the plan scrolls, the stop at the top of the list lights up on the map
  let scrollHl = null;
  function syncScroll() {
    if (isMobile() || route.tab !== "trip" || route.day === "all" || route.place) return;
    const panel = $("#panel");
    const line = panel.getBoundingClientRect().top + $("#navbar").offsetHeight + 120;
    let cur = null;
    for (const r of document.querySelectorAll("#view .sched > .stop")) { if (r.getBoundingClientRect().top <= line) cur = r; else break; }
    const k = cur && panel.scrollTop > 200 ? cur.dataset.k : null;
    if (k === scrollHl) return;
    if (scrollHl) pins[scrollHl]?.classList.remove("scroll");
    scrollHl = k;
    if (!k || !pins[k]) return;
    pins[k].classList.add("scroll");
    const p = P[cur.dataset.place];
    if (!map.getBounds().contains([p.lon, p.lat])) map.easeTo({ center: [p.lon, p.lat], duration: 600 });
  }


  // ---------- offline: service worker (sw.js) + "Save for offline" (map file, photos, fonts)
  const canOffline = "serviceWorker" in navigator && "caches" in window && location.protocol !== "file:";
  if (canOffline) navigator.serviceWorker.register("sw.js").catch(() => {});
  const GLYPHS = ["0-255", "256-511", "8192-8447", "12288-12543", "65280-65535"];
  function offlineUrls(gallery) {
    const u = new Set([tilesUrl]);
    ["Noto Sans Regular", "Noto Sans Medium", "Noto Sans Italic"].forEach((f) => GLYPHS.forEach((r) => u.add(`${BASE}map/fonts/${encodeURIComponent(f)}/${r}.pbf`)));
    ["light", "dark"].forEach((f) => ["", "@2x"].forEach((x) => ["json", "png"].forEach((e) => u.add(`${BASE}map/sprites/${f}${x}.${e}`))));
    Object.values(P).forEach((p) => {
      [p.img, p.thumb].forEach((x) => x && u.add(BASE + x));
      (p.gallery || []).forEach((g) => { if (g.thumb) u.add(BASE + g.thumb); if (gallery && g.img) u.add(BASE + g.img); });
    });
    T.days.forEach((d) => { if (d.heroImg) [d.heroImg.img, d.heroImg.thumb].forEach((x) => x && u.add(BASE + x)); });
    return [...u];
  }
  async function saveOffline(gallery) {
    const btn = $("#offsave"), stat = $("#offstat");
    btn.disabled = true;
    try {
      if (navigator.storage?.persist) await navigator.storage.persist();
      const cache = await caches.open("jp26-media");
      const urls = offlineUrls(gallery); // the UI uses the phone's own fonts, so nothing to fetch from Google
      let done = 0, failed = 0;
      const queue = urls.slice();
      const worker = async () => {
        while (queue.length) {
          const url = queue.shift();
          try {
            if (!(await cache.match(url))) {
              const r = await fetch(url, { mode: url.startsWith(location.origin) ? "same-origin" : "cors", credentials: "same-origin" });
              if (!r.ok) throw new Error(r.status);
              await cache.put(url, r);
            }
          } catch { failed += 1; }
          done += 1;
          stat.textContent = `Saving… ${done} / ${urls.length}${url === tilesUrl ? " (map)" : ""}`;
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
      const est = navigator.storage?.estimate ? await navigator.storage.estimate() : null;
      store.set("offline", { at: new Date().toISOString().slice(0, 10), gallery, failed });
      stat.textContent = failed ? `Saved, but ${failed} file${failed === 1 ? "" : "s"} failed — try again on Wi-Fi.` : `Saved for offline${est ? ` · ${Math.round(est.usage / 1e6)} MB on this device` : ""}.`;
    } catch (e) {
      stat.textContent = "Couldn't save: " + (e.message || e);
    }
    btn.disabled = false;
  }
  function offlineCard() {
    if (!canOffline) return `<div class="group">${row({ ic: "download", title: "Offline", sub: "Open the site over the internet (not as a local file) to save it for offline use." })}</div>`;
    const s = store.get("offline");
    const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    return `<div class="group offline">
      ${row({ ic: "download", title: "Use it offline", sub: `Saves the app, every day's map and the photos on this phone (about 110 MB).${standalone ? "" : " Then add it to your Home Screen (Share → Add to Home Screen)."}` })}
      <label class="row toggle"><span class="rb"><span class="rt">Full-size gallery photos</span><span class="rs">+85 MB</span></span><input type="checkbox" class="sw" id="offgal"${s && s.gallery ? " checked" : ""}></label>
      <div class="row"><button class="btn primary" id="offsave" type="button">${s ? "Update offline copy" : "Save for offline"}</button><span id="offstat" class="rs">${s ? `Last saved ${esc(s.at)}${s.failed ? ` (${s.failed} failed)` : ""}` : ""}</span></div></div>`;
  }
  document.addEventListener("click", (e) => { if (e.target.id === "offsave") saveOffline($("#offgal").checked); });

  // ---------- layout. Phones: full-screen pages with a tab bar; the one map lives in the Map tab and moves into
  // small previews on pages. Desktop: sidebar pages + the map beside them.
  const app = $("#app");
  const mapwrap = $("#mapwrap");
  let inlineMap = false;
  function mountMap(slot) {
    inlineMap = !!slot;
    mapwrap.classList.toggle("inline", inlineMap);
    const target = slot || app;
    if (mapwrap.parentElement !== target) target.appendChild(mapwrap);
    map.resize();
  }
  // take the map out of the page before the page is replaced
  function parkMap() { if (mapwrap.parentElement !== app) mountMap(null); }
  const scroller = () => (isMobile() ? document.scrollingElement : $("#panel"));
  const tabbarH = () => $("#tabbar").offsetHeight;

  const TABS = [
    { id: "trip", label: "Plan", ic: "calendar", root: "#all" },
    { id: "map", label: "Map", ic: "map", root: "#map" },
    { id: "prep", label: "Prep", ic: "checks", root: "#prep" },
    { id: "basics", label: "Guide", ic: "book", root: "#basics" },
    { id: "cards", label: "Cards", ic: "cards", root: "#cards" },
    { id: "doc", label: "Doc", ic: "doc", root: "#doc" },
  ];
  const lastHash = Object.fromEntries(TABS.map((t) => [t.id, t.root]));
  let mapDay = "all";
  function renderTabbar() {
    const bar = $("#tabbar");
    bar.innerHTML = TABS.map((t) => `<a href="${t.root}" data-tab="${t.id}">${icon(t.ic)}<span>${t.label}</span></a>`).join("");
    bar.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (!a) return;
      e.preventDefault();
      const t = a.dataset.tab, root = TABS.find((x) => x.id === t).root;
      if (t === "map") return go("#map/" + (route.tab === "trip" ? route.day : mapDay));
      if (t !== route.tab) return go(lastHash[t]);
      // the current tab again: back to its first page, or to the top when already there
      if (location.hash === root || (!location.hash && t === "trip")) scroller().scrollTo({ top: 0, behavior: "smooth" });
      else go(root);
    });
  }
  function setTabbar() {
    document.querySelectorAll("#tabbar a").forEach((a) => {
      a.setAttribute("aria-current", String(a.dataset.tab === route.tab));
      if (a.dataset.tab !== "map") a.setAttribute("href", lastHash[a.dataset.tab]);
    });
  }

  // nav bar: back button, a title that appears once the large title scrolls away, actions on the right
  function setBar({ back, title = "", right = "", over = false }) {
    const nb = $("#navbar");
    nb.classList.toggle("over", over);
    nb.classList.remove("solid");
    nb.innerHTML = `<div class="nb-l">${back ? `<a class="nb-back" href="${back.href}" aria-label="Back to ${esc(back.label)}">${icon("chevL")}<span>${esc(back.label)}</span></a>` : ""}</div>
      <div class="nb-t">${esc(title)}</div><div class="nb-r">${right}</div>`;
  }
  const barBtn = (href, ic, label) => (href ? `<a class="nb-btn" href="${href}" aria-label="${label}">${icon(ic)}</a>` : `<span class="nb-btn off" aria-hidden="true">${icon(ic)}</span>`);
  function onScroll() {
    const nb = $("#navbar");
    const y = scroller().scrollTop;
    const navBottom = nb.getBoundingClientRect().bottom;
    const lt = $("#view .lt"), cover = $("#view .cover");
    nb.classList.toggle("scrolled", y > 2);
    nb.classList.toggle("titled", lt ? lt.getBoundingClientRect().bottom < navBottom : y > 2);
    if (cover) nb.classList.toggle("solid", cover.getBoundingClientRect().bottom < navBottom + 1);
    syncScroll();
  }
  let scrollRaf = 0;
  const queueScroll = () => { cancelAnimationFrame(scrollRaf); scrollRaf = requestAnimationFrame(onScroll); };
  window.addEventListener("scroll", queueScroll, { passive: true });
  $("#panel").addEventListener("scroll", queueScroll, { passive: true });

  // a map preview inside a page (phones): tapping it opens the Map tab
  const mapCard = (href, label = "Open map") =>
    `<a class="mapcard" href="${href}" aria-label="${esc(label)}"><div class="mapslot"></div><span class="mapcard-hit"></span><span class="mapcard-pill">${icon("map")}${esc(label)}</span></a>`;

  // grouped list helpers
  const row = ({ ic, title, sub, meta, href, trail = "", cls = "", attrs = "" }) => {
    const tag = href ? "a" : "div";
    return `<${tag} class="row${cls ? " " + cls : ""}"${href ? ` href="${href}"` : ""}${attrs}>${ic ? `<span class="ri">${icon(ic)}</span>` : ""}
      <span class="rb">${title ? `<span class="rt">${title}</span>` : ""}${sub ? `<span class="rs">${sub}</span>` : ""}${meta ? `<span class="rm">${meta}</span>` : ""}</span>${trail}</${tag}>`;
  };
  const chev = icon("chevR", "chev");
  const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "");
  const groupOf = (title, rows, note = "") => (rows.length ? `${title ? `<h2 class="sh">${title}</h2>` : ""}<div class="group">${rows.join("")}</div>${note}` : "");
  const head = ({ eyebrow, title, lede }) => `<header class="head">${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ""}<h1 class="lt">${esc(title)}</h1>${lede ? `<p class="lede">${lede}</p>` : ""}</header>`;
  const short = (p) => p.short || p.name.split(" (")[0];

  function countdown() {
    const days = Math.ceil((new Date("2026-11-07T22:50:00+05:00") - Date.now()) / 86400000);
    if (days > 0) return `<b>${days} day${days === 1 ? "" : "s"}</b> to go`;
    if (Date.now() < new Date("2026-11-17T13:10:00+05:00")) return "<b>On the trip</b>";
    return "Trip done";
  }

  // ---------- views: trip overview
  const groupName = (d, i) => (d.region === "journey" ? (i === 0 ? "Getting there" : "Going home") : ["tokyo", "fuji"].includes(d.region) ? "Tokyo" : "Kyoto");
  function renderTrip() {
    const v = $("#view");
    const japanDays = T.days.filter((d) => d.region !== "journey");
    const walk = T.days.reduce((a, d) => a + stats(d.items).walk, 0);
    const placesN = new Set(T.days.flatMap((d) => stops(d.items).map((s) => s.place)).filter((id) => !["airport", "hotel", "station"].includes(P[id].kind))).size;
    const td = todayDay();
    const groups = [];
    T.days.forEach((d, i) => {
      const name = groupName(d, i);
      if (!groups.length || groups.at(-1).name !== name) groups.push({ name, days: [] });
      groups.at(-1).days.push(d);
    });
    setBar({ title: "Japan" });
    v.innerHTML = `
      ${head({ eyebrow: "7 – 17 November 2026", title: "Japan", lede: `Tokyo, Mt Fuji and Kyoto in autumn leaves · ${countdown()}` })}
      ${td ? `<div class="group today">${row({ ic: "pin", title: `Today · ${esc(td.title)}`, sub: `${td.dow} ${dayNum(td)} Nov`, href: `#${td.id}`, trail: chev })}</div>` : ""}
      ${isMobile() ? mapCard("#map/all", "Whole trip on the map") : ""}
      <div class="tally"><div><b>${japanDays.length}</b><span>days in Japan</span></div><div><b>${placesN}</b><span>places</span></div><div><b>${Math.round(walk)}</b><span>km on foot</span></div></div>
      ${groups.map((g) => {
        const hotel = g.days.map((d) => d.sleep && P[d.sleep]).find((p) => p && p.kind === "hotel");
        const nights = hotel ? g.days.filter((d) => d.sleep && P[d.sleep] === hotel).length : 0;
        return `<h2 class="sh">${esc(g.name)}${hotel ? `<small>${esc(short(hotel))} · ${nights} night${nights === 1 ? "" : "s"}</small>` : ""}</h2>
          <div class="group">${g.days.map(dayRow).join("")}</div>`;
      }).join("")}`;
    v.querySelectorAll(".dayrow").forEach((c) => {
      c.addEventListener("mouseenter", () => focusDayOnMap(c.dataset.day, true));
      c.addEventListener("mouseleave", () => focusDayOnMap(c.dataset.day, false));
    });
  }

  function dayRow(d) {
    const ph = dayPhotos(d, 1)[0];
    const s = stats(d.items);
    const names = stops(d.items).map((x) => P[x.place]).filter((p) => !["airport", "hotel", "station"].includes(p.kind)).map(short);
    const meta = [variantOf(d) && `${esc(variantOf(d).label)} · ${d.variants.length} routes`, s.walk && `${s.walk.toFixed(1)} km walk`, s.flight && `${fmtKm(s.flight)} km flying`, d.info && d.info.weather && `${d.info.weather.high_c}° / ${d.info.weather.low_c}°`].filter(Boolean).join(" · ");
    const today = todayDay() === d;
    return `<a class="row dayrow" href="#${d.id}" data-day="${d.id}">
      <span class="date${today ? " today" : ""}"><small>${d.dow}</small><b>${dayNum(d)}</b></span>
      <span class="rb"><span class="rt">${esc(d.title)}</span>${names.length ? `<span class="rs">${esc(names.join(" · "))}</span>` : ""}${meta ? `<span class="rm">${meta}</span>` : ""}</span>
      ${ph ? `<img class="rimg" src="${esc(thumbOf(ph))}" alt="" loading="lazy">` : `<span class="rimg ph">${icon(REGION[d.region]?.ic)}</span>`}</a>`;
  }

  function dayPhotos(d, n) {
    const out = [];
    if (d.heroImg) out.push(d.heroImg);
    stops(d.items).forEach((s) => { const p = P[s.place]; if (p && p.img && !out.some((o) => o.img === p.img)) out.push({ ...p, caption: p.name }); });
    return out.slice(0, n);
  }

  function focusDayOnMap(id, on) {
    if (drawn !== "all") return;
    overlay.legs.features.forEach((f) => {
      const mine = f.properties.k.startsWith(id + "-");
      setState("legs", f.properties.k, { dim: on && !mine, focus: on && mine });
    });
    overlay.overview.features.forEach((f) => setState("overview", f.id, { dim: on && f.properties.day !== id }));
  }

  // ---------- views: day
  function renderDay(d) {
    const v = $("#view");
    const idx = T.days.indexOf(d);
    const prevD = T.days[idx - 1], nextD = T.days[idx + 1];
    const ph = dayPhotos(d, 8);
    const s = stats(d.items);
    const info = d.info || {};
    const fares = dayFares(d), entries = dayEntries(d);
    const sleep = d.sleep ? P[d.sleep] : null;

    const metrics = [];
    if (info.weather) metrics.push(["thermo", "Weather", `${info.weather.high_c}° / ${info.weather.low_c}°`, info.weather.rain_note || "November average"]);
    if (d.sun) metrics.push(["sunrise", "Daylight", `${d.sun.rise}–${d.sun.set}`, `${d.sun.daylight} of light`]);
    if (s.walk) metrics.push(["walk", "Walking", `${s.walk.toFixed(1)} km`, `≈${Math.round(s.walk * 1350).toLocaleString()} steps · ${fmtMin(s.walkMin)}`]);
    if (fares || entries) metrics.push(["yen", "Spend", `≈ ${usd(fares + entries)}`, [fares && `${usd(fares)} trains`, entries && `${usd(entries)} entry`].filter(Boolean).join(" + ") + ", plus food"]);

    const todos = [
      ...(d.todo || []).map((t, i) => ({ id: `${d.id}${d.variant && d.variant !== d.variants[0].id ? "~" + d.variant : ""}:t${i}`, text: t.text || t, when: t.when })),
      ...(info.bookings || []).map((b, i) => ({ id: `${d.id}:b${i}`, text: b.what, when: b.when_to_book, more: [b.status_hint, b.how].filter(Boolean) })),
    ];
    const know = [
      info.foliage && row({ ic: "leaf", title: "Autumn leaves", sub: esc(info.foliage) }),
      sleep && row({ ic: "bed", title: "Tonight", sub: esc(sleep.name) }),
      d.tour && row({ ic: "van", title: "Tour", sub: linkText(d.tour) }),
      info.rain_plan && row({ ic: "umbrella", title: "If it rains", sub: esc(info.rain_plan) }),
      info.cash && row({ ic: "yen", title: "Cash today", sub: esc(info.cash) }),
      (info.hours_check || []).length && `<details class="row-d"><summary class="row">${`<span class="ri">${icon("clock")}</span>`}<span class="rb"><span class="rt">Opening hours checked</span><span class="rs">${info.hours_check.length} notes against this plan</span></span>${icon("chevD", "chev")}</summary>
        <ul class="notes">${info.hours_check.map((w) => `<li>${linkText(w)}</li>`).join("")}</ul></details>`,
      ...(d.doc || []).map((t) => row({ ic: "book", title: esc(t.replace(/^[^\p{L}\p{N}]+/u, "").replace(/^\d+\.\s*/, "")), sub: "From the trip doc", href: `#doc/${encodeURIComponent(slug(t))}`, trail: chev })),
    ].filter(Boolean);

    setBar({
      back: { href: "#all", label: "Days" }, title: `${d.dow} ${dayNum(d)} Nov`,
      right: barBtn(prevD && `#${prevD.id}`, "chevL", "Previous day") + barBtn(nextD && `#${nextD.id}`, "chevR", "Next day"),
    });
    v.innerHTML = `
      ${head({ eyebrow: `${d.dow} ${dayNum(d)} November · Day ${idx} of ${T.days.length - 1} · ${REGION[d.region]?.label || ""}`, title: d.title, lede: esc(d.summary) })}
      ${d.variants ? routeSwitch(d) : ""}
      <div id="nextcard" class="nextcard" hidden></div>
      ${ph.length ? `<div class="strip n${Math.min(ph.length, 2)}">${ph.map((p, i) => `<img src="${esc(i < 2 ? p.img : thumbOf(p))}" alt="${esc(p.caption || p.name)}" data-i="${i}" ${i > 1 ? 'loading="lazy"' : ""}>`).join("")}</div>` : ""}
      ${metrics.length ? `<div class="metrics">${metrics.map(([i, l, b, t]) => `<div class="metric"><span class="ml">${icon(i)}${l}</span><b>${b}</b><small>${esc(t)}</small></div>`).join("")}</div>` : ""}
      ${isMobile() ? mapCard(`#map/${d.id}`, "Day on the map") : ""}
      <h2 class="sh">Schedule</h2>
      ${scheduleHtml(d)}
      ${todos.length ? `<h2 class="sh">To do</h2><div class="group">${todos.map(todoRow).join("")}</div>` : ""}
      ${groupOf("Good to know", know)}
      ${eatToday(d)}
      <div class="group pager">
        ${prevD ? row({ ic: "chevL", title: esc(prevD.title), sub: `Previous · ${prevD.dow} ${dayNum(prevD)} Nov`, href: `#${prevD.id}` }) : ""}
        ${nextD ? row({ ic: "chevR", title: esc(nextD.title), sub: `Next · ${nextD.dow} ${dayNum(nextD)} Nov`, href: `#${nextD.id}` }) : ""}
      </div>`;

    bindSchedule(v);
    const nowJst = new Date(Date.now() + 9 * 3600000).toISOString();
    if (nowJst.slice(0, 10) === d.date) {
      const hhmm = nowJst.slice(11, 16);
      const cur = [...v.querySelectorAll(".sched > .stop")].filter((el) => el.querySelector("time").textContent <= hhmm).pop();
      if (cur) cur.classList.add("now");
    }
    v.querySelectorAll(".strip img").forEach((img) => img.addEventListener("click", () => openLightbox(ph.map((p) => ({ img: p.img, caption: p.caption || p.name, credit: p.credit })), Number(img.dataset.i))));
    bindTodos(v);
    bindRouteSwitch(v, d);
  }

  // "08:00 → 21:00": first stop to the end of the last one (its time plus a stay like "~2h30"), for how long the day is
  function routeSpan(st) {
    if (!st.length) return "";
    const last = st.at(-1), m = /^~?(?:(\d+)h)?(?:(\d+)m?)?$/.exec(last.stay || "");
    const end = toMin(last.time) + (m ? (Number(m[1]) || 0) * 60 + (Number(m[2]) || 0) : 0);
    const hhmm = (x) => `${String(Math.floor(x / 60) % 24).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
    return `${esc(st[0].time)} → ${hhmm(end)}`;
  }
  // A day's routes as side-by-side cards, like route options in a maps app: each shows what it costs you
  // (walking, money, how late), and the one you're on is highlighted.
  function routeSwitch(d) {
    return `<div class="routes-k">${icon("route")}<span>${d.variants.length} routes</span><small>tap to switch</small></div>
      <div class="routes" role="radiogroup" aria-label="Route for this day" style="--n:${d.variants.length}">${d.variants.map((v) => {
        const s = stats(v.items), spend = dayFares(v) + dayEntries(v), st = stops(v.items), span = routeSpan(st);
        return `<button type="button" class="route" role="radio" aria-checked="${v.id === d.variant}" data-route="${esc(v.id)}">
          <span class="route-l">${esc(v.label)}</span>
          <span class="route-n"><b>${s.walk.toFixed(1)}</b> km${spend ? ` · <b>$${Math.round(spend / YEN_PER_USD)}</b>` : ""}</span>
          ${span ? `<span class="route-t">${span}</span>` : ""}
          ${v.note ? `<span class="route-s">${esc(v.note)}</span>` : ""}</button>`;
      }).join("")}</div>`;
  }
  // segmented control for the phone map tab, where there's no room for the list; the thumb slides to the new choice
  let segFrom = null;
  function routeSeg(d) {
    const i = d.variants.indexOf(variantOf(d));
    const from = segFrom ?? i;
    segFrom = null;
    return `<div class="seg" role="radiogroup" aria-label="Route for this day" style="--n:${d.variants.length};--i:${from}" data-to="${i}">
      ${d.variants.map((v, j) => `<button type="button" role="radio" aria-checked="${j === i}" data-route="${esc(v.id)}">${esc(v.label)}</button>`).join("")}</div>`;
  }
  function bindRouteSwitch(root, d) {
    const box = root.querySelector(".routes, .seg");
    if (!box) return;
    if (box.classList.contains("seg")) requestAnimationFrame(() => box.style.setProperty("--i", box.dataset.to));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-route]");
      if (!b || b.dataset.route === d.variant) return;
      segFrom = d.variants.indexOf(variantOf(d));
      const y = box.getBoundingClientRect().top;
      pickRoute(d, b.dataset.route);
      render(true);
      // keep the switch under the finger: the title and summary above it change length with the route
      const now = root.querySelector(".routes, .seg");
      if (now && route.tab !== "map") { scroller().scrollBy({ top: now.getBoundingClientRect().top - y }); onScroll(); }
    });
  }
  function pickRoute(d, id) {
    applyVariant(d, id);
    store.set("route:" + d.id, d.variant);
    clearMap();
  }

  function todoRow(t) {
    const done = !!store.get("todo:" + t.id);
    const cid = "cb-" + t.id.replace(/[^\w-]/g, "_");
    const more = (t.more || []).map((m) => `<p>${linkText(m)}</p>`).join("");
    return `<div class="row check${done ? " done" : ""}${t.cls ? " " + t.cls : ""}"><input type="checkbox" class="cb" id="${cid}" data-todo="${esc(t.id)}" ${done ? "checked" : ""}>
      <span class="rb"><label for="${cid}">${t.date ? `<span class="due">${esc(t.date)}</span>` : ""}<span class="rt">${esc(t.text)}</span>${t.when ? `<span class="rs">${linkText(t.when)}</span>` : ""}</label>
      ${more ? `<details class="more"><summary>Details</summary>${more}</details>` : ""}</span></div>`;
  }
  function bindTodos(root) {
    root.querySelectorAll("[data-todo]").forEach((cb) => cb.addEventListener("change", () => {
      store.set("todo:" + cb.dataset.todo, cb.checked);
      cb.closest(".check").classList.toggle("done", cb.checked);
    }));
  }
  // escape text, then turn bare URLs into short links
  const linkText = (s) => esc(s).replace(/https?:\/\/[^\s)<,;]+[^\s)<,;.]/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]} ↗</a>`);

  // schedule: one card per stop; the walks and rides between two stops fold into one line that opens up
  const lineName = (l) => (l.line ? l.line.replace(/\s*\(.*?\)/g, "").replace(/ line$/i, "") : MODE[l.mode].label);
  function scheduleHtml(d) {
    const out = [];
    let legs = [], n = 0;
    const flush = () => { if (legs.length) out.push(moveHtml(legs, d.id)); legs = []; };
    d.items.forEach((it, i) => {
      if (it.type === "leg") return legs.push([it, i]);
      flush();
      n += 1;
      out.push(stopHtml(it, i, n, d.id));
    });
    flush();
    return `<ol class="sched">${out.join("")}</ol>`;
  }
  function stopHtml(it, i, n, key) {
    const p = P[it.place];
    const t = thumbOf(p);
    const nPh = photosOf(p).length;
    const meta = [it.stay && `${icon("hourglass")}${esc(it.stay)}`, p.entry_jpy === 0 ? "Free entry" : p.entry_jpy ? `${icon("yen")}${usd(p.entry_jpy)}` : null, nPh > 1 ? `${icon("camera")}${nPh}` : null].filter(Boolean);
    return `<li class="stop" data-k="${key}-${i}" data-place="${esc(it.place)}" data-day="${esc(key)}" tabindex="0" role="link">
      <div class="st-top">
        <div class="st-h"><time>${esc(it.time)}</time><b>${esc(p.name)}</b>${p.info && p.info.tagline ? `<span>${esc(p.info.tagline)}</span>` : ""}</div>
        <span class="st-img${t ? "" : " ph"}">${t ? `<img src="${esc(t)}" alt="" loading="lazy">` : kindIcon(p)}<i>${n}</i></span>
      </div>
      ${it.note ? `<p class="st-note">${esc(it.note)}</p>` : ""}
      ${meta.length ? `<div class="st-meta">${meta.map((m) => `<span>${m}</span>`).join("")}</div>` : ""}
    </li>`;
  }
  function moveHtml(legs, key) {
    const min = legs.reduce((a, [l]) => a + l.min, 0);
    const fare = legs.reduce((a, [l]) => a + ((l.fare && l.fare.ic_jpy) || 0), 0);
    const parts = legs.map(([l]) => `<span>${icon(MODE[l.mode].ic)}${l.mode === "walk" ? fmtMin(l.min) : esc(lineName(l))}</span>`).join('<i aria-hidden="true">›</i>');
    return `<li class="move" data-ks="${legs.map(([, i]) => `${key}-${i}`).join(" ")}"><details>
      <summary><span class="mv">${parts}</span><span class="mt">${fmtMin(min)}${fare ? ` · ${usd(fare)}` : ""}</span>${icon("chevD", "chev")}</summary>
      <ul>${legs.map(([l, i]) => `<li data-k="${key}-${i}"><span class="mi">${icon(MODE[l.mode].ic)}</span>
        <span class="rb"><b>${esc(l.note || l.line || `${MODE[l.mode].label} to ${l.bName}`)}</b><span>${esc(l.aName)} → ${esc(l.bName)} · ${fmtMin(l.min)}${l.km >= 0.05 ? ` · ${fmtKm(l.km)} km` : ""}${l.fare && l.fare.ic_jpy ? ` · ${usd(l.fare.ic_jpy)}` : ""}</span></span>
        ${l.mode !== "flight" ? `<a class="dir" href="${gmLeg(l)}" target="_blank" rel="noopener" aria-label="Directions in Google Maps">${icon("directions")}</a>` : ""}</li>`).join("")}</ul>
    </details></li>`;
  }
  function bindSchedule(root) {
    root.querySelectorAll(".sched .stop").forEach((el) => {
      const k = el.dataset.k;
      const open = () => go(`#${el.dataset.day}/${el.dataset.place}`);
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
      el.addEventListener("mouseenter", () => highlight(k, true));
      el.addEventListener("mouseleave", () => highlight(k, false));
    });
    root.querySelectorAll(".move").forEach((el) => {
      const ks = el.dataset.ks.split(" ");
      el.addEventListener("mouseenter", () => ks.forEach((k) => highlight(k, true)));
      el.addEventListener("mouseleave", () => ks.forEach((k) => highlight(k, false)));
      el.querySelector("details").addEventListener("toggle", (e) => {
        if (!e.target.open || isMobile()) return;
        const pts = ks.flatMap((k) => (legGeo[k] ? legGeo[k].geom : []));
        if (pts.length) fitView(pad(boundsOfPts(pts), 0.3));
      });
    });
  }

  function eatToday(d) {
    const picks = [];
    const seen = new Set();
    stops(d.items).forEach((s) => {
      const p = P[s.place];
      ((p.info && p.info.eat) || []).forEach((e) => { if (!seen.has(e.name)) { seen.add(e.name); picks.push({ ...e, at: short(p), place: s.place }); } });
    });
    return groupOf("Where to eat", picks.slice(0, 8).map((e) => eatRow(e, `#${d.id}/${esc(e.place)}`, `near ${esc(e.at)}${e.where ? ` · ${esc(e.where)}` : ""}`)));
  }
  const eatRow = (e, href, meta) => row({ title: esc(e.name), sub: esc(e.what), meta, href, cls: "eat", trail: e.price ? `<span class="price">${esc(e.price)}</span>` : "" });

  // ---------- views: place
  function renderPlace(d, pid) {
    const v = $("#view");
    const p = P[pid];
    const list = stops(d.items);
    const si = list.findIndex((s) => s.place === pid);
    const stop = list[si];
    const info = p.info || {};
    const f = info.facts || {};
    const photos = photosOf(p);
    const prev = list[si - 1], next = list[si + 1];
    const nextLeg = next && legsBetween(d, stop, next);
    const facts = FACT_ROWS.filter(([k]) => f[k]);
    const dir = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=transit`;
    const site = (info.links || [])[0];
    const cover = photos.length && isMobile();

    setBar({
      back: { href: `#${d.id}`, label: `${d.dow} ${dayNum(d)}` }, title: short(p), over: !!cover,
      right: barBtn(prev && `#${d.id}/${prev.place}`, "chevL", "Previous stop") + barBtn(next && `#${d.id}/${next.place}`, "chevR", "Next stop"),
    });
    v.classList.toggle("has-cover", !!cover);
    v.innerHTML = `
      ${photos.length ? coverHtml(photos) : ""}
      ${head({ eyebrow: stop ? `Stop ${si + 1} of ${list.length} · ${esc(stop.time)}${stop.stay ? ` · ${esc(stop.stay)}` : ""}` : "", title: p.name, lede: info.tagline ? esc(info.tagline) : "" })}
      ${p.jp || p.aka ? `<p class="jp">${p.jp ? `<span lang="ja">${esc(p.jp)}</span>` : ""}${p.aka ? `<span>${esc(p.aka)}</span>` : ""}</p>` : ""}
      <div class="actions">
        <a class="act primary" href="${dir}" target="_blank" rel="noopener">${icon("directions")}<span>Directions</span></a>
        <a class="act" href="${gmPlace(p)}" target="_blank" rel="noopener">${icon("pin")}<span>Maps</span></a>
        ${p.jp ? `<button class="act" type="button" data-copy="${esc(p.jp)}">${icon("copy")}<span>Copy name</span></button>` : ""}
        ${site ? `<a class="act" href="${esc(site.url)}" target="_blank" rel="noopener">${icon("ext")}<span>Website</span></a>` : ""}
      </div>
      ${stop && stop.note ? `<div class="group plan">${row({ ic: "calendar", title: "Your plan", sub: esc(stop.note) })}</div>` : ""}
      ${groupOf("Details", facts.map(([k, i, label]) => row({ ic: i, sub: label, title: esc(f[k]), cls: "fact" })))}
      ${(info.about || []).length ? `<h2 class="sh">About</h2><div class="prose">${info.about.map((x) => `<p>${esc(x)}</p>`).join("")}</div>` : ""}
      ${info.november ? `<div class="group">${row({ ic: "leaf", title: "In mid-November", sub: esc(info.november) })}</div>` : ""}
      ${bulletList("Don't miss", "sparkle", info.highlights)}
      ${bulletList("Tips", "bulb", info.tips)}
      ${groupOf("Eat nearby", (info.eat || []).map((e) => eatRow(e, null, esc([e.where, e.note].filter(Boolean).join(" · ")))))}
      ${groupOf("What travellers say", (info.reddit || []).map((r) => row({ ic: "chat", title: esc(r.tip), meta: `${esc(subOf(r.url))} ↗`, href: esc(r.url), attrs: ext(r.url), cls: "quote" })))}
      ${isMobile() ? `<h2 class="sh">Location</h2>${mapCard(`#map/${d.id}`, "Show on map")}` : ""}
      ${groupOf("", (info.links || []).slice(site ? 1 : 0).map((l) => row({ ic: "ext", title: esc(l.label), href: esc(l.url), attrs: ext(l.url), trail: chev })))}
      ${next ? `<h2 class="sh">Next stop${nextLeg ? `<small>${nextLeg}</small>` : ""}</h2><div class="group">
        <a class="row nextrow" href="#${d.id}/${next.place}">${thumbOf(P[next.place]) ? `<img class="rimg" src="${esc(thumbOf(P[next.place]))}" alt="">` : ""}
        <span class="rb"><span class="rm">${esc(next.time)}</span><span class="rt">${esc(P[next.place].name)}</span><span class="rs">${esc((P[next.place].info && P[next.place].info.tagline) || "")}</span></span>${chev}</a></div>` : ""}
      ${(info.sources || []).length ? `<details class="sources"><summary>Sources · checked ${esc(T.contentChecked || "Oct 2026")}</summary><ul>${info.sources.map((u) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 70))}</a></li>`).join("")}</ul></details>` : ""}
      ${!p.info ? `<p class="muted">More details for this place are still being written.</p>` : ""}`;

    bindCover(v, photos);
    v.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => {
      navigator.clipboard?.writeText(b.dataset.copy).then(() => {
        b.lastChild.textContent = "Copied";
        setTimeout(() => { b.lastChild.textContent = "Copy name"; }, 1500);
      });
    }));
  }

  const subOf = (u) => { const m = /reddit\.com\/r\/([^/]+)/.exec(u || ""); return m ? "r/" + m[1] : "reddit"; };
  const bulletList = (title, ic, arr) => groupOf(title, (arr || []).map((x) => row({ ic, sub: esc(x), cls: "bullet" })));

  function legsBetween(d, a, b) {
    const ia = d.items.indexOf(a), ib = d.items.indexOf(b);
    if (ia < 0 || ib < 0) return "";
    const legs = d.items.slice(ia + 1, ib).filter((i) => i.type === "leg");
    return legs.length ? fmtMin(legs.reduce((s, l) => s + l.min, 0)) : "";
  }

  // photos: a native swipe carousel (scroll snap), dots, arrows for mouse users
  function coverHtml(photos) {
    const many = photos.length > 1;
    return `<div class="cover">
      <div class="cv-track">${photos.map((ph, i) => `<img src="${esc(ph.img)}" alt="${esc(ph.caption || "")}" data-i="${i}" ${i ? 'loading="lazy"' : ""}>`).join("")}</div>
      ${many ? `<div class="cv-dots" aria-hidden="true">${photos.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>
        <button class="cv-btn prev" type="button" aria-label="Previous photo">${icon("chevL")}</button><button class="cv-btn next" type="button" aria-label="Next photo">${icon("chevR")}</button>` : ""}
    </div><p class="cv-cap"></p>`;
  }
  function bindCover(root, photos) {
    const cv = $(".cover", root);
    if (!cv) return;
    const track = $(".cv-track", cv), dots = cv.querySelectorAll(".cv-dots i");
    let cur = -1;
    const show = (i) => {
      if (i === cur) return;
      cur = i;
      dots.forEach((d, j) => d.classList.toggle("on", j === i));
      const ph = photos[i];
      $(".cv-cap", root).innerHTML = `${esc(ph.caption || "")}${ph.credit ? ` · Photo ${esc(ph.credit.author)}, <a href="${esc(ph.credit.source)}" target="_blank" rel="noopener">${esc(ph.credit.license)}</a>` : ""}`;
    };
    show(0);
    track.addEventListener("scroll", () => show(Math.round(track.scrollLeft / track.clientWidth)), { passive: true });
    const step = (dir) => track.scrollTo({ left: (cur + dir) * track.clientWidth, behavior: "smooth" });
    $(".cv-btn.prev", cv)?.addEventListener("click", () => step(cur ? -1 : photos.length - 1));
    $(".cv-btn.next", cv)?.addEventListener("click", () => step(cur < photos.length - 1 ? 1 : -cur));
    track.querySelectorAll("img").forEach((im) => im.addEventListener("click", () => openLightbox(photos, Number(im.dataset.i))));
  }

  // ---------- views: before you go
  const BOOK_ICON = { "✈️": "plane", "🏨": "bed", "🧳": "bag", "🎟": "ticket" };
  function renderPrep() {
    const v = $("#view");
    const pr = T.prep || {};
    const today = new Date().toISOString().slice(0, 10);
    const fares = T.days.reduce((a, d) => a + dayFares(d), 0);
    const entries = T.days.reduce((a, d) => a + dayEntries(d), 0);
    const costs = [...(pr.costs || []),
      ...(fares ? [["Trains, monorail and buses in Japan (IC fares in this plan)", `≈ ${usd(fares)}`, "pay as you go"]] : []),
      ...(entries ? [["Entry fees for planned sights", `≈ ${usd(entries)}`, "pay at the door"]] : [])];
    setBar({ title: "Before you go" });
    v.innerHTML = `
      ${head({ eyebrow: "Bookings, deadlines and money", title: "Before you go" })}
      ${offlineCard()}
      <h2 class="sh">Bookings</h2>
      <div class="group">${[...(pr.bookings || [])].sort((a, b) => (b.status === "todo") - (a.status === "todo")).map((b) => `
        <details class="row-d"><summary class="row"><span class="ri">${icon(BOOK_ICON[b.icon] || "ticket")}</span>
          <span class="rb"><span class="rt">${esc(b.title)}</span></span><span class="pill ${esc(b.status || "")}">${esc(b.statusText || "")}</span>${icon("chevD", "chev")}</summary>
          <dl class="kv">${(b.rows || []).map(([k, val]) => `<div><dt>${esc(k)}</dt><dd>${linkText(val)}</dd></div>`).join("")}</dl></details>`).join("")}</div>
      <h2 class="sh">Deadlines</h2>
      <div class="group">${(pr.deadlines || []).map((t, i) => {
        const soon = t.date && t.date >= today && (new Date(t.date) - new Date(today)) / 86400000 <= 7;
        const past = t.date && t.date < today;
        return todoRow({ id: "prep:" + i, text: t.text, when: t.why, date: t.when, cls: soon ? "soon" : past ? "past" : "" });
      }).join("")}</div>
      ${groupOf("Money", costs.map(([k, val, st]) => row({ title: esc(k), sub: esc(String(st || "").replace(/^[^\p{L}\p{N}]+/u, "")), cls: "cost", trail: `<span class="amt">${esc(val)}</span>` })))}
      ${bulletList("Pack for November", "bag", pr.packing)}
      ${bulletList("Documents (offline and printed)", "doc", pr.documents)}`;
    bindTodos(v);
  }

  // ---------- views: Japan basics
  const ESS_ICON = { arrival: "plane", flying: "plane", money: "yen", getting_around: "train", phone_data: "signal", etiquette: "sparkle", food: "bowl", safety_health: "health", luggage: "bag", phrases: "chat", mistakes: "alert" };
  function renderBasics() {
    const v = $("#view");
    const secs = T.essentials || [];
    setBar({ title: "Japan basics" });
    v.innerHTML = `
      ${head({ eyebrow: "For a first visit", title: "Japan basics", lede: "Flights, money, trains, phone, etiquette, food, a phrasebook, and the mistakes people make most often." })}
      <div class="group">${secs.map((s) => `<details class="row-d" id="sec-${esc(s.id)}"><summary class="row"><span class="ri">${icon(ESS_ICON[s.id] || "info")}</span>
          <span class="rb"><span class="rt">${esc(s.title)}</span><span class="rs">${(s.items || []).length} notes</span></span>${icon("chevD", "chev")}</summary>
          <div class="ess">${(s.items || []).map((it) => `<div><b>${esc(it.h)}</b><p>${esc(it.t)}</p></div>`).join("")}
          ${(s.sources || []).length ? `<p class="srcs">Sources ${s.sources.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">${i + 1}</a>`).join(" ")}</p>` : ""}</div>
        </details>`).join("")}</div>
      ${groupOf("Phrasebook", (T.phrasebook || []).map((p) => row({ ic: "chat", title: esc(p.title), sub: esc(p.lede), href: `#phrases/${p.id}`, trail: chev })))}
      ${creditsHtml()}`;
  }

  // ---------- views: one phrasebook page (japanese/<id>.md)
  function renderPhrases(id) {
    const v = $("#view");
    const p = (T.phrasebook || []).find((x) => x.id === id);
    if (!p) return go("#basics");
    setBar({ back: { href: "#basics", label: "Guide" }, title: p.title });
    v.innerHTML = `${head({ eyebrow: "Phrasebook", title: p.title, lede: esc(p.lede) })}<article class="md">${mdToHtml(p.md)}</article>`;
  }

  // ---------- views: Words tab — flashcards of the phrasebook sentences (scheduler in cards.js)
  const deck = window.Cards.create(T.sentences || []);
  const TOPIC = Object.fromEntries((T.phrasebook || []).map((p) => [p.id, p.title.split(/\s*[—:,&]\s*| and /)[0]]));
  // romaji (note.o) on top, then the Japanese and its kana reading
  const DIR = { f: "You'll hear → English", r: "English → Say it" };
  const fmtIvl = (ms) => {
    const m = ms / 60e3, d = m / 1440;
    if (m < 1) return "<1m";
    if (m < 60) return Math.round(m) + "m";
    if (m < 1440) return Math.round(m / 60) + "h";
    if (d < 30) return Math.round(d) + "d";
    if (d < 365) return +(d / 30).toFixed(1) + "mo";
    return +(d / 365).toFixed(1) + "y";
  };
  const dateLabel = (key) => new Date(key + "T12:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const nextDay = (key) => new Date(Date.parse(key + "T00:00Z") + 864e5).toISOString().slice(0, 10);
  const bar = (part, whole) => `<span class="pbar"><i style="width:${whole ? (100 * part) / whole : 0}%"></i></span>`;
  const counts = (c, cur) => `<span class="cn new${cur === "new" ? " on" : ""}">${c.new}</span><span class="cn learn${cur === "learn" ? " on" : ""}">${c.learn}</span><span class="cn rev${cur === "review" ? " on" : ""}">${c.review}</span>`;

  function renderCards() {
    const v = $("#view");
    const s = deck.stats();
    const t = s.today;
    const left = t.newLeft + t.learnNow + t.review;
    setBar({ title: "Sentences" });
    v.innerHTML = `
      ${head({ eyebrow: `${s.notes.toLocaleString()} sentences from the phrasebook`, title: "Sentences",
        lede: `Lines you say: English → say it in Japanese, out loud. Lines you'll hear: Japanese → English. First the <b>core</b> set, then the <b>expanded</b> set. No daily limit: study as much as you want.` })}
      <div class="fc-today">
        <div class="fc-stats">
          <div><b class="c-new">${t.newLeft}</b><span>New</span></div>
          <div><b class="c-learn">${t.learn}</b><span>Learning</span></div>
          <div><b class="c-rev">${t.review}</b><span>To review</span></div>
        </div>
        ${left ? `<a class="btn primary wide" href="#cards/study">Study now</a>` : t.learn ? `<p class="fc-done wait">${t.learn} learning card${t.learn === 1 ? "" : "s"} come back later today.</p>` : `<p class="fc-done">${icon("check")}All done for today. Come back tomorrow.</p>`}
        <p class="fc-note">Today: ${t.newDone} new cards, ${t.reviews} answers${t.reviews ? `, ${Math.round((100 * (t.reviews - t.again)) / t.reviews)}% right` : ""}.</p>
        <p class="fc-storage">Progress is saved only in this browser.</p>
      </div>
      ${s.sets.map((x) => `
      <h2 class="sh">${esc(x.label)} <small>${x.started === x.total ? "all started" : x.limit ? `${x.limit} to start · no daily limit`
        : x.on ? `by ${dateLabel(x.deadline)}` : `${dateLabel(nextDay(s.sets[0].deadline))} – ${dateLabel(x.deadline)}`}</small></h2>
      <div class="group fc-prog">${row({ ic: "cards", title: x.id === "core" ? "Basics + key lines of each situation" : "All the other sentences", sub: bar(x.started, x.total), trail: `<span class="amt">${x.started}/${x.total}</span>` })}
        ${Object.entries(x.topics).map(([id, y]) => row({ ic: "chat", title: esc(TOPIC[id] || id), sub: bar(y.started, y.total), trail: `<span class="amt">${y.started}/${y.total}</span>`, href: `#phrases/${id}` })).join("")}</div>`).join("")}
      <details class="sources fc-how"><summary>How the schedule works</summary>
        <p>Each numbered sentence of the phrasebook is one card. A line you say (the bold lines under Sentences) shows the English: say the Japanese out loud, then turn the card and check it. A line you'll hear (under You'll hear) shows the Japanese, read aloud, and you give the meaning. FSRS (the algorithm Anki uses) picks when each card comes back, aiming for 90% recall. Learning steps 1 and 10 minutes, a new day starts at 4:00.</p>
        <p>The answer shows romaji on top (particles as said: wa, e, o; ō and ū are long vowels; X = fill in a name or number), then the Japanese and its kana. The speaker button reads the sentence with the device's Japanese voice; the speaker at the top turns automatic reading on or off.</p>
        <p>Two sets. Core: all ${T.sentences.filter((n) => n.t === "basics").length} basics sentences, and the first 2 sentences of each situation in the other topics (each topic puts the key lines first): ${s.sets[0].notes} cards, Expanded: the other ${s.sets[1].notes}, after all core cards. In each set: topics in the phrasebook's order (basics, airport, trains, hotel, food…). No daily limit on new cards or reviews.</p>
        <p><button class="linkbtn" type="button" id="fc-reset">Reset all progress</button></p>
      </details>`;
    $("#fc-reset").addEventListener("click", () => {
      if (confirm("Delete all flashcard progress in this browser?")) { deck.reset(); renderCards(); }
    });
  }

  // pronunciation: the device's Japanese voice (speechSynthesis; on iPhone/iPad Kyoko or O-ren). It reads the
  // sentence as written (kanji in context read better than all-kana); "/" between variants becomes a short pause.
  const speech = window.speechSynthesis;
  let autoSay = store.get("cards:autoSay") !== false;
  const jaVoice = () => {
    const vs = (speech ? speech.getVoices() : []).filter((v) => /^ja/i.test(v.lang));
    return vs.find((v) => /premium|enhanced/i.test(v.name)) || vs.find((v) => /kyoko|o-ren|google/i.test(v.name)) || vs[0] || null;
  };
  if (speech) speech.getVoices(); // starts loading the voice list
  function say(n, manual = false) {
    if (!speech) return manual && toast("This browser can't speak.");
    const voice = jaVoice();
    if (!voice && manual) toast("No Japanese voice on this device. iPhone/iPad: Settings → Accessibility → Spoken Content → Voices → Japanese.", 6000);
    const text = n.j.replace(/（笑）/g, "").replace(/[〜~〇]+/g, "、").replace(/\s*\/\s*/g, "、");
    speech.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP"; u.rate = 0.9;
    if (voice) u.voice = voice;
    speech.speak(u);
  }

  // one card at a time; tap the card (or Space) to show the answer, then grade 1–4
  let study = null; // { id, shown, timer }
  function renderStudy() {
    const v = $("#view");
    clearTimeout(study && study.timer);
    const x = deck.next();
    study = { x, shown: false, timer: 0 };
    setBar({ back: { href: "#cards", label: "Sentences" }, title: "Study",
      right: `<button class="nb-btn" type="button" id="fc-auto" aria-pressed="${autoSay}" aria-label="Read sentences aloud automatically">${icon(autoSay ? "speaker" : "speakerOff")}</button>` +
        (deck.stats().canUndo ? `<button class="nb-btn" type="button" id="fc-undo" aria-label="Undo last answer">${icon("undo")}</button>` : "") });
    $("#fc-auto").addEventListener("click", () => {
      autoSay = !autoSay; store.set("cards:autoSay", autoSay);
      const b = $("#fc-auto"); b.setAttribute("aria-pressed", autoSay); b.innerHTML = icon(autoSay ? "speaker" : "speakerOff");
      if (!autoSay && speech) speech.cancel();
    });
    if (!x.card) {
      v.innerHTML = `<div class="fc-empty">${icon("check")}<h1>${x.wait != null ? "Nothing due right now" : "All done for today"}</h1>
        <p>${x.wait != null ? `${x.counts.learn} card${x.counts.learn === 1 ? "" : "s"} in learning, next one in ${fmtIvl(x.wait)}.` : "New cards and reviews are done. Come back tomorrow."}</p>
        <a class="btn" href="#cards">Back to Sentences</a></div>`;
      if (x.wait != null) study.timer = setTimeout(() => route.study && renderStudy(), Math.min(x.wait - 20 * 60e3, 2 ** 31 - 1));
      bindUndo();
      return;
    }
    const { note: n, kind } = x.card;
    // one card per sentence: a line he says is English → say it (recall), a line he hears is Japanese → English
    const dir = (x.card.dir = n.k === "say" ? "r" : "f"); // cards.js keeps one "f" card per note
    const jp = `<span class="fc-ro">${esc(n.o || "")}</span><span class="fc-jp" lang="ja">${esc(n.j)}</span>${n.r ? `<span class="fc-kana" lang="ja">${esc(n.r)}</span>` : ""}`;
    const sayBtn = `<button class="fc-say" type="button" aria-label="Play pronunciation">${icon("speaker")}</button>`;
    const en = `<span class="fc-en">${esc(n.e)}</span>`;
    v.innerHTML = `
      <div class="fc-top"><span class="fc-counts">${counts(x.counts, kind)}</span><span class="fc-dir">${DIR[dir]}</span></div>
      <div class="fc-card">
        <span class="fc-tag">${esc(TOPIC[n.t] || n.t)}${n.s ? ` · ${esc(n.s)}` : ""}${kind === "new" ? ` · <b>new</b>` : ""}</span>
        <span class="fc-q">${dir === "f" ? jp + sayBtn : en}</span>
        <span class="fc-a" hidden>${dir === "f" ? en : jp + sayBtn}</span>
      </div>
      <div class="fc-bar">
        <button class="btn primary wide fc-show" type="button">Show answer</button>
        <div class="fc-grade" hidden>${[["Again", 1], ["Hard", 2], ["Good", 3], ["Easy", 4]].map(([l, r]) =>
          `<button type="button" class="g${r}" data-r="${r}"><b>${l}</b><span>${fmtIvl(x.ivl[r])}</span></button>`).join("")}</div>
      </div>`;
    // a div, not a button, so its text can be selected; a tap shows the answer, a drag that selects text does not
    v.querySelector(".fc-card").addEventListener("click", (e) => {
      if (e.target.closest(".fc-say")) return say(n, true);
      if (!String(getSelection())) reveal();
    });
    // a line he hears: read it as the card appears; a line he says: read it on reveal, to check his own
    if (dir === "f" && autoSay) say(n);
    v.querySelector(".fc-show").addEventListener("click", reveal);
    v.querySelector(".fc-grade").addEventListener("click", (e) => { const b = e.target.closest("[data-r]"); if (b) grade(+b.dataset.r); });
    bindUndo();
  }
  function bindUndo() {
    const u = $("#fc-undo");
    if (u) u.addEventListener("click", () => { if (deck.undo()) renderStudy(); });
  }
  function reveal() {
    if (!study || !study.x.card || study.shown) return;
    study.shown = true;
    const v = $("#view");
    v.querySelector(".fc-a").hidden = false;
    v.querySelector(".fc-card").classList.add("shown");
    v.querySelector(".fc-show").hidden = true;
    v.querySelector(".fc-grade").hidden = false;
    if (study.x.card.dir === "r" && autoSay) say(study.x.card.note);
  }
  function grade(r) {
    if (!study || !study.x.card || !study.shown) return;
    // answer at the time the buttons' intervals were worked out, so the interval shown is the one applied
    // (FSRS fuzz depends on the time); a card left open for long is answered at the real time
    deck.answer(study.x.card.id, r, Date.now() - study.x.now < 10 * 60e3 ? study.x.now : Date.now());
    renderStudy();
    const c = $("#view .fc-card");
    if (c) c.classList.add("enter");
  }
  document.addEventListener("keydown", (e) => {
    if (route.tab !== "cards" || !route.study || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.target.closest("input, textarea")) return;
    if (e.target.closest("a, button") && (e.key === " " || e.key === "Enter")) return; // Back, Undo… keep their own keys
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); study && study.shown ? grade(3) : reveal(); }
    else if (/^[1-4]$/.test(e.key)) grade(+e.key);
    else if (e.key === "p" || e.key === "s") { if (study && study.x.card && (study.x.card.dir === "f" || study.shown)) say(study.x.card.note, true); }
    else if (e.key === "z" || e.key === "u") { if (deck.undo()) renderStudy(); }
  });

  // back to the app (phone woke up, another tab studied, a new day began at 04:00): show fresh counts
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && route.tab === "cards" && !(study && study.shown && route.study)) render(true);
  });

  // ---------- views: the trip doc (the markdown file, rendered; tables become cards so nothing scrolls sideways)
  const slug = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");
  let docHtml = null;
  function docToHtml() {
    if (!docHtml) docHtml = mdToHtml((T.doc && T.doc.md) || "");
    return docHtml;
  }
  function mdToHtml(md) {
    if (!window.marked) return `<pre class="docraw">${esc(md)}</pre>`;
    const r = new marked.Renderer();
    r.heading = function ({ tokens, depth, text }) {
      const inner = this.parser.parseInline(tokens);
      return `<h${depth} id="doc-${esc(slug(text))}">${inner}</h${depth}>`;
    };
    r.link = function ({ href, title, tokens }) {
      const inner = this.parser.parseInline(tokens);
      if (href && href.startsWith("#")) return `<a href="#doc/${esc(href.slice(1))}">${inner}</a>`;
      return `<a href="${esc(href)}" target="_blank" rel="noopener"${title ? ` title="${esc(title)}"` : ""}>${inner}</a>`;
    };
    r.table = function (token) {
      const cell = (c) => this.parser.parseInline(c.tokens);
      const heads = token.header.map(cell);
      // two columns: label → value rows
      if (heads.length === 2) {
        return `<dl class="kv">${token.rows.map((rw) => `<div><dt>${cell(rw[0])}</dt><dd>${cell(rw[1])}</dd></div>`).join("")}</dl>`;
      }
      // wider: one card per row, first cell as its title
      return `<div class="cards">${token.rows.map((rw) => `<div class="card"><div class="ct">${cell(rw[0])}</div><dl>${rw.slice(1).map((c, j) => {
        const v = cell(c);
        return v.trim() ? `<div><dt>${heads[j + 1]}</dt><dd>${v}</dd></div>` : "";
      }).join("")}</dl></div>`).join("")}</div>`;
    };
    return marked.parse(md, { renderer: r, gfm: true, breaks: true });
  }
  function renderDoc(section) {
    const v = $("#view");
    const heads = [...((T.doc && T.doc.md) || "").matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    setBar({ title: "Trip doc" });
    v.innerHTML = `
      ${head({ eyebrow: `Updated ${esc(T.doc ? T.doc.updated : "")}`, title: "Trip doc", lede: "The full planning doc: flights, hotels, deadlines and research." })}
      <div class="group"><details class="row-d"${section ? "" : " open"}><summary class="row"><span class="ri">${icon("doc")}</span><span class="rb"><span class="rt">Contents</span><span class="rs">${heads.length} sections</span></span>${icon("chevD", "chev")}</summary>
        <ol class="toc">${heads.map((h) => `<li><a href="#doc/${encodeURIComponent(slug(h))}">${esc(h.replace(/^\d+\.\s*/, ""))}</a></li>`).join("")}</ol></details></div>
      <div class="doccopy"><button class="btn primary wide" type="button" data-doccopy="">${icon("copy")}<span>Copy whole doc</span></button></div>
      <article class="md">${docToHtml()}</article>`;
    // the doc's own contents list duplicates the one above
    const art = $(".md", v);
    const first = art.querySelector("p strong");
    if (first && first.textContent === "Contents") { const ol = first.parentElement.nextElementSibling; if (ol && ol.tagName === "OL") ol.remove(); first.parentElement.remove(); }
    // drop the H1 (the large title above says it)
    art.querySelector("h1")?.remove();
    // copy buttons: the whole doc or one "## " section, as the raw markdown (pastes cleanly into notes and chats)
    const md = (T.doc && T.doc.md) || "";
    const parts = { "": md.trim() };
    md.split(/^(?=## )/m).slice(1).forEach((p) => { parts[slug(p.match(/^## (.+)$/m)[1])] = p.replace(/\n-{3,}\s*$/, "").trim(); });
    art.querySelectorAll("h2").forEach((h) => {
      const k = h.id.replace(/^doc-/, "");
      if (parts[k]) h.insertAdjacentHTML("beforeend", `<button class="h2copy" type="button" data-doccopy="${esc(k)}" aria-label="Copy this section">${icon("copy")}<span>Copy</span></button>`);
    });
    v.querySelectorAll("[data-doccopy]").forEach((b) => b.addEventListener("click", async () => {
      const label = b.lastChild, was = label.textContent;
      try { await navigator.clipboard.writeText(parts[b.dataset.doccopy]); label.textContent = "Copied"; }
      catch { label.textContent = "Copy failed"; }
      setTimeout(() => { label.textContent = was; }, 1500);
    }));
  }
  function scrollToDoc(section) {
    const el = document.getElementById("doc-" + section);
    if (!el) return;
    const s = scroller();
    const top = el.getBoundingClientRect().top - (isMobile() ? 0 : s.getBoundingClientRect().top) + s.scrollTop - $("#navbar").offsetHeight - 8;
    s.scrollTo({ top });
    el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
  }

  // ---------- views: Map tab (phones)
  function renderMapTab(d) {
    const chips = $("#mapchips");
    chips.innerHTML = [`<a class="chip glass" href="#map/all" aria-current="${!d}">All days</a>`,
      ...T.days.map((x) => `<a class="chip glass" href="#map/${x.id}" aria-current="${d === x}">${x.dow} ${dayNum(x)}</a>`)].join("");
    const cur = $('[aria-current="true"]', chips);
    if (cur) chips.scrollTo({ left: cur.offsetLeft - (chips.clientWidth - cur.offsetWidth) / 2, behavior: renderMapTab.ready ? "smooth" : "instant" });
    renderMapTab.ready = true;
    $("#maptitle").innerHTML = d ? `<a href="#${d.id}"><b>${esc(d.title)}</b><span>${d.dow} ${dayNum(d)} Nov · open the plan</span>${icon("chevR")}</a>${d.variants ? routeSeg(d) : ""}` : "";
    $("#maptitle").hidden = !d;
    if (d) bindRouteSwitch($("#maptitle"), d);
  }
  function showMapCard(html) {
    const el = $("#mapcard");
    el.innerHTML = `<button class="x" type="button" aria-label="Close">${icon("x")}</button>${html}`;
    el.hidden = false;
  }
  function hideMapCard() {
    $("#mapcard").hidden = true;
    if (legCardK) highlight(legCardK, false);
    legCardK = null;
  }
  $("#mapcard").addEventListener("click", (e) => { if (e.target.closest(".x")) hideMapCard(); });
  function placeCard(dayId, pid) {
    const d = dayById(dayId), p = P[pid];
    const list = stops(d.items), si = list.findIndex((s) => s.place === pid), st = list[si];
    const t = thumbOf(p);
    markSelected(`${dayId}:${pid}`);
    showMapCard(`<a class="mc" href="#${dayId}/${pid}">${t ? `<img src="${esc(t)}" alt="">` : `<span class="mc-ph">${kindIcon(p)}</span>`}
      <span class="rb"><span class="rm">Stop ${si + 1} · ${esc(st ? st.time : "")}</span><span class="rt">${esc(p.name)}</span><span class="rs">${esc((p.info && p.info.tagline) || "")}</span></span></a>
      <div class="mc-b"><a class="btn primary" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=transit" target="_blank" rel="noopener">${icon("directions")}Directions</a><a class="btn" href="#${dayId}/${pid}">Details</a></div>`);
  }

  // ---------- router
  function parse(hash) {
    const h = (hash || "").replace(/^#/, "");
    if (h === "prep") return { tab: "prep", day: null, place: null };
    if (h === "basics") return { tab: "basics", day: null, place: null };
    if (h === "cards" || h === "cards/study") return { tab: "cards", day: null, place: null, study: h === "cards/study" };
    if (h.startsWith("phrases/")) return { tab: "basics", day: null, place: null, phrase: decodeURIComponent(h.slice(8)) };
    if (h === "doc" || h.startsWith("doc/")) return { tab: "doc", day: null, place: null, section: decodeURIComponent(h.slice(4)) };
    if (h === "map" || h.startsWith("map/")) {
      const day = h.slice(4);
      return { tab: "map", day: dayById(day) ? day : day === "all" ? "all" : mapDay, place: null };
    }
    const [day, place] = h.split("/");
    if (dayById(day)) return { tab: "trip", day, place: place && P[place] ? place : null };
    return { tab: "trip", day: "all", place: null };
  }
  function go(hash) {
    if (location.hash === hash) render(); else location.hash = hash;
  }

  const scrollMem = {};
  let curHash = null;
  function render(quiet = false) {
    const prev = route;
    if (curHash != null && prev.tab !== "map") scrollMem[curHash] = scroller().scrollTop;
    route = parse(location.hash);
    if (route.tab === "map" && !isMobile()) { history.replaceState(null, "", route.day === "all" ? "#all" : "#" + route.day); route = parse(location.hash); }
    curHash = location.hash || "#all";
    if (route.tab === "map") lastHash.map = "#map/" + route.day; else lastHash[route.tab] = curHash;
    if (route.tab === "trip" || route.tab === "map") mapDay = route.day;
    document.body.dataset.tab = route.tab;
    document.body.dataset.view = route.tab === "trip" ? (route.place ? "place" : route.day === "all" ? "all" : "day") : route.study ? "study" : route.tab;
    setTabbar();
    hideMapCard();
    parkMap();
    stopTrace();

    const d = route.day && route.day !== "all" ? dayById(route.day) : null;
    if (d && route.place && d.variants && !stops(d.items).some((x) => x.place === route.place)) {
      const v = d.variants.find((x) => stops(x.items).some((y) => y.place === route.place));
      if (v) pickRoute(d, v.id);
    }
    if ((route.tab === "trip" || route.tab === "map") && d) drawDay(d); else drawAll();
    $("#play").hidden = !d;
    markSelected(route.place ? `${d.id}:${route.place}` : null);

    const v = $("#view");
    if (route.tab !== "map") {
      v.classList.remove("has-cover");
      if (route.tab === "prep") renderPrep();
      else if (route.tab === "basics") route.phrase ? renderPhrases(route.phrase) : renderBasics();
      else if (route.tab === "doc") renderDoc(route.section);
      else if (route.tab === "cards") route.study ? renderStudy() : renderCards();
      else if (route.place) renderPlace(d, route.place);
      else if (d) { renderDay(d); renderNext(); }
      else renderTrip();
      if (!quiet) { v.classList.remove("enter"); void v.offsetWidth; v.classList.add("enter"); }
    } else renderMapTab(d);

    // the map: beside the page (desktop), full screen (Map tab) or in the page's preview card
    const slot = isMobile() && route.tab !== "map" ? $("#view .mapslot") : null;
    if (!isMobile() || route.tab === "map" || slot) {
      mountMap(slot);
      const animate = !isMobile() || (route.tab === "map" && prev.tab === "map");
      if (route.place) flyToPoint([P[route.place].lat, P[route.place].lon], slot ? 14 : Math.max(map.getZoom(), d.region === "fuji" ? 13 : 15.5), animate);
      else if (d) fitView(pad(d.focus ? boundsOfPts(d.focus.map((id) => [P[id].lat, P[id].lon])) : boundsOf(d.items), 0.08), 16, animate);
      else fitView(JAPAN_B, 16, animate);
    }

    // scroll: back where you were when going up a level or switching tabs, else the top
    if (route.tab !== "map") {
      const up = prev.tab !== route.tab || (prev.phrase && !route.phrase) || (prev.study && !route.study) || (prev.place && !route.place && prev.day === route.day) || (prev.day && prev.day !== "all" && route.day === "all");
      if (route.tab === "doc" && route.section) requestAnimationFrame(() => scrollToDoc(route.section));
      else scroller().scrollTo({ top: up ? scrollMem[curHash] || 0 : 0 });
    }
    onScroll();
  }

  // ---------- trace animation: a dot runs along the day's legs in order
  function stopTrace() {
    if (trace) { cancelAnimationFrame(trace.raf); trace.marker.remove(); trace = null; }
  }
  function playTrace() {
    stopTrace();
    const d = dayById(route.day);
    if (!d) return;
    const legs = d.items.filter((i) => i.type === "leg");
    const segs = legs.map((l) => ({ geom: l.geom, ms: Math.max(450, Math.sqrt(l.km) * 650) }));
    const total = segs.reduce((a, s) => a + s.ms, 0);
    const dot = document.createElement("div");
    dot.className = "tracer";
    const marker = new maplibregl.Marker({ element: dot }).setLngLat(ll(legs[0].geom[0])).addTo(map);
    const t0 = performance.now();
    trace = { marker, raf: 0 };
    const step = (now) => {
      let t = now - t0;
      if (t >= total) { marker.setLngLat(ll(legs[legs.length - 1].geom.at(-1))); setTimeout(stopTrace, 900); return; }
      let i = 0;
      while (t > segs[i].ms) { t -= segs[i].ms; i += 1; }
      const g = segs[i].geom, f = t / segs[i].ms;
      marker.setLngLat(ll(g.length > 1 ? interpolate(g, f) : g[0]));
      legs.forEach((_, j) => highlight(`${d.id}-${d.items.indexOf(legs[j])}`, j === i));
      trace.raf = requestAnimationFrame(step);
    };
    trace.raf = requestAnimationFrame(step);
  }
  function interpolate(g, f) {
    const cum = [0];
    for (let i = 1; i < g.length; i++) cum.push(cum[i - 1] + Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]));
    const target = f * cum.at(-1);
    let i = 1;
    while (i < cum.length - 1 && cum[i] < target) i++;
    const seg = cum[i] - cum[i - 1] || 1, r = (target - cum[i - 1]) / seg;
    return [g[i - 1][0] + (g[i][0] - g[i - 1][0]) * r, g[i - 1][1] + (g[i][1] - g[i - 1][1]) * r];
  }

  // ---------- legend, credits, lightbox
  function renderLegend() {
    const rows = [
      ["walk", MODE.walk.color, "dot"], ["train", "linear-gradient(90deg,#00a7db,#f39700,#1450a0,#a07a3a,#2e8b57)", "multi"], ["car", MODE.car.color, ""], ["bus", MODE.bus.color, "dash"], ["flight", MODE.flight.color, "dash"],
    ];
    $("#legend").innerHTML = rows.map(([m, c, cls]) => `<div><i class="${cls}" style="--c:${c}"></i>${icon(MODE[m].ic)}${m === "train" ? "Train (line colours)" : MODE[m].label}</div>`).join("");
  }
  function creditsHtml() {
    const seen = new Set();
    const all = [...Object.values(P).flatMap(photosOf), ...T.days.map((d) => d.heroImg).filter(Boolean)];
    const rows = all.filter((p) => p.credit && !seen.has(p.img) && seen.add(p.img))
      .map((p) => `<li>${esc(p.caption || p.name)} — ${esc(p.credit.author)}, <a href="${esc(p.credit.source)}" target="_blank" rel="noopener">${esc(p.credit.license)}</a></li>`);
    return rows.length ? `<footer class="credits"><details><summary>Photo credits (${rows.length}, Wikimedia Commons)</summary><ul>${rows.join("")}</ul></details><p>Map data © OpenStreetMap contributors. Built ${esc(T.built)}.</p></footer>` : "";
  }

  const lb = $("#lightbox");
  let lbList = [], lbI = 0;
  function openLightbox(list, i) { lbList = list; showLb(i); lb.hidden = false; }
  function showLb(i) {
    lbI = (i + lbList.length) % lbList.length;
    const ph = lbList[lbI];
    $("img", lb).src = ph.img;
    $("figcaption", lb).innerHTML = `${esc(ph.caption || "")}${ph.credit ? ` · ${esc(ph.credit.author)}, ${esc(ph.credit.license)}` : ""}${lbList.length > 1 ? ` · ${lbI + 1}/${lbList.length}` : ""}`;
    lb.classList.toggle("single", lbList.length < 2);
  }
  lb.addEventListener("click", (e) => {
    if (e.target.closest(".lb-prev")) return showLb(lbI - 1);
    if (e.target.closest(".lb-next")) return showLb(lbI + 1);
    if (e.target.tagName !== "IMG") lb.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea")) return;
    if (!lb.hidden) {
      if (e.key === "Escape") lb.hidden = true;
      if (e.key === "ArrowRight") showLb(lbI + 1);
      if (e.key === "ArrowLeft") showLb(lbI - 1);
      return;
    }
    if (e.key === "Escape" && route.place) go("#" + route.day);
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const dir = e.key === "ArrowRight" ? 1 : -1;
    if (route.place) {
      const d = dayById(route.day), list = stops(d.items);
      const nx = list[list.findIndex((s) => s.place === route.place) + dir];
      if (nx) go(`#${d.id}/${nx.place}`);
    } else if (route.tab === "trip") {
      const ids = ["all", ...T.days.map((d) => d.id)];
      const nx = ids[ids.indexOf(route.day) + dir];
      if (nx) go("#" + nx);
    }
  });
  onSwipe(lb, (dir) => showLb(lbI + dir));
  $("#locbtn").addEventListener("click", locate);
  $("#play").addEventListener("click", () => {
    const d = dayById(route.day);
    if (!d) return;
    if (route.place) go("#" + d.id);
    hideMapCard();
    fitView(pad(boundsOf(d.items), 0.08));
    playTrace();
  });
  $("#legendbtn").addEventListener("click", () => $("#legend").classList.toggle("show"));

  // horizontal swipe → dir (+1 = next, -1 = previous)
  function onSwipe(el, fn) {
    if (!el) return;
    let x0 = null, y0 = 0;
    el.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) fn(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  renderTabbar();
  renderLegend();
  mqMobile.addEventListener("change", () => render());
  window.addEventListener("resize", () => { if (!inlineMap) map.resize(); });
  window.addEventListener("hashchange", () => render());
  // During the trip, open on today's day (Japan time) when no page is chosen.
  const today = T.days.find((d) => d.date === jstNow().date);
  if (!location.hash && today) history.replaceState(null, "", "#" + today.id);
  render();
})();
