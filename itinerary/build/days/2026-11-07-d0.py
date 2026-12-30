# Sat 7 Nov — Fly out
from kit import L, S

DAY = dict(
    id="d0", date="2026-11-07", region="journey", sleep=None,
    title="Fly out",
    summary="Tashkent 22:50 → Beijing Daxing (stay airside) → Haneda T3 14:05 next day.",
    items=[
        S("tas", "22:50", "CZ6028, seat ••A. Be at the airport ~19:50."),
        L("flight", "tas", "pkx", note="CZ6028", minutes=335),
        S("pkx", "07:25", "Transfer airside (single ticket). CZ647 at 09:45, seat ••K."),
        L("flight", "pkx", "hnd", note="CZ647", minutes=200),
    ],
    todo=[
        "Be at Tashkent airport ~19:50 (T2). At the China Southern counter: 'Please check my bags through to Tokyo Haneda; can I have both boarding passes?' Bag tags must say HND. Keep the bag-receipt stickers.",
        "Power bank in the carry-on, not the checked bag (Chinese airlines may refuse one without the CCC/3C mark).",
        "Liquids over 100 ml in the carry-on are confiscated at Beijing transfer security (incl. duty-free).",
        "Beijing: follow 'International Transfer', not Arrivals. Get the CZ647 boarding pass at the transfer desk if needed.",
        "Last moment to cancel the Tokyo hotel for free: Nov 7, 23:59.",
        "Before you leave home: site saved for offline (Before you go → Save for offline); name tag on each checked bag and a photo of each bag; 1 day of clothes + toiletries in the backpack; a pen; an empty water bottle (fill it after security); ~$100 USD backup cash.",
        "Beijing: Google, Telegram and WhatsApp are blocked and the Japan eSIM doesn't work in China. You contact family from Haneda.",
    ],
    doc=["Outbound — China Southern (11h15)", "Baggage", "10. Documents & arrival"],
    info=dict(
        weather={
            "high_c": 14,
            "low_c": 4,
            "rain_note": "Tashkent November normals (1991–2020): mean high 14.1°C, low 3.6°C, ~51 mm over ~11 days with ≥1 mm, so a 22:50 departure is usually ~5°C and damp, so wear a jacket to the airport. You stay airside at Beijing Daxing for the 07:25 arrival. Beijing is near freezing at dawn in November (unverified), but that doesn't matter indoors. Carry a light jacket and a layer for Haneda (~18°C).",
            "source": "https://en.wikipedia.org/wiki/Tashkent",
        },
        sun="",
        foliage="Not relevant: travel day.",
        bookings=[
            {"what": "Online check-in CZ6028 + CZ647 (China Southern PNR ••••). Check that the bag is tagged to HND and that you get both boarding passes", "when_to_book": "Usually opens ~24–48h before departure (Nov 5–6). The exact window, and whether online check-in works from TAS, are unverified", "how": "China Southern app or csair.com (Online Service → Seat & Check-in) with e-ticket •••• (PNR ••••). On Oct 21 every csair.com lookup needed a login code by SMS or email, and China Southern doesn't offer online check-in from many international cities. If it fails, the TAS counter does everything (be there by ~19:50)", "status_hint": "NOT checked in. Trip.com: the seat add-on doesn't include automatic check-in, so you must check in yourself. Seats reserved (••A, ••K). You go to the counter anyway to drop 2 bags. How boarding works: Guide → Flights & check-in"},
            {"what": "Visit Japan Web (immigration + customs QR for Haneda)", "when_to_book": "Before the flight, ideally by Nov 6", "how": "https://vjw-lp.digital.go.jp/en/ (first address: Super Hotel Premier Akihabara, Kanda-Sudacho 2-25-8, Chiyoda-ku, tel +81-3-6671-9000)", "status_hint": "✅ Done Nov 3: QR code saved"},
            {"what": "Save offline: Trip.com itinerary PDF, Super Hotel confirmation ••••, Kyoto voucher, Blue Ribbon Bags ••••", "when_to_book": "Before Nov 7", "how": "Phone files + one printout", "status_hint": "Set up before the trip"},
        ],
        hours_check=[
            "Tashkent: be at the airport ~19:50 for the 22:50 CZ6028. The counter closing time at TAS is unverified, so don't arrive later than ~2h before.",
            "Beijing Daxing: 07:25 → 09:45 is a 2h20 international-to-international transfer on one ticket. Follow 'International Transfer' signs and go through transit security; bags are checked through to HND. You don't need a Chinese visa because you stay airside.",
        ],
        cash="$0–20 (≈¥0–3,000) in yen not needed today; keep some som for Tashkent airport. Carry the ¥30–40k starting cash in your hand luggage, not the checked bag.",
        rain_plan="Not relevant (flights). If CZ6028 is delayed and you might miss CZ647, it's one ticket, so China Southern must rebook you at PKX transfer desk.",
    ),
)
