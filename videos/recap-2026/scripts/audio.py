"""The soundtrack: a tense opening written here, the owner's song, then the closing song from its drop, with real voices on top.
python3 scripts/audio.py <closing song file>   (voices are read from build/hq)"""
import subprocess, sys, numpy as np
SR, D = 48000, 150; N = SR*D; rng = np.random.default_rng(7); t = np.arange(N)/SR
B = lambda n: .435 + n*.5505; b2 = 60/121.7; M = lambda k: 72 - (98 - k)*b2
def load(path, ss, d, af='anull', ch=2):
    r = subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',path,'-af',af,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,ch).astype(float).copy()
def add(bus, y, at, vol=1., pan=0.):
    y = y if y.ndim == 2 else np.stack([y*(1-max(0,pan)), y*(1+min(0,pan))],1); i = int(at*SR); y = y[:max(0,N-i)]; bus[i:i+len(y)] += y*vol
def env(points): return np.interp(t,*zip(*points))[:,None]
def band(n, lo, hi):
    f = np.fft.rfft(rng.standard_normal(n)); q = np.fft.rfftfreq(n,1/SR); f[(q<lo)|(q>hi)] = 0; y = np.fft.irfft(f,n); return y/np.abs(y).max()

# --- 1. opening: G minor, same tempo as the next song, so the two lock together
op = np.zeros((N,2)); T0 = M(0); hz = lambda m: 440*2**((m-69)/12)
def tone(m, d, bright, det=0.):
    u = np.arange(int(d*SR))/SR; f = hz(m)*2**(det/1200); y = np.zeros(len(u))
    for h in range(1,14):
        if f*h < 9000: y += np.sin(2*np.pi*f*h*u + h*1.7)/h*np.exp(-h/bright)
    return y
chords = [(43,[55,58,62]),(43,[55,58,65]),(39,[55,58,63]),(41,[53,57,60]),(43,[55,58,62]),(38,[54,57,62])]
for i,(root,ch) in enumerate(chords):                                     # eight beats each, counted back from the title
    at = T0 - (6-i)*8*b2; d = 8*b2 + .5; s0 = max(0.,at); n = int(d*SR); u = np.linspace(0,1,n); e = np.minimum(1,u*7)*np.minimum(1,(1-u)*9)
    for j,m in enumerate(ch):
        for det,pan in ((-7,-.6),(7,.6)): add(op, (tone(m,d,1.6+i*.75,det)*e)[int((s0-at)*SR):], s0, .035+.006*i, pan)
    add(op, (tone(root-12,d,1.3)*e)[int((s0-at)*SR):], s0, .13)
    for k in range(32):                                                   # sixteenth-note pulse that opens up
        a = at + k*b2/4
        if a < 1.0: continue
        g = i*32+k; m = root + (0,12,0,7,0,12,3,7)[k%8]; y = tone(m,.2,1.+g/34); y *= np.exp(-np.arange(len(y))/SR*17)
        add(op, y, a, (.07 + .10*g/192)*(1.25 if k%4 == 0 else .8), .35*np.sin(g*.8))
def kick(v=1.):
    u = np.arange(int(.34*SR))/SR; return np.sin(2*np.pi*np.cumsum(46+95*np.exp(-u*34))/SR)*np.exp(-u*11)*v
for k in range(48):
    a = T0 - (48-k)*b2
    if a < .6 or k >= 46: continue
    if k < 24 and k%4 in (0,): add(op, kick(), a, .5); add(op, kick(.6), a+.24, .5)       # heartbeat
    if 24 <= k < 40 and k%2 == 0: add(op, kick(), a, .55)
    if k >= 40: add(op, kick(), a, .55)
    if k >= 20:
        for q in range(4): h = band(int(.05*SR),6500,15000)*np.exp(-np.arange(int(.05*SR))/SR*90); add(op, h, a+q*b2/4, .05 if q%2 else .028, .4*(-1)**q)
n = int(3.6*SR); u = np.linspace(0,1,n); add(op, band(n,400,10000)*u**2.6, T0-3.65, .20)
op *= env([(0,0),(1.2,1),(T0-.09,1),(T0-.03,0),(D,0)])

# --- 2 and 3. the two songs
s2 = np.zeros((N,2)); add(s2, load('../../brand-kit/music/user_song_bed_6min.mp3', 18.11, 47.4), T0)
s2 *= env([(0,0),(T0-.01,1),(68.25,1),(68.55,.42),(71.2,.36),(71.42,0),(D,0)])*1.05
s3 = np.zeros((N,2)); add(s3, load(sys.argv[1], 76.68+71.9, 78.1), 71.9)
s3 *= env([(0,0),(71.93,0),(71.97,1),(124,1),(127,1.5),(D-3.5,1.7),(D,0)])*.74

# --- voices: (source, in, length, time on screen, how far the music dips)
V = [('p_many',4.12,4.45,1.17,.62),('0204_devmaj',14.1,4.1,5.65,.62),('p_intro',3.42,10.35,9.92,.62),('0511_kalshi',.2,6.45,M(45),.26),('usr_bar',.15,9.3,M(15)-.05,.3),
     ('1111_bakeintro',7.55,3.25,68.5,1.),('1117_bake',18.95,3.45,B(156.5),.34),('1111_bakeintro',13.45,3.2,B(163),.34),('1125_chan',321.70,4.25,126.23,.55)]
vo = np.zeros((N,2)); duck = np.ones(N)
for src,ss,d,at,dip in V:
    y = load(f'build/hq/{src}.mp4', ss, d, 'highpass=f=85,afftdn=nr=10:nf=-45,equalizer=f=3200:t=q:w=1.2:g=2.5,acompressor=threshold=-24dB:ratio=3:attack=6:release=120:makeup=2', 1)[:,0]
    fr = np.sqrt((y[:len(y)//960*960].reshape(-1,960)**2).mean(1)); y *= .185/np.sqrt((fr[fr > np.percentile(fr,45)]**2).mean())   # same loudness for every voice
    k = int(.04*SR); y[:k] *= np.linspace(0,1,k); y[-k*2:] *= np.linspace(1,0,k*2); add(vo, y, at)
    duck = np.minimum(duck, np.interp(t,[at-.3,at,at+d-.1,at+d+.45],[1,dip,dip,1]))
    print(f'{at:6.2f}-{at+d:6.2f} {src}')

# --- effects
fx = np.zeros((N,2))
def whoosh(d=.5): n = int(d*SR); u = np.linspace(0,1,n); return (band(n,300,1800)*(1-u)+band(n,1200,7000)*u)*np.sin(np.pi*u**1.6)**2
def hit(d=1.1): u = np.arange(int(d*SR))/SR; return np.sin(2*np.pi*np.cumsum(42+70*np.exp(-u*22))/SR)*np.exp(-u*4.5) + band(len(u),900,6000)*np.exp(-u*45)*.35
def tick(f=2300): u = np.arange(int(.05*SR))/SR; return np.sin(2*np.pi*f*u)*np.exp(-u*110)
for a in [5.65,7.7,9.9,17.55]+[M(k) for k in (6,15,34,39,45,62,86)]+[B(n) for n in (144,169.2,176,182,188,196,206)]: add(fx, whoosh(), a-.36, .15, rng.uniform(-.4,.4))
add(fx, hit(1.6), 1.15, .35)
for a in [M(k) for k in (0,6,58,70,79,86)]+[M(10)+.14]: add(fx, hit(), a, .4)
for n in (130,154,196,220): add(fx, hit(1.6), B(n), .5)
for a in (M(79),M(82.7),M(73)):
    for k in range(9): add(fx, tick(), a+k*.055, .07)
for k in range(28): add(fx, tick(1500+300*(k%3)), M(62)+.2+k*.036, .05)      # typing
add(fx, tick(900), M(65.5), .2); add(fx, hit(1.4), B(254)+.18, .22); add(fx, hit(2), B(258)+.15, .2)

music = (op*.95 + s2 + s3)*duck[:,None]; m = music + vo*1.25 + fx*.72; m = np.tanh(m*1.05)*.92
p = subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','pcm_s24le','build/audio.wav'],stdin=subprocess.PIPE); p.communicate(m.astype(np.float32).tobytes())
db = lambda x,a,b: 20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9)
for src,ss,d,at,dip in V: print(f'{src:16s} voice {db(vo*1.25,at,at+d):.0f} dB over music {db(music,at,at+d):.0f} dB')
print('sections', [round(db(m,a,b)) for a,b in ((0,5),(5,10),(10,17),(17,23.6),(24,40),(50,68),(68.5,71.3),(71.5,71.9),(72,85),(97,124),(126,130),(135,146))], 'peak', round(float(np.abs(m).max()),2))
