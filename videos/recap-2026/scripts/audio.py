"""The soundtrack: two songs, and the CEO's own voice over it. Nothing synthesized.
python3 scripts/audio.py <first song> <closing song>   (voices are read from build/hq)"""
import subprocess, sys, numpy as np
SR, D = 48000, 182.9; N = int(SR*D); t = np.arange(N)/SR; B = lambda n: 123.44 + n*.5505
def load(path, ss, d, af='anull', ch=2):
    r = subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',path,'-af',af,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,ch).astype(float).copy()
env = lambda p: np.interp(t,*zip(*p))
g = lambda k: 15.1414 + k*12/7                      # bar k of the edit, 0 = the 2026 title
R = lambda j: 39.5 + j*12/7                        # bar j of the first song's file: 0 riff without words, 32 chorus, 56 verse, 72 chorus
one, two = np.zeros((N,2)), np.zeros((N,2))
def cut(at, end, src, fade=.03):                   # a piece of the first song, always bar on bar
    y = load(sys.argv[1], src-fade, end-at+2*fade); k = int(2*fade*SR); w = np.linspace(0,1,k)[:,None]; y[:k] *= np.sqrt(w); y[-k:] *= np.sqrt(w[::-1]); i = max(0,int((at-fade)*SR)); y = y[:N-i]; one[i:i+len(y)] += y
END, DROP = g(62.66), 123.44
cut(.03, g(-3), R(8)-(g(-3)-.03))                  # riff under the opening
cut(g(-3), g(5), R(0)); cut(g(5), g(13)-1.32, R(0))  # riff from its first hit, to the end of the CEO's SpaceX line
cut(g(13)-1.32, g(20), R(32)-1.32)                 # "I feel glorious": Hong Kong, March
cut(g(20), END+.02, R(45), .02)                    # and from here the song simply plays on, April to October
n = int(10.1*SR); X = np.fft.rfft(one[:n+SR],axis=0); q = np.fft.rfftfreq(n+SR,1/SR); lp = np.fft.irfft(X/np.sqrt(1+(q/420)[:,None]**6),n+SR,axis=0)   # muffled until "a different idea"
x = env([(0,1),(9.85,1),(10,0),(D,0)])[:n+SR,None]; one[:n+SR] = lp*x*1.5 + one[:n+SR]*(1-x)
one *= (env([(0,0),(1.2,1),(END-.1,1),(END,0),(D,0)])*.5)[:,None]
s = load(sys.argv[2], 148.58, D-DROP+.1); i = int((DROP-.1)*SR); two[i:i+len(s)] = s[:N-i]
two *= (env([(0,0),(DROP-.07,0),(DROP-.03,1),(DROP+43,1),(DROP+46,1.4),(D-3.5,1.6),(D,0)])*.78)[:,None]
music = one + two
F = 'highpass=f=85,afftdn=nr=10:nf=-45,equalizer=f=3200:t=q:w=1.2:g=2.5,acompressor=threshold=-24dB:ratio=3:attack=6:release=120:makeup=2'
# source, pieces kept (pauses tightened), time on screen
V = [('p_access',[(11.42,15.55)],1.15),('1125_chan',[(321.555,325.86)],5.43),
     ('ceo_spacex',[(.172,5.25),(6.02,7.34),(7.7,8.55),(9.08,11.25)],g(6.6)),('ceo_spacex',[(17.38,22.82)],g(24.15)),('ceo_access',[(12.55,15.62)],B(80.6))]
vo = np.zeros((N,2)); duck = np.ones(N)
for src,parts,at in V:
    ys = []
    for a,b in parts:
        y = load(f'build/hq/{src}.mp4', a, b-a, F, 1)[:,0]; k, e = int(.03*SR), int(.07*SR); y[:k] *= np.sin(np.linspace(0,np.pi/2,k)); y[-e:] *= np.cos(np.linspace(0,np.pi/2,e)); ys += [y, np.zeros(int(.09*SR))]
    y = np.concatenate(ys[:-1]); fr = np.sqrt((y[:len(y)//960*960].reshape(-1,960)**2).mean(1)); y *= .19/np.sqrt((fr[fr > np.percentile(fr,45)]**2).mean())
    i = int(at*SR); d = len(y)/SR; dip = .24 if at < 120 else .42; vo[i:i+len(y)] += y[:,None]; duck = np.minimum(duck, np.interp(t,[at-.7,at-.05,at+d-.1,at+d+.7],[1,dip,dip,1])); print(f'{at:6.2f}-{at+d:6.2f} {src}')
m = np.tanh((music*duck[:,None] + vo*1.25)*1.05)*.92
p = subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','pcm_s24le','build/audio.wav'],stdin=subprocess.PIPE); p.communicate(m.astype(np.float32).tobytes())
print([round(20*np.log10(np.sqrt((m[i*SR*5:(i+1)*SR*5]**2).mean())+1e-9)) for i in range(36)], float(np.abs(m).max()))
