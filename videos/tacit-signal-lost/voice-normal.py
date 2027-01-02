import glob,subprocess,soundfile as sf,numpy as np,sys
from kokoro_onnx import Kokoro
d=glob.glob('/root/.cache/huggingface/hub/models--fastrtc--kokoro-onnx/snapshots/*/')[0]; k=Kokoro(d+'kokoro-v1.0.onnx',d+'voices-v1.0.bin')
L=dict(c2=(.9,"This is Tacit: private money, for Bitcoin and Ethereum."),c4=(.98,"The watchers? Inside Tacit, they lose the trail."),c5=(.92,"Hidden amounts."),c6=(.92,"Hidden balances."),c7=(.92,"Hidden payments."),c8=(.95,"With Tacit, you pick a coin,"),c9=(.95,"pick an amount,"),d1=(.95,"and send it, without showing the world."),d2=(.9,"Your payments, private."),d3=(.9,"Your money, never idle."),d4=(.85,"It's time to go quiet."))
o={}
for n,(s,t) in L.items():
  a,sr=k.create(t,voice='am_puck',speed=s,lang='en-us'); i=np.where(abs(a)>.01)[0]; sf.write('/tmp/r.wav',a[max(0,i[0]-400):i[-1]+1800],sr)
  subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/r.wav','-af','highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3500:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,aresample=48000','-ac','1',f'{sys.argv[1]}/n-{n}.wav'],check=True); o[n]=round(sf.info(f'{sys.argv[1]}/n-{n}.wav').duration,2)
print(o)
