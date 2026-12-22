import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, staticFile, delayRender, continueRender} from 'remotion';
import tl from './timeline.json';

// Colours are the exact tokens in the Tessera brand book.
export const C = {cream:'#FAF8F3', deep:'#F0EDE4', ink:'#0F0F0D', lime:'#CFF991', soft:'#B8E870', green:'#2A6A14', bright:'#B6F26A',
  canvas:'#070706', surface:'#111110', panel:'#141A10', text:'#F8F6EF', muted:'#686C62', mutedD:'#A6AA9E', sage:'#E7EED4', danger:'#A13A27', dangerD:'#F0876F', dangerSoft:'#FBE7E1', warn:'#E6B85A'};
export const FPS = 30;
export const OVER = 9; // frames each scene overlaps the next one
type Word = [string, number, number];
export const scenes = tl.scenes as unknown as {k:string; start:number; end:number; vo:number; words:Word[]}[];
export const sc = (k:string) => scenes.find((s) => s.k === k)!;
export const len = (k:string) => Math.round(sc(k).end * FPS) - Math.round(sc(k).start * FPS);
const norm = (s:string) => s.toLowerCase().replace(/[.,?]/g, '');
/** Local frame where the n-th word starting with `p` is spoken. */
export const at = (k:string, p:string, n = 0) => {
  const s = sc(k); const w = s.words.filter((x) => norm(x[0]).startsWith(p.toLowerCase()))[n];
  if (!w) throw new Error(`no word "${p}" #${n} in ${k}`);
  return Math.round((s.vo - s.start + w[1]) * FPS) + (k === scenes[0].k ? 15 : 0); // first scene is mounted 15 frames early
};
export const loadFonts = () => {
  const h = delayRender('fonts');
  Promise.all([500, 600, 700, 800].map((w) => new FontFace('Outfit', `url(${staticFile(`fonts/${w}.woff2`)})`, {weight:String(w)}).load().then((f) => (document.fonts as any).add(f)))).then(() => continueRender(h));
};
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const io = Easing.bezier(0.65, 0, 0.35, 1);
export const tw = (f:number, a:number, d:number, x = 0, y = 1, e = out) => interpolate(f, [a, a + d], [x, y], {extrapolateLeft:'clamp', extrapolateRight:'clamp', easing:e});
export const pop = (f:number, a:number, damping = 14) => spring({frame:f - a, fps:FPS, config:{damping, stiffness:150}});
export const Fill = AbsoluteFill;
export const Center:React.FC<{children:React.ReactNode; style?:React.CSSProperties}> = ({children, style}) =>
  <AbsoluteFill style={{alignItems:'center', justifyContent:'center', ...style}}>{children}</AbsoluteFill>;

const hexA = (h:string, a:number) => `rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
export const rgba = hexA;
const mixHex = (a:string, b:string, t:number) => '#' + [1,3,5].map((i) => Math.round(parseInt(a.slice(i,i+2),16)*(1-t) + parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');

/** One word: rises, sharpens, and settles from a lime tint into its final colour (the template's reveal). */
export const W:React.FC<{at:number; children:React.ReactNode; color?:string; from?:string; dy?:number; style?:React.CSSProperties; d?:number}> = ({at:a, children, color = C.text, from = C.green, dy = 34, style, d = 16}) => {
  const f = useCurrentFrame(); const p = tw(f, a, d); const c = tw(f, a + 2, d + 8, 0, 1, io);
  return <span style={{display:'inline-block', opacity:p, transform:`translateY(${(1-p)*dy}px)`, filter:p < 0.98 ? `blur(${(1-p)*10}px)` : undefined, color:mixHex(from, color, c), ...style}}>{children}</span>;
};
/** Words that appear exactly as they are spoken, or staggered from a frame. */
export const Line:React.FC<{t:string; at:number; gap?:number; size:number; color?:string; from?:string; weight?:number; hi?:Record<number,string>; style?:React.CSSProperties}> = ({t, at:a, gap = 3, size, color, from, weight = 800, hi = {}, style}) =>
  <div style={{display:'flex', flexWrap:'wrap', justifyContent:'center', columnGap:size*0.24, fontSize:size, fontWeight:weight, letterSpacing:-size*0.028, lineHeight:1.08, ...style}}>
    {t.split(' ').map((w, i) => <W key={i} at={a + i*gap} color={hi[i] ?? color} from={from}>{w}</W>)}
  </div>;
/** Visible between two frames, easing out before the end. */
export const Show:React.FC<{from?:number; to?:number; children:React.ReactNode; zoom?:number}> = ({from = -99, to = 1e6, children, zoom = 0.12}) => {
  const f = useCurrentFrame(); if (f < from || f > to) return null;
  const x = tw(f, to - 9, 9, 0, 1, Easing.bezier(0.7, 0, 0.84, 0));
  return <AbsoluteFill style={{opacity:1 - x, transform:`scale(${1 + x*zoom})`}}>{children}</AbsoluteFill>;
};
export const Eyebrow:React.FC<{at:number; children:React.ReactNode; dark?:boolean; style?:React.CSSProperties}> = ({at:a, children, dark, style}) => {
  const f = useCurrentFrame(); const p = tw(f, a, 14);
  return <div style={{opacity:p, transform:`translateY(${(1-p)*12}px)`, fontSize:26, fontWeight:700, letterSpacing:2.2, textTransform:'uppercase', color:dark ? C.lime : C.green, ...style}}>{children}</div>;
};
export const Wordmark:React.FC<{size:number; color?:string; dot?:string}> = ({size, color = C.text, dot = C.lime}) =>
  <span style={{fontSize:size, fontWeight:800, letterSpacing:-size*0.045, color, lineHeight:1}}>tessera<span style={{color:dot}}>.</span></span>;

/** Dark or cream ground with the template's soft light rising from the bottom edge, in lime and green. */
export const Ground:React.FC<{dark:boolean; seed?:number; power?:number}> = ({dark, seed = 0, power = 1}) => {
  const f = useCurrentFrame() + seed*140; const s = (p:number, a:number) => Math.sin(f/p + seed)*a;
  const g = (x:number, y:number, w:number, h:number, c:string, a:number) => `radial-gradient(${w}px ${h}px at ${x}px ${y}px, ${hexA(c,a*power)} 0%, ${hexA(c,a*0.62*power)} 28%, ${hexA(c,a*0.22*power)} 58%, ${hexA(c,0)} 100%)`;
  const bg = dark
    ? [g(560 + s(46,260), 1130 + s(31,40), 820, 420, C.lime, .62), g(1350 + s(58,-300), 1150 + s(40,50), 980, 560, '#4FA32A', .72), g(960 + s(70,420), 1190, 1500, 760, C.green, .62)]
    : [g(520 + s(50,280), 1140 + s(33,40), 900, 430, C.lime, .95), g(1400 + s(60,-300), 1160 + s(42,50), 900, 500, C.soft, .85), g(960, 1250, 1700, 700, C.sage, 1)];
  return <AbsoluteFill style={{backgroundColor:dark ? C.canvas : C.cream, backgroundImage:bg.join(',')}} />;
};
/** Concentric rounded rings that breathe around a pill (template's "10x faster" moment). */
export const Rings:React.FC<{at:number; w:number; h:number; dark?:boolean; n?:number; children:React.ReactNode}> = ({at:a, w, h, dark, n = 4, children}) => {
  const f = useCurrentFrame();
  return <div style={{position:'relative', width:w, height:h}}>
    {Array.from({length:n}).map((_, i) => { const k = n - i; const p = pop(f, a + k*3, 13); const gr = k*62 + Math.sin((f - k*7)/13)*7;
      return <div key={i} style={{position:'absolute', left:-gr, top:-gr, right:-gr, bottom:-gr, borderRadius:2000, background:hexA(dark ? C.bright : C.soft, dark ? .16 - k*.025 : .62 - k*.12), opacity:Math.min(1,p), transform:`scale(${.6 + .4*p})`}} />;})}
    <div style={{position:'absolute', inset:0, borderRadius:2000, background:dark ? C.panel : `linear-gradient(180deg, ${C.lime}, #E8FBC9)`, display:'flex', alignItems:'center', justifyContent:'center', transform:`scale(${pop(f, a)})`}}>{children}</div>
  </div>;
};
/** Panel with a bright rim that travels along the edge. */
export const Rim:React.FC<{w:number; h:number; children:React.ReactNode; r?:number; hot?:number; style?:React.CSSProperties}> = ({w, h, children, r = 34, hot = 1, style}) => {
  const f = useCurrentFrame(); const a = 200 + f*1.1;
  return <div style={{position:'relative', width:w, height:h, borderRadius:r, padding:3, boxSizing:'border-box', background:`conic-gradient(from ${a}deg, ${hexA(C.lime,hot)}, ${hexA(C.green,.35)} 25%, ${hexA(C.bright,.12)} 45%, ${hexA(C.lime,hot*.9)} 60%, ${hexA(C.green,.3)} 80%, ${hexA(C.lime,hot)})`, boxShadow:`0 0 ${90*hot}px ${hexA('#4FA32A',.32*hot)}, 0 -10px 60px ${hexA(C.lime,.10*hot)}`, ...style}}>
    <div style={{width:'100%', height:'100%', borderRadius:r - 3, background:C.surface, boxSizing:'border-box', overflow:'hidden', position:'relative'}}>{children}</div>
  </div>;
};
/** Thick 3D coin built from stacked discs. */
export const Coin:React.FC<{x:number; y:number; size:number; ry:number; rx?:number; label:string; o?:number}> = ({x, y, size, ry, rx = 12, label, o = 1}) => {
  const n = 9, th = size*.13; const face = (z:number, flip = false) => <div style={{position:'absolute', inset:0, borderRadius:'50%', transform:`translateZ(${z}px) ${flip ? 'rotateY(180deg)' : ''}`, backfaceVisibility:'hidden', background:`radial-gradient(circle at 34% 26%, #F1FFDD, ${C.lime} 45%, ${C.soft})`, border:`${size*.045}px solid ${C.panel}`, boxSizing:'border-box', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:size*.42, letterSpacing:-size*.02, color:C.ink}}>{label}</div>;
  return <div style={{position:'absolute', left:x - size/2, top:y - size/2, width:size, height:size, perspective:1400, opacity:o}}>
    <div style={{position:'absolute', inset:0, transformStyle:'preserve-3d', transform:`rotateX(${rx}deg) rotateY(${ry}deg)`}}>
      {Array.from({length:n}).map((_, i) => <div key={i} style={{position:'absolute', inset:0, borderRadius:'50%', background:i % 2 ? '#7FB83E' : '#6AA22F', transform:`translateZ(${-th/2 + th*i/(n-1)}px)`}} />)}
      {face(th/2 + .6)}{face(-th/2 - .6, true)}
    </div></div>;
};
export const Check:React.FC<{at:number; kind:'yes'|'no'|'wait'; size?:number; dark?:boolean}> = ({at:a, kind, size = 54, dark}) => {
  const f = useCurrentFrame(); const p = tw(f, a + 3, 12); const s = pop(f, a, 12);
  const col = kind === 'yes' ? (dark ? C.lime : C.green) : kind === 'no' ? (dark ? C.dangerD : C.danger) : C.warn;
  const d = kind === 'yes' ? 'M14 28 L24 38 L41 18' : kind === 'no' ? 'M17 17 L37 37 M37 17 L17 37' : 'M27 15 L27 28 L36 33';
  return <svg width={size} height={size} viewBox="0 0 54 54" style={{transform:`scale(${s})`, flexShrink:0}}><circle cx="27" cy="27" r="25" fill={hexA(col, .16)} stroke={col} strokeWidth="2.5" /><path d={d} pathLength={1} stroke={col} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} /></svg>;
};
