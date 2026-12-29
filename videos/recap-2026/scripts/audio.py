"""Song slice (so its drop lands at 72 s) plus sound effects written in code. python3 scripts/audio.py <song file>"""
import subprocess, sys, numpy as np
SR, D, S0 = 48000, 150, 76.68; N = SR*D; rng = np.random.default_rng(7)
raw = subprocess.run(['ffmpeg','-v','error','-ss',str(S0),'-t',str(D),'-i',sys.argv[1],'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
x = np.frombuffer(raw,np.float32).reshape(-1,2).copy(); x = np.pad(x,((0,max(0,N-len(x))),(0,0)))[:N]
t = np.arange(N)/SR; B = lambda n: .435 + n*.5505
g = 10**(np.interp(t,[0,18,60,70,72,D],[7,6,3,2,0,0])/20)              # lift the quiet start a little, keep the arc
g *= np.interp(t,[0,1.5,D-3.5,D],[0,1,1,0])
g *= np.interp(t,[71.40,71.48,71.93,71.97],[1,0,0,1])                    # half a second of silence before the drop
fx = np.zeros((N,2))
def put(y,at,vol,pan=0.):
    i = int(at*SR); y = y[:N-i]; fx[i:i+len(y),0] += y*vol*(1-max(0,pan)); fx[i:i+len(y),1] += y*vol*(1+min(0,pan))
def band(n,lo,hi):
    f = np.fft.rfft(rng.standard_normal(n)); q = np.fft.rfftfreq(n,1/SR); f[(q<lo)|(q>hi)] = 0; y = np.fft.irfft(f,n); return y/np.abs(y).max()
def whoosh(d=.5):
    n = int(d*SR); u = np.linspace(0,1,n); return (band(n,300,1800)*(1-u)+band(n,1200,7000)*u)*np.sin(np.pi*u**1.6)**2
def hit(d=1.1):
    u = np.arange(int(d*SR))/SR; f = 42+70*np.exp(-u*22); y = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-u*4.5); c = band(len(u),900,6000)*np.exp(-u*45)*.35; return y+c
def tick():
    u = np.arange(int(.05*SR))/SR; return np.sin(2*np.pi*2300*u)*np.exp(-u*110)
def riser(d):
    n = int(d*SR); u = np.linspace(0,1,n); return band(n,500,9000)*u**3
for n in (42,53,58,70,78,92,102,144,168.5,176,182,188,196,206): put(whoosh(),B(n)-.36,.16,rng.uniform(-.4,.4))
for n in (46.5,86,95.5): put(whoosh(.45),B(n)-.3,.16); put(hit(),B(n)+.12,.42)
for n in (33,42,108,117,124): put(hit(),B(n),.4)
for n in (130,154,196,220): put(hit(1.6),B(n),.5)
for n in (119.5,122,112.5):
    for k in range(9): put(tick(),B(n)+k*.055,.07)
put(riser(2.4),69.0,.12); put(hit(1.4),B(254)+.18,.22); put(hit(2),B(258)+.15,.2)
m = x*g[:,None]*.86 + fx*.8; m = np.tanh(m*1.02)*.93
p = subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','pcm_s24le','build/audio.wav'],stdin=subprocess.PIPE); p.communicate(m.astype(np.float32).tobytes())
print('peak',np.abs(m).max())
