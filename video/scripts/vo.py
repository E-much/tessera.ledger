import json,base64,urllib.request,os,sys
V='JBFqnCBsd6RMkjVDRZzb'; S=json.load(open('scripts/script.json'))
print('chars',sum(len(t) for _,t in S),'words',sum(len(t.split()) for _,t in S))
only=sys.argv[1:]
for i,(k,t) in enumerate(S):
    if (only and k not in only) or (not only and os.path.exists(f'public/vo/{k}.json')): continue
    b={"text":t,"model_id":"eleven_multilingual_v2","seed":7,"voice_settings":{"stability":0.5,"similarity_boost":0.75,"style":0.15,"speed":0.97}}
    if i: b["previous_text"]=S[i-1][1]
    if i<len(S)-1: b["next_text"]=S[i+1][1]
    r=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{V}/with-timestamps?output_format=mp3_44100_128',json.dumps(b).encode(),{'Content-Type':'application/json'})
    try: d=json.load(urllib.request.urlopen(r,timeout=120))
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:400]); break
    open(f'public/vo/{k}.mp3','wb').write(base64.b64decode(d['audio_base64']))
    a=d['alignment'];W=[];w='';s=None
    for c,x,y in zip(a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']):
        if c.isspace():
            if w: W.append([w,round(s,3),round(e_,3)]); w=''
        else:
            if not w: s=x
            w+=c; e_=y
    if w: W.append([w,round(s,3),round(e_,3)])
    json.dump(W,open(f'public/vo/{k}.json','w')); print(k,W[-1][2])
