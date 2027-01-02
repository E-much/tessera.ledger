import cv2,numpy as np,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
A='audio/'
def frames(f,x,y,w,h): r=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale=1920:1080,crop={w}:{h}:{x}:{y},fps=30','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; return np.frombuffer(r,np.uint8).reshape(-1,h,w,3)
def open_(f,x,y,t0,nose,mouth):
  F=frames(f,x,y,700,620); n0=int(t0*30); nx,ny,nw,nh=nose; T=F[n0][ny:ny+nh,nx:nx+nw]; o=[];s=[]
  for im in F:
    r=cv2.matchTemplate(im,T,cv2.TM_CCOEFF_NORMED); _,v,_,(a,b)=cv2.minMaxLoc(r); dx,dy=a-nx,b-ny; mx,my,mw,mh=mouth; p=im[max(0,my+dy):my+dy+mh,max(0,mx+dx):mx+dx+mw].astype(np.float32)
    if p.size<100: o.append(np.nan);s.append(0);continue
    hsv=cv2.cvtColor(p.astype(np.uint8),cv2.COLOR_BGR2HSV); lum=p.mean(2); inner=(lum<45)|((hsv[...,1]<75)&(lum>95)); o.append(inner.mean());s.append(v)
  return np.array(o),np.array(s)
def env(n):
  r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',A+n,'-af','highpass=f=250,lowpass=f=3500','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32); k=len(r)//533; e=np.sqrt((r[:k*533].reshape(k,533)**2).mean(1)); return np.convolve(e**.6,[.25,.5,.25],'same')
def best(o,s,e,a,b):
  q=e[int(a*30):int(b*30)]; R=[]
  for sp in (.9,1,1.1,1.2):
    for i in range(0,int(len(o)-len(q)*sp-2)):
      t=i+np.arange(len(q))*sp; z=np.interp(t,np.arange(len(o)),o)
      if s[i:int(t[-1])+1].min()<.55 or not np.isfinite(z).all(): continue
      z=np.convolve(z,[.25,.5,.25],'same'); R.append((np.corrcoef(z,q)[0,1],round(i/30,2),sp))
  R.sort(reverse=True); return [(round(float(r[0]),2),r[1],r[2]) for r in R[:3]]
if __name__=='__main__':
  W=open_('../gd/stock/28293.mp4',620,0,8,(350,270,130,90),(350,370,140,90)); M=open_('28287.mp4',700,0,2,(200,255,130,80),(215,350,110,70)); np.save('W.npy',W); np.save('M.npy',M)
  print('track',np.percentile(W[1],[5,50]),np.percentile(M[1],[5,50]),'open',np.round(np.nanpercentile(W[0],[5,50,95]),2),np.round(np.nanpercentile(M[0],[5,50,95]),2))
  e=env('news-f1.wav'); g=env('news-f2.wav'); m=env('news-m1.wav')
  for nm,o,x,a,b in (('f1 open',W,e,0,1.5),('f1 open+crypto',W,e,0,3.1),('f2 true',W,g,0,1.6),('m1 bank',M,m,0,1.7),('m1 dont',M,m,3.3,4.8),('m1 doctor',M,m,1.6,3.2)): print(nm,best(*o,x,a,b))
