"""Owner's FAQ answers v5 (re-recorded clips, natural cut): clean phrases only (no fillers, grammar slips or look-downs), dramatic concept
cutaways over the voice, no FAQ explainer cards. -> build/ans/edl.json (schema used by answers/render.html).
Body timeline starts at 0; the 3D phone search intro is rendered separately and placed in front."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = f"{R}/sources/owner_answers2"      # v5: the owner's re-recorded clips (1 Dec)
SRC3 = f"{R}/sources/owner_answers3"     # v7: corrected lines, recorded as voice notes (camera not on the owner)
SRC1 = f"{R}/sources/owner_answers"      # first recordings (30 Nov): no longer used
SRC4 = f"{R}/sources/owner_answers4"     # v8: the owner's full re-shoot (2 Dec): eye level, bright, on camera, sunglasses
def srcdir(clip):
    for d in (SRC4, SRC3, SRC, SRC1):
        if os.path.exists(f"{d}/{clip}.mov"): return d
VOICE_ONLY = {c[:-4] for c in os.listdir(SRC3) if c.endswith(".mov")}

# whisper mishearings -> what the owner said
FIX = {("IMG_2249", "accounts"): "account", ("IMG_2249", "approver"): "approval", ("IMG_2249", "stated"): "restricted",
       ("IMG_2249", "nope"): "Nope,", ("IMG_2249", "tessera"): "Tessera", ("IMG_2249", "solana"): "Solana",
       ("IMG_2249", "uk"): "UK", ("IMG_2249", "us"): "US.", ("IMG_2249", "yeah"): "Yeah.",
       ("IMG_2268", "Shin."): "chain.", ("IMG_2277", "Unchain"): "on-chain", ("IMG_2277", "votes,"): "vaults,",
       ("IMG_2277", "vote"): "vault", ("IMG_2282", "the"): "they", ("IMG_2282", "camera"): "can", ("IMG_2282", "is"): "rise",
       ("IMG_2282", "shipper."): "cheaper.", ("IMG_2268", "billions"): "beautiful", ("IMG_2333", "visited"): "restricted",
       ("IMG_2345", "So,"): "So"}
FIX4 = {("IMG_2411", "accounts"): "account", ("IMG_2409", "where's"): "via", ("IMG_2409", "Solana?"): "Solana.",
        ("IMG_2409", "owes"): "holds", ("IMG_2414", "Where"): "Via", ("IMG_2414", "Solana?"): "Solana.", ("IMG_2407", "vaults"): "vault"}
FIX_AT4 = {("IMG_2409", "you", 11.0): "your", ("IMG_2409", "assets", 13.6): "access", ("IMG_2407", "vaults", 7.7): "vaults"}
FIX_AT = {("IMG_2239", "assets", 16.4): "access", ("IMG_2239", "eat", 16.88): "it"}   # "You have access to it anytime."
DROP = {("IMG_2249", "with")}             # "out of, um, with stated" = "out of, um, restricted"
DROP_AT = {("IMG_2268", "So", 19.72), ("IMG_2414", "is", 7.3)}      # filler "so" cut out of the audio (shares a start time with the next word)
POST = {"24-7.": "24/7."}
FILLER = {"um", "uh", "um,", "uh,"}       # kept in the audio (natural), hidden from captions

def words(clip):
    out = []
    for x in json.load(open(f"{srcdir(clip)}/{clip}.words.json")):
        if (clip, x["w"]) in DROP or (clip, x["w"], x["t0"]) in DROP_AT: continue
        if clip == "IMG_2286" and x["w"] in ("going", "on") and x["t0"] < 1.2: out[-1] = {**out[-1], "w": "Wagwan" if x["w"] == "going" else "Wagwan", "t1": x["t1"]}; continue
        if clip == "IMG_2282" and x["w"] == "the" and x["t0"] > 2: out.append(x); continue   # only the first "the" is "they"
        w = FIX_AT.get((clip, x["w"], x["t0"]), FIX.get((clip, x["w"]), x["w"]))
        w = FIX_AT4.get((clip, x["w"], round(x["t0"], 1)), FIX4.get((clip, x["w"]), w))
        if w.startswith("-") and out: out[-1] = {**out[-1], "w": POST.get(out[-1]["w"] + w, out[-1]["w"] + w), "t1": x["t1"]}; continue
        if clip == "IMG_2286" and w == "What's": w = "Wagwan"           # the owner says "Wagwan guys"
        out.append({**x, "w": w})
    return out

# v8 (2 Dec re-shoot). Teaser right after "Found it": the punchiest lines, fast, big captions (cold-open style)
OPEN = []
TEASER = [("IMG_2405", 7.1, 8.9), ("IMG_2411", 10.1, 10.9), ("IMG_2406", 10.7, 11.3, 10.69, None), ("IMG_2414", 10.3, 11.0)]
ANS = [   # phrases: (clip, first-word start, last-word start, in override, out override); filler "so"s cut at tested points
    ("Do I need approval to use Tessera?", [("IMG_2411", 0.9, 15.0)]),
    ("Which wallets work?", [("IMG_2414", 0.7, 13.4)]),
    ("How do Tessera token presales work?", [("IMG_2407", 1.1, 18.8), ("IMG_2408", 1.2, 5.1, None, 5.69), ("IMG_2408", 6.07, 13.6, 6.07, None)]),
    ("Can I sell my tokens anytime?", [("IMG_2406", 0.7, 9.6, None, 10.45), ("IMG_2406", 10.7, 11.3, 10.69, None)]),
    ("How are the assets legally structured?", [("IMG_2399", 2.3, 7.6, None, 8.19), ("IMG_2399", 8.72, 10.1, 8.71, 10.86), ("IMG_2399", 11.12, 15.0, 11.15, None)]),
    ("How do I know the tokens are really backed?", [("IMG_2405", 0.6, 18.8)]),
]
NOTE_Q = 3
NOTE_Q4 = "Liquidity can be thin  ·  Selling is a transfer, not a redemption"

# dramatic cutaways: (clip, first word, scene) -> scene plays from that word, beside the speaker, voice continues
CUTS = [("IMG_2411", "Solana", "wallet"), ("IMG_2411", "dollar.", "coin"), ("IMG_2411", "restricted", "restricted"),
        ("IMG_2414", "owner", "vaultkey"),
        ("IMG_2407", "T-token", "token"), ("IMG_2407", "vaults", "vault"), ("IMG_2407", "first", "fcfs"), ("IMG_2407", "pro", "prorata"),
        ("IMG_2407", "price", "stairs"), ("IMG_2408", "claim", "claim"),
        ("IMG_2406", "tradable", "clock"),
        ("IMG_2399", "separate", "boxes"),
        ("IMG_2405", "puts", "chain"), ("IMG_2405", "verifiable,", "verify")]
# real footage where the words clearly match (Wikimedia Commons, credited): full frame, captions on
BVID = {("IMG_2406", "easy"): ("tsq_night", 141.9, 2.2), ("IMG_2408", "list"): ("wtc", 102.4, 1.6)}
CUT_DUR = {"market": 1.7, "wallet": 1.6, "vault": 2.6, "stairs": 2.4, "chain": 2.8, "boxes": 2.4, "market": 2.4, "claim": 2.4, "verify": 2.6}
SLAMS = {("IMG_2411", "approval"): ("NO APPROVAL", False), ("IMG_2414", "non-custodial."): ("NON-CUSTODIAL", False),
         ("IMG_2408", "decides"): ("THE MARKET DECIDES", False), ("IMG_2406", "any"): ("ANY TIME OF THE DAY", True),
         ("IMG_2399", "portfolio,"): ("ONE PORTFOLIO, ONE COMPANY", True),
         ("IMG_2405", "beautiful"): ("BEAUTIFUL QUESTION", False), ("IMG_2405", "Proof"): ("PROOF OF RESERVE", True),
         ("IMG_2405", "trust"): ("YOU DON'T NEED TO TRUST", False)}
# real logos popping up beside the speaker the moment each one is named: (clip, word, logo, x, y as fraction of frame)
LOGOS = [("IMG_2414", "Solflare,", "solflare", .17, .30), ("IMG_2414", "Phantom,", "phantom", .84, .30), ("IMG_2414", "MetaMask.", "metamask", .17, .60),
         ("IMG_2406", "Jupiter", "jupiter", .17, .34), ("IMG_2406", "Meteora.", "meteora", .84, .34)]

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
def add(p, kind="clip"):
    global T, z
    d = p["out"] - p["in"]
    if PREV["src"] == p["src"] and p["in"] - PREV["out"] > 0.15: z ^= 1    # cut inside a clip -> small framing change hides the jump
    PREV.update(src=p["src"], out=p["out"])
    items.append({"kind": kind, "src": p["src"], "in": p["in"], "out": p["out"], "start": round(T, 3), "dur": round(d, 3), "zoom": 1.06 if z else 1.0})
    if p["src"] in VOICE_ONLY: items[-1]["cover"] = True
    for wi, w in enumerate(p["words"]):
        if wi == 0 and (kind == "cold" or (caps and caps[-1]["w"].endswith("."))) and w["w"][:1].islower(): w = {**w, "w": w["w"][:1].upper() + w["w"][1:]}
        tw = round(T + w["t0"] - p["in"], 3)
        if w["w"].lower() not in FILLER: caps.append({"t0": tw, "t1": round(T + w["t1"] - p["in"], 3), "w": w["w"]})
        k = (p["src"], w["w"])
        if kind == "cold": continue
        if k in BVID and k not in used:
            used.add(k); v, ss, dd = BVID[k]; broll.append({"t": round(tw - .05, 3), "dur": dd, "src": v, "video": f"{R}/build/broll/{v}.webm", "ss": ss}); sfx.append({"t": round(tw - .05, 3), "n": "whoosh"})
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
for s in TEASER:
    for p in phrase(*s): sfx.append({"t": round(T, 3), "n": "impact_soft"}); add(p, "cold"); T += 0.12   # tiny flash gap between lines
T += 0.2
FIRST_ANSWER = len(items)
for qi, (q, segs) in enumerate(ANS):
    cards.append({"start": round(T, 3), "dur": 2.6, "kind": "chapter", "text": q, "n": qi + 1}); sfx.append({"t": round(T, 3), "n": "impact"}); T += 2.6
    t0 = T
    for s in segs:
        for p in phrase(*s): add(p)
    if qi == 0: items[FIRST_ANSWER]["lower_third"] = ["@EMUCH4PF", "TESSERA AMBASSADOR  ·  YOUR TESSERA FAQ"]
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
