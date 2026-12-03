# Tessera launch film

A 44-second product film (1920×1080, 30 fps) built from real screen recordings of tessera.pe. Its pacing follows a typical app-launch reel: one-word title cards on lime, dark and cream backgrounds, cut with close-ups of real app screens.

Order: logo → "Private markets. Within reach." → **Discover** (Companies list) → **Research** (OpenAI page) → **Buy from $1** (the real T-OpenAI buy: pick an amount, confirm on Solana, success) → **Track** (portfolio holdings, performance, activity) → **Get in early** (auctions, past presales 100% filled) → the end card with the legal disclaimer.

## Files
- `tessera-launch.mp4`: the rendered film with its soundtrack.
- `index.html`: the film as an HTML timeline. Run `prep.sh` first, then open it in a browser. Space pauses it, and the bar at the bottom scrubs it.
- `prep.sh`: cuts the moments the film uses out of the screen-recording clips, crops them to the UI piece and upscales them into `frames/` (git-ignored). The clips are on branch `claude/beautiful-lovelace-mkg2tj`, under `video/walkthrough/screen-clips`.
- `render.cjs`: renders `index.html` frame by frame to MP4 (`node launch/render.cjs out.mp4 30`). Needs Playwright and ffmpeg.
- `soundtrack.py`: synthesizes the music bed, a whoosh on each cut, and clicks on the real button presses (`python3 launch/soundtrack.py out.wav`). Needs numpy.
- `fonts/`: Outfit, the font tessera.pe uses.

To rebuild:
```
git --work-tree=footage checkout origin/claude/beautiful-lovelace-mkg2tj -- video/walkthrough/screen-clips && git reset -q -- video
launch/prep.sh
node launch/render.cjs /tmp/silent.mp4 30
python3 launch/soundtrack.py /tmp/music.wav
ffmpeg -i /tmp/silent.mp4 -i /tmp/music.wav -c:v copy -c:a aac -b:a 192k -shortest launch/tessera-launch.mp4
```

The scene times in `index.html` (`SCENES`) and the cue times in `soundtrack.py` (`CUTS`) must stay in step.
