# Builds src/timeline.json and out/captions.srt. Cuts sit on the song's beat; the Tessera reveal sits on its first drop.
import json,math,re
B=60/115.05; T0=0.505; BAR=4*B; DROP=T0+8*BAR
S=json.load(open('scripts/script.json')); out=[]; s=0.0
for i,(k,_) in enumerate(S):
    W=json.load(open(f'public/vo/{k}.json')); lead=.3 if i else .4
    if k=='intro': s=max(DROP,s) if s<=DROP+.01 else T0+math.ceil((s-T0)/BAR)*BAR
    out.append({"k":k,"start":round(s,4),"vo":round(s+lead,3),"words":W})
    e=s+lead+W[-1][2]; gap=.3 if k!='problem' else 1.3
    s=T0+math.ceil((e+gap-T0)/B)*B
e=out[-1]["vo"]+out[-1]["words"][-1][2]
bars=max(58,math.ceil((e+6.6-T0)/BAR)); total=round((T0+bars*BAR)*30)/30
for a,b in zip(out,out[1:]): a["end"]=b["start"]
out[-1]["end"]=total
json.dump({"fps":30,"total":total,"bars":bars,"scenes":out},open('src/timeline.json','w'))
for o in out: print(f'{o["k"]:8}{o["start"]:8.2f}{o["end"]:8.2f}  slack {o["end"]-o["vo"]-o["words"][-1][2]:.2f}')
def ts(t): ms=round(t*1000); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
cues=[]
for o in out:
    cur=[]
    for w in o["words"]:
        cur.append(w); t=' '.join(x[0] for x in cur)
        if (re.search(r'[.?]$',w[0]) and len(t)>14) or len(t)>54: cues.append((o["vo"]+cur[0][1],o["vo"]+cur[-1][2]+.15,t)); cur=[]
    if cur: cues.append((o["vo"]+cur[0][1],o["vo"]+cur[-1][2]+.15,' '.join(x[0] for x in cur)))
open('out/captions.srt','w').write('\n'.join(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n' for i,(a,b,t) in enumerate(cues,1)))
