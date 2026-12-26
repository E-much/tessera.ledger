import {DURATION, OHMS_A, OHMS_B, T} from './timing.ts';
/** The machine, centred on x = 0. The V is a funnel, the Ω under it is a gate, the I is what falls out. */
export const DOT = 11;
export const V = {top: 130, tip: 430, halfTop: 300, half: 107, stroke: 58};   // `half`: centre line at the open tip
export const OMEGA = {y: 575, r: 115, stroke: 44};
export const I = {top: 762, bottom: 1000, stroke: 44, halfWidth: 112};
const smooth = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u*u*(3 - 2*u); };
/** Resistance at any frame. Labels, readout and gate all follow it. */
export const ohmsAt = (f: number) => OHMS_A + (OHMS_B - OHMS_A)*smooth((f - T.tighten.start)/T.tighten.length);
/** Half the gate opening in pixels. GATE_B is tuned so that exactly half as many dots get through (see `npm run check-flow`). */
export const GATE_A = 72, GATE_B = 40;
export const gateAt = (f: number) => (GATE_A + (GATE_B - GATE_A)*smooth((f - T.tighten.start)/T.tighten.length))*smooth((f - T.open.start)/T.open.length);
export type Dot = {id: number; x: number; y: number};

let cache: Dot[][] | null = null;
/** Small disc simulation: dots fall at a steady speed and push each other apart. Same result on every run. */
export const simulate = (): Dot[][] => {
  if (cache) return cache;
  let seed = 7; const rnd = () => (seed = (seed*16807)%2147483647)/2147483647;
  const SUB = 6, ITER = 4, D = DOT*2, gateTop = OMEGA.y - OMEGA.r - OMEGA.stroke/2, R = OMEGA.r + OMEGA.stroke/2;
  const slope = (V.halfTop - V.half)/(V.tip - V.top), nrm = Math.hypot(1, slope), tipInner = V.half - V.stroke/2*nrm;
  let dots: (Dot & {vx: number})[] = [], id = 0; const frames: Dot[][] = [];
  for (let f = 0; f < DURATION; f++) {
    const s = gateAt(f), above = dots.filter((d) => d.y < gateTop).length, full = 235;
    const want = f < T.fill.start ? 0 : full*Math.min(1, (f - T.fill.start)/(T.fill.end - T.fill.start));
    for (let k = 0; k < 4 && above + k < want; k++) dots.push({id: id++, x: (rnd() - .5)*330, y: -30 - k*26 - rnd()*20, vx: 0});
    for (let q = 0; q < SUB; q++) {
      for (const d of dots) { d.y += (d.y < V.top ? 15 : d.y < gateTop - 40 ? 12 : 7)/SUB; d.x += (rnd() - .5)*.12; }
      for (let it = 0; it < ITER; it++) {
        const grid = new Map<number, number[]>(), key = (x: number, y: number) => Math.floor(x/D)*4096 + Math.floor((y + 400)/D);
        dots.forEach((d, i) => { const k = key(d.x, d.y); const g = grid.get(k); if (g) g.push(i); else grid.set(k, [i]); });
        dots.forEach((a, i) => { if (a.y > gateTop + 60) return; for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++) for (const j of grid.get(key(a.x + gx*D, a.y + gy*D)) ?? []) { if (j <= i) continue; const b = dots[j], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || .01; if (l >= D) continue; const p = (D - l)/2/l; a.x -= dx*p; a.y -= dy*p; b.x += dx*p; b.y += dy*p; } });
        for (const d of dots) { const side = d.x < 0 ? -1 : 1; let x = Math.abs(d.x);
          if (d.y < V.tip) { const wall = V.half + (V.tip - d.y)*slope - (V.stroke/2 + DOT)*nrm; if (d.y > V.top - 60 && x > wall) { const o = (x - wall)/nrm; x -= o/nrm; d.y -= o*slope/nrm; } }
          else if (d.y < gateTop + OMEGA.stroke) x = Math.min(x, Math.max(0, tipInner - DOT));
          // the two halves of the Ω: rest on top of them, or pass between them
          const lip = Math.max(0, s - DOT);
          if (d.y > gateTop - DOT && d.y < gateTop + OMEGA.stroke) { if (s <= DOT || x > lip) { const sink = d.y - (gateTop - DOT); if (s > DOT && x - lip < sink) x = lip; else { const cx = x - s, top = OMEGA.y - Math.sqrt(Math.max(0, (R + DOT)**2 - Math.max(0, cx)**2)); d.y = Math.min(d.y, top); } } }
          d.x = side*x; }
      }
    }
    dots = dots.filter((d) => d.y < I.bottom + 10);
    frames.push(dots.map(({id, x, y}) => ({id, x, y})));
  }
  return cache = frames;
};
