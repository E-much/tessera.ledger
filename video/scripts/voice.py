# Joins the owner's recordings. Every um, yeah and natural pause stays (owner: "that's my human tone"); only dead air is trimmed. Writes out/voice.wav and src/timeline.json
import json,subprocess,numpy as np,wave
SR=48000; B=60/115.05; BAR=4*B
# fillers stay in the audio; they are only flagged so scene timing can count the other words
FILL={3:['um','yeah'],4:['um'],5:['um'],6:['um'],7:['um','yeah'],8:['um']}
CUT={6:[(7,22)],7:[('just',0,'ago',0)]}          # inaccurate asides
FIX={'cowshit':'Kalshi','tesseract':'Tessera','gwan':"gwan",'fully':'only'}
HOLD={}                                         # extra silence (s) before a word: {(clip, index): seconds}
START=.75; GAP=.95                              # first word; pause between clips
norm=lambda s:s.lower().strip('.,?! ').replace('...','')
def words(c): return [w for w in json.load(open(f'voice/Ifo_{c}.json'))['words'] if w['type']=='word']
def load(c):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'voice/Ifo_{c}.m4a','-af','highpass=f=75,afftdn=nr=10:nf=-45,acompressor=threshold=-22dB:ratio=2.6:attack=8:release=140,loudnorm=I=-17:TP=-2:LRA=7','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True); return np.frombuffer(r.stdout,np.float32).copy()
def main(hold=HOLD,write=True):
    out=np.zeros(SR*200); t=START; clips=[]
    for c in range(3,9):
        w=words(c); keep=[True]*len(w)
        for r in CUT.get(c,[]):
            a,b=(r if len(r)==2 else (next(i for i,x in enumerate(w) if norm(x['text'])==r[0]),max(i for i,x in enumerate(w) if norm(x['text'])==r[2])))
            for i in range(a,b+1): keep[i]=False
        x=load(c); K=[i for i in range(len(w)) if keep[i]]; runs=[[K[0]]]
        for p,q in zip(K,K[1:]):
            g=w[q]['start']-w[p]['end']
            if q==p+1 and g<=.6 and (c,q) not in hold: runs[-1].append(q)
            else: runs.append([q])
        ws=[]
        for j,r in enumerate(runs):
            a,b=w[r[0]]['start'],w[r[-1]]['end']
            pa=min(.07,max(0,(a-(w[r[0]-1]['end'] if r[0] else 0))/2)); nb=w[r[-1]+1]['start'] if r[-1]+1<len(w) else b+.4; pb=min(.14,max(.0,(nb-b)/2))
            if j: 
                s=w[runs[j-1][-1]]['text'][-1]; joined=runs[j-1][-1]+1==r[0]; t+=(.62 if joined else .40 if s in '.?!' else .10)+hold.get((c,r[0]),0)
            i0,i1=int((a-pa)*SR),int((b+pb)*SR); seg=x[i0:i1].copy(); n=int(.018*SR); f=np.linspace(0,1,n); seg[:n]*=f; seg[-n:]*=f[::-1]
            o=int((t-pa)*SR); out[o:o+len(seg)]+=seg
            for i in r: ws.append([FIX.get(norm(w[i]['text']),w[i]['text'].strip('.,?!'))+w[i]['text'][len(w[i]['text'].rstrip('.,?!')):],round(t+w[i]['start']-a,3),round(t+w[i]['end']-a,3),int((norm(w[i]['text']) in FILL[c] and not (c==6 and i<3)) or w[i]['text'].startswith('So..'))])
            t+=b-a
        clips.append({'k':f'c{c}','words':ws}); t+=GAP
    return out,clips,t-GAP
if __name__=='__main__':
    # breathing room: before "and that's how", before the reveal, after it (logo), after "T-tokens", before "Well, no"
    idx=lambda c,p,n=0:[i for i,x in enumerate(words(c)) if norm(x['text'])==p][n]
    hold={(4,idx(4,'and',1)):.35,(4,idx(4,'tessera')):.35,(4,idx(4,'so')):2.5,(4,idx(4,'so',1)):.7,(5,idx(5,'well')):.3,(7,idx(7,'you',2)):.25,(7,idx(7,'and',1)):.2,(7,idx(7,'if')):.2}
    out,clips,end=main(hold)
    for c in clips:
        for w in c['words']:
            if c['k']=='c6' and w[0]=='it,' : w[0]='it.'
    drop=next(w[1] for w in clips[1]['words'] if w[0]=='Tessera.')
    n=int(np.ceil((end+11.2-drop)/BAR))+1; total=round((drop+n*BAR)*30)/30
    with wave.open('out/voice.wav','wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(out[:int(total*SR)],-1,1)*32767).astype('<i2').tobytes())
    json.dump({'fps':30,'total':total,'drop':drop,'barsAfterDrop':n,'scenes':clips,'voiceEnd':end},open('src/timeline.json','w'))
    print('drop',drop,'voice ends',round(end,2),'total',round(total,2))
    for c in clips: print(c['k'],' '.join(f'{i}:{x[0]}@{x[1]:.1f}' for i,x in enumerate(y for y in c['words'] if not y[3])),'| kept:',' '.join(x[0] for x in c['words'] if x[3]))
    ts=lambda t:f'{int(t//3600):02}:{int(t//60%60):02}:{int(t%60):02},{int(round(t%1*1000))%1000:03}'
    cues=[]
    for c in clips:
        cur=[]
        for w in [x for x in c['words'] if norm(x[0])!='um']:
            cur.append(w); L=len(' '.join(x[0] for x in cur))
            if (w[0][-1] in '.?' and L>8) or (w[0][-1]==',' and L>30) or L>44: cues.append(cur); cur=[]
        if cur: cues.append(cur)
    open('out/captions.srt','w').write('\n'.join(f"{i}\n{ts(c[0][1])} --> {ts(c[-1][2]+.12)}\n{' '.join(x[0] for x in c)}\n" for i,c in enumerate(cues,1)))
