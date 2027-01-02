#!/bin/bash
# bash tail.sh <first frame> <last frame> <music>   redraw everything from a frame to the end, then add the sound
set -e; cd "$(dirname "$0")"; bash bundle.sh b || true; m=$((($1+$2)/2))
r(){ npx remotion render build/b Film build/tail$1.mp4 --frames=$2 --muted --codec=h264 --crf=15 --jpeg-quality=95 --concurrency=2 --gl=swangle --timeout=115000 --browser-executable=/opt/pw-browsers/chromium --log=error; }
r 0 $1-$m & a=$!; r 1 $((m+1))-$2 & b=$!; wait $a; wait $b
ffmpeg -v error -y -i build/film.mp4 -i build/tail0.mp4 -i build/tail1.mp4 -filter_complex "[0:v]trim=end_frame=$1,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[2:v]setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1,fps=30" -c:v libx264 -preset fast -crf 14 build/film2.mp4
mv build/film2.mp4 build/film.mp4; bash join.sh "$3"; echo TAILED
