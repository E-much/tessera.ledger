"""Owner's FAQ answers v5 (re-recorded clips, natural cut): clean phrases only (no fillers, grammar slips or look-downs), dramatic concept
cutaways over the voice, no FAQ explainer cards. -> build/ans/edl.json (schema used by answers/render.html).
Body timeline starts at 0; the 3D phone search intro is rendered separately and placed in front."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = f"{R}/sources/owner_answers2"      # v5: the owner's re-recorded clips (1 Dec)
SRC3 = f"{R}/sources/owner_answers3"     # v7: corrected lines, recorded as voice notes (camera not on the owner)
SRC1 = f"{R}/sources/owner_answers"      # first recordings (30 Nov): no longer used
def srcdir(clip): return SRC3 if os.path.exists(f"{SRC3}/{clip}.mov") else (SRC if os.path.exists(f"{SRC}/{clip}.mov") else SRC1)
VOICE_ONLY = {c[:-4] for c in os.listdir(SRC3) if c.endswith(".mov")}

# whisper mishearings -> what the owner said
FIX = {("IMG_2249", "accounts"): "account", ("IMG_2249", "approver"): "approval", ("IMG_2249", "stated"): "restricted",
       ("IMG_2249", "nope"): "Nope,", ("IMG_2249", "tessera"): "Tessera", ("IMG_2249", "solana"): "Solana",
       ("IMG_2249", "uk"): "UK", ("IMG_2249", "us"): "US.", ("IMG_2249", "yeah"): "Yeah.",
       ("IMG_2268", "Shin."): "chain.", ("IMG_2277", "Unchain"): "on-chain", ("IMG_2277", "votes,"): "vaults,",
       ("IMG_2277", "vote"): "vault", ("IMG_2282", "the"): "they", ("IMG_2282", "camera"): "can", ("IMG_2282", "is"): "rise",
       ("IMG_2282", "shipper."): "cheaper.", ("IMG_2268", "billions"): "beautiful", ("IMG_2333", "visited"): "restricted",
       ("IMG_2345", "So,"): "So"}
FIX_AT = {("IMG_2239", "assets", 16.4): "access", ("IMG_2239", "eat", 16.88): "it"}   # "You have access to it anytime."
DROP = {("IMG_2249", "with")}             # "out of, um, with stated" = "out of, um, restricted"
DROP_AT = {("IMG_2268", "So", 19.72)}      # filler "so" cut out of the audio (shares a start time with the next word)
POST = {"24-7.": "24/7."}
FILLER = {"um", "uh", "um,", "uh,"}       # kept in the audio (natural), hidden from captions

def words(clip):
    out = []
    for x in json.load(open(f"{srcdir(clip)}/{clip}.words.json")):
        if (clip, x["w"]) in DROP or (clip, x["w"], x["t0"]) in DROP_AT: continue
        if clip == "IMG_2286" and x["w"] in ("going", "on") and x["t0"] < 1.2: out[-1] = {**out[-1], "w": "Wagwan" if x["w"] == "going" else "Wagwan", "t1": x["t1"]}; continue
        if clip == "IMG_2282" and x["w"] == "the" and x["t0"] > 2: out.append(x); continue   # only the first "the" is "they"
        w = FIX_AT.get((clip, x["w"], x["t0"]), FIX.get((clip, x["w"]), x["w"]))
        if w.startswith("-") and out: out[-1] = {**out[-1], "w": POST.get(out[-1]["w"] + w, out[-1]["w"] + w), "t1": x["t1"]}; continue
        if clip == "IMG_2286" and w == "What's": w = "Wagwan"           # the owner says "Wagwan guys"
        out.append({**x, "w": w})
    return out

# opening, then each answer = (white card question, phrases (clip, start-time of first word, start-time of last word))
OPEN = [("IMG_2286", 0.2, 11.65)]
ANS = [   # phrases: (clip, first-word start, last-word start, in override, out override)
    # IMG_23xx = the owner's corrected lines (voice only) -> shown as full-screen animation moments
    ("Do I need approval to use Tessera?", [("IMG_2249", 1.6, 8.49, None, 8.72), ("IMG_2249", 9.07, 11.69, 9.10, 11.98), ("IMG_2333", 1.1, 5.1)]),
    ("Which wallets work?", [("IMG_2239", 1.5, 18.9)]),
    ("How do Tessera token presales work?", [("IMG_2347", 1.2, 10.0), ("IMG_2335", 1.1, 5.9), ("IMG_2336", 1.4, 3.6), ("IMG_2337", 1.2, 3.6),
                                             ("IMG_2340", 0.9, 4.6), ("IMG_2283", 1.1, 10.05)]),
    ("Can I sell my tokens anytime?", [("IMG_2223", 2.3, 5.94, None, 6.16), ("IMG_2223", 6.42, 11.94, 6.39, 12.96), ("IMG_2341", 1.0, 2.6)]),
    ("How do I know the tokens are really backed?", [("IMG_2268", 1.1, 3.34, None, 3.56), ("IMG_2343", 1.5, 6.0), ("IMG_2268", 7.9, 8.5),
                                                     ("IMG_2344", 1.0, 4.4), ("IMG_2268", 15.88, 19.24, None, 19.70), ("IMG_2345", 1.7, 3.2)]),
]
NOTE_Q = 3
NOTE_Q4 = "Liquidity can be thin  ·  Selling is a transfer, not a redemption"

# dramatic cutaways: (clip, first word, scene) -> scene plays from that word, beside the speaker, voice continues
CUTS = [("IMG_2239", "owner", "vaultkey"), ("IMG_2249", "Solana", "wallet"),         ("IMG_2333", "restricted", "restricted"),
        ("IMG_2347", "Every", "token"), ("IMG_2347", "on-chain", "vault"), ("IMG_2335", "first", "fcfs"), ("IMG_2335", "pro", "prorata"),
        ("IMG_2336", "price", "stairs"), ("IMG_2340", "claim", "claim"), ("IMG_2283", "list", "market"),
        ("IMG_2341", "tradable", "clock"),
        ("IMG_2343", "asset", "token"), ("IMG_2344", "backed", "boxes"), ("IMG_2268", "puts", "chain"), ("IMG_2345", "token", "verify")]
CUT_DUR = {"market": 1.7, "wallet": 1.6, "vault": 2.6, "stairs": 2.4, "chain": 2.8, "boxes": 2.4, "market": 2.4, "claim": 2.4, "verify": 2.6}
SLAMS = {("IMG_2286", "frequently"): ("FREQUENTLY ASKED QUESTIONS", False),
         ("IMG_2249", "approval"): ("NO APPROVAL", False), ("IMG_2239", "non-custodial."): ("NON-CUSTODIAL", False),
         ("IMG_2283", "decides"): ("THE MARKET DECIDES", False),
         ("IMG_2223", "easy"): ("JUST AS EASY AS BUYING", False), ("IMG_2223", "any"): ("ANY TIME OF THE DAY", True),
         ("IMG_2268", "beautiful"): ("BEAUTIFUL QUESTION", False), ("IMG_2268", "Proof"): ("PROOF OF RESERVE", True)}
# real logos popping up beside the speaker the moment each one is named: (clip, word, logo, x, y as fraction of frame)
LOGOS = [("IMG_2239", "Solflare,", "solflare", .17, .30), ("IMG_2239", "Phantom,", "phantom", .84, .30), ("IMG_2239", "MetaMask", "metamask", .17, .60),
         ("IMG_2223", "Jupiter", "jupiter", .17, .34), ("IMG_2223", "Meteora.", "meteora", .84, .34)]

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

items, caps, slams, cards, broll, notes, qtags, sfx, logos = [], [], [], [], [], [], [], [], []
T = 0.0; z = 0; used = set(); cuts_used = set()
PREV = {"src": None, "out": 0}
def add(p):
    global T, z
    d = p["out"] - p["in"]
    if PREV["src"] == p["src"] and p["in"] - PREV["out"] > 0.15: z ^= 1    # cut inside a clip -> small framing change hides the jump
    PREV.update(src=p["src"], out=p["out"])
    items.append({"kind": "clip", "src": p["src"], "in": p["in"], "out": p["out"], "start": round(T, 3), "dur": round(d, 3), "zoom": 1.06 if z else 1.0})
    if p["src"] in VOICE_ONLY: items[-1]["cover"] = True
    for wi, w in enumerate(p["words"]):
        if wi == 0 and caps and caps[-1]["w"].endswith(".") and w["w"][:1].islower(): w = {**w, "w": w["w"][:1].upper() + w["w"][1:]}
        tw = round(T + w["t0"] - p["in"], 3)
        if w["w"].lower() not in FILLER: caps.append({"t0": tw, "t1": round(T + w["t1"] - p["in"], 3), "w": w["w"]})
        k = (p["src"], w["w"])
        if k in SLAMS and k not in used:
            used.add(k); txt, beh = SLAMS[k]; slams.append({"t": tw, "text": txt, "behind": beh})
        for L in LOGOS:
            if (L[0], L[1]) == k and L not in cuts_used:
                cuts_used.add(L); logos.append({"t": tw, "logo": L[2], "x": L[3], "y": L[4], "end": round(T + d, 3)}); sfx.append({"t": tw, "n": "impact_soft"})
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
# voice-only lines: full-screen animation moments. A short on-camera bit between two of them (< 2 s) joins the moment.
for k, it in enumerate(items):
    if not it.get("cover") and 0 < k < len(items) - 1 and it["dur"] < 2 and items[k - 1].get("cover") and items[k + 1].get("cover") \
            and abs(items[k - 1]["start"] + items[k - 1]["dur"] - it["start"]) < .01: it["cover"] = True
segs, cur = [], None
for k, it in enumerate(items):
    if it.get("cover"):
        if cur and abs(cur[1] - it["start"]) < .01: cur[1] = it["start"] + it["dur"]
        else: cur = [it["start"], it["start"] + it["dur"]]; segs.append(cur)
for k, it in enumerate(items):                                   # blurred background = nearest on-camera piece
    if it.get("cover"):
        cand = [j for j, o in enumerate(items) if not o.get("cover")]
        it["bg"] = min(cand, key=lambda j: min(abs(items[j]["start"] - it["start"]), abs(items[j]["start"] + items[j]["dur"] - it["start"])))
for a0, a1 in segs:
    inside = [b for b in broll if a0 - .1 <= b["t"] < a1]
    if not inside: print("WARNING: no animation for voice-only moment", a0, a1); continue
    inside[0]["t"] = round(a0, 3)
    for q, b in enumerate(inside):
        b["full"] = True; b["dur"] = round((inside[q + 1]["t"] if q + 1 < len(inside) else a1) - b["t"], 3)
for L in logos: L["dur"] = round(max(1.6, min(L.pop("end") + .25 - L["t"], 4.5)), 3)
for b in broll:                                   # heavier hit when a full-screen animation moment starts
    if b.get("full") and (not any(abs(b["t"] - (o["t"] + o["dur"])) < .02 and o.get("full") for o in broll)): sfx.append({"t": b["t"], "n": "impact_soft"})
# don't let a cutaway run into a card or the next cutaway
for i, b in enumerate(broll):
    if b.get("full"): continue
    nxt = min([c["start"] for c in cards if c["start"] > b["t"]] + [broll[i + 1]["t"] if i + 1 < len(broll) else 1e9])
    b["dur"] = round(min(b["dur"], nxt - b["t"] - .05), 3)
for s in slams:
    if not s.get("title"): sfx.append({"t": round(s["t"] - .03, 3), "n": "impact_soft"})
edl = {"duration": round(T, 3), "items": items, "captions": caps, "slams": sorted(slams, key=lambda s: s["t"]), "sfx": sorted(sfx, key=lambda e: e["t"]),
       "cards": cards, "broll": broll, "logos": logos, "notes": notes, "qtags": qtags, "src": {c: f"{srcdir(c)}/{c}.mov" for c in {i['src'] for i in items}}}
os.makedirs(f"{R}/build/ans", exist_ok=True); json.dump(edl, open(f"{R}/build/ans/edl.json", "w"), indent=1)
print(f"body {T:.1f}s  pieces {len(items)}  slams {len(slams)}  cutaways {len(broll)}/{len(CUTS)}  logos {len(logos)}/{len(LOGOS)}")
for c in set(CUTS) - cuts_used: print("cutaway word not found:", c)
for k in set(SLAMS) - used: print("slam word not found:", k)
