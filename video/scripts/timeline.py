# Builds src/timeline.json and out/captions.srt from the narration timings.
import json,math,re
B=60/115.05; T0=0.505; LEAD=0.6; TOTAL=180.0  # beat grid of the song
S=json.load(open('scripts/script.json')); out=[]; s=T0
for k,_ in S:
    W=json.load(open(f'public/vo/{k}.json'))
    out.append({"k":k,"start":s,"vo":round(s+LEAD,3),"words":W})
    s=round(T0+math.ceil((s+LEAD+W[-1][2]+0.7-T0)/B)*B,4)
for a,b in zip(out,out[1:]): a["end"]=b["start"]
out[-1]["end"]=TOTAL
json.dump({"fps":30,"total":TOTAL,"lead":LEAD,"scenes":out},open('src/timeline.json','w'))
for o in out: print(o["k"],o["start"],o["end"])
def ts(t): ms=round(t*1000); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
cues=[]
for o in out:
    cur=[]
    for w in o["words"]:
        cur.append(w); L=len(' '.join(x[0] for x in cur))
        if re.search(r'[.?]$',w[0]) or (L>46 and w[0][-1]==',') or L>60: cues.append((o["vo"]+cur[0][1],o["vo"]+cur[-1][2]+.15,' '.join(x[0] for x in cur))); cur=[]
    if cur: cues.append((o["vo"]+cur[0][1],o["vo"]+cur[-1][2]+.15,' '.join(x[0] for x in cur)))
open('out/captions.srt','w').write('\n'.join(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n' for i,(a,b,t) in enumerate(cues,1)))
