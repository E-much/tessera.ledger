# Tessera ambassador clip

4.5s, 1080x1080, 60fps. Logo intro, badge flies onto the X profile, "TESSERA AMBASSADOR" lands.

1. `python3 scripts/layers.py SCREENSHOT.png sheet.png` cuts a 1290x2796 light-mode X profile screenshot into `assets/` (crop boxes are set for this profile).
2. `node scripts/render.cjs AUDIO_CLIP out/NAME.mp4` renders `index.html` (needs Playwright and ffmpeg). `--stills DIR 70 130` checks single frames.

The sound comes from the reference clip the owner sent; that clip is not stored here.
