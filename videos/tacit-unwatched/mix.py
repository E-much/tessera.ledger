"""python3 mix.py [song]   voice + recorded sound effects (+ song) -> build/mix.wav or build/nosong.wav"""
import sys,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
SR,DUR=48000,67; N=SR*DUR; A='audio/'
def load(f,ss=0,d=None): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(d)] if d else [])+['-i',f,'-vn','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def put(b,x,t,g=1):
  i=round(t*SR); x=x[:max(0,N-i)]; b[i:i+len(x)]+=x*g
V=dict(a1=.35,a2=3.35,a3=5.1,a4=7.35,a5=8.3,a6=9.7,a7=12,a8=14.2,a9=15.6,b1=16.95,f1=18.75,m1=26.6,f2=31.6,c1=35.7,c2=38.1,c4=42.25,c5=45.9,c6=47.1,c7=48.5,c8=50.9,c9=53.2,d1=54.6,d2=57.6,d3=59.5,d4=61.7)
voice=np.zeros((N,2),np.float32)
for k,t in V.items():
  x=load(f'{A}{k}.wav'); x*=(.145 if k in ('c2','c4') else .115)/np.sqrt((x[np.abs(x)>.01]**2).mean()); put(voice,x,t)
fx=np.zeros((N,2),np.float32)
# id, time of the hit, gain: the loudest moment of each recording lands on the hit
for i,t,g in [(1124,2.03,.5),(1109,2.52,.4),(1109,2.8,.4),(1109,3.08,.4),(1485,3.34,.35),(1492,5.05,.35),(1490,9.55,.38),(1492,12.0,.4),(1485,14.1,.25),(1485,15.5,.25),(1030,18.35,.45),(1021,20.9,.3),(1021,24,.3),(1033,26.5,.4),(1021,28.95,.3),(1021,31.5,.3),(1021,33.3,.3),(1714,37.4,.26),(1485,39.05,.15),(1492,42.3,.42),(1485,43.6,.3),(1490,45.2,.38),(1492,50.6,.45),(1485,53.15,.35),(1113,53.6,.25),(1485,54.6,.3),(1124,55.75,.5),(1113,55.95,.3),(1490,57.5,.42),(1485,59.4,.2),(1485,61.6,.2),(1492,63.8,.35)]:
  x=load(f'{A}sfx/{i}.mp3'); e=np.convolve(np.abs(x).max(1),np.ones(480)/480,'same'); x/=np.abs(x).max(); put(fx,x,max(0,t-e.argmax()/SR),g*.6)
def lim(x,pk=.84):
  from scipy.ndimage import maximum_filter1d,uniform_filter1d
  g=np.minimum(1,pk/np.maximum(maximum_filter1d(np.abs(x).max(1),481),1e-6)); return x*uniform_filter1d(g,481)[:,None]
out=voice+fx
if len(sys.argv)>1:
  # chorus ("Private eyes...") is at 40.48 s in the song and lands on the logo at 37.5 s
  s=load(sys.argv[1],40.48-37.5,DUR); s=np.pad(s,((0,max(0,N-len(s))),(0,0)))[:N]; s*=.13/np.sqrt((s**2).mean())
  far=sosfilt(butter(3,420,'low',fs=SR,output='sos'),s,axis=0)*1.15; tv=sosfilt(butter(2,[300,2600],'band',fs=SR,output='sos'),s,axis=0)*.55
  t=np.arange(N)/SR; ramp=lambda a,b: np.clip((t-a)/(b-a),0,1)[:,None]
  m=far*(1-ramp(18.4,18.7))+tv*ramp(18.4,18.7)*(1-ramp(34.9,35.15)); m=m+s*ramp(37.44,37.5)
  e=np.abs(voice).max(1); k=SR//5; e=np.convolve(np.pad((e>.01).astype(np.float32),(k,k)),np.ones(k)/k,'same')[k:-k]
  m*=(1-.76*np.clip(e*1.6,0,1))[:,None]; out=voice+fx+m*ramp(0,1.5)*(1-ramp(65.2,67))
out=out/np.sqrt((out**2).mean())*.135; sf.write('build/mix.wav' if len(sys.argv)>1 else 'build/nosong.wav',lim(out),SR)
