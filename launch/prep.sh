#!/usr/bin/env bash
# Cuts the screen-recording moments used by the film into JPEG frame sequences (30 fps).
# Usage: launch/prep.sh [screen-clips dir]
# The clips live on branch claude/beautiful-lovelace-mkg2tj under video/walkthrough/screen-clips.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="${1:-$HERE/../footage/video/walkthrough/screen-clips}"
OUT="$HERE/frames"
rm -rf "$OUT"; mkdir -p "$OUT"

# id | clip | in (s) | duration (s) | crop w:h:x:y | output width
SEGMENTS="
companies|08-companies|1.3|3.4|800:465:240:135|1400
openai|10-buy-openai|0.9|2.4|800:400:240:190|1500
modal_amt|10-buy-openai|8.4|1.8|376:556:452:74|600
modal_buy|10-buy-openai|24.0|1.4|376:556:452:74|600
modal_conf|10-buy-openai|30.6|2.6|376:556:452:74|600
modal_done|10-buy-openai|39.8|3.2|376:556:452:74|600
dash|02-dashboard|30.0|4.4|800:460:240:195|1460
auction|09-auction|3.2|2.3|800:224:240:198|1500
past|09-auction|6.2|0.04|800:450:240:150|1460
closing|closing|0.7|7.3|1920:1080:0:0|1920
"

echo "$SEGMENTS" | while IFS='|' read -r id clip in dur crop w; do
  [ -z "$id" ] && continue
  mkdir -p "$OUT/$id"
  ffmpeg -nostdin -loglevel error -y -i "$SRC/$clip.mp4" -ss "$in" -t "$dur" \
    -vf "fps=30,crop=$crop,scale=$w:-2:flags=lanczos,unsharp=5:5:0.6" \
    -q:v 2 "$OUT/$id/%04d.jpg"
  echo "$id: $(ls "$OUT/$id" | wc -l) frames"
done

# frame counts for index.html
{ printf 'window.COUNTS={'; for d in "$OUT"/*/; do printf '"%s":%s,' "$(basename "$d")" "$(ls "$d" | wc -l)"; done; printf '};\n'; } > "$OUT/counts.js"
cat "$OUT/counts.js"
