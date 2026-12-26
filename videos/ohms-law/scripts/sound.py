"""Soundtrack for the Ohm's law video, written from the picture's own cues (build/cues.json).
The beat leads; everything else is soft.
Every dot that passes the meter plays one soft note, so the rhythm IS the current. python3 scripts/sound.py"""
import json, subprocess, sys, wave
import numpy as np
SR, FPS, N = 48000, 30, 48000*30
C = json.load(open('build/cues.json')); T, P = C['T'], C['passes']
rng = np.random.default_rng(4)
bus = {k: np.zeros((N + SR*4, 2)) for k in ('notes', 'fx', 'beat', 'keys')}
hz = lambda m: 440*2**((m - 69)/12)
def put(b, x, frame, gain, pan=0.):
    i = int(frame/FPS*SR); x = x[:len(bus[b]) - i]; a = (pan + 1)*np.pi/4
    bus[b][i:i + len(x)] += np.outer(x*gain, [np.cos(a)*1.414, np.sin(a)*1.414])
def t(d): return np.arange(int(d*SR))/SR
def fadein(x, ms=2): n = int(ms*SR/1000); x[:n] *= np.linspace(0, 1, n); return x
def mallet(m, d=1.1):                      # soft wooden mallet, marimba-like
    x, f = t(d), hz(m); return fadein(np.sin(2*np.pi*f*x)*np.exp(-x*5) + .28*np.sin(2*np.pi*f*3.93*x)*np.exp(-x*20) + .1*np.sin(2*np.pi*f*9.2*x)*np.exp(-x*50))
def bell(m, d=2.6): x, f = t(d), hz(m); return fadein(sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*k) for r, a, k in ((1, 1, 1.8), (2, .35, 3), (3.01, .12, 5))), 4)
def tick(f=2400, d=.035): x = t(d); return fadein(np.sin(2*np.pi*f*x)*np.exp(-x*190) + .35*rng.normal(size=len(x))*np.exp(-x*700), .4)
def knock(f=190, d=.25): x = t(d); return fadein(np.sin(2*np.pi*(f*x + 6*(1 - np.exp(-x*40))/3))*np.exp(-x*24) + .15*rng.normal(size=len(x))*np.exp(-x*260))
def band(x, lo, hi): s = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR); s *= 1/(1 + (lo/np.maximum(f, 1))**4)/(1 + (f/hi)**4); return np.fft.irfft(s, len(x))
def air(d, lo=350, hi=2600): n = int(d*SR); u = np.linspace(0, 1, n); return band(rng.normal(size=n), lo, hi)*np.sin(np.pi*u**.8)**2

# 1. title and circuit: small touches on what moves
for i, m in enumerate((62, 66, 69, 71, 74, 76, 78, 81, 86)): put('fx', mallet(m, .7), T['title']['letters'] + i*2.2 + 3, .10, -.4 + i*.1)
put('fx', air(1.1), T['title']['underline'], .30); put('fx', air(1.5, 250, 1800), T['title']['exit'] + 2, .42)
b = T['build']
put('fx', knock(150), b['battery'] + 3, .30, -.3); put('fx', knock(205), b['battery'] + 8, .24, -.3)
for i in range(6): put('fx', tick(1500 + i*170), b['resistor'] + 7 + i*3.4, .16, .3)
put('fx', knock(240), b['close'] + 37, .30); put('fx', bell(74), b['close'] + 37, .09)
for f, m, p in ((b['callouts'] + 10, 74, -.3), (b['callouts'] + 22, 78, .3), (b['meter'] + 3, 81, 0)): put('fx', mallet(m, .6), f, .13, p)
# 2. the current: one note for every dot on the meter
chords = [(50, (74, 78, 81, 76)), (47, (74, 78, 83, 76)), (43, (74, 79, 83, 78)), (45, (73, 76, 81, 78))]     # D, Bm, G, A
low = [(50, (62, 69, 66, 69)), (47, (62, 66, 59, 66)), (43, (62, 67, 59, 67)), (45, (61, 64, 69, 64))]
GRID, BAR = P[4] - 48, 96                  # 24 frames a beat: 75 bpm
bar = lambda f: int((f - GRID + 2)//BAR)
END = 879.
change = T['increase']['change']
for n, f in enumerate(P):
    if f > END + 2: continue
    slow = f > change + T['increase']['length'] - 14
    root, seq = (low if slow else chords)[bar(f) % 4]; step = int(round((f - GRID)/(24 if slow else 12)))
    g = .25 if f < T['outro']['start'] else .17
    if f > 829: seq, step = (74, 78, 81), min(2, int((f - 829)//24))
    put('notes', mallet(seq[step % 4]), f, g, .18*(-1)**n); put('notes', mallet(seq[step % 4] + 12, .5), f, g*.22, -.18*(-1)**n)
# 3. equations and the counter
for s, n, m0 in ((T['flow']['symbolic'], 5, 2000), (T['flow']['numeric'], 5, 2300)):
    for i in range(n): put('fx', tick(m0 + i*90), s + 3 + i*5, .10, .35)
for f, v in C['digits']: put('fx', tick(1500 + v*62, .03), f, .36 if v < 30 else .45, .4)
put('fx', bell(86, 1.6), [f for f, v in C['digits'] if v == 30][0], .07, .3)
for f, v in C['ohms']: put('fx', knock(330 - v*20, .18), f, .28, .1)
d = 1.9; x = t(d); u = x/d; ph = 2*np.pi*np.cumsum(hz(62) - (hz(62) - hz(50))*u**.7)/SR        # the resistor being pulled
put('fx', band(np.sin(ph) + .4*np.sin(2*ph) + .2*np.sin(3*ph), 60, 900)*np.sin(np.pi*u**.6)**2*(1 + .25*np.sin(2*np.pi*9*x)), change + 2, .11, .15)
# 4. ending: the letters travel, R grows, I shrinks
o = T['outro']; put('fx', air(1.9, 220, 1700), o['start'], .45)
for i in range(5): put('fx', mallet((62, 66, 69, 74, 78)[i], .9), o['morph'] + 44 + i*2, .13, -.4 + i*.2)
for i, m in enumerate((69, 71, 74, 78)): put('fx', mallet(m, .5), o['grow'] + 1 + i*3, .11, .4)
for i, m in enumerate((78, 74, 71, 66)): put('fx', mallet(m, .5), o['shrink'] + 1 + i*3, .11, -.1)
# 5. the beat, which leads: warm keys, bass and laid-back drums at 75 bpm. The bars land on the picture:
# 111 the title turns into the wire, 303 current flows, 591 half speed, 783 the formula.
def shape(x, drive): return np.tanh(x*drive)/np.tanh(drive)
def kick(): x = t(.42); return fadein(shape(np.sin(2*np.pi*(49*x + 3.2*(1 - np.exp(-x*32))))*np.exp(-x*8.5), 1.6) + .12*rng.normal(size=len(x))*np.exp(-x*420), 1)
def snare(): x = t(.32); return fadein(.55*np.sin(2*np.pi*(182*x + .8*(1 - np.exp(-x*60))))*np.exp(-x*24) + band(rng.normal(size=len(x)), 900, 7500)*np.exp(-x*17)*.75, 1)
def hat(d=.05): x = t(d*4); return band(rng.normal(size=len(x)), 6500, 13000)*np.exp(-x/d*1.6)
def bass(m, d): x, f = t(d), hz(m); return fadein(shape(np.sin(2*np.pi*f*x) + .3*np.sin(4*np.pi*f*x)*np.exp(-x*5), 1.3)*np.exp(-x*1.1)*np.minimum(1, (d - x)/.06), 6)
def keys(m, d):                            # electric piano: a sine with a bright FM attack and slow tremolo
    x, f = t(d + .5), hz(m); return fadein(np.sin(2*np.pi*f*x + (1.1*np.exp(-x*3.2) + .22)*np.sin(2*np.pi*f*x) + .3*np.exp(-x*16)*np.sin(2*np.pi*f*7*x))*np.exp(-x*.95)*np.minimum(1, (d + .5 - x)/.5)*(1 + .1*np.sin(2*np.pi*4.2*x)), 5)
prog = [(38, (57, 61, 64, 66)), (35, (57, 62, 64, 66)), (43, (59, 62, 66, 69)), (33, (59, 62, 64, 67))]      # Dmaj9, Bm11, Gmaj9, A9sus
def chord(f, notes, d, g):
    for i, m in enumerate(notes): put('keys', keys(m, d), f + i*.35, g, -.45 + i*.3)
SW, E8 = 2.0, 12                           # swing in frames on the off-beats
FINAL = 831
for k in range(9):
    f0 = GRID + (k - 3)*BAR; root, ch = prog[k % 4]; drums = k >= 1; pull = k == 5; slow = k >= 6
    if f0 >= FINAL: break
    stop = FINAL if f0 + BAR > FINAL else (change if pull else f0 + BAR); alive = lambda q: f0 + q < stop - 1
    chord(f0, ch, 2.0, .20)
    if alive(60 + SW) and not pull: chord(f0 + 60 + SW, ch[1:], .9, .11)
    if k >= 1:
        for q, m, d in ((0, root, .95), (36 + SW, root, .35), (48, root, .7), (84 + SW, root + 7, .3)):
            if alive(q): put('beat', bass(m, d), f0 + q, .34)
    if not drums: continue
    for q in ((0, 60 + SW) if slow else (0, 36 + SW, 60 + SW)):
        if alive(q): put('beat', kick(), f0 + q, .62)
    for q in (24, 72):
        if alive(q): put('beat', snare(), f0 + q, .34, .05)
    for h in range(0, 96, 24 if slow else E8):       # the hats halve along with the current
        if alive(h): put('beat', hat(.05 if h % 24 else .032), f0 + h + (SW if h % 24 else 0), .15 if h % 24 else .11, .3)
    if k in (2, 4) :
        for q, g in ((90, .10), (93, .15)):
            if alive(q): put('beat', snare(), f0 + q, g, -.1)
# the hold while the resistor stretches, then the drop back in
for i, m in enumerate(prog[1][1]): put('keys', keys(m, 1.7), change + 1, .10, -.4 + i*.27)
up = air(1.5, 700, 6000)*np.linspace(.1, 1, int(1.5*SR)); put('fx', up, 591 - 45, .30)
put('beat', kick(), FINAL, .62); put('beat', bass(38, 2.2), FINAL, .34); chord(FINAL, (50, 57, 61, 64, 66), 2.4, .17)
# room and mix
def room(x, wet):
    n = int(1.5*SR); ir = rng.normal(size=(n, 2))*np.exp(-np.arange(n)/SR*4.2)[:, None]; ir[:, 0] = band(ir[:, 0], 250, 4500); ir[:, 1] = band(ir[:, 1], 250, 4500); ir /= np.sqrt((ir**2).sum(0))
    L = len(x) + n; return x + wet*np.fft.irfft(np.fft.rfft(x, L, axis=0)*np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(x)]
SOFT = .55                                 # notes, counter and movement sounds: low, behind the beat
mix = SOFT*(room(bus['notes'], .30) + room(bus['fx'], .28)) + room(bus['beat'], .05) + room(bus['keys'], .22)
mix = mix[:N]; fade = np.ones(N); n = int(.9*SR); fade[-n:] = np.cos(np.linspace(0, np.pi/2, n))**2; mix *= fade[:, None]
if '--parts' in sys.argv:
    a, z = int(13*SR), int(17*SR); print({k: round(20*np.log10(np.sqrt(((v[a:z]*(SOFT if k in ('notes', 'fx') else 1))**2).mean())), 1) for k, v in bus.items()})
mix *= .8/np.abs(mix).max()
with wave.open('build/sound.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes())
subprocess.run('ffmpeg -v error -y -i build/sound.wav -af loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000 -c:a aac -b:a 256k public/sound.m4a', shell=True, check=True)
