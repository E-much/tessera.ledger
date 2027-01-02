import sys,subprocess,numpy as np,cv2
src,ss,n,out,mode=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]
W,H=1920,1080
p=subprocess.Popen(['ffmpeg','-v','error','-ss',str(ss),'-i',src,'-vf',f'fps=30,scale={W}:{H}:flags=lanczos','-frames:v',str(n),'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
ref=None
for i in range(n):
  b=p.stdout.read(W*H*3)
  if len(b)<W*H*3: break
  f=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)/255
  g=f[...,1]-np.maximum(f[...,0],f[...,2])
  if ref is None:
    ref=float(np.percentile(g[:200,:300],50)); print(src,'bg green',round(ref,3),flush=True)
  a=1-np.clip((g/ref-.12)/(.62-.12),0,1)
  a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3))),(0,0),.9)
  f[...,1]=np.minimum(f[...,1],np.maximum(f[...,0],f[...,2]))
  if mode=='sil':  # dark figure with a warm rim light from the right, body barely visible
    lum=f.mean(2); core=cv2.GaussianBlur(a,(0,0),9); rim=np.clip(a-np.roll(core,14,1),0,1)**1.3; rim2=np.clip(a-np.roll(core,-16,1),0,1)**1.6
    o=np.zeros_like(f); base=lum**1.25*.20
    for c,(k,r,r2) in enumerate(((.55,.10,.20),(.75,.52,.14),(1,1,.12))): o[...,c]=base*k+rim*r*(.25+lum*1.6)*.95+rim2*r2*.5
    f=np.clip(o,0,1)
  cv2.imwrite(f'{out}/{i:03d}.png',(np.dstack([f,a])*255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,2])
