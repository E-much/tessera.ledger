export type Pt = [number, number];
/** The circuit is a rounded rectangle: battery in the middle of the left side, resistor in the middle of the right side. */
export const BOX = {left: 230, right: 1080, top: 260, bottom: 820, radius: 44};
export const MID = (BOX.top + BOX.bottom)/2, GAP = 34;
const {left, right, top, bottom, radius: R} = BOX;
/** Quarter circle, sampled into short lines. */
const arc = (cx: number, cy: number, from: number, to: number): Pt[] => Array.from({length: 13}, (_, i): Pt => { const a = (from + (to - from)*i/12)*Math.PI/180; return [cx + R*Math.cos(a), cy + R*Math.sin(a)]; });
export const zigzag = (length: number, amp: number, peaks = 6): Pt[] => {
  const y = MID - length/2, step = length/peaks;
  return [[right, y], ...Array.from({length: peaks}, (_, i): Pt => [right + (i%2 ? -amp : amp), y + step*(i + .5)]), [right, y + length]];
};
/** Wire pieces, each in the order it is drawn. The top wire is where the title underline lands. */
export const topWire: Pt[] = [[left + R, top], [right - R, top]];
export const topLeft: Pt[] = [...arc(left + R, top + R, 270, 180), [left, MID - GAP/2]];
export const topRight = (length: number): Pt[] => [...arc(right - R, top + R, 270, 360), [right, MID - length/2]];
export const bottomLeft: Pt[] = [[left, MID + GAP/2], ...arc(left + R, bottom - R, 180, 90), [(left + right)/2, bottom]];
export const bottomRight = (length: number): Pt[] => [[right, MID + length/2], ...arc(right - R, bottom - R, 0, 90), [(left + right)/2, bottom]];
/** Whole loop, clockwise from the battery's positive plate. */
export const loop = (length: number, amp: number): Pt[] => [...[...topLeft].reverse(), ...topRight(length), ...zigzag(length, amp).slice(1), ...bottomRight(length).slice(1), ...[...bottomLeft].reverse().slice(1), [left, MID - GAP/2]];
export const toPath = (p: Pt[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
const seg = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const pathLength = (p: Pt[]) => p.slice(1).reduce((s, q, i) => s + seg(p[i], q), 0);
/** The part of a path between two distances along it. */
export const slice = (p: Pt[], from: number, to: number): Pt[] => {
  const res: Pt[] = []; let d = 0;
  for (let i = 1; i < p.length; i++) { const l = seg(p[i-1], p[i]), at = (t: number): Pt => [p[i-1][0] + (p[i][0] - p[i-1][0])*t, p[i-1][1] + (p[i][1] - p[i-1][1])*t];
    if (l > 0 && d + l >= from && d <= to) { if (!res.length) res.push(at(Math.max(0, (from - d)/l))); res.push(at(Math.min(1, (to - d)/l))); } d += l; }
  return res;
};
