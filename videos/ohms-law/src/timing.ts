/** Every timing in the video lives here (frames, 30 fps). Move these to fit a voiceover. */
export const FPS = 30;
export const DURATION = 900;
export const T = {
  title:    {letters: 6, underline: 34, exit: 100, handoff: 110},
  build:    {legs: 146, battery: 164, resistor: 172, close: 196, callouts: 226, meter: 256},
  flow:     {start: 300, symbolic: 322, numeric: 362, readout: 384, count: 50},
  increase: {change: 526, length: 53},
  outro:    {start: 718, morph: 730, morphLength: 46, line: 792, grow: 800, shrink: 824},
};
/** Tuned so that dots reach the meter exactly on the beat, before and after the change. Re-check with `node build/cues.js` after moving `flow` or `increase`. */
export const TUNE = {phase: 0.0333};
/** Camera path: [frame, centre x, centre y, zoom]. */
export const CAMERA: [number, number, number, number][] = [
  [0, 960, 540, 1], [104, 960, 540, 1.05], [166, 655, 530, 1.2], [290, 655, 540, 1.13], [352, 960, 540, 1], [484, 975, 540, 1.03],
  [526, 1235, 540, 1.27], [640, 1235, 540, 1.32], [706, 960, 540, 1], [780, 960, 540, 1], [900, 960, 540, 1.035],
];
/** Volts, and the resistance before and after. Current is always worked out from I = V / R. */
export const VOLTS = 12, OHMS_A = 4, OHMS_B = 8;
export const AMPS_A = VOLTS/OHMS_A, AMPS_B = VOLTS/OHMS_B;
