# Tessera launch film

A 48-second kinetic product film for Tessera (1920×1080, 30 fps).

- `index.html`: the film itself, as an HTML/JS timeline. Open it in a browser to play it. Space pauses it, and the bar at the bottom scrubs it.
- `tessera-launch.mp4`: the rendered video with its soundtrack.
- `render.cjs`: renders `index.html` frame by frame to MP4 (`node launch/render.cjs out.mp4 30`). Needs Playwright and ffmpeg.
- `soundtrack.py`: synthesizes the music bed and the whooshes at each scene cut (`python3 launch/soundtrack.py out.wav`). Needs numpy only.

To mux the audio in: `ffmpeg -i silent.mp4 -i out.wav -c:v copy -c:a aac -shortest tessera-launch.mp4`

Scenes: brand open → "Private markets. Now on-chain." → live asset cards → $250,000 → $1 minimum → a buy ticket being filled → 24/7 trading → proof-of-reserve oracle diagram → exit simulator chart → legacy vs. Tessera → portfolio phone → mosaic build → logo outro.

The timings in `index.html` (`SCENES`) and the cue times in `soundtrack.py` (`CUTS`) must stay in step.
