# Place content schema (build/content/places-<region>.json)

Reader: a FIRST-TIME visitor to Japan (adult, solo, from Uzbekistan, speaks English, doesn't know yen —
always give USD first, yen in brackets, at ¥158 = $1, e.g. "$3.20 (¥500)"). Trip dates 8–17 Nov 2026.
Write plainly and concretely, like a well-travelled friend. No marketing fluff, no "nestled", "breathtaking", "hidden gem".
Every fact that can go stale (hours, prices, booking rules, closures) must come from an official or current
source checked now (Oct 2026) and the URL must be in "sources". If something can't be verified, say so in the text.

{
  "<place_id>": {
    "tagline": "≤ 90 chars: what it is, in one line",
    "about": ["2–4 short paragraphs (2–4 sentences each): what it is, why it matters, what you'll actually see/do, how it feels"],
    "november": "What it's like on the planned date in mid-Nov 2026: foliage stage expected (use 2026 forecasts if published), light, crowds, weather quirks. 1–3 sentences.",
    "highlights": ["3–6 specific things not to miss, each ≤ 120 chars, e.g. 'Hozomon gate's giant straw sandals (waraji) on the back side'"],
    "facts": {
      "hours": "e.g. 'Main hall 06:30–17:00 (Oct–Mar); grounds always open'",
      "cost": "e.g. 'Free' or '$3.20 (¥500) adults, cash or card'",
      "time": "time to allow, e.g. '1–1.5 h'",
      "best_time": "e.g. 'Before 08:00 or after 17:00 (lit up)'",
      "booking": "e.g. 'Not needed' or 'Book online, slots open 4 weeks ahead at 00:00 JST — sunset slots sell out' (+ URL in links)",
      "getting_there": "nearest station + exit + walk, e.g. 'Asakusa Sta. (Ginza line) exit 1, 2 min walk'",
      "payment": "cash only? cards? IC card? (only if relevant)",
      "closed": "closed days/periods affecting 8–17 Nov 2026, or 'Open daily'"
    },
    "tips": ["3–6 first-timer tips: etiquette, gotchas, how to do it right, where to stand for the photo, what to skip"],
    "eat": [{"name": "…", "what": "what to order", "price": "$x (¥y)", "where": "how far / where exactly", "note": "queue/cash/hours"}],
    "reddit": [{"tip": "a concrete traveller insight, paraphrased", "url": "https://www.reddit.com/r/…/comments/…"}],
    "links": [{"label": "Official site", "url": "…"}, {"label": "Tickets", "url": "…"}],
    "sources": ["urls used"]
  }
}

- "eat": 1–3 picks near this place (snack, street food, or a meal), real and currently open.
- "reddit": 2–4 tips from r/JapanTravel / r/JapanTravelTips / r/Kyoto / r/Tokyo threads (use WebSearch with site:reddit.com,
  or the dumps in /tmp/rdh/out/<place_id>.json if present). Only tips that add something beyond the other fields.
- Keep strings plain text (no markdown). Use "→" for directions, "–" for ranges.
