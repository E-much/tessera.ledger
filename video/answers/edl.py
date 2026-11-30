"""Owner's FAQ answers v2: clean phrases only (no fillers, grammar slips or look-downs), dramatic concept
cutaways over the voice, no FAQ explainer cards. -> build/ans/edl.json (schema used by answers/render.html).
Body timeline starts at 0; the 3D phone search intro is rendered separately and placed in front."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = f"{R}/sources/owner_answers"

# whisper mishearings -> what the owner said
FIX = {("IMG_2154", "much"): "match", ("IMG_2171", "treat"): "trade",
       ("IMG_2197", "votes"): "vaults", ("IMG_2188", "books,"): "box.", ("IMG_2176", "your"): "real",
       ("IMG_2176", "Chain."): "chain.", ("IMG_2207", "entities,"): "equities,", ("IMG_2207", "basis"): "persons",
       ("IMG_2190", "market"): "markets"}
DROP = {("IMG_2154", "it")}   # "much to it" was one phrase: "match trades"

def words(clip):
    out = []
    for x in json.load(open(f"{SRC}/{clip}.words.json")):
        if clip == "IMG_2154" and x["w"] == "to" and out and out[-1]["w"] == "match": out[-1] = {**out[-1], "w": "match trades", "t1": x["t1"]}; continue
        if (clip, x["w"]) in DROP and out and out[-1]["w"] == "match trades": continue
        w = FIX.get((clip, x["w"]), x["w"])
        if w.startswith("-") and out: out[-1] = {**out[-1], "w": out[-1]["w"] + w, "t1": x["t1"]}; continue
        out.append({**x, "w": w})
    return out

# each answer = list of phrases (clip, start-time of first word, start-time of last word) using the transcript times
ANS = [  # natural version: keeps "yeah / so / you know / I mean" lead-ins, drops only slips and look-downs
    ("Who can use Tessera?", [("IMG_2146", 0.56, 5.0), ("IMG_2146", 14.0, 18.1),
                              ("IMG_2154", 5.5, 12.4), ("IMG_2154", 12.8, 14.3), ("IMG_2154", 16.4, 16.6), ("IMG_2154", 18.1, 20.6)]),
    ("Which wallets work?", [("IMG_2171", 4.7, 11.8)]),
    ("How do Tessera token presales work?", [("IMG_2197", 5.4, 9.3), ("IMG_2197", 11.9, 12.2), ("IMG_2197", 12.9, 15.9),
                              ("IMG_2199", 0.3, 4.3), ("IMG_2200", 0.0, 8.4), ("IMG_2200", 11.2, 13.6), ("IMG_2200", 16.1, 19.2)]),
    ("How do I trade and sell my tokens?", [("IMG_2190", 5.6, 11.4), ("IMG_2190", 12.2, 13.3)]),
    ("How are the assets legally structured?", [("IMG_2188", 3.4, 16.2), ("IMG_2188", 20.3, 22.7)]),
    ("How do I know the tokens are really backed?", [("IMG_2176", 12.2, 13.97, None, 14.9), ("IMG_2176", 15.95, 17.0, 15.98, None), ("IMG_2176", 18.09, 22.93)]),
]
OUTRO = [("IMG_2207", 0.0, 2.4), ("IMG_2207", 5.1, 5.9), ("IMG_2207", 9.2, 9.3), ("IMG_2207", 12.3, 13.3),
         ("IMG_2207", 14.6, 19.2), ("IMG_2207", 20.1, 22.1)]
NOTE_Q4 = "Liquidity can be thin  ·  Selling is a transfer, not a redemption"

# dramatic cutaways: (clip, first word, scene, label) -> scene plays from that word for its duration, voice continues
CUTS = [("IMG_2146", "restricted", "restricted"), ("IMG_2154", "non-custodial", "vaultkey"), ("IMG_2154", "Solana", "wallet"),
        ("IMG_2171", "Solflare,", "wallets"), ("IMG_2197", "presales", "vault"), ("IMG_2197", "first", "fcfs"),
         ("IMG_2199", "tier", "stairs"), ("IMG_2200", "claim", "claim"),
        ("IMG_2200", "market", "market"), ("IMG_2190", "anytime,", "clock"), ("IMG_2190", "Jupiter", "dexes"), ("IMG_2188", "separate", "boxes"),
        ("IMG_2176", "Chainlink", "chain"), ("IMG_2176", "verify", "verify"),
        ("IMG_2207", "dollar", "coin"), ("IMG_2207", "US", "restricted")]
CUT_DUR = {"vault": 2.6, "stairs": 2.4, "chain": 2.8, "boxes": 2.6, "market": 2.4, "claim": 2.4, "wallets": 2.8}
SLAMS = {("IMG_2154", "approval"): ("NO APPROVAL", True), ("IMG_2154", "accreditation"): ("NO ACCREDITATION", False),
         ("IMG_2190", "24x7."): ("24/7", True), ("IMG_2188", "portfolio"): ("ONE PORTFOLIO, ONE COMPANY", False),
         ("IMG_2176", "anyone"): ("ANYONE CAN VERIFY", True)}

def phrase(clip, a, b, in_ov=None, out_ov=None):
    W = words(clip)
    idx = [i for i, w in enumerate(W) if a - .06 <= w["t0"] <= b + .06]
    i0, i1 = idx[0], idx[-1]
    t_in = max(0, min(max(W[i0]["t0"] - .15, (W[i0 - 1]["t1"] + .03) if i0 > 0 else 0), W[i0]["t0"] - .01))
    t_out = min(W[i1]["t1"] + .22, (W[i1 + 1]["t0"] - .03) if i1 + 1 < len(W) else W[i1]["t1"] + .35)
    if in_ov is not None: t_in = in_ov
    if out_ov is not None: t_out = out_ov
    ws = W[i0:i1 + 1]
    # split at long pauses inside the phrase
    runs, cur = [], [ws[0]]
    for w in ws[1:]:
        if w["t0"] - cur[-1]["t1"] > 1.1: runs.append(cur); cur = [w]
        else: cur.append(w)
    runs.append(cur); out = []
    for k, r in enumerate(runs):
        ri = t_in if k == 0 else r[0]["t0"] - .2
        ro = t_out if k == len(runs) - 1 else r[-1]["t1"] + .25
        out.append({"src": clip, "in": round(ri, 3), "out": round(ro, 3), "words": r})
    return out

items, caps, slams, cards, broll, notes, qtags, sfx = [], [], [], [], [], [], [], []
T = 0.0; z = 0; used = set(); cuts_used = set()
PREV = {"src": None, "out": 0}
def add(p):
    global T, z
    d = p["out"] - p["in"]
    if PREV["src"] == p["src"] and p["in"] - PREV["out"] > 0.8: z ^= 1     # visible jump inside a clip -> change framing
    PREV.update(src=p["src"], out=p["out"])
    items.append({"kind": "clip", "src": p["src"], "in": p["in"], "out": p["out"], "start": round(T, 3), "dur": round(d, 3), "zoom": 1.0 if z else 1.12})
    for w in p["words"]:
        tw = round(T + w["t0"] - p["in"], 3)
        caps.append({"t0": tw, "t1": round(T + w["t1"] - p["in"], 3), "w": w["w"]})
        k = (p["src"], w["w"])
        if k in SLAMS and k not in used:
            used.add(k); txt, beh = SLAMS[k]; slams.append({"t": tw, "text": txt, "behind": beh})
        for c in CUTS:
            if (c[0], c[1]) == k and c not in cuts_used:
                cuts_used.add(c); d2 = CUT_DUR.get(c[2], 2.1)
                broll.append({"t": round(tw - .05, 3), "dur": d2, "src": c[2], "in": 0, "cut": True}); sfx.append({"t": round(tw - .05, 3), "n": "cut"})
    T += d

for qi, (q, segs) in enumerate(ANS):
    if qi > 0:
        cards.append({"start": round(T, 3), "dur": 2.6, "kind": "chapter", "text": q, "n": qi + 1}); sfx.append({"t": round(T, 3), "n": "impact"}); T += 2.6
    t0 = T
    for s in segs:
        for p in phrase(*s): add(p)
    if qi == 0:
        items[0]["lower_third"] = ["@EMUCH4PF", "TESSERA AMBASSADOR  ·  YOUR TESSERA FAQ"]
        slams.append({"t": 0.15, "text": "WHO CAN USE TESSERA?", "behind": False, "title": True})
    qtags.append({"t0": round(t0, 3), "t1": round(T, 3), "text": q})
    if qi == 3: notes.append({"t0": round(t0 + .6, 3), "t1": round(T + .4, 3), "text": NOTE_Q4})
    T += 0.35
cards.append({"start": round(T, 3), "dur": 2.4, "kind": "chapter", "text": "One more thing.", "n": 7}); sfx.append({"t": round(T, 3), "n": "impact"}); T += 2.4
for s in OUTRO:
    for p in phrase(*s): add(p)
T += 0.3
cards.append({"start": round(T, 3), "dur": 7.5, "kind": "end", "text": "Everything you need to know."}); sfx.append({"t": round(T, 3), "n": "hit"}); T += 7.5
cards.append({"start": round(T, 3), "dur": 6.0, "kind": "credits"}); T += 6.0
# don't let a cutaway run into a card or the next cutaway
for i, b in enumerate(broll):
    nxt = min([c["start"] for c in cards if c["start"] > b["t"]] + [broll[i + 1]["t"] if i + 1 < len(broll) else 1e9])
    b["dur"] = round(min(b["dur"], nxt - b["t"] - .05), 3)
for s in slams:
    if not s.get("title"): sfx.append({"t": round(s["t"] - .03, 3), "n": "impact_soft"})
edl = {"duration": round(T, 3), "items": items, "captions": caps, "slams": sorted(slams, key=lambda s: s["t"]), "sfx": sorted(sfx, key=lambda e: e["t"]),
       "cards": cards, "broll": broll, "notes": notes, "qtags": qtags, "src": {c: f"{SRC}/{c}.mov" for c in {i['src'] for i in items}}}
os.makedirs(f"{R}/build/ans", exist_ok=True); json.dump(edl, open(f"{R}/build/ans/edl.json", "w"), indent=1)
print(f"body {T:.1f}s  pieces {len(items)}  slams {len(slams)}  cutaways {len(broll)}/{len(CUTS)}")
for c in set(CUTS) - cuts_used: print("cutaway word not found:", c)
for k in set(SLAMS) - used: print("slam word not found:", k)
