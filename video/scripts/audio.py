# Extends the supplied song to the video length on its bar lines and ducks it under the narration. Writes public/mix.wav
# Needs out/song.wav: ffmpeg -i <template.mp4> -vn -ar 44100 -ac 2 out/song.wav
import numpy as np,json,subprocess,wave
SR=44100; T=json.load(open('src/timeline.json')); D=T["total"]; N=int(SR*D)
w=wave.open('out/song.wav'); src=np.frombuffer(w.readframes(-1),'<i2').reshape(-1,2)/32768
bar=4*60/115.05; I,A,O=0.505,0.505+8*bar,0.505+16*bar   # intro, drop, breakdown/ending
# (source start, bars, gain): opening, first drop, a repeating middle, then the song's own ending
P=[(I,8,1),(A,8,.5)]; mid=T["bars"]-16-7; cyc=[(O,4,1),(I+4*bar,4,1),(A,8,.5),(I,4,1),(I+4*bar,4,1),(A,8,.5)]; j=0
while mid>0: a,n,g=cyc[j%6]; n=min(n,mid); P.append((a,n,g)); mid-=n; j+=1
P.append((O,None,1))
mus=np.zeros((N+SR,2)); X=int(.02*SR)
def put(t,a,b,g,fi=True):
    i=round(t*SR); s=src[max(0,round(a*SR)-X):round(b*SR)+X].copy()*g; r=np.linspace(0,1,2*X)[:,None]
    if fi: s[:2*X]*=r
    s[-2*X:]*=r[::-1]; i-=X; n=min(len(s),len(mus)-i); mus[i:i+n]+=s[:n]
mus[:round(I*SR)]=src[:round(I*SR)]; t=I
for k,(a,n,g) in enumerate(P):
    b=a+n*bar if n else 48.75
    put(t,a,b,g,k>0); print(f'{t:6.2f}s  from {a:5.2f}'); t+=b-a
print('ends',round(t,2)); mus=mus[:N]
vo=np.zeros(N)
for o in T["scenes"]:
    r=subprocess.run(['ffmpeg','-v','error','-i',f'public/vo/{o["k"]}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(r,np.float32); i=int(o["vo"]*SR); vo[i:i+len(x)]+=x[:N-i]
h=441; e=np.abs(vo)[:N//h*h].reshape(-1,h).max(1); g=np.zeros(len(e)); s=0
for i,v in enumerate(e): a=float(v>.02); s+=(a-s)*(.12 if a>s else .02); g[i]=s
duck=1-.82*np.interp(np.arange(N),np.arange(len(g))*h,g)
v=vo/np.abs(vo).max()*.85; m=mus*(.62*duck)[:,None]
with wave.open('out/raw.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(np.tanh(m+v[:,None]),-1,1)*32767).astype('<i2').tobytes())
subprocess.run('ffmpeg -v error -y -i out/raw.wav -af loudnorm=I=-15:TP=-1.5:LRA=9 -ar 48000 public/mix.wav',shell=True,check=True)
db=lambda x:round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)),1); L=lambda a,b:slice(int(a*SR),int(b*SR))
for o in T["scenes"]:
    q=L(o["vo"],o["vo"]+o["words"][-1][2]); print(o["k"],'voice',db(v[q]),'music',db(m[q]))
