# Tacit: "Signal Lost"

76.5 s, 1920x1080, 30 fps. Payments seen through security cameras, people watching a wall of screens, the news, every screen goes dark, then Tacit.

- `src/cues.ts` scene times. `src/wall.tsx` the 3D control room. `src/Film.tsx` everything before Tacit. `src/tacit.tsx` the Tacit part, taken from `../tacit-unwatched`.
- Voices: `takes.py` and `voices.py` make the deep narrator (Parler-TTS mini v1.1, a described voice, nobody's real voice). `clear-voice/` makes the same narrator clearer and lighter for the Tacit part (`audio/t-*.wav`), cut at his own pauses. `audio/news-*.wav` are the two news voices (Kokoro).
- `footage/`: `ph.py` tracks the phone screen, `comp.py` puts an app on it, `cut2.py` cuts people from green screen, `sync.py` finds the moment in a clip where the real mouth movement fits the words best. Nobody's face is altered.
- `mix.py [music]` voice + effects (+ music). `render.sh <music>` full render, `tail.sh` redraws from a frame to the end, `join.sh <music>` sound only, `t.sh 20,45 name` preview frames, `qa.py <video>` finds broken frames.
- Not in git (download again): footage frames in `public/`, `audio/sfx/`, and the version with the music "Delirium" (Mixkit 605).
- Footage (Mixkit ids, Stock Video Free License): 18247 28300 134 101 41199 4401 26091 4548 41188 39785 26092 3433 61 31378 41400 4859 28293 28287 28288 28302 4832. Clips marked "Restricted" on Mixkit are for personal use only: don't use them here.
- App screens are real captures of tacit.finance. The wallet screen, addresses and balances on the camera feeds are made up.
