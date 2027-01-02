#!/bin/bash
# bash patch.sh "<first>-<last> <first>-<last> ..." <music>   redraw some frame ranges of build/film.mp4, then add the sound again
set -e; cd "$(dirname "$0")"; bash bundle.sh b || true; i=0
r(){ npx remotion render build/b Film build/fix$1.mp4 --frames=$2 --muted --codec=h264 --crf=15 --jpeg-quality=95 --concurrency=2 --gl=swangle --timeout=115000 --browser-executable=/opt/pw-browsers/chromium --log=error; }
L=($1); for ((i=0;i<${#L[@]};i+=2)); do r $i ${L[i]} & if [ -n "${L[i+1]}" ]; then r $((i+1)) ${L[i+1]} & fi; wait; done
python3 - ${L[@]} <<'P'
import sys,subprocess
R=[tuple(map(int,x.split('-'))) for x in sys.argv[1:]]; inp=['-i','build/film.mp4']; f='';o='';at=0;k=0
for i,(a,b) in enumerate(R):
  inp+=['-i',f'build/fix{i}.mp4']; f+=f'[0:v]trim={at}:end_frame={a},setpts=PTS-STARTPTS[s{k}];'.replace(f'trim={at}:',f'trim=start_frame={at}:')+f'[{i+1}:v]setpts=PTS-STARTPTS[s{k+1}];'; o+=f'[s{k}][s{k+1}]'; k+=2; at=b+1
f+=f'[0:v]trim=start_frame={at},setpts=PTS-STARTPTS[s{k}];{o}[s{k}]concat=n={k+1}:v=1,fps=30'
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',f,'-c:v','libx264','-preset','fast','-crf','14','build/film2.mp4'],check=True)
P
mv build/film2.mp4 build/film.mp4; bash join.sh "$2"; echo PATCHED
