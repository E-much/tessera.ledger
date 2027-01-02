"""python3 mix.py [music]   voice + recorded sound effects (+ music) -> build/mix.wav or build/nosong.wav"""
import sys,re,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
from scipy.ndimage import maximum_filter1d,uniform_filter1d
src=open('src/cues.ts').read(); C={k:float(v) for k,v in re.findall(r'(\w+):([\d.]+)',src)}; DUR=float(re.search(r'DUR = ([\d.]+)',src)[1])
SR=48000; N=int(SR*DUR); A='audio/'
def load(f,ss=0,d=None): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(d)] if d else [])+['-i',f,'-vn','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def put(b,x,t,g=1):
  i=max(0,round(t*SR)); x=x[:max(0,N-i)]; b[i:i+len(x)]+=x*g
c=C; V=dict(a1=.3,a2=c['A2']+.15,a3=c['A3']+.2,b1=c['B']+.05,b2=c['B2']+.05,c=c['CC']+.2,**{'news-f1':c['N']+.15,'news-m1':c['N']+8,'news-f2':c['N']+13},d=c['D']+.15,e=c['E']+.25,**{'t-'+k:c['F']+t for k,t in dict(p1=.6,p2=2.4,q1=6.4,q2=7.75,q3=9.5,r1=11.7,r2=13.2,r3=14.85,u1=17.4,u2=20.35,u3=22.15,u4=23.5,v1=25.75,v2=28.05,v3=29.5,v4=31.5).items()})
voice=np.zeros((N,2),np.float32); end=0
for k,t in sorted(V.items(),key=lambda q:q[1]):
  x=load(f'{A}{k}.wav'); x*=(.15 if k in ('e','b2','t-p1') else .122)/np.sqrt((x[np.abs(x)>.01]**2).mean()); put(voice,x,t)
  if t<end: print('OVERLAP',k,round(t,2),'<',round(end,2))
  end=t+len(x)/SR
fx=np.zeros((N,2),np.float32); E=[c['E']+(3+i*3.4)/30 for i in range(15)]
# id, time of the hit, gain: the loudest moment of each recording lands on the hit
H=[(1485,.15,.3),(1124,.55,.3),(1457,c['A2'],.22),(1124,c['A2']+.4,.28),(1457,c['A3'],.22),(1124,c['A3']+.35,.28),(1492,c['A3']+2.6,.3),(1490,c['B']-.1,.3),(1485,c['B2']-.1,.2),(1030,c['CC']-.25,.42),(1124,c['CC']+.45,.28),(3089,c['N']+.1,.16),(1021,c['N']+1.75,.22),(1021,c['N']+4,.22),(1033,c['N']+7.9,.3),(1021,c['N']+9.75,.2),(1021,c['N']+11.3,.18),(1021,c['N']+12.95,.18),(1492,c['N']+14.65,.4),(1457,c['D'],.2),(1124,c['D']+.25,.28),(2946,c['D']+c['dAt'],.3),(2548,c['D']+c['dAt']+.7,.3),(2561,c['D']+c['dAt']+1.13,.26),(1033,c['D']+c['dAt']+1.15,.4),(2939,c['E']+3.1,.2),(1492,c['F'],.5)]+[(k,c['F']+t,g) for k,t,g in [(1485,2.3,.15),(1492,6.35,.38),(1485,8.6,.28),(1490,11.1,.34),(1492,17,.42),(1485,20.1,.3),(1113,20.55,.25),(1485,21.95,.28),(1124,23.1,.42),(1113,23.3,.28),(1490,25.6,.34),(1485,27.9,.2),(1485,31.1,.2),(1492,33.9,.35)]]+[(1457,t,.04+.02*(i%3==0)) for i,t in enumerate(E)]
for i,t,g in H:
  x=load(f'{A}sfx/{i}.mp3',0,4); e=np.convolve(np.abs(x).max(1),np.ones(480)/480,'same'); x/=np.abs(x).max(); L=max(0,e.argmax()/SR-t); x=x[int(L*SR):]; put(fx,x,max(0,t-e.argmax()/SR),g*.55)
HIT=23.87 # a quiet beat and then the loudest hit of the track
t=np.arange(N)/SR; ramp=lambda a,b: np.clip((t-a)/(b-a),0,1)[:,None]
x=load(A+'sfx/2132.mp3'); x=np.tile(x/np.abs(x).max(),(int(N/len(x))+1,1))[:N]; fx+=x*.022*((1-ramp(c['F']-.3,c['F'])))
def lim(x,pk=.84):
  g=np.minimum(1,pk/np.maximum(maximum_filter1d(np.abs(x).max(1),481),1e-6)); return x*uniform_filter1d(g,481)[:,None]
out=voice+fx; M=len(sys.argv)>1
if M:
  n=lambda s: np.pad(s,((0,max(0,N-len(s))),(0,0)))[:N]; lo=lambda s,f: sosfilt(butter(3,f,'low',fs=SR,output='sos'),s,axis=0); k=.125
  one=load(sys.argv[1],.9,c['F']); one=n(one*k/np.sqrt((one**2).mean())); two=load(sys.argv[1],HIT-.05,DUR-c['F']+.05); two*=k/np.sqrt((two**2).mean()); q=np.zeros((N,2),np.float32); put(q,two,c['F']-.05)
  under=lo(one,700)*.95; news=ramp(c['N']-.1,c['N']+.2)*(1-ramp(c['D']-.1,c['D']+.2)); die=ramp(c['D']+c['dAt'],c['D']+c['dAt']+1.1)
  m=one*(1-news)*(1-die)+under*.75*news*(1-die)+lo(one,160)*.6*die*(1-ramp(c['F']-1.3,c['F']-.35))+q*(1-ramp(DUR-2,DUR-.05))
  e=np.abs(voice).max(1); w=SR//5; e=np.convolve(np.pad((e>.01).astype(np.float32),(w,w)),np.ones(w)/w,'same')[w:-w]
  mid=sosfilt(butter(2,[500,3500],'band',fs=SR,output='sos'),m,axis=0); d=np.clip(e*1.6,0,1)[:,None]; out=voice+fx+(m-mid*.7*d)*(1-.74*d)*ramp(0,.3)
out=out/np.sqrt((out**2).mean())*.135; sf.write('build/mix.wav' if M else 'build/nosong.wav',lim(out),SR)
