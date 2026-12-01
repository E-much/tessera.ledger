"""Gentle skin retouch on the extracted speaker frames: face-skin mask (MediaPipe selfie_multiclass) ->
# NOTE: owner asked NOT to retouch their face (1 Dec). Kept only for reference; not part of the pipeline.
edge-preserving smoothing + blemish lift on skin only; eyes, brows, lips, beard and edges stay sharp.
usage: python3 answers/retouch.py [frame dirs...]   (default: every build/ans/frames/*c dir, in place)"""
import sys, os, glob, cv2, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
from concurrent.futures import ProcessPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STRENGTH = .8

def work(d):
    seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
        base_options=BaseOptions(model_asset_path=f"{R}/build/models/selfie_multiclass.tflite"), output_confidence_masks=True))
    fs = sorted(glob.glob(f"{d}/*.jpg")); mask = None
    for k, f in enumerate(fs):
        im = cv2.imread(f)
        if k % 3 == 0 or mask is None:                       # skin moves slowly: segment every 3rd frame
            rgb = cv2.cvtColor(im, cv2.COLOR_BGR2RGB)
            r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb)))
            m = np.squeeze(r.confidence_masks[3].numpy_view()).astype(np.float32)      # 3 = face skin
            m = cv2.erode((m > .5).astype(np.float32), np.ones((5, 5), np.uint8))
            mask = cv2.GaussianBlur(m, (0, 0), 6)[..., None] * STRENGTH
        # frequency separation: smooth low band, keep only fine texture at reduced strength (spots are mid band)
        base = cv2.bilateralFilter(im, 0, 22, 9).astype(np.float32)
        base = cv2.GaussianBlur(base, (0, 0), 2.2)
        fine = im.astype(np.float32) - cv2.GaussianBlur(im.astype(np.float32), (0, 0), 1.0)
        smooth = base + fine * .55
        # even out redness: blur the colour (a/b) channels on skin, keep brightness detail
        lab = cv2.cvtColor(np.clip(smooth, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
        ab = cv2.GaussianBlur(lab[..., 1:], (0, 0), 7); lab[..., 1:] = lab[..., 1:] * .4 + ab * .6
        smooth = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
        out = im.astype(np.float32) * (1 - mask) + smooth * mask
        cv2.imwrite(f, np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
    seg.close(); return d, len(fs)

if __name__ == "__main__":
    ds = sys.argv[1:] or sorted(glob.glob(f"{R}/build/ans/frames/*c"))
    with ProcessPoolExecutor(4) as ex:
        for d, n in ex.map(work, ds): print("retouched", os.path.basename(d), n, flush=True)
