"""Romaji for the Words cards (sentences): writes content/romaji.json {sentence: romaji}, keeps lines already there.
Hepburn from cutlet: MeCab + UniDic split each sentence into words and find the particles (は/へ/を → wa/e/o), with
macrons for long vowels (ō, ū). MeCab often guesses a reading the phrasebook doesn't use (何 nani/nan, 私 watakushi,
辛い tsurai, 一回 ichi kai), so each word's kana comes from the phrasebook's kana line, aligned with MeCab's words
(difflib). Lines already in romaji.json are kept: fix one by hand there, or delete it to make it again.
Needs cutlet (no wheels for Python 3.14+): uv venv -p 3.12 /tmp/rv && VIRTUAL_ENV=/tmp/rv uv pip install cutlet unidic-lite
Usage: /tmp/rv/bin/python itinerary/build/romaji.py"""
import difflib, json, os, re, sys

import cutlet, jaconv

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import CONTENT, load_json, sentences  # noqa: E402

PATH = os.path.join(CONTENT, "romaji.json")
MACRON = {"a": "ā", "i": "ī", "u": "ū", "e": "ē", "o": "ō"}
PARTICLE = {"は": "wa", "へ": "e", "を": "o"}
# kana whose vowel is o or u (long when the next ウ/オ is pronounced ー)
VOWEL_O_U = set("オコゴソゾトドノホボポモヨロョウクグスズツヌフブプムユルュ")


def norm(s):
    return re.sub(r"[\s、。，,.？！?!…・「」『』（）()〜~/]", "", jaconv.kata2hira(s))


def reading(w):
    return norm(w.surface if w.is_unk or not w.feature.kana or w.feature.pos1 == "補助記号" else w.feature.kana)


class Romaji(cutlet.Cutlet):
    own = {}  # id(word node) → its kana from the phrasebook's line, where MeCab reads it differently

    def map_kana(self, kana):
        # ー (in katakana words, and set below for long o/u) lengthens the vowel before it: a macron, not a repeat
        out = ""
        for k, part in enumerate(kana.split("ー")):
            if k and out and out[-1] in MACRON:
                out = out[:-1] + MACRON[out[-1]]
            out += super().map_kana(part)
        return out

    def romaji_word(self, word):
        f = word.feature
        if id(word) in self.own:
            kana = self.own[id(word)]
            return PARTICLE[kana] if f.pos1 == "助詞" and kana in PARTICLE else self.map_kana(kana)
        if not word.is_unk and f.pos1 != "助詞" and f.kana and f.pron and len(f.kana) == len(f.pron):
            # おう/おお/うう that UniDic pronounces long (ー): 大丈夫 ダイジョウブ/ダイジョーブ → daijōbu; but
            # えい stays ei (先生 sensei) and 思う stays omou (no ー in its pron)
            kana = "".join("ー" if p == "ー" and c in "ウオ" and k and f.kana[k - 1] in VOWEL_O_U else c
                           for k, (c, p) in enumerate(zip(f.kana, f.pron)))
            return self.map_kana(jaconv.kata2hira(kana))
        return super().romaji_word(word)

    def sentence(self, text, kana):
        """Romaji of one sentence, each word read as in `kana` (the phrasebook's kana line)."""
        words = list(self.tagger(cutlet.normalize_text(text)))
        mine, owner = "", []  # MeCab's reading, and the word each of its letters belongs to
        for i, w in enumerate(words):
            r = reading(w)
            mine += r
            owner += [i] * len(r)
        theirs = norm(kana)
        got = [""] * len(words)
        for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, mine, theirs, autojunk=False).get_opcodes():
            if op == "equal":
                for d in range(i2 - i1):
                    got[owner[i1 + d]] += theirs[j1 + d]
            elif owner:  # changed letters go to the word where the change starts
                got[owner[min(i1, len(owner) - 1)]] += theirs[j1:j2]
        # Latin letters and digits (X, Suica, 13) stay as written
        self.own = {id(w): got[i] for i, w in enumerate(words) if reading(w) and got[i] != reading(w)
                    and not w.surface.isascii() and re.fullmatch(r"[\u3040-\u30ff]*", got[i])}
        out = "".join(str(t) for t in self.romaji_tokens(words)).strip()
        self.own = {}
        for a, b in FIXES:
            out = re.sub(a, b, out)
        return out


FIXES = [
    (r"([.?!] )([a-zāīūēō])", lambda m: m.group(1) + m.group(2).upper()),  # a capital after each sentence end
    (r"([?!])(?=\w)", r"\1 "),  # ka?X → ka? X
    (r"(?<=[aeiouāīūēō])([kstpc]) \1", r"\1\1"),  # a small っ ending a word joins the next: ik kai → ikkai
    (r"\bX(?=[a-z])", "X-"),  # Xsan → X-san
    (r"\.\.\.\.", "..."),
    (r"ppu n\b", "ppun"), (r"ppu n(?=\w)", "ppun "),  # 三十分発 sanjuppu nhatsu → sanjuppun hatsu
    (r"\bX n\b", "X fun"),  # 〇分
    (r"\b([Nn])ihon go\b", r"\1ihongo"),
]


def clean(s):
    # 〇〇 and 〜 (a name or number to fill in) → X; （笑） isn't said
    return re.sub(r"〇+|〜", " X ", s.replace("（笑）", "").replace("（わら）", "")).strip()


def main():
    k = Romaji()
    k.use_wo = False  # を → o (as it sounds)
    k.use_foreign_spelling = False  # カウンター → kauntā, not "counter"
    done = load_json(PATH, {})
    out = {}
    for n in sentences():
        if n["j"] in done:
            out[n["j"]] = done[n["j"]]
            continue
        parts = zip(n["j"].split(" / "), (n["r"] or n["j"]).split(" / "))
        out[n["j"]] = " / ".join(k.sentence(clean(t), clean(r)) for t, r in parts)
    with open(PATH, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=0)
    print(len(out), "sentences,", len(out) - len(done), "new")


if __name__ == "__main__":
    main()
