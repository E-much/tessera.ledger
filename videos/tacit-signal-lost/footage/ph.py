import cv2,numpy as np,subprocess,sys
from scipy.signal import savgol_filter
W,H=1920,1080
r=subprocess.run(['ffmpeg','-v','error','-i','28300.mp4','-vf','fps=30,scale=960:540','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
F=np.frombuffer(r,np.uint8).reshape(-1,540,960,3); Q=[];A=[]
for f in F:
  g=f.astype(np.int16); m=((g[...,1]-np.maximum(g[...,0],g[...,2]))>60).astype(np.uint8); n,l,s,c=cv2.connectedComponentsWithStats(m,connectivity=4)
  best=None
  for i in range(1,n):
    x,y,w,h,a=s[i]
    if x>2 and y>2 and x+w<958 and y+h<538 and a>800 and (best is None or a>best[0]): best=(a,i)
  if best is None: Q.append([np.nan]*6);A.append(0);continue
  ys,xs=np.where(l==best[1]); p=np.stack([xs,ys],1).astype(float); TL=p[np.argmin(p.sum(1))]; TR=p[np.argmax(p[:,0]-p[:,1])]; BL=p[np.argmin(p[:,0]-p[:,1])]; Q.append([*TL,*TR,*BL]); A.append(best[0])
Q=np.array(Q);A=np.array(A); np.savez('quad.npz',Q=Q,A=A); print(len(F)); 
for i in range(0,len(F),10): print(i,A[i],np.round(Q[i]).tolist())
