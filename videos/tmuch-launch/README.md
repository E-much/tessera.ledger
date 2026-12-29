# T-Much launch ad

1920x1080, 30 fps, 39.2 s, cut to the owner's 160 BPM track. Real 3D scene (three.js) rendered frame by frame,
with motion blur and depth of field from 14 to 48 accumulated camera samples per frame.

- `src/util.js`: every timing in one place. `src/screen.js`: the phone screens and all bot/alert wording. `src/scene.js`: phone model, lights, camera shots.
- `scripts/prep.py`: cuts the real icons out of the home screen screenshot. `scripts/mix.py`: song edit and sound effects.

Not in the repo (it is public): the lock and home screenshots and the song.

1. `npm install`, then fill `pub/` with `lock.png` and `home.png` (the screenshots), the Inter woff2 files from `@fontsource/inter`,
   the Outfit fonts from `brand-kit/`,
   and the emoji PNGs from `emoji-datasource-apple` as `e_<code>.png`.
2. `python3 scripts/prep.py`, `npm run build`, `mkdir st`, check frames with `node render.mjs stills 0 12.5 23.6`, then `bash all.sh`.
3. Convert the song to `track.wav` (44.1 kHz), run `python3 scripts/mix.py`, then join `fr/%05d.jpg` and `mix.wav` with ffmpeg.

Colours: silver phone, near-black background, Tessera lime `#CFF991` for the price spike, alert glow and bot logo.

Bot logo (`src/logo.js`): `npx esbuild src/logo.js --bundle --outfile=logo.bundle.js`, `mkdir logo`, `node logo.mjs`, `python3 scripts/logo_finish.py`,
then copy `logo/bell-1024.png` to `pub/botpic.png` before rendering the ad.
