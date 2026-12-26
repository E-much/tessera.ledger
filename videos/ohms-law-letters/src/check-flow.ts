import {simulate, OMEGA} from './physics.ts';
const t0 = Date.now(), fr = simulate(), y = OMEGA.y;
const flow = (a: number, b: number) => { let n = 0; for (let f = a + 1; f <= b; f++) { const p = new Map(fr[f-1].map((d) => [d.id, d.y])); for (const d of fr[f]) if (d.y >= y && (p.get(d.id) ?? 0) < y) n++; } return n/(b - a); };
const A = flow(370, 510), B = flow(600, 880); let worst = 0;
for (const f of [250, 300, 420, 505, 560, 650, 800]) { const d = fr[f]; for (let i = 0; i < d.length; i++) for (let j = 0; j < i; j++) worst = Math.max(worst, 22 - Math.hypot(d[i].x - d[j].x, d[i].y - d[j].y)); }
console.log({ms: Date.now() - t0, dots4: A.toFixed(3), dots8: B.toFixed(3), ratio: (B/A).toFixed(3), max: Math.max(...fr.map((d) => d.length)), worstOverlap: worst.toFixed(1), xMax: Math.max(...fr.flat().filter((d) => d.y > 440 && d.y < 480).map((d) => Math.abs(d.x))).toFixed(0)});
