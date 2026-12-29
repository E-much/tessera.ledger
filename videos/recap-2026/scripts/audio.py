"""The soundtrack: one song, and the CEO's own voice over it. Nothing synthesized.
python3 scripts/audio.py <song file>   (voices are read from build/hq)"""
import subprocess, sys, numpy as np
SR, D = 48000, 150; N = SR*D; t = np.arange(N)/SR; B = lambda n: .435 + n*.5505
def load(path, ss, d, af='anull', ch=2):
    r = subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',path,'-af',af,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,ch).astype(float).copy()
env = lambda p: np.interp(t,*zip(*p))
s = load(sys.argv[1], 76.68, D); music = np.zeros((N,2)); music[:len(s)] = s[:N]
# the quiet first half is lifted, then handed over to the drop; one breath of silence before it
music *= (env([(0,0),(1.2,1.9),(30,1.7),(59,1.25),(71.45,1),(71.5,0),(71.93,0),(71.97,1),(124,1),(127,1.5),(D-3.5,1.7),(D,0)])*.78)[:,None]
F = 'highpass=f=85,afftdn=nr=10:nf=-45,equalizer=f=3200:t=q:w=1.2:g=2.5,acompressor=threshold=-24dB:ratio=3:attack=6:release=120:makeup=2'
# source, pieces kept (pauses tightened), time on screen
V = [('p_many',[(4.12,8.57)],1.17),('p_access',[(11.66,15.7)],9.3),('p_access',[(19.66,20.1),(20.32,22.34),(22.58,24.6),(24.78,26.95)],13.4),
     ('ceo_spacex',[(.2,5.25),(6.02,7.34),(7.7,8.55),(9.08,11.25)],20.4),('ceo_spacex',[(17.38,22.82)],37.5),('ceo_access',[(12.58,15.6)],126.2),('1125_chan',[(321.68,325.95)],129.45)]
vo = np.zeros((N,2)); duck = np.ones(N)
for src,parts,at in V:
    ys = []
    for a,b in parts:
        y = load(f'build/hq/{src}.mp4', a, b-a, F, 1)[:,0]; k = int(.025*SR); y[:k] *= np.linspace(0,1,k); y[-k:] *= np.linspace(1,0,k); ys += [y, np.zeros(int(.09*SR))]
    y = np.concatenate(ys[:-1]); fr = np.sqrt((y[:len(y)//960*960].reshape(-1,960)**2).mean(1)); y *= .19/np.sqrt((fr[fr > np.percentile(fr,45)]**2).mean())
    i = int(at*SR); d = len(y)/SR; vo[i:i+len(y)] += y[:,None]; duck = np.minimum(duck, np.interp(t,[at-.4,at,at+d-.1,at+d+.6],[1,.42,.42,1])); print(f'{at:6.2f}-{at+d:6.2f} {src}')
m = np.tanh((music*duck[:,None] + vo*1.25)*1.05)*.92
p = subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','pcm_s24le','build/audio.wav'],stdin=subprocess.PIPE); p.communicate(m.astype(np.float32).tobytes())
print([round(20*np.log10(np.sqrt((m[i*SR*5:(i+1)*SR*5]**2).mean())+1e-9)) for i in range(30)], float(np.abs(m).max()))
