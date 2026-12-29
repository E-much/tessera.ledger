#!/bin/bash
# bash scripts/render.sh  -> out/tessera-2026-recap.mp4. Needs build/hq (source videos), then cut.sh, audio.py <song>, and the bundle.
set -e; cd "$(dirname "$0")/.."
npx remotion render build/bundle Recap build/recap.mp4 --muted --codec=h264 --crf=14 --jpeg-quality=94 --concurrency=4 --browser-executable=/opt/pw-browsers/chromium --log=error
ffmpeg -v error -y -i build/recap.mp4 -i build/audio.wav -c:v libx264 -preset medium -crf 20 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af "alimiter=limit=0.89:level=false" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart out/tessera-2026-recap.mp4
echo RENDER_DONE
