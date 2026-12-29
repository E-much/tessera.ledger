# python3 scripts/voice.py NAME VOICE_ID -> build/voice-NAME.mp3 + character timings (the proxy adds the API key)
import sys,re,json,base64,subprocess
name,vid=sys.argv[1:]; t=[re.sub(r'^\d\. \*\*.*?\*\* ','',l) for l in open('SCRIPT.md').read().split('\n') if re.match(r'\d\. ',l)]
b=json.dumps({"text":"\n\n".join(t),"model_id":"eleven_v3","voice_settings":{"stability":.5,"similarity_boost":.8}})
o=subprocess.run(['curl','-sS','-X','POST',f'https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128','-H','content-type: application/json','-d',b],capture_output=True,text=True).stdout
d=json.loads(o)
if 'audio_base64' not in d: sys.exit(f'{name}: {o[:400]}')
open(f'build/voice-{name}.mp3','wb').write(base64.b64decode(d.pop('audio_base64'))); json.dump(d,open(f'build/voice-{name}.json','w'))
a=d['alignment']; s=''.join(a['characters']); p=0; r=[]
for x in t: i=s.find(x[:25],p); r.append(round(a['character_start_times_seconds'][i],1)); p=i+1
print(name,'total',round(a['character_end_times_seconds'][-1],1),'scene starts',r)
