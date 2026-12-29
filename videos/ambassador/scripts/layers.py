"""Cut an X profile screenshot (1290x2796, light mode) into clean dark-mode layers."""
import sys, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
src=Image.open(sys.argv[1]).convert('RGB'); out='assets/'
random.seed(4); W=1290
# ---------- banner ----------
b=src.crop((0,0,W,515)); A=np.asarray(b)
def tile(x0,y0,x1,y1):
    p=A[y0:y1,x0:x1]; p=np.concatenate([p,p[:,::-1]],1); p=np.concatenate([p,p[::-1]],0)
    r=np.tile(p,(515//p.shape[0]+1,W//p.shape[1]+1,1))[:515,:W]; return Image.fromarray(r)
rng=np.random.default_rng(3)
def sky():  # flat sky per row, matched to the real banner, plus fine grain
    lum=np.asarray(b.convert('L')).astype(float); med=np.array([np.median(r[r<40]) for r in lum])
    med=np.convolve(np.pad(med,20,'edge'),np.ones(41)/41,'valid')
    g=med[:,None]+rng.normal(0,.8,(515,W)); return Image.fromarray(np.repeat(np.clip(g,0,255).astype('uint8')[...,None],3,2))
night=sky(); paper=tile(400,130,480,220)
def paint(tex,draw,soft=0):
    m=Image.new('L',(W*3,515*3),0); draw(ImageDraw.Draw(m)); m=m.resize((W,515),Image.LANCZOS)
    if soft: m=m.filter(ImageFilter.GaussianBlur(soft))
    b.paste(tex,(0,0),m)
s3=lambda pts:[(x*3,y*3) for x,y in pts]
def circ(d,cx,cy,r,f): d.ellipse([(cx-r)*3,(cy-r)*3,(cx+r)*3,(cy+r)*3],fill=f)
paint(night,lambda d:d.rectangle([30*3,36*3,323*3,139*3],fill=255),3)
paint(night,lambda d:d.rectangle([34*3,125*3,186*3,156*3],fill=255),3)
paint(night,lambda d:d.rectangle([870*3,30*3,1256*3,330*3],fill=255),6)
# moon: outer circle fitted to the visible edge, inner circle through both tips
def c3(p,q,r):
    M=np.array([[2*(q[0]-p[0]),2*(q[1]-p[1])],[2*(r[0]-p[0]),2*(r[1]-p[1])]],float)
    v=np.array([q[0]**2+q[1]**2-p[0]**2-p[1]**2,r[0]**2+r[1]**2-p[0]**2-p[1]**2],float)
    c=np.linalg.solve(M,v); return c[0],c[1],float(np.hypot(c[0]-p[0],c[1]-p[1]))
ix,iy,ir=c3((986,43),(936,130),(1135,125)); print('inner',ix,iy,ir)
def moon(d): circ(d,1018,165,125,255); circ(d,ix,iy,ir,0)
lit=paper.point(lambda v:min(255,int(v*1.09)))
paint(lit,moon)
# cloud lobe that sat under the back button
paint(night,lambda d:circ(d,115,243,70,255))
def lobe(d):
    d.polygon(s3([(40,300),(62,276),(80,252),(100,236),(118,222),(134,206),(152,192),(176,184),(200,200),(200,312),(110,316),(60,322),(40,312)]),fill=255)
    for c in [(72,284,24),(100,254,26),(134,222,27),(164,204,22)]: circ(d,*c,255)
m=Image.new('L',(W*3,1545),0); lobe(ImageDraw.Draw(m)); m=m.resize((W,515),Image.LANCZOS)
cm=Image.new('L',(W,515),0); ImageDraw.Draw(cm).ellipse([45,173,185,313],fill=255)
b.paste(lit,(0,0),Image.fromarray(np.minimum(np.asarray(m),np.asarray(cm))))
b=b.resize((W*2,1030),Image.LANCZOS); d=ImageDraw.Draw(b)
d.line([(200,560),(226,530),(262,520),(292,532)],fill=(18,18,18),width=6,joint='curve')
d.line([(300,470),(322,452),(350,452)],fill=(18,18,18),width=5,joint='curve')
b=b.resize((W,515),Image.LANCZOS)
for x,y,r in [(72,66,2),(238,96,2.5),(1105,80,2),(1200,250,2.5)]:
    ImageDraw.Draw(b).ellipse([x-r,y-r,x+r,y+r],fill=(225,225,225))
b.save(out+'banner.png')
# ---------- avatar ----------
a=src.crop((29,482,265,718)).convert('L').resize((944,944),Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2))
v=np.asarray(a).astype(float); v=np.clip((v-128)*2.6+128,0,255)
v=v[24:-24,24:-24]; Image.fromarray(v.astype('uint8')).save(out+'avatar.png')
# ---------- text rows: white page -> transparent, recoloured for dark mode ----------
def txt(name,box,col):
    g=np.asarray(src.crop(box).convert('L')).astype(float); lo=np.percentile(g,.5)
    al=np.clip((250-g)/(250-lo),0,1); im=np.zeros(g.shape+(4,),'uint8'); im[...,:3]=col; im[...,3]=(al*255)
    Image.fromarray(im).save(out+name+'.png')
def colour(name,box,extra=[]):
    c=src.crop(box).convert('RGB'); w,h=c.size; f=c.copy()
    for p in [(0,0),(w-1,0),(0,h-1),(w-1,h-1)]+extra: ImageDraw.floodfill(f,p,(255,0,255),thresh=40)
    k=np.all(np.asarray(f)==(255,0,255),-1)
    al=Image.fromarray(((~k)*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))
    c.putalpha(al); c.save(out+name+'.png')
WH,GR=(231,233,234),(113,118,123)
txt('name',(24,764,408,846),WH); colour('check',(418,774,478,834))
txt('handle',(24,856,312,912),GR)
txt('bio',(24,956,1106,1014),WH); colour('emoji',(1112,958,1180,1012),[(33,24)])
txt('creator',(138,1040,780,1092),GR); src.crop((29,1043,73,1087)).save(out+'chip1.png'); src.crop((79,1043,115,1087)).save(out+'chip2.png')
txt('loc',(24,1116,196,1170),GR); txt('joined',(24,1194,566,1246),GR)
txt('n1',(24,1284,105,1336),WH); txt('l1',(110,1284,316,1336),GR)
txt('n2',(338,1284,422,1336),WH); txt('l2',(426,1284,632,1336),GR)
# contact sheet
S=Image.new('RGB',(1290,1500),(0,0,0)); S.paste(b,(0,0)); y=530
S.paste(Image.open(out+'avatar.png').resize((300,300)),(980,540))
for n in 'name check handle bio emoji chip1 chip2 creator loc joined n1 l1 n2 l2'.split():
    i=Image.open(out+n+'.png').convert('RGBA'); S.paste(i,(5,y),i); y+=i.height+6
S.save(sys.argv[2])
