"""Compose the 'Meet the team behind Tessera' 16:9 video.
Usage: python3 -I render.py [--preview t1,t2,...] [--out file.mp4]
"""
import json, math, os, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

os.chdir(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS = 1920, 1080, 30

# ---------- config ----------
NAMES = {"C": ("CHAN AHN", "FOUNDER & CEO · TESSERA"),
         "H": ("HADAN ESPERIDIAO", "COMMUNITY LEAD · TESSERA")}
HANDLE = "@Tessera_PE"
# lip-sync fix: Chan's picture is shown 8 frames (0.27 s) later than in his source
SYNC = {"C": -8, "H": 0}  # picked by eye from a labeled test clip (option A)
CREDIT = "Clips: DevNTell  ·  Alternative Investing Advantage"
BG = (5, 7, 5); LIME = (195, 234, 110); RED = (242, 106, 87); INK = (240, 245, 236); PANEL = (15, 20, 15)
F_BLACK = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
F_DISP = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
F_MONO = "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf"
F_BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
BEATS = [0.83, 1.43, 2.04, 2.63, 3.23, 3.83, 4.42, 5.03, 5.63, 6.23, 6.82, 7.43, 8.03, 8.63, 9.24, 9.83, 10.43, 11.03, 11.62, 12.22]
OPEN_LEN, CARD_LEN, END_LEN = 12.22, 1.4, 11.0

SEGS = {s[0]: s for s in json.load(open("segs.json"))}
WORDS = json.load(open("../words.json"))
WORDS = {"H": WORDS["audio/hadan.wav"], "C": WORDS["audio/chan.wav"]}

QUESTIONS = [
    ("WHO ARE YOU?", ["C1", "H1"]),
    ("WHAT DID YOU DO BEFORE CRYPTO?", ["C2", "H2"]),
    ("HOW DID YOU GET INTO CRYPTO?", ["C3", "H3"]),
    ("WHY BRING PRIVATE MARKETS ON-CHAIN?", ["C5", "H5"]),
    ("WHY TESSERA?", ["C4", "H4"]),
]
CHIPS = {
    "C1": [(29.0, "FOUNDER · TESSERA", 2.6), (32.9, "TOKENIZED PRE-IPO EXPOSURE", 3.0)],
    "H1": [(9.1, "HARVARD · PHYSICS", 2.4)],
    "C2": [(38.1, "17 YRS · GOLDMAN SACHS · JPMORGAN", 3.4), (44.8, "STRUCTURED DERIVATIVES", 2.6),
           (52.2, "PRIVATE MARKETS = WEALTH TOOL", 3.4), (59.4, "BUT ACCESS IS GATED", 3.2),
           (67.8, "PhD · COMPUTATIONAL FINANCE", 3.0)],
    "H2": [(14.3, "SALES & TRADING · STRUCTURED PRODUCTS", 3.0), (18.9, "~10 YRS · GOLDMAN SACHS", 1.15)],
    "C3": [(74.4, "DEFI + BLOCKCHAIN", 2.6), (82.6, "REDESIGN THE IMPOSSIBLE", 2.8), (90.7, "ACCESSIBLE TO EVERYONE", 3.0),
           (96.6, "BUILDING IN CRYPTO · 5 YRS", 2.8), (103.4, "TESSERA · LAUNCHED LATE LAST YEAR", 3.2)],
    "H3": [(26.7, "DEFI COMES ONLINE", 2.6), (30.0, "WRITING ON THE WALL", 2.8),
           (38.3, "COMMUNITY MEMBER & TRADER", 2.6), (41.3, "2020 · BITCOIN DEFI", 3.0)],
    "C4": [(115.8, "STAYING PRIVATE LONGER", 2.8), (120.2, "RETAIL LOCKED OUT", 3.0), (127.7, "IRA INVESTORS · SOME ACCESS", 3.0)],
    "H4": [(51.2, "BULLISH ON RWAs", 2.6)],
    "C5": [(141.3, "STILL A LOT OF LIMITATIONS", 2.6), (145.1, "NO PRICE DISCOVERY", 2.2),
           (147.4, "SIZE · KYC", 2.4), (150.3, "BLOCKCHAIN CAN SOLVE IT", 3.0)],
    "H5": [(97.3, "RWAs = JUST A BUZZWORD?", 2.8), (108.7, "THE END GAME", 2.8),
           (113.9, "BUILDING THE RAILS", 2.8), (119.2, "NFTs · MEME COINS = THE TEST RUN", 2.7)],
}
BADGES = {"H2": (20.1, "BOTH EX-GOLDMAN", 1.6)}
SLOT = {"seg": "H4", "start": 61.0, "land": [62.75, 63.0, 63.25], "end": 66.6}
WORD_FIX = {"Sarah,": "Tessera", "Sarah": "Tessera", "iBanking": "i-banking", "-IPR": "-IPO",
            "trade": "TradFi", "fight": None, "went": None}

# ---------- timeline ----------
def build_timeline():
    tl = []  # (start, end, kind, data)
    t = 0.0
    tl.append((t, t + OPEN_LEN, "open", None)); t += OPEN_LEN
    for qi, (q, segs) in enumerate(QUESTIONS):
        tl.append((t, t + CARD_LEN, "card", qi)); t += CARD_LEN
        for sid in segs:
            a, b = SEGS[sid][2], SEGS[sid][3]
            tl.append((t, t + (b - a), "talk", (qi, sid))); t += b - a
    tl.append((t, t + END_LEN, "end", None)); t += END_LEN
    return tl, t

TL, TOTAL = build_timeline()

# ---------- helpers ----------
_fonts = {}
def font(path, size):
    k = (path, size)
    if k not in _fonts: _fonts[k] = ImageFont.truetype(path, size)
    return _fonts[k]

def ease_out_back(x):
    x = min(max(x, 0), 1); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def ease_out(x):
    x = min(max(x, 0), 1); return 1 - (1 - x) ** 3
def clamp01(x): return min(max(x, 0.0), 1.0)

def paste(canvas, rgba, x, y, alpha=1.0):
    """alpha-composite uint8 RGBA (numpy) onto float32 RGB canvas at top-left x,y."""
    h, w = rgba.shape[:2]
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0: return
    sub = rgba[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32)
    a = sub[..., 3:4] / 255.0 * alpha
    canvas[y0:y1, x0:x1] = canvas[y0:y1, x0:x1] * (1 - a) + sub[..., :3] * a

def pil_rgba(img): return np.array(img.convert("RGBA"))

def scaled(rgba, s):
    if abs(s - 1) < 1e-3: return rgba
    h, w = rgba.shape[:2]
    return cv2.resize(rgba, (max(1, int(w * s)), max(1, int(h * s))), interpolation=cv2.INTER_LINEAR)

def paste_center(canvas, rgba, cx, cy, s=1.0, alpha=1.0):
    r = scaled(rgba, s); h, w = r.shape[:2]
    paste(canvas, r, int(cx - w / 2), int(cy - h / 2), alpha)

# ---------- static art ----------
def make_bg():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    top = np.array((18, 34, 22), np.float32); bot = np.array(BG, np.float32)
    k = np.clip((yy / H) * 0.8 + (xx / W) * 0.2, 0, 1)[..., None]
    bg = top * (1 - k) + bot * k
    grid = ((xx % 80) < 1.5) | ((yy % 80) < 1.5)
    bg[grid] = bg[grid] * 0.85 + np.array(LIME, np.float32) * 0.08
    vig = 1 - 0.45 * (((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.85)) ** 2)
    return bg * np.clip(vig, 0.35, 1)[..., None]

def make_dots():
    """tileable halftone dot layer (alpha), drifted over time."""
    yy, xx = np.mgrid[0:H + 64, 0:W + 64].astype(np.float32)
    d = np.hypot((xx % 32) - 16, (yy % 32) - 16)
    r = 2.2 + 2.0 * np.sin(xx / 260.0) * np.cos(yy / 210.0)
    return (np.clip(r - d, 0, 1) * 0.10).astype(np.float32)[..., None]

def make_glow(cx, cy, r, color):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    g = np.exp(-(((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * r * r)))
    return g[..., None] * np.array(color, np.float32)

def make_flash(kind):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    f = np.zeros((H, W, 3), np.float32)
    if kind == 0:  # lime with dark halftone
        f[:] = LIME
        d = np.hypot((xx % 28) - 14, (yy % 28) - 14) < (4 + 8 * yy / H)
        f[d] = BG
    elif kind == 1:  # red with dark diagonal stripes
        f[:] = RED
        f[((xx + yy) % 90) < 30] = np.array(BG) * 0.6 + np.array(RED) * 0.4
    else:  # dark with ink halftone
        f[:] = BG
        d = np.hypot((xx % 22) - 11, (yy % 22) - 11) < (1 + 7 * (1 - yy / H))
        f[d] = np.array(INK) * 0.35
    return f

BGIMG = make_bg()
LIFT = 110
_g = np.clip((np.arange(H, dtype=np.float32) - 800) / 190, 0, 1) ** 1.4
BOTTOM_A = _g[:, None, None]
GLOW = {"C": make_glow(500, 560, 420, LIME) * 0.24, "H": make_glow(1420, 560, 420, LIME) * 0.24}
FLASHES = [make_flash(i) for i in range(3)]
DOTS = make_dots()

def text_img(txt, path, size, fill, stroke=0, stroke_fill=(0, 0, 0), pad=10):
    f = font(path, size)
    bb = f.getbbox(txt, stroke_width=stroke)
    w, h = bb[2] - bb[0] + 2 * pad, bb[3] - bb[1] + 2 * pad
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((pad - bb[0], pad - bb[1]), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)
    return im

def make_nametag(name, role):
    t1 = text_img(name, F_BLACK, 52, BG, pad=0)
    t2 = text_img(role, F_MONO, 24, LIME, pad=0)
    w1 = t1.width + 150; h1 = 84
    w2 = t2.width + 70; h2 = 44
    im = Image.new("RGBA", (max(w1, w2) + 40, h1 + h2 + 6), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    sk = 22
    d.polygon([(sk, 0), (w1 + sk, 0), (w1, h1), (0, h1)], fill=LIME)
    for i in range(2):  # the "//" marks
        x = 24 + i * 26
        d.polygon([(x + sk, 10), (x + sk + 12, 10), (x + 12, h1 - 10), (x, h1 - 10)], fill=BG)
    im.alpha_composite(t1, (96, (h1 - t1.height) // 2))
    y2 = h1 + 6
    d.polygon([(sk + 18, y2), (w2 + sk + 18, y2), (w2 + 18, y2 + h2), (18, y2 + h2)], fill=PANEL)
    d.line([(18, y2 + h2), (w2 + 18, y2 + h2)], fill=LIME, width=3)
    im.alpha_composite(t2, (52, y2 + (h2 - t2.height) // 2))
    return pil_rgba(im)

NAMETAG = {k: make_nametag(*v) for k, v in NAMES.items()}
NAMETAG_POS = {"C": (110, 200), "H": (1120, 245)}

def make_chip(txt):
    t = text_img(txt, F_MONO, 38, INK, pad=0)
    w, h = t.width + 92, t.height + 40
    im = Image.new("RGBA", (w + 8, h + 8), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([6, 6, w + 6, h + 6], 12, fill=(0, 0, 0, 140))
    d.rounded_rectangle([0, 0, w, h], 12, fill=PANEL + (240,), outline=LIME, width=3)
    d.polygon([(24, h / 2 - 11), (24, h / 2 + 11), (42, h / 2)], fill=LIME)
    im.alpha_composite(t, (60, (h - t.height) // 2))
    return pil_rgba(im)

def make_badge(txt):
    t = text_img(txt, F_DISP, 84, INK, pad=0)
    w, h = t.width + 120, t.height + 50
    im = Image.new("RGBA", (w + 40, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(30, 0), (w + 40, 0), (w + 10, h), (0, h)], fill=RED)
    im.alpha_composite(t, (80, (h - t.height) // 2))
    return pil_rgba(im)

def make_qlabel(qi, q):
    t = text_img(f"Q{qi + 1}  ·  {q}", F_MONO, 30, INK, pad=0)
    w, h = t.width + 60, t.height + 28
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], h // 2, fill=PANEL + (230,), outline=LIME, width=2)
    im.alpha_composite(t, (30, (h - t.height) // 2))
    return pil_rgba(im)

def make_qcard(qi, q):
    t0 = text_img(f"QUESTION 0{qi + 1}", F_MONO, 36, LIME, pad=0)
    f = F_DISP; size = 128
    while font(f, size).getlength(q) > W - 240: size -= 4
    t1 = text_img(q, f, size, INK, stroke=4, stroke_fill=BG, pad=0)
    im = Image.new("RGBA", (max(t0.width, t1.width) + 40, t0.height + t1.height + 40), (0, 0, 0, 0))
    im.alpha_composite(t0, ((im.width - t0.width) // 2, 0))
    im.alpha_composite(t1, ((im.width - t1.width) // 2, t0.height + 30))
    return pil_rgba(im)

QLABEL = [make_qlabel(i, q) for i, (q, _) in enumerate(QUESTIONS)]
QCARD = [make_qcard(i, q) for i, (q, _) in enumerate(QUESTIONS)]
CHIPIMG = {txt: make_chip(txt) for v in CHIPS.values() for _, txt, _ in v}
BADGEIMG = {v[1]: make_badge(v[1]) for v in BADGES.values()}

TITLE_SMALL = pil_rgba(text_img("MEET THE TEAM BEHIND", F_MONO, 40, LIME))
TITLE_BIG = pil_rgba(text_img("TESSERA", F_DISP, 150, INK, stroke=3, stroke_fill=BG))
END_SUB = pil_rgba(text_img("Tokenized private equity on Solana", F_BOLD, 46, INK))
END_HANDLE = pil_rgba(text_img(HANDLE, F_MONO, 40, LIME))
END_CREDIT = pil_rgba(text_img(CREDIT, F_BOLD, 26, (160, 170, 155)))

OUTRO_CHIPS = {"C": [(1.43, "FOUNDER & CEO"), (2.04, "17 YRS · GOLDMAN SACHS · JPMORGAN"), (2.63, "PhD · COMPUTATIONAL FINANCE")],
               "H": [(4.42, "COMMUNITY LEAD"), (5.03, "HARVARD · PHYSICS"), (5.63, "~10 YRS · GOLDMAN SACHS")]}
for _v in OUTRO_CHIPS.values():
    for _t, _txt in _v: CHIPIMG.setdefault(_txt, make_chip(_txt))
def make_follow(txt):
    t = text_img(txt, F_MONO, 44, BG, pad=0)
    w, h = t.width + 80, t.height + 36
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], h // 2, fill=LIME)
    im.alpha_composite(t, (40, (h - t.height) // 2))
    return pil_rgba(im)
FOLLOW = make_follow("FOLLOW " + HANDLE)
OUTRO_TITLE_SMALL = pil_rgba(text_img("THE TEAM BEHIND", F_MONO, 40, LIME))

# ---------- slot machine ----------
SYMS = ["7", "$", "%", "#", "7", "@", "&", "+"]
CELL = 120
def make_strip():
    n = len(SYMS) * 4
    im = Image.new("RGBA", (110, CELL * n), (250, 250, 245, 255))
    d = ImageDraw.Draw(im); f = font(F_DISP, 96)
    for i in range(n):
        s = SYMS[i % len(SYMS)]
        col = RED if s == "7" else BG
        bb = f.getbbox(s); d.text(((110 - (bb[2] - bb[0])) / 2 - bb[0], i * CELL + (CELL - (bb[3] - bb[1])) / 2 - bb[1]), s, font=f, fill=col)
    return np.array(im)
STRIP = make_strip()
STRIP_N = STRIP.shape[0] // CELL

def render_slot(local_t, src_t):
    """returns RGBA numpy of the slot machine at given source time."""
    W2, H2 = 470, 200
    im = np.zeros((H2, W2, 4), np.uint8)
    pim = Image.new("RGBA", (W2, H2), (0, 0, 0, 0)); d = ImageDraw.Draw(pim)
    d.rounded_rectangle([0, 0, W2 - 1, H2 - 1], 22, fill=PANEL + (245,), outline=LIME, width=4)
    im = np.array(pim)
    for r in range(3):
        land = SLOT["land"][r]
        target = (len(SYMS) * 3) * CELL  # a "7" index (multiple of len(SYMS))
        spin_speed = 2400.0
        if src_t < land:
            off = (target - (land - src_t) * spin_speed) % (STRIP.shape[0] - CELL)
        else:
            k = clamp01((src_t - land) / 0.15); off = target - 18 * math.sin(k * math.pi) * (1 - k)
        off = int(off) % (STRIP.shape[0] - CELL)
        win = STRIP[off:off + CELL]
        x = 35 + r * 140; y = 40
        im[y:y + CELL, x:x + 110] = win
    if src_t >= SLOT["land"][2]:
        k = clamp01((src_t - SLOT["land"][2]) / 0.4)
        glow = int(255 * (1 - k))
        im[:6, :, :3] = np.maximum(im[:6, :, :3], np.array(LIME, np.uint8))
    return im

# ---------- captions ----------
def caption_chunks(src, a, b):
    ws = [(s, e, t.strip()) for s, e, t in WORDS[src] if s >= a - 0.05 and s < b - 0.05]
    out = []
    for s, e, t in ws:
        if t in WORD_FIX:
            t = WORD_FIX[t]
            if t is None: continue
        if t == "that" and out and out[-1][2] == "approached" : pass
        if t.startswith("-") and out:
            ps, pe, pt = out[-1]; out[-1] = (ps, e, pt + t); continue
        out.append((s, e, t))
    # "when went to Sarah" -> "when Tessera" (went dropped, Sarah fixed above)
    out = [w for i, w in enumerate(out) if not (w[2] == "to" and i + 1 < len(out) and out[i + 1][2] == "Tessera")]
    # specific fix: "approached me that private" -> "with"
    for i in range(1, len(out)):
        if out[i][2] == "that" and out[i - 1][2] == "me" and i + 1 < len(out) and out[i + 1][2] == "private":
            out[i] = (out[i][0], out[i][1], "with")
    chunks, cur = [], []
    for w in out:
        cur.append(w)
        txt = " ".join(x[2] for x in cur)
        if len(cur) >= 5 or len(txt) > 26 or w[2][-1] in ".,?!":
            chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    return chunks

_cap_cache = {}
def render_caption(chunk, active_idx):
    key = (tuple(w[2] for w in chunk), active_idx)
    if key in _cap_cache: return _cap_cache[key]
    f = font(F_BLACK, 66)
    words = [w[2].upper().rstrip(",.") if w[2] not in ("RWAs", "RWAs.", "RWAs,", "PhD") else w[2].rstrip(",.") for w in chunk]
    space = f.getlength(" ")
    widths = [f.getlength(t) for t in words]
    tw = sum(widths) + space * (len(words) - 1)
    im = Image.new("RGBA", (int(tw) + 40, 110), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    x = 20
    for i, t in enumerate(words):
        col = LIME if i == active_idx else INK
        d.text((x, 15), t, font=f, fill=col, stroke_width=7, stroke_fill=BG)
        x += widths[i] + space
    r = pil_rgba(im); _cap_cache[key] = r
    return r

# ---------- cutout frames ----------
BASE = {"C": dict(scale=0.95, cx_src=400, cx=500), "H": dict(scale=1.45, cx_src=430, cx=1420)}
_frame_cache = {}
def load_person(sid, idx):
    d = f"seg/{sid}"
    n = nframes(sid)
    if idx < 0 and os.path.isdir(f"seg/{sid}_pre"):
        d = f"seg/{sid}_pre"; idx = max(1, 11 + idx) - 1   # pre frame 10 = one frame before the segment
        sid = sid + "_pre"
    else:
        idx = max(0, min(idx, n - 1))
    k = (sid, idx)
    if k in _frame_cache: return _frame_cache[k]
    rgb = cv2.cvtColor(cv2.imread(f"{d}/f_{idx + 1:05d}.jpg"), cv2.COLOR_BGR2RGB)
    m = cv2.imread(f"{d}/m_{idx + 1:05d}.png", cv2.IMREAD_GRAYSCALE)
    if len(_frame_cache) > 8: _frame_cache.clear()
    _frame_cache[k] = (rgb, m)
    return rgb, m

_nframes = {}
def nframes(sid):
    if sid not in _nframes:
        _nframes[sid] = len([f for f in os.listdir(f"seg/{sid}") if f.startswith("m_")])
    return _nframes[sid]

def listen_idx(sid, gframe):
    n = nframes(sid); p = gframe % (2 * n - 2)
    return p if p < n else 2 * n - 2 - p

KERN = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))
KERN_BIG = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (37, 37))
def draw_person(canvas, who, sid, idx, factor, bright, pop=1.0, zoom=1.0, cx=None, base=None, lift=None, dx=0, kern=None):
    rgb, m = load_person(sid, idx)
    b = BASE[who]
    s = (base or b["scale"]) * factor * pop * zoom
    if s <= 0.02: return
    h, w = m.shape
    nw, nh = int(w * s), int(h * s)
    rgb = cv2.resize(rgb, (nw, nh), interpolation=cv2.INTER_LINEAR).astype(np.float32)
    m = cv2.resize(m, (nw, nh), interpolation=cv2.INTER_LINEAR)
    m = cv2.GaussianBlur(m, (3, 3), 0)
    stroke = cv2.dilate((m > 110).astype(np.uint8) * 255, kern if kern is not None else KERN)
    stroke = cv2.GaussianBlur(stroke, (5, 5), 0)
    if who == "H":
        blur = cv2.GaussianBlur(rgb, (0, 0), 2.2)
        rgb = np.clip(rgb * 1.6 - blur * 0.6, 0, 255)
    if bright < 0.999:
        g = rgb.mean(axis=2, keepdims=True)
        desat = (1 - bright) * 0.7
        rgb = (rgb * (1 - desat) + g * desat) * bright
    x = int((cx if cx is not None else b["cx"]) + dx - b["cx_src"] * s); y = int(H + 6 - nh - (LIFT if lift is None else lift))
    sa = (stroke.astype(np.float32) / 255.0)[..., None] * (0.35 + 0.65 * bright)
    ma = (m.astype(np.float32) / 255.0)[..., None]
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + nw, W), min(y + nh, H)
    if x1 <= x0 or y1 <= y0: return
    sl = (slice(y0 - y, y1 - y), slice(x0 - x, x1 - x))
    reg = canvas[y0:y1, x0:x1]
    reg[:] = reg * (1 - sa[sl]) + 255.0 * sa[sl]
    reg[:] = reg * (1 - ma[sl]) + rgb[sl] * ma[sl]

# ---------- per-frame state ----------
state = {"C": [0.92, 1.0], "H": [0.92, 1.0]}

def find_item(t):
    for i, it in enumerate(TL):
        if it[0] <= t < it[1]: return i, it
    return len(TL) - 1, TL[-1]

# intro plan
INTRO = {"C": dict(plain=(0.0, 2.04), freeze=2.04, end=5.03, sid="CL", tag=2.63, beats=[2.04, 2.63, 3.23, 3.83, 4.42]),
         "H": dict(plain=(5.03, 6.23), freeze=6.23, end=9.24, sid="HL", tag=6.82, beats=[6.23, 6.82, 7.43, 8.03, 8.63])}
BOTH_T = 9.24
REVEAL = {"C": dict(base=1.12, cx=960), "H": dict(base=2.25, cx=960)}

def plain_view(who, idx, zoom):
    rgb, _ = load_person(INTRO[who]["sid"], idx)
    if who == "C": x0, y0, w, h = 0, 190, 930, 523
    else: x0, y0, w, h = 55, 0, 791, 445
    cw, ch = w / zoom, h / zoom
    cx, cy = x0 + w / 2, y0 + h / 2
    crop = rgb[int(cy - ch / 2):int(cy + ch / 2), int(cx - cw / 2):int(cx + cw / 2)]
    out = cv2.resize(crop, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    blur = cv2.GaussianBlur(out, (0, 0), 3)
    return np.clip(out * 1.5 - blur * 0.5, 0, 255)

_rev_bg = {}
def reveal_bg(who, k):
    key = (who, k % 4)
    if key in _rev_bg: return _rev_bg[key]
    fr = plain_view(who, int(INTRO[who]["freeze"] * 0 + (61 if who == "C" else 36)), 1.06)
    g = cv2.GaussianBlur(fr.mean(axis=2), (0, 0), 22)[..., None].repeat(3, axis=2)
    m = k % 4
    if m == 0:
        out = g * 0.45 + DOTS[:H, :W] * 255 * 2
    elif m == 1:
        out = FLASHES[0].copy()
    elif m == 2:
        out = g * 0.35 + np.array((30, 80, 200), np.float32) * 0.45
        out[(np.arange(H) % 9 < 3)] *= 0.7
    else:
        out = FLASHES[1].copy()
    _rev_bg[key] = out
    return out

def bump(t, beats, amt=0.035):
    v = 0.0
    for bt in beats:
        if t >= bt: v = max(v, amt * math.exp(-(t - bt) * 7))
    return v

def render_intro(t, fi):
    for who in "CH":
        it = INTRO[who]
        if it["plain"][0] <= t < it["plain"][1]:
            lt = t - it["plain"][0]
            canvas = plain_view(who, int(lt * FPS), 1.0 + 0.05 * lt / (it["plain"][1] - it["plain"][0]))
            if who == "H" and lt < 0.1: canvas = canvas * 0.4 + np.array(LIME, np.float32) * 0.6
            return canvas
        if it["freeze"] <= t < it["end"]:
            k = max(i for i, bt in enumerate(it["beats"]) if bt <= t)
            canvas = reveal_bg(who, k).copy()
            x0, y0, w, h = (0, 190, 930, 523) if who == "C" else (55, 0, 791, 445)
            cw, ch = w / 1.06, h / 1.06; ccx, ccy = x0 + w / 2, y0 + h / 2
            sp = W / cw
            pop = 1 + 0.06 * (1 - ease_out((t - it["freeze"]) / 0.25)) + bump(t, it["beats"], 0.03)
            sp2 = sp * (0.6 if who == "C" else 0.62) * pop
            cxs = W / 2; lift = 0 if who == "C" else 150
            draw_person(canvas, who, it["sid"], 61 if who == "C" else 36, 1.0, 1.0,
                        cx=cxs, base=sp2, lift=lift, kern=KERN_BIG)
            canvas = canvas * (1 - BOTTOM_A * (0.7 if who == 'C' else 1.0)) + np.array(BG, np.float32) * BOTTOM_A * (0.7 if who == 'C' else 1.0)
            draw_nametag(canvas, who, t - it["tag"], 99, pos=(330, 800), s=1.25)
            return canvas
    # both side by side
    lt = t - BOTH_T
    canvas = BGIMG.copy()
    for i, bt in enumerate([9.24, 10.43, 11.62]):
        if bt <= t < bt + 0.14: canvas = FLASHES[(i + 2) % 3].copy()
    canvas += GLOW["C"] + GLOW["H"]
    for who in "CH":
        lsid = "CL" if who == "C" else "HL"
        sl = ease_out_back(lt / 0.4)
        dx = (-900 if who == "C" else 900) * (1 - sl)
        draw_person(canvas, who, lsid, listen_idx(lsid, fi), 0.92, 1.0, zoom=1 + bump(t, [9.24, 9.83, 10.43, 11.03, 11.62], 0.02), dx=dx)
        state[who][:] = [0.92, 1.0]
    canvas = canvas * (1 - BOTTOM_A) + np.array(BG, np.float32) * BOTTOM_A
    s = 1.0 + 0.4 * (1 - ease_out(lt / 0.18))
    paste_center(canvas, TITLE_SMALL, W / 2, 70, alpha=clamp01(lt / 0.15))
    paste_center(canvas, TITLE_BIG, W / 2, 178, s=s, alpha=clamp01(lt / 0.1))
    draw_nametag(canvas, "C", t - 9.83, 99); draw_nametag(canvas, "H", t - 10.13, 99)
    return canvas

OUTRO = {"C": dict(start=0.83, end=3.83, beats=[0.83, 1.43, 2.04, 2.63, 3.23]),
         "H": dict(start=3.83, end=6.82, beats=[3.83, 4.42, 5.03, 5.63, 6.23])}
OUTRO_BOTH = 6.82

def reveal_person(canvas, who, t, t_in, beats, cx):
    x0, y0, w, h = (0, 190, 930, 523) if who == "C" else (55, 0, 791, 445)
    sp = W / (w / 1.06)
    pop = 1 + 0.06 * (1 - ease_out((t - t_in) / 0.25)) + bump(t, beats, 0.03)
    sp2 = sp * (0.6 if who == "C" else 0.62) * pop
    draw_person(canvas, who, INTRO[who]["sid"], 61 if who == "C" else 36, 1.0, 1.0,
                cx=cx, base=sp2, lift=0 if who == "C" else 150, kern=KERN_BIG)

def render_outro(lt, fi):
    for who in "CH":
        o = OUTRO[who]
        if o["start"] <= lt < o["end"]:
            k = max(i for i, bt in enumerate(o["beats"]) if bt <= lt)
            canvas = reveal_bg(who, k + 1).copy()
            reveal_person(canvas, who, lt, o["start"], o["beats"], 620)
            fa = 0.7 if who == "C" else 1.0
            canvas = canvas * (1 - BOTTOM_A * fa) + np.array(BG, np.float32) * BOTTOM_A * fa
            draw_nametag(canvas, who, lt - o["start"] - 0.1, 99, pos=(110, 830), s=1.15)
            for i, (ct, txt) in enumerate(OUTRO_CHIPS[who]):
                kk = lt - ct
                if kk >= 0:
                    paste_center(canvas, CHIPIMG[txt], 1400, 360 + i * 120, s=max(ease_out_back(kk / 0.28), 0.01))
            return canvas
    canvas = BGIMG.copy()
    if lt < OUTRO["C"]["start"]:          # opening beat of the outro: both, then cut to Chan
        canvas += GLOW["C"] + GLOW["H"]
        for who in "CH":
            lsid = "CL" if who == "C" else "HL"
            draw_person(canvas, who, lsid, listen_idx(lsid, fi), 0.92, 1.0)
        canvas = canvas * (1 - BOTTOM_A) + np.array(BG, np.float32) * BOTTOM_A
        if lt < 0.12: canvas = canvas * 0.4 + np.array(LIME, np.float32) * 0.6
        return canvas
    bl = lt - OUTRO_BOTH
    for i, bt in enumerate([6.82, 8.03]):
        if bt <= lt < bt + 0.14: canvas = FLASHES[(i + 1) % 3].copy()
    canvas += GLOW["C"] + GLOW["H"]
    for who in "CH":
        lsid = "CL" if who == "C" else "HL"
        sl = ease_out_back(bl / 0.4)
        dx = (-900 if who == "C" else 900) * (1 - sl)
        draw_person(canvas, who, lsid, listen_idx(lsid, fi), 0.92, 1.0, zoom=1 + bump(lt, [6.82, 7.43, 8.03, 8.63, 9.24, 9.83], 0.02), dx=dx)
    canvas = canvas * (1 - BOTTOM_A) + np.array(BG, np.float32) * BOTTOM_A
    s_ = 1.0 + 0.4 * (1 - ease_out(bl / 0.18))
    paste_center(canvas, OUTRO_TITLE_SMALL, W / 2, 62, alpha=clamp01(bl / 0.15))
    paste_center(canvas, TITLE_BIG, W / 2, 168, s=s_, alpha=clamp01(bl / 0.1))
    k2 = lt - 7.43
    if k2 >= 0: paste_center(canvas, END_SUB, W / 2, 285, alpha=ease_out(k2 / 0.3))
    k3 = lt - 8.03
    if k3 >= 0: paste_center(canvas, FOLLOW, W / 2, 370, s=max(ease_out_back(k3 / 0.3), 0.01))
    paste_center(canvas, END_CREDIT, W / 2, H - 34, alpha=clamp01(bl / 0.4))
    canvas *= 1 - clamp01((lt - END_LEN + 0.8) / 0.8)
    return canvas

def render_frame(fi):
    t = fi / FPS
    ii, (st, en, kind, data) = find_item(t)
    lt = t - st
    if kind == "open":
        return np.clip(render_intro(t, fi), 0, 255).astype(np.uint8)
    if kind == "end":
        return np.clip(render_outro(lt, fi), 0, 255).astype(np.uint8)
    canvas = BGIMG.copy()
    ox = int(t * 10) % 32; oy = int(t * 6) % 32
    canvas += DOTS[oy:oy + H, ox:ox + W] * np.array(LIME, np.float32)

    speaker = None; sid_talk = None; src_t = None
    if kind == "talk":
        qi, sid_talk = data; speaker = SEGS[sid_talk][1]; src_t = SEGS[sid_talk][2] + lt
    flash = None
    if kind == "card" and lt < 0.12: flash = 0
    if kind == "end" and lt < 0.15: flash = 2
    if flash is not None: canvas = FLASHES[flash].copy()

    for who in "CH":
        tgt_f, tgt_b = (0.92, 1.0) if speaker is None else ((1.0, 1.0) if who == speaker else (0.84, 0.55))
        sf = state[who]
        sf[0] += (tgt_f - sf[0]) * 0.3; sf[1] += (tgt_b - sf[1]) * 0.3
        if flash is None:
            canvas += GLOW[who] * ((sf[1] - 0.55) / 0.45)

    for who in "CH":
        lsid = "CL" if who == "C" else "HL"
        zoom = 1.0
        if speaker == who:
            sid, idx = sid_talk, int(lt * FPS) + SYNC.get(who, 0)
            seglen = SEGS[sid_talk][3] - SEGS[sid_talk][2]
            zoom = 1 + 0.035 * lt / seglen + bump(src_t, [c[0] for c in CHIPS.get(sid_talk, [])], 0.045)
        else:
            sid, idx = lsid, listen_idx(lsid, fi)
        draw_person(canvas, who, sid, idx, state[who][0], state[who][1], zoom=zoom)

    canvas = canvas * (1 - BOTTOM_A) + np.array(BG, np.float32) * BOTTOM_A
    # speaker-change flash
    if kind == "talk" and lt < 2.5 / FPS and ii > 0 and TL[ii - 1][2] == "talk":
        canvas = canvas * 0.45 + np.array(LIME, np.float32) * 0.55

    if kind == "card":
        qi = data
        s = 1.0 + 0.35 * (1 - ease_out(lt / 0.16))
        a = clamp01(lt / 0.08) * (1 - clamp01((lt - CARD_LEN + 0.15) / 0.15))
        canvas *= (1 - 0.55 * a)
        paste_center(canvas, QCARD[qi], W / 2, 330, s=s, alpha=a)
    if kind == "talk":
        qi, sid = data
        paste_center(canvas, QLABEL[qi], W / 2, 62)
        if qi == 0:
            draw_nametag(canvas, speaker, lt - 0.1, 3.4)
        for ct, txt, dur in CHIPS.get(sid, []):
            k = src_t - ct
            if 0 <= k < dur:
                s = ease_out_back(k / 0.28)
                a = 1 - clamp01((k - dur + 0.2) / 0.2)
                cx = BASE[speaker]["cx"] + (60 if speaker == "C" else -40)
                paste_center(canvas, CHIPIMG[txt], cx, 250, s=max(s, 0.01), alpha=a)
        if sid in BADGES:
            bt, txt, dur = BADGES[sid]; k = src_t - bt
            if 0 <= k < dur:
                s = 1 + 0.5 * (1 - ease_out(k / 0.15)); a = 1 - clamp01((k - dur + 0.2) / 0.2)
                paste_center(canvas, BADGEIMG[txt], W / 2, 270, s=s, alpha=a)
        if sid == SLOT["seg"] and SLOT["start"] <= src_t < SLOT["end"]:
            k = src_t - SLOT["start"]
            s = ease_out_back(k / 0.3); a = 1 - clamp01((src_t - SLOT["end"] + 0.25) / 0.25)
            paste_center(canvas, render_slot(k, src_t), 1420, 270, s=max(s, 0.01), alpha=a)
        a_, b_ = SEGS[sid][2], SEGS[sid][3]
        for ch in caption_chunks(SEGS[sid][1], a_, b_):
            c0 = ch[0][0] - 0.05; c1 = ch[-1][1] + 0.25
            if c0 <= src_t < c1:
                act = max([i for i, w in enumerate(ch) if w[0] <= src_t + 0.03] or [0])
                paste_center(canvas, render_caption(ch, act), W / 2, 985)
                break
    return np.clip(canvas, 0, 255).astype(np.uint8)

def draw_nametag(canvas, who, k, dur, pos=None, s=1.0):
    if k < 0 or k > dur: return
    tag = NAMETAG[who] if s == 1.0 else scaled(NAMETAG[who], s)
    x, y = pos or NAMETAG_POS[who]
    rev = ease_out(k / 0.35) * (1 - ease_out((k - dur + 0.3) / 0.3) if k > dur - 0.3 else 1)
    w = int(tag.shape[1] * rev)
    if w <= 1: return
    paste(canvas, tag[:, :w], x, y)

# ---------- audio ----------
def build_audio(path):
    sr = 48000
    def load(src, name):
        f = f"aud_{name}.raw"
        if not os.path.exists(f):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "2", "-ar", str(sr), "-f", "s16le", f], check=True)
        return np.fromfile(f, np.int16).astype(np.float32).reshape(-1, 2) / 32768
    srcs = {"H": load("H.mp4", "H"), "C": load("C.mp4", "C")}
    music = load(MUSIC_PATH, "M")
    out = np.zeros((int(TOTAL * sr) + sr, 2), np.float32)
    # loudness match speakers
    def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
    gains = {}
    for who in "CH":
        parts = [srcs[who][int(s[2] * sr):int(s[3] * sr)] for s in SEGS.values() if s[1] == who and not s[0].endswith("L")]
        gains[who] = 0.1 / rms(np.concatenate(parts))
    fade = int(0.015 * sr)
    for st, en, kind, data in TL:
        o = int(st * sr)
        if kind == "talk":
            sid = data[1]; who = SEGS[sid][1]
            x = srcs[who][int(SEGS[sid][2] * sr):int(SEGS[sid][3] * sr)].copy() * gains[who]
            r = np.linspace(0, 1, fade)[:, None]; x[:fade] *= r; x[-fade:] *= r[::-1]
            out[o:o + len(x)] += x
    # music: intro (looped on the beat) through first card
    need = int((OPEN_LEN + CARD_LEN) * sr)
    seg = np.concatenate([music[:int(8.03 * sr)], music[int(0.83 * sr):]])[:need].copy()
    fl = int(0.9 * sr); seg[-fl:] *= np.linspace(1, 0, fl)[:, None]
    out[:len(seg)] += seg * 0.85
    sting = music[int(2.04 * sr):int(2.94 * sr)].copy(); fl = int(0.35 * sr); sting[-fl:] *= np.linspace(1, 0, fl)[:, None]
    for st, en, kind, data in TL:
        if kind == "card" and data > 0:
            o = int(st * sr); out[o:o + len(sting)] += sting * 0.6
    e0 = int((TOTAL - END_LEN) * sr)
    seg = np.concatenate([music[:int(8.03 * sr)], music[int(0.83 * sr):]])[:int(END_LEN * sr)].copy()
    fl = int(1.0 * sr); seg[-fl:] *= np.linspace(1, 0, fl)[:, None]
    out[e0:e0 + len(seg)] += seg * 0.85
    # ding at slot landing
    for st, en, kind, data in TL:
        if kind == "talk" and data[1] == SLOT["seg"]:
            for j, lnd in enumerate(SLOT["land"]):
                o = int((st + lnd - SEGS[data[1]][2]) * sr)
                n = int(0.06 * sr); tt = np.arange(n) / sr
                out[o:o + n] += (np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 60))[:, None] * 0.25
            o = int((st + SLOT["land"][2] - SEGS[data[1]][2]) * sr)
            n = int(1.2 * sr); tt = np.arange(n) / sr
            ding = (np.sin(2 * np.pi * 1318.5 * tt) + 0.5 * np.sin(2 * np.pi * 2637 * tt) + 0.3 * np.sin(2 * np.pi * 1975.5 * tt)) * np.exp(-tt * 4)
            out[o:o + n] += ding[:, None] * 0.18
    out = out[:int(TOTAL * sr)]
    (np.clip(out, -1, 1) * 32767).astype(np.int16).tofile("mix.raw")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "2", "-i", "mix.raw",
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(sr), path], check=True)

MUSIC_PATH = os.environ.get("MUSIC", "M.mov")

if __name__ == "__main__":
    args = sys.argv[1:]
    if "--preview" in args:
        ts = [float(x) for x in args[args.index("--preview") + 1].split(",")]
        os.makedirs("preview", exist_ok=True)
        last = -1
        for tq in ts:
            fi = int(tq * FPS)
            for f in range(max(last + 1, fi - 20), fi + 1): img = render_frame(f)
            last = fi
            Image.fromarray(img).save(f"preview/p_{tq:06.2f}.jpg", quality=85)
        print("total", round(TOTAL, 2)); sys.exit()
    out = args[args.index("--out") + 1] if "--out" in args else "out.mp4"
    build_audio("mix.wav")
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-i", "mix.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
                          "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    N = int(TOTAL * FPS)
    for fi in range(N):
        p.stdin.write(render_frame(fi).tobytes())
        if fi % 300 == 0: print("frame", fi, "/", N, flush=True)
    p.stdin.close(); p.wait(); print("done", out, round(TOTAL, 2))

def render_range(t0, out):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for fi in range(int(round(t0 * FPS)), int(TOTAL * FPS)):
        p.stdin.write(render_frame(fi).tobytes())
    p.stdin.close(); p.wait()
