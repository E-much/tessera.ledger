"""Full soundtrack: 3D-phone intro sound design + the owner's cleaned-up voice + song bed + accents -> build/ans/mix.m4a"""
import json, os, subprocess, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000
e = json.load(open(f"{R}/build/ans/edl.json"))
TI = int(subprocess.check_output(["ffprobe","-v","error","-count_frames","-show_entries","stream=nb_read_frames","-of","csv=p=0",f"{R}/build/ans/intro30.mp4"]).decode().strip()) / 30   # intro length
T = TI + e["duration"]; N = int(T * SR); t = np.arange(N) / SR
M = f"{R}/build/music/"
def load(f, ss=0, af=None):
    cmd = ["ffmpeg", "-v", "error", "-ss", str(ss), "-i", f] + (["-af", af] if af else []) + ["-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.check_output(cmd), np.float32).astype(np.float64)
def nm(a): return a / (np.abs(a).max() + 1e-9)
def put(buf, a, at, g):
    i = int(at * SR)
    if i < 0: a = a[-i:]; i = 0
    m = min(len(a), N - i)
    if m > 0: buf[i:i + m] += a[:m] * g

# ---------- intro sound design (matches demo/phone3d.html timings) ----------
T_TAP, T_EXPL, T_TYPE, TYPE_D, T_ENTER, T_PAUSE, TF, T_DIVE = 2.2, 3.0, 3.85, 2.8, 6.85, 8.5, 8.7, 10.35
fx = np.zeros(N)
pad = nm(load(M + "pad.mp3")); pad = np.tile(pad, 2)[:int(T_PAUSE * SR)]; tt = np.arange(len(pad)) / SR
put(fx, pad * np.clip(tt / 1.2, 0, 1) * np.clip((T_PAUSE - tt) / .3, 0, 1), 0, .35)
ten = nm(load(M + "epic_intro.mp3")); seg = ten[:int((T_PAUSE - T_TYPE) * SR)]; ts = np.arange(len(seg)) / SR
put(fx, seg * np.linspace(.15, 1, len(seg)) * np.clip((T_PAUSE - T_TYPE - ts) / .15, 0, 1), T_TYPE, .45)
L = int(.06 * SR); tt = np.arange(L) / SR; put(fx, np.sin(2 * np.pi * (900 + 1400 * np.exp(-tt * 60)) * tt) * np.exp(-tt * 45), T_TAP, .35)
put(fx, nm(load(M + "whoosh.mp3")), T_EXPL, .08)
rs = np.random.default_rng(2); K = int(.03 * SR); ek = np.exp(-np.arange(K) / SR * 210)
for k in np.arange(T_TYPE, T_TYPE + TYPE_D, .031):
    if rs.random() < .18: continue
    put(fx, rs.standard_normal(K) * ek * .55 + np.sin(2 * np.pi * 170 * np.arange(K) / SR) * ek, k + rs.random() * .01, .26)
ris = nm(load(M + "riser.mp3")); put(fx, ris, T_PAUSE - len(ris) / SR, .5)
fx[int(T_PAUSE * SR):int(TF * SR)] = 0
put(fx, nm(load(M + "drop.mp3")), TF, .95); put(fx, nm(load(M + "impact.mp3")), TF, .6); put(fx, nm(load(M + "hit.mp3")), T_DIVE + .45, .3)

# ---------- the owner's voice, cleaned up ----------
VOICE = "highpass=f=85,afftdn=nf=-28:nr=14,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.2:g=3,deesser=i=0.4,acompressor=threshold=0.12:ratio=3.5:attack=8:release=160:makeup=2"
clean = {c: load(p, af=VOICE) for c, p in e["src"].items()}
dia = np.zeros(N); speech = np.zeros(N); f8 = int(.025 * SR); ramp = np.linspace(0, 1, f8)
# match loudness between recordings (camera takes vs voice-note lines): same speech RMS for every source
lv_src = {}
for it in e["items"]:
    seg = clean[it["src"]][max(0, int(it["in"] * SR)):int(it["out"] * SR)]
    lv_src.setdefault(it["src"], []).append(seg)
rms_src = {c: np.sqrt(np.mean(np.concatenate(v) ** 2)) + 1e-9 for c, v in lv_src.items()}
ref = np.median(list(rms_src.values())); gain_src = {c: ref / r for c, r in rms_src.items()}
print("source gains dB:", {c[4:]: round(20 * np.log10(g), 1) for c, g in gain_src.items()})
for it in e["items"]:
    i0 = int(it["in"] * SR); a = clean[it["src"]][max(0, i0):int(it["out"] * SR)].copy()
    if i0 < 0: a = np.concatenate([np.zeros(-i0), a])          # in-point just before 0 s: keep sync
    a = a * gain_src[it["src"]]
    a[:f8] *= ramp; a[-f8:] *= ramp[::-1]
    i = int((TI + it["start"]) * SR); m = min(len(a), N - i); dia[i:i + m] += a[:m]; speech[i:i + m] = 1
D = np.sqrt(np.mean(dia[speech > 0] ** 2)) + 1e-9; dia *= 0.12 / D; D = 0.12

# ---------- song bed: drops in at FOUND, ducks under the voice ----------
song = np.zeros(N); s_ = nm(load(f"{R}/assets/music/user_song_bed_6min.mp3")); song[:min(N, len(s_))] = s_[:N]
song /= np.sqrt(np.mean(song[int(TF * SR):int((TF + 20) * SR)] ** 2)) + 1e-9
lv = np.full(N, 0.6)                                  # cards / FAQ visuals / logo: open
lv[t < TF] = 0
CUTB = np.zeros(N)
for b in e["broll"]:
    a, bb = int((TI + b["t"]) * SR), int((TI + b["t"] + b["dur"]) * SR); CUTB[a:bb] = 1
k = int(.35 * SR); sm = np.convolve(speech, np.ones(k) / k, "same")
lv = lv * (1 - sm) + (0.24 + 0.04 * CUTB) * sm          # owner (1 Dec): beat louder under the voice, ~12 dB under it
for it in e["items"]:                                  # teaser lines: beat up front
    if it.get("kind") == "cold": lv[int((TI + it["start"]) * SR):int((TI + it["start"] + it["dur"] + .12) * SR)] = 0.5
lv[:int(TF * SR)] = 0; lv[int(TF * SR):int(TI * SR)] = 0.75
song *= D * lv * np.clip((T - t) / 4, 0, 1)

# ---------- accents ----------
ris2 = nm(load(M + "riser.mp3"))[:int(1.6 * SR)]; ris2 *= np.linspace(0, 1, len(ris2)) ** 2       # build into every question
for c in e["cards"]:
    if c["kind"] == "chapter": put(fx, ris2, TI + c["start"] - len(ris2) / SR, .22)
imp = nm(load(M + "impact.mp3")); wh = nm(load(M + "whoosh.mp3")); hit = nm(load(M + "hit.mp3"))
for s in e["sfx"]:
    at = TI + s["t"]
    if s["n"] == "impact": put(fx, imp, at, .45)
    elif s["n"] == "impact_soft": put(fx, imp, at, .28)
    elif s["n"] == "whoosh": put(fx, wh, at, .05)      # very quiet, per the owner
    elif s["n"] == "hit": put(fx, hit, at, .5)
    elif s["n"] == "cut": put(fx, imp, at + .12, .32); put(fx, wh, at, .04)
fx *= D / 0.12 * 1.0
mix = dia + song + fx * 0.9
mix /= np.abs(mix).max() / 0.95
open(f"{R}/build/ans/mix.f32", "wb").write(np.stack([mix, mix], 1).astype(np.float32).tobytes())
subprocess.check_call(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", f"{R}/build/ans/mix.f32",
    "-af", "loudnorm=I=-14:TP=-1.2:LRA=10", "-ar", "48000", "-c:a", "aac", "-b:a", "256k", f"{R}/build/ans/mix.m4a"])
sp = speech > .5
print(f"total {T:.1f}s | music under voice {20*np.log10(np.sqrt(np.mean(song[sp]**2))/D):.1f} dB rel voice")
