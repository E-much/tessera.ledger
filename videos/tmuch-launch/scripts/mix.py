import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve
sr,m=wavfile.read('track.wav');m=m/32768
D=39.2;N=int(D*sr);out=np.zeros((N,2));sfx=np.zeros((N,2));duck=np.ones(N);B=.375;rg=np.random.default_rng(7)
T=lambda d:np.arange(int(d*sr))/sr
def flt(x,lo,hi,o=2):return sosfilt(butter(o,[lo,hi],'band',fs=sr,output='sos'),x)
def add(x,t,g=1,pan=0):
  i=int(t*sr);
  if i<0:x=x[-i:];i=0
  x=x[:max(0,N-i)];sfx[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.41;sfx[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.41
# --- the track: loud hook, dead cut, then its own build > silence > drop > outro
def put(src,t0,t1):
  a=int(src*sr);i=int(t0*sr);n=int((t1-t0)*sr);seg=m[a:a+n].copy();f=int(.006*sr);seg[:f]*=np.linspace(0,1,f)[:,None];seg[-f:]*=np.linspace(1,0,f)[:,None];out[i:i+len(seg)]+=seg
put(24.215,0,3.375)
# tape stop on the freeze
a=int((24.215+3.375)*sr);t=T(.32);pos=(t-t**2/(2*.32));seg=np.stack([np.interp(pos*sr,np.arange(sr),m[a:a+sr,c]) for c in(0,1)],1)*np.linspace(1,0,len(t))[:,None]**.7;out[int(3.375*sr):int(3.375*sr)+len(seg)]+=seg*.8
put(4.9+1.215,4.9,D)
f=int(1.0*sr);out[-f:]*=np.linspace(1,0,f)[:,None]**1.5
# --- effects
def whoosh(d,peak=.6,lo=300,hi=5000):
  t=T(d);n=rg.standard_normal(len(t));x=np.zeros(len(t));p=t/d;e=np.where(p<peak,(p/peak)**2.5,((1-p)/(1-peak))**1.6)
  for k in range(6):
    c=lo*(hi/lo)**(k/5);w=np.exp(-((np.log(lo*(hi/lo)**np.where(p<peak,p/peak,1-(p-peak)*.8))-np.log(c))/.5)**2);x+=flt(n,c*.75,min(c*1.35,20000))*w
  return x*e/np.abs(x*e).max()
def boom(d=1.2,f0=110,f1=38):
  t=T(d);f=f1+(f0-f1)*np.exp(-t*22);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*4.2)
def click(fr=2600,d=.03):
  t=T(d);return (np.sin(2*np.pi*fr*t)*.4+flt(rg.standard_normal(len(t)),1500,7000)*.8)*np.exp(-t*190)
def mar(fr,d=.9):# soft mallet note
  t=T(d);return (np.sin(2*np.pi*fr*t)*np.exp(-t*7)+.32*np.sin(2*np.pi*fr*3.93*t)*np.exp(-t*26)+.12*np.sin(2*np.pi*fr*2*t)*np.exp(-t*12))*np.minimum(1,t/.0015)
def ding():
  x=np.zeros(int(1.4*sr))
  for k,(f,g) in enumerate([(1174.7,.9),(880*1.0,.85),(1760,1.)]):
    y=mar(f)*g;i=int(k*.105*sr);x[i:i+len(y)]+=y
  return x/np.abs(x).max()
def buzz(d=.42):
  t=T(d);e=np.minimum(1,t/.012)*np.minimum(1,(d-t)/.04);s=np.sin(2*np.pi*165*t+.6*np.sin(2*np.pi*82*t));return (np.tanh(2.2*s)*.6+.25*np.sin(2*np.pi*330*t))*e
add(whoosh(1.2,.95,200,7000),2.18,.30)                     # spike riser
add(boom(1.5,140,34),3.375,.75);add(click(900,.05),3.375,.5)
add(whoosh(.5,.8),4.62,.3)
add(boom(1,120,40),5.0,.45)
add(whoosh(1.0,.45,250,6500),5.72,.55,.35)                 # phone whips in
add(click(1700),6.8,.5)
for a,g in[(7.28,.22),(7.62,.14),(7.96,.14)]:add(mar(1318.5,.3),a,g)  # face scan ticks
for k,fq in enumerate([1318.5,1975.5]):add(mar(fq,.7),8.35+k*.085,.34) # unlocked
add(click(1200,.04),8.52,.6)
add(whoosh(.55,.35,400,4500),8.72,.35)
add(click(),10.5,.8)
add(whoosh(.62,.92,200,8000),10.42,.6)
add(boom(1.4,130,36),11.0,.55)
add(click(),12.3,.55)
for i in range(8):add(click(2100+130*(i%3),.028),12.5+i*.1875*.85,.62,(-1)**i*.12)
add(whoosh(.35,.6),12.2,.22);add(whoosh(.3,.6),13.85,.22)
add(click(),14.75,.8);add(whoosh(.4,.4),14.92,.25);add(whoosh(.4,.6),16.42,.3)
add(click(1500,.04),17.0,.95)
for k,fq in enumerate([700,1050]):add(mar(fq,.25),17.12+k*.05,.22)
for k,fq in enumerate([1050,1400]):add(mar(fq,.4),17.75+k*.07,.34)
add(whoosh(.6,.5,250,7000),21.18,.55,-.2)
for i,a in enumerate([23,24.5,26,27.5]):
  add(whoosh(.32,.7),a-.26,.24,(-1)**i*.3);add(ding(),a,.62);add(buzz(),a,.34)
  n0=int((a-.01)*sr);L=int(.75*sr);duck[n0:n0+L]=np.minimum(duck[n0:n0+L],1-.55*np.sin(np.linspace(0,1,L)**.35*np.pi)**.8)
add(whoosh(.6,.5),28.7,.35);add(whoosh(.8,.4,250,5500),31.0,.4,.3)
add(whoosh(.85,.9,180,8000),33.6,.55)
add(boom(1.8,120,34),35.0,.6)
for i in range(9):add(click(1900+i*110,.03),35.12+i*.055,.22,(i-4)/6)
add(whoosh(1.1,.5,1500,9000),37.1,.10)
# light room on the effects
ir=rg.standard_normal((int(.7*sr),2))*np.exp(-T(.7)*8)[:,None];ir/=np.sqrt((ir**2).sum(0));wet=np.stack([fftconvolve(sfx[:,c],ir[:,c])[:N] for c in(0,1)],1)
mix=out*duck[:,None]*.80+(sfx+.16*wet)*.62
mix=np.where(np.abs(mix)>.8,np.sign(mix)*(.8+.18*np.tanh((np.abs(mix)-.8)/.18)),mix)
wavfile.write('mix.wav',sr,(mix*32767).astype(np.int16));print(np.abs(mix).max())
for s in range(0,39,1):print(s,round(20*np.log10(np.sqrt((mix[s*sr:(s+1)*sr]**2).mean())+1e-6)),end=' | ')
