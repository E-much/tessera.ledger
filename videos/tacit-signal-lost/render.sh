#!/bin/bash
# bash render.sh <music>  ->  out/tacit-signal-lost.mp4 (voice + effects) and out/tacit-signal-lost-with-music.mp4 (kept out of git)
set -e; cd "$(dirname "$0")"; mkdir -p out build; bash bundle.sh b || true
npx remotion render build/b Film build/film.mp4 --muted --codec=h264 --crf=15 --jpeg-quality=95 --concurrency=4 --gl=swangle --timeout=115000 --browser-executable=/opt/pw-browsers/chromium --log=error
bash join.sh "$1"; echo RENDERED
