import json, subprocess, os
from rembg import new_session, remove
from PIL import Image
s = new_session("u2net_human_seg")
for sid, src, a, b in json.load(open("segs.json")):
    if src != "C" or sid.endswith("L"): continue
    d = f"seg/{sid}_pre"; os.makedirs(d, exist_ok=True)
    subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{a-10/30:.4f}","-i","C.mp4","-frames:v","10","-r","30","-vf","crop=930:960:16:16","-q:v","2",f"{d}/f_%05d.jpg"],check=True)
    for k in range(1, 11):
        remove(Image.open(f"{d}/f_{k:05d}.jpg"), session=s, only_mask=True).save(f"{d}/m_{k:05d}.png")
    print("pre", sid, flush=True)
