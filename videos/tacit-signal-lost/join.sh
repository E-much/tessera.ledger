#!/bin/bash
# bash join.sh <music>: compress build/film.mp4 and add the sound
set -e; cd "$(dirname "$0")"
ffmpeg -v error -y -i build/film.mp4 -c:v libx264 -preset medium -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 build/small.mp4
python3 mix.py; python3 mix.py "$1"
ffmpeg -v error -y -i build/small.mp4 -i build/nosong.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart out/tacit-signal-lost.mp4
ffmpeg -v error -y -i build/small.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart out/tacit-signal-lost-with-music.mp4
