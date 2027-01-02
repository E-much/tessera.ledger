import sys,json,numpy as np,subprocess,soundfile as sf,librosa; sys.path.insert(0,'.')
from cmp import L,ltas,B
from scipy.signal import firwin2,fftconvolve
from concurrent.futures import ThreadPoolExecutor
SR=48000; A=sys.argv[1]; HZ=99; P=json.load(open('cuts.json'))  # name: [take, start, end] ; starts/ends are moved to the quietest spot nearby
J=np.array([-14,-1.5,1.5,0,-5,-10.5,-15,-17.5,-22.])  # clear and natural: less weight below 160 Hz, more air than the deep version
def quiet(x,t,w=.2):
  if t in (0,None): return t
  c=np.arange(max(0,t-w),min(len(x)/SR-.03,t+w),.005); return c[np.argmin([(x[int(v*SR):int((v+.03)*SR)]**2).mean() for v in c])]+.015
raw={f:L(f,sr=SR) for f in {p[0] for p in P.values()}}
def hz(x): y=librosa.resample(x,orig_sr=SR,target_sr=16000); g,v,_=librosa.pyin(y,fmin=60,fmax=260,sr=16000,hop_length=320); return float(np.nanmedian(g[v]))
with ThreadPoolExecutor(4) as ex: H=dict(zip(raw,ex.map(hz,raw.values())))
def one(kv):
  n,(f,a,b)=kv; x=raw[f]; a=quiet(x,a); b=quiet(x,b) or len(x)/SR; y=x[int(a*SR):int(b*SR)].copy(); k=int(.012*SR); y[:k]*=np.linspace(0,1,k); y[-k:]*=np.linspace(1,0,k)
  sf.write(f'/tmp/s{n}0.wav',np.pad(y,(0,4800)),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/s{n}0.wav','-af',f'asetrate={SR*.985:.0f},aresample={SR},rubberband=tempo={.94/.985:.4f}:pitch={min(1.02,max(.84,HZ/H[f]))/.985:.4f}:formant=preserved:transients=smooth:window=long',f'/tmp/s{n}1.wav'],check=True); return n,sf.read(f'/tmp/s{n}1.wav')[0].astype(np.float32)
with ThreadPoolExecutor(4) as ex: V=dict(ex.map(one,P.items()))
for f in raw:
  ns=[n for n in P if P[n][0]==f]; before=ltas(np.concatenate([V[n] for n in ns]),SR)
  for it in range(3):
    d=np.clip(J-ltas(np.concatenate([V[n] for n in ns]),SR),-9,10); c=[0]+[np.sqrt(l*h) for l,h in B]+[16000,SR/2]; g=[-30]+list(d)+[d[-1]-4,-30]; w=firwin2(4097,np.array(c)/(SR/2),10**(np.array(g)/20))
    for n in ns: V[n]=fftconvolve(V[n],w,'same').astype(np.float32)
  print(f,round(H[f]),'Hz',before.tolist(),'->',ltas(np.concatenate([V[n] for n in ns]),SR).tolist())
def fin(n):
  y=V[n]; sf.write(f'/tmp/s{n}2.wav',y/np.abs(y).max()*.8,SR); subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/s{n}2.wav','-af','deesser=i=0.2,acompressor=threshold=-20dB:ratio=2.2:attack=10:release=140:makeup=2','-ar','48000','-ac','1',f'/tmp/s{n}3.wav'],check=True)
  y=sf.read(f'/tmp/s{n}3.wav')[0]; e=np.where(np.abs(y)>.02*np.abs(y).max())[0]; y=y[max(0,e[0]-1400):e[-1]+4000]; y*=.11/np.sqrt((y[np.abs(y)>.02]**2).mean()); y*=min(1,.9/np.abs(y).max()); y[-2400:]*=np.linspace(1,0,2400); sf.write(f'{A}/t-{n}.wav',y,SR); return n,round(len(y)/SR,2)
with ThreadPoolExecutor(4) as ex: print(dict(ex.map(fin,V)))
