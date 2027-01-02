#!/bin/bash
# bash render.sh <song file>   ->  out/tacit-postcard.mp4 (voice only) and out/tacit-postcard-with-song.mp4
set -e; cd "$(dirname "$0")"; mkdir -p out build
npx remotion bundle src/index.ts --out-dir=build/bundle >/dev/null 2>&1
npx remotion render build/bundle Film build/film.mp4 --muted --codec=h264 --crf=15 --jpeg-quality=95 --concurrency=4 --browser-executable=/opt/pw-browsers/chromium --log=error
ffmpeg -v error -y -i build/film.mp4 -c:v libx264 -preset medium -crf 23 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 build/small.mp4
python3 mix.py "$1"
ffmpeg -v error -y -i build/small.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart out/tacit-postcard-with-song.mp4
ffmpeg -v error -y -i build/small.mp4 -i build/voice.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart out/tacit-postcard.mp4
echo done
