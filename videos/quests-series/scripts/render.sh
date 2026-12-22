#!/bin/bash
# bash scripts/render.sh V1   ->  out/<name>.mp4 (picture from Remotion, music from scripts/music.py)
set -e; cd "$(dirname "$0")/.."; mkdir -p out build
declare -A N=([V1]=1-auction-quests [V2]=2-private-markets [V3]=3-classified-file-001 [V4]=4-usdc-quests)
[ -d build/bundle ] || npx remotion bundle src/index.ts --public-dir=../../brand-kit --out-dir=build/bundle
[ -f build/$1.wav ] || python3 scripts/music.py $1
npx remotion render build/bundle $1 build/$1.mp4 --muted --codec=h264 --crf=14 --jpeg-quality=95 --concurrency=${CONC:-2} --browser-executable=/opt/pw-browsers/chromium --log=error
ffmpeg -v error -y -i build/$1.mp4 -i build/$1.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart out/${N[$1]}.mp4
echo "$1 done"
