# 39.2 s * 30 = 1176 frames, four workers on interleaved chunks
seq 0 21 1155 | xargs -P4 -I{} sh -c 'node render.mjs range 30 {} $(({}+21)) fr >> render.log 2>&1'
