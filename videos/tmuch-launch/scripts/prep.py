import cv2,numpy as np
h=cv2.imread('pub/home.png');H,W=h.shape[:2]
m=np.zeros((H,W),np.uint8)
for r in range(6):
  for c in range(4):
    x=98+296*c;y=252+320*r
    m[y-46:y+278,max(0,x-40):min(W,x+262)]=255
m[:240]=0
# smooth harmonic fill at low res (background is already a heavy blur)
s=8;hs=cv2.resize(h,(W//s,H//s),interpolation=cv2.INTER_AREA).astype(np.float32);ms=cv2.resize(cv2.dilate(m,np.ones((17,17))),(W//s,H//s),interpolation=cv2.INTER_NEAREST)>0
f=hs.copy();
init=cv2.inpaint(hs.astype(np.uint8),ms.astype(np.uint8)*255,5,cv2.INPAINT_TELEA).astype(np.float32);f[ms]=init[ms]
for i in range(4000):
  g=cv2.blur(f,(3,3));f[ms]=g[ms]
F=cv2.resize(f,(W,H),interpolation=cv2.INTER_CUBIC)
a=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),4)[...,None]
a=np.maximum(a,(m>0)[...,None])
bg=np.clip(h*(1-a)+F*a,0,255).astype(np.uint8);cv2.imwrite('pub/homebg.png',bg)
ic=h[1852:2056,98:302].copy();ic[:50,102:]=ic[:50,:102][:,::-1]
cv2.imwrite('pub/tg.png',ic)
l=cv2.imread('pub/lock.png');b=cv2.GaussianBlur(cv2.resize(l,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),11);cv2.imwrite('pub/lockblur.png',b)
