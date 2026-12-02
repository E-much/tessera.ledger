"""Frames for the real-footage B-roll entries (broll[i].video) -> build/ans/bvid/NN/%05d.jpg, 1280x720 30 fps, graded to match."""
import json, os, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
e = json.load(open(f"{R}/build/ans/edl.json"))
for i, b in enumerate(e["broll"]):
    if not b.get("video"): continue
    d = f"{R}/build/ans/bvid/{i:02d}"; os.makedirs(d, exist_ok=True)
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-ss", str(b["ss"]), "-i", b["video"], "-t", f"{b['dur'] + .2:.2f}", "-vf",
        "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,eq=contrast=1.1:saturation=1.1,fps=30", "-q:v", "3", f"{d}/%05d.jpg"])
    print(i, b["src"], len(os.listdir(d)))
