#!/bin/bash
# bash scripts/render.sh   ->  out/emuch-2026-wrapped.mp4   (picture: Remotion, music: scripts/music.py)
set -e; cd "$(dirname "$0")/.."; mkdir -p out build
[ -d node_modules ] || npm install
npx remotion bundle src/index.ts --out-dir=build/bundle --log=error
python3 scripts/music.py wrapped
npx remotion render build/bundle Wrapped build/wrapped.mp4 --muted --codec=h264 --crf=14 --jpeg-quality=95 --concurrency=${CONC:-4} --browser-executable=/opt/pw-browsers/chromium --log=error
ffmpeg -v error -y -i build/wrapped.mp4 -i build/wrapped.wav -c:v libx264 -preset slow -tune grain -crf 21 -maxrate 9M -bufsize 14M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 256k -t 40 -movflags +faststart out/emuch-2026-wrapped.mp4
echo done
