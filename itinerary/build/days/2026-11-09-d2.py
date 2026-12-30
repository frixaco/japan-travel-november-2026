# Mon 9 Nov — Meiji Jingu · Shibuya · hotel rest · Kojima exhibition · Animate Ikebukuro
from kit import L, S

DAY = dict(
    id="d2", date="2026-11-09", region="tokyo", sleep="hotel_tokyo",
    title="Meiji Jingu · Shibuya · Kojima · Animate Ikebukuro",
    summary="Meiji Jingu's forest early while it is quiet, then Shibuya's Jump Shop, Capcom Store and Tower Records as they open, lunch, and a long rest at the hotel. In the late afternoon: the Kojima Productions exhibition in Azabudai Hills, a wagyu hamburg dinner at Parlor Yazawa, then Animate Ikebukuro's flagship store. teamLab moved to Tue 10 (the rain day).",
    items=[
        L("train", "s_kanda_ginza", "s_omotesando", line="ginza_to_shibuya", note="Leave ~07:45. Ginza line → Omotesando, direct (rush hour, standing)", minutes=18),
        L("walk", "s_omotesando", "meiji_jingu", note="up Omotesando avenue to the torii by JR Harajuku, then ~10 min on gravel under the trees"),
        S("meiji_jingu", "08:15", "Forest walk to the main hall while it is quiet. Walk slowly, sit on a bench. Konbini breakfast on the way. Leave by ~09:30 to walk through Yoyogi Park next door.", "~1h15"),
        L("walk", "meiji_jingu", "shibuya_parco", note="~30 min: exit by the Harajuku torii, cross into Yoyogi Park (open all day, free) and walk through it, then south down Koen-dori to Parco (or skip the park: JR Harajuku → Shibuya, 1 stop)"),
        S("shibuya_parco", "10:00", "Opens 10:00. 6F: Jump Shop (One Piece, Jujutsu Kaisen, Dragon Ball) and Capcom Store (Monster Hunter, Resident Evil, Street Fighter). Skip Nintendo and Pokémon on the same floor.", "~45m"),
        S("tower_records", "11:00", "Lunch idea: wagyu beef katsu at Gyukatsu Kyoto Katsugyu Dogenzaka (B1F, ~5 min from the crossing, set from ~$10). Opens 11:00. 4F: anime, game and VTuber music; 3F J-pop; 6F vinyl. Made in Abyss: Soundtrack 4 (ZMCZ-20002) on 4F if you didn't get it on Sunday (Tower postcard bonus, not at every branch); check 6F for anime vinyl too. Cross Shibuya Crossing on the way, then lunch in Shibuya (~11:45).", "~45m"),
        L("train", "s_shibuya_ginza", "s_kanda_ginza", line="ginza_to_asakusa", note="After lunch: Ginza line → Kanda, direct, ~30 min (sit down: Shibuya is the start of the line)", minutes=30),
        S("hotel_tokyo", "13:00", "Rest: nap and the bath. Leave at ~15:15.", "~2h15"),
        L("train", "s_akihabara_hibiya", "s_kamiyacho", line="hibiya", note="Hibiya line → Kamiyacho, direct (exit 5 → Azabudai Hills)", minutes=20),
        S("kojima_expo", "15:45", "Kojima Productions 10th-anniversary exhibition: Shinkawa's art, Death Stranding prototype, the 6 m 360° room, OD's red door. Dated ticket.", "~1h20"),
        S("parlor_yazawa", "17:05", "Dinner: wagyu hamburg plate (eat-in reopens 17:00, last order 19:30, no reservations, cashless). Queue longer than ~20 min? Menson RAGE ramen in Garden Plaza D B1.", "~1h"),
        L("train", "s_kamiyacho", "s_kasumigaseki", line="hibiya", note="Leave ~18:00. Hibiya line → Kasumigaseki, 2 stops, then change to the Marunouchi line (~32 min in total to Ikebukuro)", minutes=4),
        L("train", "s_kasumigaseki", "s_ikebukuro", line="marunouchi", note="Marunouchi line → Ikebukuro (end of the line); east exit → Sunshine-dori, 5 min", minutes=22),
        S("animate_ikebukuro", "18:40", "Animate's flagship, open to 21:00: 2F shonen manga + light novels, 3F shojo/BL, 4F–5F character goods (Animate's biggest), 6F anime and voice-actor CDs, Blu-rays, games, 7F pop-up shops. On 6F look for the Made in Abyss soundtracks (codes in Sun 8 to-dos).", "~1h20"),
        L("train", "s_ikebukuro", "s_awajicho", line="marunouchi", note="Marunouchi line → Awajicho, direct ~16 min (~20:00), then 3 min walk to the hotel", minutes=16),
    ],
    todo=[
        "Have the Kojima exhibition e-ticket ready: Trip.com booking ••••, QR in the voucher PDF (email). Date only: enter any time 12:00–19:30; aim for ~15:45. No refund or date change.",
        "Jet lag: if 08:15 is too hard, start at ~10:00 at Meiji Jingu and go straight on to Parco; cut the hotel rest to ~1 h.",
        "Don't move Meiji Jingu later in the day: the gates close ~16:10 in November.",
        "Tonight: if you moved the Fuji tour last night, check that Trip.com shows the new date.",
    ],
    doc=["Tokyo — from Super Hotel (door to door, approximate)", "Taxis & paying"],
    info=dict(
        weather={
            "high_c": 18,
            "low_c": 10,
            "rain_note": "JMA Tokyo daily normal for Nov 9: high 17.9°C, low 10.1°C, ~3 mm/day, 4.9 h sun. An 08:15 start at Meiji Jingu is ~11–12°C. About 1 day in 4 is wet in November (8.2 days ≥0.5 mm per month).",
            "source": "https://www.data.jma.go.jp/obd/stats/etrn/view/nml_sfc_d.php?prec_no=44&block_no=47662&year=&month=11&day=&view=",
        },
        sun="",
        foliage="The Meiji Jingu forest is still mostly green on Nov 9 (Tokyo ginkgo peak forecast ~Nov 26–30, Yoyogi/Meiji Jingu maples ~Dec 2, Weathernews 2026). The draw today is the forest and the shrine, not leaves.",
        bookings=[
            {"what": "Kojima Productions exhibition BEYOND THE STRAND, Mon 9 Nov", "when_to_book": "Before the trip (dated ticket). Advance ¥2,600 ≈ $16.50; ¥2,800 on the day", "how": "Klook (US$16.49) or Trip.com / Lawson Ticket via https://beyondthestrand.kojimaproductions.jp/en/", "status_hint": "✅ Booked Nov 3: Trip.com booking ••••, 1 person, US$16.47 (Visa debit). No refund, no date change"},
        ],
        hours_check=[
            "Meiji Jingu: November gate hours 06:10–16:10 (official). Nov 9 is a Monday, so Shichi-Go-San family crowds are light (the busy days are Nov 14–15).",
            "Shibuya Parco 6F (Nintendo TOKYO, Pokémon Center, Jump Shop, Capcom): 10:00–21:00 (official Parco notice). You arrive at opening.",
            "Tower Records Shibuya: 11:00–22:00, irregular closures (official tower.jp). 4F anime, game, VTuber and idol music; 3F J-pop; 6F new and used vinyl (official floor guide).",
            "Kojima exhibition (Azabudai Hills Gallery, Garden Plaza A MB1): weekdays 12:00–20:00, last entry 19:30 (official). Shop needs an exhibition ticket.",
            "Parlor Yazawa (Azabudai Hills Market, Garden Plaza C B1): eat-in 11:00–15:00 and 17:00–20:00, L.O. 19:30, no reservations (official Azabudai Hills page). Menson RAGE ramen 11:00–22:00, cards only.",
            "Animate Ikebukuro: 10:00–21:00 daily (official), 5 min from Ikebukuro east exit. Card, Suica and tax-free OK.",
        ],
        cash="$20 (¥3,000): lunch ~¥1,000–1,500. Parco, Tower Records, Kojima, Parlor Yazawa (cashless), Animate and Suica take cards.",
        rain_plan="Cut Meiji Jingu's forest walk short or skip it and start at Parco at 10:00. The rest of the day is indoors.",
    ),
)
