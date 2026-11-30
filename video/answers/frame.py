"""Find a centred 16:9 crop per clip from the person mask (mid-clip frame) -> build/ans/crops.json"""
import json, os, subprocess, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
e = json.load(open(f"{R}/build/ans/edl.json"))
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=BaseOptions(model_asset_path=f"{R}/build/models/selfie_multiclass.tflite"), output_confidence_masks=True))
crops = {}
for clip, path in e["src"].items():
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]))
    xs_all, tops = [], []
    for t in (dur * .3, dur * .5, dur * .7):
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
        im = np.frombuffer(raw, np.uint8).reshape(1080, 1920, 3)
        r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(im)))
        face = np.squeeze(r.confidence_masks[3].numpy_view()) > .5    # class 3 = face skin
        hair = np.squeeze(r.confidence_masks[1].numpy_view()) > .5
        head = face | hair; ys, xs = np.where(head)
        if len(xs): xs_all.append(xs.mean()); tops.append(ys.min())
    cx, top = float(np.median(xs_all)), float(np.median(tops))
    h = 900; w = 1600                                   # 16:9 crop, ~1.2x punch-in
    x0 = int(min(max(cx - w / 2, 0), 1920 - w)); y0 = int(min(max(top - 0.10 * h, 0), 1080 - h))
    crops[clip] = [x0, y0, w, h]; print(clip, "head x %.0f top %.0f ->" % (cx, top), crops[clip])
seg.close(); json.dump(crops, open(f"{R}/build/ans/crops.json", "w"), indent=1)
