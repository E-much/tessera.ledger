/** Every timing in the video lives here (frames, 30 fps). Move these to fit a voiceover. */
export const FPS = 30;
export const DURATION = 900;
export const T = {
  title:    {start: 0,   end: 120},
  build:    {start: 120, battery: 126, wireOut: 144, resistor: 186, wireBack: 206, labels: 232},
  flow:     {start: 300, symbolic: 318, numeric: 362, readout: 392, count: 44},
  increase: {start: 480, change: 510, length: 60, equation: 574},
  outro:    {start: 720, move: 40, formula: 744, line: 786},
};
/** Volts, and the two resistances. Current always comes from I = V / R. */
export const VOLTS = 12, OHMS_A = 4, OHMS_B = 8;
export const AMPS_A = VOLTS/OHMS_A, AMPS_B = VOLTS/OHMS_B;
