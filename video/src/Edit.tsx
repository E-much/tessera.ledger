import React from 'react';
import {Audio, Freeze, Img, OffthreadVideo, staticFile} from 'remotion';
import {BAR, C, DROP, FPS, Fill, OUT0, TOTAL, W, abs, inn, io, keys, lin, rgba, tw, useF} from './kit';
import peaks from './peaks.json';

/* The Tessera explainer being put together on a timeline: its real clips, cut points, voice and versions. 25 s = 12 bars; one beat = BAR/4 frames.
   0-3 bars voice, 3-4 clips, 4-5.75 door > ring (v3), 5.75-6.5 calendar (v4), 6.5-7.25 website (v5), 7.25-8 fast forward, then the finished video's own ending. */
const q = (n:number) => Math.round(n*BAR/4), S = (fr:number) => fr/FPS;
const PLAY = q(32); export const EDIT_TOTAL = 25*FPS, IN = Math.round(OUT0 + 1.5*BAR);
const G = {bg:'#0D0D0C', bar:'#161614', panel:'#131311', track:'#1B1B19', line:'#2A2A26', dim:'#8D9085', text:C.text};
const O = (n:number) => Math.round(OUT0 + n*BAR);

/* ---------- the real cut points of the finished video, in frames ---------- */
const CUT = [0, W(3,4), W(3,14) - 5, W(3,19) - 6, W(3,33) - 3, W(3,41) - 2, W(3,43) - 2, W(3,45) - 2, W(3,48) - 4, DROP - 15, DROP + 44, W(4,18) - 4, W(4,27) - 1, W(4,34) - 1, W(4,45) - 4, W(5,0) - 5, W(5,9) - 5, W(5,24) - 4, W(5,35) - 3, W(5,38) - 2, W(5,57) - 4, W(5,66) - 3, W(6,0) - 5, W(6,8) - 4, W(6,15) - 3, W(7,0) - 5, W(7,6) - 2, W(7,15) - 4, W(7,22) - 3, W(7,31) - 6, W(7,40) - 4, W(7,55) - 3, W(7,66) - 3, W(8,0) - 6, W(8,9) - 2, W(8,17) - 3, W(8,31) - 5, O(0), O(1.5), O(2), O(2.5), O(3), TOTAL].map(S);
const YEAR = 3, GATE = 8, LIST = 12, PAGES = 14;
const G1 = S(W(4,0) - 5), G2 = S(W(4,4) - 2);
type Seg = {id:string; a:number; b:number; v:2|5; in:number; from?:'bin'; out?:number; cutAt?:number};
const RAIN0 = q(12), RSTEP = (q(14.8) - RAIN0)/(CUT.length - 2);
const cutA = q(18), cutB = q(18.5), ring1 = q(20), ring2 = q(20.5), cal = q(24), web1 = q(27), web2 = q(27.5);
const SEGS:Seg[] = [];
CUT.slice(0, -1).forEach((a, i) => { const b = CUT[i+1], land = i === YEAR ? q(3) : i === YEAR - 1 ? q(2.5) : Math.round(RAIN0 + i*RSTEP);
  if (i === GATE) { SEGS.push({id:'g1', a, b:G1, v:2, in:land, out:q(19), cutAt:cutA}, {id:'g2', a:G1, b:G2, v:2, in:land}, {id:'g3', a:G2, b, v:2, in:land, out:q(19.5), cutAt:cutB},
    {id:'r1', a, b:G1, v:5, in:ring1, from:'bin'}, {id:'r2', a:G2, b, v:5, in:ring2, from:'bin'}); return; }
  const sw = i === YEAR ? cal : i === LIST ? web1 : i === PAGES ? web2 : 0;
  if (sw) SEGS.push({id:`o${i}`, a, b, v:2, in:land, out:sw}, {id:`n${i}`, a, b, v:5, in:sw, from:'bin'}); else SEGS.push({id:`c${i}`, a, b, v:a > 48 ? 5 : 2, in:land}); });

/* ---------- playhead, and what the monitor shows ---------- */
const mids = SEGS.filter((s) => !s.from && s.in >= RAIN0).sort((x, y) => x.in - y.in);
const dark = (t:number) => ![[12.2, 14.1], [57, 59.4], [54, 58.5], [84.5, 88.3], [108.6, 111], [122.8, 126]].some(([a, b]) => t > a - .1 && t < b + .1);
/** While clips rain in or the playhead races, the picture only changes every half beat and skips the white scenes, so it never strobes. */
const step = (f:number) => { const h = BAR/8; return Math.floor(f/h + .001)*h; };
const head = (f:number):number => {
  if (f < q(4)) return 7.66;
  if (f < q(12)) return Math.min(7.66 + (f - q(4))/FPS, 11.8);
  if (f < q(15)) return keys(f, [[q(12), 0], [q(15), CUT[CUT.length-1] - 1]], lin);
  if (f < q(16)) return keys(f, [[q(15), CUT[CUT.length-1] - 1], [q(16), 17.35]], io);
  if (f < q(17.3)) return 17.35 + (f - q(16))/FPS;
  if (f < q(18.8)) return f < q(18.1) ? keys(f, [[q(17.3), 17.35 + (q(17.3) - q(16))/FPS], [cutA - 3, G1 - .02]], io) : keys(f, [[q(18.1), G1 - .02], [cutB - 2, G2 + .35]], io);
  if (f < q(20.4)) return keys(f, [[q(18.8), G2 + .35], [q(19.9), 18.2]], io);
  if (f < q(23)) return keys(f, [[q(20.4), 18.2], [q(20.9), G2 + .5], [q(23), G2 + 2.75]], lin);
  if (f < cal + 2) return keys(f, [[q(23), G2 + 2.75], [q(23.6), 9.3]], io);
  if (f < q(26)) return keys(f, [[cal + 2, 8.75], [q(25.6), 11.95]], lin);
  if (f < web2 + 2) return keys(f, [[q(26), 11.95], [q(26.6), 41.2]], io);
  if (f < q(29)) return keys(f, [[web2 + 2, 41.2], [q(29), 44.4]], lin);
  if (f < PLAY) return keys(f, [[q(29), 44.4], [PLAY, S(IN)]], inn);
  return S(IN) + (f - PLAY)/FPS; };
const shown = (f:number) => { if (f >= q(12) && f < q(15)) { const g = step(f), n = mids.filter((s) => s.in <= g && dark((s.a + s.b)/2)); const s = n[n.length-1]; return s ? (s.a + s.b)/2 + .15 : 11.8; }
  if (f >= q(15) && f < q(16)) return 17.6;
  if (f >= q(29) && f < PLAY) { let t = head(step(f)); while (!dark(t)) t -= .5; return t; }
  if (f >= q(23) && f < q(29) && (!dark(head(f)) || Math.abs(head(f) - 26.5) < .6)) return 14.6; // no white flash while the playhead jumps
  return head(f); };
const source = (f:number, t:number):2|5 => { const s = SEGS.filter((x) => t >= x.a && t < x.b && x.in <= f && !(x.out && f >= x.out)).pop(); return s ? s.v : t > 48 ? 5 : 2; };
const Monitor:React.FC = () => { const f = useF(); const t = shown(f); const live = f >= q(3); if (!live) return null;
  const hole = SEGS.some((x) => x.out && f >= x.out && t >= x.a && t < x.b) && !SEGS.some((x) => t >= x.a && t < x.b && x.in <= f && !(x.out && f >= x.out));
  const v = source(f, t); return hole ? null : <Freeze frame={0}><OffthreadVideo muted trimBefore={Math.min(TOTAL - 1, Math.max(0, Math.round(t*FPS)))} src={staticFile(`edit/v${v}.mp4`)} style={{width:'100%', height:'100%', display:'block'}} /></Freeze>; };

/* ---------- timeline ---------- */
const TX = 116, TW = 1804, Y1 = 768, H1 = 104, Y2 = 886, H2 = 104, Y3 = 1002, H3 = 64;
type V = {c:number; z:number}; const FIT = (TW - 40)/(TOTAL/FPS);
const view = (f:number):V => { const K:[number, number, number][] = [[0, 62, FIT*1.02], [q(3), 62, FIT*1.06], [q(4.6), 9.9, 300], [q(11.6), 10.1, 318], [q(12.9), 67.7, FIT], [q(15.1), 67.7, FIT], [q(16.6), 21.3, 128], [q(22.8), 21.3, 134], [q(24), 10.4, 170], [q(26), 10.4, 176], [q(27), 39.4, 108], [q(29), 39.4, 110], [q(30.6), 67.7, FIT], [PLAY, 67.7, FIT]];
  return {c:keys(f, K.map(([a, c]) => [a, c])), z:Math.exp(keys(f, K.map(([a,, z]) => [a, Math.log(z)])))}; };
const X = (v:V, t:number) => TX + 14 + (TW - 40)/2 + (t - v.c)*v.z;

const Thumbs:React.FC<{a:number; b:number; w:number; v:2|5}> = ({a, b, w, v}) => { const tw0 = H1*16/9, n = Math.min(14, Math.max(1, Math.ceil(w/tw0))), z = w/(b - a), sc = H1/90;
  return <>{Array.from({length:n}, (_, i) => { const t = n === 1 ? (a + b)/2 : Math.min(b - .3, a + (i + .5)*tw0/z), k = Math.max(0, Math.min(270, Math.floor(t*2)));
    return <div key={i} style={abs({left:n === 1 ? w/2 - tw0/2 : i*tw0, top:0, width:tw0 + 1, height:H1, backgroundImage:`url(${staticFile(`edit/v${v}.jpg`)})`, backgroundSize:`${3200*sc}px ${1260*sc}px`, backgroundPosition:`${-(k % 20)*160*sc}px ${-Math.floor(k/20)*90*sc}px`})} />; })}</>; };

const ClipBox:React.FC<{s:Seg; v:V}> = ({s, v}) => { const f = useF(); const lead = s.from ? 13 : 7; if (f < s.in - lead) return null; if (s.out && f > s.out + 12) return null;
  const x = X(v, s.a), w = Math.max(3, (s.b - s.a)*v.z - 3); if (x > 1960 || x + w < 60) return null;
  const p = tw(f, s.in - lead, lead, 0, 1, s.from ? io : inn), hit = f >= s.in ? Math.exp(-(f - s.in)/5) : 0, o = s.out ? tw(f, s.out, 12, 0, 1, inn) : 0;
  const picked = s.cutAt !== undefined && f >= cutB + 5; const sel = s.from && f < s.in + 26 || picked;
  const dx = s.from ? (270 - (x + w/2))*(1-p) : 0, dy = s.from ? (420 - Y1)*(1-p) - Math.sin(Math.PI*p)*60 : -(1-p)*250;
  return <div style={abs({left:x, top:Y1, width:w, height:H1, borderRadius:Math.min(10, w/3), overflow:'hidden', background:'#22251d', opacity:Math.min(1, p*3)*(1 - o), transform:`translate(${dx}px,${dy + o*190}px) rotate(${o*(s.id === 'g1' ? -9 : 8)}deg) scale(${(s.from ? .55 + .45*p : 1) + .07*hit})`, boxShadow:p < 1 ? '0 26px 50px rgba(0,0,0,.6)' : 'none', zIndex:p < 1 || o ? 5 : 1})}>
    <Thumbs a={s.a} b={s.b} w={w} v={s.v} /><div style={abs({inset:0, borderRadius:Math.min(10, w/3), border:`${sel ? 5 : 2}px solid ${picked ? C.dangerD : sel || hit > .1 ? C.lime : rgba(C.lime, .28)}`, background:rgba(picked ? C.danger : C.lime, picked ? .3 : .45*hit)})} /></div>; };

/** Cut lines the blade leaves on the door clip. */
const Blade:React.FC<{v:V}> = ({v}) => { const f = useF(); return <>{[[cutA, G1], [cutB, G2]].map(([k, t]) => { if (f < k || f > q(20.4)) return null; const g = Math.exp(-(f - k)/6); return <div key={k} style={abs({left:X(v, t) - 3 - 4*g, top:Y1 - 14 - 26*g, width:4 + 8*g, height:H1 + 28 + 52*g, background:mixW(g), borderRadius:4, boxShadow:`0 0 ${40*g}px ${rgba(C.lime, g)}`, zIndex:6})} />; })}</>; };
const mixW = (g:number) => g > .3 ? '#fff' : C.lime;

const REC = [3,4,5,6,7,8].map((c) => c); const LAST:Record<number, number> = {3:19.9, 4:44.8, 5:71.9, 6:78.9, 7:108.0, 8:122.0};
const Wave:React.FC<{data:number[]; rate:number; a:number; b:number; v:V; h:number; col:string}> = ({data, rate, a, b, v, h, col}) => { const x0 = X(v, a), n = Math.max(1, Math.floor((b - a)*v.z/5)); const r:React.ReactNode[] = []; let d = '';
  for (let i = 0; i < n; i++) { const x = i*5; if (x0 + x < 60 || x0 + x > 1950) continue; const t = a + x/v.z, e = a + (x + 5)/v.z; const i0 = Math.floor(t*rate), i1 = Math.max(i0 + 1, Math.floor(e*rate)); let m = 0; for (let k = i0; k < i1; k++) m = Math.max(m, data[k] ?? 0); const y = Math.max(2, m*h*.43); d += `M${x + 2.5} ${h/2 - y}V${h/2 + y}`; }
  r.push(<path key="p" d={d} stroke={col} strokeWidth="3" strokeLinecap="round" fill="none" />); return <svg width={Math.max(1, (b - a)*v.z)} height={h} style={abs({left:0, top:0, overflow:'visible'})}>{r}</svg>; };
const Voice:React.FC<{v:V}> = ({v}) => { const f = useF(); return <>{REC.map((c, i) => { const a = S(W(c, 0)) - .1, b = LAST[c], k = 4 + Math.round(i*BAR/8), x = X(v, a), w = (b - a)*v.z; if (f < k || x > 1960 || x + w < 60) return null; const p = tw(f, k, 9), hit = f >= k + 8 ? Math.exp(-(f - k - 8)/6) : 0;
  return <div key={c} style={abs({left:x, top:Y2, width:w - 3, height:H2, borderRadius:10, overflow:'hidden', background:'#1F3313', border:`2px solid ${rgba(C.lime, .35 + .65*hit)}`, boxSizing:'border-box', opacity:Math.min(1, p*2), transform:`translate(${(1-p)*160}px,${-(1-p)*330}px) scale(${1 + .04*hit})`})}><Wave data={peaks.voice} rate={60} a={a} b={b} v={v} h={H2 - 4} col={C.lime} /></div>; })}</>; };
const Song:React.FC<{v:V}> = ({v}) => { const f = useF(); const k = q(13.4); if (f < k) return null; const p = tw(f, k, q(15.2) - k, 0, 1, io), a = 0, b = TOTAL/FPS; return <div style={abs({left:X(v, a), top:Y3, width:(b - a)*v.z, height:H3, borderRadius:10, overflow:'hidden', background:'#17302D', border:`2px solid ${rgba('#7FC4B0', .4)}`, boxSizing:'border-box', clipPath:`inset(0 ${(1-p)*100}% 0 0)`})}><Wave data={peaks.song} rate={20} a={a} b={b} v={v} h={H3 - 4} col="#7FC4B0" /></div>; };

/** The words that matter, pinned from the voice up to the picture at the moment they are said. */
const Pins:React.FC<{v:V}> = ({v}) => { const f = useF(); const o = 1 - tw(f, q(11.7), 8); if (f < q(4) || o <= 0) return null; return <>{([['2002', W(3,23)], ['stock market', W(3,29)], ['June', W(3,32)]] as [string, number][]).map(([t, w]) => { const s = S(w), k = q(4) + Math.round((s - 7.66)*FPS); if (f < k) return null; const p = tw(f, k, 10), g = Math.exp(-(f - k)/7); return <React.Fragment key={t}>
  <div style={abs({left:X(v, s) - 2, top:Y1 + 6, width:5, height:(Y2 + H2 - Y1 - 12)*p, background:C.lime, borderRadius:3, opacity:o, boxShadow:`0 0 ${10 + 30*g}px ${C.lime}`, zIndex:7})} />
  <div style={abs({left:X(v, s) + 12, top:Y2 - 34, padding:'5px 18px 7px', borderRadius:12, background:C.lime, color:C.ink, fontSize:38, fontWeight:800, letterSpacing:-1, whiteSpace:'nowrap', opacity:o, transform:`scale(${.5 + .5*p + .1*g})`, transformOrigin:'0 50%', zIndex:8})}>{t}</div></React.Fragment>; })}</>; };

const tc = (t:number) => { const n = Math.max(0, Math.round(t*FPS)); const z = (x:number) => String(x).padStart(2, '0'); return `${z(Math.floor(n/1800))}:${z(Math.floor(n/30) % 60)}:${z(n % 30)}`; };
const Ruler:React.FC<{v:V}> = ({v}) => { const st = [1, 2, 5, 10, 20].find((s) => s*v.z > 120) ?? 20; const a = Math.max(0, Math.floor((v.c - TW/2/v.z)/st)*st); return <>{Array.from({length:18}, (_, i) => a + i*st).filter((t) => t <= 140 && X(v, t) < 1940 && X(v, t) > 60).map((t) => <React.Fragment key={t}><div style={abs({left:X(v, t), top:738, width:2, height:18, background:'#4a4c44'})} /><div style={abs({left:X(v, t) + 9, top:730, fontSize:20, fontWeight:500, color:G.dim, fontVariantNumeric:'tabular-nums'})}>{Math.floor(t/60)}:{String(t % 60).padStart(2, '0')}</div></React.Fragment>)}</>; };

/* ---------- the pointer ---------- */
const Pointer:React.FC<{v:V}> = ({v}) => { const f = useF(); const px = (t:number) => X(v, t); const yy = Y1 + 58; const bin:[number, number] = [300, 440];
  const mid = (i:number) => px((CUT[i] + CUT[i+1])/2);
  const K:[number, number, number][] = [[q(16), 1180, 640], [cutA - 3, px(G1), yy], [cutA + 3, px(G1), yy], [cutB - 1, px(G2), yy], [cutB + 4, px(G2), yy], [q(19), px((G2 + S(DROP - 15))/2), yy], [ring1 - 13, ...bin], [ring1, px((CUT[GATE] + G1)/2), yy], [ring2 - 5, ...bin], [ring2, px((G2 + CUT[GATE+1])/2), yy], [q(21.6), 1260, 690], [cal - 13, ...bin], [cal, mid(YEAR), yy], [cal + 12, mid(YEAR) + 40, yy + 60], [web1 - 13, ...bin], [web1, mid(LIST), yy], [web2 - 5, ...bin], [web2, mid(PAGES), yy], [q(29), 1300, 900]];
  if (f < q(16) || f > q(30)) return null; const x = keys(f, K.map(([a, b]) => [a, b])), y = keys(f, K.map(([a,, c]) => [a, c])); const o = tw(f, q(16), 8)*(1 - tw(f, q(29.2), 10)); const blade = f > q(16.8) && f < cutB + 6; const hit = Math.max(...[cutA, cutB, ring1, ring2, cal, web1, web2].map((k) => f >= k - 3 ? Math.exp(-Math.abs(f - k)/3) : 0));
  return <svg width="64" height="64" viewBox="0 0 46 46" style={abs({left:x - (blade ? 32 : 8), top:y - (blade ? 60 : 4), opacity:o, transform:`scale(${1.15 - .22*hit})`, zIndex:20, overflow:'visible', filter:'drop-shadow(0 6px 8px rgba(0,0,0,.7))'})}>{blade
    ? <g><path d="M12 4H34V27L23 42L12 27Z" fill="#fff" stroke={C.ink} strokeWidth="2.5" strokeLinejoin="round" /><path d="M12 27L23 42L34 27Z" fill={C.lime} stroke={C.ink} strokeWidth="2.5" strokeLinejoin="round" /><circle cx="23" cy="14" r="3.4" fill={C.ink} /></g>
    : <path d="M6 3 L37 21 L23.5 24.5 L16.5 37 Z" fill="#fff" stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />}</svg>; };

/* ---------- the rest of the editor ---------- */
const Thumb:React.FC<{v:2|5; t:number; w:number; h:number}> = ({v, t, w, h}) => { const sc = w/160, k = Math.floor(t*2); return <div style={{width:w, height:h, backgroundImage:`url(${staticFile(`edit/v${v}.jpg`)})`, backgroundSize:`${3200*sc}px ${1260*sc}px`, backgroundPosition:`${-(k % 20)*160*sc}px ${-Math.floor(k/20)*90*sc}px`}} />; };
const Bin:React.FC = () => { const f = useF(); const IT:[string, React.ReactNode, number][] = [
  ['voice notes', <svg width="216" height="122" viewBox="0 0 216 122"><rect width="216" height="122" fill="#1F3313" /><path d={Array.from({length:27}, (_, i) => { const h = 4 + 40*(peaks.voice[360 + i*9] ?? 0); return `M${14 + i*7.2} ${61 - h}V${61 + h}`; }).join('')} stroke={C.lime} strokeWidth="4" strokeLinecap="round" /></svg>, -1],
  ['song', <svg width="216" height="122" viewBox="0 0 216 122"><rect width="216" height="122" fill="#17302D" /><path d={Array.from({length:27}, (_, i) => { const h = 6 + 34*(peaks.song[600 + i*3] ?? 0); return `M${14 + i*7.2} ${61 - h}V${61 + h}`; }).join('')} stroke="#7FC4B0" strokeWidth="4" strokeLinecap="round" /></svg>, q(13.4)],
  ['door', <Thumb v={2} t={18.6} w={216} h={122} />, -1], ['ring', <Thumb v={5} t={18.6} w={216} h={122} />, ring1 - 13],
  ['calendar', <Thumb v={5} t={11.6} w={216} h={122} />, cal - 13], ['website', <Thumb v={5} t={42} w={216} h={122} />, web1 - 13], ['logo', <Thumb v={5} t={28.2} w={216} h={122} />, -1], ['tokens', <Thumb v={5} t={38.7} w={216} h={122} />, -1]];
  return <div style={abs({left:20, top:76, width:492, height:640, background:G.panel, borderRadius:16, overflow:'hidden'})}>{IT.map(([n, el, k], i) => { const on = k > 0 && f >= k && f < k + 22; return <div key={n} style={abs({left:20 + (i % 2)*234, top:18 + Math.floor(i/2)*156, width:216})}><div style={{height:122, borderRadius:10, overflow:'hidden', boxShadow:on ? `0 0 0 5px ${C.lime}` : `0 0 0 2px ${G.line}`}}>{el}</div><div style={{fontSize:20, fontWeight:500, color:on ? C.lime : G.dim, marginTop:4}}>{n}</div></div>; })}</div>; };

const Editor:React.FC = () => { const f = useF(); const v = view(f), t = head(f); const ver = f < ring2 ? 2 : f < cal ? 3 : f < web2 ? 4 : 5; const vk = Math.max(...[ring2, cal, web2].map((k) => f >= k ? Math.exp(-(f - k)/9) : 0));
  return <Fill style={{background:G.bg, color:G.text}}>
    <div style={abs({left:0, top:0, width:1920, height:60, background:G.bar, borderBottom:`2px solid ${G.line}`})}>{[C.dangerD, C.warn, C.soft].map((c, i) => <div key={c} style={abs({left:26 + i*30, top:21, width:18, height:18, borderRadius:9, background:c})} />)}
      <div style={abs({left:0, right:0, top:13, textAlign:'center', fontSize:27, fontWeight:600})}>tessera-explained-<span style={{display:'inline-block', color:C.lime, transform:`scale(${1 + .5*vk})`, fontWeight:800}}>v{ver}</span></div></div>
    <Bin />
    <div style={abs({left:532, top:76, width:1368, height:640, background:'#000', borderRadius:16, overflow:'hidden'})}><div style={abs({left:154.67, top:12, width:1066.67, height:600, background:'#050505', overflow:'hidden'})}><Monitor /></div></div>
    <div style={abs({left:0, top:728, width:1920, height:352, background:G.panel, borderTop:`2px solid ${G.line}`})} />
    {[[Y1, H1], [Y2, H2], [Y3, H3]].map(([y, h]) => <div key={y} style={abs({left:TX, top:y, width:TW, height:h, background:G.track, borderRadius:8})} />)}
    <Fill style={{clipPath:`inset(0 0 0 0)`}}><Ruler v={v} />{SEGS.map((s) => <ClipBox key={s.id} s={s} v={v} />)}<Voice v={v} /><Song v={v} /><Blade v={v} /><Pins v={v} />
      {f >= q(3) && <><div style={abs({left:X(v, t) - 2, top:744, width:4, height:326, background:'#fff', zIndex:10})} /><svg width="30" height="26" viewBox="0 0 30 26" style={abs({left:X(v, t) - 15, top:730, zIndex:10})}><path d="M3 0H27V13L15 26L3 13Z" fill="#fff" /></svg></>}</Fill>
    <div style={abs({left:0, top:730, width:TX - 6, height:350, background:G.panel, zIndex:9})}>{[['V', Y1, H1, C.text], ['A1', Y2, H2, C.lime], ['A2', Y3, H3, '#7FC4B0']].map(([n, y, h, c]) => <div key={n as string} style={abs({left:18, top:(y as number) - 730, width:84, height:h as number, borderRadius:8, background:G.track, display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, fontWeight:700, color:c as string})}>{n}</div>)}</div>
    <div style={abs({left:556, top:660, zIndex:3, fontSize:25, fontWeight:600, color:G.dim, fontVariantNumeric:'tabular-nums', opacity:1})}>{f >= q(3) ? tc(t) : '00:00:00'}</div>
    <Pointer v={v} /></Fill>; };

/* camera: [frame, centre x, centre y, zoom] */
const CAM:[number, number, number, number][] = [[0, 640, 900, 1.6], [q(2.8), 1000, 880, 1.5], [q(4.4), 1090, 606, 1.13], [q(11.4), 1090, 616, 1.18], [q(12.9), 960, 540, 1], [q(15.1), 960, 560, 1.03], [q(16.4), 1090, 606, 1.13], [q(18), 1090, 690, 1.34], [q(19), 1090, 690, 1.34], [q(20.6), 960, 606, 1.12], [q(22.6), 1090, 600, 1.16], [q(24), 940, 600, 1.12], [q(26), 1080, 596, 1.16], [q(27.2), 940, 600, 1.12], [q(29), 1080, 596, 1.16], [q(30.4), 960, 540, 1], [q(30.8), 960, 540, 1], [PLAY, 1220, 388, 1.8]];
export const Edit:React.FC = () => { const f = useF(); const s = keys(f, CAM.map((k) => [k[0], k[3]])); const cx = Math.min(1920 - 960/s, Math.max(960/s, keys(f, CAM.map((k) => [k[0], k[1]])))), cy = Math.min(1080 - 540/s, Math.max(540/s, keys(f, CAM.map((k) => [k[0], k[2]]))));
  return <Fill style={{fontFamily:'Outfit', overflow:'hidden', background:'#000'}}><Audio src={staticFile('edit/mix.wav')} />
    {f < PLAY ? <Fill style={{transformOrigin:'0 0', transform:`translate(${960 - cx*s}px,${540 - cy*s}px) scale(${s})`}}><Editor /></Fill>
      : <Fill style={{opacity:1 - tw(f, EDIT_TOTAL - 10, 10, 0, 1, lin)}}><Freeze frame={0}><OffthreadVideo muted trimBefore={Math.min(TOTAL - 1, IN + f - PLAY)} src={staticFile('edit/v5.mp4')} style={{width:'100%', height:'100%'}} /></Freeze></Fill>}</Fill>; };
