# Arranges the supplied song around the voice: its drop lands on the word "Tessera". Writes public/mix.wav
# Needs out/song.wav (soundtrack of the reference video) and out/voice.wav (scripts/voice.py)
import numpy as np,json,subprocess,wave
SR=48000; T=json.load(open('src/timeline.json')); D=T['total']; N=int(SR*D)
raw=subprocess.run(['ffmpeg','-v','error','-i','out/song.wav','-ar',str(SR),'-ac','2','-f','f32le','-'],capture_output=True).stdout; src=np.frombuffer(raw,np.float32).reshape(-1,2)
bar=4*60/115.05; I,A,O=.505,.505+8*bar,.505+16*bar; X=int(.02*SR); mus=np.zeros((N+3*SR,2))
def put(t,a,b,g):
    i=round(t*SR)-X; s=src[max(0,round(a*SR)-X):round(b*SR)+X].copy()*g; r=np.linspace(0,1,2*X)[:,None]; s[:2*X]*=r; s[-2*X:]*=r[::-1]
    if i<0: s=s[-i:]; i=0
    n=min(len(s),len(mus)-i); mus[i:i+n]+=s[:n]
drop=T['drop']; put(drop-8*bar,I,I+8*bar,1); t=drop-8*bar
while t>0: put(t-4*bar,I,I+4*bar,1); t-=4*bar          # opening, filled backwards from the drop
P=[(A,8,.52)]; mid=T['barsAfterDrop']-8-7; cyc=[(O,4,1),(I+4*bar,4,1),(A,8,.52),(I,4,1),(I+4*bar,4,1),(A,8,.52)]; j=0
while mid>0: a,n,g=cyc[j%6]; n=min(n,mid); P.append((a,n,g)); mid-=n; j+=1
P.append((O,None,1)); t=drop
for a,n,g in P: b=a+n*bar if n else 48.75; put(t,a,b,g); t+=b-a
mus=mus[:N]; w=wave.open('out/voice.wav'); v=np.frombuffer(w.readframes(-1),'<i2')/32768; v=np.pad(v,(0,max(0,N-len(v))))[:N]
h=480; e=np.abs(v)[:N//h*h].reshape(-1,h).max(1); g=np.zeros(len(e)); s=0
for i,x in enumerate(e): a=float(x>.02); s+=(a-s)*(.13 if a>s else .022); g[i]=s
duck=1-.70*np.interp(np.arange(N),np.arange(len(g))*h,g); fade=np.clip((D-np.arange(N)/SR)/1.2,0,1)*np.clip(np.arange(N)/SR/.05,0,1)
v=v/np.abs(v).max()*.9; m=mus*(.52*duck*fade)[:,None]
with wave.open('out/raw.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(np.tanh(m+v[:,None]),-1,1)*32767).astype('<i2').tobytes())
subprocess.run('ffmpeg -v error -y -i out/raw.wav -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 public/mix.wav',shell=True,check=True)
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for c in T['scenes']:
    q=slice(int(c['words'][0][1]*SR),int(c['words'][-1][2]*SR)); print(c['k'],'music under voice: %.1f dB'%(db(m[q].mean(1))-db(v[q])))
