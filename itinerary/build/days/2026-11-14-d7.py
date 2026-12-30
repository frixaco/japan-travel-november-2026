# Sat 14 Nov — Fushimi Inari · Kiyomizu-dera · Higashiyama
from kit import L, S

DAY = dict(
    id="d7", date="2026-11-14", region="kyoto", sleep="hotel_kyoto",
    title="Fushimi Inari · Kiyomizu-dera · Higashiyama",
    summary="Torii gates at 7:00, up to Yotsutsuji, lunch in Gion, Kiyomizu-dera until sunset, walk down Sannenzaka/Ninenzaka, then Mandarake and the Shinkyogoku arcades with dinner downtown.",
    items=[
        L("walk", "hotel_kyoto", "s_kyoto_hachijo", minutes=4),
        L("train", "s_kyoto", "s_inari", line="nara_s", note="JR Nara line → Inari, 2 stops", minutes=5),
        S("fushimi_inari", "07:00", "Senbon Torii before the tour groups."),
        L("walk", "fushimi_inari", "yotsutsuji", note="Uphill through the torii tunnels, many steps", minutes=40),
        S("yotsutsuji", "07:50", "View over Kyoto; turn back here (summit adds ~1h).", "20m"),
        L("walk", "yotsutsuji", "s_fushimi_inari", note="Back down", minutes=30),
        L("train", "s_fushimi_inari", "s_gion_shijo", line="keihan", note="Keihan → Gion-Shijo", minutes=8),
        S("gion", "11:30", "Lunch in Gion."),
        S("gojozaka", "13:15", "Kiyomizu-yaki pottery: look for a blue-and-white plate for Dad (no tea cups).", "~45m"),
        S("kiyomizu", "14:15", "Wooden stage over the maples; open 06:00–18:00. Leave by ~16:30 so the slope shops are still open.", "~2h"),
        S("sannenzaka", "16:30", "Stone steps, old shops (most close 17:00–18:00)."),
        S("ninenzaka", "16:55", "Starbucks in a townhouse; sunset ~16:53."),
        L("walk", "ninenzaka", "yasaka", note="via Nene-no-michi"),
        S("yasaka", "17:30", "Lanterns lit after dark; Kodai-ji's autumn light-up is on the way (Nene-no-michi). Tired? Go home from here: Keihan Gion-Shijo → Tofukuji → JR → Kyoto."),
        L("walk", "yasaka", "shinkyogoku", note="West along Shijo-dori over the Shijo bridge (Kamo river), ~12 min"),
        S("shinkyogoku", "17:50", "Kyoto otaku stop. First Mandarake, T8 4F (closes 20:00). If you skipped them on Fri: Kyoto IP Bookstore T8 6F (until 21:00, cards only) and Tower Records, OPA 9F across the crossing (until 21:00). Then walk north through the Shinkyogoku/Teramachi arcades (souvenirs, capsule toys) and eat by ~19:30: Musashi conveyor sushi at Kawaramachi-Sanjo (last entry 21:20) or Sen no Kaze ramen in Shinkyogoku (cash, until 21:00).", "~1h45"),
        L("bus", "shinkyogoku", "s_kyoto", note="City bus 4, 17 or 205 from Shijo-Kawaramachi (or Kawaramachi-Sanjo) → Kyoto Station, ~20 min. Or Hankyu 1 stop to Karasuma + subway 2 stops", minutes=20),
    ],
    todo=[
        "Tonight, 00:15 Japan time (= 20:15 Tashkent): OZ117 online check-in opens. Check in on flyasiana.com or the Asiana app (booking code ••••, your surname) and pick a window seat, A or F, not the last row; screenshot the boarding pass. If you're asleep, do it tomorrow morning; it stays open until 23:15 on Nov 16. Details: Guide → Flights & check-in.",
    ],
    doc=["Kyoto — from Fresa Inn (Kyoto Station)", "Taxis & paying"],
    info=dict(
        weather={
            "high_c": 17.6,
            "low_c": 8.7,
            "rain_note": "JMA 1991–2020 Kyoto normals for 14 Nov: high 17.6°C, low 8.7°C, about 2.7 mm/day, sunshine about 4.6 h. At 07:00 at Fushimi Inari expect about 9–10°C; the climb to Yotsutsuji warms you up.",
            "source": "https://www.data.jma.go.jp/obd/stats/etrn/view/nml_sfc_d.php?prec_no=61&block_no=47759&year=&month=11&day=&view=",
        },
        sun="",
        foliage="Fushimi Inari is not a maple spot; a few trees near Yotsutsuji may be starting to turn. Kiyomizu-dera typically peaks late Nov–early Dec (tenki.jp 'usual peak'); it was green on 17 Oct. On 14 Nov expect early colour: some red at the top of the valley below the stage, mostly green and orange. Higashiyama streets: slight colour. Tofuku-ji (optional morning stop on the Keihan line) peaked 15 Nov–7 Dec in 2025 (vegcale), so expect colouring to be starting. Sources: tenki.jp (Japan Weather Association) 2026 2nd forecast, 14 Oct: Kyoto (Arashiyama) peak from 13 Nov, same as last year; western Japan 'normal or later than normal'. Weathernews 2nd forecast, 8 Oct: Arashiyama peak from about 24 Nov, 'slightly later than normal' because of the warm autumn (3rd forecast due late Oct). Japan Meteorological Corporation (n-kishou) 1st forecast, 2 Sep, as reported by Jorudan/vegcale: Kyoto maples peak about 11 Dec, ginkgo about 27 Nov (secondary report, not seen on n-kishou itself). The forecasters disagree by up to 11 days. Treat early to mid colouring as the realistic expectation and peak as a bonus. ",
        bookings=[
            {"what": "Kiyomizu-dera autumn night special viewing", "when_to_book": "No booking needed", "how": "https://kiyomizudera.or.jp/en/", "status_hint": "Not on your date. The official 2026 calendar has the autumn night viewing 21–30 Nov (6:00–21:30, last entry 21:00). On 14 Nov the temple is open 6:00–18:00 only. No ticket needed; pay at the gate."},
            {"what": "Gion lunch ~11:30 on Saturday (optional)", "when_to_book": "Not needed: Hisago (oyakodon) and Izuju (inari sushi) are walk-in", "how": "Walk in; arrive 11:15–11:30", "status_hint": "Not booked. Saturday lunch in Gion in leaf season has queues; arrive at 11:15–11:30 or reserve (unverified for specific restaurants)."},
        ],
        hours_check=[
            "07:00 Fushimi Inari Senbon Torii: grounds open 24 h, free; the official site does not state hours (24 h is widely reported). The amulet office opens later in the morning (exact hours unverified), so buy omamori on the way down.",
            "07:50 Yotsutsuji: about 40 min up, 20 min stop, 30 min down, so you are at Keihan Fushimi-Inari around 08:40–09:00.",
            "GAP: PLAN.txt goes from about 09:00 straight to Gion lunch at 11:30, leaving about 2.5 h free. Suggested fillers on the way: (a) Tofuku-ji, Keihan Tofukuji station, 2 stops from Fushimi-Inari; Tsutenkyo bridge in early colour; autumn hours and fee unverified (2025 opened 8:30 in peak season). (b) Sanjusangen-do, Keihan Shichijo, official 8:30–17:00 until 15 Nov, last entry 16:30, open every day. (c) Kyoto National Museum 'Tale of Genji', open Saturday 9:00–17:30.",
            "13:15 Gojozaka/Chawanzaka pottery shops: open roughly 9:00/10:00 to 17:00/18:00, which fits 13:15 (shop hours unverified). Look for Dad's blue-and-white plate; have it wrapped well, it goes in the checked bag.",
            "14:15–16:30 Kiyomizu-dera: official 2026 hours for 1 Sep–20 Nov are 6:00–18:00, so closing at 18:00 is CONFIRMED for 14 Nov. Night viewing starts only 21 Nov, so there is no break or re-opening issue on your date. Sunset is around 16:50. Admission about $3.16 (¥500, unverified; the official site doesn't list it in readable form).",
            "16:30–17:15 Sannenzaka/Ninenzaka: most shops here close around 17:00–18:00 (unverified, typical), so shop first on the way down (16:30–17:00) and take photos as the lanterns come on. If you want more shopping time, leave Kiyomizu-dera a bit earlier.",
            "17:30 Yasaka Shrine: open 24 h (unverified), lanterns lit; fine at any hour.",
            "17:50 Takashimaya T8 (checked 13 Nov, official): building 10:30–20:00; Mandarake 4F 12:00–20:00; Kyoto IP Bookstore 6F 8:30–21:00, cashless only, after 20:00 enter by the 1F west door on Shijo-dori. Tower Records Kyoto, Kawaramachi OPA 9F, 11:00–21:00 (official). Musashi Sanjo 11:00–21:45, last entry 21:20 (official). Arcade shops roughly to 20:00–21:00 (unverified).",
        ],
        cash="About $50 (¥7,900). Fushimi Inari omamori and charms are about $3–10 (¥500–1,500) each, likely cash. Kiyomizu-dera admission is about $3.16 (¥500, cash; card acceptance unverified). Pottery shops on Chawanzaka: bigger ones take cards, small ones may be cash-only. Street snacks are cash. Keihan/JR and the city bus home run on Suica. Evening: Tower takes cards (Mandarake: cards likely, unverified), the IP Bookstore is cards only, Sen no Kaze ramen is cash only.",
        rain_plan="Keep Fushimi Inari: the torii tunnels give partial cover and rain thins the crowds, but the stone steps get slippery. Swap Kiyomizu-dera and Higashiyama for indoor stops near Keihan Shichijo: Sanjusangen-do (8:30–17:00, indoor hall of 1,001 statues; fee about $3.80 (¥600), unverified) plus Kyoto National Museum (Sat 9:00–17:30, 'Tale of Genji', $13.92 (¥2,200)). Then the covered Nishiki Market and Teramachi/Shinkyogoku arcades. Move Kiyomizu-dera to the morning of 16 Nov if 16 Nov is dry: it opens at 6:00, about 25 min from the hotel; buy the pottery on Chawanzaka in the same trip.",
    ),
)
