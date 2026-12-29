# Tessera 2026 recap

1920x1080, 30 fps, about 3:03. Runs month by month, January to December: each month's name fills the frame with its own footage inside the letters, then the camera flies through one of them. The CEO is on screen once, for about four seconds in the opening; after that only their voice, taken from real interviews. Two songs, nothing synthesized: the first (140 BPM) leads the opening to October, the second (109 BPM) drops on November.

- `src/Recap.tsx`: the edit. `S` is seconds, `K` bars of the first song counted from the 2026 title, `N` beats of the closing song counted from its drop
- `src/letters.ts`: measured letter positions for the month names; `src/posts.ts`: Tessera's posts, word for word
- `scripts/shots.txt`: every shot, with its source video, in-point and speed
- `scripts/cut.sh` → `audio.py <first song> <closing song>` → `npx remotion bundle src/index.ts --public-dir=build/public --out-dir=build/bundle` → `render.sh`

Not in the repo: the finished video (83 MB), the song, and the source videos and photos from @Tessera_PE's X posts, excerpts of a CEO podcast (`p_*.mp4`), and two CEO interview clips from the creator's own posts (`ceo_*.mp4`). Put the videos in `build/hq/` and the photos in `build/public/p/`, and copy `brand-kit/fonts` and `brand-kit/company-logos` into `build/public/`. The song is copyrighted, so check the rights before posting. The post pictures shown in the edit go in `build/public/x/` (see `src/posts.ts`).
