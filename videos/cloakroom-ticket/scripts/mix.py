# Voice + licensed jazz + recorded effects, placed from the cue sheet that drives the picture -> build/mix.wav
import json,subprocess,numpy as np
R=48000; TL=json.load(open('src/timeline.json')); N=TL['duration']*R; at={s['id']:s['at'] for s in TL['scenes']}; ev=TL['ev']; D=TL['D']; T=lambda s,k,o=0: at[s]+ev[s][k]+o
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def add(bus,x,t,g=1.):
    i=int(round(t*R)); x=x[max(0,-i):]; i=max(0,i); n=min(len(x),N-i)
    if n>0: bus[i:i+n]+=x[:n]*g
def fade(x,a=.004,b=.02): x=x.copy(); n=int(a*R); m=int(b*R); x[:n]*=np.linspace(0,1,n)[:,None]; x[-m:]*=np.linspace(1,0,m)[:,None]; return x
rms=lambda x: float(np.sqrt((x**2).mean()))
v=load('voice/voice-jessica.mp3'); voice=np.zeros((N,2),np.float32)
for s in TL['scenes']: add(voice,fade(v[int(s['src'][0]*R):int(s['src'][1]*R)],.01,.05),s['voice'])
voice*=.105/rms(voice[np.abs(voice).max(1)>.01])
m=load('audio/deadly-roulette.mp3'); B=60/104; P=.5666; music=np.zeros((N,2),np.float32); stop=T('sale','l2',.12); flip=T('newjob','flip')
add(music,fade(m[:int(stop*R)],.05,.1),0)                                  # stops dead with the last bag
src=P+100*B; seg=m[int(src*R):int((src+120-flip)*R)].copy(); n=int(3.2*R); seg[-n:]*=np.linspace(1,0,n)[:,None]**1.5; add(music,fade(seg,.004,.02),flip)  # back in on the flip, on the beat
env=np.abs(voice).max(1); k=int(.05*R); e=np.add.reduceat(env,np.arange(0,N,k))/k; on=(e>.008).astype(float); g=np.zeros(len(on)); q=0
for i in range(len(on)): tgt=1. if on[max(0,i-9):i+4].any() else 0.; q+=(tgt-q)*(.5 if tgt>q else .12); g[i]=q
duck=np.interp(np.arange(N),np.arange(len(g))*k,1-.74*g)
for a,b,lv in [(at['late']-1.55,at['late']-.05,.18),(T('late','slam',-.3),T('late','slam',.6),.35)]: w=np.ones(N); i,j=int(a*R),int(b*R); w[i:j]=lv; w=np.convolve(w,np.ones(2400)/2400,'same'); duck*=w
music*=(duck*.105/rms(m[:60*R])*.62)[:,None].astype(np.float32)
fx=np.zeros((N,2),np.float32); C={}
def S(i,t,g=.3,a=0,b=None,rev=False):
    x=C.setdefault(i,load(f'audio/sfx/{i}.mp3')); x=x/np.abs(x).max(); x=x[int(a*R):int(b*R) if b else None]; x=x[::-1] if rev else x; add(fx,fade(x,.003,.06),t,g)
S(1490,.0,.10); S(951,T('hook','note',.05),.30)
for c in ('c0','c1','c2'): S(1492,T('hook',c,-.12),.13); S(2380,T('hook',c,.12),.2)
S(1490,T('hook','away'),.12); S(1493,T('hook','zoom',.2),.12); S(1530,at['ticket']+.1,.25); S(1530,T('ticket','tick',-.2),.18); S(1104,T('ticket','own'),.12); S(1530,T('ticket','contract',.2),.16); S(1993,T('ticket','slice',.35),.3); S(1939,T('ticket','slice',.75),.22)
for b in ('b0','b1','b2','l0','l1','l2'): S(1490,T('sale',b),.15 if b!='l2' else .24); c=T('sale','cash',-.55) if b=='b2' else T('sale',b); S(1993,c+.75,.26); S(1939,c+1.0,.2)
S(2183,T('sale','dome',.32),.34); S(1492,T('sale','tag',-.1),.12); S(1530,T('sale','tag',.25),.22); S(1492,T('sale','out',.1),.1)
S(1490,at['newjob']+.35,.14); S(1989,T('newjob','coins'),.2); S(1104,T('newjob','flip',-.3),.32); S(2380,T('newjob','flip',.02),.3); S(1939,T('newjob','share',-.3),.22)
def flaps(t,n,g=.2):
    for j in range(n): S(1119 if j%2 else 1125,t+j*.062,g*(.8+.2*(j%3)))
S(196,at['clock']+.65,.3); S(196,at['clock']+1.35,.12); flaps(T('clock','num'),9); flaps(T('clock','open'),10); S(931,T('clock','open',.02),.42); S(2183,T('clock','open',.05),.14); flaps(T('clock','num2'),6,.16)
S(1908,at['paid']-1.25,.16); S(1492,at['paid']-.15,.1); S(2568,T('paid','touch',.12),.45); S(1348,T('paid','burn'),.2); S(2590,T('paid','burn',-.05),.4,.0,3.2); S(1330,T('paid','burn',.1),.42,2,4.9)
S(1490,T('paid','home',-.3),.12); S(2867,T('paid','usdc'),.24); S(1993,T('paid','usdc',.1),.26); S(2867,T('paid','usdt'),.16); S(1993,T('paid','usdt',.08),.2)
for j in range(6): S(2568,T('paid','pick',j*.18),.22)
S(1493,at['late']-1.5,.3,rev=True); S(2408,at['late']-1.45,.12,0,1.4,True)
gp=(ev['late']['zero']-ev['late']['c0'])/3
for i in range(3): S(2354,T('late','c0',i*gp),.2)
t=T('late','c0')
while t<T('late','zero'): S(1125,t,.12); t+=.07
S(200,T('late','slam',-.5),.3); S(201,T('late','slam'),.62); S(194,T('late','slam'),.3); S(1530,T('late','tick',.1),.18); S(196,T('late','frame',.34),.4)
S(1490,at['answers']-.3,.18)
for i in range(3): S(2380,at['answers']+.3+i*.16,.2)
for s in ('s0','s1','s2'): S(196,T('answers',s),.6); S(2995,T('answers',s,.02),.22)
S(1490,at['end']-.3,.18); S(1530,T('end','slot',-.1),.25); S(2568,T('end','slot',.75),.3); S(1492,T('end','card',-.1),.1)
mix=voice+music+fx; mix[-int(.4*R):]*=np.linspace(1,0,int(.4*R))[:,None]; print('peak',np.abs(mix).max())
def save(x,f,af): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af',af,'-ar',str(R),f],input=x.astype(np.float32).tobytes(),check=True)
save(mix,'build/mix.wav','volume=4dB,alimiter=limit=0.84:level=disabled:attack=3:release=60')
for n,x in (('voice',voice),('music',music),('fx',fx)): save(x,f'build/stem-{n}.wav','anull')
i,j=int(3*R),int(12*R); print('voice/music under voice dB',round(20*np.log10(rms(voice[i:j])/rms(music[i:j])),1),'end music rms',round(rms(music[int(116.5*R):int(117.5*R)]),4))
