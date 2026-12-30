"""Cut the offline basemap (Protomaps OSM build) down to the trip.

Writes itinerary/tiles/japan-<build>-<cut>.pmtiles (older ones are removed; <cut> changes with the areas, so caches never mix cuts) from three extracts joined into one file:
  low    whole trip corridor, z0–8 (overview)
  mid    each day's extent + 6 km, z9–13
  detail every stop and walk leg + 1.2 km, z14–15
Run: python3 -I build/maptiles.py [YYYYMMDD] [--dry-run]   (from itinerary/; needs `pmtiles` and `tile-join`)
"""
import glob, hashlib, json, math, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
WORK = os.path.join(HERE, "tiles")

def trip():
    src = open(os.path.join(ROOT, "data.js")).read()
    return json.loads(src[src.index("{"): src.rindex("}") + 1])

def box(lat, lon, km):
    dlat = km / 111.0
    dlon = km / (111.0 * math.cos(math.radians(lat)))
    return [lon - dlon, lat - dlat, lon + dlon, lat + dlat]

def merge(boxes):
    """Union overlapping rectangles so the region file stays small."""
    boxes = [list(b) for b in boxes]
    changed = True
    while changed:
        changed = False
        out = []
        while boxes:
            b = boxes.pop()
            for o in boxes:
                if b[0] <= o[2] and o[0] <= b[2] and b[1] <= o[3] and o[1] <= b[3]:
                    boxes.remove(o)
                    boxes.append([min(b[0], o[0]), min(b[1], o[1]), max(b[2], o[2]), max(b[3], o[3])])
                    changed = True
                    break
            else:
                out.append(b)
        boxes = out
    return boxes

def multipolygon(boxes):
    return {"type": "MultiPolygon", "coordinates": [[[[a, b], [c, b], [c, d], [a, d], [a, b]]] for a, b, c, d in boxes]}

def snap(b, g=0.01):
    """Round a rectangle outwards to a grid so near-duplicates collapse."""
    return (math.floor(b[0] / g) * g, math.floor(b[1] / g) * g, math.ceil(b[2] / g) * g, math.ceil(b[3] / g) * g)

def regions(T):
    P = T["places"]
    detail, mid = set(), set()
    for d in T["days"]:
        if d["id"] in ("d0", "d10"):
            continue
        for it in d["items"] + [i for v in d.get("variants", [])[1:] for i in v["items"]]:  # other routes too
            if it["type"] == "stop":
                p = P[it["place"]]
                detail.add(snap(box(p["lat"], p["lon"], 1.2)))
                mid.add(snap(box(p["lat"], p["lon"], 4)))
                continue
            if it["mode"] == "flight":
                continue
            g = it["geom"]
            step = max(1, len(g) // 40)
            if it["mode"] == "walk":
                for lat, lon in g[::step] + [g[-1]]:
                    detail.add(snap(box(lat, lon, 0.6)))
            for lat, lon in (g[0], g[-1]):
                detail.add(snap(box(lat, lon, 0.8)))
            # long rides (Shinkansen, airport bus) only need the overview zooms in between
            if it["km"] < 40:
                for lat, lon in g[::step] + [g[-1]]:
                    mid.add(snap(box(lat, lon, 2)))
    return merge(sorted(detail)), sorted(mid)

def run(cmd):
    print("+", " ".join(cmd[:4]), "…")
    r = subprocess.run(cmd, capture_output=True, text=True)
    print((r.stdout + r.stderr).strip()[-600:])
    if r.returncode:
        sys.exit(r.returncode)

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    build = args[0] if args else "20261017"
    url = f"https://build.protomaps.com/{build}.pmtiles"
    os.makedirs(WORK, exist_ok=True)
    T = trip()
    detail, mid = regions(T)
    lats = [p["lat"] for p in T["places"].values() if 30 < p["lat"] < 40 and 130 < p["lon"] < 142]
    lons = [p["lon"] for p in T["places"].values() if 30 < p["lat"] < 40 and 130 < p["lon"] < 142]
    low = [min(lons) - 1.5, min(lats) - 1.2, max(lons) + 1.5, max(lats) + 1.2]
    print(f"low bbox {low}; mid {len(mid)} boxes; detail {len(detail)} boxes")
    for name, geom in (("mid", multipolygon(mid)), ("detail", multipolygon(detail))):
        json.dump(geom, open(os.path.join(WORK, f"{name}.geojson"), "w"))
    extra = ["--dry-run"] if dry else []
    run(["pmtiles", "extract", url, os.path.join(WORK, "low.pmtiles"), "--bbox=" + ",".join(f"{v:.4f}" for v in low), "--maxzoom=8", *extra])
    run(["pmtiles", "extract", url, os.path.join(WORK, "mid.pmtiles"), "--region=" + os.path.join(WORK, "mid.geojson"), "--minzoom=9", "--maxzoom=13", *extra])
    run(["pmtiles", "extract", url, os.path.join(WORK, "detail.pmtiles"), "--region=" + os.path.join(WORK, "detail.geojson"), "--minzoom=14", "--maxzoom=15", *extra])
    if dry:
        return
    cut = hashlib.sha1(json.dumps([low, mid, detail]).encode()).hexdigest()[:6]
    OUT = os.path.join(ROOT, "tiles", f"japan-{build}-{cut}.pmtiles")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    for old in glob.glob(os.path.join(ROOT, "tiles", "japan-*.pmtiles")):
        if old != OUT:
            os.remove(old)
    run(["tile-join", "--force", "--no-tile-size-limit", "-o", OUT,
         *(os.path.join(WORK, f"{n}.pmtiles") for n in ("low", "mid", "detail"))])
    print("wrote", OUT, os.path.getsize(OUT) // 1_000_000, "MB — now re-run build/build.py so data.js points at it")

if __name__ == "__main__":
    main()
