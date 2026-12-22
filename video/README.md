# Tessera explained (180 s, 1920x1080, 30 fps)

Built with Remotion. The narration text is in `scripts/script.json`; the scenes are in `src/Main.tsx`; the colours, from the brand book, are in `src/kit.tsx`.

    npm install
    python3 scripts/vo.py            # narration (ElevenLabs); makes missing lines only, or name a line to redo it
    python3 scripts/timeline.py      # scene timings and out/captions.srt
    python3 scripts/audio.py         # song + voice mix; needs numpy and out/song.wav
    npm run render

`public/mix.wav` isn't in the repo either, because it contains that song. `out/song.wav` is the soundtrack of the reference video and isn't in the repo: `ffmpeg -i reference.mp4 -vn -ar 44100 -ac 2 out/song.wav`

The facts were checked against Tessera's docs, terms and blog on 22 December 2026. Recheck the T-SpaceX redemption status before reusing them.
