"""Cropped, graded 1280x720 frames for every EDL piece -> build/ans/frames/<idx>c/%05d.jpg (30 fps)"""
import json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
e = json.load(open(f"{R}/build/ans/edl.json")); CROPS = json.load(open(f"{R}/build/ans/crops.json")); out = f"{R}/build/ans/frames"
def job(a):
    i, it = a; src = e["src"][it["src"]]; x, y, w, h = CROPS.get(it["src"], [0, 0, 1920, 1080])
    d = f"{out}/{i:03d}c"; os.makedirs(d, exist_ok=True)
    if it.get("cover"): return                     # voice-only line: picture comes from another piece
    if os.listdir(d): return
    subprocess.check_call(["ffmpeg", "-v", "error", "-ss", str(it["in"]), "-i", src, "-t", f"{it['dur'] + 0.1:.3f}", "-vf",
        f"crop={w}:{h}:{x}:{y},scale=1280:720:flags=lanczos,unsharp=5:5:0.4,eq=contrast=1.05:saturation=1.05,fps=30", "-q:v", "3", f"{d}/%05d.jpg"])
with ThreadPoolExecutor(4) as ex: list(ex.map(job, enumerate(e["items"])))
print("frames ok", len(e["items"]))
