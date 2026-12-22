import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, useCurrentFrame, staticFile, delayRender, continueRender} from 'remotion';
import tl from './timeline.json';

// Colours are the exact tokens in the Tessera brand book.
export const C = {cream:'#FAF8F3', deep:'#F0EDE4', ink:'#0F0F0D', lime:'#CFF991', soft:'#B8E870', green:'#2A6A14', bright:'#B6F26A', canvas:'#070706', surface:'#111110', panel:'#141A10',
  text:'#F8F6EF', muted:'#686C62', mutedD:'#A6AA9E', sage:'#E7EED4', yellow:'#F7E78C', peach:'#F5D4B8', rust:'#C77A4B', teal:'#5C8F7D', danger:'#A13A27', dangerD:'#F0876F', warn:'#E6B85A'};
export const FPS = 30; export const TOTAL = Math.round(tl.total * FPS);
type Word = [string, number, number, number];
const scenes = tl.scenes as unknown as {k:string; words:Word[]}[];
const spoken = scenes.map((s) => s.words.filter((x) => !x[3]));
/** Every frame number is absolute. W(clip, i) = frame where word i of recording `clip` starts (fillers are not counted). */
export const W = (c:number, i:number) => Math.round(spoken[c - 3][i][1] * FPS);
export const DROP = Math.round(tl.drop * FPS), VEND = Math.round(tl.voiceEnd * FPS), BAR = 4*60/115.05*FPS;
/** First bar line after the voice ends. */
export const OUT0 = DROP + Math.ceil((VEND + 8 - DROP)/BAR)*BAR;
export const loadFonts = () => { const h = delayRender('fonts');
  Promise.all([500, 600, 700, 800].map((w) => new FontFace('Outfit', `url(${staticFile(`fonts/${w}.woff2`)})`, {weight:String(w)}).load().then((f) => (document.fonts as any).add(f)))).then(() => continueRender(h)); };
export const useF = useCurrentFrame;
export const out = Easing.bezier(0.16, 1, 0.3, 1); export const io = Easing.bezier(0.7, 0, 0.2, 1); export const inn = Easing.bezier(0.7, 0, 0.95, 0.4); export const lin = Easing.linear;
export const tw = (f:number, a:number, d:number, x = 0, y = 1, e = out) => interpolate(f, [a, a + d], [x, y], {extrapolateLeft:'clamp', extrapolateRight:'clamp', easing:e});
/** Camera track: eases through [frame, value] keys. */
export const keys = (f:number, k:[number, number][], e = io) => { if (f <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return interpolate(f, [k[i-1][0], k[i][0]], [k[i-1][1], k[i][1]], {easing:e}); return k[k.length-1][1]; };
export const pop = (f:number, a:number, damping = 13) => spring({frame:f - a, fps:FPS, config:{damping, stiffness:170}});
export const beat = (f:number) => { const b = 60/115.05; const p = (((f/FPS - tl.drop) % b) + b) % b / b; return Math.exp(-p*4.5); };
const ch = (h:string) => [1,3,5].map((i) => parseInt(h.slice(i,i+2),16));
export const rgba = (h:string, a:number) => `rgba(${ch(h).join(',')},${a})`;
export const mix = (a:string, b:string, t:number) => '#' + ch(a).map((v, i) => Math.round(v*(1-t) + ch(b)[i]*t).toString(16).padStart(2,'0')).join('');
export const abs = (s:React.CSSProperties):React.CSSProperties => ({position:'absolute', ...s});
export const Fill = AbsoluteFill;
export const Mid:React.FC<{children:React.ReactNode; style?:React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={{alignItems:'center', justifyContent:'center', ...style}}>{children}</AbsoluteFill>;

/* ---------- light ---------- */
export type Mode = 'lime' | 'warm' | 'cool' | 'white';
const PAL:Record<Mode, string[]> = {lime:[C.lime, '#58B02C', C.green], warm:[C.yellow, C.rust, '#4B7A1C'], cool:[C.lime, C.teal, '#1D5A46'], white:[C.lime, C.soft, C.sage]};
/** One light that never stops travelling along the floor and swells on every beat. */
export const Ground:React.FC<{segs:[number, Mode][]}> = ({segs}) => {
  const f = useF(); let i = 0; while (i + 1 < segs.length && f >= segs[i+1][0]) i++;
  const m = segs[i][1], prev = segs[Math.max(0, i-1)][1]; const t = m === 'white' || prev === 'white' ? 1 : tw(f, segs[i][0], 16);
  const p = PAL[m].map((c, j) => mix(PAL[prev === 'white' ? m : prev][j], c, t)); const b = beat(f); const w = m === 'white';
  const g = (x:number, y:number, rx:number, ry:number, c:string, a:number) => `radial-gradient(${rx}px ${ry}px at ${x}px ${y}px, ${rgba(c,a)} 0%, ${rgba(c,a*.8)} 22%, ${rgba(c,a*.42)} 48%, ${rgba(c,a*.12)} 76%, ${rgba(c,0)} 100%)`;
  const x = 960 + Math.sin(f/27)*800 + Math.sin(f/11)*70, x2 = 960 + Math.sin(f/33 + 2.4)*860;
  return <AbsoluteFill style={{backgroundColor:w ? C.cream : C.canvas, backgroundImage:[g(x, 1170, 620, 400 + 70*b + Math.sin(f/19)*70, p[0], w ? 1 : .85), g(x2, 1190, 860, 520 + 60*b, p[1], w ? .9 : .85), g(960, 1240, 1700, 560 + 40*b, p[2], w ? 1 : .8)].join(',')}} />;
};

/* ---------- shots: every cut happens mid-movement ---------- */
type Move = 'cut' | 'slam' | 'shrink' | 'dive' | 'panL' | 'panR' | 'panU' | 'flyL' | 'whip' | 'none';
const OV = 8;
export const Shot:React.FC<{a:number; b:number; i?:Move; o?:Move; drift?:number; children:React.ReactNode}> = ({a, b, i = 'slam', o = 'shrink', drift = .07, children}) => {
  const f = useF(); const pi = i.startsWith('pan'), po = o.startsWith('pan');
  if (f < a - (pi ? OV : 0) || f >= b + (po ? OV : 0)) return null;
  let x = 0, y = 0, s = 1 + drift*(.5 - (f - a)/Math.max(30, b - a)), bx = 0, by = 0, op = 1;
  const v = (p:number) => Math.sin(Math.PI*p);
  if (i === 'slam') { const p = tw(f, a, 17); s *= 1 + .9*(1-p); bx = by = Math.max(0, (.5-p))*26; }
  if (i === 'dive') { const p = tw(f, a, 14); s *= .3 + .7*p; bx = by = (1-p)*8; op *= tw(f, a, 4, .3, 1); }
  if (i === 'cut') s *= 1 + .1*(1 - tw(f, a, 20));
  if (i === 'flyL') { const p = tw(f, a, 14); x += (1-p)*1700; bx = (1-p)*46; }
  if (pi) { const p = tw(f, a - OV, OV*2, 0, 1, io); if (i === 'panL') x += (1-p)*1920; if (i === 'panR') x -= (1-p)*1920; if (i === 'panU') y += (1-p)*1080; if (i === 'panU') by = v(p)*34; else bx = v(p)*48; }
  if (o === 'shrink') { const p = tw(f, b - 8, 8, 0, 1, inn); s *= Math.pow(.05, p); bx = by = Math.max(by, p*9); op *= 1 - tw(f, b - 2, 2, 0, .6, lin); }
  if (o === 'whip') { const p = tw(f, b - 7, 7, 0, 1, inn); s *= 1 - .72*p; bx = by = Math.max(by, p*20); op *= 1 - tw(f, b - 3, 3, 0, .8, lin); }
  if (o === 'dive') { const p = tw(f, b - 9, 9, 0, 1, inn); s *= Math.pow(9, p); bx = by = Math.max(by, p*22); op *= 1 - tw(f, b - 4, 4, 0, 1, lin); }
  if (o === 'flyL') { const p = tw(f, b - 9, 9, 0, 1, inn); x -= p*1800; bx = Math.max(bx, p*50); }
  if (po && f >= b - OV) { const p = tw(f, b - OV, OV*2, 0, 1, io); if (o === 'panL') x -= p*1920; if (o === 'panR') x += p*1920; if (o === 'panU') y -= p*1080; if (o === 'panU') by = v(p)*34; else bx = v(p)*48; }
  const id = `b${a}`; const bl = bx > .6 || by > .6;
  return <AbsoluteFill>{bl && <svg width="0" height="0" style={{position:'absolute'}}><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} /></filter></svg>}
    <AbsoluteFill style={{opacity:op, transform:`translate(${x}px,${y}px) scale(${s})`, filter:bl ? `url(#${id})` : undefined}}>{children}</AbsoluteFill></AbsoluteFill>;
};

/* ---------- type ---------- */
const clip = (g:string):React.CSSProperties => ({backgroundImage:g, WebkitBackgroundClip:'text', backgroundClip:'text', color:'transparent', WebkitTextFillColor:'transparent'});
export const INK = `linear-gradient(180deg, ${C.ink} 45%, ${C.green} 92%)`, LIGHT = `linear-gradient(180deg, #FFFFFF 38%, #E9FBD0 58%, ${C.lime} 76%, #6FBF38 96%)`,
  LIME = `linear-gradient(100deg, #7CCB45 0%, ${C.lime} 45%, #F4FFE6 75%, ${C.lime} 100%)`, RED = `linear-gradient(100deg, #C6473F, ${C.dangerD} 60%, #FFD0C2)`, REDK = `linear-gradient(100deg, #7E2516, ${C.danger} 50%, #D2553D)`;
const base = (size:number):React.CSSProperties => ({fontSize:size, fontWeight:800, letterSpacing:-size*.032, lineHeight:1.25, whiteSpace:'pre'});
/** Letters switched on one by one, as if the light under them is passing by. */
export const Lit:React.FC<{t:string; a:number; size:number; step?:number; g?:string}> = ({t, a, size, step = 2.4, g = LIGHT}) => { const f = useF();
  return <div style={{...base(size), display:'flex'}}>{[...t].map((c, i) => { const p = tw(f, a + i*step, 9); return <span key={i} style={{...clip(g), opacity:p, transform:`translateX(${(1-p)*size*.12}px)`, filter:p < .95 ? `blur(${(1-p)*size*.03}px)` : undefined}}>{c}</span>; })}</div>; };
/** Letters fall to the baseline at different heights. */
export const Drop:React.FC<{t:string; a:number; size:number; g?:string}> = ({t, a, size, g = LIGHT}) => { const f = useF();
  return <div style={{...base(size), display:'flex'}}>{[...t].map((c, i) => { const p = tw(f, a + i*.9, 13, 0, 1, Easing.out(Easing.back(1.5))); return <span key={i} style={{...clip(g), transform:`translateY(${(1-p)*size*.5*Math.min(1,(i+1)/4)}px)`, opacity:tw(f, a + i*.5, 3, .15, 1)}}>{c}</span>; })}</div>; };
/** Sentence: words start far apart and soft, then close up and sharpen; they leave one at a time. */
export const Sent:React.FC<{t:string; a:number|number[]; size:number; leave?:number; g?:string; hi?:Record<number,string>}> = ({t, a, size, leave, g = LIGHT, hi = {}}) => { const f = useF(); const w = t.split(' '); const t0 = Array.isArray(a) ? a[0] : a;
  const open = 1 - tw(f, t0, 26);
  return <div style={{...base(size), display:'flex', columnGap:size*(.26 + 1.1*open)}}>{w.map((c, i) => { const p = tw(f, Array.isArray(a) ? a[Math.min(i, a.length-1)] : a + i*3, 13); const x = leave === undefined ? 0 : tw(f, leave + i*2.2, 8, 0, 1, inn);
    return <span key={i} style={{...clip(hi[i] ?? g), opacity:(.0 + p)*(1-x), transform:`translateX(${-x*size*1.4}px)`, filter:p < .97 ? `blur(${(1-p)*size*.16}px)` : undefined}}>{c}</span>; })}</div>; };
/** Big sliding line with faint copies drifting the other way above and below. */
export const Marquee:React.FC<{t:string; a:number; b:number; size:number; from?:number; to?:number; g?:string}> = ({t, a, b, size, from = 760, to = -260, g = LIGHT}) => { const f = useF(); const p = tw(f, a, b - a, 0, 1, Easing.bezier(.2,.7,.6,1)); const x = from + (to - from)*p; const rep = `${t} — ${t} — ${t}`;
  return <Fill style={{overflow:'visible'}}>{[-1, 1].map((d) => <div key={d} style={abs({...base(size*.8), fontWeight:600, left:-900 - x*.7*d, top:540 + d*size*1.02 - size*.5, color:rgba(C.text,.085)})}>{rep}</div>)}
    <div style={abs({left:x, top:540 - size*.63})}><Lit t={t} a={a} size={size} step={1.3} g={g} /></div></Fill>; };

/* ---------- 3D ---------- */
export type Cam = {x?:number; y?:number; z?:number; rx?:number; ry?:number; rz?:number};
const CamCtx = React.createContext('');
/** Each object is projected on its own and ordered by depth, so panels can never slice through each other. */
export const World:React.FC<{cam:Cam; children:React.ReactNode}> = ({cam:{x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0}, children}) =>
  <CamCtx.Provider value={`perspective(1500px) translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) translate(${-x}px,${-y}px)`}><div style={abs({left:960, top:540})}>{children}</div></CamCtx.Provider>;
const place = (cam:string, x:number, y:number, w:number, h:number, z:number, ry = 0):React.CSSProperties => ({left:x - w/2, top:y - h/2, width:w, height:h, zIndex:5000 + Math.round(z), transformOrigin:`${w/2 - x}px ${h/2 - y}px`, transform:`${cam} translate3d(${x}px,${y}px,${z}px) rotateY(${ry}deg) translate(${-x}px,${-y}px)`});
export const Flat:React.FC<{x?:number; y?:number; z?:number; w:number; h:number; style?:React.CSSProperties; children:React.ReactNode}> = ({x = 0, y = 0, z = 0, w, h, style, children}) => <div style={abs({...place(React.useContext(CamCtx), x, y, w, h, z), ...style})}>{children}</div>;
/** Panel with a two-colour travelling rim light, construction lines, and optional trailing copies. */
export const Panel:React.FC<{x?:number; y?:number; z?:number; ry?:number; w:number; h:number; r?:number; echo?:number; hot?:number; lines?:boolean; light?:boolean; children:React.ReactNode}> = ({x = 0, y = 0, z = 0, ry = 0, w, h, r = 38, echo = 0, hot = 1, lines = true, light, children}) => { const f = useF(); const a = 190 + f*2.6; const cam = React.useContext(CamCtx);
  return <>{echo > .01 && [4,3,2,1].map((k) => <div key={k} style={abs({...place(cam, x, y - 34*k*echo, w, h, z - 85*k*echo, ry), borderRadius:r, border:`3px solid ${rgba(k % 2 ? C.lime : C.yellow, .55 - k*.1)}`, boxSizing:'border-box', background:rgba(C.surface,.55), opacity:echo})} />)}
  <div style={abs(place(cam, x, y, w, h, z, ry))}>
    {lines && <>{[-34, -58].map((d) => <React.Fragment key={d}><i style={abs({left:-900, top:d, width:w + 1800, height:1.5, background:rgba(C.text,.13)})} /><i style={abs({left:d, top:-700, width:1.5, height:h + 1400, background:rgba(C.text,.13)})} /><i style={abs({left:w - d, top:-700, width:1.5, height:h + 1400, background:rgba(C.text,.13)})} /></React.Fragment>)}</>}
    <div style={abs({inset:0, borderRadius:r, padding:4, background:`conic-gradient(from ${a}deg, ${C.lime}, ${rgba(C.green,.5)} 18%, ${rgba(C.text,.08)} 36%, ${C.yellow} 52%, ${rgba(C.rust,.6)} 66%, ${rgba(C.text,.08)} 82%, ${C.lime})`, boxShadow:`-44px -14px 110px ${rgba('#6FD032',.42*hot)}, 44px -10px 110px ${rgba(C.rust,.38*hot)}`})}>
      <div style={{position:'relative', width:'100%', height:'100%', borderRadius:r - 4, overflow:'hidden', background:light ? C.cream : C.surface}}>{children}</div></div></div></>; };
export const Coin:React.FC<{x:number; y:number; size:number; ry:number; rx?:number; rz?:number; warm?:number; img?:string}> = ({x, y, size, ry, rx = 12, rz = 0, warm = 0, img}) => { const n = 9, th = size*.15; const a = mix(C.lime, C.yellow, warm);
  const face = (z:number, flip = false) => <div style={abs({inset:0, borderRadius:'50%', transform:`translateZ(${z}px) ${flip ? 'rotateY(180deg)' : ''}`, backfaceVisibility:'hidden', background:`radial-gradient(circle at 34% 26%, #FBFFF2, ${a} 48%, ${mix(C.soft, C.rust, warm*.5)})`, border:`${size*.04}px solid ${C.panel}`, boxSizing:'border-box', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:size*.5, color:C.ink})}>{img ? <Img src={img} style={{width:'74%'}} /> : <Mark size={size*.62} color={C.ink} />}</div>;
  return <div style={abs({left:x - size/2, top:y - size/2, width:size, height:size, perspective:1200})}><div style={abs({inset:0, transformStyle:'preserve-3d', transform:`rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)`})}>
    {Array.from({length:n}).map((_, i) => <div key={i} style={abs({inset:0, borderRadius:'50%', background:i % 2 ? mix('#8CC94A', C.rust, warm*.6) : mix('#679E2E', '#8A5230', warm*.6), transform:`translateZ(${-th/2 + th*i/(n-1)}px)`})} />)}{face(th/2 + .6)}{face(-th/2 - .6, true)}</div></div>; };
/** Pill with rings thrown out one after another. */
export const RingPill:React.FC<{a:number; count:number[]; w:number; h:number; children:React.ReactNode}> = ({a, count, w, h, children}) => { const f = useF();
  return <div style={{position:'relative', width:w, height:h}}>{[...count].reverse().map((t, j) => { const k = count.length - j; const p = pop(f, t, 12); const g = k*74*p + beat(f)*10*k*.5; return f < t ? null : <div key={k} style={abs({inset:-g, borderRadius:2000, background:rgba(mix(C.soft, C.lime, k/6), Math.max(.16, .78 - k*.12)), boxShadow:`inset 0 0 40px ${rgba('#FFFFFF',.5)}`})} />; })}
    <div style={abs({inset:0, borderRadius:2000, background:`linear-gradient(180deg, ${C.lime}, #F1FFDD)`, boxShadow:`0 14px 50px ${rgba('#6FBF38',.45)}`, display:'flex', alignItems:'center', justifyContent:'center', transform:`scale(${pop(f, a)})`})}>{children}</div></div>; };
/* ---------- the real Tessera mark (public/brand/tessera_mark.svg): nine faces ---------- */
const FACES:[string, number, number][] = [['56.5,94.2 119.5,130.8 182.8,94.5 120.2,58',-1,-.9],['216.5,94.2 279.5,130.8 342.8,94.5 280.2,58',1,-.9],['136.2,140.2 199.5,176.8 263,140.5 200.5,104',0,-1.3],['48.2,108.8 48,182.2 111.5,218.5 111.8,145.5',-1.4,.1],['351.5,108.8 288,145 288,218.5 351.5,182.2',1.4,.1],
  ['128,154.5 128,228.2 191.5,264.5 191.2,190.5',-1,.6],['271.5,154.5 208,190.8 208,264.5 271.5,228.2',1,.6],['128,247.2 128,320.2 191.2,357.2 191.2,284.2',-.7,1.3],['271.2,247 208,283.8 208.2,357.2 271.8,320.5',.7,1.3]];
/** `lock` = frame at which the last face snaps into place (omit for the finished mark). */
export const Mark:React.FC<{size:number; color?:string; lock?:number; spread?:number}> = ({size, color = C.lime, lock, spread}) => { const f = useF();
  return <svg width={size} height={size} viewBox="20 28 360 360" style={{overflow:'visible', display:'block'}}>{FACES.map(([pts, dx, dy], i) => { const p = lock === undefined ? 1 : tw(f, lock - 17 + i, 9, 0, 1, inn); const d = (1 - p)*620; const wob = spread ? Math.min(1, spread/120) : 0; const sx = spread ? dx*spread + Math.sin(f/19 + i*2.1)*26*wob : dx*d, sy = spread ? dy*spread + Math.cos(f/23 + i*1.7)*26*wob : dy*d, ro = spread ? Math.sin(f/31 + i)*34*wob + dx*spread*.12 : (1-p)*dx*50;
    return <polygon key={i} points={pts} fill={color} opacity={Math.min(1, p*3)} transform={`translate(${sx} ${sy}) rotate(${ro} 200 207)`} />; })}</svg>; };
export const Wordmark:React.FC<{size:number; a?:number}> = ({size, a}) => { const f = useF(); return <span style={{fontSize:size, fontWeight:800, letterSpacing:-size*.045, lineHeight:1, display:'flex'}}>{[...'tessera.'].map((c, i) => <span key={i} style={{color:c === '.' ? C.lime : C.text, opacity:a === undefined ? 1 : tw(f, a + i*2, 7)}}>{c}</span>)}</span>; };
export const Cursor:React.FC<{x:number; y:number; s?:number; r?:number; c?:string}> = ({x, y, s = 1, r = 0, c = C.lime}) => <svg width="150" height="150" viewBox="0 0 46 46" style={abs({left:x, top:y, transform:`rotate(${r}deg) scale(${s})`, transformOrigin:'20% 15%', overflow:'visible'})}>{[4,3,2,1].map((k) => <path key={k} d="M9 5 L37 21 L24 24.5 L17.5 37 Z" transform={`translate(${k*.8} ${k*1.1})`} fill={C.green} stroke={C.green} strokeWidth="4" strokeLinejoin="round" />)}<path d="M9 5 L37 21 L24 24.5 L17.5 37 Z" fill={c} stroke={c} strokeWidth="4" strokeLinejoin="round" /></svg>;
