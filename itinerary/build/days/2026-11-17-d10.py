# Tue 17 Nov — Home
from kit import L, S

DAY = dict(
    id="d10", date="2026-11-17", region="journey", sleep=None,
    title="Home",
    summary="KIX 00:15 → Incheon 02:15 (stay airside, T2 → T1) → 10:00 → Tashkent 13:10.",
    items=[
        S("kix", "00:15", "OZ117: seat chosen at online check-in (opens Nov 15 00:15), else at the counter."),
        L("flight", "kix", "icn", note="OZ117", minutes=120),
        S("icn", "02:15", "Airside train T2 → T1. HY512 at 10:00, seat ••A."),
        L("flight", "icn", "tas", note="HY512", minutes=430),
        S("tas", "13:10", "Home."),
    ],
    todo=[
        "Kansai: tax-refund kiosk (T1 4F) first, then the Asiana counter: 'Please check my bag through to Tashkent; I stay in transfer at Incheon. Both boarding passes, please.' Bag tag must say TAS.",
        "Power bank with you or in the seat pocket on OZ117, not in the overhead bin (Asiana rule).",
        "Incheon: follow green 'Transfer' signs, don't pass Korean immigration; airside train T2 → T1.",
        "Tashkent: bag missing → airline desk first (get the file reference), then Blue Ribbon Bags within 24 h (••••). Phone: Beeline back as the data line, remove the Japan eSIM.",
        "Next weeks: check card statements for the tax-free refunds. Keep receipts, boarding passes and bag-tag stickers until all refunds and claims are done.",
    ],
    doc=["Return — Asiana + Uzbekistan Airways (16h55)", "Lost luggage cover — Blue Ribbon Bags"],
    info=dict(
        weather={
            "high_c": 12.0,
            "low_c": 4.3,
            "rain_note": "You stay airside at Incheon (arrive 02:15), so outdoor weather matters only for Tashkent. Incheon November normal (KMA 1991–2020 via Wikipedia): high 12.0°C, low 4.3°C, 50.8 mm. Tashkent November normal (1991–2020 via Wikipedia, sources Pogoda.ru.net/NOAA): high 14.1°C, low 3.6°C, 51.2 mm. Arrive 13:10, so expect about 12–14°C in the afternoon. Keep a warm layer in the 10 kg cabin allowance.",
            "source": "https://en.wikipedia.org/wiki/Incheon ; https://en.wikipedia.org/wiki/Tashkent",
        },
        sun="",
        foliage="Not applicable (travel day).",
        bookings=[
            {"what": "OZ117 seat (none reserved yet) and online check-in", "when_to_book": "Online check-in opens Sun 15 Nov 00:15 Japan time (Sat 20:15 Tashkent) and closes Mon 16 Nov 23:15 (Trip.com, Oct 23). Pick the seat then: Trip.com only offers 38B (middle, last row), so skip it. HY512 check-in opens Mon 16 Nov 10:05, closes Tue 08:00.", "how": "flyasiana.com or the Asiana app with PNR •••• / e-ticket ••••; otherwise at the KIX T1 counter. The ticket was issued by Uzbekistan Airways (250-…), so Asiana's online check-in may not accept it; the counter always works. Trip.com does not check you in", "status_hint": "Open to-do in the master doc §2. Single ticket to Tashkent: at the KIX counter ask for the bag to be tagged through to TAS and for both boarding passes (OZ117 + HY512). If you only get OZ117, get HY512's at the Incheon transfer desk."},
            {"what": "KIX tax-free customs check (refund method from 1 Nov 2026)", "when_to_book": "On arrival at KIX T1, ~19:30, BEFORE bag drop", "how": "Customs tax-free kiosks/counter in the public departure area (exact location and night hours at KIX unverified). Have your passport, the unused goods and the receipts ready. Registering in Visit Japan Web beforehand speeds it up (JNTO leaflet).", "status_hint": "Required to get the 10% back on tax-free purchases from Tokyo and Kyoto. Knives and liquids go in the checked bag after the check, so don't pack the tax-free items before customs sees them."},
        ],
        hours_check=[
            "00:15 OZ117 KIX T1 → 02:15 Incheon: Asiana uses Incheon T2 and Uzbekistan Airways (HY) uses T1 (official Incheon 'Airlines by terminal' list). So you must change terminals airside.",
            "Incheon airside route T2 → T1 (official transfer guide): follow green 'Transfer' signs → shuttle train (B1) to the Concourse → shuttle train to T1 (each 'boards every 5 minutes'; once on board you can't go back) → up to 2F transfer security → 3F → departure gates. Do NOT go through immigration (no Korean visa).",
            "UNVERIFIED: whether the airside shuttle trains run at 02:30–05:00. The official page gives no overnight hours, and the airport info line +82-1577-2600 runs 07:00–22:00 only. If the train isn't running when you arrive, stay airside in T2 (do not exit) and ask at the T2 transfer desk. You have about 7.5 h until HY512 at 10:00, so waiting until early morning is fine.",
            "HY512 transfer desk at T1: may open only around 07:00–08:00 (per the master doc; unverified). Boarding pass can also be issued at transfer desks near the gates (official). Seat ••A already reserved.",
            "13:10 arrive Tashkent T2.",
        ],
        cash="No yen needed after the KIX check-in; spend or keep the leftovers. Incheon airside takes cards. Keep about $20 in USD for small airside purchases and on arrival in Tashkent.",
        rain_plan="No outdoor plan. If OZ117 is delayed or cancelled, contact Trip.com (order ••••) and the airline at KIX. Blue Ribbon Bags lost-bag cover is •••• (report to the airline, then to BRB within 24 h).",
    ),
)
