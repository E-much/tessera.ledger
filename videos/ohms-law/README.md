# Ohm's law: 30-second explainer

1920x1080, 30 fps, 900 frames, no audio. Built in Remotion.

```bash
npm install
npx remotion render src/index.ts OhmsLaw out/ohms-law.mp4 --codec=h264 --crf=16 --color-space=bt709
```

Preview while editing: `npx remotion studio src/index.ts`

**Add a voiceover:** put the file in `public/` (for example `public/voiceover.mp3`), then add `--props='{"voiceover":"voiceover.mp3"}'` to the render command.
**Change the timing:** every start time is in `src/timing.ts`, in frames (30 = 1 second). The voltage and resistances are there too, and the current is worked out from them.

**Components** (`src/components/`): `Battery`, `Resistor`, `Wire`, `CurrentDots`, `Readout`, `Equation`.
