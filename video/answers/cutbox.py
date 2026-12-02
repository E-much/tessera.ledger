"""Content box of each rendered transparent cutaway (union of alpha over its frames) -> broll[i].box in build/ans/edl.json,
so render.html can fit the whole scene (all logos) into the free space beside the speaker."""
import json, os, glob, numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = f"{R}/build/ans/edl.json"; e = json.load(open(p))
for i, b in enumerate(e["broll"]):
    if b.get("video"): continue
    fs = sorted(glob.glob(f"{R}/build/ans/cuts/{i:02d}/*.png")); acc = None
    for f in fs[len(fs) // 6::3]:
        a = np.array(Image.open(f))[..., 3] > 60; acc = a if acc is None else acc | a
    ys, xs = np.where(acc); pad = 12
    h, w = acc.shape; b["box"] = [int(max(xs.min() - pad, 0)), int(max(ys.min() - pad, 0)), int(min(xs.max() + pad, w)), int(min(ys.max() + pad, h))]
    print(i, b["src"], b["box"])
json.dump(e, open(p, "w"), indent=1)
