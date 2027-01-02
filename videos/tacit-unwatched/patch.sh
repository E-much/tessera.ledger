#!/bin/bash
# bash patch.sh <first> <last>   redraw a few frames of build/film.mp4 and rebuild both videos from build/*.wav
set -e; cd "$(dirname "$0")"; a=$1; b=$2
npx remotion render build/b Film build/fix.mp4 --frames=$a-$b --muted --codec=h264 --crf=15 --jpeg-quality=95 --concurrency=1 --gl=swangle --timeout=115000 --browser-executable=/opt/pw-browsers/chromium --log=error
ffmpeg -v error -y -i build/film.mp4 -i build/fix.mp4 -filter_complex "[0:v]trim=end_frame=$a,setpts=PTS-STARTPTS[x];[1:v]setpts=PTS-STARTPTS[y];[0:v]trim=start_frame=$((b+1)),setpts=PTS-STARTPTS[z];[x][y][z]concat=n=3:v=1,fps=30" -c:v libx264 -preset medium -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 build/small.mp4
ffmpeg -v error -y -i build/small.mp4 -i build/nosong.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart out/tacit-unwatched.mp4
ffmpeg -v error -y -i build/small.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart out/tacit-unwatched-with-song.mp4
