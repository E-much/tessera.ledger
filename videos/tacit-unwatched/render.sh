#!/bin/bash
# bash render.sh <song file>  ->  out/tacit-unwatched.mp4 (voice + effects) and out/tacit-unwatched-with-song.mp4 (kept out of git)
set -e; cd "$(dirname "$0")"; mkdir -p out build; bash bundle.sh b
npx remotion render build/b Film build/film.mp4 --muted --codec=h264 --crf=15 --jpeg-quality=95 --concurrency=4 --gl=swangle --timeout=115000 --browser-executable=/opt/pw-browsers/chromium --log=error
ffmpeg -v error -y -i build/film.mp4 -c:v libx264 -preset medium -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 build/small.mp4
python3 mix.py; python3 mix.py "$1"
ffmpeg -v error -y -i build/small.mp4 -i build/nosong.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart out/tacit-unwatched.mp4
ffmpeg -v error -y -i build/small.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart out/tacit-unwatched-with-song.mp4
echo RENDERED
