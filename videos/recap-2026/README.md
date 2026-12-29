# Tessera 2026 recap

1920x1080, 30 fps, 2:30. Runs month by month, January to December. The CEO is on screen once, for about four seconds in the opening; after that only their voice, taken from real interviews. Two songs, nothing synthesized: the first (140 BPM) leads January to October, the second (109 BPM) drops at 1:12, on London.

- `src/Recap.tsx`: the edit, timed in beats (beat 130 is the drop, and scenes before it are pinned to the first song's bars in `PIN`; `T(s)` turns seconds into beats)
- `scripts/shots.txt`: every shot, with its source video, in-point and speed
- `scripts/cut.sh` → `audio.py <first song> <closing song>` → `npx remotion bundle src/index.ts --public-dir=build/public --out-dir=build/bundle` → `render.sh`

Not in the repo: the finished video (83 MB), the song, and the source videos and photos from @Tessera_PE's X posts, excerpts of a CEO podcast (`p_*.mp4`), and two CEO interview clips from the creator's own posts (`ceo_*.mp4`). Put the videos in `build/hq/` and the photos in `build/public/p/`, and copy `brand-kit/fonts` and `brand-kit/company-logos` into `build/public/`. The song is copyrighted, so check the rights before posting. The post pictures shown in the edit go in `build/public/x/` (see `src/posts.ts`).
