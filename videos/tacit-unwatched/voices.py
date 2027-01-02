import glob,json,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
d=glob.glob('/root/.cache/huggingface/hub/models--fastrtc--kokoro-onnx/snapshots/*/')[0]
k=Kokoro(d+'kokoro-v1.0.onnx',d+'voices-v1.0.bin')
N,F,M=('am_onyx',.9,-2.2),('af_bella',1.05,0),('am_michael',1.04,-.8)
L=[('a1',N,"Your every payment,"),('a2',N,"every balance,"),('a3',N,"every move, is being watched."),('a4',N,"Why?"),('a5',N,"To follow you."),('a6',N,"To know exactly what you own."),('a7',N,"Strangers, reading your wallet."),('a8',N,"Balances show."),('a9',N,"Links get made."),('b1',N,"You get exposed."),
('f1',F,"In the headlines tonight: crypto wallets are wide open. Anyone with your address can see what you hold, and every payment you've made."),
('m1',M,"Your bank hides your balance. Your doctor locks your file. They don't work in the open."),
('f2',F,"True. But this is crypto, where sadly, everyone can look."),
('c1',N,"Not anymore."),('c2',(N[0],.86,N[2]),"This is Tacit: private money, for Bitcoin and Ethereum."),('c4',N,"The watchers? Inside Tacit, they lose the trail."),('c5',N,"Hidden amounts."),('c6',N,"Hidden balances."),('c7',N,"Hidden payments."),('c8',N,"With Tacit, you pick a coin,"),('c9',N,"pick an amount,"),('d1',N,"and send it, without showing the world."),('d2',N,"Your payments, private."),('d3',N,"Your money, never idle."),('d4',N,"It's time, to go quiet.")]
o={}
for n,(v,s,p),t in L:
  a,sr=k.create(t,voice=v,speed=s,lang='en-us'); i=np.where(abs(a)>.01)[0]; a=a[max(0,i[0]-400):i[-1]+1800]
  sf.write('vo/r.wav',a,sr)
  af='highpass=f=45'+(f',rubberband=pitch={2**(p/12)}:formant=shifted' if p else '')
  if v=='am_onyx': af+=',equalizer=f=110:t=q:w=1:g=3.5,equalizer=f=3200:t=q:w=1:g=3'
  else: af+=',highpass=f=140,equalizer=f=2500:t=q:w=1:g=3'
  af+=',acompressor=threshold=-20dB:ratio=3.5:attack=5:release=90:makeup=3,aresample=48000'
  subprocess.run(['ffmpeg','-v','error','-y','-i','vo/r.wav','-af',af,'-ac','1',f'vo/{n}.wav'],check=True)
  o[n]=round(sf.info(f'vo/{n}.wav').duration,2)
json.dump(o,open('vo/dur.json','w')); print(o)
