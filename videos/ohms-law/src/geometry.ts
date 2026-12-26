export type Pt = [number, number];
/** The circuit is a rectangle: battery in the middle of the left side, resistor in the middle of the right side. */
export const BOX = {left: 330, right: 1040, top: 270, bottom: 810};
export const MID = (BOX.top + BOX.bottom)/2, GAP = 34;
export const zigzag = (length: number, amp = 36, peaks = 6): Pt[] => {
  const top = MID - length/2, step = length/peaks;
  return [[BOX.right, top], ...Array.from({length: peaks}, (_, i): Pt => [BOX.right + (i%2 ? -amp : amp), top + step*(i + .5)]), [BOX.right, top + length]];
};
export const wireOut = (length: number): Pt[] => [[BOX.left, MID - GAP/2], [BOX.left, BOX.top], [BOX.right, BOX.top], [BOX.right, MID - length/2]];
export const wireBack = (length: number): Pt[] => [[BOX.right, MID + length/2], [BOX.right, BOX.bottom], [BOX.left, BOX.bottom], [BOX.left, MID + GAP/2]];
export const toPath = (p: Pt[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
export const pathLength = (p: Pt[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
export const pointAt = (p: Pt[], d: number): Pt => {
  for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i-1][0], p[i][1] - p[i-1][1]); if (d <= l) return [p[i-1][0] + (p[i][0] - p[i-1][0])*d/l, p[i-1][1] + (p[i][1] - p[i-1][1])*d/l]; d -= l; }
  return p[p.length - 1];
};
