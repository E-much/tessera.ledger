import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {createStage} from './world/stage.js'; import {SCENES, TIMELINE} from './scenes.js';
const FONTS = [['Playfair', 700, 'playfair-display-latin-700-normal'], ['Playfair', 900, 'playfair-display-latin-900-normal'], ['Oswald', 500, 'oswald-latin-500-normal'], ['Oswald', 700, 'oswald-latin-700-normal'], ['Inter', 500, 'inter-latin-500-normal'], ['Inter', 600, 'inter-latin-600-normal'], ['Inter', 700, 'inter-latin-700-normal'], ['Outfit', 800, 'outfit-800']];
let fonts; const loadFonts = () => fonts || (fonts = Promise.all(FONTS.map(async ([f, w, u]) => { const x = new FontFace(f, `url(${staticFile(`fonts/${u}.woff2`)})`, {weight: String(w)}); await x.load(); document.fonts.add(x); })));
const shadow = '0 3px 0 rgba(0,0,0,.55), 0 0 26px rgba(0,0,0,.75), 0 8px 34px rgba(0,0,0,.8)';
// captions: up to four short words, never across a sentence or scene break
export const CHUNKS = (() => { const r = [], cl = []; let c = []; const len = (a) => a.map((x) => x.w).join(' ').length; TIMELINE.words.forEach((w) => { if (c.length && c[0].sc !== w.sc) { cl.push(c); c = []; } c.push(w); if (/[.,?]$/.test(w.w)) { cl.push(c); c = []; } }); if (c.length) cl.push(c);
  // split each clause into even lines so no word is left alone
  for (const ws of cl) { const best = (from, n) => { if (n === 1) { const L = len(ws.slice(from)); return L > 21 ? [1e9, []] : [L * L, [ws.length]]; } let b = [1e9, []]; for (let k = from + 1; k < ws.length; k++) { const L = len(ws.slice(from, k)); if (L > 21) break; const q = best(k, n - 1); if (q[0] + L * L < b[0]) b = [q[0] + L * L, [k, ...q[1]]]; } return b; }; let n = 1, b = best(0, 1); while (b[0] >= 1e9) b = best(0, ++n); let p = 0; for (const k of b[1]) { r.push(ws.slice(p, k)); p = k; } }
  return r.map((ws, i) => ({ws, s: ws[0].s - .06, e: Math.min(ws.at(-1).e + .3, r[i + 1] ? r[i + 1][0].s - .06 : 1e9)})); })();
const Captions = ({t}) => { const c = CHUNKS.find((x) => t >= x.s && t < x.e); if (!c) return null; const k = interpolate(t - c.s, [0, .13], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}); let hot = 0; c.ws.forEach((w, i) => { if (t >= w.s - .04) hot = i; });
  return <div style={{position: 'absolute', left: 40, right: 40, top: 1296, height: 224, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', fontFamily: 'Outfit', fontWeight: 800, fontSize: 94, letterSpacing: -1.5, textShadow: shadow, opacity: k, transform: `translateY(${(1 - k) * 22}px) scale(${.94 + .06 * k})`}}>{c.ws.map((w, i) => <span key={i} style={{color: i === hot ? '#ffcf5e' : '#fffaf0', transform: `scale(${i === hot ? 1.05 : 1})`}}>{w.w}</span>)}</div>; };
const EndCard = ({t}) => { const l = (d) => interpolate(t, [d, d + .55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(.16, 1, .3, 1)}); return <><div style={{position: 'absolute', inset: 0, opacity: l(0), background: 'linear-gradient(180deg, rgba(4,10,7,.78) 0%, rgba(4,10,7,.66) 30%, transparent 46%)'}} />{['Follow so you', "don't miss it."].map((x, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 215 + i * 134, textAlign: 'center', fontFamily: 'Outfit', fontWeight: 800, fontSize: 130, lineHeight: 1, letterSpacing: -3.5, color: '#fffaf0', textShadow: shadow, opacity: l(i * .14), transform: `translateY(${(1 - l(i * .14)) * 60}px)`}}>{x}</div>)}</>; };

const at = Object.fromEntries(SCENES.map((s, i) => [s.id, i])), A = (id) => SCENES[at[id]].at;
const TR = [{to: 'ticket', pre: .35, post: .3, mode: 1}, {to: 'paid', pre: 1.25, post: .25, mode: 3}, {to: 'late', pre: .12, post: .14, mode: 1}, {to: 'answers', pre: .28, post: .24, mode: 2}, {to: 'end', pre: .3, post: .3, mode: 2}];
const draw = (st, t, f) => {
  const run = (id, slot, tt = t - A(id)) => st.render(SCENES[at[id]].run, tt, f, slot);
  const r0 = A('late') - 1.5, r1 = A('late') - .12; const paidAt = (x) => (x > r0 ? (r0 - A('paid')) * (1 - Math.min(1, (x - r0) / (r1 - r0))) : x - A('paid')); // rewind
  for (const x of TR) { const a = A(x.to), k = (t - a + x.pre) / (x.pre + x.post); if (k > 0 && k < 1) { const from = SCENES[at[x.to] - 1].id; run(from, 0, from === 'paid' ? paidAt(t) : undefined); run(x.to, 1); if (x.mode === 3) run('late', 2, SCENES[at.late].D - .5); st.mix(x.mode, k); return; } }
  let i = SCENES.length - 1; while (i && t < SCENES[i].at - 1e-6) i--; const s = SCENES[i]; const rw = s.id === 'paid' && t > r0; run(s.id, 0, s.id === 'paid' ? paidAt(t) : undefined); st.mix(0, t % 10, rw ? 1 : 0);
};
export const Main = () => {
  const f = useCurrentFrame(), {fps, width, height} = useVideoConfig(), t = f / fps, ref = useRef(null), stage = useRef(null), [ready, setReady] = useState(false), h = useRef(null);
  if (!h.current || h.current.f !== f) h.current = {f, id: delayRender(`frame ${f}`, {timeoutInMilliseconds: 240000})};
  useLayoutEffect(() => { loadFonts().then(() => { stage.current = createStage(ref.current, width, height); setReady(true); }); }, []);
  useLayoutEffect(() => { if (!ready) return; draw(stage.current, t, f); stage.current.S.r.getContext().finish(); continueRender(h.current.id); }, [ready, f]);
  const ec = A('end') + TIMELINE.ev.end.card;
  return <AbsoluteFill style={{background: '#050b08'}}><canvas ref={ref} width={width} height={height} style={{width, height}} /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 60%, rgba(4,10,7,.55) 69%, rgba(4,10,7,.55) 79%, rgba(4,10,7,.3) 100%)'}} />{t > ec && <EndCard t={t - ec} />}<Captions t={t} />{t > 119.5 && <AbsoluteFill style={{background: '#050b08', opacity: (t - 119.5) * 2}} />}</AbsoluteFill>;
};
