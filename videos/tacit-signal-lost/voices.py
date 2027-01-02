import sys,numpy as np,subprocess,soundfile as sf,librosa; sys.path.insert(0,'../v2')
import os; 
from cmp import L,ltas,B
from scipy.signal import firwin2,fftconvolve
from concurrent.futures import ThreadPoolExecutor
TG=sys.argv[1].strip("/").split("/")[-1]; SR=48000; A=sys.argv[1]; J=np.array([7.25,5.25,1,0,-8.8,-16.45,-22.45,-25.65,-32.05])+np.array([-3,-2.5,-1,0,2.5,6,10,10,8])
# name: (take, start, end)
import json
K=json.load(open('pick.json')); PK=dict(a=K and [0,'../v2/p_gary.wav',[[1.05,1.1],[2.0,2.05]],0]); CH=dict(x.split('=') for x in sys.argv[2:])
for k in 'bdfghi': PK[k]=K[k][int(CH.get(k,0))]
NM=dict(a=['a1','a2','a3'],b=['b1','b2'],d=['c','d','e'],f=['f1','f2','f3'],g=['g1','g2','g3'],h=['h1','h2'],i=['i1','i2','j']); P={}
for k,ns in NM.items():
  c=[0]+[sum(q)/2 for q in PK[k][2]]+[None]
  for i,n in enumerate(ns): P[n]=(PK[k][1][:-4],c[i],c[i+1])
P['a3']=(*P['a3'][:2],4.4)
print({k:PK[k][1] for k in PK})
def quiet(x,t,w=.22): # move a cut to the quietest spot nearby
  if t in (0,None): return t
  c=np.arange(max(0,t-w),min(len(x)/SR-.03,t+w),.005); return c[np.argmin([np.sqrt((x[int(v*SR):int((v+.03)*SR)]**2).mean()) for v in c])]+.015
raw={f:L(f+'.wav',sr=SR) for f in {p[0] for p in P.values()}}
def hz(f): y=librosa.resample(raw[f],orig_sr=SR,target_sr=16000); g,v,_=librosa.pyin(y,fmin=60,fmax=260,sr=16000,hop_length=320); return np.nanmedian(g[v])
with ThreadPoolExecutor(4) as ex: H=dict(zip(raw,ex.map(hz,raw)))
print({k:round(float(v)) for k,v in H.items()})
def one(kv):
  n,(f,a,b)=kv; x=raw[f]; a=quiet(x,a); b=quiet(x,b) or len(x)/SR; y=x[int(a*SR):int(b*SR)].copy(); k=int(.015*SR); y[:k]*=np.linspace(0,1,k); y[-k:]*=np.linspace(1,0,k); r=min(1,90/H[f]); t=r**.12
  sf.write(f'/tmp/{TG}{n}0.wav',np.pad(y,(0,4800)),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/{TG}{n}0.wav','-af',f'asetrate={SR*t:.0f},aresample={SR},rubberband=tempo={.88/t:.4f}:pitch={r/t:.4f}:formant=preserved:transients=smooth:window=long',f'/tmp/{TG}{n}1.wav'],check=True); return n,sf.read(f'/tmp/{TG}{n}1.wav')[0].astype(np.float32)
with ThreadPoolExecutor(4) as ex: V=dict(ex.map(one,P.items()))
# one tone curve per original take, so phrases of a sentence match
for f in raw:
  ns=[n for n in P if P[n][0]==f]; 
  for it in range(3):
    d=np.clip(J-ltas(np.concatenate([V[n] for n in ns]),SR),-14,16); c=[0]+[np.sqrt(l*h) for l,h in B]+[16000,SR/2]; g=[-30]+list(d)+[d[-1]-6,-30]; w=firwin2(4097,np.array(c)/(SR/2),10**(np.array(g)/20))
    for n in ns: V[n]=fftconvolve(V[n],w,'same').astype(np.float32)
def fin(n):
  y=V[n]; sf.write(f'/tmp/{TG}{n}2.wav',y/np.abs(y).max()*.8,SR); subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/{TG}{n}2.wav','-af','deesser=i=0.15,acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=3','-ar','48000','-ac','1',f'/tmp/{TG}{n}3.wav'],check=True)
  y=sf.read(f'/tmp/{TG}{n}3.wav')[0]; e=np.where(np.abs(y)>.02*np.abs(y).max())[0]; y=y[max(0,e[0]-1400):e[-1]+4000]; y*=.11/np.sqrt((y[np.abs(y)>.02]**2).mean()); y*=min(1,.9/np.abs(y).max()); y[-2400:]*=np.linspace(1,0,2400); sf.write(f'{A}/{n}.wav',y,SR); return n,round(len(y)/SR,2)
with ThreadPoolExecutor(4) as ex: print(dict(ex.map(fin,V)))
