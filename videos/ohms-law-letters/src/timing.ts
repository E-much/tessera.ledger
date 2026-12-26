/** Every timing in the video lives here (frames, 30 fps). Move these to fit a voiceover. */
export const FPS = 30;
export const DURATION = 900;
export const T = {
  title: {letters: 5, underline: 36, exit: 96},
  build: {omega: 104, v: 140, vOpen: 176, i: 168, push: 206},
  fill:  {start: 192, end: 296},            // dots pour into the V and wait on the closed gate
  open:  {start: 312, length: 26},          // the gate opens to 4 ohms
  count: {start: 330, length: 50},
  tighten: {start: 510, length: 60},        // the gate closes to 8 ohms
  ghost: 590,
  outro: {start: 712, letters: 726, length: 46, line: 796},
};
/** Volts, and the resistance before and after. Current is always worked out from I = V / R. */
export const VOLTS = 12, OHMS_A = 4, OHMS_B = 8;
export const AMPS_A = VOLTS/OHMS_A, AMPS_B = VOLTS/OHMS_B;
