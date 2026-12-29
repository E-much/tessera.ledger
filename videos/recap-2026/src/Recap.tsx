import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {C, Fill, Mid, useF, tw, keys, pop, abs, rnd, pulse, io, inn, lin, Ground, Shot, Say, Slam, Mark, Logo, Coin, Stamp, Shake, LIGHT, INK} from './kit';

// Song grid: 109 BPM, the drop is beat 130 = exactly 72 s
export const BF = .5505*30;
// Scene numbers are beats of the closing song. Before beat 130 the first song leads (140 BPM; G(k) is its bar k, in seconds,
// counted from the first chorus), so scenes there are pinned to its bars through this table.
const G = (k:number) => 30.57 + k*12/7;
const PIN:[number,number][] = [[0,0],[9.5,5.7],[16,8.6],[24,12.7],[36,19.6],[46,25],[54,29.2],[55,G(0)],[61,G(4.5)],[67,G(7.2)],[78,G(11.25)],[80,G(12)],[85,G(14)],[92,G(15.5)],[98,G(17)],[103,G(18.5)],[109,G(20)],[114,G(21)],[118,G(22)],[122,G(22.75)],[129,G(23.66)],[130,72]];
const warp = (x:number, p:number, q:number) => { for (let i = 1; i < PIN.length; i++) if (x < PIN[i][p]) return PIN[i-1][q] + (x - PIN[i-1][p])/(PIN[i][p] - PIN[i-1][p])*(PIN[i][q] - PIN[i-1][q]); return 0; };
const sec = (n:number) => n >= 0 && n < 130 ? warp(n, 0, 1) : .435 + n*.5505;
const T = (s:number) => s < 72 ? warp(s, 1, 0) : (s - .435)/.5505;
export const B = (n:number) => Math.round(sec(n)*30);
export const FRAMES = 4500;

const Clip:React.FC<{id:string; a:number; style?:React.CSSProperties}> = ({id, a, style}) =>
  <Sequence from={Math.max(0, a - 7)} layout="none"><OffthreadVideo muted src={staticFile(`c/${id}.mp4`)} style={{width:'100%', height:'100%', objectFit:'cover', display:'block', ...style}} /></Sequence>;
/** Footage shot from beat n to beat m, with a slow push and a consistent grade. */
const Foot:React.FC<{id:string; n:number; m:number; i?:any; o?:any; drift?:number; dim?:number; ox?:string; children?:React.ReactNode}> = ({id, n, m, i = 'cut', o = 'none', drift = .07, dim = 0, ox = '50% 50%', children}) =>
  <Shot a={B(n)} b={B(m)} i={i} o={o} drift={drift}><Fill style={{transformOrigin:ox}}><Clip id={id} a={B(n)} style={{filter:'contrast(1.07) saturate(1.08)'}} /></Fill>{dim > 0 && <Fill style={{background:`rgba(5,7,4,${dim})`}} />}{children}</Shot>;
const Still:React.FC<{src:string; n:number; m:number; i?:any; o?:any; pos?:string}> = ({src, n, m, i = 'cut', o = 'none', pos = '50% 50%'}) =>
  <Shot a={B(n)} b={B(m)} i={i} o={o} drift={.1}><Img src={staticFile(`p/${src}.jpg`)} style={{width:'100%', height:'100%', objectFit:'cover', objectPosition:pos, filter:'contrast(1.06) saturate(1.05)'}} /></Shot>;

const At:React.FC<{n:number; m:number; children:React.ReactNode; out?:number}> = ({n, m, children, out = 6}) => { const f = useF(); if (f < B(n) || f >= B(m)) return null; return <Fill style={{opacity:1 - tw(f, B(m) - out, out, 0, 1, lin)}}>{children}</Fill>; };
const Scrim = () => <Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,.42) 0%,rgba(5,7,4,0) 24%,rgba(5,7,4,0) 42%,rgba(5,7,4,.86) 100%)'}} />;
/** Date tag plus headline, bottom left, over footage. */
const Cap:React.FC<{n:number; m:number; tag:string; t:string; size?:number; sub?:string}> = ({n, m, tag, t, size = 128, sub}) => { const f = useF(), p = tw(f, B(n), 14);
  return <At n={n} m={m}><Scrim /><div style={abs({left:110, bottom:150})}>
    <div style={{display:'inline-block', background:C.lime, color:C.ink, fontWeight:800, fontSize:40, padding:'8px 26px 12px', borderRadius:14, clipPath:`inset(0 ${(1-p)*100}% 0 0 round 14px)`, marginBottom:14}}>{tag}</div>
    <Say t={t} a={B(n) + 3} size={size} align="left" weight={800} />
    {sub && <div style={{marginTop:6}}><Say t={sub} a={B(n) + 12} size={50} align="left" weight={600} step={1.5} color="#E7EED4" /></div>}</div></At>; };
/** Quiet, centred line for the slow parts. */
const Soft:React.FC<{n:number; m:number; t:string; size?:number; y?:number; hi?:string}> = ({n, m, t, size = 92, y = 0}) => <At n={n} m={m} out={14}><Mid style={{transform:`translateY(${y}px)`, textShadow:'0 4px 40px rgba(0,0,0,.7)'}}><Say t={t} a={B(n)} size={size} step={5} weight={600} /></Mid></At>;

const Count:React.FC<{a:number; to:number; pre?:string; suf?:string; size?:number; d?:number; color?:string}> = ({a, to, pre = '', suf = '', size = 330, d = 26, color = C.lime}) => { const f = useF();
  return <div style={{fontWeight:800, fontSize:size, letterSpacing:-size*.035, lineHeight:1.1, color, fontVariantNumeric:'tabular-nums', whiteSpace:'pre'}}>{pre}{Math.round(tw(f, a, d, 0, to)).toLocaleString('en-US')}{suf}</div>; };

/** Year ruler: months along the bottom, filling as the story moves. */
const MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
const YEAR:[number,number][] = [[16,.2],[36,.9],[38,1.3],[61,1.9],[63,2.3],[67,2.9],[69,3.4],[78,3.9],[80,4.3],[92,4.9],[94,5.7],[98,6],[100,6.4],[103,7],[105,7.4],[109,8],[111,8.6],[114,9],[116,9.2],[122,9.4],[129,9.9],[131,10.5],[174,10.58],[177,10.63],[187,10.7],[190,11.5],[196,11.6],[222,11.97]];
const inR = (f:number, r:number[][]) => r.some(([a, b]) => f >= B(a) && f < B(b));
const Ruler = () => { const f = useF(); if (f < B(16) || f >= B(226) || inR(f, [[129,130],[154,156.5],[174,188]])) return null; const L = inR(f, [[103,109],[188,196],[220,226]]), lit = L ? C.green : C.lime, dim = L ? 'rgba(15,15,13,.55)' : 'rgba(255,255,255,.7)'; const v = keys(f, YEAR.map(([n, x]) => [B(n), x])), W = 1700, u = W/12, op = tw(f, B(16), 16);
  return <div style={abs({left:110, bottom:54, width:W, height:60, opacity:op})}>
    <div style={abs({left:0, right:0, top:0, height:4, borderRadius:4, background:L ? 'rgba(15,15,13,.2)' : 'rgba(255,255,255,.28)'})} /><div style={abs({left:0, top:0, height:4, borderRadius:4, width:v*u, background:lit})} />
    <div style={abs({left:v*u - 11, top:-9, width:22, height:22, borderRadius:11, background:lit, boxShadow:`0 0 ${18 + 16*pulse(f, BF)}px ${C.lime}`})} />
    {MONTHS.map((m, i) => <div key={m} style={abs({left:i*u, width:u, top:16, textAlign:'center', fontWeight:700, fontSize:26, letterSpacing:1, color:Math.floor(v) === i ? lit : dim, textShadow:L ? undefined : '0 1px 8px rgba(0,0,0,.7)'})}>{m}</div>)}</div>; };
/** Cinema bars for the quiet first and last parts. */
const Bars = () => { const f = useF(), h = keys(f, [[B(9.5),84],[B(9.5)+12,0],[B(226),0],[B(228),84],[B(258),84],[B(261),0]]); return <><div style={abs({left:0, right:0, top:0, height:h, background:'#000'})} /><div style={abs({left:0, right:0, bottom:0, height:h, background:'#000'})} /></>; };

/** A T-token drops in, spins and settles. */
/** Spoken words, lit up as they are said. `w` is "word@second" within the line, "|" breaks the line. */
const Talk:React.FC<{at:number; end:number; w:string; size?:number; y?:number}> = ({at, end, w, size = 66, y = 170}) => { const f = useF(), s = f/30 - at; if (s < 0 || f/30 >= end) return null;
  return <div style={abs({left:0, right:0, bottom:y, display:'flex', flexDirection:'column', alignItems:'center', fontWeight:700, fontSize:size, letterSpacing:-size*.02, lineHeight:1.22, textShadow:'0 3px 26px rgba(0,0,0,.95), 0 0 6px rgba(0,0,0,.6)'})}>{w.split('|').map((l, j) => <div key={j} style={{display:'flex', gap:size*.26}}>{l.trim().split(' ').map((x, i) => { const [t, a] = x.split('@'), p = tw(s*30, +a*30 - 1, 7); return <span key={i} style={{opacity:p, transform:`translateY(${(1-p)*18}px)`, color:t.includes('*') ? C.lime : C.text}}>{t.replace(/\*/g, '')}</span>; })}</div>)}</div>; };
const Token:React.FC<{n:number; logo:string; size?:number; x?:number}> = ({n, logo, size = 470}) => { const f = useF(), a = B(n), p = pop(f, a, 12, 110);
  return <div style={{transform:`translateY(${(1-p)*-900}px) scale(${1 + .02*pulse(f, BF)})`, filter:'drop-shadow(0 50px 60px rgba(0,0,0,.55))'}}><Coin size={size} logo={logo} ry={(1-tw(f, a, 40))*-540 + Math.sin(f/22)*16} rx={8} /></div>; };
const Row:React.FC<{children:React.ReactNode; gap?:number}> = ({children, gap = 110}) => <Mid style={{flexDirection:'row', gap, paddingBottom:70}}>{children}</Mid>;

const Title = () => { const f = useF(), a = B(9.5); if (f < a || f >= B(16)) return null; const k = B(14.2), o = tw(f, k, B(16) - k, 0, 1, inn);
  const ids = ['t1','t2','t3','t4'], cut = [9.5,11,12.5,14,16];
  return <Fill style={{background:'#000'}}>{ids.map((id, i) => f >= B(cut[i]) && f < B(cut[i+1]) && <Fill key={id}><Clip id={id} a={B(cut[i])} style={{filter:'brightness(1.35) saturate(1.2)'}} /></Fill>)}
    {/* black sheet with the year cut out of it: white text on black, multiplied over the footage */}
    <Mid style={{background:'#000', mixBlendMode:'multiply'}}><div style={{fontWeight:800, fontSize:760, letterSpacing:-34, lineHeight:1, color:'#fff', transform:`translateY(-40px) scale(${(1.25 - .25*tw(f, a, 20))*(1 + .05*(f - a)/140)*Math.pow(26, o)})`}}>2026</div></Mid>
    <div style={abs({left:0, right:0, bottom:120, opacity:1 - tw(f, k - 4, 8, 0, 1, lin)})}><Say t="The year private markets *opened* *up*" a={B(10.1)} size={74} weight={600} /></div></Fill>; };

const Card:React.FC<{n:number; big:string; small:string; img?:string}> = ({n, big, small, img}) => { const f = useF(), p = pop(f, B(n), 14, 120);
  return <div style={{width:510, height:470, borderRadius:44, background:'#141A10', border:'2px solid rgba(207,249,145,.35)', boxShadow:'0 40px 80px rgba(0,0,0,.5)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:22, transform:`perspective(1600px) translateY(${(1-p)*520}px) rotateX(${(1-p)*40}deg)`, opacity:Math.min(1, p*2)}}>
    <div style={{height:180, display:'flex', alignItems:'center'}}>{img ? <div style={{background:'#fff', borderRadius:30, padding:'30px 34px', display:'flex'}}><Img src={staticFile(img)} style={{width:330}} /></div> : <div style={{fontWeight:800, fontSize:big.length > 4 ? 150 : 180, letterSpacing:-5, lineHeight:1, color:C.lime}}>{big}</div>}</div>
    <div style={{fontWeight:700, fontSize:44, color:C.text, textAlign:'center', lineHeight:1.2, whiteSpace:'pre-line'}}>{small}</div></div>; };

const Drop = () => { const f = useF(), a = B(103); if (f < a || f >= B(109)) return null;
  return <Shot a={a} b={B(109)} i="slam" o="none"><Ground bf={BF} mode="lime" />
    {Array.from({length:26}, (_, i) => { const s = 90 + rnd(i)*120, sp = 9 + rnd(i+40)*9, y = -260 + ((f - a)*sp + rnd(i+80)*1500)%1600, x = rnd(i+9)*1920 - 60; return Math.abs(x + s/2 - 960) > 560 || i%4 === 0 ? <Coin key={i} size={s} ry={f*(3 + rnd(i)*4) + i*40} rx={12} logo={['spacex','openai','kalshi'][i%3]} style={abs({left:x, top:y, opacity:Math.abs(x + s/2 - 960) > 560 ? 1 : .28}) as any} /> : null; })}
    <At n={103} m={105.6}><Mid style={{paddingBottom:90}}><div style={{fontWeight:800, fontSize:46, color:C.lime, background:C.ink, borderRadius:16, padding:'8px 30px 13px', marginBottom:6, transform:`scale(${pop(f, a + 4)})`}}>1,000 WINNERS</div><Slam t="Summer Drop" a={a + 2} size={270} g={INK} /></Mid></At>
    <At n={105.6} m={109} out={1}><Mid style={{paddingBottom:90}}><Count a={B(105.6)} to={1000} size={360} d={20} color={C.ink} /><Say t="wallets in one|summer giveaway" a={B(106)} size={80} color={C.ink} step={1.5} /></Mid></At></Shot>; };

const Record = () => <Shot a={B(114)} b={B(122)} i="slam" o="none"><Ground bf={BF} />
  <At n={114} m={118} out={2}><Mid style={{paddingBottom:90}}><Count a={B(114)} to={65} pre="$" suf="M+" size={400} d={18} /><Say t="traded in one *record* *week*" a={B(114.5)} size={84} step={1.6} /></Mid></At>
  <At n={118} m={122} out={1}><Mid style={{paddingBottom:90}}><Count a={B(118)} to={18000} suf="+" size={380} d={15} /><Say t="tOpenAI holders" a={B(118.3)} size={84} step={1} /></Mid></At></Shot>;

/** Kalshi's three launch prices as rising steps. */
const Tiers = () => { const f = useF(); return <Shot a={B(85)} b={B(92)} i="slam" o="none"><Ground bf={BF} /><div style={abs({left:110, top:255})}><Coin size={250} logo="kalshi" ry={Math.sin(f/14)*22} rx={8} /><div style={{height:30}} /><Say t="T-Kalshi" a={B(85)} size={150} align="left" weight={800} /><Say t="Three launch prices" a={B(85.5)} size={62} align="left" weight={600} step={1.5} /></div>
  {[12,13,14].map((v, i) => { const p = pop(f, B(85.4 + i*.8), 14, 150), h = 300 + i*150; return <div key={v} style={abs({left:900 + i*310, bottom:150, width:280, height:h*p, borderRadius:'34px 34px 0 0', background:i === 2 ? `linear-gradient(180deg,#F2FFDD,${C.lime} 30%,#8AD251)` : `linear-gradient(180deg,${C.mid},${C.green})`, display:'flex', justifyContent:'center', paddingTop:34, overflow:'hidden'})}><div style={{fontWeight:800, fontSize:92, lineHeight:1, color:i === 2 ? C.ink : C.text}}>${v}B</div></div>; })}</Shot>; };

/** The month, always on screen, rolling over like a calendar. */
const STAMPS:[number,string][] = [[16,'January'],[36,'February'],[61,'March'],[67,'April'],[80,'May'],[92,'June'],[98,'July'],[103,'August'],[109,'September'],[114,'October'],[130,'November'],[188,'December'],[196,'']];
const Month = () => { const f = useF(); if (f < B(16) || f >= B(196) || inR(f, [[78,80],[129,130],[154,156.5],[172,188]])) return null; let k = 0; STAMPS.forEach(([n], i) => { if (f >= B(n)) k = i; });
  const a = B(STAMPS[k][0]), p = tw(f, a, 13), q = tw(f, a + 14, 16, 0, 1, io), lime = inR(f, [[103,109],[188,196]]), ink = lime ? C.ink : C.text;
  const shade = !lime && !inR(f, [[28,36],[61,67],[85,103],[109,122]]);
  return <>{shade && <Fill style={{background:'radial-gradient(1100px 480px at 0 0, rgba(5,7,4,.95) 20%, rgba(5,7,4,0))'}} />}<div style={abs({left:110, top:70, transform:`scale(${1.75 - .75*q})`, transformOrigin:'0 0', display:'flex', alignItems:'center', gap:24, filter:lime ? undefined : 'drop-shadow(0 4px 22px rgba(0,0,0,.6))'})}>
    <div style={{width:14, height:92*p, borderRadius:7, background:lime ? C.ink : C.lime}} />
    <div style={{height:124, overflow:'hidden', fontWeight:800, fontSize:100, lineHeight:1.18, letterSpacing:-3, color:ink}}><div style={{transform:`translateY(${(1 - p)*110}%)`}}>{STAMPS[k][1]}</div></div></div></>; };
/** March: the headlines. */
const HEAD:[string,string][] = [['The Defiant','Tessera unlocks private equity for the on-chain world'],['Investing.com','Tessera to bring private equity to Solana blockchain'],['Cryptopolitan','Tessera unlocks trillion-dollar private markets for everyone']];
const Press = () => { const f = useF(); return <Shot a={B(61)} b={B(67)} i="slam" o="none"><Ground bf={BF} />{HEAD.map(([a, t], i) => { const p = pop(f, B(61.6 + i*.9), 15, 130); return <div key={a} style={abs({left:300 + i*70, top:285 + i*200, width:1330, height:178, borderRadius:26, background:'#FBFAF5', color:C.ink, padding:'22px 44px', boxShadow:'0 30px 70px rgba(0,0,0,.5)', opacity:Math.min(1, p*2), transform:`translateX(${(1 - p)*(i%2 ? -700 : 700)}px) rotate(${[-1.2,.8,-.6][i]}deg)`})}><div style={{fontWeight:800, fontSize:34, color:C.green}}>{a}</div><div style={{fontWeight:700, fontSize:47, letterSpacing:-1.2, lineHeight:1.25, whiteSpace:'nowrap'}}>{t}</div></div>; })}</Shot>; };
/** July: Jupiter's reward cards, dealt in a fan. */
const Cards = () => { const f = useF(), a = B(98); return <Shot a={a} b={B(103)} i="slam" o="none"><Ground bf={BF} />
  {[-2,-1,0,1,2].map((k, i) => { const p = pop(f, a + 2 + i*3, 14, 130), turn = tw(f, a + 26 + i*3, 14, 0, 1, io), back = turn < .5; return <div key={k} style={abs({left:1185, top:235, width:340, height:480, transformOrigin:'50% 135%', transform:`rotate(${k*13*p}deg) translateY(${(1 - p)*700}px)`})}><div style={{width:340, height:480, borderRadius:36, transform:`perspective(1400px) rotateY(${back ? turn*180 : turn*180 - 180}deg)`, background:back ? `linear-gradient(160deg,${C.mid},#1E3A12)` : `linear-gradient(160deg,#F2FFDD,${C.lime} 45%,#8AD251)`, border:'3px solid rgba(255,255,255,.28)', boxShadow:'0 40px 80px rgba(0,0,0,.55)', display:'flex', alignItems:'center', justifyContent:'center'}}>{back ? <Mark size={150} a={0} /> : <div style={{textAlign:'center', fontWeight:800, fontSize:118, letterSpacing:-4, color:C.ink}}>{['','','','','$500'][i] || <Mark size={130} a={0} color={C.ink} />}</div>}</div></div>; })}
  <div style={abs({left:110, top:330})}><Count a={a + 4} to={25000} pre="$" size={180} d={20} /><Say t="in reward cards|with *Jupiter*" a={a + 14} size={84} align="left" weight={600} step={2} /></div></Shot>; };
/** September: the builders' bounty. */
const Bounty = () => { const f = useF(), a = B(109), ln = ['> private equities are open source now','> 3 days','> build something'], full = ln.join('\n'), n = Math.max(0, Math.floor((f - a - 4)*1.7)), txt = full.slice(0, n);
  return <Shot a={a} b={B(114)} i="slam" o="none"><Ground bf={BF} /><div style={abs({left:110, top:290, width:1010, height:470, borderRadius:30, background:'#0E120B', border:'2px solid rgba(207,249,145,.3)', boxShadow:'0 50px 110px rgba(0,0,0,.6)', overflow:'hidden', transform:`perspective(1800px) rotateY(${10 - 4*tw(f, a, 60)}deg) scale(${.9 + .1*pop(f, a)})`})}>
    <div style={{height:64, background:'#1A2113', display:'flex', alignItems:'center', gap:14, padding:'0 26px'}}>{['#FF6058','#FFBD2E','#28C941'].map((c) => <div key={c} style={{width:20, height:20, borderRadius:10, background:c}} />)}</div>
    <div style={{fontFamily:'DejaVu Sans Mono, monospace', fontWeight:600, fontSize:40, lineHeight:1.9, color:C.lime, padding:'34px 40px', whiteSpace:'pre'}}>{txt}<span style={{opacity:Math.floor(f/8)%2 ? 1 : .2}}>▍</span></div></div>
    <div style={abs({left:1190, top:380})}><Count a={a + 6} to={6000} pre="$" size={185} d={18} /><Say t="builders’ *bounty*" a={a + 16} size={78} align="left" weight={600} /></div></Shot>; };

/** Three upright phone clips side by side, each sliding in from a different side. */
const Trio:React.FC<{n:number; m:number; ids:string[]}> = ({n, m, ids}) => { const f = useF(); return <Shot a={B(n)} b={B(m)} i="cut" o="none" drift={.05}><Fill style={{background:'#000', flexDirection:'row', gap:10}}>{ids.map((id, i) => <div key={id} style={{flex:1, height:1080, overflow:'hidden', transform:`translateY(${(1 - tw(f, B(n) + i*3 - 4, 14))*(i%2 ? 1080 : -1080)}px)`}}><Clip id={id} a={B(n)} /></div>)}</Fill></Shot>; };

const Word:React.FC<{n:number; m:number; t:string; size?:number}> = ({n, m, t, size = 330}) => <At n={n} m={m} out={1}><Fill style={{background:'rgba(5,7,4,.28)'}} /><Mid style={{paddingBottom:60, filter:'drop-shadow(0 10px 40px rgba(0,0,0,.6))'}}><Slam t={t} a={B(n)} size={size} /></Mid></At>;

const Quests = () => { const f = useF(), z = tw(f, B(188), 24); return <Shot a={B(188)} b={B(196)} i="panL" o="none"><Ground bf={BF} mode="lime" />
  <div style={abs({left:130, top:290})}><Say t="Quests|went live" a={B(188) + 4} size={170} align="left" weight={800} color={C.ink} /><Say t="Up to $102 back in USDC" a={B(190)} size={58} align="left" weight={600} color={C.ink} /></div>
  <div style={abs({right:140, top:120, width:760, height:760, borderRadius:64, overflow:'hidden', boxShadow:'0 60px 110px rgba(15,30,5,.45)', transform:`perspective(1800px) rotateY(${-22 + 14*z + Math.sin(f/30)*3}deg) rotateX(6deg) scale(${.8 + .2*z})`})}>
    {f < B(191) ? <Clip id="key" a={B(188)} /> : <Clip id="quest" a={B(191)} />}</div></Shot>; };

const App = () => { const f = useF(), a = B(176), z = keys(f, [[a,1],[B(178.5),1],[B(180),1.75],[B(182),1.75],[B(182)+1,1.4],[B(184),1]]), first = f < B(182);
  return <Shot a={a} b={B(188)} i="slam" o="panL" drift={0}><Fill style={{transformOrigin:first ? '72% 52%' : '76% 60%', transform:`scale(${z})`}}>{first ? <Clip id="app1" a={a} /> : <Clip id="app2" a={B(182)} />}</Fill></Shot>; };

const flash:[string,number][] = [['rocket2',210],['hk2',211],['train',212],['case',213],['door2',214],['l8',215],['b2',216],['b7',217],['v',218]];
const Close = () => { const f = useF(); return <>
  <Foot id="peo1" n={228} m={234} drift={.08}><Scrim /><Fill style={{background:'#000', opacity:1 - tw(f, B(228), 16, 0, 1, lin)}} /></Foot><Foot id="peo2" n={234} m={239.5} drift={.08}><Scrim /></Foot>
  <Talk at={126.2} end={129.45} size={84} w="The@.04 mission@.28 of@.6 Tessera@.88|is@1.3 to@1.64 *provide*@1.88 *access*@2.24" />
  <Talk at={129.45} end={B(239.5)/30} size={84} w="What@.02 we’re@.18 doing@.48 at@.64 Tessera@.8|is@1.22 trying@1.86 to@2.36 *close*@2.72 *that*@3.4 *gap*@3.8" />
  <Foot id="hug" n={239.5} m={245} dim={.3} drift={.05} /><Still src="miami" n={245} m={250} pos="50% 42%" />
  <At n={245} m={250}><Fill style={{background:'rgba(5,7,4,.4)'}} /></At>
  <Soft n={240} m={245} t="To everyone who traded, built,|baked and showed up" size={96} /><Soft n={245.3} m={250} t="*Thank* *you*" size={190} /></>; };

const Redacted = () => { const f = useF(); return <Shot a={B(250)} b={B(258)} i="cut" o="none"><Fill style={{background:'#050604'}} /><Mid>
  <Say t="The next company is still" a={B(250)} size={78} step={3} weight={600} /><div style={{height:190, display:'flex', alignItems:'center', gap:22, marginTop:12}}><div style={{fontWeight:800, fontSize:180, color:C.text, opacity:tw(f, B(251.5), 8)}}>T-</div>
  {[0,1,2].map((i) => <div key={i} style={{height:140, width:[330,210,280][i]*tw(f, B(252) + i*5, 10, 0, 1, io), background:C.lime, borderRadius:8}} />)}</div>
  <div style={{height:170, marginTop:34}}><Stamp t="CLASSIFIED" a={B(254)} size={84} color={C.redD} rot={-5} /></div></Mid></Shot>; };

const Finish = () => { const f = useF(), a = B(258); if (f < a) return null; return <Fill><Ground bf={BF*4} power={.8*tw(f, a, 40)} /><Mid style={{flexDirection:'column', gap:30, paddingBottom:40}}><Logo a={a + 4} size={200} /><Say t="See you in *2027*" a={B(261)} size={104} step={5} weight={700} />
  <div style={{fontWeight:700, fontSize:46, color:C.ink, background:C.lime, borderRadius:60, padding:'14px 46px 19px', transform:`scale(${pop(f, B(263), 15)})`}}>tessera.pe</div></Mid>
  <div style={abs({bottom:62, left:0, right:0, textAlign:'center', fontSize:30, fontWeight:500, color:C.mutedD, opacity:tw(f, B(262), 20)})}>Not financial advice. You could lose money. Restricted in the U.S., the U.K. and other regions.</div>
  <Fill style={{background:'#000', opacity:tw(f, FRAMES - 24, 22, 0, 1, lin)}} /></Fill>; };

export const Recap = () => { const f = useF(); return <Fill style={{background:'#000', fontFamily:'Outfit', color:C.text, overflow:'hidden'}}>
  <Shake at={[36,46,55,61,67,85,92,98,103,109,114,122,130,150,176,196,210].map(B)} amp={11}>
{/* The CEO, on screen once */}
  <Foot id="ceo1" n={T(1.2)} m={9.5} drift={.09}><Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,.1) 45%,rgba(5,7,4,.88))'}} /><Fill style={{background:'#000', opacity:1 - tw(f, 36, 34, 0, 1, lin)}} /></Foot>
  <At n={T(1.9)} m={9.5}><div style={abs({left:110, top:150})}><div style={{display:'inline-block', background:C.lime, color:C.ink, borderRadius:16, padding:'10px 30px 15px', clipPath:`inset(0 ${(1 - tw(f, 58, 16))*100}% 0 0 round 16px)`}}><div style={{fontWeight:800, fontSize:50, lineHeight:1.15}}>Chan Ahn</div><div style={{fontWeight:600, fontSize:34, lineHeight:1.2}}>Founder and CEO</div></div></div></At>
  <Talk at={1.2} end={B(9.5)/30} size={78} w="How@.05 many@.21 of@.43 us@.63 actually@.93 traded,@1.45|even@2.03 held,@2.19 the@3.1 likes@3.33 of@3.42 *SpaceX?*@3.63" />
  <Title />
  {/* January */}
  <Foot id="street" n={16} m={24} dim={.15} drift={.09} />
  <Talk at={8.6} end={B(24)/30} size={88} w="More@.06 and@.38 more@.52 good@.88 companies@1.54|are@2.52 *staying*@2.82 *private*@3.18" />
  <Foot id="door2" n={24} m={28} drift={.12}><Scrim /></Foot><Shot a={B(28)} b={B(36)} i="slam" o="none"><Ground bf={BF} /><Row gap={46}><div style={{display:'flex', gap:46, marginTop:40, marginBottom:130}}><Card n={28.3} big="$1M+" small={'net worth\nto qualify'} /><Card n={29.8} big="$100K" small={'minimum\nto get in'} /><Card n={31.3} big="Years" small={'locked up\nonce you are in'} /></div></Row></Shot>
  <Talk at={12.7} end={B(36)/30} size={70} y={130} w="But@0 that@.16 *excludes*@.5 and@1.4 *prevents*@1.8 people@2.6 like@3.05 us@3.3|from@4.3 participating@4.75 in@5.7 those@5.9 companies@6.15" />
  {/* February: SpaceX, Hong Kong */}
  <Foot id="rocket1" n={36} m={46} drift={.1} />
  <Foot id="smoke" n={46} m={54} i="slam" dim={.5}><Row><Token n={46} logo="spacex" /><div><Say t="T-SpaceX" a={B(46.4)} size={180} align="left" weight={800} /><Say t="*$200K* *vault.*|Filled the same day." a={B(48)} size={84} align="left" weight={600} /></div></Row></Foot>
  <Talk at={19.65} end={B(46)/30} size={84} w="We@.35 launched@.6 the@1.3 *tokenized*@2.05 *exposure*@2.8|of@3.3 *SpaceX*@4.05" />
  <Talk at={B(46)/30} end={B(54)/30} size={66} y={120} w="in@.1 *February*@.2 this@.95 year,@1.45 on@1.95 a@2.4 blockchain@2.5 called@2.9 *Solana*@3.4" />
  {(['hk4','hk2','hk3','hk8','hk5','hk7','hk6'] as const).map((id, i) => <Foot key={id} id={id} n={54 + i} m={55 + i} drift={.14} />)}
  <Cap n={54} m={61} tag="CONSENSUS WEEK" t="Hong Kong" size={200} sub="Consensus, Accelerate, and launch night" />
  <Press />
  {/* April */}
  <Foot id="apr" n={67} m={78} i="slam" dim={.62} drift={.12}><Mid style={{paddingBottom:120}}><Count a={B(68)} to={110} pre="$" suf="M+" size={400} d={62} /><Say t="traded in *under* *70* *days*" a={B(74)} size={88} weight={600} /></Mid></Foot>
  <Talk at={43.3} end={B(78)/30} size={62} y={150} w="We@.05 have@.2 already@.4 traded@.65 over@1.4 *110*@2.4 *million*@3.45 US@3.9 dollar@4.2 equivalent@4.5" />
  {/* May: Miami, Kalshi */}
  <Foot id="board" n={78} m={80} drift={.2} /><Still src="stage" n={80} m={82.5} pos="50% 30%" /><Still src="miami" n={82.5} m={85} pos="50% 42%" /><Cap n={80} m={85} tag="ACCELERATE" t="Miami" size={220} />
  <Tiers />
  {/* June: OpenAI */}
  <Shot a={B(92)} b={B(98)} i="slam" o="none"><Ground bf={BF} /><Row><Token n={92} logo="openai" /><div><Say t="T-OpenAI" a={B(92.4)} size={190} align="left" weight={800} /><Say t="Live on Solana|*June* *25*" a={B(93.6)} size={88} align="left" weight={600} /></div></Row></Shot>
  <Cards />
  <Drop />
  <Bounty />
  <Record />
  <Foot id="case" n={122} m={129} i="slam" drift={.1} /><Cap n={122} m={129} tag="WITH STONK" t="$15,000 Creator Challenge" size={122} />
  {/* 7. The drop: London */}
  {([['l1',130,133],['l2',133,135],['l5',135,137],['l3',137,139],['l17',139,140.5],['l8',140.5,142],['l4',142,144]] as const).map(([id, n, m]) => <Foot key={id} id={id} n={n} m={m} drift={.12} i={n === 130 ? 'slam' : 'cut'} />)}
  <Word n={130} m={135} t="LONDON" size={420} /><Cap n={135} m={144} tag="16–17 NOVEMBER" t="Solana Breakpoint" size={170} />
  <Trio n={144} m={148} ids={['v1','v2','v3']} />
  {([['l15',148,149],['l16',149,150],['l12',150,151],['l6',151,152],['l13',152,153],['l14',153,154]] as const).map(([id, n, m]) => <Foot key={id} id={id} n={n} m={m} drift={.16} />)}
  <Foot id="b0" n={154} m={156.5} drift={.12} /><Foot id="b1" n={156.5} m={158.5} drift={.12} /><Foot id="b2" n={158.5} m={160.5} drift={.12} /><Foot id="b9" n={160.5} m={163} drift={.12} />
  {([['b5',163,164.7],['b3',164.7,166.4],['b4',166.4,168],['b6',168,169.2]] as const).map(([id, n, m]) => <Foot key={id} id={id} n={n} m={m} drift={.12} />)}
  <Cap n={157} m={163} tag="BAKEPOINT" t="We let them cook" size={160} />
  <Trio n={169.2} m={172} ids={['w1','w2','w3']} /><Foot id="b7" n={172} m={174} /><Still src="winner" n={174} m={176} i="slam" pos="50% 20%" />
  {/* 8. App and quests */}
  <App /><At n={176} m={179}><div style={abs({left:350, top:52})}><div style={{display:'inline-block', background:C.lime, color:C.ink, fontWeight:800, fontSize:42, padding:'8px 26px 12px', borderRadius:18}}>NOV 18: The new web app</div></div></At><Quests />
  {/* 9. The year, counted */}
  <Foot id="rocket1" n={196} m={199} i="slam" /><Word n={196} m={199} t="3 tokens" />
  <Foot id="hk9" n={199} m={200} /><Still src="miami" n={200} m={201} pos="50% 42%" /><Foot id="l6" n={201} m={202} /><Word n={199} m={202} t="3 cities" />
  <Foot id="band" n={202} m={206} /><Word n={202} m={206} t="1 community" size={270} />
  <Foot id="hk1" n={206} m={210} drift={.14} />
  {flash.slice(0, -1).map(([id, n], i) => <Foot key={id + n} id={id} n={n} m={flash[i+1][1]} drift={.2} />)}
  <Trio n={218} m={220} ids={['v2','w3','v1']} />
  <Shot a={B(220)} b={B(226.4)} i="slam" o="none"><Ground bf={BF} mode="lime" /><Mid style={{paddingBottom:60}}><Mark size={230} a={B(220)} color={C.ink} /><Slam t="What a year." a={B(221)} size={270} g={INK} /></Mid></Shot>
  </Shake>
  <Close /><Redacted /><Finish /><Ruler /><Month /><Bars />
  {/* white hits on the big musical moments */}
  {[9.5,55,80,130,154,196,220].map((n) => f >= B(n) && f < B(n) + 9 ? <Fill key={n} style={{background:'#F4FFE6', opacity:.8*(1 - (f - B(n))/9)}} /> : null)}
</Fill>; };
