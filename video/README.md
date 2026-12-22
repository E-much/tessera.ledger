# Tessera explained (1920x1080, 30 fps)

**Work in progress.** This is being rebuilt as a cut of about 130 seconds. `src/kit.tsx` is the new motion toolkit, but `src/Main.tsx` still holds the scenes of the 180-second version, so the project does not compile right now. The last version that renders is commit 5c2f7d4. `scripts/voiceover.md` is the new script, and it replaces `scripts/script.json` once it is recorded.

Built with Remotion. The narration text is in `scripts/script.json`; the scenes are in `src/Main.tsx`; the colours, from the brand book, are in `src/kit.tsx`.

    npm install
    python3 scripts/vo.py            # narration (ElevenLabs); makes missing lines only, or name a line to redo it
    python3 scripts/timeline.py      # scene timings and out/captions.srt
    python3 scripts/audio.py         # song + voice mix; needs numpy and out/song.wav
    npm run render

`public/mix.wav` isn't in the repo either, because it contains that song. `out/song.wav` is the soundtrack of the reference video and isn't in the repo: `ffmpeg -i reference.mp4 -vn -ar 44100 -ac 2 out/song.wav`

The facts were checked against Tessera's docs, terms and blog on 22 December 2026. Recheck the T-SpaceX redemption status before reusing them.

The raw render is very large because of the film grain. Encode the upload version from it:

    ffmpeg -i out/tessera-explained.mp4 -vf "hqdn3d=3:3:14:14,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset veryfast -crf 20 -maxrate 6M -bufsize 12M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 192k -t 180 -movflags +faststart out/tessera-explained-final.mp4
