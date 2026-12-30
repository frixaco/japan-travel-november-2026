# Fri 13 Nov — Ueno Park · Jimbocho morning · Tokyo → Kyoto · Gion at night
from kit import L, S

_MORNING = [
    L("train", "s_akihabara", "s_ueno", line="keihin_n", note="Leave ~07:35. JR → Ueno, 2 stops; Park exit", minutes=4),
    S("ueno_park", "07:45", "Calm morning walk: the main avenue, Kiyomizu Kannon-do, Shinobazu Pond and Bentendo. Few people at this hour. Want Senso-ji too? Go there first at ~07:15 (it is quiet then) and take the Ginza line Asakusa → Ueno.", "~45m"),
    L("train", "s_ueno", "s_akihabara", line="keihin_s", note="JR → Akihabara, 2 stops, then ~15 min walk to Glitch", minutes=4),
    S("glitch_coffee", "09:00", "Light-roast pour-over. Weekday morning is the quiet time (weekend afternoons have queues). Ask the barista to pick a bean for you.", "~30m"),
    S("hotel_tokyo", "09:35", "Back to pack. Check out by 10:00; the suitcase is already on its way. Carry the backpack today (or see the backpack options in the to-dos).", "~25m"),
    S("ochanomizu", "10:10", "Optional: walk down Meidai-dori ('Guitar Street'): instrument shops (Shimokura opens ~10:45), the Hijiri-bashi bridge view over the river and trains.", "~20m"),
]

_AFTERNOON = [
    S("character_street", "13:10", "Quick look at Tokyo Character Street / Okashi Land if there's time (busy at Friday lunch). Buy an ekiben inside the Shinkansen gates; it's quicker. Be at the Tokaido Shinkansen gates (Yaesu side, blue 東海道新幹線 signs) by 13:40.", "~30m"),
    L("walk", "character_street", "s_tokyo_shinkansen"),
    L("train", "s_tokyo_shinkansen", "s_kyoto_shinkansen", line="shinkansen", note="Nozomi 261 14:00 → Kyoto 16:15 (ends at Shin-Osaka; get off at Kyoto) · car 3 seat E (right) for Fuji ~45–50 min out", minutes=135),
    S("hotel_kyoto", "16:30", "Hachijo exit (八条口, south side of Kyoto Station), ~4 min walk. Check in; suitcase should be waiting.", "3 nights"),
    L("walk", "hotel_kyoto", "s_kyoto_hachijo", minutes=4),
]

_GION = [
    L("train", "s_kyoto", "s_tofukuji", line="nara_s", note="JR Nara line → Tofukuji", minutes=3),
    L("walk", "s_tofukuji", "s_tofukuji_keihan", minutes=2),
    L("train", "s_tofukuji_keihan", "s_gion_shijo", line="keihan", note="Keihan → Gion-Shijo", minutes=5),
    S("gion", "17:30", "Lantern-lit Hanamikoji; maybe a maiko sighting."),
    S("yasaka", "18:15", "Lit up every night."),
    S("pontocho", "19:00", "Walk the narrow alley by the Kamo river, then a casual dinner close by: Sen no Kaze ramen (cash only, open until 21:00) or Musashi conveyor sushi. Backup for Made in Abyss Soundtrack 4 (ZMCZ-20002) if you missed it in Tokyo: Tower Records Kyoto, Kawaramachi OPA 9F (Hankyu Kyoto-Kawaramachi exit 3, 1 min), 11:00–21:00, irregular closures (official tower.jp)."),
    L("walk", "pontocho", "s_gion_shijo"),
    L("train", "s_gion_shijo", "s_tofukuji_keihan", line="keihan", note="Keihan → Tofukuji", minutes=5),
    L("walk", "s_tofukuji_keihan", "s_tofukuji", minutes=2),
    L("train", "s_tofukuji", "s_kyoto", line="nara_n", note="JR → Kyoto", minutes=3),
    L("walk", "s_kyoto_hachijo", "hotel_kyoto", minutes=4),
]

DAY = dict(
    id="d6", date="2026-11-13", region="transfer", sleep="hotel_kyoto",
    title="Ueno · Jimbocho · Tokyo → Kyoto · Gion at night",
    summary="Ueno Park at 07:45, Glitch Coffee at 09:00, check out, Ochanomizu Guitar Street (optional) and Jimbocho book town with a curry lunch, Shinkansen 14:00 (Nozomi 261) with seat E for Fuji, evening in Gion.",
    hero="shinkansen_fuji",
    hero_caption="Shinkansen passing Mt Fuji (sit in seat E)",
    variants=[
        dict(
            id="curry", label="Jimbocho curry", note="Book town 10:30, curry lunch, Mita line to Tokyo",
            items=_MORNING + [
                S("jimbocho", "10:30", "Book town: hundreds of used-book shops along Yasukuni-dori, many with manga, art and subculture floors (Komiyama opens 12:00 on Fridays). Wander, then a Jimbocho curry lunch (~12:00).", "~2h"),
                L("train", "s_jimbocho", "s_otemachi", line="mita", note="Toei Mita line → Otemachi, 1 stop, then ~10 min underground to Tokyo Station", minutes=3),
            ] + _AFTERNOON + _GION,
        ),
        dict(
            id="arata", label="Yakitori lunch", note="Optional: shorter Jimbocho, charcoal-grilled chicken lunch at Arata (Hongo-sanchome)",
            summary="Ueno Park at 07:45, Glitch Coffee at 09:00, check out, Ochanomizu Guitar Street (optional), a short Jimbocho wander, then a charcoal-grilled chicken lunch at Arata by Hongo-sanchome Station and the Marunouchi line to Tokyo for the 14:00 Shinkansen. Evening in Gion.",
            items=_MORNING + [
                S("jimbocho", "10:30", "Book town, short version: Yasukuni-dori used-book shops and the ¥100–300 carts. Leave by 11:30.", "~1h"),
                L("walk", "jimbocho", "arata", note="~25 min north via Hakusan-dori and Hongo-dori (about 1.3 km)"),
                S("arata", "11:55", "Charcoal-grilled chicken lunch (yakitori, Benifuji chicken). Weekday lunch 11:30–14:00, last order 13:30, about $7–13 (¥1,000–2,000). Visa/Mastercard OK. Come before 12:00: office workers fill it at noon. Lunch menu details unverified. Leave by 12:45.", "~50m"),
                L("walk", "arata", "s_hongo_sanchome", note="Marunouchi line exit 2, ~2 min"),
                L("train", "s_hongo_sanchome", "s_tokyo_marunouchi", line="marunouchi", note="Marunouchi line → Tokyo, direct, 4 stops (~8 min); then walk underground to the Yaesu side", minutes=8),
            ] + _AFTERNOON + _GION,
        ),
        dict(
            id="osaka", label="Osaka evening", note="Morning as 'Jimbocho curry'. Evening in Osaka instead of Gion: Dotonbori, then kushikatsu at a counter in Shinsekai · back ~21:55",
            title="Ueno · Jimbocho · Tokyo → Kyoto · Osaka at night",
            summary="Tokyo morning as planned (Ueno Park, Glitch Coffee, Jimbocho curry), Shinkansen 14:00 to Kyoto, drop the bags, then 28 min on the JR Special Rapid to Osaka: Dotonbori's lights and a takoyaki stand, a walk south to Shinsekai for kushikatsu at a counter, and back to Kyoto at 21:44. Gion is still on Saturday and Monday.",
            items=_MORNING + [
                S("jimbocho", "10:30", "Book town: hundreds of used-book shops along Yasukuni-dori, many with manga, art and subculture floors (Komiyama opens 12:00 on Fridays). Wander, then a Jimbocho curry lunch (~12:00).", "~2h"),
                L("train", "s_jimbocho", "s_otemachi", line="mita", note="Toei Mita line → Otemachi, 1 stop, then ~10 min underground to Tokyo Station", minutes=3),
            ] + _AFTERNOON + [
                L("train", "s_kyoto", "s_osaka", line="jr_kyoto", note="JR Kyoto line Special Rapid (新快速) 16:59 → Osaka 17:27 (check the board for 新快速 / Osaka), Suica. Any Special Rapid or Rapid to Osaka works; they run every ~15 min.", minutes=28),
                L("train", "s_umeda", "s_namba", line="midosuji", note="Midosuji line (red) Umeda → Namba, 4 stops, ~8 min; ~5 min walk from JR Osaka to the Midosuji platforms. Exit 14 for Dotonbori.", minutes=8),
                S("dotonbori", "17:55", "Neon, the canal and the Glico runner sign from Ebisubashi bridge. Get takoyaki at a stand and eat it standing next to it; the cooks chat while they turn the balls. Then walk the quiet stone lane of Hozenji Yokocho (lanterns, a moss-covered Fudo statue) one block south. For dinner here instead: an okonomiyaki counter where they cook on the griddle in front of you.", "~1h20"),
                L("walk", "dotonbori", "shinsekai", note="~25 min south along Sakaisuji, through Den Den Town (anime and game shops; most close ~20:00). Tired: Midosuji line Namba → Dobutsuen-mae, 2 stops."),
                S("shinsekai", "19:40", "Old-school, a bit scruffy, very Osaka. Kushikatsu (deep-fried skewers) dinner at a COUNTER, not a table: you sit in front of the cooks and they talk to you. No double-dipping in the shared sauce (use the cabbage to scoop more). Tsutenkaku tower is lit up above the street. Leave by ~20:40.", "~1h"),
                L("walk", "shinsekai", "s_dobutsuenmae"),
                L("train", "s_dobutsuenmae", "s_umeda", line="midosuji", note="Midosuji line → Umeda, 6 stops, 20:48 → 21:01. Walk ~5 min to JR Osaka.", minutes=13),
                L("train", "s_osaka", "s_kyoto", line="jr_kyoto", note="JR Special Rapid 21:15 → Kyoto 21:44 (platform 9 at Osaka for Kyoto). Hotel ~21:55.", minutes=29),
                L("walk", "s_kyoto_hachijo", "hotel_kyoto", minutes=4),
            ],
            todo=[
                "Check in first (~16:30), take the forwarded suitcase, pay the city tax, then go straight back to JR Kyoto for the 16:59 Special Rapid. The paper Haruka ticket pickup (in the to-dos below) takes ~5 min; do it on the way.",
                "Keep ≥ ¥2,000 on Suica: trains today ≈ $10.40 (¥1,640) for the Osaka round trip.",
                "At the counter: 'Osusume wa?' (what do you recommend?) gets the cooks talking. You don't have to start; Osaka people often do it for you.",
                "Hours (checked 9 Nov): Wanaka takoyaki 10:30–21:00 (cash or PayPay, $3.15–4.75 (¥500–750)); Kukuru takoyaki to 21:30 (cards OK); Daruma Shinsekai 11:00–22:30 (cash only, everyone orders one drink, soft drinks OK, 12 counter seats); Yaekatsu 10:30–~20:30, closed Thu, can close early when food runs out (cash only). Den Den Town shops close ~20:00.",
            ],
            info=dict(
                cash="About $95 (¥15,000), more than in Tokyo. Cash only: the kushikatsu counters (Daruma, Yaekatsu; ~$12–19 (¥2,000–3,000) for dinner) and Wanaka takoyaki (or PayPay). Cards OK: Kukuru takoyaki, Chibo and Mizuno okonomiyaki, Tokyo Station shops. Kyoto city tax $18.99 (¥3,000) at the hotel by card. Trains on Suica ≈ $10.40 (¥1,640) for the Osaka round trip.",
            ),
        ),
    ],
    todo=[
        "Check out by 10:00.",
        "Backpack, 2 options (be at the Shinkansen gates by 13:40): (1) Carry it all morning. Free, no extra time; pack it light the night before. (2) Leave it at the Super Hotel front desk (free) and pick it up at ~12:30 after lunch: Jimbocho → hotel ~15 min walk, then JR Akihabara → Tokyo (4 min) and Tokyo Station by ~13:05. Costs ~20 min of Jimbocho. Latest safe pickup: leave the hotel by 13:00.",
        "Train (BOOKED): Nozomi 261, Tokyo 14:00 → Kyoto 16:15, car 3 seat E, smartEX reservation ••••, ¥14,170 (≈ $92.78 as charged) paid. At the Shinkansen gate touch the iPhone Suica (designated on the booking) and take the seat-information slip. Backup: smartEX → Details → Display QR-Ticket. The board shows Shin-Osaka as the destination; get off at Kyoto, the first stop after Nagoya. Check the number 261 and the time, not just 'Nozomi'.",
        "Want more time? You can still switch trains in the smartEX app ('Change', free) until 4 min before 14:00, if you haven't gone through the gate. If you miss the train, the ticket is still valid for a non-reserved car (2 per Nozomi) on any later Nozomi today; Nov 13 isn't an all-reserved peak day (those are Nov 21–23 in 2026). Up to 12 Nozomi an hour leave Tokyo, so the worst case is a short queue. Source: smart-ex.jp FAQ, checked 23 Oct.",
        "On the Shinkansen, Fuji appears on the right (seat E) about 45–50 min after Tokyo (~14:45), between Mishima and Shin-Fuji; best at the Fuji River bridge.",
        "At Kyoto Station on arrival (~16:20): collect the paper ticket at a JR West ticket machine OUTSIDE the ticket gates at Kyoto Station (reservation no. •••• + the PIN saved in your phone notes, the same Visa, and your passport; if the machine won't take the passport, use the JR ticket office). It's the ticket for Monday's Haruka 49, Kyoto 18:00 → Kansai Airport 19:25, car 2 seat D. Check the date (16 Nov) and the time on it, then keep it with your passport.",
        "At the Kyoto hotel: collect the forwarded suitcase and pay the ¥3,000 city tax by card (the hotel takes no cash).",
    ],
    doc=["Tokyo → Kyoto (Nov 13)", "⛩️ Kyoto — Sotetsu Fresa Inn Kyoto-Hachijoguchi (相鉄フレッサイン京都駅八条口)"],
    info=dict(
        weather={
            "high_c": 17.8,
            "low_c": 8.9,
            "rain_note": "JMA 1991–2020 daily normals for Kyoto on 13 Nov: high 17.8°C, low 8.9°C, about 2.7 mm of rain per day on average, about 4.6 h of sunshine. November total is 73.9 mm. Tokyo morning (13 Nov normal): high 17.1°C, low 9.3°C. Evenings in Gion drop to about 10°C, so bring a light jacket.",
            "source": "https://www.data.jma.go.jp/obd/stats/etrn/view/nml_sfc_d.php?prec_no=61&block_no=47759&year=&month=11&day=&view=",
        },
        sun="",
        foliage="Tokyo morning: Tokyo ginkgo peak is forecast for about 29 Nov (Japan Meteorological Corporation via Jorudan), so trees around Marunouchi should be green to just yellowing. Kyoto evening (Gion, Yasaka, Maruyama Park): maples are only starting to turn. On 17 Oct tenki.jp listed every Kyoto spot as 'green leaves' (青葉). Typical peaks: Kiyomizu-dera late Nov–early Dec, Eikando mid–late Nov. Expect mostly green to slight colour; this is a night-atmosphere evening, not a foliage one. Sources: tenki.jp (Japan Weather Association) 2026 2nd forecast, 14 Oct: Kyoto (Arashiyama) peak from 13 Nov, same as last year; western Japan 'normal or later than normal'. Weathernews 2nd forecast, 8 Oct: Arashiyama peak from about 24 Nov, 'slightly later than normal' because of the warm autumn (3rd forecast due late Oct). Japan Meteorological Corporation (n-kishou) 1st forecast, 2 Sep, as reported by Jorudan/vegcale: Kyoto maples peak about 11 Dec, ginkgo about 27 Nov (secondary report, not seen on n-kishou itself). The forecasters disagree by up to 11 days. Treat early to mid colouring as the realistic expectation and peak as a bonus. ",
        bookings=[
            {"what": "Shinkansen Tokyo → Kyoto, Nozomi 261, Fri 13 Nov 14:00 → 16:15, seat E (right side, 2-seat row) for the Mt Fuji view", "when_to_book": "✅ Done 23 Oct. Checked live on smartEX 23 Oct: EX Hayatoku 21 (¥12,430) was sold out on every Nozomi 11:00–15:09; normal smartEX reserved seats were open on all. E seats free: Nozomi 261 had 9 in car 3; Nozomi 37 (13:30) only 3; Nozomi 263 (15:00) 9.", "how": "smartEX (https://smart-ex.jp/en/): Search Train → 13 Nov 14:00 Tokyo → Kyoto → Nozomi 261 → smart EX ¥14,170 → View seat map → pick an E seat. Ride with the QR ticket. Time changes are free before departure.", "status_hint": "BOOKED 23 Oct: car 3 seat E, smartEX reservation ••••, ¥14,170 on Visa (charged 1,104,520.5 UZS ≈ $92.78). Free changes before departure (new fare charged first, old one refunded); cancel fee ¥320."},
            {"what": "Kyoto hotel (Sotetsu Fresa Inn Kyoto-Hachijoguchi) arrival-time update", "when_to_book": "Any time before 11 Nov (the free-cancel deadline is 11 Nov 23:59)", "how": "Trip.com → My Bookings → 'Message the property', or phone +81-75-284-0203", "status_hint": "DONE 26 Oct: emailed the hotel (fresa_hachijo@sotetsu-group.jp, English + Japanese): arrival ~16:30 on 13 Nov (not ~21:00), suitcase sent around 12 Nov by Yamato (or another carrier) may arrive a day earlier or later, and asked them to confirm the reservation. ✅ Hotel replied Oct 26, 21:03 (reception: Iwashita): arrival change noted; it will keep the suitcase at the front desk until check-in; 'We look forward to serving you from 13th November' (no separate reservation confirmation)."},
            {"what": "Kyoto dinner Friday ~19:00 (no booking needed)", "when_to_book": "Not needed: Sen no Kaze ramen takes no reservations (official) and Musashi conveyor sushi is walk-in. Expect a short queue on a Friday.", "how": "Walk in. Sen no Kaze: 11:30–21:00, closed Tue & Wed, cash only (official).", "status_hint": "Nothing to book."},
        ],
        hours_check=[
            "Shinkansen gate backup (if the iPhone Suica touch fails). Prepare before Nov 13: smartEX → My Trips → Issue pickup code (QR + 16-character code; one code covers all bookings, also after a change); screenshot it AND print it; write the smartEX login password on the same paper; carry Visa + passport. On the day: (1) gate doesn't open → don't retry many times; go to the staffed gate next to the automatic gates, show passport + smartEX Details (reservation ••••). (2) Phone dead or Suica broken → EX-sign ticket machine near the Tokaido Shinkansen gates (Yaesu side): scan the pickup QR or type the 16-character code, type the password, take the paper ticket; put it through the gate and take it back. The machine doesn't accept the credit card as a ticket. (3) Machine fails → JR Central ticket office (きっぷうりば), Yaesu side: pickup code + password + passport + card. (4) Running late → change the train in smartEX before 14:00 (free); missed it → non-reserved car of a later Nozomi the same day. Paper tickets can be collected from Nov 10, but after pickup you can't change online. Express Transit power reserve (iPhone XS+) may work a few hours after the battery dies; don't rely on it.",
            "Tokyo Station timing: arrive 13:10 (plan), at the Shinkansen gates by 13:30 (covers a machine or a ticket-office queue of 20–30 min if the touch fails), on platform by 13:50. Doors close just before 14:00.",
            "10:00 Tokyo hotel check-out: matches the doc ('by 10:00'; suitcase already handed to Yamato on the evening of 11 Nov).",
            "07:45 Ueno Park: open all day; Kiyomizu Kannon-do from 09:00, so see it from outside (official hours in the place notes).",
            "09:00 Glitch Coffee & Roasters: Mon–Fri 08:00–19:00 (official shop page). Weekday mornings are the quiet time (guides; queue times unverified).",
            "10:10 Ochanomizu: Shimokura main store Mon–Sat 10:45–19:15 (official); Disk Union Ochanomizu-ekimae weekdays 12:00–20:00 (official blog), so it opens after you leave.",
            "10:30 Jimbocho: most shops ~10:00–11:00 to 18:00; many close on Sundays and holidays, so Friday is good. Komiyama Shoten 12:00–18:30, closed Tue and Wed (Book Town Jimbou).",
            "13:10 Tokyo Character Street (B1 Tokyo Station Ichibangai, Yaesu side, outside the ticket gates): 10:00–20:30. Tokyo Okashi Land: 9:00–21:00. OK. Ichibangai posted a 'some shops have changed hours' notice on 13 Oct 2026, so check individual shops (official site).",
            "14:00 Nozomi 261 → Kyoto 16:15 (ends at Shin-Osaka). Seat E is the window seat on the 2-seat side, on the right going west; Fuji appears about 40–60 min out (Shin-Fuji area) if clear. Buy an ekiben before boarding.",
            "16:30 Kyoto check-in: check-in from 15:00 per the doc, so OK. Check-out on 16 Nov by 11:00.",
            "17:30 Gion Hanamikoji: a public street, free, always open. In the Gion Minamigawa area the local council bans entering the private side alleys (since April 2024), and signs warn of a ¥10,000 fine for photographing on private roads (posted 2019). Don't touch, chase or block maiko. These rules are from memory, not re-verified on 17 Oct 2026 because web search was unavailable.",
            "18:15 Yasaka Shrine: grounds open 24 h, free; the lanterns at the dance stage are lit every night (24 h opening from memory, unverified). Shrine office 9:00–17:00 (official), so buy amulets earlier in the day if you want them.",
            "19:00 Pontocho walk + dinner: Sen no Kaze is open Fridays (closed Tue/Wed, official); Musashi's hours are unverified, so check Google Maps.",
            "Rain or late-evening option: Kyoto National Museum stays open until 20:00 on Fridays (entry until 19:30) for 'The Tale of Genji' special exhibition, 6 Oct–29 Nov 2026 (official).",
        ],
        cash="About $60 (¥9,500). Kyoto accommodation tax is $18.99 (¥3,000) at check-in, by card (the hotel takes no cash). Sen no Kaze ramen is cash only. Trains run on Suica (Keihan and JR). The Shinkansen is on the card via smartEX. Tokyo Station shops take cards.",
        rain_plan="Tokyo part: Jimbocho shops work in light rain; skip Ueno Park in rain and sleep longer; in heavy rain skip Ochanomizu and stay in the bookshops. In Kyoto, replace the Gion walk with Kyoto National Museum: 'Tale of Genji' special exhibition, Friday hours 9:00–20:00 (last entry 19:30), adult $13.92 (¥2,200). It is about a 7 min walk from Keihan Shichijo, on the same Keihan line as Gion-Shijo. Then dinner under cover in Pontocho (narrow, eaved alley) or the covered Teramachi/Shinkyogoku arcades. Kyoto Station building and Porta (souvenir floors to 20:00–21:00) are next to the hotel.",
    ),
)
