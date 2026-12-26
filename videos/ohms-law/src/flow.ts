import {Easing, interpolate, spring} from 'remotion';
import {BOX, loop, pathLength} from './geometry';
import {AMPS_A, DURATION, FPS, OHMS_A, OHMS_B, T, TUNE, VOLTS} from './timing';
/** Everything that is worked out from the resistance: current, dot speed, and the moments a dot passes the meter.
 *  The picture and the sound both read from here, so they can't drift apart. */
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (f: number, start: number, length: number) => interpolate(f, [start, start + length], [0, 1], {easing: Easing.bezier(0.65, 0, 0.35, 1), ...clamp});
export const ohmsAt = (f: number) => OHMS_A + (OHMS_B - OHMS_A)*ease(f, T.increase.change, T.increase.length);
/** The number on the readout: counts up once, then follows I = V / R. */
export const ampsShown = (f: number) => f < T.increase.change ? AMPS_A*ease(f, T.flow.readout + 6, T.flow.count) : VOLTS/ohmsAt(f);
/** The resistor stretches with an overshoot and thins slightly, like a spring. */
export const resistorLength = (f: number) => 230 + 165*spring({frame: f - T.increase.change - 4, fps: FPS, config: {damping: 8.5, stiffness: 70}});
export const resistorWidth = (length: number) => 42 - (length - 230)*.045;
export const loopAt = (f: number) => { const l = resistorLength(f); return loop(l, resistorWidth(l)); };
/** 25 dots, 3 px per frame per amp: at 3 A a dot passes every 12 frames, at 1.5 A every 24. */
export const DOTS = 25, BASE = 2700, PX_PER_AMP = 3;
export const speedAt = (f: number) => PX_PER_AMP*VOLTS/ohmsAt(f);
export const METER = {x: (BOX.left + BOX.right)/2, y: BOX.top, r: 40};
let table: number[] | null = null;
/** How far the dots have moved by frame f, as a fraction of the loop. Added up frame by frame, so nothing ever jumps. */
export const phaseAt = (f: number) => {
  if (!table) { table = [TUNE.phase/DOTS]; for (let i = 0; i <= DURATION; i++) table.push(table[i] + (i < T.flow.start ? 0 : speedAt(i)*spring({frame: i - T.flow.start, fps: FPS, config: {damping: 30, stiffness: 40}})/BASE)); }
  return table[Math.max(0, Math.min(DURATION, Math.round(f)))];
};
let hits: number[] | null = null;
/** Frames (with decimals) at which a dot is exactly on the meter. */
export const passes = () => {
  if (hits) return hits;
  const toMeter = pathLength(loopAt(0).filter(([x, y], i, a) => i < a.findIndex((p) => p[0] > METER.x))) + METER.x - BOX.left - BOX.radius;
  const k = (f: number) => DOTS*(phaseAt(f) - toMeter/pathLength(loopAt(f)));
  hits = []; let prev = k(T.flow.start);
  for (let f = T.flow.start + 1; f < DURATION; f++) { const now = k(f); if (Math.floor(now) > Math.floor(prev)) hits.push(f - (now - Math.floor(now))/(now - prev)); prev = now; }
  return hits;
};
