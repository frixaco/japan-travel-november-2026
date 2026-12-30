"""Geocode every stop and station with Nominatim (OSM). Caches to cache/geocode.json.

Run: python3 -I build/geocode.py   (from itinerary/)
"""
import json, os, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "cache", "geocode.json")
UA = "JapanTripItinerary/1.0 (personal trip planner)"

# id -> Nominatim free-text query (Japan only)
QUERIES = {
    # airports & hotels
    "hnd": "Haneda Airport Terminal 3",
    "kix": "Kansai International Airport Terminal 1",
    "hotel_tokyo": "スーパーホテルPremier秋葉原",
    "hotel_kyoto": "相鉄フレッサイン 京都駅八条口",
    # Tokyo
    "akihabara": "Akihabara Electric Town",
    "donki_akiba": "ドン・キホーテ 秋葉原店",
    "radio_kaikan": "秋葉原ラジオ会館",
    "mandarake": "まんだらけコンプレックス",
    "sensoji": "Senso-ji",
    "kaminarimon": "Kaminarimon",
    "kappabashi": "かっぱ橋道具街",
    "ueno_park": "Ueno Park",
    "ameyoko": "アメ横",
    "kanda_myojin": "Kanda Myojin",
    "tmg": "東京都庁第一本庁舎",
    "nakano_broadway": "Nakano Broadway",
    "kinokuniya": "紀伊國屋書店 新宿本店",
    "omoide_yokocho": "思い出横丁",
    "shibuya_parco": "渋谷PARCO",
    "meiji_jingu": "明治神宮 本殿",
    "takeshita": "竹下通り",
    "cosme": "@cosme TOKYO",
    "shibuya_sky": "渋谷スクランブルスクエア",
    "shibuya_crossing": "Shibuya Crossing",
    "tokyo_station": "東京駅 丸の内駅舎",
    "character_street": "東京キャラクターストリート",
    # Fuji
    "chureito": "忠霊塔 新倉山浅間公園",
    "honcho": "本町通り 富士吉田市 下吉田",
    "oshino_hakkai": "忍野八海",
    "lawson": "ローソン 富士河口湖町役場前店",
    "momiji_corridor": "もみじ回廊",
    "oishi_park": "大石公園",
    # Kyoto
    "kyoto_station": "Kyoto Station",
    "gion": "花見小路通",
    "yasaka": "八坂神社",
    "pontocho": "先斗町",
    "fushimi_inari": "伏見稲荷大社",
    "yotsutsuji": "四ツ辻 伏見稲荷",
    "kiyomizu": "清水寺 本堂",
    "gojozaka": "五条坂 京都",
    "sannenzaka": "三年坂",
    "ninenzaka": "二年坂",
    "bamboo": "竹林の小径",
    "tenryuji": "天龍寺",
    "togetsukyo": "渡月橋",
    "kinkakuji": "鹿苑寺",
    "byodoin": "平等院",
    "uji_bridge": "宇治橋 宇治市",
    "todaiji": "東大寺 大仏殿",
    "nara_park": "奈良公園",
    "kasuga": "春日大社",
    "nishiki": "錦市場",
    # stations
    "st_hnd3": "羽田空港第3ターミナル駅 東京モノレール",
    "st_hamamatsucho": "浜松町駅",
    "st_akihabara": "秋葉原駅",
    "st_suehirocho": "末広町駅",
    "st_asakusa_ginza": "浅草駅 東京メトロ銀座線",
    "st_shinjuku": "新宿駅",
    "st_nakano": "中野駅 東京都",
    "st_shibuya": "渋谷駅",
    "st_harajuku": "原宿駅",
    "st_tokyo": "東京駅",
    "st_kyoto": "京都駅",
    "st_inari": "稲荷駅",
    "st_fushimi_inari_keihan": "伏見稲荷駅",
    "st_gion_shijo": "祇園四条駅",
    "st_shijo_karasuma": "四条駅 京都市営地下鉄",
    "st_tofukuji": "東福寺駅",
    "st_saga_arashiyama": "嵯峨嵐山駅",
    "st_torokko_saga": "トロッコ嵯峨駅",
    "st_torokko_kameoka": "トロッコ亀岡駅",
    "st_umahori": "馬堀駅",
    "st_emmachi": "円町駅",
    "st_kitaoji": "北大路駅",
    "st_uji": "宇治駅 JR",
    "st_nara": "奈良駅 JR",
}


def nominatim(q):
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": q, "format": "jsonv2", "countrycodes": "jp", "limit": 3, "accept-language": "en"})
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def main():
    cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
    only = set(sys.argv[1:])
    for pid, q in QUERIES.items():
        if pid in cache and not only:
            continue
        if only and pid not in only:
            continue
        try:
            res = nominatim(q)
        except Exception as e:  # keep going; report at the end
            print("ERR", pid, e)
            res = []
        cache[pid] = {"q": q, "results": [
            {"lat": float(x["lat"]), "lon": float(x["lon"]), "name": x.get("display_name", "")[:140],
             "type": f'{x.get("category")}/{x.get("type")}'} for x in res]}
        top = cache[pid]["results"][0] if res else None
        print(pid, "->", (round(top["lat"], 5), round(top["lon"], 5), top["type"], top["name"][:80]) if top else "NOT FOUND")
        time.sleep(1.1)
    json.dump(cache, open(CACHE, "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
