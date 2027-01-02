import sys,numpy as np,subprocess,librosa
def L(f,ss=0,d=None,sr=44100): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(d)] if d else [])+['-i',f,'-vn','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
B=[(50,90),(90,160),(160,300),(300,600),(600,1200),(1200,2500),(2500,5000),(5000,8000),(8000,14000)]
def ltas(x,sr=44100):
  S=np.abs(librosa.stft(x,n_fft=4096,hop_length=1024))**2; f=librosa.fft_frequencies(sr=sr,n_fft=4096); v=S[(f>300)&(f<3000)].sum(0); S=S[:,v>np.percentile(v,55)].mean(1)
  b=np.array([10*np.log10(S[(f>=l)&(f<h)].mean()+1e-12) for l,h in B]); return np.round(b-b[3],1)
