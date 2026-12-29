# Cloakroom ticket: explainer, 1080x1920, 30 fps, 2:00

What happens to a token when all the shares behind it are sold. Built with Remotion and three.js; every visual is drawn in code.

1. `npm install`
2. `scripts/voice.py` records the voice from `SCRIPT.md` (the chosen take is in `voice/`). `scripts/align.py` measures the real word times.
3. `scripts/timeline.py` writes `src/timeline.json`: scene times, word times and the cue sheet used by picture, captions and sound.
4. `scripts/mix.py` writes `build/mix.wav`; `scripts/check_sync.py` compares captions with the voice.
5. `node scripts/stills.mjs DIR t1 t2 ...` renders check frames; `node scripts/render.mjs [parts]` renders `build/parts/NN.mp4` (resumable, 10 s each).
6. `scripts/finish.sh` joins the parts with the sound into `build/tessera-ticket.mp4`.

- Facts checked 29 December 2026 against https://terms.tessera.pe/ (section 2.2) and https://terms.tessera.pe/disclosures (last updated 14 December 2026).
- Music: "Deadly Roulette" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License, http://creativecommons.org/licenses/by/4.0/ (credit required when posting).
- Sound effects: Mixkit (mixkit.co), Mixkit sound effects free licence.
