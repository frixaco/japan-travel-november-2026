# Wed 11 Nov — Mt Fuji day (tour) · Don Quijote in the evening
from kit import L, S

DAY = dict(
    id="d4", date="2026-11-11", region="fuji", sleep="hotel_tokyo",
    title="Mt Fuji day (tour)",
    summary="Meet 07:50 at Tokyo Station Marunouchi North → Lake Yamanaka shore → Honcho street → Chureito Pagoda → Oshino Hakkai → Lawson → Momiji Corridor → back ~18:20–19:00. Evening: Don Quijote Akihabara, then pack and send the suitcase. Fuji can move to Thu 12 if Thu's forecast is clearly better (decide on Nov 8).",
    focus=["hirano_beach", "honcho", "chureito", "oshino_hakkai", "lawson", "momiji_corridor"],
    tour="BOOKED Nov 2: Trip.com #59580379 Package H, booking no. ••••, $52.93 paid (Visa debit), 9-seat minibus, English driver-guide, meet Tokyo Station Marunouchi North Exit 07:50, free cancel until 00:01 Japan time Nov 9): https://www.trip.com/things-to-do/detail/59580379. Times below follow the listing (checked Oct 31) and shift with traffic",
    items=[
        L("train", "s_akihabara", "s_tokyo", line="keihin_s", note="Leave the hotel 07:15. JR → Tokyo, 2 stops; follow signs to the Marunouchi North Exit (5–10 min inside the station)", minutes=4),
        S("tokyo_station", "07:50", "Meeting point: Marunouchi North Exit. Departure 08:00 sharp; late = cancelled with no refund.", "10m"),
        L("car", "tokyo_station", "hirano_beach", note="Tour minibus, ~2 h", minutes=120),
        S("hirano_beach", "10:00", "Lake Yamanaka shore: Fuji reflected in the lake on a calm morning.", "40m"),
        L("car", "hirano_beach", "honcho", minutes=30),
        S("honcho", "11:10", "Fuji at the end of the street (Hikawa Clock Shop view). It's a live road: stay on the pavement.", "20m"),
        L("car", "honcho", "chureito", minutes=20),
        S("chureito", "11:50", "398 steps up; pagoda + Fuji + autumn leaves. Clouds often build by midday, so take your photos first. Lunch nearby (own cost, ~30 min).", "1h30"),
        L("car", "chureito", "oshino_hakkai", minutes=50),
        S("oshino_hakkai", "14:10", "Spring-fed ponds; snacks at the stalls (cash).", "1h"),
        L("car", "oshino_hakkai", "lawson", minutes=25),
        S("lawson", "15:35", "Fuji over the Lawson roof; quick stop.", "20m"),
        L("car", "lawson", "momiji_corridor", minutes=20),
        S("momiji_corridor", "16:15", "Maple tunnel by Lake Kawaguchi (the tour visits it instead of Oishi Park from Oct 20 to Nov 23). Festival Nov 7–29. Likely half-turned on Nov 11 (peak ~Nov 16).", "40m"),
        L("car", "momiji_corridor", "tokyo_station", note="Back to Tokyo Station: the listing says ~18:20, but ~2 h from the lake puts you there ~18:55 (later with traffic)", minutes=120),
        L("train", "s_tokyo", "s_akihabara", line="keihin_n", note="JR → Akihabara, 2 stops", minutes=4),
        S("donki_akiba", "19:45", "Snacks, KitKats (Japan-only flavours: matcha, sakura, orange, cheesecake, choc-mint), gifts, cheap souvenirs (passport for tax-free). Shop before packing: what you buy goes in the suitcase to Kyoto. Open 24 h.", "~1h"),
    ],
    todo=[
        "Leave the hotel by 07:15 for the 07:50 meeting (Tokyo Station Marunouchi North Exit). Bring warm layers (Chureito ~5–8°C), cash for lunch and stalls, and the breakfast you bought last night.",
        "Before you leave (~06:45): open isfujivisible.com → North (Kawaguchiko) and the Chureito Pagoda / Lake Yamanakako live cameras on the same site, so you know what to expect. The tour runs anyway; there is no refund if Fuji is hidden.",
        "Tonight: hand the suitcase to the front desk for Yamato → Sotetsu Fresa Inn Kyoto-Hachijoguchi, delivery date Nov 13 (see Thu). Pay when sending; photograph the slip.",
        "Kyoto hotel free-cancel deadline tonight, 23:59.",
        "Tonight: look at Thursday's forecast to know which Thu route is likely (isfujivisible.com → South (Hakone) side for Thu afternoon).",
    ],
    doc=["Mt Fuji day trip (Kawaguchiko)"],
    info=dict(
        weather={
            "high_c": 15,
            "low_c": 3,
            "rain_note": "JMA Kawaguchiko daily normal for Nov 11: high 14.5°C, low 3.0°C, ~2.4 mm/day, 5.3 h sun. Monthly November: 76 mm, ~7.8 days ≥0.5 mm, 166 h sun. It's ~5–8°C in the morning by the lakes and still cool at Chureito at ~11:50, so bring a warm layer, gloves and a hat. Fuji is clearest in the morning; clouds often build after ~11:00.",
            "source": "https://www.data.jma.go.jp/obd/stats/etrn/view/nml_sfc_d.php?prec_no=49&block_no=47640&year=&month=11&day=&view=",
        },
        sun="",
        foliage="Lake Kawaguchi shore: Weathernews 2026 spot forecast says peak from ~Nov 16 (leaf-fall from ~Nov 29; typical peak mid–late Nov), so on Nov 11 the Momiji Corridor should be well coloured but ~5 days before peak (mixed red/orange/green). The Fuji Kawaguchiko Autumn Leaves Festival (富士河口湖紅葉まつり) runs Nov 7–29, 2026 (official Fujikawaguchiko tourism page), with Momiji Corridor light-up from sunset to 21:00. The tour leaves before dark (sunset ~16:40). Expect festival traffic on the north shore.",
        bookings=[
            {"what": "Fuji day tour: Trip.com #59580379 Package H, 9-seat minibus, Wed 11 Nov. Route (listing, Oct 31): Lake Yamanaka (Hirano) → Honcho street → Chureito Pagoda (Fuji Walking Park) → Oshino Hakkai → Lawson → Momiji Corridor (instead of Oishi Park Oct 20–Nov 23); back ~18:20. 4.8/5 from 2,682 reviews", "when_to_book": "✅ Done Nov 2 ($52.93). Free cancellation until 00:01 Japan time, 2 days before (= Nov 9 for Wed). Must be booked by 23:59 the day before", "how": "https://www.trip.com/things-to-do/detail/59580379 — pick Package H (the page opens on Package F) and Wed Nov 11. Meet Tokyo Station Marunouchi North Exit 07:50, departs 08:00", "status_hint": "BOOKED Nov 2: Trip.com booking no. ••••, $52.93 paid (Visa debit), meeting point Tokyo Station Marunouchi North Exit 07:50. Status was 'Confirming' (Trip.com answers by Nov 3, 10:30); details by email/WhatsApp the evening before. No refund if Fuji is hidden; reschedule via support ≥3 days ahead. If Thu 12 looks clearly better on the evening of Nov 8, book/move to Thu instead (free-cancel for Thu ends 00:01 Nov 10)"},
            {"what": "Backup tour: Trip.com #92268065 Package B (hotel pickup ~07:00 in Chiyoda, 9 people; Chureito → Honcho → Oshino Hakkai → Lawson → Oishi Park/Momiji Corridor; back ~18:50)", "when_to_book": "Only if #59580379 sells out. From $49.51 (Oct 31). Free cancellation until 01:00 Japan time 1 day before", "how": "https://www.trip.com/things-to-do/detail/92268065", "status_hint": "Optional — compare only"},
        ],
        hours_check=[
            "07:50 meeting at Tokyo Station Marunouchi North Exit, departure 08:00; the tour can't wait for late arrivals (listing). Leave the hotel 07:15. The plan has no hotel breakfast, so buy food at a konbini the night before.",
            "Chureito Pagoda (Arakurayama Sengen Park): open 24h, free, 398 steps to the deck (official Fujiyoshida guide). The tour gets there ~11:50, after the Lake Yamanaka stop; Fuji is often clearer earlier, so the 10:00 lake stop is the best Fuji photo of the day.",
            "Honcho Street (Hikawa Clock Shop view) is a live road with traffic. Fujiyoshida asks photographers not to stand in the road (general rule; 2026 specifics unverified).",
            "Oshino Hakkai: open-air village, ponds free. Food stalls and shops open roughly 09:00–17:00 (unverified), so the ~14:10 stop is fine for snacks (lunch is earlier, near Chureito).",
            "'Fuji Lawson' (Kawaguchiko Station-mae): the town put up a view-blocking mesh in May 2024. Whether it is still there in Nov 2026 is unverified, so expect a quick roadside stop.",
            "Momiji Corridor: the festival runs Nov 7–29 (official). The ~16:15 visit is before sunset (16:40); the light-up runs from sunset to 21:00 (official), so you may catch the first lamps.",
            "Return ~18:20 at Tokyo Station (listing; traffic can add 30–60 min). Nov 11 is a Wednesday, so no holiday traffic.", "Don Quijote Akihabara: open 24 h every day (Chiyoda tourism site), 5 min from the hotel.",

        ],
        cash="$25 (¥4,000): Oshino Hakkai stalls (kusa mochi, grilled fish, soba ~¥500–1,500) are often cash-only, plus small Lawson snacks and maybe a Chureito-area coin locker. The tour is prepaid. No tipping needed.",
        rain_plan="Don't go in rain or thick cloud: Fuji will be invisible. Decide on the evening of Sun Nov 8 (before the free-cancel cut-off at 00:01 Nov 9): compare Wed and Thu morning scores on isfujivisible.com (North). If Thu is clearly better, do Fuji on Thu 12; then Enoshima drops and Wed becomes Thursday's Tokyo route (East Gardens, Kiyosumi, Animate Ikebukuro or Akihabara). Never move Fuji to Tue 10: it's after the cancel deadline and the rain day. If every day is bad, keep Wed as a Tokyo day.",
    ),
)
