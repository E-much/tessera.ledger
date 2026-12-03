"""Synthesizes the launch film soundtrack (71 s, 44.1 kHz stereo WAV) with numpy only.

Usage: python3 launch/soundtrack.py out.wav
Cue times match the scene boundaries in launch/index.html.
"""
import sys, wave
import numpy as np

SR = 44100
DUR = 71.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)
CUTS = [4.0, 5.5, 8.3, 12.0, 16.0, 19.4, 20.5, 25.0, 28.6, 33.0, 35.0, 38.0, 42.4, 43.8, 45.0, 48.0, 50.0, 54.0, 56.0, 58.0, 62.0, 65.0, 66.0, 68.0]
BPM = 118
BEAT = 60 / BPM


def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if hi: m *= 1 / np.sqrt(1 + (f / hi) ** 4)
    if lo: m *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** 4)
    return np.fft.irfft(X * m, len(x))


def env(start, attack, release, length=None):
    e = np.zeros(N)
    a = int(start * SR)
    at, rl = int(attack * SR), int(release * SR)
    seg = np.concatenate([np.linspace(0, 1, max(at, 1)), np.exp(-np.linspace(0, 6, rl))])
    if a < N:
        e[a:a + len(seg)] = seg[: N - a]
    return e


def place(sig, start, out, gain=1.0):
    a = int(start * SR)
    if a >= N: return
    n = min(len(sig), N - a)
    out[a:a + n] += sig[:n] * gain


mtof = lambda m: 440 * 2 ** ((m - 69) / 12)

# --- pads: 4-chord loop, 2 bars each ---
chords = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 59, 62, 64], [55, 59, 62, 66, 69]]
bar = BEAT * 4
pad = np.zeros(N)
k = 0
start = 0.0
while start < DUR:
    ch = chords[k % 4]
    length = bar * 2
    seg_n = int((length + 1.5) * SR)
    tt = np.arange(seg_n) / SR
    s = np.zeros(seg_n)
    for m in ch:
        for det in (-0.12, 0.12):
            f = mtof(m + det)
            s += 2 * (tt * f % 1) - 1  # saw
    s /= len(ch) * 2
    e = np.minimum(1, tt / 0.6) * np.minimum(1, np.maximum(0, (length + 1.5 - tt) / 1.5))
    place(s * e, start, pad)
    start += length
    k += 1
pad = fft_filter(pad, lo=120, hi=1400)
pad_level = 0.17 + 0.07 * np.clip((t - 62.0) / 1.0, 0, 1) - 0.17 * np.clip((t - 69.0) / 2.0, 0, 1)
pad *= np.clip(pad_level, 0, 1) * np.minimum(1, t / 2.0)

# --- drums: groove from first cut to outro ---
drums = np.zeros(N)
kick_n = int(0.45 * SR)
kt = np.arange(kick_n) / SR
kick = np.sin(2 * np.pi * (45 * kt + (110 / 18) * (1 - np.exp(-18 * kt)))) * np.exp(-kt * 9)
hat_n = int(0.06 * SR)
hat_src = fft_filter(rng.standard_normal(int(SR * 0.5)), lo=7000)[:hat_n]
hat = hat_src * np.exp(-np.arange(hat_n) / SR * 70)
clap_n = int(0.25 * SR)
clap = fft_filter(rng.standard_normal(clap_n), lo=900, hi=5000) * np.exp(-np.arange(clap_n) / SR * 22)

b = CUTS[0]
i = 0
while b < CUTS[-1]:
    full = b > 5.4
    place(kick, b, drums, 0.38 if full else 0.24)
    if full:
        place(hat, b + BEAT / 2, drums, 0.18)
        if i % 2 == 1: place(clap, b, drums, 0.16)
        if 38.0 < b < 45.0 or 62.0 < b < 66.0: place(hat, b + BEAT / 4, drums, 0.08); place(hat, b + 3 * BEAT / 4, drums, 0.08)
    b += BEAT
    i += 1

# --- bass: root notes on 8ths ---
bass = np.zeros(N)
roots = [45, 41, 36, 43]
b = CUTS[1]
while b < CUTS[-1]:
    bar_idx = int(b / (bar * 2)) % 4
    f = mtof(roots[bar_idx])
    ln = int(BEAT / 2 * SR)
    tt = np.arange(ln) / SR
    note = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)
    note *= np.minimum(1, tt / 0.005) * np.exp(-tt * 5)
    place(note, b, bass, 0.22)
    b += BEAT / 2

# --- transitions: whoosh into each cut + soft impact ---
fx = np.zeros(N)
noise = rng.standard_normal(int(SR * 1.2))
for c in CUTS:
    w_len = 0.7
    n = int(w_len * SR)
    tt = np.linspace(0, 1, n)
    lowband = fft_filter(noise[:n], hi=900)
    hiband = fft_filter(noise[:n], lo=2500)
    sweep = (1 - tt) * lowband + tt * hiband
    sweep *= tt ** 2 * 0.9
    place(sweep, c - w_len, fx, 0.11)
    imp_n = int(0.6 * SR)
    it = np.arange(imp_n) / SR
    imp = np.sin(2 * np.pi * 60 * it) * np.exp(-it * 7)
    place(imp, c, fx, 0.22)

# --- UI ticks: buy click, confirm click, success; logo pop ---
def tick(freq=2200, dur=0.05, g=0.12):
    n = int(dur * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 90) * g

for tm, fq in [(31.0, 2400), (33.75, 2200), (34.45, 2000), (43.2, 2000), (55.0, 2200), (60.3, 2200), (27.75, 1800), (11.0, 2600)]:
    place(tick(fq), tm, fx)
# fill chime
for j, m in enumerate([76, 79, 83]):
    n = int(0.9 * SR); tt = np.arange(n) / SR
    place(np.sin(2 * np.pi * mtof(m) * tt) * np.exp(-tt * 4) * 0.06, 43.85 + j * 0.06, fx)
# logo pop
for a, b, step in [(8.6, 10.7, 0.045), (16.6, 18.9, 0.06), (65.05, 65.6, 0.07)]:
    k = 0
    while a + k * step < b:
        place(tick(3200 + (k * 397) % 900, 0.02, 0.03), a + k * step, fx); k += 1
for k in range(3):
    place(tick(1900 + k * 300, 0.03, 0.05), 1.8 + k * 0.08, fx)
# outro shimmer + logo hit
for j, m in enumerate([69, 76, 81, 84, 88]):
    n = int(3.2 * SR); tt = np.arange(n) / SR
    place(np.sin(2 * np.pi * mtof(m) * tt) * np.exp(-tt * 1.4) * 0.1, 68.1 + j * 0.05, fx)

mix = pad + drums + bass + fx
mix *= np.clip((DUR - t) / 1.2, 0, 1)
mix = np.tanh(mix * 1.3) / np.tanh(1.3)
mix /= np.max(np.abs(mix)) / 0.89

# slight stereo width: delay pads on right channel
d = int(0.012 * SR)
padR = np.concatenate([np.zeros(d), pad[:-d]])
L = mix
R = mix + (padR - pad) * 0.5
st = np.stack([L, R], 1)
st /= np.max(np.abs(st)) / 0.89
out = (st * 32767).astype(np.int16)
with wave.open(sys.argv[1] if len(sys.argv) > 1 else "soundtrack.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print("ok")
