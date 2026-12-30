/* Flashcards for the Words tab: each phrasebook sentence (TRIP.sentences, from japanese/*.md; build.py sentences()) gives
   one card per direction in DIRS. With DIRS = "f" that is one card per sentence; app.js shows a line he says as
   English → say it, and a line he hears as Japanese → English. FSRS (ts-fsrs) sets the intervals; the daily queue
   copies Anki's v3 scheduler with its defaults plus all three "bury siblings" options on:
   - a study day starts at 04:00 local time; learning steps 1m 10m, relearning 10m, desired retention 0.9
   - order: due learning cards first, then reviews (by due) with new cards spread evenly among them,
     then learning cards due within 20 minutes (learn-ahead)
   - once one card of a note is answered (or gathered for today), its other card waits until tomorrow,
     except a card that is in (re)learning
   - new cards in priority order (the phrasebook's topic order, as build.py lists them)
   Not Anki: the deck is split in SETS, learned one after the other: the core set (note.c: basics and the first
   lines of each situation), then the expanded set (the rest). No daily new-card limit (Nov 6): all cards not yet
   started are open every day, core first; the deadlines only label the sets.
   With DIRS = "fr", fronts take at most 60% of a day's new cards and the rest of each day's limit is
   reverse cards of words met on earlier days, so days mix new words with the reverse of recent ones (Anki with
   burying alternates all-front and all-reverse days); a day's new cards come in priority order. On the last day burying no longer holds reverse cards back, so all are
   seen before the flight. No review limit.
   The public app keeps progress in this browser. Only a private client with its own sender can sync.
   Sync (devices study offline, then merge; design after Anki's sync, rslib/src/sync): every change is an op with a
   unique id (device.seq): an answer {r, t, d}, a "grave" that undoes an answer, or a reset. A device keeps every op of each card and the card's FSRS state is the replay of its ops in time
   order, so merging = union of ops + replay of the cards that got new ones: no answer from any device is lost, and all
   devices end with the same cards (fuzz is seeded by the review time, so a replay is deterministic). The server
   (sync/server.js) is Anki's update sequence number (usn) log: it stores each op once and returns those after the
   client's usn. Today's counters and new-card limit are worked out from the ops, so they stay right after a merge.
   Kept in localStorage. */
(function (root) {
  const { fsrs, generatorParameters, createEmptyCard, Rating, State } = root.FSRS;
  const KEY = "jp26-cards";
  // last day (included) to see each set's new cards; Nov 3: core before the flight, the rest during the trip
  const SETS = [
    { id: "core", label: "Core", deadline: "2026-11-05", has: (n) => !!n.c },
    { id: "more", label: "Expanded", deadline: "2026-11-16", has: (n) => !n.c },
  ];
  const DEADLINE = SETS[SETS.length - 1].deadline;
  const DIRS = "f"; // one card per sentence (Nov 3); "fr" would add a second card per note
  const ROLLOVER_H = 4;
  const LEARN_AHEAD = 20 * 60e3;
  const UNDO_MAX = 30;
  const f = fsrs(generatorParameters({
    request_retention: 0.9, maximum_interval: 36500, enable_fuzz: true, enable_short_term: true,
    learning_steps: ["1m", "10m"], relearning_steps: ["10m"],
  }));

  // local study day of a time: "YYYY-MM-DD" of (t − 4 h); its end is the next 04:00
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const dayKey = (t) => ymd(new Date(+t - ROLLOVER_H * 3600e3));
  const dayEnd = (key) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d + 1, ROLLOVER_H).getTime(); };
  const utc = (key) => { const [y, m, d] = key.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
  // the one order of ops every device uses: time, then id
  const byTime = (a, b) => a.t - b.t || (a.i < b.i ? -1 : a.i > b.i ? 1 : 0);

  function create(notes, storage = root.localStorage, send) {
    const setOf = (n) => Math.max(0, SETS.findIndex((s) => s.has(n)));
    notes = [...notes].sort((a, b) => setOf(a) - setOf(b)); // set by set, priority order inside each (stable sort)
    const byId = new Map(notes.map((n, i) => [n.id, { ...n, pos: i, set: setOf(n) }]));
    const setNotes = SETS.map((_, k) => notes.filter((n) => setOf(n) === k).length);
    const total = notes.length * DIRS.length;
    let sinceNew = 0; // reviews shown since the last new card (spreads new cards among reviews)
    let curKey = null, memo = null; // today's counters, worked out again after every change
    let syncing = null, syncErr = null;
    let st = null;

    function fresh() {
      return { dev: Math.random().toString(36).slice(2, 8), seq: 0, pushed: 0, usn: 0, epoch: null, synced: 0,
        cards: {}, graves: [], reset: null, undo: [] };
    }
    const newId = (s) => `${s.dev}.${++s.seq}`;
    // stored packed (arrays, times in ms): a whole trip of answers stays well inside Safari's 5 MB for localStorage
    const packC = (c) => [+new Date(c.due), c.stability, c.difficulty, c.elapsed_days, c.scheduled_days, c.reps, c.lapses, c.learning_steps, c.state, c.last_review ? +new Date(c.last_review) : 0];
    const unpackC = (a) => ({ due: new Date(a[0]), stability: a[1], difficulty: a[2], elapsed_days: a[3], scheduled_days: a[4], reps: a[5],
      lapses: a[6], learning_steps: a[7], state: a[8], last_review: a[9] ? new Date(a[9]) : undefined });
    const packOp = (o) => [o.i, o.t, o.r, o.d];
    const unpackOp = (a) => ({ i: a[0], t: a[1], r: a[2], d: a[3] });
    function load() {
      let s = null;
      try { s = JSON.parse(storage.getItem(KEY)); } catch (e) { /* fresh start */ }
      memo = null;
      if (!s) { s = fresh(); storage.setItem(KEY, pack(s)); return s; }
      for (const id in s.cards) { const [d, c, ...h] = s.cards[id]; s.cards[id] = { c: unpackC(c), d, h: h.map(unpackOp) }; }
      return s;
    }
    function pack(s) {
      const cards = {};
      for (const id in s.cards) { const rec = s.cards[id]; cards[id] = [rec.d, packC(rec.c), ...rec.h.map(packOp)]; }
      return JSON.stringify({ ...s, cards });
    }
    function save() { storage.setItem(KEY, pack(st)); }
    st = load();
    // another tab (or the home-screen app) may have studied since: always start a change from the saved state
    if (root.addEventListener) root.addEventListener("storage", (e) => { if (e.key === KEY) st = load(); });

    // today's counters from the ops; the new-card limit counts the cards started before today, so it is the one
    // fixed when the day started, and after a merge it is the one a single device would have had
    function today(now) {
      const key = dayKey(now);
      if (key !== curKey) { curKey = key; memo = null; sinceNew = 0; }
      return memo || (memo = recount(key));
    }
    function recount(key) {
      const day = { key, limit: 0, frontQuota: 0, newDone: 0, revNewDone: 0, reviews: 0, again: 0, notes: [] };
      const started = SETS.map(() => 0), frontsStarted = SETS.map(() => 0);
      const answers = [];
      for (const cid in st.cards) {
        const rec = st.cards[cid];
        if (!DIRS.includes(cid.slice(-1))) continue;
        const n = byId.get(noteOf(cid));
        if (rec.d < key && n) { started[n.set]++; if (cid.endsWith("f")) frontsStarted[n.set]++; }
        if (rec.h[0].d === key) { day.newDone++; if (cid.endsWith("r")) day.revNewDone++; }
        for (const o of rec.h) if (o.d === key) answers.push([o, cid]);
      }
      const seen = new Set();
      answers.sort((a, b) => byTime(a[0], b[0]));
      for (const [o, cid] of answers) { day.reviews++; if (o.r === Rating.Again) day.again++; seen.add(noteOf(cid)); }
      day.notes = [...seen];
      // Nov 6: no daily limit: every card not yet started is open today (core first, by the sort order above)
      let limit = 0, fronts = 0;
      day.sets = SETS.map((s, k) => {
        const left = setNotes[k] * DIRS.length - started[k];
        limit += left;
        fronts += setNotes[k] - frontsStarted[k];
        return { on: true, limit: left };
      });
      day.limit = limit;
      // at most 60% of the day, so someone behind still learns both sides of the top words, not fronts only
      day.frontQuota = DIRS.length > 1 ? Math.min(fronts, Math.ceil(day.limit * 0.6)) : day.limit;
      return day;
    }

    // a card's state = its answers replayed in time order
    function replay(cid) {
      const rec = st.cards[cid];
      if (!rec.h.length) { delete st.cards[cid]; return; }
      let c = null;
      for (const o of rec.h) c = f.next(c || createEmptyCard(new Date(o.t)), new Date(o.t), o.r).card;
      rec.c = c;
      rec.d = rec.h[0].d;
    }
    function insert(rec, o) {
      let k = rec.h.length;
      while (k > 0 && byTime(rec.h[k - 1], o) > 0) k--;
      rec.h.splice(k, 0, o);
      return k === rec.h.length - 1;
    }

    // merge ops (from the server, or made here): idempotent and order-free, so any sync order gives the same state
    function apply(ops) {
      const dirty = new Set();
      let changed = false;
      for (const o of ops) if (o.k === "reset" && (!st.reset || byTime(o, st.reset) > 0)) {
        st.reset = o;
        changed = true;
        for (const cid in st.cards) { const rec = st.cards[cid]; rec.h = rec.h.filter((x) => x.t > o.t); dirty.add(cid); }
        st.graves = st.graves.filter((x) => x.t > o.t);
        st.undo = [];
      }
      const cut = st.reset ? st.reset.t : -Infinity;
      const gone = new Set(st.graves.map((g) => g.x));
      const graveIds = new Set(st.graves.map((g) => g.i));
      for (const o of ops) if (o.x && !graveIds.has(o.i) && o.t > cut) {
        st.graves.push(o); graveIds.add(o.i); gone.add(o.x); changed = true;
        const rec = st.cards[o.c];
        if (rec) { const n = rec.h.length; rec.h = rec.h.filter((x) => x.i !== o.x); if (rec.h.length !== n) dirty.add(o.c); }
        st.undo = st.undo.filter((u) => u.i !== o.x);
      }
      for (const o of ops) {
        if (o.k === "reset" || o.x || o.t <= cut || gone.has(o.i)) continue;
        const { c: cid, ...op } = o;
        const rec = st.cards[cid] || (st.cards[cid] = { c: null, d: op.d, h: [] });
        if (rec.h.some((x) => x.i === op.i)) continue;
        insert(rec, op);
        dirty.add(cid);
      }
      dirty.forEach(replay);
      if (dirty.size) changed = true;
      memo = null;
      return changed;
    }
    // the ops to send: this device's new ones, or all (when the server lost its data)
    function outgoing(all) {
      const mine = (o) => all || (o.i.startsWith(st.dev + ".") && +o.i.slice(st.dev.length + 1) > st.pushed);
      const out = [];
      if (st.reset && mine(st.reset)) out.push(st.reset);
      for (const x of st.graves) if (mine(x)) out.push(x);
      for (const cid in st.cards) for (const o of st.cards[cid].h) if (mine(o)) out.push({ ...o, c: cid });
      return out;
    }

    const noteOf = (cid) => cid.slice(0, -1);
    const isLearning = (c) => c.state === State.Learning || c.state === State.Relearning;

    // the day's queue as Anki's builder gathers it: learning, reviews, then new cards, skipping siblings
    function build(now) {
      const day = today(now);
      const end = dayEnd(day.key);
      const taken = new Set(day.notes); // notes answered today: their other card is buried until tomorrow
      const learn = [], reviews = [];
      for (const cid in st.cards) {
        if (!byId.has(noteOf(cid)) || !DIRS.includes(cid.slice(-1))) continue; // a word removed from the phrasebook, a direction turned off
        const c = st.cards[cid].c;
        if (isLearning(c)) learn.push(cid);
        else if (+c.due < end) reviews.push(cid);
      }
      learn.sort((a, b) => st.cards[a].c.due - st.cards[b].c.due);
      learn.forEach((cid) => taken.add(noteOf(cid)));
      reviews.sort((a, b) => st.cards[a].c.due - st.cards[b].c.due || byId.get(noteOf(a)).pos - byId.get(noteOf(b)).pos);
      const revQ = [];
      for (const cid of reviews) if (!taken.has(noteOf(cid))) { taken.add(noteOf(cid)); revQ.push(cid); }

      // new cards: fronts at the day's front quota, reverse cards (of words met on an earlier day) for the rest,
      // then more fronts if there aren't enough reverse cards
      const room = Math.max(0, day.limit - day.newDone);
      // from the deadline on, a reverse card is no longer held back by its front (due, answered or new today):
      // otherwise the ones whose front is due or new on the last day would only come after the flight
      const last = day.key >= DEADLINE;
      const fronts = [], backs = [];
      for (const n of byId.values()) {
        const fc = st.cards[n.id + "f"];
        if (!fc) { if (!taken.has(n.id)) fronts.push(n.id + "f"); }
        else if (DIRS.includes("r") && !st.cards[n.id + "r"] && (last || (fc.d < day.key && !taken.has(n.id)))) backs.push(n.id + "r");
      }
      const fr = fronts.slice(0, Math.min(room, Math.max(0, day.frontQuota - (day.newDone - day.revNewDone))));
      const b = backs.slice(0, room - fr.length);
      const more = fronts.slice(fr.length, fr.length + room - fr.length - b.length);
      // the day's new cards in priority order, both sides mixed: a session cut short still covers the top words
      const newQ = [...fr, ...more, ...b].sort((x, y) => byId.get(noteOf(x)).pos - byId.get(noteOf(y)).pos);
      return { learn, revQ, newQ, day };
    }

    // the next card to show, or null; `wait` = ms until the next learning card when nothing is due
    function next(now = Date.now()) {
      const q = build(now);
      const dueLearn = q.learn.find((cid) => +st.cards[cid].c.due <= now);
      let pick = dueLearn;
      if (!pick && (q.revQ.length || q.newQ.length)) {
        const R = q.revQ.length, N = q.newQ.length;
        const showNew = N && (!R || sinceNew + 1 >= (R + 1) / (N + 1));
        pick = showNew ? q.newQ[0] : q.revQ[0];
      }
      if (!pick && q.learn.length && +st.cards[q.learn[0]].c.due <= now + LEARN_AHEAD) pick = q.learn[0];
      const counts = { new: q.newQ.length, learn: q.learn.filter((cid) => +st.cards[cid].c.due < dayEnd(q.day.key)).length, review: q.revQ.length };
      const wait = !pick && q.learn.length ? +st.cards[q.learn[0]].c.due - now : null;
      if (!pick) return { card: null, counts, wait, now };
      const rec = st.cards[pick];
      const card = rec ? rec.c : createEmptyCard(new Date(now));
      const kind = !rec ? "new" : isLearning(card) ? "learn" : "review";
      const preview = f.repeat(card, new Date(now));
      const ivl = Object.fromEntries([Rating.Again, Rating.Hard, Rating.Good, Rating.Easy].map((r) => [r, +preview[r].card.due - now]));
      return { card: { id: pick, dir: pick.slice(-1), note: byId.get(noteOf(pick)), kind }, counts, ivl, now };
    }

    function answer(cid, rating, now = Date.now()) {
      st = load();
      const day = today(now);
      const op = { i: newId(st), r: rating, t: now, d: day.key };
      st.undo.push({ i: op.i, c: cid, d: day.key, s: sinceNew });
      if (st.undo.length > UNDO_MAX) st.undo.shift();
      const rec = st.cards[cid];
      const kind = !rec ? "new" : isLearning(rec.c) ? "learn" : "review";
      if (!rec) st.cards[cid] = { c: f.next(createEmptyCard(new Date(now)), new Date(now), rating).card, d: day.key, h: [op] };
      else if (insert(rec, op)) rec.c = f.next(rec.c, new Date(now), rating).card;
      else replay(cid); // another device's answer to this card is later (clocks differ)
      if (kind === "new") sinceNew = 0;
      if (kind === "review") sinceNew++;
      memo = null;
      save();
    }

    function undo(now = Date.now()) {
      st = load();
      const key = dayKey(now);
      st.undo = st.undo.filter((u) => u.d === key);
      const u = st.undo.pop();
      if (!u) return false;
      apply([{ i: newId(st), x: u.i, c: u.c, t: Math.max(now, (st.cards[u.c] || { h: [] }).h.reduce((m, o) => Math.max(m, o.t), 0)) }]);
      sinceNew = u.s;
      save();
      return true;
    }

    // send this device's new ops and get the others'; a failed or cut-off sync changes nothing and is redone later
    function sync() {
      if (syncing) return syncing;
      syncing = (async () => {
        let changed = false, all = false, rounds = 0;
        try {
          for (;;) {
            st = load();
            const { seq, epoch } = st;
            const res = await send({ epoch, usn: all ? 0 : st.usn, ops: outgoing(all) });
            st = load();
            changed = apply(res.ops) || changed;
            // a different epoch: the server's log was lost or replaced, so it got only part of ours: send all of it
            const lost = epoch !== null && res.epoch !== epoch && !all;
            st.epoch = res.epoch;
            st.usn = lost || all ? res.usn : Math.max(st.usn, res.usn);
            if (!lost) st.pushed = Math.max(st.pushed, seq);
            st.synced = Date.now();
            save();
            if (lost) { all = true; continue; }
            if (st.seq === seq || ++rounds > 3) break; // answered while the sync ran: send those too
            all = false;
          }
          syncErr = null;
        } catch (e) {
          syncErr = String((e && e.message) || e);
        } finally {
          syncing = null;
        }
        return { changed, error: syncErr };
      })();
      return syncing;
    }

    function stats(now = Date.now()) {
      const q = build(now);
      // progress per set, and per phrasebook topic inside each set
      const sets = SETS.map((s, k) => ({ id: s.id, label: s.label, deadline: s.deadline, notes: setNotes[k],
        daysLeft: Math.max(0, daysBetween(q.day.key, s.deadline) + 1), ...q.day.sets[k], total: 0, started: 0, known: 0, topics: {} }));
      for (const n of byId.values()) {
        const s = sets[n.set];
        const t = (s.topics[n.t] = s.topics[n.t] || { total: 0, started: 0, known: 0 });
        for (const dir of DIRS) {
          const rec = st.cards[n.id + dir];
          t.total++; s.total++;
          if (rec) { t.started++; s.started++; if (rec.c.state === State.Review) { t.known++; s.known++; } }
        }
      }
      const started = sets.reduce((a, s) => a + s.started, 0);
      return {
        total, started, notes: notes.length, sets, deadline: DEADLINE, daysLeft: Math.max(0, daysBetween(q.day.key, DEADLINE) + 1),
        today: { ...q.day, newLeft: q.newQ.length, review: q.revQ.length,
          learn: q.learn.filter((cid) => +st.cards[cid].c.due < dayEnd(q.day.key)).length,
          learnNow: q.learn.filter((cid) => +st.cards[cid].c.due <= now + LEARN_AHEAD).length },
        canUndo: st.undo.some((u) => u.d === q.day.key),
        sync: send && { pending: st.seq - st.pushed, synced: st.synced, error: syncErr, busy: !!syncing },
      };
    }

    // deletes the progress made before now on every device (they drop it when they sync)
    function reset(now = Date.now()) { st = load(); apply([{ i: newId(st), k: "reset", t: now }]); save(); }

    return { next, answer, undo, stats, reset, sync: send && sync, Rating };
  }

  root.Cards = { create, dayKey, KEY };
})(typeof window !== "undefined" ? window : globalThis);
