# Tessera explainer video

135 s, 1920x1080, 30 fps, built in Remotion. Voice: the owner's recordings. Music: the song from the reference video they supplied.

1. `python3 scripts/voice.py`: joins the recordings (`voice/Ifo_*.m4a`, not in this public repo) and writes `src/timeline.json` and `out/captions.srt`.
2. `python3 scripts/audio.py`: lays the song (`out/song.wav`, not in the repo) under the voice so its drop lands on the word "Tessera". Writes `public/mix.wav`.
3. `npx remotion render src/index.ts Main out/raw.mp4 --crf=16 --concurrency=4 --browser-executable=/opt/pw-browsers/chromium`
4. `python3 scripts/flash.py out/raw.mp4`: looks for one-frame glitches. `scripts/sheet.mjs` makes contact sheets.

Owner's rules for this video: real Tessera logo (`public/brand`), nothing about Tessera Desk, no captions of whole sentences (key words, logos and visuals only),
no text near the frame edges, keep the ums, music only from the reference.

`src/kit.tsx` holds the motion toolkit, `src/Main.tsx` the scenes. Frames are tied to spoken words with `W(recording, word)`.
