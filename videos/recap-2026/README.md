# Tessera 2026 recap

1920x1080, 30 fps, 2:30. Real voices from interviews, ads and event videos, over three tracks: a tense opening written in `audio.py`, the bed in `brand-kit/music`, then a 109 BPM song whose drop lands at 1:12, on London.

- `src/Recap.tsx`: the edit, timed in beats (beat 130 is the drop; `M(k)` is beat k of the second track, `T(s)` is seconds)
- `scripts/shots.txt`: every shot, with its source video, in-point and speed
- `scripts/cut.sh` → `audio.py <closing song file>` → `npx remotion bundle src/index.ts --public-dir=build/public --out-dir=build/bundle` → `render.sh`

Not in the repo: the finished video (83 MB), the song, and the source videos and photos from @Tessera_PE's X posts, three excerpts of a CEO podcast (`p_*.mp4`), and three AI clips from the creator's own posts (`usr_*.mp4`). Put the videos in `build/hq/` and the photos in `build/public/p/`, and copy `brand-kit/fonts` and `brand-kit/company-logos` into `build/public/`. The song is copyrighted, so check the rights before posting.
