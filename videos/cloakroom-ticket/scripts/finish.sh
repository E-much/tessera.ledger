#!/bin/sh
# Join the rendered parts and add the sound.
set -e; cd "$(dirname "$0")/.."; for i in 00 01 02 03 04 05 06 07 08 09 10 11; do echo "file 'parts/$i.mp4'"; done > build/parts.txt
ffmpeg -y -v error -f concat -safe 0 -i build/parts.txt -i build/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 22 -maxrate 6500k -bufsize 13M -profile:v high -pix_fmt yuv420p -r 30 -g 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -ar 48000 -t 120 -movflags +faststart build/tessera-ticket.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration:format=duration,size -of compact build/tessera-ticket.mp4
