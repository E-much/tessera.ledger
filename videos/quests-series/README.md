# Quests series: four short videos for X

1920x1080, 30 fps, no voiceover. Text comes from the owner's scripts.

| Video | Length | Beat |
|---|---|---|
| `out/1-auction-quests.mp4` | 29 s | 120 BPM |
| `out/2-private-markets.mp4` | 31 s | the owner's song, 122 BPM |
| `out/3-classified-file-001.mp4` | 29 s | 90 BPM |
| `out/4-usdc-quests.mp4` | 19 s | 129 BPM |

`npm install`, then `bash scripts/render.sh V1` (V1 to V4). Scenes are in `src/V*.tsx`, timed in beats; `scripts/music.py` uses the same beat numbers.
Run `scripts/stills.mjs` for contact sheets. Delete `build/` after changing a scene or the music.
