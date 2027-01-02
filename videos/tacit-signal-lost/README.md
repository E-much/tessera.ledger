# Tacit: "Signal Lost"

68.5 s, 1920x1080, 30 fps. Payments seen through security cameras, a control room with people watching, the news, then every screen goes dark and Tacit opens in daylight.

- `src/cues.ts` scene and voice times. `src/wall.tsx` the 3D control room. `src/Film.tsx` all scenes.
- `takes.py` records narrator takes (Parler-TTS mini v1.1, a described voice, nobody's real voice); `voices.py` lowers, shapes and cuts them into `audio/`. `audio/news-*.wav` are the two news voices (Kokoro).
- `mix.py [music]` voice + effects (+ music). `render.sh <music>` full render, `join.sh <music>` sound only, `t.sh 20,45 name` preview frames, `qa.py <video>` finds broken frames.
- Not in git (Mixkit free licence, download again): footage frames in `public/`, `audio/sfx/`, and the version with the music "Delirium" (Mixkit 605).
- Footage clips (Mixkit ids): 23168 45662 8744 41199 11691 26091 4548 41188 23888 39785 26092 47018 18247 31378 46990 4859.
- App screens are real captures of tacit.finance. Addresses and balances on the camera feeds are made up.
