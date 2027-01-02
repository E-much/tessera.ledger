import cv2,numpy as np,subprocess,sys
from scipy.signal import savgol_filter
d=np.load('quad.npz'); Q=np.apply_along_axis(lambda v:savgol_filter(v,15,2),0,d['Q'])*2
W,H=1920,1080; room=cv2.imread('room.png').astype(np.float32)/255
U='../tacit-unwatched/public/app/'
wal=cv2.imread('wallet.png'); tac=cv2.imread(U+'send-0.png')
fit=lambda i:cv2.resize(i[:int(i.shape[1]*2.04)] if i.shape[0]>=i.shape[1]*2.04 else i,(1020,2080),interpolation=cv2.INTER_AREA).astype(np.float32)/255
wal,tac=fit(wal),fit(tac)
def run(out,a,n,view,screen,src='28300.mp4'):
  p=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-vf',f"fps=30,scale={W}:{H},select='between(n,{a},{a+n-1})'",'-fps_mode','vfr','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
  for i in range(n):
    f=np.frombuffer(p.stdout.read(W*H*3),np.uint8).reshape(H,W,3).astype(np.float32)/255; q=Q[a+i]; TL,TR,BL=q[:2],q[2:4],q[4:]; BR=TR+BL-TL
    cx,cy,z=view(i); M=np.array([[z,0,W/2-cx*z],[0,z,H/2-cy*z]],np.float32); g=f[...,1]-np.maximum(f[...,0],f[...,2]); al=1-np.clip((g/.72-.05)/.33,0,1)
    m=TL+(TR-TL)*.5+(BL-TL)*.17; cv2.circle(al,tuple(int(v) for v in m),46,0,-1) if True else 0
    f2=f.copy(); f2[...,1]=np.minimum(f[...,1],np.maximum(f[...,0],f[...,2])*1.02)
    F=cv2.warpAffine(f2,M,(W,H),flags=cv2.INTER_CUBIC); A=cv2.warpAffine(al,M,(W,H),flags=cv2.INTER_LINEAR); A=cv2.GaussianBlur(A,(0,0),.5*z)[...,None]
    c=(TL+BR)/2; quad=np.array([(p_-c)*1.02+c for p_ in (TL,TR,BR,BL)])@M[:,:2].T+M[:,2]; s=screen(i); h,w=s.shape[:2]
    X=cv2.getPerspectiveTransform(np.array([[0,0],[w,0],[w,h],[0,h]],np.float32),quad.astype(np.float32)); S=cv2.warpPerspective(s,X,(W,H),flags=cv2.INTER_AREA); K=cv2.warpPerspective(np.ones((h,w),np.float32),X,(W,H))[...,None]
    R=cv2.warpAffine(room,np.array([[1.1,0,-96-i*.25],[0,1.1,-54]],np.float32),(W,H)); o=F*A+(1-A)*(S*K*.96+R*(1-K)); cv2.imwrite(f'{out}/{i+1:03d}.jpg',np.clip(o*255,0,255).astype(np.uint8),[1,93])
P=sys.argv[1]; k=sys.argv[2]
if k=='bal': run(P+'/bal2',95,70,lambda i:(800+i*.2,400,1.75),lambda i:wal)
if k=='open':
  T=42
  def sc(i):
    if i<T: return wal
    u=min(1,(i-T)/7); u=1-(1-u)**3; o=wal*(1-u*.9); h,w=o.shape[:2]; k=.25+.75*u; t=cv2.resize(tac,(int(w*k),int(h*k))); y,x=(h-t.shape[0])//2,(w-t.shape[1])//2; o=o.copy(); o[y:y+t.shape[0],x:x+t.shape[1]]=t; return o
  run(P+'/open2',150,125,lambda i:(880,430,1.55),sc)
if k=='news':
  e=lambda x:x*x*(3-2*x)
  run(P+'/nphone',75,118,lambda i:(790+10*i/118,262+e(min(1,max(0,(i-52)/34)))*215,3.1),lambda i:wal)
