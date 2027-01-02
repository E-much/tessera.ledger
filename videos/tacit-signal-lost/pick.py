import sys,glob,re,json,numpy as np,librosa; from asr import W,L
WANT=dict(b="they know what you own they know who you paid",d="and you never even notice until one day you open tacit and every screen goes dark",f="this is tacit private money for bitcoin and ethereum",g="pick a coin pick an amount and send it",h="nobody sees how much nobody sees who",i="your money private and never idle its time to go quiet")
SP=dict(b=[5,5],d=[5,6,5],f=[3,2,4],g=[3,3,3],h=[4,3],i=[3,3,5]); R={}
ONLY=sys.argv[1]; R=json.load(open('pick.json')) if glob.glob('pick.json') else {}
for k in ONLY:
  R[k]=[]
  for f in sorted(glob.glob(f'r2/{k}[0-9].wav')):
    x=L(f); 
    if len(x)<16000: continue
    ws=[w for s in W.transcribe(np.pad(x,(0,8000)),word_timestamps=True,condition_on_previous_text=False)[0] for w in s.words]; t=[re.sub(r'[^a-z]','',w.word.lower()) for w in ws]; ok=' '.join(t)==WANT[k]
    g,v,_=librosa.pyin(x,fmin=60,fmax=260,sr=16000,hop_length=320); hz=float(np.nanmedian(g[v])); cut=[]
    if ok:
      n=0
      for c in SP[k][:-1]: n+=c; cut.append([ws[n-1].end,ws[n].start])
    print(f,round(hz),round(len(x)/16000,1),'OK' if ok else ' '.join(t),round(min(w.probability for w in ws),2),flush=True)
    if ok: R.setdefault(k,[]).append([hz,f,cut,len(x)/16000])
import fcntl
with open('lock','w') as l:
  fcntl.flock(l,2); Q=json.load(open('pick.json')) if glob.glob('pick.json') else {}
  for k in ONLY: Q[k]=sorted(R[k])
  json.dump(Q,open('pick.json','w'))
