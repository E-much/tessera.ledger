# Ohm's law: 30-second explainer

1920x1080, 30 fps, 900 frames, no audio. Built in Remotion.

```bash
npm install
npx remotion render src/index.ts OhmsLaw out/ohms-law.mp4 --codec=h264 --crf=16 --color-space=bt709
```

Preview while editing: `npx remotion studio src/index.ts`

**Sound:** `npm run sound` rebuilds `public/sound.m4a`. It reads its timing from the picture: every dot that passes the meter plays a note, so the rhythm halves when the current halves. In `scripts/sound.py`, `SOFT` sets how loud the notes, counter and movement sounds are behind the beat. Run it again after changing any timing.

**Add a voiceover:** put the file in `public/` (for example `public/voiceover.mp3`), then add `--props='{"voiceover":"voiceover.mp3"}'` to the render command. The soundtrack drops to 35% under it.
**Change the timing:** every start time is in `src/timing.ts`, in frames (30 = 1 second). The camera path, the voltage and the resistances are there too.

**Components** (`src/components/`): `Battery`, `Resistor`, `Wire`, `CurrentDots`, `Readout`, `Equation` (and `MorphEquation`, whose letters rearrange), `Callout`, `Roll` (odometer digits), `Camera`, `Meter` (ammeter) and `Rhythm` (one tick per dot).

The resistance is the only number that is animated. The label, the equation, the readout and the dot speed are all worked out from it, so they can't disagree.
