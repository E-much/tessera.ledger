"""Owner's FAQ answers: edit decision list -> build/ans/edl.json (schema compatible with v2/render2.html).
Body timeline starts at 0; the 3D phone search intro is rendered separately and placed in front."""
import json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = f"{R}/sources/owner_answers"
GAP_KEEP = 0.28   # long pauses inside an answer are tightened to this (jump cut)

# whisper mishearings -> what the owner said (per clip)
FIX = {
    "IMG_2154": {"much": "match", "to": None, "it": None},
    "IMG_2171": {"treat": "trade"},
    "IMG_2197": {"votes": "vaults", "approved": "above", "targets,": "target,"},
    "IMG_2188": {"books,": "box,", "books": "box"},
    "IMG_2176": {"your": "real", "Chain.": "chain."},
    "IMG_2207": {"entities,": "equities,", "basis": "persons"},
}

def words(clip):
    w = json.load(open(f"{SRC}/{clip}.words.json"))
    fx = FIX.get(clip, {})
    out = []
    for i, x in enumerate(w):
        t = x["w"]
        if clip == "IMG_2154" and t == "much" and i + 2 < len(w) and w[i + 1]["w"] == "to":   # "much to it or" -> "match trades or"
            out.append({**x, "w": "match"}); w[i + 1]["w"] = "trades"; continue
        if clip == "IMG_2154" and t == "it" and out and out[-1]["w"] == "trades": continue
        if clip == "IMG_2207" and t == "basis": t = "persons"
        elif t in fx and fx[t] is not None and clip != "IMG_2154": t = fx[t]
        out.append({**x, "w": t})
    # join "US -based" -> "US-based"
    j = []
    for x in out:
        if x["w"].startswith("-") and j: j[-1] = {**j[-1], "w": j[-1]["w"] + x["w"], "t1": x["t1"]}
        else: j.append(x)
    return j

# answers: (question, [(clip, t_in, t_out, [cut ranges])], [insert scene keys], note)
ANS = [
    ("Who can use Tessera, and do I need approval?", [("IMG_2146", 0.45, 19.5, []), ("IMG_2154", 2.75, 21.2, [])], ["counter", "chips"], None),
    ("Which wallets work, and who controls my money?", [("IMG_2171", 0.0, 16.1, [])], ["pills_wallets", "key_control"], None),
    ("How do Tessera token presales work?", [("IMG_2197", 1.3, 25.5, []), ("IMG_2199", 0.2, 8.7, []), ("IMG_2200", 0.0, 20.5, [])], ["split_rules", "tiers", "flow_presale"], None),
    ("How do I trade and sell my tokens?", [("IMG_2190", 0.0, 14.0, [])], ["meter", "split_sell"],
     "LIQUIDITY VARIES AND CAN BE THIN  ·  SELLING IS A TRANSFER, NOT A REDEMPTION"),
    ("How are the assets legally structured?", [("IMG_2188", 0.3, 23.3, [(17.65, 20.3)])], ["isolate"], None),
    ("How do I know the tokens are really backed?", [("IMG_2176", 0.1, 24.3, [])], ["bars"], None),
]
OUTRO = ("IMG_2207", 0.0, 22.38, [(6.72, 9.12)])          # cut "you do not need KYC,"
SLAMS = {  # (clip, word) -> (text, behind?)
    ("IMG_2146", "dollar."): ("ONE DOLLAR", True), ("IMG_2154", "non-custodial"): ("NON-CUSTODIAL", False),
    ("IMG_2154", "accreditation"): ("NO ACCREDITATION", True), ("IMG_2171", "Phantom,"): ("PHANTOM · SOLFLARE · METAMASK", False),
    ("IMG_2197", "presales"): ("PRESALES", True), ("IMG_2197", "first"): ("FIRST COME, FIRST SERVED", False),
    ("IMG_2199", "tier"): ("TIER BY TIER", True), ("IMG_2200", "market"): ("THE MARKET DECIDES", False),
    ("IMG_2190", "24x7."): ("24/7", True), ("IMG_2188", "portfolio"): ("ONE PORTFOLIO, ONE COMPANY", False),
    ("IMG_2176", "Chainlink"): ("CHAINLINK PROOF OF RESERVE", False), ("IMG_2176", "verify"): ("VERIFY IT YOURSELF", True),
}

def pieces(clip, t_in, t_out, cuts):
    ws = [w for w in words(clip) if w["t0"] >= t_in - .05 and w["t1"] <= t_out + .1 and not any(a <= w["t0"] < b for a, b in cuts)]
    runs, cur = [], []
    for w in ws:
        if cur and (w["t0"] - cur[-1]["t1"] > 0.6 or any(cur[-1]["t1"] <= a < w["t0"] for a, b in cuts)):
            runs.append(cur); cur = []
        cur.append(w)
    if cur: runs.append(cur)
    out = []
    for r in runs:
        a = max(t_in, r[0]["t0"] - .08); b = min(t_out, r[-1]["t1"] + .14)
        out.append({"src": clip, "in": round(a, 3), "out": round(b, 3), "words": r})
    return out

items, caps, slams, cards, broll, notes, qtags, sfx = [], [], [], [], [], [], [], []
T = 0.0; z = 0; used = set()
def add(p):
    global T, z
    z ^= 1; d = p["out"] - p["in"]
    items.append({"kind": "clip", "src": p["src"], "in": p["in"], "out": p["out"], "start": round(T, 3), "dur": round(d, 3), "zoom": 1.0 if z else 1.12})
    for w in p["words"]:
        caps.append({"t0": round(T + w["t0"] - p["in"], 3), "t1": round(T + w["t1"] - p["in"], 3), "w": w["w"]})
        k = (p["src"], w["w"])
        if k in SLAMS and k not in used:
            used.add(k); txt, beh = SLAMS[k]; slams.append({"t": round(T + w["t0"] - p["in"], 3), "text": txt, "behind": beh})
    T += d

INSERTS = json.load(open(f"{R}/build/ans/inserts.json")) if os.path.exists(f"{R}/build/ans/inserts.json") else {}
for qi, (q, segs, ins, note) in enumerate(ANS):
    if qi > 0:
        cards.append({"start": round(T, 3), "dur": 3.0, "kind": "chapter", "text": q, "n": qi + 1}); sfx.append({"t": round(T, 3), "n": "impact"}); T += 3.0
    t0 = T
    for s in segs:
        for p in pieces(*s): add(p)
        T += 0.12
    if qi == 0: items[0]["lower_third"] = ["@EMUCH4PF", "TESSERA AMBASSADOR  ·  YOUR TESSERA FAQ"]
    qtags.append({"t0": round(t0, 3), "t1": round(T, 3), "text": q})
    if note: notes.append({"t0": round(t0 + 1.0, 3), "t1": round(T - .2, 3), "text": note})
    for key in ins:
        d = INSERTS.get(key, {}).get("dur", 8.0)
        broll.append({"t": round(T, 3), "dur": d, "src": key, "in": 0}); sfx.append({"t": round(T, 3), "n": "whoosh"}); T += d
cards.append({"start": round(T, 3), "dur": 2.6, "kind": "chapter", "text": "One more thing.", "n": 7}); T += 2.6
for p in pieces(*OUTRO): add(p)
cards.append({"start": round(T, 3), "dur": 7.5, "kind": "end", "text": "Everything you need to know."}); sfx.append({"t": round(T, 3), "n": "hit"}); T += 7.5
cards.append({"start": round(T, 3), "dur": 6.0, "kind": "credits"}); T += 6.0
for s in slams: sfx.append({"t": round(s["t"] - .03, 3), "n": "impact_soft"})
edl = {"duration": round(T, 3), "items": items, "captions": caps, "slams": slams, "sfx": sorted(sfx, key=lambda e: e["t"]),
       "cards": cards, "broll": broll, "notes": notes, "qtags": qtags, "src": {c: f"{SRC}/{c}.mov" for c in {i['src'] for i in items}}}
os.makedirs(f"{R}/build/ans", exist_ok=True); json.dump(edl, open(f"{R}/build/ans/edl.json", "w"), indent=1)
print(f"body {T:.1f}s  pieces {len(items)}  slams {len(slams)}/{len(SLAMS)}  inserts {len(broll)}")
miss = set(SLAMS) - used
if miss: print("unused slams:", miss)
