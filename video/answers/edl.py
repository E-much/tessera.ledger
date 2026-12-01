"""Owner's FAQ answers v5 (re-recorded clips, natural cut): clean phrases only (no fillers, grammar slips or look-downs), dramatic concept
cutaways over the voice, no FAQ explainer cards. -> build/ans/edl.json (schema used by answers/render.html).
Body timeline starts at 0; the 3D phone search intro is rendered separately and placed in front."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = f"{R}/sources/owner_answers2"      # v5: the owner's re-recorded clips (1 Dec)

# whisper mishearings -> what the owner said
FIX = {("IMG_2249", "accounts"): "account", ("IMG_2249", "approver"): "approval", ("IMG_2249", "stated"): "restricted",
       ("IMG_2249", "nope"): "Nope,", ("IMG_2249", "tessera"): "Tessera", ("IMG_2249", "solana"): "Solana",
       ("IMG_2249", "uk"): "UK", ("IMG_2249", "us"): "US.", ("IMG_2249", "yeah"): "Yeah.",
       ("IMG_2268", "Shin."): "chain.", ("IMG_2277", "Unchain"): "on-chain", ("IMG_2277", "votes,"): "vaults,",
       ("IMG_2277", "vote"): "vault", ("IMG_2282", "the"): "they", ("IMG_2282", "camera"): "can", ("IMG_2282", "is"): "rise",
       ("IMG_2282", "shipper."): "cheaper.", ("IMG_2268", "billions"): "beautiful"}
DROP = {("IMG_2249", "with")}             # "out of, um, with stated" = "out of, um, restricted"
DROP_AT = {("IMG_2268", "So", 19.72)}      # filler "so" cut out of the audio (shares a start time with the next word)
POST = {"24-7.": "24/7."}
FILLER = {"um", "uh", "um,", "uh,"}       # kept in the audio (natural), hidden from captions

def words(clip):
    out = []
    for x in json.load(open(f"{SRC}/{clip}.words.json")):
        if (clip, x["w"]) in DROP or (clip, x["w"], x["t0"]) in DROP_AT: continue
        if clip == "IMG_2286" and x["w"] in ("going", "on") and x["t0"] < 1.2: out[-1] = {**out[-1], "w": "Wagwan" if x["w"] == "going" else "Wagwan", "t1": x["t1"]}; continue
        if clip == "IMG_2282" and x["w"] == "the" and x["t0"] > 2: out.append(x); continue   # only the first "the" is "they"
        w = FIX.get((clip, x["w"]), x["w"])
        if w.startswith("-") and out: out[-1] = {**out[-1], "w": POST.get(out[-1]["w"] + w, out[-1]["w"] + w), "t1": x["t1"]}; continue
        if clip == "IMG_2286" and w == "What's": w = "Wagwan"           # the owner says "Wagwan guys"
        out.append({**x, "w": w})
    return out

# opening, then each answer = (white card question, phrases (clip, start-time of first word, start-time of last word))
OPEN = [("IMG_2286", 0.2, 11.65)]
ANS = [   # phrases: (clip, first-word start, last-word start, in override, out override); filler "so"s cut at measured gaps
    ("Do I need approval to use Tessera?", [("IMG_2249", 1.6, 8.49, None, 8.72), ("IMG_2249", 9.07, 16.6, 9.10, None)]),
    ("How do Tessera token presales work?", [("IMG_2277", 0.4, 18.6), ("IMG_2282", 0.6, 12.85), ("IMG_2283", 1.1, 10.05)]),
    ("Can I sell my tokens anytime?", [("IMG_2223", 2.3, 5.94, None, 6.16), ("IMG_2223", 6.42, 11.94, 6.39, 12.96), ("IMG_2223", 14.14, 14.6, 13.96, None)]),
    ("How do I know the tokens are really backed?", [("IMG_2268", 1.1, 3.34, None, 3.56), ("IMG_2268", 4.12, 19.24, 4.22, 19.70),
                                                     ("IMG_2268", 19.72, 20.6, 19.99, None)]),
]
NOTE_Q = 2
NOTE_Q4 = "Liquidity can be thin  ·  Selling is a transfer, not a redemption"

# dramatic cutaways: (clip, first word, scene) -> scene plays from that word, beside the speaker, voice continues
CUTS = [("IMG_2249", "hold", "vaultkey"), ("IMG_2249", "Solana", "wallets"), ("IMG_2249", "dollar", "coin"),
        ("IMG_2249", "jurisdictions", "restricted"),
        ("IMG_2277", "presales", "vault"), ("IMG_2277", "first", "fcfs"), ("IMG_2277", "pro", "prorata"),
        ("IMG_2282", "tier", "stairs"), ("IMG_2282", "claimable", "claim"), ("IMG_2283", "market", "market"),
        ("IMG_2223", "any", "clock"), ("IMG_2223", "Jupiter", "dexes"),
        ("IMG_2268", "separate", "boxes"), ("IMG_2268", "Chainlink", "chain"), ("IMG_2268", "verifiable.", "verify")]
CUT_DUR = {"vault": 2.6, "stairs": 2.4, "chain": 2.8, "boxes": 2.4, "market": 2.4, "claim": 2.4, "verify": 2.6}
SLAMS = {("IMG_2249", "approval"): ("NO APPROVAL", False),
         ("IMG_2223", "24/7."): ("24/7", True), ("IMG_2268", "verifiable"): ("VERIFIABLE ON-CHAIN", False)}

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
    if PREV["src"] == p["src"] and p["in"] - PREV["out"] > 0.15: z ^= 1    # cut inside a clip -> small framing change hides the jump
    PREV.update(src=p["src"], out=p["out"])
    items.append({"kind": "clip", "src": p["src"], "in": p["in"], "out": p["out"], "start": round(T, 3), "dur": round(d, 3), "zoom": 1.06 if z else 1.0})
    for wi, w in enumerate(p["words"]):
        if wi == 0 and caps and caps[-1]["w"].endswith(".") and w["w"][:1].islower(): w = {**w, "w": w["w"][:1].upper() + w["w"][1:]}
        tw = round(T + w["t0"] - p["in"], 3)
        if w["w"].lower() not in FILLER: caps.append({"t0": tw, "t1": round(T + w["t1"] - p["in"], 3), "w": w["w"]})
        k = (p["src"], w["w"])
        if k in SLAMS and k not in used:
            used.add(k); txt, beh = SLAMS[k]; slams.append({"t": tw, "text": txt, "behind": beh})
        for c in CUTS:
            if (c[0], c[1]) == k and c not in cuts_used:
                cuts_used.add(c); d2 = CUT_DUR.get(c[2], 2.1)
                broll.append({"t": round(tw - .05, 3), "dur": d2, "src": c[2], "in": 0, "cut": True}); sfx.append({"t": round(tw - .05, 3), "n": "cut"})
    T += d

for s in OPEN:
    for p in phrase(*s): add(p)
items[0]["lower_third"] = ["@EMUCH4PF", "TESSERA AMBASSADOR  ·  YOUR TESSERA FAQ"]
T += 0.3
for qi, (q, segs) in enumerate(ANS):
    cards.append({"start": round(T, 3), "dur": 2.6, "kind": "chapter", "text": q, "n": qi + 1}); sfx.append({"t": round(T, 3), "n": "impact"}); T += 2.6
    t0 = T
    for s in segs:
        for p in phrase(*s): add(p)
    qtags.append({"t0": round(t0, 3), "t1": round(T, 3), "text": q})
    if qi == NOTE_Q: notes.append({"t0": round(t0 + .6, 3), "t1": round(T + .4, 3), "text": NOTE_Q4})
    T += 0.35 if qi < len(ANS) - 1 else 1.4   # let the last cutaway finish before the end card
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
