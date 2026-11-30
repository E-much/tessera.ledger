"""Head pose per clip (MediaPipe Face Landmarker, 10 samples/s) -> intervals where the owner looks down / away.
Output: build/ans/lookdown.json {clip: [[t0,t1], ...]} plus a per-clip pitch trace for inspection."""
import json, os, subprocess, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = f"{R}/sources/owner_answers"
CLIPS = ["IMG_2146", "IMG_2154", "IMG_2171", "IMG_2197", "IMG_2199", "IMG_2200", "IMG_2190", "IMG_2188", "IMG_2176", "IMG_2207"]
lm = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=f"{R}/build/models/face_landmarker.task"), output_facial_transformation_matrixes=True, num_faces=1))
FPS = 10; out, traces = {}, {}
for c in CLIPS:
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"{SRC}/{c}.mov", "-vf", f"fps={FPS},scale=640:360", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    fr = np.frombuffer(raw, np.uint8).reshape(-1, 360, 640, 3)
    pitch = []
    for f in fr:
        r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(f)))
        if not r.facial_transformation_matrixes: pitch.append(np.nan); continue
        m = np.array(r.facial_transformation_matrixes[0])[:3, :3]
        pitch.append(float(np.degrees(np.arctan2(-m[2, 1], m[2, 2]))))   # rotation about x: + = looking down (sign checked below)
    p = np.array(pitch); base = np.nanmedian(p)
    dev = p - base; traces[c] = [None if np.isnan(v) else round(v, 1) for v in dev]
    out[c] = dev.tolist()
lm.close()
json.dump(traces, open(f"{R}/build/ans/pitch.json", "w"))
for c, d in traces.items():
    d = np.array([np.nan if v is None else v for v in d])
    print(c, "min %.0f max %.0f" % (np.nanmin(d), np.nanmax(d)), " ".join("." if np.isnan(v) else ("v" if v > 12 else ("^" if v < -12 else "-")) for v in d))
