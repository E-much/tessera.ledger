import subprocess, numpy as np, sys, importlib.util as u
sys.argv_saved = sys.argv[:]; sys.argv = ["x"]
spec = u.spec_from_file_location("r", "render2.py"); r = u.module_from_spec(spec); spec.loader.exec_module(r)
video = sys.argv_saved[1]
tot = {L: [0.0, 0] for L in range(-12, 13)}
for st, en, kind, data in r.TL:
    if kind != "talk" or not data[1].startswith("C"): continue
    t0, t = st + 0.5, en - st - 1.0
    b = subprocess.run(["ffmpeg","-v","error","-ss",f"{t0}","-i",video,"-t",f"{t}","-vf","crop=240:130:380:665","-r","30","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True).stdout
    V = np.frombuffer(b, np.uint8).reshape(-1, 130, 240).astype(np.float32)
    op = np.array([(f < np.median(f) - 30).mean() for f in V])
    a = subprocess.run(["ffmpeg","-v","error","-ss",f"{t0}","-i",video,"-t",f"{t}","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True).stdout
    a = np.frombuffer(a, np.int16).astype(np.float32); hop = 16000 // 30
    n = min(len(op), len(a) // hop); op = op[:n]
    env = np.log(np.array([np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2) + 1) for i in range(n)]))
    z = lambda x: (lambda y: (y - y.mean()) / (y.std() + 1e-6))(x - np.convolve(x, np.ones(31)/31, mode="same"))
    o, e = z(op), z(env)
    for L in tot:
        p = o[L:]*e[:len(e)-L] if L >= 0 else o[:L]*e[-L:]
        tot[L][0] += p.sum(); tot[L][1] += len(p)
res = {L: s/n for L, (s, n) in tot.items()}
best = max(res, key=res.get)
print(f"{video}: Chan lip-sync offset {best:+d} frames ({best*33:+d} ms, + = picture late)   " + " ".join(f"{L:+d}:{res[L]:.2f}" for L in range(-4, 11)))
