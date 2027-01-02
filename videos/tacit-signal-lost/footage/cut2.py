import sys,subprocess,numpy as np,cv2
src,ss,sp,n,out,mode=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]),sys.argv[5],sys.argv[6]; W,H=(1920,1080) if mode=='col' else (960,540); x0=int(sys.argv[7]) if len(sys.argv)>7 else 0
p=subprocess.Popen(['ffmpeg','-v','error','-ss',str(ss),'-i',src,'-vf',f'setpts=PTS/{sp},fps=30,scale={W}:{H}:flags=lanczos','-frames:v',str(n),'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
for i in range(n):
  b=p.stdout.read(W*H*3)
  if len(b)<W*H*3: print('short',out,i); break
  f=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)/255; g=f[...,1]-np.maximum(f[...,0],f[...,2])
  if i==0: ref=float(np.percentile(g[:60,:100],50))
  a=1-np.clip((g/ref-.06)/.4,0,1); a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3))),(0,0),.8); a[:,:x0]=0; f[...,1]=np.minimum(f[...,1],np.maximum(f[...,0],f[...,2]))
  if mode=='sil':
    lum=np.minimum(f.mean(2),.5); core=cv2.GaussianBlur(a,(0,0),5); rim=np.clip(a-np.roll(core,7,1),0,1)**1.3; rim2=np.clip(a-np.roll(core,-8,1),0,1)**1.6; o=np.zeros_like(f); base=lum**1.4*.13
    for c,(k,r,r2) in enumerate(((.55,.10,.20),(.75,.52,.14),(1,1,.12))): o[...,c]=base*k+rim*r*(.3+lum*1.2)*.95+rim2*r2*.5
    f=np.clip(o,0,1)
  cv2.imwrite(f'{out}/{i:03d}.webp',(np.dstack([f,a])*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
