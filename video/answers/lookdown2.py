"""Look-down check for a folder of answer clips: head pitch + eye-look-down blendshapes (MediaPipe, 10 samples/s).
usage: python3 answers/lookdown2.py <src_dir> <words_dir>  -> prints each transcript with [v] on words said while looking down,
and writes <words_dir>/lookdown.json {clip: [[t0,t1], ...]}"""
import json, os, sys, glob, subprocess, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, WD = sys.argv[1], sys.argv[2]
lm = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=f"{R}/build/models/face_landmarker.task"),
    output_facial_transformation_matrixes=True, output_face_blendshapes=True, num_faces=1))
FPS = 10; res = {}
for f in sorted(glob.glob(f"{SRC}/*.mov")):
    c = os.path.splitext(os.path.basename(f))[0]
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-vf", f"fps={FPS},scale=640:360", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    fr = np.frombuffer(raw, np.uint8).reshape(-1, 360, 640, 3); P, E, Y = [], [], []
    for x in fr:
        r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(x)))
        if not r.facial_transformation_matrixes: P.append(np.nan); E.append(np.nan); Y.append(np.nan); continue
        m = np.array(r.facial_transformation_matrixes[0])[:3, :3]
        P.append(np.degrees(np.arctan2(-m[2, 1], m[2, 2]))); Y.append(np.degrees(np.arcsin(np.clip(m[0, 2], -1, 1))))
        b = {k.category_name: k.score for k in r.face_blendshapes[0]}
        E.append((b["eyeLookDownLeft"] + b["eyeLookDownRight"]) / 2)
    P, E, Y = np.array(P), np.array(E), np.array(Y)
    P -= np.nanmedian(P); Y -= np.nanmedian(Y); e0 = np.nanmedian(E)
    bad = (P > 10) | (np.abs(Y) > 14) | (E - e0 > .25) | np.isnan(P)
    iv, s = [], None
    for i, v in enumerate(list(bad) + [False]):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s >= 2: iv.append([round(s / FPS - .1, 2), round(i / FPS + .1, 2)])
            s = None
    res[c] = iv
    wf = f"{WD}/{c}.words.json"
    if os.path.exists(wf):
        W = json.load(open(wf))
        print(f"== {c} ({len(fr)/FPS:.1f}s) looks away: {iv}")
        print("   " + " ".join(w["w"] + ("[v]" if any(a < w["t1"] and w["t0"] < b for a, b in iv) else "") + f"@{w['t0']:.1f}" for w in W))
lm.close(); json.dump(res, open(f"{WD}/lookdown.json", "w"))
