#!/bin/bash
# Cuts every shot out of Tessera's own X videos (build/hq/*.mp4) into 1920x1080 30 fps clips.
# id source in seconds-on-screen[+seconds held on the last frame] speed [crop]
cd "$(dirname "$0")/.."; mkdir -p build/public/c
cut1(){ id=$1 src=$2 in=$3 d=$4 sp=$5 crop=$6; [ -s build/public/c/$id.mp4 ] && return
[ "${crop%%:*}" = 1080 ] && sq=1 || sq=
 if [ "$sq" = 1 ]; then vf="scale=1080:1080"; elif [ "$crop" = v ]; then vf="crop=iw:iw*1080/640,scale=640:1080"; else vf="${crop:+crop=$crop,}scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080"; fi
 [ "$crop" = mi ] && vf="minterpolate=fps=30:mi_mode=mci,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080"
 ffmpeg -v error -y -ss $in -t $(python3 -c "print(${d%+*}*$sp)") -i build/hq/$src.mp4 -an -vf "setpts=(PTS-STARTPTS)/$sp,fps=30,$vf,setsar=1,tpad=stop_mode=clone:stop_duration=1" -t $(python3 -c "print($d)") -c:v libx264 -preset fast -crf 14 -g 15 -pix_fmt yuv420p build/public/c/$id.mp4 || echo "FAIL $id"; }
export -f cut1; grep -v '^#' scripts/shots.txt | grep . | xargs -P 4 -L1 bash -c 'cut1 "$@"' _
