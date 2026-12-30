"""The trip plan, assembled from days/*.py (one file per day, in file-name order).

A day file defines DAY = dict(...) with:
  id        "d3": used in URLs (#d3) and map colours; keep it stable
  date      "2026-11-10" (the weekday is worked out)
  region    journey | tokyo | fuji | transfer | kyoto  (sun times, trip-list grouping)
  title, summary
  sleep     place id of that night's hotel, or None
  doc       headings in the trip doc to link to
  todo      to-dos for the day
  info      weather / sun / foliage / bookings / hours_check / cash / rain_plan
  items     the route: S(...) stops and L(...) legs from kit.py
  — or —
  variants  alternative routes: [dict(id=, label=, note=, items=[...], + any of title/summary/todo/info/focus)].
            The first is the default. A variant's todo goes before the day's; its info keys replace the day's.
  optional  focus (place ids to frame on the map), tour, hero, hero_caption

Walking legs are filled in: between consecutive points more than 150 m apart, from where the day starts
(last night's hotel) to the first item, and from the last item back to `sleep`. Write L("walk", ...) yourself
only to add a note, fixed minutes or via points.

Check a change without building:  python3 -I build/plan.py
"""
import datetime, glob, math, os, runpy, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from kit import L  # noqa: E402
from places import LINES, PLACES, STATIONS  # noqa: E402

NEAR_M = 150
DAY_KEYS = {"id", "date", "region", "title", "summary", "sleep", "doc", "todo", "info", "items", "variants",
            "focus", "tour", "hero", "hero_caption"}
VARIANT_KEYS = {"id", "label", "note", "items", "title", "summary", "todo", "info", "focus"}
SWAP = ("title", "summary", "todo", "info", "focus")  # what a variant may change besides items


def where(pid):
    if pid in PLACES:
        return PLACES[pid][2:4]
    return STATIONS[pid][1:3]


def dist_m(a, b):
    (la1, lo1), (la2, lo2) = where(a), where(b)
    x = math.radians(lo2 - lo1) * math.cos(math.radians((la1 + la2) / 2))
    return 6371000 * math.hypot(x, math.radians(la2 - la1))


def fill_walks(items, start, end):
    """Insert the walking legs the day file leaves out."""
    out, cur = [], start
    for it in items:
        a = it.get("stop") or it["a"]
        if cur and a != cur and dist_m(cur, a) > NEAR_M:
            out.append(L("walk", cur, a))
        out.append(it)
        cur = it.get("stop") or it["b"]
    if end and cur and end != cur and dist_m(cur, end) > NEAR_M:
        out.append(L("walk", cur, end))
    return out


def check(days):
    errs, warns = [], []
    ids = [d.get("id") for d in days]
    for d in days:
        tag = f"{d.get('id')} ({d.get('_file')})"
        for k in ("id", "date", "region", "title", "summary"):
            if not d.get(k) and not (k in SWAP and d.get("variants") and all(v.get(k) for v in d["variants"])):
                errs.append(f"{tag}: missing {k}")
        for k in set(d) - DAY_KEYS - {"_file"}:
            errs.append(f"{tag}: unknown key {k!r}")
        if ("items" in d) == ("variants" in d):
            errs.append(f"{tag}: give either items or variants")
        if d.get("sleep") and d["sleep"] not in PLACES:
            errs.append(f"{tag}: sleep {d['sleep']!r} is not a place")
        for f in d.get("focus") or []:
            if f not in PLACES:
                errs.append(f"{tag}: focus {f!r} is not a place")
        routes = d.get("variants") or [{"id": "", "items": d.get("items") or []}]
        vids = [v.get("id") for v in routes]
        if len(set(vids)) != len(vids):
            errs.append(f"{tag}: duplicate variant ids {vids}")
        for v in routes:
            vt = tag + (f" [{v.get('id')}]" if v.get("id") else "")
            if "variants" in d:
                if not v.get("id") or not v.get("label") or not v.get("items"):
                    errs.append(f"{vt}: a variant needs id, label and items")
                for k in set(v) - VARIANT_KEYS:
                    errs.append(f"{vt}: unknown variant key {k!r}")
            last = ""
            for it in v.get("items") or []:
                if "stop" in it:
                    if it["stop"] not in PLACES:
                        errs.append(f"{vt}: stop {it['stop']!r} is not in PLACES")
                    t = it["time"]
                    if len(t) < 5 or t[2] != ":":
                        errs.append(f"{vt}: stop {it['stop']} time {t!r} should be HH:MM")
                    elif t < last and d.get("region") != "journey":
                        warns.append(f"{vt}: {it['stop']} at {t} comes after a {last} stop")
                    last = t[:5]
                else:
                    for e in (it["a"], it["b"]):
                        if e not in PLACES and e not in STATIONS:
                            errs.append(f"{vt}: leg end {e!r} is not a place or station")
                    if it["mode"] == "train" and it.get("line") not in LINES:
                        errs.append(f"{vt}: train {it['a']} → {it['b']} needs a line from LINES, got {it.get('line')!r}")
                    if it["mode"] not in ("walk", "train", "bus", "car", "taxi", "flight"):
                        errs.append(f"{vt}: unknown leg mode {it['mode']!r}")
    if len(set(ids)) != len(ids):
        errs.append(f"duplicate day ids: {ids}")
    dates = [d.get("date") or "" for d in days]
    if dates != sorted(dates):
        errs.append(f"days are not in date order: {dates}")
    for w in warns:
        print("  warning:", w)
    if errs:
        sys.exit("Plan errors:\n  " + "\n  ".join(errs))


def load():
    days = []
    for path in sorted(glob.glob(os.path.join(HERE, "days", "*.py"))):
        d = dict(runpy.run_path(path)["DAY"])
        d["_file"] = os.path.basename(path)
        days.append(d)
    check(days)
    out, prev_sleep = [], None
    for d in days:
        d.pop("_file")
        d["dow"] = datetime.date.fromisoformat(d["date"]).strftime("%a")
        d.setdefault("sleep", None)
        d.setdefault("doc", [])
        d.setdefault("todo", [])
        fill = lambda items: fill_walks(items, prev_sleep, d["sleep"])  # noqa: E731
        if "variants" in d:
            variants = []
            for v in d.pop("variants"):
                r = {"id": v["id"], "label": v["label"], "note": v.get("note", "")}
                for k in SWAP:
                    if k == "todo":
                        r[k] = list(v.get("todo", [])) + list(d["todo"])
                    elif k == "info" and (v.get("info") or d.get("info")):
                        r[k] = {**(d.get("info") or {}), **(v.get("info") or {})}
                    elif k in v or k in d:
                        r[k] = v.get(k, d.get(k))
                r["items"] = fill(v["items"])
                variants.append(r)
            d.update({k: variants[0][k] for k in (*SWAP, "items") if k in variants[0]})
            d["variants"] = variants
        else:
            d["items"] = fill(d["items"])
        prev_sleep = d["sleep"]
        out.append(d)
    return out


DAYS = load()

if __name__ == "__main__":
    for d in DAYS:
        n = [sum(1 for i in v["items"] if "stop" in i) for v in d.get("variants") or [d]]
        print(d["id"], d["date"], d["dow"], d["title"], "· stops", "/".join(map(str, n)),
              "· routes: " + ", ".join(v["label"] for v in d["variants"]) if d.get("variants") else "")
    print("plan OK")
