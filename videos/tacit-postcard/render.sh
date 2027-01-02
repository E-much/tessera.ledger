#!/bin/bash
# bash render.sh [song file] [start second]   ->  out/tacit-postcard.mp4 (silent when no song is given)
set -e; cd "$(dirname "$0")"; mkdir -p out build
npx remotion bundle src/index.ts --out-dir=build/bundle >/dev/null 2>&1
npx remotion render build/bundle Film build/film.mp4 --muted --codec=h264 --crf=15 --jpeg-quality=95 --concurrency=4 --browser-executable=/opt/pw-browsers/chromium --log=error
E=(-c:v libx264 -preset medium -crf 23 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart)
if [ -n "$1" ]; then ffmpeg -v error -y -i build/film.mp4 -ss "${2:-0}" -i "$1" -map 0:v -map 1:a "${E[@]}" -af "afade=t=in:d=0.03,afade=t=out:st=57.5:d=2.5,loudnorm=I=-14:TP=-1.5" -ar 48000 -c:a aac -b:a 256k -t 60 out/tacit-postcard.mp4
else ffmpeg -v error -y -i build/film.mp4 "${E[@]}" out/tacit-postcard.mp4; fi
echo done
