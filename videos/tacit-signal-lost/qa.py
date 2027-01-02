"""python3 qa.py <video>   finds areas of the picture that drop out or flash for 1-3 frames"""
import subprocess,sys,numpy as np
r=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf','scale=32:18:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout
a=np.frombuffer(r,np.uint8).reshape(-1,18,32).astype(np.int16); hits={}
for k in (1,2,3):
  for i in range(1,len(a)-k):
    b,c,m=a[i-1],a[i+k],a[i:i+k]
    bad=(np.abs(b-c)<7)&(np.abs(m-b).min(0)>16)
    if bad.sum()>=6: hits.setdefault(i,(k,int(bad.sum())))
print(len(a),'frames; suspects (frame: length, blocks):',hits)
