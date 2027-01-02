import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';

// Every cut sits on a beat. BPM was measured from the song file; render.sh starts the song on a bar line.
export const BPM = 121.04, FPS = 30;
export const B = (b:number) => Math.round(b*60/BPM*FPS);
export const C = {paper:'#E6E6E4', card:'#F1F1EF', ink:'#17181C', grey:'#5F6067', orange:'#F7931A', cream:'#EFE6D0', white:'#F7F4EC'};
/** Dark corners, kept under the captions so they never dim a word. */
export const Corners = () => <AbsoluteFill style={{background:'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,.6) 100%)'}} />;
export const Fill = AbsoluteFill, useF = useCurrentFrame;

const h = delayRender('fonts');
Promise.all(([['TacitSerif','serif','normal'],['Serif','serif-i','italic'],['Sans','sans','normal'],['Hand','hand','normal'],['Type','type','normal']] as const)
  .map(([n, u, style]) => new FontFace(n, `url(${staticFile(`fonts/${u}.woff2`)})`, {style}).load().then((x) => (document.fonts as any).add(x)))).then(() => continueRender(h));

export const out = Easing.bezier(.16,1,.3,1), io = Easing.bezier(.65,0,.35,1), inn = Easing.bezier(.7,0,.84,0);
export const tw = (f:number, a:number, d:number, x = 0, y = 1, e = out) => interpolate(f, [a, a + d], [x, y], {extrapolateLeft:'clamp', extrapolateRight:'clamp', easing:e});
export const pop = (f:number, a:number, damping = 14, stiffness = 160) => spring({frame:f - a, fps:FPS, config:{damping, stiffness}});
export const rnd = (i:number) => { const x = Math.sin(i*127.1 + 311.7)*43758.5453; return x - Math.floor(x); };
export const abs = (s:React.CSSProperties):React.CSSProperties => ({position:'absolute', ...s});

/** Scene between two beats; children count frames from the scene's start. */
export const Scene:React.FC<{a:number; b:number; children:React.ReactNode}> = ({a, b, children}) => <Sequence from={B(a)} durationInFrames={B(b) - B(a)}>{children}</Sequence>;

/** Footage with a slow push. */
export const Clip:React.FC<{src:string; from?:number; z?:[number, number]; x?:number; y?:number; dim?:number}> = ({src, from = 0, z = [1.04, 1.12], x = 50, y = 50, dim = 1}) => { const f = useF();
  return <Fill style={{transform:`scale(${interpolate(f, [0, 150], z)})`, transformOrigin:`${x}% ${y}%`, filter:`brightness(${dim})`}}><OffthreadVideo muted src={staticFile(src)} trimBefore={from} style={{width:'100%', height:'100%', objectFit:'cover'}} /></Fill>; };

/** Old projector: gate weave, flicker, grain, dust, scratches, dark corners. */
export const OldFilm:React.FC<{children:React.ReactNode}> = ({children}) => { const f = useF(), k = Math.floor(f/2);
  return <Fill style={{background:'#000', overflow:'hidden'}}>
    <Fill style={{transform:`translate(${(rnd(k) - .5)*3}px,${(rnd(k + 50) - .5)*5}px) scale(1.01)`, filter:`sepia(.16) brightness(${.96 + rnd(k + 9)*.07})`}}>{children}</Fill>
    <Fill style={{backgroundImage:`url(${staticFile('grain.png')})`, backgroundPosition:`${Math.floor(rnd(f)*1100)}px ${Math.floor(rnd(f + 7)*700)}px`, mixBlendMode:'overlay', opacity:.3}} />
    {rnd(Math.floor(f/9) + 3) > .55 && <div style={abs({left:`${rnd(Math.floor(f/9))*100}%`, top:0, bottom:0, width:1.5, background:'rgba(255,255,255,.28)'})} />}
    {[0,1,2].map((i) => rnd(k*3 + i) > .72 && <div key={i} style={abs({left:`${rnd(k + i*31)*100}%`, top:`${rnd(k + i*77)*100}%`, width:4 + rnd(k + i)*7, height:3 + rnd(k - i)*5, borderRadius:'50%', background:i%2 ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.55)'})} />)}
    </Fill>; };

/** Line of serif text, words rising one after another. *word* is italic, "|" breaks the line. */
export const Say:React.FC<{t:string; a?:number; size?:number; color?:string; hi?:string; align?:'left'|'center'; step?:number}> = ({t, a = 4, size = 120, color = C.white, hi, align = 'left', step = 2.5}) => { const f = useF(); let n = 0;
  return <div style={{fontFamily:'TacitSerif', fontSize:size, lineHeight:1.06, letterSpacing:-size*.018}}>{t.split('|').map((l, j) => <div key={j} style={{display:'flex', gap:size*.22, justifyContent:align === 'left' ? 'flex-start' : 'center'}}>
    {l.split(' ').map((w, i) => { const p = tw(f, a + n++*step, 16), it = w.includes('*'); return <span key={i} style={{display:'inline-block', whiteSpace:'pre', fontStyle:it ? 'italic' : 'normal', color:it && hi ? hi : color, opacity:p, transform:`translateY(${(1 - p)*size*.4}px)`}}>{w.replace(/\*/g, '')}</span>; })}</div>)}</div>; };

/** Caption over footage, on a soft shadow so it always reads. */
export const Caption:React.FC<{t:string; a?:number; size?:number; step?:number}> = ({t, a, size = 150, step}) => <><Corners /><Fill style={{background:'linear-gradient(0deg, rgba(0,0,0,.82) 0%, rgba(0,0,0,.45) 32%, transparent 58%)'}} /><div style={abs({left:120, bottom:96})}><Say t={t} a={a} size={size} step={step} /></div></>;

export const TacitMark:React.FC<{size:number; style?:React.CSSProperties}> = ({size, style}) => <svg viewBox="0 0 32 32" width={size} height={size} style={style}><circle cx="16" cy="16" r="16" fill="#0a0a0a"/><circle cx="16" cy="16" r="13" fill="none" stroke="#f4efe6" strokeWidth="2.5"/><path d="M17.5 7L13 22.5Q13 25 18 24" fill="none" stroke="#f7931a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M10 11L21 11" stroke="#f7931a" strokeWidth="2.4" strokeLinecap="round"/></svg>;

/** Back of a postcard, 1180 x 740. */
export const Postcard:React.FC<{kind:'mary'|'crypto'; a?:number; at?:number[]}> = ({kind, a = 0, at}) => { const f = useF(), m = kind === 'mary';
  const L = m ? ['Dear Mary,', 'Got paid $40 today.', 'Hid it in the blue tin.', 'Don’t tell a soul!', 'Tom'] : ['From  0x7a3f…91c2', 'To    0xb04e…5d1a', 'Sent  2.5 ETH', 'Left  41.8 ETH'];
  const A = m ? ['Miss Mary', '12 Mill Lane'] : ['To: everyone', 'The internet'];
  const wipe = (i:number) => ({clipPath:`inset(-30% ${108 - tw(f, at ? at[i] : a + i*9, at ? 20 : 11, 0, 108, io)}% -30% -5%)`});
  const font = {fontFamily:m ? 'Hand' : 'Type', fontSize:m ? 37 : 42, color:'#26241f', whiteSpace:'pre' as const};
  return <div style={{width:1180, height:740, background:`linear-gradient(120deg,#F3EBD7,${C.cream} 60%,#E2D6BA)`, borderRadius:8, position:'relative', boxShadow:'0 50px 110px rgba(0,0,0,.55)'}}>
    <div style={abs({top:30, left:0, right:0, textAlign:'center', fontFamily:'TacitSerif', fontSize:42, letterSpacing:12, color:'#5b5342'})}>POST CARD</div>
    <div style={abs({left:640, top:120, bottom:60, width:2, background:'#8b8068'})} />
    <div style={abs({left:56, top:m ? 126 : 180, display:'grid', gap:m ? 24 : 44})}>{L.map((t, i) => <div key={i} style={{...font, lineHeight:1.9, marginBottom:m ? -4 : -24, paddingLeft:m && i === 4 ? 340 : 0, ...wipe(i)}}>{t}</div>)}</div>
    <div style={abs({left:690, top:390, right:56})}>{A.map((t, i) => <div key={i} style={{...font, height:96, lineHeight:'112px', borderBottom:'2px solid #8b8068'}}>{t}</div>)}</div>
    <div style={abs({right:50, top:110, width:150, height:186, background:m ? '#6d6a62' : '#3a3a3e', border:'7px dotted #F3EBD7', outline:'2px solid #b9ad91', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'TacitSerif', color:'#F3EBD7', fontSize:m ? 66 : 84})}>{m ? '1¢' : <svg viewBox="0 0 20 32" width="62"><path d="M10 0L20 16.5L10 22.5L0 16.5Z M10 24.5L20 18.5L10 32L0 18.5Z" fill="#F3EBD7" /></svg>}</div>
    <svg width="330" height="170" style={abs({right:140, top:120, opacity:.6})} fill="none" stroke="#26241f" strokeWidth="4"><circle cx="85" cy="85" r="74" /><circle cx="85" cy="85" r="50" />{[40,62,84,106,128].map((y) => <path key={y} d={`M165 ${y} q20 -12 40 0 t40 0 t40 0 t40 0`} />)}</svg>
    <div style={abs({right:369, top:182, width:102, textAlign:'center', fontFamily:'Type', fontSize:27, color:'#26241f', opacity:.75})}>{m ? '1903' : '2026'}</div></div>; };

/** Phone with a real Tacit screen. fx/fy is the point of the 393 x 852 screen to keep at (cx, cy). */
export const Phone:React.FC<{cx:number; cy:number; fx:number; fy:number; s:number; ry?:number; rx?:number; children:React.ReactNode}> = ({cx, cy, fx, fy, s, ry = 0, rx = 0, children}) =>
  <div style={abs({left:0, top:0, perspective:2600, perspectiveOrigin:`${cx}px ${cy}px`, width:1920, height:1080})}><div style={abs({left:cx - fx*s, top:cy - fy*s, width:393*s, height:852*s, transformOrigin:`${fx*s}px ${fy*s}px`, transform:`rotateY(${ry}deg) rotateX(${rx}deg)`})}>
    <div style={abs({inset:-13*s, borderRadius:66*s, background:'linear-gradient(135deg,#55565c,#1b1c20 18%,#0c0d0f 80%,#4b4c52)', boxShadow:`0 ${46*s}px ${90*s}px rgba(20,20,30,.34), 0 ${8*s}px ${20*s}px rgba(20,20,30,.22), inset 0 0 0 ${1.5*s}px rgba(255,255,255,.22)`})} />
    <div style={abs({inset:-8*s, borderRadius:61*s, background:'#000'})} />
    <div style={abs({inset:0, borderRadius:54*s, overflow:'hidden', background:C.paper})}>
      <div style={abs({left:0, top:0, width:393, height:852, transformOrigin:'0 0', transform:`scale(${s})`})}>
        <div style={abs({left:0, top:50, width:393, height:852})}>{children}</div>
        <div style={abs({left:0, top:0, width:393, height:50, background:C.paper})} />
        <div style={abs({left:46, top:18, fontFamily:'Sans', fontSize:16, color:C.ink})}>9:41</div>
        <svg width="70" height="16" style={abs({right:34, top:21})} fill={C.ink}>{[0,1,2,3].map((i) => <rect key={i} x={i*5} y={9 - i*3} width="3.4" height={4 + i*3} rx="1" />)}<rect x="40" y="1.5" width="24" height="11" rx="3.5" fill="none" stroke={C.ink} strokeOpacity=".45" /><rect x="42" y="3.5" width="18" height="7" rx="2" /><path d="M29 12.5l-5.6-6a8 8 0 0 1 11.2 0z" /></svg>
        <div style={abs({left:134, top:11, width:125, height:35, borderRadius:20, background:'#000'})} />
      </div></div></div></div>;
export const Shot:React.FC<{n:string; style?:React.CSSProperties}> = ({n, style}) => <Img src={staticFile(`app/${n}.png`)} style={abs({left:0, top:0, width:393, height:852, ...style})} />;
/** Finger tap. */
export const Tap:React.FC<{x:number; y:number; a:number}> = ({x, y, a}) => { const f = useF(); if (f < a - 12 || f > a + 16) return null; const p = tw(f, a, 14), press = tw(f, a - 5, 5, 1, .78, io);
  return <><div style={abs({left:x - 30, top:y - 30, width:60, height:60, borderRadius:30, border:`2.5px solid ${C.orange}`, opacity:f >= a ? 1 - p : 0, transform:`scale(${.4 + p})`})} /><div style={abs({left:x - 15, top:y - 15, width:30, height:30, borderRadius:15, background:'rgba(23,24,28,.28)', border:'1.5px solid rgba(255,255,255,.8)', opacity:tw(f, a - 12, 6)*(1 - tw(f, a + 5, 10)), transform:`scale(${press})`})} /></>; };
/** Sealed envelope, drawn at width w. */
export const Env:React.FC<{w:number; style?:React.CSSProperties}> = ({w, style}) => <svg viewBox="0 0 1120 660" width={w} height={w*660/1120} style={{display:'block', ...style}}><rect width="1120" height="660" rx="12" fill="#DDD0B2" /><path d="M0 660L560 277L1120 660Z" fill="#E9DFC6" stroke="#C4B592" strokeWidth="3" /><path d="M0 0L560 397L1120 0Z" fill="#F3EAD4" stroke="#C4B592" strokeWidth="3" /><g transform="translate(455 278) scale(6.56)"><circle cx="16" cy="16" r="16" fill="#0a0a0a"/><circle cx="16" cy="16" r="13" fill="none" stroke="#f4efe6" strokeWidth="2.5"/><path d="M17.5 7L13 22.5Q13 25 18 24" fill="none" stroke="#f7931a" strokeWidth="2.8" strokeLinecap="round"/><path d="M10 11L21 11" stroke="#f7931a" strokeWidth="2.4" strokeLinecap="round"/></g></svg>;
export const Coin:React.FC<{n:string; s:number; style?:React.CSSProperties}> = ({n, s, style}) => <Img src={staticFile(`app/coin-${n}.png`)} style={{width:s, height:s, borderRadius:'50%', boxShadow:`0 ${s*.12}px ${s*.25}px rgba(20,20,30,.3)`, ...style}} />;
