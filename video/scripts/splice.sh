# splice.sh out.mp4 raw.mp4 seg.mp4 firstFrame lastFrame [seg first last ...]: drops re-rendered shots into the raw render and encodes for upload
out=$1 raw=$2; shift 2; in="-i $raw"; f=""; c=""; p=0; n=1; k=0
while [ $# -gt 0 ]; do in="$in -i $1"; f="$f[0:v]trim=start_frame=$p:end_frame=$2,setpts=PTS-STARTPTS[a$n];[$n:v]setpts=PTS-STARTPTS[b$n];"; c="$c[a$n][b$n]"; p=$(($3+1)); n=$((n+1)); k=$((k+2)); shift 3; done
T=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $raw | tr -dc 0-9)
if [ $p -lt $T ]; then f="$f[0:v]trim=start_frame=$p,setpts=PTS-STARTPTS[z];"; c="$c[z]"; k=$((k+1)); fi
ffmpeg -v error -y $in -filter_complex "${f}${c}concat=n=$k:v=1,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,fps=30[v]" -map "[v]" -map 0:a -c:v libx264 -preset ${PRESET:-medium} -crf ${CRF:-24} -maxrate 6M -bufsize 12M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 192k -movflags +faststart $out
