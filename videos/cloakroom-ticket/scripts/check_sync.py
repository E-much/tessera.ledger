# Compares the timeline word times with the mixed-down voice stem.
import json,subprocess,numpy as np
R=16000; v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','build/stem-voice.wav','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
q=20*np.log10(np.sqrt((v[:len(v)//160*160].reshape(-1,160)**2).mean(1))+1e-9)>-40; W=json.load(open('src/timeline.json'))['words']; off=[]
for i,w in enumerate(W):
    if i==0 or w['s']-W[i-1]['e']>.2:
        a=int(w['s']*100)-25; on=next((k for k in range(max(a,0),a+90) if q[k:k+4].all()),None); off.append((w['w'],round(on/100-w['s'],2) if on else None))
print('voice start minus caption word, after each pause:',off); print('mute words:',[w['w'] for w in W if q[int(w['s']*100):int(w['e']*100)+1].mean()<.3])
