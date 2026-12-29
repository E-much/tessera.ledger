"""The soundtrack: two songs, and the CEO's own voice over it. Nothing synthesized.
python3 scripts/audio.py <first song> <closing song>   (voices are read from build/hq)"""
import subprocess, sys, numpy as np
SR, D = 48000, 150; N = SR*D; t = np.arange(N)/SR; B = lambda n: .435 + n*.5505
def load(path, ss, d, af='anull', ch=2):
    r = subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',path,'-af',af,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,ch).astype(float).copy()
env = lambda p: np.interp(t,*zip(*p))
G = lambda k: 30.57 + k*12/7                       # bar k of the first song, 0 = its first chorus
R, C = lambda k: 39.5 + k*12/7, lambda k: 94.36 + k*12/7  # the same bars inside the file: riff without words, chorus
one, two = np.zeros((N,2)), np.zeros((N,2))
def cut(at, end, src, fade=.03):                   # a piece of the first song, always bar on bar
    y = load(sys.argv[1], src-fade, end-at+2*fade); k = int(2*fade*SR); w = np.linspace(0,1,k)[:,None]; y[:k] *= np.sqrt(w); y[-k:] *= np.sqrt(w[::-1]); i = max(0,int((at-fade)*SR)); y = y[:N-i]; one[i:i+len(y)] += y
cut(.03, G(-12), R(8)-(G(-12)-.03))                # riff under the opening
cut(G(-12), 29.25, R(0))                           # riff again, from its first hit, under January and February
cut(29.25, G(7.2), C(0)-(G(0)-29.25))              # "I feel glorious"
cut(G(7.2), G(11.24), R(7.2))                      # riff under April
cut(G(11.24), G(23.66), C(3.24), .02)              # "I was born for this" to the last "glorious"
n = int(5.7*SR); X = np.fft.rfft(one[:n+SR],axis=0); q = np.fft.rfftfreq(n+SR,1/SR); lp = np.fft.irfft(X/np.sqrt(1+(q/420)[:,None]**6),n+SR,axis=0)   # muffled until the title opens
x = env([(0,1),(5.55,1),(5.7,0),(D,0)])[:n+SR,None]; one[:n+SR] = lp*x*1.5 + one[:n+SR]*(1-x)
one *= (env([(0,0),(1.2,1),(G(23.6),1),(G(23.68),0),(D,0)])*.5)[:,None]
s = load(sys.argv[2], 76.68+71.9, D-71.9); i = int(71.9*SR); two[i:i+len(s)] = s[:N-i]
two *= (env([(0,0),(71.93,0),(71.97,1),(124,1),(127,1.5),(D-3.5,1.7),(D,0)])*.78)[:,None]
music = one + two
F = 'highpass=f=85,afftdn=nr=10:nf=-45,equalizer=f=3200:t=q:w=1.2:g=2.5,acompressor=threshold=-24dB:ratio=3:attack=6:release=120:makeup=2'
# source, pieces kept (pauses tightened), time on screen
V = [('p_many',[(4.12,8.57)],1.17),('p_access',[(11.66,15.7)],8.6),('p_access',[(19.66,20.1),(20.32,22.34),(22.58,24.6),(24.78,26.95)],12.7),
     ('ceo_spacex',[(.2,5.25),(6.02,7.34),(7.7,8.55),(9.08,11.25)],19.65),('ceo_spacex',[(17.38,22.82)],43.3),('ceo_access',[(12.58,15.6)],126.2),('1125_chan',[(321.68,325.95)],129.45)]
vo = np.zeros((N,2)); duck = np.ones(N)
for src,parts,at in V:
    ys = []
    for a,b in parts:
        y = load(f'build/hq/{src}.mp4', a, b-a, F, 1)[:,0]; k = int(.025*SR); y[:k] *= np.linspace(0,1,k); y[-k:] *= np.linspace(1,0,k); ys += [y, np.zeros(int(.09*SR))]
    y = np.concatenate(ys[:-1]); fr = np.sqrt((y[:len(y)//960*960].reshape(-1,960)**2).mean(1)); y *= .19/np.sqrt((fr[fr > np.percentile(fr,45)]**2).mean())
    i = int(at*SR); d = len(y)/SR; dip = .24 if at < 72 else .42; vo[i:i+len(y)] += y[:,None]; duck = np.minimum(duck, np.interp(t,[at-.4,at,at+d-.1,at+d+.6],[1,dip,dip,1])); print(f'{at:6.2f}-{at+d:6.2f} {src}')
m = np.tanh((music*duck[:,None] + vo*1.25)*1.05)*.92
p = subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','pcm_s24le','build/audio.wav'],stdin=subprocess.PIPE); p.communicate(m.astype(np.float32).tobytes())
print([round(20*np.log10(np.sqrt((m[i*SR*5:(i+1)*SR*5]**2).mean())+1e-9)) for i in range(30)], float(np.abs(m).max()))
