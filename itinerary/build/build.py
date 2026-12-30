"""Build itinerary/data.js: real routes for every leg of the plan.

- walk / car / bus legs: OSRM on routing.openstreetmap.de (foot / car profiles)
- train legs: shortest path along the actual OSM track geometry of that line
- flights: great-circle arcs
Everything fetched is cached in build/cache so re-runs are offline.

Run from itinerary/:  python3 -I build/build.py
"""
import glob, hashlib, heapq, json, math, os, re, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from plan import DAYS, LINES, PLACES, STATIONS  # noqa: E402

CACHE = os.path.join(HERE, "cache")
OUT = os.path.join(os.path.dirname(HERE), "data.js")
CREDITS = [os.path.join(os.path.dirname(HERE), "img", f) for f in
           ("credits-tokyo.json", "credits-fuji-kyoto-a.json", "credits-kyoto-b.json",
            "credits-tokyo-replan-a.json", "credits-tokyo-replan-b.json")]
UA = "JapanTripItinerary/1.0 (personal trip planner)"
PHOTO_ALIAS = {"uji_bridge": "uji"}  # plan id -> photo manifest id
OVERPASS = ["https://overpass-api.de/api/interpreter",
            "https://overpass.private.coffee/api/interpreter",
            "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]


def http(url, data=None, tries=6):
    delay = 4
    for i in range(tries):
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=180) as r:
                return r.read()
        except Exception as e:  # retry with backoff
            print(f"   retry {i + 1}: {e}")
            time.sleep(delay)
            delay *= 2
    raise RuntimeError("failed: " + url)


def cached(key, fetch):
    path = os.path.join(CACHE, hashlib.sha1(key.encode()).hexdigest()[:16] + ".json")
    if os.path.exists(path):
        return json.load(open(path))
    data = fetch()
    json.dump(data, open(path, "w"))
    return data


def overpass(query):
    def fetch():
        last = None
        for ep in OVERPASS * 2:
            try:
                raw = http(ep, urllib.parse.urlencode({"data": query}).encode(), tries=2)
                return json.loads(raw)
            except Exception as e:
                last = e
                time.sleep(5)
        raise RuntimeError(last)
    return cached("ovp:" + query, fetch)


def osrm(profile, coords):
    path = ";".join(f"{lon:.6f},{lat:.6f}" for lat, lon in coords)
    url = (f"https://routing.openstreetmap.de/routed-{profile}/route/v1/driving/{path}"
           "?overview=full&geometries=geojson&steps=false")

    def fetch():
        time.sleep(1)
        return json.loads(http(url))
    d = cached("osrm:" + url, fetch)
    r = d["routes"][0]
    return [(lat, lon) for lon, lat in r["geometry"]["coordinates"]], r["distance"], r["duration"]


def hav(a, b):
    R = 6371000.0
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))


# ---------- rail graph
_graphs = {}


def rail_graph(key):
    if key in _graphs:
        return _graphs[key]
    spec = LINES[key]
    if spec[0] == "rel":
        ids = ",".join(str(i) for i in spec[1])
        q = f'[out:json][timeout:180];relation(id:{ids});way(r)["railway"];out geom;'
    else:
        s, w, n, e = spec[2]
        q = f'[out:json][timeout:180];way["railway"~"rail|subway|monorail"]{spec[1]}({s},{w},{n},{e});out geom;'
    data = overpass(q)
    adj, owner = {}, {}
    for wi, el in enumerate(data["elements"]):
        g = el.get("geometry")
        if not g or el.get("tags", {}).get("railway") not in ("rail", "subway", "monorail", "light_rail", "tram", "narrow_gauge"):
            continue
        pts = [(round(p["lat"], 7), round(p["lon"], 7)) for p in g]
        for p in pts:
            owner.setdefault(p, set()).add(wi)
        for a, b in zip(pts, pts[1:]):
            d = hav(a, b)
            adj.setdefault(a, []).append((b, d))
            adj.setdefault(b, []).append((a, d))
    if not adj:
        raise RuntimeError("empty rail graph for " + key)
    # OSM ways of one line don't always share a node (e.g. track/bridge splits): bridge dangling ends
    grid = {}
    for v in adj:
        grid.setdefault((round(v[0], 3), round(v[1], 3)), []).append(v)
    for v in [v for v in adj if len(adj[v]) == 1]:
        gx, gy = round(v[0], 3), round(v[1], 3)
        best = None
        for dx in (-0.001, 0, 0.001):
            for dy in (-0.001, 0, 0.001):
                for u in grid.get((round(gx + dx, 3), round(gy + dy, 3)), []):
                    if owner[u] & owner[v]:
                        continue
                    d = hav(u, v)
                    if d < 60 and (best is None or d < best[0]):
                        best = (d, u)
        if best:
            adj[v].append((best[1], best[0]))
            adj[best[1]].append((v, best[0]))
    _graphs[key] = adj
    return adj


def nearest(adj, p):
    return min(adj, key=lambda v: hav(v, p))


def rail_path(key, a, b):
    adj = rail_graph(key)
    # Start/end on any track within 60 m of the station: double-track lines are often two
    # unconnected ways, and the right-direction track is not always the nearest one.
    def near(p):
        n = nearest(adj, p)
        r = max(60.0, hav(n, p) + 20)
        return [v for v in adj if hav(v, p) <= r]
    S, T = near(a), set(near(b))
    dist, prev = {v: hav(v, a) for v in S}, {}
    pq = [(d0, v) for v, d0 in dist.items()]
    heapq.heapify(pq)
    t = None
    while pq:
        d, u = heapq.heappop(pq)
        if u in T:
            t = u
            break
        if d > dist.get(u, 1e18):
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < dist.get(v, 1e18):
                dist[v], prev[v] = nd, u
                heapq.heappush(pq, (nd, v))
    if t is None:
        raise RuntimeError(f"no rail path {key} {a}->{b}")
    path, u = [t], t
    while u in prev:
        u = prev[u]
        path.append(u)
    path.reverse()
    s = path[0]
    snap = hav(s, a) + hav(t, b)
    return path, dist[t] - hav(s, a), snap


# ---------- geometry helpers
def great_circle(a, b, n=64):
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    d = 2 * math.asin(math.sqrt(math.sin((la2 - la1) / 2) ** 2 +
                                math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2))
    out = []
    for i in range(n + 1):
        f = i / n
        A, B = math.sin((1 - f) * d) / math.sin(d), math.sin(f * d) / math.sin(d)
        x = A * math.cos(la1) * math.cos(lo1) + B * math.cos(la2) * math.cos(lo2)
        y = A * math.cos(la1) * math.sin(lo1) + B * math.cos(la2) * math.sin(lo2)
        z = A * math.sin(la1) + B * math.sin(la2)
        out.append((math.degrees(math.atan2(z, math.hypot(x, y))), math.degrees(math.atan2(y, x))))
    return out, d * 6371000


def rdp(pts, eps):
    """Douglas-Peucker in metres (local equirectangular)."""
    if len(pts) < 3:
        return pts
    lat0 = math.radians(pts[0][0])
    xy = [(p[1] * 111320 * math.cos(lat0), p[0] * 110540) for p in pts]
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        (x1, y1), (x2, y2) = xy[i], xy[j]
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy) or 1e-9
        best, idx = 0.0, None
        for k in range(i + 1, j):
            x, y = xy[k]
            dd = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / L
            if dd > best:
                best, idx = dd, k
        if idx is not None and best > eps:
            keep[idx] = True
            stack += [(i, idx), (idx, j)]
    return [p for p, k in zip(pts, keep) if k]


def coord(pid):
    if pid in PLACES:
        return PLACES[pid][2], PLACES[pid][3]
    return STATIONS[pid][1], STATIONS[pid][2]


def label(pid):
    return PLACES[pid][0] if pid in PLACES else STATIONS[pid][0]


# ---------- build legs
def build_leg(leg):
    a, b = coord(leg["a"]), coord(leg["b"])
    mode = leg["mode"]
    via = [tuple(v) for v in leg.get("via", [])]
    if mode == "flight":
        geom, dist = great_circle(a, b)
        secs = (leg["minutes"] or 0) * 60
        eps = 0
    elif mode == "train":
        geom, dist, snap = rail_path(leg["line"], a, b)
        if snap > 400:
            print(f"   ! snap {snap:.0f} m on {leg['line']} {leg['a']}->{leg['b']}")
        geom = [a] + geom + [b] if snap > 25 else geom
        secs = (leg["minutes"] or 0) * 60
        eps = 6 if dist < 30000 else 25
    elif mode in ("car", "bus", "taxi"):
        geom, dist, secs = osrm("car", [a] + via + [b])
        if leg["minutes"]:
            secs = leg["minutes"] * 60
        eps = 5 if dist < 20000 else 15
    else:  # walk
        geom, dist, secs = osrm("foot", [a] + via + [b])
        if leg["minutes"]:
            secs = leg["minutes"] * 60
        eps = 2
    if eps:
        geom = rdp(geom, eps)
    line_name = LINES[leg["line"]][-1] if leg.get("line") else ""
    return {
        "mode": mode, "a": leg["a"], "b": leg["b"], "aName": label(leg["a"]), "bName": label(leg["b"]),
        "line": line_name, "note": leg.get("note", ""),
        "min": round(secs / 60), "km": round(dist / 1000, 2),
        "geom": [[round(p[0], 5), round(p[1], 5)] for p in geom],
    }


def build_items(items):
    out = []
    for it in items:
        if "stop" in it:
            out.append({"type": "stop", "place": it["stop"], "time": it["time"], "note": it["note"], "stay": it["stay"]})
        else:
            print(f"  {it['mode']:6} {it['a']} -> {it['b']}")
            leg = build_leg(it)
            leg["type"] = "leg"
            out.append(leg)
    return out


YEN_PER_USD = 158
IMG = os.path.join(os.path.dirname(HERE), "img")
CONTENT = os.path.join(HERE, "content")
SUN_AT = {"journey": (35.68, 139.77), "tokyo": (35.68, 139.77), "fuji": (35.50, 138.76), "transfer": (35.0, 135.76), "kyoto": (35.0, 135.76)}


def load_json(path, default):
    try:
        with open(path) as f:
            return json.load(f)
    except (OSError, ValueError) as e:
        if os.path.exists(path):
            print("!! could not read", path, e)
        return default


def thumb(rel):
    """img/x.jpg -> img/t/x.jpg (480px wide), made with macOS sips when missing or stale."""
    src = os.path.join(os.path.dirname(HERE), rel)
    if not os.path.exists(src):
        return None
    out_rel = os.path.join("img", "t", os.path.relpath(rel, "img").replace(os.sep, "_"))
    out = os.path.join(os.path.dirname(HERE), out_rel)
    if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(src):
        os.makedirs(os.path.dirname(out), exist_ok=True)
        import subprocess
        subprocess.run(["sips", "-Z", "480", "-s", "formatOptions", "78", src, "--out", out], capture_output=True)
    return out_rel


DOC_FILE = "Japan — Flights & Hotels — 7–17 November 2026.md"
# the tourist-Japanese phrasebook (japanese/*.md), shown under Guide → Phrasebook in this order
PHRASEBOOK = ["basics", "airport", "trains", "hotel", "food", "shopping", "getting-around", "sightseeing", "chit-chat", "girls", "signs", "emergencies"]


def phrasebook():
    out = []
    for pid in PHRASEBOOK:
        md = open(os.path.join(os.path.dirname(os.path.dirname(HERE)), "japanese", pid + ".md"), encoding="utf-8").read()
        # '# Title', then a one-line intro; the app shows both in its own header
        title, rest = md.split("\n", 1)
        lede, body = rest.strip().split("\n", 1)
        out.append({"id": pid, "title": title.lstrip("# ").strip(), "lede": lede.strip(), "md": body.strip()})
    return out


# flashcards (Words tab): the numbered sentences of each phrasebook file. "say" = the bold lines under ## Sentences
# (cards: English → say it in Japanese), "hear" = the lines under ## You'll hear (cards: hear Japanese → English).
# Topics in the phrasebook's suggested study order (README.md); signs.md has no sentences.
CARD_TOPICS = ["basics", "airport", "trains", "hotel", "food", "shopping", "getting-around", "sightseeing", "chit-chat", "girls", "emergencies"]
# the core set: all of basics.md, and the first 2 sentences of each situation (### heading) elsewhere: each file puts
# the key lines of a situation first
CORE_PER_SITUATION = 2


def sentences():
    notes, seen = [], set()
    jp_re = re.compile(r"[\u3040-\u30ff]")
    for pid in CARD_TOPICS:
        md = open(os.path.join(os.path.dirname(os.path.dirname(HERE)), "japanese", pid + ".md"), encoding="utf-8").read()
        md = md.split("\n## Vocabulary", 1)[0]
        kind, sub, nth, cur = None, "", 0, None
        for line in md.splitlines():
            if line.startswith("## "):
                kind = {"## Sentences": "say", "## You'll hear": "hear"}.get(line.strip())
                sub, nth, cur = "", 0, None
                continue
            if not kind:
                continue
            if line.startswith("### "):
                sub, nth, cur = line[4:].strip(), 0, None
                continue
            m = re.match(r"^\d+\. (.+)$", line)
            if m:
                body, cur = m.group(1).strip(), None
                if kind == "say":  # 12. **これ、ください。**  (kana line and English line follow, indented)
                    j, e = body.strip("* "), ""
                elif body.startswith("**"):  # 3. **お一人様ですか。（おひとりさまですか。）** Just one person?
                    k = body.rindex("**")
                    j, e = body[:k].replace("**", "").strip(), body[k + 2:].strip()
                else:  # 2. 少々お待ちください。（しょうしょうおまちください。） — Please wait a moment.
                    j, _, e = body.partition(" — ")
                j, r = j.strip(), ""
                if kind == "hear":  # each variant may end in its reading: 何名様ですか。（なんめいさまですか。）
                    parts = [hear_split(v) for v in j.split(" / ")]
                    j, r = " / ".join(p[0] for p in parts), " / ".join(p[1] for p in parts)
                if j in seen:
                    continue
                seen.add(j)
                nth += 1
                cur = {"id": hashlib.sha1(j.encode()).hexdigest()[:10], "t": pid, "s": sub, "k": kind, "j": j,
                       "r": r if r != j else "", "e": e.strip()}
                if pid == "basics" or nth <= CORE_PER_SITUATION:
                    cur["c"] = 1
                notes.append(cur)
                continue
            t = line.strip()
            if cur is None or not t or not line.startswith(" ") or t.startswith("- "):
                if t.startswith("- ") or not line.startswith(" "):
                    cur = None if not line.startswith(" ") else cur
                continue
            latin = re.sub("|".join(re.findall(r"[A-Za-z]+", cur["j"])) or "^$", "", t)  # Suica, ATM… are kept in the reading
            if not cur["e"] and not cur["r"] and jp_re.search(t) and not re.search(r"[A-Za-z]", latin):
                cur["r"] = t if t != cur["j"] else ""  # the kana reading under a say line
            elif not cur["e"]:
                cur["e"] = t
    for n in notes:
        if not n["e"]:
            print("!! sentence without English:", n["t"], n["j"])
    # romaji made by build/romaji.py (cutlet/MeCab, checked against the kana line)
    romaji = load_json(os.path.join(CONTENT, "romaji.json"), {})
    missing = 0
    for n in notes:
        if n["j"] in romaji:
            n["o"] = romaji[n["j"]]
        else:
            missing += 1
    if missing:
        print(f"!! {missing} sentences without romaji: run build/romaji.py")
    return notes


def hear_split(v):
    """'面白いですね（笑）。（おもしろいですね（わら）。）' → ('面白いですね（笑）。', 'おもしろいですね（わら）。'): the last （） group
    is the reading when it has no kanji and the text before it has some."""
    kanji = r"[\u4e00-\u9fff]"
    if re.search(r"（[\u3040-\u30ff、。]+）.", v):  # readings inside the line: 搭乗口は（とうじょうぐちは）〇番です。（ばんです。）
        return ruby_split(v)
    if v.endswith("）"):
        depth, k = 0, len(v) - 1
        while k >= 0:
            depth += {"）": 1, "（": -1}.get(v[k], 0)
            if not depth:
                break
            k -= 1
        if k > 0 and not re.search(kanji, v[k + 1:-1]) and re.search(kanji, v[:k]):
            return v[:k], v[k + 1:-1]
    return v, v


def ruby_split(s):
    """'高速（こうそく）（道路（どうろ））' → ('高速（道路）', 'こうそく（どうろ）').
    A reading in （） replaces the text before it back to the last space, ( or ) or the previous group;
    a （） group right after another one is a note and is kept (split the same way)."""
    word, read, chunk, i = "", "", "", 0
    while i < len(s):
        ch = s[i]
        if ch == "（":
            depth, j = 1, i + 1
            while depth:
                if j == len(s):
                    raise ValueError(f"unclosed （ in vocabulary row: {s}")
                depth += {"（": 1, "）": -1}.get(s[j], 0)
                j += 1
            inner = s[i + 1:j - 1]
            if chunk:
                word, read, chunk = word + chunk, read + inner, ""
            else:
                w, r = ruby_split(inner)
                word, read = word + "（" + w + "）", read + "（" + r + "）"
            i = j
            continue
        chunk += ch
        if ch in " ()":
            word, read, chunk = word + chunk, read + chunk, ""
        i += 1
    return word + chunk, read + chunk


def doc_slug(text):
    """GitHub-style heading anchor (same rule as slug() in app.js)."""
    import unicodedata
    t = "".join(ch for ch in text.lower() if ch in " _-" or ch.isspace() or unicodedata.category(ch)[0] in "LN")
    return re.sub(r"\s", "-", t)


def credit_of(c):
    return {k: c.get(k) for k in ("author", "license", "source", "title")}


def sun_times(date, lat, lon, tz=9):
    """Sunrise/sunset (NOAA approximation, ±1 min) as local HH:MM."""
    y, m, d = map(int, date.split("-"))
    n = (time.mktime((y, m, d, 12, 0, 0, 0, 0, 0)) - time.mktime((y, 1, 1, 12, 0, 0, 0, 0, 0))) // 86400 + 1
    g = 2 * math.pi / 365 * (n - 1)
    eqt = 229.18 * (0.000075 + 0.001868 * math.cos(g) - 0.032077 * math.sin(g) - 0.014615 * math.cos(2 * g) - 0.040849 * math.sin(2 * g))
    decl = 0.006918 - 0.399912 * math.cos(g) + 0.070257 * math.sin(g) - 0.006758 * math.cos(2 * g) + 0.000907 * math.sin(2 * g)
    ha = math.degrees(math.acos(math.cos(math.radians(90.833)) / (math.cos(math.radians(lat)) * math.cos(decl)) - math.tan(math.radians(lat)) * math.tan(decl)))
    fmt = lambda mins: f"{int(mins // 60):02d}:{int(round(mins % 60)):02d}"
    rise = 720 - 4 * (lon + ha) - eqt + tz * 60
    sett = 720 - 4 * (lon - ha) - eqt + tz * 60
    dl = sett - rise
    return {"rise": fmt(rise), "set": fmt(sett), "daylight": f"{int(dl // 60)}h{int(dl % 60):02d}"}


AKA = {}  # place id -> official/alternative name shown under the title (e.g. for booking searches)


def entry_yen(info, kind):
    """Entry fee in yen from facts.cost: 'Free…' -> 0; first '¥1,234' -> 1234 for sights only.

    Shops, food, hotels and transport hubs get None: their prices are spending, taxes or fares
    (fares are already counted on the legs), not admission.
    """
    cost = ((info or {}).get("facts") or {}).get("cost") or ""
    if re.match(r"\s*free\b", cost, re.I):
        return 0
    if kind not in ("temple", "sight", "park"):
        return None
    m = re.search(r"¥\s?([\d,]+)", cost)
    return int(m.group(1).replace(",", "")) if m else None


def main():
    import prep
    credits = {}
    for f in CREDITS:
        credits.update(load_json(f, {}))
    gallery = {}
    for f in sorted(glob.glob(os.path.join(IMG, "credits-gallery-*.json"))):
        gallery.update(load_json(f, {}))
    content = {}
    for f in sorted(glob.glob(os.path.join(CONTENT, "places-*.json"))):
        content.update(load_json(f, {}))
    logistics = load_json(os.path.join(CONTENT, "logistics.json"), {})

    places = {}
    for pid, (name, jp, lat, lon, kind) in PLACES.items():
        c = credits.get(pid) or credits.get(PHOTO_ALIAS.get(pid, ""))
        gal = [g for g in gallery.get(pid, []) if os.path.exists(os.path.join(os.path.dirname(HERE), g["file"]))]
        info = content.get(pid)
        places[pid] = {"name": name, "jp": jp, "lat": lat, "lon": lon, "kind": kind,
                       "img": c["file"] if c else None, "thumb": thumb(c["file"]) if c else None,
                       "caption": (c.get("caption") or c.get("note")) if c else None,
                       "credit": credit_of(c) if c else None,
                       "gallery": [{"img": g["file"], "thumb": thumb(g["file"]), "caption": g.get("caption"), "credit": credit_of(g)} for g in gal],
                       "info": info, "entry_jpy": entry_yen(info, kind), "aka": AKA.get(pid)}

    fares = logistics.get("fares", {})
    used_fares = set()

    def add_fares(items):
        for it in items:
            if it.get("type") != "leg" or it["mode"] not in ("train", "bus"):
                continue
            key = f"{it['aName']} → {it['bName']}"
            f = fares.get(key)
            if f:
                used_fares.add(key)
                it["fare"] = {"ic_jpy": f.get("ic_jpy") or f.get("ticket_jpy"), "ticket_jpy": f.get("ticket_jpy"), "note": f.get("note")}
        return items

    days = []
    for d in DAYS:
        print(d["id"], d["title"])
        day = {k: v for k, v in d.items() if k not in ("items", "variants", "hero", "hero_caption")}
        day["items"] = add_fares(build_items(d["items"]))
        h = credits.get(d.get("hero", ""))
        if h:
            day["heroImg"] = {"img": h["file"], "thumb": thumb(h["file"]), "name": d.get("hero_caption", d["title"]),
                              "caption": d.get("hero_caption", d["title"]), "credit": credit_of(h)}
        if d.get("variants"):
            # the default route is the day itself; the app swaps in the others (see applyVariant in app.js)
            day["variants"] = [{"id": v["id"], "label": v["label"], "note": v["note"]} for v in d["variants"][:1]]
            for v in d["variants"][1:]:
                print(f" variant {v['id']}")
                day["variants"].append({**v, "items": add_fares(build_items(v["items"]))})
        if d["region"] != "journey":
            day["sun"] = sun_times(d["date"], *SUN_AT[d["region"]])
        days.append(day)

    doc_path = os.path.join(os.path.dirname(os.path.dirname(HERE)), DOC_FILE)
    doc_md = open(doc_path, encoding="utf-8").read()
    heads = {doc_slug(h) for h in re.findall(r"^#{2,4} (.+)$", doc_md, re.M)}
    for d in days:
        for ref in d.get("doc", []):
            if doc_slug(ref) not in heads:
                print("!! doc ref not found:", d["id"], ref)
    # ship only places the plan uses (stops, leg ends, hotels); dropped ideas stay in places.py for later
    # optional stops named in day notes keep their guide pages
    used = {"akihabara", "radio_kaikan", "donki_akiba", "cosme"} | {d.get("sleep") for d in DAYS}
    for d in days:
        for v in [d] + d.get("variants", [])[1:]:
            used |= {f for f in v.get("focus") or []}
            for it in v.get("items", []):
                used |= {it["place"]} if it["type"] == "stop" else {it["a"], it["b"]}
    unused = sorted(p for p in places if p not in used)
    print("places not in the plan (left out of data.js; keep their photos in .dockerignore):", unused or "none")
    places = {p: v for p, v in places.items() if p in used}
    trip = {"places": places, "days": days, "yenPerUsd": YEN_PER_USD,
            "doc": {"md": doc_md, "file": DOC_FILE, "updated": time.strftime("%Y-%m-%d %H:%M", time.localtime(os.path.getmtime(doc_path)))},
            "essentials": logistics.get("essentials", []),
            "phrasebook": phrasebook(),
            "sentences": sentences(),
            "prep": {"bookings": prep.BOOKINGS, "deadlines": [{"date": a, "when": b, "text": c, "why": w} for a, b, c, w in sorted(prep.DEADLINES, key=lambda x: x[0])],
                     "costs": prep.COSTS, "documents": prep.DOCUMENTS, "packing": prep.PACKING},
            "contentChecked": "Oct 2026", "built": time.strftime("%Y-%m-%d %H:%M"),
            # offline basemap cut by build/maptiles.py; the dated name lets the service worker cache it safely
            "tiles": next(iter(sorted(glob.glob(os.path.join(os.path.dirname(OUT), "tiles", "japan-*.pmtiles")), reverse=True)), "").replace(os.path.dirname(OUT) + os.sep, "")}
    with open(OUT, "w") as f:
        f.write("// Generated by build/build.py — do not edit by hand.\nwindow.TRIP = ")
        json.dump(trip, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print("wrote", OUT, os.path.getsize(OUT) // 1024, "KB")
    sights = [p for p in PLACES if p in places and (PLACES[p][4] not in ("airport", "hotel") or p in ("hnd", "kix"))]
    print("photos missing:", [p for p in sights if not places[p]["img"]] or "none")
    print("galleries:", sum(1 for p in sights if places[p]["gallery"]), "/", len(sights))
    print("content:", sum(1 for p in places if places[p]["info"]), "/", len(places), "missing:", [p for p in places if not places[p]["info"]])
    legs = [f"{it['aName']} → {it['bName']}" for d in days for v in [d] + d.get("variants", [])[1:] for it in v["items"] if it.get("type") == "leg" and it["mode"] in ("train", "bus")]
    print("fares matched:", sum(1 for k in legs if k in used_fares), "/", len(legs), "unmatched:", sorted({k for k in legs if k not in used_fares}) or "none")


if __name__ == "__main__":
    main()
