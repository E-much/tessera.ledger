# Cuts the voice take into scenes, spaces it to exactly 2:00 and writes src/timeline.json (scene times + word timings).
import json,re,math
V=json.load(open('voice/voice-jessica-words.json'))  # measured by scripts/align.py
ids='hook ticket sale newjob clock paid late answers end'.split(); gaps=[.7,1.1,1.1,2.3,1.1,1.6,2.3,2.3,1.3]
txt=[re.sub(r'^\d\. \*\*.*?\*\* ','',l) for l in open('SCRIPT.md').read().split('\n') if re.match(r'\d\. ',l)]; p=0; scenes=[]; words=[]; t=0
for k,(i,x) in enumerate(zip(ids,txt)):
    w=V[p:p+len(x.split())]; assert [a['w'] for a in w]==x.split(); p+=len(w); src0=max(0,w[0]['s']-.06); src1=w[-1]['e']+.16; start=t+gaps[k]
    scenes.append(dict(id=i,voice=round(start,3),src=[round(src0,3),round(src1,3)]))
    for a in w: words.append(dict(w=a['w'],s=round(start+a['s']-src0,3),e=round(start+a['e']-src0,3),sc=k))
    t=start+src1-src0
print('voice ends',round(t,2)); at=[0]+[round(s['voice']-.35,3) for s in scenes[1:]]
for s,a in zip(scenes,at): s['at']=a
def cue(sc,word,n=0,off=0):
    k=ids.index(sc); return round([w['s'] for w in words if w['sc']==k and w['w'].lower().strip('.,?')==word][n]-scenes[k]['at']+off,3)
D={s['id']:round((scenes[i+1]['at'] if i<8 else 120)-s['at'],3) for i,s in enumerate(scenes)}
B=60/104
ev=dict(hook=dict(note=cue('hook','share',0,.1),row=cue('hook','token',1),c0=cue('hook','worthless',0,-.15),c1=cue('hook','stop',0,-.15),c2=cue('hook','nobody',0,-.15),away=cue('hook','all',0),zoom=D['hook']-1.9),
 ticket=dict(coats=cue('ticket','shares'),tick=cue('ticket','token'),own=cue('ticket','own'),contract=cue('ticket','contract'),slice=cue('ticket','slice')),
 sale=dict(b0=cue('sale','selling',0,-.5),b1=cue('sale','selling',0,.35),b2=cue('sale','starts',0,.6),all=cue('sale','all'),cash=cue('sale','cash'),dome=cue('sale','nobody',0,-.45),tag=cue('sale','t-spacex',0,-.35),down=cue('sale','claims'),asof=cue('sale','as',2),part=cue('sale','part'),out=D['sale']-2.35,l0=D['sale']-1.75,l1=D['sale']-1.3,l2=D['sale']-.8),
 newjob=dict(coins=cue('newjob','all'),flip=cue('newjob','cash',0,-.1),share=cue('newjob','share'),how=cue('newjob','how'),got=cue('newjob','received')),
 clock=dict(num=cue('clock','90',0,-.35),open=cue('clock','open',1,-.1),num2=cue('clock','90',1,-.3)),
 paid=dict(touch=cue('paid','claim',0,-.3),burn=cue('paid','gets',0,-.1),home=cue('paid','existing',0,.75),usdc=cue('paid','usdc'),usdt=cue('paid','usdt'),pick=cue('paid','picks')),
 late=dict(c0=.35,zero=cue('late','days',0,.45),slam=cue('late',"can't",0,.05),tick=cue('late','token',0,-.35),frame=cue('late','issuer',0,.1)),
 answers=dict(s0=cue('answers','not'),s1=cue('answers','yeah'),s2=cue('answers','2.2')),
 end=dict(slot=cue('end','start'),card=cue('end','tessera')))
at={s['id']:s['at'] for s in scenes}; flip=at['newjob']+ev['newjob']['flip']
for k in ('s0','s1','s2'): g=at['answers']+ev['answers'][k]; ev['answers'][k]=round(flip+math.ceil((g-.08-flip)/B)*B-at['answers'],3)  # stamps land on the beat
json.dump(dict(duration=120,voiceEnd=round(t,3),scenes=scenes,words=words,ev=ev,D=D),open('src/timeline.json','w'))
print(at, json.dumps(ev))
