# Real word times for the voice take: speech-recogniser times (argv 1: [{w,s,e}]) matched to the script, then snapped to the measured pauses.
import json,re,sys,subprocess,difflib,numpy as np
R=16000; v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voice/voice-jessica.mp3','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
h=160; q=20*np.log10(np.sqrt((v[:len(v)//h*h].reshape(-1,h)**2).mean(1))+1e-9)<-42; sil=[]; i=0
while i<len(q):
    j=i
    while j<len(q) and q[j]: j+=1
    if j-i>=10: sil.append((i/100,j/100))
    i=max(j,i+1)
W=[w for l in open('SCRIPT.md').read().split('\n') if re.match(r'\d\. ',l) for w in re.sub(r'^\d\. \*\*.*?\*\* ','',l).split()]
n=lambda s: re.sub(r'[^a-z0-9]','',s.lower().replace('ninety','90')); A=[a for a in json.load(open(sys.argv[1])) if n(a['w'])]; T=[None]*len(W)
for tag,a,b,c,d in difflib.SequenceMatcher(None,[n(w) for w in W],[n(a['w']) for a in A],False).get_opcodes():
    if tag=='equal':
        for k in range(b-a): T[a+k]=[A[c+k]['s'],A[c+k]['e']]
    elif d>c and b>a:
        s,e=A[c]['s'],A[d-1]['e']; L=[len(w) for w in W[a:b]]; t=s; print('differs:',W[a:b],'heard',[x['w'] for x in A[c:d]])
        for k in range(a,b): u=(e-s)*L[k-a]/sum(L); T[k]=[t,t+u]; t+=u
assert all(T),[W[i] for i,t in enumerate(T) if not t]
stops=[i for i in range(len(W)-1) if re.search(r'[.,?]$',W[i])]
for a,b in sil:
    c=(a+b)/2; k=min(range(len(W)-1),key=lambda i:abs((T[i][1]+T[i+1][0])/2-c)-(.25 if i in stops else 0))
    if abs((T[k][1]+T[k+1][0])/2-c)<.5 and (b-a>=.12 or k in stops): T[k][1]=a+.01; T[k+1][0]=b-.01
for i in range(len(T)):
    if i: T[i][0]=max(T[i][0],T[i-1][0]+.04)
    T[i][1]=max(T[i][1],T[i][0]+.05)
    if i+1<len(T): T[i][1]=min(T[i][1],max(T[i+1][0],T[i][0]+.05))
json.dump([dict(w=w,s=round(float(t[0]),3),e=round(float(t[1]),3)) for w,t in zip(W,T)],open('voice/voice-jessica-words.json','w'))
short=[(w,round(t[0],2),round(t[1]-t[0],2)) for w,t in zip(W,T) if t[1]-t[0]<.07]; print(len(W),'words; very short:',short)
import collections; mute=[(w,round(t[0],2)) for w,t in zip(W,T) if q[int(t[0]*100):max(int(t[0]*100)+4,int(t[1]*100))].mean()>.6]; print('no voice under:',mute)
