"""Original beats, written in code (no samples, nothing to license). python3 scripts/music.py V1  ->  build/V1.wav
Beat numbers are the same ones the scenes in src/V*.tsx use."""
import numpy as np, sys, wave
SR = 48000
CFG = {  # frames per beat, total beats, scale root (midi), chords (semitones from root, minor?), drop, breaks, impacts, ticks
 'V1': dict(bf=15, n=58, root=45, ch=[(0,1),(-4,0),(3,0),(-2,0)], drop=[(8,38),(50,58)], half=[(0,8),(38,50)], hit=[8,16,26,38,50], stamp=[41], tick=[28,32,36], whoosh=[4,12,20,30,34,42,46], lead='pluck'),
 'V2': dict(bf=18, n=51, root=41, ch=[(0,1),(3,0),(-2,0),(-4,0)], drop=[(11,24),(34,51)], half=[(0,11),(24,34)], hit=[11,20,34,43], stamp=[26], tick=[29.5,30.5,31.5], whoosh=[5,15,24,28,38,41], lead='keys'),
 'V3': dict(bf=20, n=41, root=38, ch=[(0,1),(0,1),(-4,0),(1,0)], drop=[(8,30),(34,41)], half=[(0,8),(30,34)], hit=[8,17,26,34,37], stamp=[5,9,31], tick=[21.75,22.75,23.75,14], whoosh=[4,12,21], lead='bell'),
 'V4': dict(bf=14, n=41, root=43, ch=[(0,1),(-2,0),(-4,0),(-2,0)], drop=[(4,13),(18,30),(34,41)], half=[(0,4),(13,18),(30,34)], hit=[4,18,20,34], stamp=[30], tick=[8.6,9.6,10.6], whoosh=[7,13,25], lead='pluck')}
v = sys.argv[1]; c = CFG[v]; spb = c['bf']/30; N = int((c['n']*spb + .02)*SR); rng = np.random.default_rng(7)
bus = {k: np.zeros((N + 8*SR, 2)) for k in ('drum','tone','fx')}
hz = lambda m: 440*2**((m - 69)/12); T = lambda d: np.arange(int(d*SR))/SR
def put(b, s, beat, g=1, pan=0):
    i = max(0, int(beat*spb*SR)); s = s if s.ndim == 2 else np.stack([s*(1 - max(0,pan)), s*(1 + min(0,pan))], 1); m = min(len(s), len(bus[b]) - i); bus[b][i:i+m] += s[:m]*g
def filt(x, lo=None, hi=None):  # smooth FFT filter
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR); H = np.ones_like(f)
    if lo: H *= 1/(1 + (lo/np.maximum(f,1))**4)
    if hi: H *= 1/(1 + (f/hi)**4)
    return np.fft.irfft(X*H, len(x))
def saw(f, t, ph=0): return sum(np.sin(2*np.pi*f*k*t + ph*k)/k for k in range(1, int(min(24, 9000/f)) + 1))*.6
t = T(.42); kick = np.tanh(2.2*np.sin(2*np.pi*(46*t + 105*.035*(1 - np.exp(-t/.035))))*np.exp(-t/.13)) + .25*filt(rng.normal(size=len(t)), 2000)*np.exp(-t/.004)
t = T(.3); clap = sum(np.where(t >= d, np.exp(-np.maximum(t - d,0)/(.01 if d < .02 else .085)), 0) for d in (0,.011,.022))*filt(rng.normal(size=len(t)), 900, 7000)*.6 + .35*np.sin(2*np.pi*190*t)*np.exp(-t/.05)
t = T(.06); hat = filt(rng.normal(size=len(t)), 8000)*np.exp(-t/.014); t = T(.3); ohat = filt(rng.normal(size=len(t)), 7000)*np.exp(-t/.08)
t = T(2.6); boom = np.tanh(1.7*np.sin(2*np.pi*(34*t + 60*.09*(1 - np.exp(-t/.09)))))*np.exp(-t/.55) + .4*filt(rng.normal(size=len(t)), 150, 2600)*np.exp(-t/.16)
t = T(.5); stamp = np.sin(2*np.pi*(62*t + 6*(1 - np.exp(-t/.02))))*np.exp(-t/.09) + .7*filt(rng.normal(size=len(t)), 300, 3500)*np.exp(-t/.03)
def whoosh(d=.5):
    t = T(d); x = rng.normal(size=len(t)); w = (t/d); return (filt(x, 300, 1500)*(1-w) + filt(x, 900, 4500)*w)*np.sin(np.pi*w)**2
def riser(beats):
    t = T(beats*spb); w = t/t[-1]; ph = 2*np.pi*np.cumsum(180*2**(w*2))/SR; return (filt(rng.normal(size=len(t)), 1200)*.5 + .22*np.sin(ph))*w**2.4
def note(m, d, kind):
    f = hz(m); t = T(d)
    if kind == 'pluck': return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5 + 3.2*k))/k for k in range(1, 12))*np.minimum(1, t/.003)
    if kind == 'keys': return (np.sin(2*np.pi*f*t + 1.6*np.exp(-t*5)*np.sin(2*np.pi*f*2*t)) + .25*np.sin(4*np.pi*f*t))*np.exp(-t*2.6)*np.minimum(1, t/.004)
    return np.sin(2*np.pi*f*t + 2.2*np.exp(-t*3)*np.sin(2*np.pi*f*3.51*t))*np.exp(-t*2.2)*np.minimum(1, t/.004)
inn = lambda b, L: any(x <= b < y for x, y in L)
R = c['root']; kicks = []
for bar in range(0, c['n'], 4):
    ro, mi = c['ch'][(bar//4) % 4]; tri = [0, 3 if mi else 4, 7, 12]; L = min(4, c['n'] - bar)
    t = T(L*spb + .5); env = np.minimum(1, t/.12)*np.minimum(1, np.maximum(0, (t[-1] - t)/.5))
    for j, s in enumerate(tri[:3] + [10 if mi else 11]):   # wide pad
        f = hz(R + 12 + ro + s); l, r = (filt(saw(f*(1 + d), t, j + d*90), 160, 1500 if inn(bar, c['half']) else 2600)*env for d in (-.0035, .0035)); put('tone', np.stack([l, r], 1), bar, .075)
    for i in range(L*4):   # sixteenths
        b = bar + i/4; D = inn(b, c['drop']); s = i % 4
        if v == 'V3': k = i in (0, 7, 10); cl = i == 8; h = D and (i % 2 == 0 or i in (13, 15))
        elif v == 'V2': k = i in (0, 6, 8, 14); cl = i in (4, 12); h = D and s in (0, 2, 3)
        else: k = s == 0; cl = i in (4, 12); h = D and s in (1, 2, 3)
        if k and (D or i == 0): put('drum', kick, b, .95 if D else .6); kicks.append(b)
        if cl and D: put('drum', clap, b, .5)
        if h: put('drum', hat, b, .2*(1 if s == 2 else .6), .3*(-1)**i)
        if D and v in ('V1', 'V4') and s == 2: put('drum', ohat, b, .15)
        bp = (k if v in ('V2', 'V3') else s in (2, 3) or i == 0)
        if bp and D:
            d = spb*(1.6 if v == 'V3' else .5 if v == 'V2' else .27); t = T(d); f = hz(R - 12 + ro + (12 if R + ro < 38 else 0)); x = np.tanh(1.8*np.sin(2*np.pi*f*t) + .5*saw(f*2, t)*np.exp(-t*9)); put('tone', x*np.minimum(1, t/.004)*np.minimum(1, (d - t)/.02), b, .33)
        seq = [0,None,2,None,1,3,None,2,None,1,2,None,3,None,1,None] if c['lead'] != 'bell' else [0,None,None,None,None,None,2,None,None,None,1,None,None,None,None,None]
        q = seq[(i + 3*(bar//4 % 2)) % 16]
        if q is not None:
            x = note(R + 24 + ro + tri[q] + (0 if v != 'V3' else 12), 1.1, c['lead']); g = .17 if D else .12
            put('tone', x, b, g, .25*(-1)**i); put('tone', x, b + .75, g*.38, -.6*(-1)**i); put('tone', x, b + 1.5, g*.16, .6*(-1)**i)
for b in c['hit']: put('fx', boom, b, .6 if b in [x for x, _ in c['drop']] else .38)
for b in c['stamp']: put('fx', stamp, b, .7)
for b in c['whoosh']: put('fx', whoosh(), b - .25/spb, .10, rng.uniform(-.4, .4))   # the owner likes whooshes very quiet
for k, b in enumerate(c['tick']): put('fx', note(R + 36 + [0,3,7,12][k % 4], .5, 'pluck'), b, .3)
for x, _ in c['drop']:
    r = riser(min(4, x)); put('fx', r, x - min(4, x), .2)
if v == 'V4':  # counter ticks while the dollars climb
    t = T(.03); tk = np.sin(2*np.pi*2400*t)*np.exp(-t/.005)
    for i in range(34): put('fx', tk, 13 + 5*(i/34)**1.5, .12)
duck = np.ones(N + 8*SR); t = T(spb*.8); dip = 1 - .55*np.exp(-t/.09)
for b in kicks: i = int(b*spb*SR); duck[i:i+len(t)] = np.minimum(duck[i:i+len(t)], dip)
m = bus['drum'] + bus['tone']*duck[:, None] + bus['fx']
ir = rng.normal(size=(int(1.4*SR), 2))*np.exp(-np.arange(int(1.4*SR))/SR/.32)[:, None]; w = bus['tone'] + .6*bus['fx']; n = len(w) + len(ir)  # room
for ch in (0, 1): m[:, ch] += filt(np.fft.irfft(np.fft.rfft(w[:, ch], n)*np.fft.rfft(ir[:, ch], n), n)[:len(m)], 250, 6000)*.012
m = m[:N]; m = np.tanh(m/np.percentile(np.abs(m), 99.7)*1.05); e = int(1.6*SR); m[-e:] *= np.linspace(1, 0, e)[:, None]**1.5; m *= .82/np.abs(m).max()
with wave.open(f'build/{v}.wav', 'w') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((m*32767).astype('<i2').tobytes())
print(v, f'{N/SR:.2f}s', 'rms dB per 4 beats:', [round(20*np.log10(np.sqrt(np.mean(m[int(b*spb*SR):int((b+4)*spb*SR)]**2)) + 1e-9)) for b in range(0, c['n'], 4)])
