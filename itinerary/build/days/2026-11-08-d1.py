# Sun 8 Nov — Arrive Tokyo · Akihabara at night (Animate, Mandarake)
from kit import L, S

DAY = dict(
    id="d1", date="2026-11-08", region="tokyo", sleep="hotel_tokyo",
    title="Arrive Tokyo · Akihabara at night",
    summary="Land 14:05, monorail + JR to the hotel (~17:00 realistic), then Akihabara: Animate's manga and light-novel floors, Mandarake before it closes at 20:00, ramen, early night. Radio Kaikan, gacha and Don Quijote are optional.",
    items=[
        S("hnd", "14:05", "Immigration + 2 bags ≈ 1h. Tap in with the iPhone Suica (Wallet; ¥3,000 on it, top up by card in Wallet)."),
        L("walk", "hnd", "s_hnd3_mono", minutes=5),
        L("train", "s_hnd3_mono", "s_hamamatsucho_mono", line="monorail", note="Tokyo Monorail → Hamamatsucho", minutes=18),
        L("walk", "s_hamamatsucho_mono", "s_hamamatsucho", minutes=4),
        L("train", "s_hamamatsucho", "s_akihabara", line="keihin_n", note="JR Keihin-Tohoku, 5 stops", minutes=10),
        S("hotel_tokyo", "17:00", "Check in (until 24:00). Immigration, two bags, Suica and the monorail transfer make 16:30 optimistic. Free welcome drinks 17–22 (soft drinks and tea too).", "5 nights"),
        S("animate_akiba", "17:30", "Building 2 is the bookstore: new manga and light novels on 3F, older volumes on 4F. Building 1 is character goods. Open to 21:00. Made in Abyss: ask for Soundtrack 4 (ZMCZ-20002, ¥3,300) and buy it if they have it (mini photo bonus while stock lasts). Codes for the other CDs are in the to-dos.", "~1h10"),
        S("mandarake", "18:45", "Used and out-of-print manga and light novels: shonen 3F, shojo/BL 5F, doujinshi 4F. Closes 20:00, so go straight to your floors. Then a ramen dinner (see Eat) and bed by ~21:30.", "~1h05"),
    ],
    todo=[
        "After landing: Settings → Cellular → Cellular Data = travel eSIM, turn it on (Data Roaming ON for the eSIM if its guide says so). Keep Beeline Data Roaming OFF. Then message family.",
        "Show the Visit Japan Web QR codes at immigration and customs.",
        "If a bag is missing: airline desk first (get the file reference), then Blue Ribbon Bags within 24 h (••••).",
        "Get some cash from a 7-Eleven ATM. Suica is already in the iPhone Wallet (✅ Nov 1, ¥3,000); top it up in Wallet by card when it runs low.",
        "Pay ¥106,600 (≈ $674) at Super Hotel check-in; ask the Yamato pickup cut-off time (you hand the suitcase in on the evening of Nov 11).",
        "Made in Abyss music (show staff or search the Japanese title): Soundtrack 4, 2026 film, ZMCZ-20002, ¥3,300 new · film concert live 2CD 「メイドインアビス フィルムコンサート 深奏の響命」LIVE RECORDING CD, MIAFC-0001 (rare: pre-order only, look in used shops) · TV series soundtrack 2CD, ZMCZ-11622 · Dawn of the Deep Soul soundtrack, ZMCZ-13753 (~¥2,530 used) · The Golden City soundtrack 「メイドインアビス 烈日の黄金郷」オリジナルサウンドトラック, barcode 4935228204625. Shops on the route: Animate Akihabara (Sun 8), Tower Records Shibuya + Animate Ikebukuro 6F (Mon 9), Disk Union Anison & Game Music Store in Shinjuku (Tue 10, new + used), Tower Records Kyoto (Fri 13, backup). Stock not confirmed.",
        "Optional, only if you still have energy: Radio Kaikan (figures on 4F AmiAmi / 5F Rashinban; it closes 20:00, the same time as Mandarake, so it only fits if you cut Mandarake short, e.g. Mandarake 18:45–19:20, Radio Kaikan 19:25–20:00), gacha machines, Don Quijote (24 h) for snacks. Skip them without regret; you pass Akihabara every day.",
        "Tonight, before 24:00 Japan time: decide the Fuji day. Open isfujivisible.com → North (Kawaguchiko) and compare the MORNING scores for Wed 11 and Thu 12 (the site updates ~16:00 Japan time; the live cameras are dark at night, so ignore them now). Keep Wed if it is 8–10/10 or equal to Thu. If Thu is clearly better, move the tour to Thu 12 on Trip.com (free cancellation of the Wed tour ends 00:01 Japan time on Nov 9, i.e. tonight); then Thu's Enoshima drops and Wed becomes the Tokyo day (see Thu).",
    ],
    doc=["10. Documents & arrival", "🗼 Tokyo — Super Hotel Premier Akihabara", "Lost luggage cover — Blue Ribbon Bags"],
    info=dict(
        weather={
            "high_c": 18,
            "low_c": 10,
            "rain_note": "JMA Tokyo daily normal for Nov 8: high 18.1°C, low 10.3°C, ~2.9 mm/day, 4.9 h sun. November in Tokyo has ~8 days with ≥0.5 mm (96 mm/month), so a ~25% chance of a wet day. Evenings in Akihabara are ~12–14°C, so bring a light jacket.",
            "source": "https://www.data.jma.go.jp/obd/stats/etrn/view/nml_sfc_d.php?prec_no=44&block_no=47662&year=&month=11&day=&view=",
        },
        sun="",
        foliage="Street ginkgo in central Tokyo is still mostly green with yellowing edges. Japan Meteorological Corporation (日本気象, Sep 2 2026 forecast) puts Tokyo's ginkgo peak at ~Nov 26 and maples at ~Nov 29, so no autumn colour is expected in Akihabara on Nov 8.",
        bookings=[
            {"what": "Suica in iPhone Wallet", "when_to_book": "Done Nov 1", "how": "Added to Apple Wallet, ¥3,000 loaded; Apple Pay top-ups by card work. Your planned rides add up to ≈ ¥7,750, ≈ ¥9,050 with Enoshima (see doc §9), so top up about ¥5,000–6,500 more in Wallet during the trip. Set it as the Express Transit card. Keep the phone charged. (Old plan, not needed: physical Welcome Suica at Haneda T3.)", "status_hint": "✅ Done"},
            {"what": "Ask Super Hotel front desk: Yamato pickup cut-off time (for the Nov 11 evening hand-over) and whether they take card for Yamato", "when_to_book": "At check-in, Nov 8", "how": "Front desk, Super Hotel Premier Akihabara", "status_hint": "Not done — ask at check-in"},
            {"what": "Pay Super Hotel ¥106,600 (≈$675) + Tokyo accommodation tax ~¥1,000", "when_to_book": "At check-in, Nov 8", "how": "Card at the front desk", "status_hint": "✅ Paid ¥106,600 at check-in, Nov 8"},
        ],
        hours_check=[
            "Haneda T3 14:05 landing + ~1h immigration/bags + ~45 min monorail/JR = hotel ~16:00–16:30 at best, ~17:00 realistic (Suica, transfers, queues). Super Hotel check-in runs 15:00–24:00 (a no-show after 24:00 is auto-cancelled and charged 100%), so 17:00 is fine.",
            "Super Hotel free welcome drinks run 17:00–22:00 (soft drinks, tea and coffee as well as alcohol); grab one before heading out at ~17:15.",
            "Akihabara Chuo-dori pedestrian paradise: Sundays only, 13:00–17:00 Oct–Mar (Tokyo Metropolitan Police). With a realistic ~17:00 check-in you will most likely miss it; that's fine.",
            "Mandarake Complex: 12:00–20:00, open every day (official). Arrive 18:45 at the latest.",
            "Akihabara Radio Kaikan: building hours 10:00–20:00 (official), the same closing time as Mandarake (you're there 18:45–20:00), so Radio Kaikan only fits if you cut Mandarake short (e.g. 19:25–20:00), and some shops may close earlier. For figures, go straight to 4F AmiAmi and 5F Rashinban.",
            "Animate Akihabara Buildings 1 and 2: 10:00–21:00 daily (official, after the 8 Aug 2026 renovation). Manga and light novels are in Building 2 (new on 3F, older volumes on 4F).",
            "Don Quijote Akihabara is open 24h, every day (Chiyoda tourism site), so 20:30 is fine.",
            "No Japanese public holiday falls in Nov 8–17 2026 (Culture Day is Nov 3, Labour Thanksgiving Nov 23). Nov 8 is a normal Sunday: Akihabara is busy and some shrines see Shichi-Go-San family crowds on weekends.",
        ],
        cash="$25 (¥4,000): gachapon machines mostly take ¥100 coins (¥300–500 per go), plus small snacks. Card or Suica covers the monorail/JR, Don Quijote and most Radio Kaikan shops. Use a 7-Eleven ATM (Seven Bank) to top up later if you didn't bring yen.",
        rain_plan="Akihabara works in rain: Radio Kaikan (10 floors) → Yodobashi Akiba (big electronics + toys) → GiGO arcades → Don Quijote. Skip the Chuo-dori walk.",
    ),
)
