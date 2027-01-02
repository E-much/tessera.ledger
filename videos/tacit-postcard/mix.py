# python3 mix.py <song file>  ->  build/mix.wav and build/voice.wav   voice lines placed on film beats, song ducked under them
import subprocess, sys, numpy as np
SR, BEAT, SONG, END = 48000, 60/121.04, 12.056, 58.5   # song starts on beat 24, so its chorus meets film beat 56
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','2','-ar',str(SR),'-f','f32le','-'], capture_output=True, check=True).stdout, np.float32).reshape(-1,2).copy()
# film beat, line start and end in audio/voice.mp3
LINES = [(.5,0,3.32),(8.4,3.70,9.91),(21.2,10.61,16.11),(33.4,16.56,19.37),(40.4,19.81,26.0),(64.8,26.60,27.92),(70.4,28.31,33.8),(84.5,34.18,36.87),(101.3,37.38,39.24)]
n = int(END*SR); v = np.zeros((n,2)); duck = np.zeros(n); src = load('audio/voice.mp3')
for b, s, e in LINES:
    s0, e0 = max(0, s - .04), e + .12; c = src[int(s0*SR):int(e0*SR)].copy(); k = int(.02*SR); c[:k] *= np.linspace(0,1,k)[:,None]; c[-k:] *= np.linspace(1,0,k)[:,None]
    i = int((b*BEAT - (s - s0))*SR); v[i:i+len(c)] += c; duck[max(0, i - int(.15*SR)):i + len(c) + int(.1*SR)] = 1
m = load(sys.argv[1])[int(SONG*SR):int(SONG*SR) + n].astype(float)
w = int(.28*SR); duck = np.convolve(np.pad(duck, w), np.hanning(w)/np.hanning(w).sum(), 'same')[w:-w]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x).max(1) > .01]**2)); v *= .16/rms(v); m *= .15/rms(m)
g = 10**(-14.5*duck/20); t = np.arange(n)/SR; g *= np.clip((END - t)/2.2, 0, 1)*np.clip(t/.03, 0, 1)
mix = v*1.0 + m*g[:,None]; d = duck > .95
print('voice over music under speech: %.1f dB' % (20*np.log10(rms(v[d])/rms((m*g[:,None])[d]))))
for name, x in (('mix', mix), ('voice', v)): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=0.89:level=false,volume=0dB',f'build/{name}.wav'], input=x.astype(np.float32).tobytes(), check=True)
