/* Private single-user flashcard sync (client: ../cards.js). Never expose this shared log on the public site.
   Like Anki's sync server (rslib/src/sync), it keeps an update sequence number (usn) per change: each op is stored
   once (by its id) with the next usn, and a client gets the ops after the usn it last saw. Ops are never changed or
   deleted, so a retried request is harmless. "epoch" names this log: a client that sees a new one sends all its ops.
   POST /api/cards {epoch, usn, ops: [...]} → {epoch, usn, ops: ops after usn, minus the ones just sent} */
const http = require("http");
const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
pool.on("error", (e) => console.error("idle db connection:", e.message)); // a dropped idle connection must not end the process
const KEY = process.env.SYNC_KEY;
const MAX_BODY = 32 << 20;
let epoch = null;

async function init() {
  await pool.query(`create table if not exists card_ops (usn bigserial primary key, id text not null unique, op jsonb not null,
    received timestamptz not null default now());
    create table if not exists card_meta (k text primary key, v text not null);
    insert into card_meta values ('epoch', md5(random()::text || clock_timestamp()::text)) on conflict do nothing;`);
  epoch = (await pool.query("select v from card_meta where k = 'epoch'")).rows[0].v;
}

// an op must have the shape cards.js reads back, or one bad op would break the progress on every device
const str = (v) => typeof v === "string" && v.length > 0 && v.length <= 64;
const day = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
function valid(o) {
  if (!o || typeof o !== "object" || !str(o.i) || !Number.isFinite(o.t)) return false;
  if (o.k === "reset") return true;
  if (!str(o.c)) return false;
  if (o.x !== undefined) return str(o.x);
  return day(o.d) && [1, 2, 3, 4].includes(o.r);
}

async function exchange(body) {
  const ops = Array.isArray(body.ops) ? body.ops : [];
  if (!ops.every(valid)) throw Object.assign(new Error("bad op"), { status: 400 });
  const since = body.epoch === epoch && Number.isSafeInteger(body.usn) ? body.usn : 0;
  const db = await pool.connect();
  try {
    await db.query("begin");
    // one sync at a time: usns then become visible in order, so a client's usn never skips a row
    await db.query("select pg_advisory_xact_lock(2026)");
    await db.query(`insert into card_ops (id, op) select x->>'i', x from jsonb_array_elements($1::jsonb) with ordinality as t(x, n)
      order by n on conflict (id) do nothing`, [JSON.stringify(ops)]);
    const out = await db.query("select op from card_ops where usn > $1 and not (id = any($2)) order by usn", [since, ops.map((o) => o.i)]);
    const top = await db.query("select coalesce(max(usn), 0)::int as usn from card_ops");
    await db.query("commit");
    return { epoch, usn: top.rows[0].usn, ops: out.rows.map((r) => r.op) };
  } catch (e) {
    await db.query("rollback").catch(() => {});
    throw e;
  } finally {
    db.release();
  }
}

const server = http.createServer((req, res) => {
  const reply = (status, obj) => {
    res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(JSON.stringify(obj));
  };
  if (KEY && req.headers["x-sync-key"] !== KEY) return reply(403, { error: "forbidden" });
  if (req.url === "/api/health") return reply(200, { ok: true, epoch });
  if (req.method !== "POST" || req.url !== "/api/cards") return reply(404, { error: "not found" });
  const chunks = [];
  let size = 0;
  req.on("data", (c) => { size += c.length; if (size > MAX_BODY) req.destroy(); else chunks.push(c); });
  req.on("end", async () => {
    try {
      reply(200, await exchange(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")));
    } catch (e) {
      const status = e.status || (e instanceof SyntaxError ? 400 : 500);
      if (status >= 500) console.error(e);
      reply(status, { error: e.message });
    }
  });
});

init().then(() => {
  // "::" so Railway's private network (IPv6) reaches it
  server.listen(Number(process.env.PORT) || 8081, process.env.HOST || "::", () => console.log(`cards sync on ${server.address().port}, epoch ${epoch}`));
}, (e) => { console.error(e); process.exit(1); });
