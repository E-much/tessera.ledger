cd "$(dirname "$0")/../build/stills" && for r in "a 1 2 3" "b 4 5 6" "c 7 8 9"; do set -- $r; montage $2-*.png $3-*.png $4-*.png -tile 3x -geometry 640x1138+4+4 $1.jpg; done
