# Thu 12 Nov — East Gardens · then Enoshima (clear) or Kiyosumi + Animate Ikebukuro (easy)
from kit import L, S

_START = [
    L("train", "s_awajicho", "s_otemachi", line="marunouchi", note="Leave 08:40. Marunouchi line Awajicho → Otemachi, 1 stop (or walk ~20 min); exit C13a for the Ote-mon gate", minutes=3),
    S("east_gardens", "09:00", "In at opening by the Ote-mon gate (take a plastic token, hand it back when you leave). Old castle walls and gates, the Ninomaru stroll garden with its pond, the keep foundation (Tenshudai) with a view over the lawn. Free.", "~1h20"),
    S("imperial_palace", "10:30", "Out through the Kikyo-mon or Ote-mon gate, walk to the outer plaza: pine-dotted lawn and the Nijubashi bridge view.", "~30m"),
]

DAY = dict(
    id="d5", date="2026-11-12", region="tokyo", sleep="hotel_tokyo",
    todo=[
        "Morning, before you leave (~08:00): pick today's route. Open isfujivisible.com → South (Hakone side, closest to Enoshima) for this AFTERNOON's score, and the 'Shonan Enoshima' live camera on the same site. Also check the sea and Iwaya caves status on fujisawa-kanko.jp (the caves close in high seas). Clear sky, calm sea and good legs → Enoshima. Rain, rough sea or tired legs → Tokyo (easy). If you saw Fuji well yesterday, Tokyo (easy) is a fine choice too.",
        "The suitcase should already be at the front desk (handed in last night). If not, hand it in now for Yamato → Kyoto, delivery date Nov 13.",
        "Shinkansen for tomorrow is already booked (Nozomi 261, car 3 seat E). You board by touching the iPhone Suica (designated on the booking Nov 4); keep ≥ ¥500 on it and the phone charged.",
        "Keep a backpack with one night of clothes, chargers and toiletries.",
    ],
    variants=[
        dict(
            id="enoshima", label="Enoshima", note="Clear and calm: sea caves and sunset · ~600 steps, home ~19:15",
            title="East Gardens · Enoshima sunset",
            summary="East Gardens at the 09:00 opening and the Nijubashi view, then the JR Tokaido line to the coast: shirasu lunch, Enoshima Shrine, the Iwaya sea caves and the rock terrace, Fuji over the sea at sunset (~16:38) from the Sea Candle, and the Romancecar back with a reserved seat.",
            items=_START + [
                L("walk", "imperial_palace", "s_tokyo", note="~15 min to JR Tokyo (Marunouchi side)"),
                L("train", "s_tokyo", "s_fujisawa", line="tokaido", note="JR Tokaido line Tokyo → Fujisawa (~11:15 → ~12:05; sit on the train)", minutes=50),
                L("train", "s_fujisawa", "s_katase_enoshima", line="odakyu", note="Odakyu Enoshima line → Katase-Enoshima, 3 stops", minutes=10),
                L("walk", "s_katase_enoshima", "enoshima", note="across Benten Bridge — Fuji is on the right if clear"),
                S("enoshima", "12:40", "Shirasu (whitebait) bowl lunch near the bronze torii (expect a short queue), then up Nakamise to Enoshima Shrine. Take the Escar escalators up (¥500, or ¥1,100 with the Sea Candle).", "~1h30"),
                L("walk", "enoshima", "chigogafuchi", note="over the top of the island and down the long stairway (~20–25 min with the stairs)"),
                S("chigogafuchi", "14:40", "Iwaya sea caves first (enter by 15:30 to be safe), then the rock terrace: sea + Fuji to the west. Sit on the rocks.", "~1h15"),
                L("walk", "chigogafuchi", "sea_candle", note="back up the steps (~20 min, steep; take breaks)"),
                S("sea_candle", "16:15", "Samuel Cocking Garden (free before 17:00) and the lighthouse deck for sunset ~16:38: Fuji silhouette over Sagami Bay if clear. Leave by ~17:00.", "~45m"),
                L("walk", "sea_candle", "s_katase_enoshima", note="down through Nakamise and back over the bridge, ~30–35 min"),
                L("train", "s_katase_enoshima", "s_shinjuku_odakyu", line="odakyu", note="Romancecar Enoshima 2: 17:46 → Shinjuku 18:48, reserved seat (+¥750). Missed it: 18:38 or 19:39, or any Odakyu express with a change at Fujisawa", minutes=62),
                L("train", "s_shinjuku", "s_akihabara", line="sobu_e", note="JR Chuo-Sobu → Akihabara, ~17 min; dinner near the hotel", minutes=17),
            ],
            todo=[
                "Buy the Romancecar seat (17:46 Enoshima 2, ~¥1,400 total with the fare) at a Katase-Enoshima ticket machine on arrival, or with Odakyu e-Romancecar. Pay the JR and Odakyu fares with Suica.",
                "Wear shoes with grip — Enoshima is all stairs. This is the day after Chureito's 398 steps; skip the cave stairs if your knees hurt.",
            ],
            info=dict(
                hours_check=[
                    "East Gardens (Kokyo Higashi Gyoen): Nov–Feb 09:00–16:00, last entry 15:30; free, no reservation; closed Mon and Fri, so open today. It can close at short notice for court events: check the Imperial Household Agency calendar that morning (official kunaicho.go.jp).",
                    "Sannomaru Shozokan (Museum of the Imperial Collections, inside the East Gardens, opened Nov 3): 09:30–17:00, closed Mondays (official). Optional.",
                    "JR Tokaido line Tokyo → Fujisawa ~50 min; then Odakyu 3 stops to Katase-Enoshima (~10 min).",
                    "Romancecar back: Enoshima 2 leaves Katase-Enoshima 17:46 → Shinjuku 18:48; Enoshima 4 18:38, Enoshima 6 19:39 (weekday timetable, ekispert / odakyu.jp). Fare ¥649 + limited-express fee ¥750 (¥700 online).",
                    "Iwaya caves: ¥500. Official Iwaya Facebook says 09:00–17:00 from Oct 1 2026 (unclear if 17:00 is closing or last entry); older guides say 16:00 in winter. Enter by 15:30. Closed in rough seas.",
                    "Enoshima Sea Candle: 09:00–20:00, last entry 19:30 (official); ¥800, or ¥1,100 with the Escar. Samuel Cocking Garden is free until 17:00. Sunset Nov 12: ~16:38.",
                ],
                cash="$30 (¥5,000): shirasu lunch ~¥1,500–2,000, Iwaya ¥500, Escar + Sea Candle ¥1,100, small snacks. The Romancecar ticket, trains (Suica) and the Sea Candle take cards.",
                rain_plan="Don't go to Enoshima in rain or rough sea (slippery stairs, the caves close). Take the Tokyo (easy) route instead.",
            ),
        ),
        dict(
            id="tokyo", label="Tokyo (easy)", note="Rain, rough sea or tired legs: Kiyosumi garden, quiet streets, rest, Animate Ikebukuro",
            title="East Gardens · Kiyosumi-Shirakawa · Animate Ikebukuro",
            summary="East Gardens at opening and the Nijubashi view, then a quiet garden and back streets in Kiyosumi-Shirakawa, a rest at the hotel, and the evening in Animate Ikebukuro's flagship store (music and otaku floors).",
            items=_START + [
                L("walk", "imperial_palace", "s_otemachi", note="back to Otemachi, ~10 min"),
                L("train", "s_otemachi", "s_kiyosumi", line="hanzomon", note="Hanzomon line → Kiyosumi-Shirakawa, ~8 min (exit A3)", minutes=8),
                S("kiyosumi_garden", "11:30", "Quiet stroll garden with a big pond, stepping stones (iso-watari) and stones from all over Japan. ¥150. Usually few people.", "~1h15"),
                S("kiyosumi_streets", "12:45", "Lunch, then wander the low local streets around Fukagawa Shiryokan-dori: old shops, small galleries and coffee roasters (Blue Bottle's first Japan café is here). No plan.", "~2h"),
                L("train", "s_kiyosumi", "s_otemachi", line="hanzomon", note="Hanzomon line → Otemachi, then Marunouchi line → Awajicho (or walk from Otemachi ~20 min)", minutes=8),
                S("hotel_tokyo", "15:30", "Rest: nap and the bath.", "~1h30"),
                L("train", "s_awajicho", "s_ikebukuro", line="marunouchi", note="Marunouchi line Awajicho → Ikebukuro, direct ~16 min; east exit → Sunshine-dori, 5 min", minutes=16),
                S("animate_ikebukuro", "17:30", "Animate's flagship, open to 21:00: 2F shonen manga + light novels, 3F shojo/BL, 4F–5F character goods (Animate's biggest), 6F anime and voice-actor CDs, Blu-rays and games, 7F single-series pop-up shops. Dinner around Sunshine-dori after.", "~3h"),
                L("train", "s_ikebukuro", "s_awajicho", line="marunouchi", note="Marunouchi line → Awajicho, direct", minutes=16),
            ],
            todo=[
                "You already saw Animate Ikebukuro on Monday: go again only for a second look, or spend the evening in Akihabara (Radio Kaikan, Gamers, gacha) or rest.",
            ],
            info=dict(
                hours_check=[
                    "East Gardens (Kokyo Higashi Gyoen): Nov–Feb 09:00–16:00, last entry 15:30; free, no reservation; closed Mon and Fri, so open today. It can close at short notice: check kunaicho.go.jp that morning.",
                    "Kiyosumi Garden: 09:00–17:00, last entry 16:30, ¥150 (official tokyo-park.or.jp). Open daily.",
                    "Kiyosumi-Shirakawa cafés and shops: hours vary by shop (unverified); many open ~10:00–11:00.",
                    "Animate Ikebukuro: 10:00–21:00 daily (official), card, Suica and tax-free OK.",
                ],
                cash="$20 (¥3,000): Kiyosumi Garden ¥150, lunch and coffee ~¥1,500–2,000. Animate and the trains (Suica) take cards.",
                rain_plan="In rain, keep the East Gardens short (or skip them) and do Animate Ikebukuro earlier; Sunshine City nearby is all indoors (Pokémon Center Mega Tokyo; hours unverified).",
            ),
        ),
    ],
    doc=["7. Luggage forwarding (Tokyo → Kyoto)", "Tokyo — from Super Hotel (door to door, approximate)"],
    info=dict(
        weather={
            "high_c": 17,
            "low_c": 10,
            "rain_note": "JMA Tokyo daily normal for Nov 12: high 17.3°C, low 9.5°C, ~3.2 mm/day, 4.9 h sun. Sunset 16:37 in Tokyo. The Enoshima coast is windy and colder after sunset: bring a jacket. About 1 day in 4 is wet. On Oct 31, tenki.jp's 2-week forecast for Kawaguchiko showed Nov 12 sunny, 20% rain (confidence C).",
            "source": "https://www.data.jma.go.jp/obd/stats/etrn/view/nml_sfc_d.php?prec_no=44&block_no=47662&year=&month=11&day=&view=",
        },
        sun="",
        foliage="East Gardens: maples and ginkgo still mostly green with first colour (Tokyo ginkgo peak forecast ~Nov 26–30). Enoshima is about the sea and (if clear) Fuji, not leaves.",
        bookings=[
            {"what": "Yamato TA-Q-BIN suitcase Super Hotel → Sotetsu Fresa Inn Kyoto-Hachijoguchi (tel 075-284-0203), delivery date Nov 13, time slot 午前中 (morning)", "when_to_book": "No advance booking: fill the slip at the front desk on the evening of Nov 11 (after the Fuji tour), or Nov 12 morning at the latest, before the hotel's Yamato pickup time (ask on Nov 8). Kanto→Kansai is 1-day delivery (Yamato fare table)", "how": "Super Hotel front desk; Yamato fare check https://www.kuronekoyamato.co.jp/ytc/search/payment/simulation.html?service=TK", "status_hint": "Not done — hand over Nov 11 evening. 160 size (≤160 cm, ≤25 kg) Kanto→Kansai ¥3,160 cash / ¥3,157 cashless ($20); 180 size ¥4,480 ($28); fares revised Oct 1 2025. The Kyoto hotel replied by email (after Oct 26) that it will keep the suitcase at the front desk until check-in"},
        ],
        hours_check=[
            "East Gardens: Nov–Feb 09:00–16:00, last entry 15:30, free, closed Mon and Fri (official kunaicho.go.jp).",
        ],
        cash="$30 (¥5,000).",
        rain_plan="Rain or rough sea: take the Tokyo (easy) route.",
    ),
)
