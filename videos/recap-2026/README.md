# Tessera 2026 recap

1920x1080, 30 fps, 2:30, no voiceover. Cut to one song at 109 BPM; its drop lands at 1:12, on London.

- `src/Recap.tsx`: the edit, timed in beats (beat 130 is the drop)
- `scripts/shots.txt`: every shot, with its source video, in-point and speed
- `scripts/cut.sh` → `audio.py <song file>` → `npx remotion bundle src/index.ts --public-dir=build/public --out-dir=build/bundle` → `render.sh`

Not in the repo: the finished video (83 MB), the song, and the source videos and photos from @Tessera_PE's X posts. Put the videos in `build/hq/` and the photos in `build/public/p/`, and copy `brand-kit/fonts` and `brand-kit/company-logos` into `build/public/`. The song is copyrighted, so check the rights before posting.
