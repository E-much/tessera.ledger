import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, useCurrentFrame, staticFile, delayRender, continueRender} from 'remotion';

// Tessera brand colours
export const C = {cream:'#FAF8F3', deep:'#F0EDE4', ink:'#0F0F0D', lime:'#CFF991', soft:'#B8E870', green:'#2A6A14', mid:'#58B02C', canvas:'#070706', panel:'#141A10', text:'#F8F6EF', muted:'#686C62', mutedD:'#A6AA9E', sage:'#E7EED4', red:'#A13A27', redD:'#F0876F', yellow:'#F7E78C'};
export const FPS = 30;
export const Fill = AbsoluteFill;
export const useF = useCurrentFrame;
export const loadFonts = () => { const h = delayRender('fonts');
  Promise.all([...[500,600,700,800].map((w) => ['Outfit', w, `fonts/outfit-${w}.woff2`]), ...[500,700].map((w) => ['Mono', w, `fonts/jetbrains-mono-${w}.woff2`])]
    .map(([n, w, u]) => new FontFace(n as string, `url(${staticFile(u as string)})`, {weight:String(w)}).load().then((f) => (document.fonts as any).add(f)))).then(() => continueRender(h)); };

export const out = Easing.bezier(0.16,1,0.3,1), io = Easing.bezier(0.7,0,0.2,1), inn = Easing.bezier(0.7,0,0.95,0.4), lin = Easing.linear;
export const tw = (f:number, a:number, d:number, x = 0, y = 1, e = out) => interpolate(f, [a, a + d], [x, y], {extrapolateLeft:'clamp', extrapolateRight:'clamp', easing:e});
export const keys = (f:number, k:[number,number][], e = io) => { if (f <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return interpolate(f, [k[i-1][0], k[i][0]], [k[i-1][1], k[i][1]], {easing:e}); return k[k.length-1][1]; };
export const pop = (f:number, a:number, damping = 13, stiffness = 170) => spring({frame:f - a, fps:FPS, config:{damping, stiffness}});
export const abs = (s:React.CSSProperties):React.CSSProperties => ({position:'absolute', ...s});
/** Fixed pseudo-random number, so every render is identical. */
export const rnd = (i:number) => { const x = Math.sin(i*127.1 + 311.7)*43758.5453; return x - Math.floor(x); };
/** Swell that decays after every beat. */
export const pulse = (f:number, bf:number) => Math.exp(-((f % bf)/bf)*4.5);
export const Mid:React.FC<{children:React.ReactNode; style?:React.CSSProperties}> = ({children, style}) => <Fill style={{alignItems:'center', justifyContent:'center', ...style}}>{children}</Fill>;

const rgba = (h:string, a:number) => `rgba(${[1,3,5].map((i) => parseInt(h.slice(i,i+2),16)).join(',')},${a})`;
/** Backdrop: a light along the floor that travels and swells on the beat. */
export const Ground:React.FC<{bf:number; mode?:'dark'|'cream'|'lime'|'black'; power?:number}> = ({bf, mode = 'dark', power = 1}) => {
  const f = useF(), b = pulse(f, bf);
  if (mode === 'lime') return <Fill style={{inset:-40, width:'auto', height:'auto', background:`radial-gradient(1500px 1000px at ${960 + Math.sin(f/40)*300}px 340px, #E9FFC8, ${C.lime} 60%, ${C.soft})`}} />;
  const w = mode === 'cream', base = w ? C.cream : C.canvas, k = (mode === 'black' ? .35 : 1)*power;
  const g = (x:number, y:number, rx:number, ry:number, c:string, a:number) => `radial-gradient(${rx}px ${ry}px at ${x}px ${y}px, ${rgba(c,a)}, ${rgba(c,a*.8)} 22%, ${rgba(c,a*.42)} 48%, ${rgba(c,a*.12)} 76%, ${rgba(c,0)})`;
  return <Fill style={{inset:-40, width:'auto', height:'auto', backgroundColor:base, backgroundImage:[g(960 + Math.sin(f/27)*760, 1190, 640, 360 + 60*b, w ? C.lime : C.lime, (w ? 1 : .6)*k), g(960 + Math.sin(f/33 + 2.4)*820, 1210, 880, 460 + 50*b, w ? C.soft : C.mid, (w ? .7 : .7)*k), g(960, 1240, 1700, 500, w ? C.sage : C.green, .8*k)].join(',')}} />;
};

type Move = 'cut'|'slam'|'shrink'|'dive'|'panL'|'panR'|'panU'|'none';
const OV = 7;
/** One shot. Cuts land mid-movement, blurred along the direction of travel. */
export const Shot:React.FC<{a:number; b:number; i?:Move; o?:Move; drift?:number; children:React.ReactNode}> = ({a, b, i = 'slam', o = 'shrink', drift = .06, children}) => {
  const f = useF(), pi = i.startsWith('pan'), po = o.startsWith('pan');
  if (f < a - (pi ? OV : 0) || f >= b + (po ? OV : 0)) return null;
  let x = 0, y = 0, s = 1.004 + drift*Math.max(0, (f - a)/Math.max(30, b - a)), bx = 0, by = 0, op = 1; const v = (p:number) => Math.sin(Math.PI*p);
  if (i === 'slam') { const p = tw(f, a, 15); s *= 1 + .6*(1-p); bx = by = Math.max(0,(.5-p))*22; }
  if (i === 'dive') { const p = tw(f, a, 13); s *= .35 + .65*p; bx = by = (1-p)*8; op *= tw(f, a, 4, .3, 1); }
  if (i === 'cut') s *= 1 + .07*(1 - tw(f, a, 18));
  const pan = (m:string, p:number, d:number) => { if (m === 'panL') x += d*p*1920; if (m === 'panR') x -= d*p*1920; if (m === 'panU') y += d*p*1080; };
  if (pi && f < a + OV) { const p = tw(f, a - OV, OV*2, 0, 1, io); pan(i, 1-p, 1); if (i === 'panU') by = v(p)*30; else bx = v(p)*44; }
  if (o === 'shrink') { const p = tw(f, b - 7, 7, 0, 1, inn); s *= Math.pow(.08, p); bx = by = Math.max(by, p*9); op *= 1 - tw(f, b - 2, 2, 0, .6, lin); }
  if (o === 'dive') { const p = tw(f, b - 8, 8, 0, 1, inn); s *= Math.pow(8, p); bx = by = Math.max(by, p*20); op *= 1 - tw(f, b - 3, 3, 0, 1, lin); }
  if (po && f >= b - OV) { const p = tw(f, b - OV, OV*2, 0, 1, io); pan(o, p, -1); if (o === 'panU') by = v(p)*30; else bx = v(p)*44; }
  const bl = bx > .6 || by > .6, id = `b${a}`;
  return <Fill>{bl && <svg width="0" height="0" style={{position:'absolute'}}><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} /></filter></svg>}
    <Fill style={{opacity:op, transform:`translate(${x}px,${y}px) scale(${s})`, filter:bl ? `url(#${id})` : undefined}}>{children}</Fill></Fill>;
};
/** Backdrop change that wipes in as a growing circle. */
export const Iris:React.FC<{a:number; b?:number; x?:number; y?:number; children:React.ReactNode}> = ({a, b = 1e9, x = 960, y = 540, children}) => { const f = useF(); if (f < a || f >= b) return null;
  return <Fill style={{clipPath:`circle(${tw(f, a, 14, 0, 2300, io)}px at ${x}px ${y}px)`}}>{children}</Fill>; };

export const LIGHT = `linear-gradient(180deg,#FFF 38%,#E9FBD0 58%,${C.lime} 78%,#8AD251 98%)`, LIME = `linear-gradient(100deg,#8FDA56,${C.lime} 45%,#F4FFE6 75%,${C.lime})`, INK = `linear-gradient(180deg,${C.ink} 45%,${C.green} 96%)`;
export const clip = (g:string):React.CSSProperties => ({backgroundImage:g, WebkitBackgroundClip:'text', backgroundClip:'text', color:'transparent', WebkitTextFillColor:'transparent'});
/** Text that arrives word by word. Wrap a word in *stars* to highlight it; "|" breaks the line. */
export const Say:React.FC<{t:string; a:number; size?:number; step?:number; color?:string; hi?:string; g?:string; weight?:number; align?:string; font?:string}> = ({t, a, size = 110, step = 2.6, color = C.text, hi = C.lime, g, weight = 700, align = 'center', font = 'Outfit'}) => {
  const f = useF(); let n = 0;
  return <div style={{fontFamily:font, fontSize:size, fontWeight:weight, letterSpacing:-size*.026, lineHeight:1.16, textAlign:align as any}}>{t.split('|').map((l, j) => <div key={j} style={{display:'flex', justifyContent:align === 'left' ? 'flex-start' : 'center', gap:size*.25}}>
    {l.trim().split(' ').map((w0, k) => { const at = a + n++*step, p = tw(f, at, 14), h = w0.includes('*'), w = w0.replace(/\*/g, ''); return <span key={k} style={{display:'inline-block', whiteSpace:'pre', paddingBottom:size*.1, opacity:tw(f, at, 6), transform:`translateY(${(1-p)*size*.55}px) rotate(${(1-p)*3}deg)`, filter:p < .93 ? `blur(${(1-p)*size*.07}px)` : undefined, ...(g && !h ? clip(g) : {color:h ? hi : color})}}>{w}</span>; })}</div>)}</div>;
};
/** One huge word, letters falling to the baseline. */
export const Slam:React.FC<{t:string; a:number; size:number; g?:string; font?:string}> = ({t, a, size, g = LIGHT, font = 'Outfit'}) => { const f = useF();
  return <div style={{fontFamily:font, fontSize:size, fontWeight:800, letterSpacing:-size*.032, lineHeight:1.2, whiteSpace:'pre', display:'flex'}}>{[...t].map((c, i) => { const p = tw(f, a + i*.9, 13, 0, 1, Easing.out(Easing.back(1.5))); return <span key={i} style={{...clip(g), padding:`0 ${size*.02}px`, margin:`0 -${size*.02}px`, transform:`translateY(${(1-p)*size*.5}px)`, opacity:tw(f, a + i*.5, 3)}}>{c}</span>; })}</div>; };

const FACES = 'M128.0,247.2 L128.0,320.2 L191.2,357.2 L191.2,284.2Z M271.2,247.0 L208.0,283.8 L208.2,357.2 L271.8,320.5Z M271.5,154.5 L208.0,190.8 L208.0,264.5 L271.5,228.2Z M128.0,154.5 L128.0,228.2 L191.5,264.5 L191.2,190.5Z M351.5,108.8 L288.0,145.0 L288.0,218.5 L351.5,182.2Z M48.2,108.8 L48.0,182.2 L111.5,218.5 L111.8,145.5Z M136.2,140.2 L199.5,176.8 L263.0,140.5 L200.5,104.0Z M216.5,94.2 L279.5,130.8 L342.8,94.5 L280.2,58.0Z M56.5,94.2 L119.5,130.8 L182.8,94.5 L120.2,58.0Z'.split(' M').map((s, i) => i ? 'M' + s : s);
/** Real Tessera mark. With `a`, its nine faces fly in and lock together. */
export const Mark:React.FC<{size:number; a?:number; color?:string; style?:React.CSSProperties}> = ({size, a, color = C.lime, style}) => { const f = useF();
  return <svg viewBox="40 50 320 315" width={size} height={size*315/320} style={{overflow:'visible', ...style}}>{FACES.map((d, i) => { if (a === undefined) return <path key={i} d={d} fill={color} />; const p = tw(f, a + i*1.1, 15, 0, 1, Easing.out(Easing.back(1.2))), an = i*2.4 + 1; return <path key={i} d={d} fill={color} opacity={tw(f, a + i*1.1, 5)} transform={`translate(${Math.cos(an)*(1-p)*330},${Math.sin(an)*(1-p)*330}) rotate(${(1-p)*120},200,200)`} />; })}</svg>; };
export const Logo:React.FC<{a:number; size?:number; color?:string; mark?:string}> = ({a, size = 200, color = C.text, mark = C.lime}) => { const f = useF(), open = tw(f, a + 12, 16, 0, 1, io);
  return <div style={{display:'flex', alignItems:'center'}}><Mark size={size} a={a} color={mark} /><div style={{width:open*size*3.5, overflow:'hidden'}}><div style={{fontWeight:700, fontSize:size*.86, letterSpacing:-size*.026, color, lineHeight:1.3, paddingLeft:size*.22, whiteSpace:'pre'}}>tessera.</div></div></div>; };

/** Thick 3D T-token. `ry` turns it, `logo` is a file in brand-kit/company-logos, otherwise the Tessera mark. */
export const Coin:React.FC<{size:number; ry?:number; rx?:number; rz?:number; q?:boolean; logo?:string; label?:string; style?:React.CSSProperties}> = ({size, ry = 0, rx = 0, rz = 0, q, logo, label, style}) => {
  const n = 12, th = size*.11, c = Math.cos(ry*Math.PI/180) >= 0;
  const face = <div style={{width:size, height:size, borderRadius:'50%', background:`linear-gradient(135deg,#F2FFDD,${C.lime} 45%,${C.soft})`, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:`inset 0 0 0 ${size*.045}px #A9DD6B, inset 0 0 0 ${size*.06}px rgba(42,106,20,.35)`}}>
    {label ? <div style={{fontWeight:800, fontSize:size*.42, color:C.ink, letterSpacing:-size*.02}}>{label}</div> : q ? <div style={{fontWeight:800, fontSize:size*.56, color:C.ink}}>?</div> : logo ? <div style={{width:size*.66, height:size*.66, overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center'}}><Img src={staticFile(`company-logos/${logo}.png`)} style={{height:'100%'}} /></div> : <Mark size={size*.5} color={C.ink} />}</div>;
  return <div style={{width:size, height:size, position:'relative', transformStyle:'preserve-3d', transform:`perspective(${size*5}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`, ...style}}>
    {Array.from({length:n}, (_, i) => <div key={i} style={abs({inset:0, borderRadius:'50%', background:i%2 ? '#6DAF3A' : '#8CCB55', transform:`translateZ(${(i/(n-1) - .5)*th}px)`})} />)}
    <div style={abs({inset:0, transform:c ? `translateZ(${th/2 + 1}px)` : `translateZ(${-th/2 - 1}px) rotateY(180deg)`})}>{face}</div></div>; };

export const Check:React.FC<{a:number; size?:number; bg?:string; fg?:string}> = ({a, size = 96, bg = C.lime, fg = C.ink}) => { const f = useF(), p = pop(f, a, 11);
  return <div style={{width:size, height:size, position:'relative', flexShrink:0}}><div style={abs({inset:0, borderRadius:'50%', border:`${size*.05}px solid rgba(130,140,120,.5)`})} />
    <svg viewBox="0 0 100 100" style={abs({inset:0, transform:`scale(${p})`})}><circle cx="50" cy="50" r="50" fill={bg} /><path d="M28 52 L44 68 L74 35" fill="none" stroke={fg} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="70" strokeDashoffset={70*(1 - tw(f, a + 3, 9))} /></svg></div>; };
export const Toggle:React.FC<{a?:number; w?:number}> = ({a = 1e9, w = 190}) => { const f = useF(), p = tw(f, a, 9, 0, 1, Easing.out(Easing.back(1.4))), h = w*.54;
  return <div style={{width:w, height:h, borderRadius:h, background:f >= a + 2 ? C.lime : 'rgba(150,155,140,.35)', position:'relative', flexShrink:0}}><div style={abs({top:h*.1, left:h*.1 + p*(w - h), width:h*.8, height:h*.8, borderRadius:'50%', background:f >= a + 2 ? C.ink : '#D8D8CF'})} /></div>; };
export const Stamp:React.FC<{t:string; a:number; size?:number; color?:string; rot?:number; font?:string; style?:React.CSSProperties}> = ({t, a, size = 90, color = C.red, rot = -7, font = 'Outfit', style}) => { const f = useF(); if (f < a) return null; const p = tw(f, a, 6, 0, 1, inn);
  return <div style={{fontFamily:font, fontWeight:800, fontSize:size, letterSpacing:size*.03, lineHeight:1, color, border:`${size*.09}px solid ${color}`, borderRadius:size*.16, padding:`${size*.2}px ${size*.34}px`, whiteSpace:'pre', transform:`rotate(${rot}deg) scale(${2.4 - 1.4*p})`, opacity:tw(f, a, 3), filter:p < 1 ? 'blur(5px)' : undefined, ...style}}>{t}</div>; };
/** Whole-frame knock on an impact. */
export const Shake:React.FC<{at:number[]; amp?:number; children:React.ReactNode}> = ({at, amp = 14, children}) => { const f = useF(); let x = 0, y = 0; for (const a of at) if (f >= a && f < a + 10) { const k = Math.exp(-(f - a)*.45)*amp; x += Math.sin((f - a)*2.7 + 1)*k; y += Math.cos((f - a)*3.3)*k; }
  return <Fill style={{transform:`translate(${x}px,${y}px) scale(1.016)`}}>{children}</Fill>; };
export const End:React.FC<{a:number; line:string; url:string; note:string; bf:number}> = ({a, line, url, note, bf}) => { const f = useF();
  return <Mid><svg width="1920" height="1080" style={abs({inset:0})}>{[0,1,2,3].map((i) => { const p = ((f - a)/(bf*8) + i/4)%1; return f > a + bf*2 && <circle key={i} cx="960" cy="500" r={420 + p*780} fill="none" stroke={C.lime} strokeWidth="2.5" opacity={.26*Math.sin(Math.PI*p)*tw(f, a + bf*2, 20)} />; })}</svg>
    <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:34, transform:`scale(${1 + .012*pulse(f, bf)})`}}>
    <Logo a={a} size={190} /><Say t={line} a={a + bf*1.5} size={72} weight={600} />
    <div style={{fontWeight:700, fontSize:46, color:C.ink, background:C.lime, borderRadius:60, padding:'16px 48px 20px', transform:`scale(${pop(f, a + bf*3, 12)})`}}>{url}</div></div>
    <div style={abs({bottom:70, left:0, right:0, textAlign:'center', fontSize:33, fontWeight:500, color:C.mutedD, opacity:tw(f, a + bf*2, 14)})}>{note}</div></Mid>; };
