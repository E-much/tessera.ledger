# Finds one-frame glitches: a frame that differs from both neighbours while the neighbours match each other. usage: flash.py video.mp4
import subprocess,sys,numpy as np
w,h=192,108; r=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf',f'scale={w}:{h},format=gray','-f','rawvideo','-'],capture_output=True).stdout
a=np.frombuffer(r,np.uint8).reshape(-1,h,w).astype(np.float32); n=len(a); print(n,'frames')
d=np.array([0]+[np.abs(a[i]-a[i-1]).mean() for i in range(1,n)]); bad=[]
for g in (1,2,3):                       # calm, jump, jump back to the same picture, calm
    for i in range(3,n-g-2):
        calm=max(d[i-2],d[i-1],d[i+g+1],.15)
        if d[i]>4*calm and d[i+g]>4*calm and np.abs(a[i+g]-a[i-1]).mean()<.35*d[i]: bad.append((i,g,round(float(d[i]),2)))
print('suspect frames:',[(f'{i/30:.2f}s',g,m) for i,g,m in bad] or 'none')
print('black/blank frames:',[f'{i/30:.2f}' for i in range(n) if a[i].std()<1.5][:20])
