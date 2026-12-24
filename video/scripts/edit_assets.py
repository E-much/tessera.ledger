# Files for the "Edit" composition (the video being edited on a timeline). Writes public/edit/ (gitignored) and src/peaks.json
# Needs out/tessera-explained-v2.mp4, out/tessera-explained-v5.mp4, out/song.wav, out/voice.wav
import numpy as np,json,subprocess,wave,os
from concurrent.futures import ThreadPoolExecutor
os.makedirs('public/edit',exist_ok=True); sh=lambda c:subprocess.run(c,shell=True,check=True)
jobs=['ffmpeg -v error -y -i out/tessera-explained-v2.mp4 -t 50 -an -vf scale=1280:720 -c:v libx264 -preset veryfast -crf 19 -g 15 public/edit/v2.mp4',
 'ffmpeg -v error -y -i out/tessera-explained-v5.mp4 -an -c copy public/edit/v5.mp4']
jobs+=[f'ffmpeg -v error -y -i out/tessera-explained-{v}.mp4 -vf "fps=2:round=up:start_time=0.25,scale=160:90,tile=20x14" -frames:v 1 -q:v 4 public/edit/{v}.jpg' for v in ('v2','v5')]
with ThreadPoolExecutor(4) as p: list(p.map(sh,jobs))
# same song arrangement as the finished video
s=open('scripts/audio.py').read().split('mus=mus[:N]')[0]; exec(s)
v=np.frombuffer(wave.open('out/voice.wav').readframes(-1),'<i2')/32768
pk=lambda x,r:(lambda y:[round(float(a),2) for a in y/np.percentile(y,99.7)])(np.abs(x[:len(x)//(SR//r)*(SR//r)]).reshape(-1,SR//r).max(1))
json.dump({'voice':[min(1,a) for a in pk(v,60)],'song':[min(1,a) for a in pk(mus[:N].mean(1),20)]},open('src/peaks.json','w'),separators=(',',':'))
# soundtrack: 3 bars of build, the drop, then the finished video's own outro; one real sentence of the voice over bars 1-3
E0=9; tot=E0*bar+(D-(T['drop']+np.ceil((T['voiceEnd']+8/30-T['drop'])/bar)*bar)); mus=np.zeros((int(tot*SR)+3*SR,2))
for t,a,b,g in ((0,I+5*bar,I+8*bar,1),(3*bar,A,A+6*bar,.62),(9*bar,O,48.75,1)): put(t,a,b,g)
n=int(tot*SR); mus=mus[:n]; V=np.zeros(n); a0,a1=7.66,11.86; x=v[int(a0*SR):int(a1*SR)].copy(); f=int(.03*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
i=round(bar*SR); V[i:i+len(x)]=x/np.abs(v).max()*.9
t=np.arange(n)/SR; duck=1-.66*np.interp(t,[bar-.25,bar,3*bar-.12,3*bar],[0,1,1,0]); fade=np.clip((tot-t)/1.2,0,1)*np.clip(t/.03,0,1)
y=np.tanh(mus*(.55*duck*fade)[:,None]+V[:,None])
with wave.open('out/edit_raw.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes())
sh('ffmpeg -v error -y -i out/edit_raw.wav -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 public/edit/mix.wav'); print('seconds',tot)
