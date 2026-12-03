import subprocess, numpy as np, cv2, sys, json, glob
segs = {s[0]: s for s in json.load(open("segs.json"))}
REL = {"C": (370, 460, 95), "H": (300, 380, 90)}   # mouth rows below head-top, half-width
def run(sid, save=False):
    _, src, a, b = segs[sid]
    n = len(glob.glob(f"seg/{sid}/m_*.png"))
    op = []; crops = []
    for k in range(1, n+1):
        m = cv2.imread(f"seg/{sid}/m_{k:05d}.png", 0); f = cv2.imread(f"seg/{sid}/f_{k:05d}.jpg", 0)
        rows = np.where((m > 128).sum(1) > 20)[0]
        y0 = rows[0]
        band = m[y0+120:y0+220] > 128
        cols = np.where(band.any(0))[0]; cx = int(cols.mean())
        r0, r1, hw = REL[src]
        mo = f[min(y0+r0, f.shape[0]-60):min(y0+r1, f.shape[0]), cx-hw:cx+hw].astype(np.float32)
        if save and k in (30, 200): crops.append(mo.astype(np.uint8))
        op.append((mo < np.median(mo) - 30).mean())
    op = np.array(op)
    au = subprocess.run(["ffmpeg","-v","error","-ss",str(a),"-i",f"{src}.mp4","-t",str(b-a),"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True).stdout
    au = np.frombuffer(au,np.int16).astype(np.float32); hop = 16000//30
    env = np.log(np.array([np.sqrt(np.mean(au[i*hop:(i+1)*hop]**2)+1) for i in range(n)]))
    def z(x):
        x = x - np.convolve(x, np.ones(31)/31, mode="same"); return (x-x.mean())/(x.std()+1e-6)
    o, e = z(op), z(env)
    res = {L: float(np.mean(o[L:]*e[:len(e)-L]) if L>=0 else np.mean(o[:L]*e[-L:])) for L in range(-15,16)}
    L = max(res, key=res.get)
    if save: cv2.imwrite(f"sync/mouth_{sid}.jpg", np.hstack([cv2.resize(c,(190,int(190*c.shape[0]/c.shape[1]))) for c in crops]))
    print(f"{sid}: best lag {L:+d} frames ({L*33:+d} ms, + = picture late)  corr {res[L]:.2f}  corr@0 {res[0]:.2f}  corr@-5 {res[-5]:.2f} corr@+5 {res[5]:.2f}")
for sid in ([] if len(sys.argv) > 1 else ["C2", "C3", "C4", "C5", "H3", "H5"]):
    run(sid, save=sid in ("C2","H3"))

def series(sid):
    _, src, a, b = segs[sid]
    n = len(glob.glob(f"seg/{sid}/m_*.png")); op=[]
    for k in range(1, n+1):
        m = cv2.imread(f"seg/{sid}/m_{k:05d}.png", 0); f = cv2.imread(f"seg/{sid}/f_{k:05d}.jpg", 0)
        rows = np.where((m > 128).sum(1) > 20)[0]; y0 = rows[0]
        cols = np.where((m[y0+120:y0+220] > 128).any(0))[0]; cx = int(cols.mean())
        r0, r1, hw = REL[src]
        mo = f[min(y0+r0, f.shape[0]-60):min(y0+r1, f.shape[0]), cx-hw:cx+hw].astype(np.float32)
        op.append((mo < np.median(mo) - 30).mean())
    au = subprocess.run(["ffmpeg","-v","error","-ss",str(a),"-i",f"{src}.mp4","-t",str(b-a),"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True).stdout
    au = np.frombuffer(au,np.int16).astype(np.float32); hop = 16000//30
    env = np.log(np.array([np.sqrt(np.mean(au[i*hop:(i+1)*hop]**2)+1) for i in range(n)]))
    def z(x):
        x = x - np.convolve(x, np.ones(31)/31, mode="same"); return (x-x.mean())/(x.std()+1e-6)
    return z(np.array(op)), z(env)
import sys as _s
if len(_s.argv) > 1:
    for who in _s.argv[1:]:
        tot = {L: [0.0, 0] for L in range(-12, 13)}
        for sid in [k for k in segs if k.startswith(who) and not k.endswith("L")]:
            o, e = series(sid)
            for L in tot:
                p = o[L:]*e[:len(e)-L] if L>=0 else o[:L]*e[-L:]
                tot[L][0] += p.sum(); tot[L][1] += len(p)
        r = {L: s/n for L,(s,n) in tot.items()}
        best = max(r, key=r.get)
        print(who, "pooled best lag", f"{best:+d} frames ({best*33:+d} ms)", " ".join(f"{L:+d}:{r[L]:.2f}" for L in range(-6, 9, 1)))
