import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {C, Fill, Mid, useF, tw, keys, pop, abs, rnd, pulse, io, inn, lin, Ground, Shot, Say, Slam, Mark, Logo, Coin, Stamp, Shake, LIGHT, INK} from './kit';

// Song grid: 109 BPM, the drop is beat 130 = exactly 72 s
export const BF = .5505*30;
export const B = (n:number) => Math.round((.435 + n*.5505)*30);
export const FRAMES = 4500;
// Two helpers that turn seconds, or beats of the second song (121.7 BPM, ends on the drop), into beats of the main grid
const T = (s:number) => (s - .435)/.5505, M = (k:number) => T(72 - (98 - k)*60/121.7);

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
const YEAR:[number,number][] = [[M(6),1.1],[M(15),1.4],[M(38),1.75],[M(41),4.1],[M(61),4.4],[M(63),5.8],[M(69),5.9],[M(71),7.1],[M(78),7.4],[M(80),9.05],[M(85),9.1],[M(87),9.4],[M(91),9.9],[131,10.5],[174,10.58],[177,10.63],[187,10.7],[190,11.5],[196,11.6],[222,11.97]];
const inR = (f:number, r:number[][]) => r.some(([a, b]) => f >= B(a) && f < B(b));
const Ruler = () => { const f = useF(); if (f < B(M(6)) || f >= B(226) || inR(f, [[M(15),M(34)],[M(45),M(58)],[M(91),130],[154,156.5],[174,188]])) return null; const L = inR(f, [[M(62),M(75.8)],[188,196],[220,226]]), lit = L ? C.green : C.lime, dim = L ? 'rgba(15,15,13,.55)' : 'rgba(255,255,255,.7)'; const v = keys(f, YEAR.map(([n, x]) => [B(n), x])), W = 1700, u = W/12, op = tw(f, B(M(6)), 16);
  return <div style={abs({left:110, bottom:54, width:W, height:60, opacity:op})}>
    <div style={abs({left:0, right:0, top:0, height:4, borderRadius:4, background:L ? 'rgba(15,15,13,.2)' : 'rgba(255,255,255,.28)'})} /><div style={abs({left:0, top:0, height:4, borderRadius:4, width:v*u, background:lit})} />
    <div style={abs({left:v*u - 11, top:-9, width:22, height:22, borderRadius:11, background:lit, boxShadow:`0 0 ${18 + 16*pulse(f, BF)}px ${C.lime}`})} />
    {MONTHS.map((m, i) => <div key={m} style={abs({left:i*u, width:u, top:16, textAlign:'center', fontWeight:700, fontSize:26, letterSpacing:1, color:Math.floor(v) === i ? lit : dim, textShadow:L ? undefined : '0 1px 8px rgba(0,0,0,.7)'})}>{m}</div>)}</div>; };
/** Cinema bars for the quiet first and last parts. */
const Bars = () => { const f = useF(), h = keys(f, [[B(M(0)),84],[B(M(0))+12,0],[B(226),0],[B(228),84],[B(258),84],[B(261),0]]); return <><div style={abs({left:0, right:0, top:0, height:h, background:'#000'})} /><div style={abs({left:0, right:0, bottom:0, height:h, background:'#000'})} /></>; };

/** A T-token drops in, spins and settles. */
/** Spoken words, lit up as they are said. `w` is "word@second" within the line, "|" breaks the line. */
const Talk:React.FC<{at:number; end:number; w:string; size?:number; y?:number}> = ({at, end, w, size = 66, y = 170}) => { const f = useF(), s = f/30 - at; if (s < 0 || f/30 >= end) return null;
  return <div style={abs({left:0, right:0, bottom:y, display:'flex', flexDirection:'column', alignItems:'center', fontWeight:700, fontSize:size, letterSpacing:-size*.02, lineHeight:1.22, textShadow:'0 3px 26px rgba(0,0,0,.95), 0 0 6px rgba(0,0,0,.6)'})}>{w.split('|').map((l, j) => <div key={j} style={{display:'flex', gap:size*.26}}>{l.trim().split(' ').map((x, i) => { const [t, a] = x.split('@'), p = tw(s*30, +a*30 - 1, 7); return <span key={i} style={{opacity:p, transform:`translateY(${(1-p)*18}px)`, color:t.includes('*') ? C.lime : C.text}}>{t.replace(/\*/g, '')}</span>; })}</div>)}</div>; };
const Token:React.FC<{n:number; logo:string; size?:number; x?:number}> = ({n, logo, size = 470}) => { const f = useF(), a = B(n), p = pop(f, a, 12, 110);
  return <div style={{transform:`translateY(${(1-p)*-900}px) scale(${1 + .02*pulse(f, BF)})`, filter:'drop-shadow(0 50px 60px rgba(0,0,0,.55))'}}><Coin size={size} logo={logo} ry={(1-tw(f, a, 40))*-540 + Math.sin(f/22)*16} rx={8} /></div>; };
const Row:React.FC<{children:React.ReactNode; gap?:number}> = ({children, gap = 110}) => <Mid style={{flexDirection:'row', gap, paddingBottom:70}}>{children}</Mid>;

const Title = () => { const f = useF(), a = B(M(0)); if (f < a || f >= B(M(6))) return null; const k = B(M(4.3)), o = tw(f, k, B(M(6)) - k, 0, 1, inn);
  const ids = ['t1','t2','t3','t4'], cut = [0,1.5,3,4.5,6].map(M);
  return <Fill style={{background:'#000'}}>{ids.map((id, i) => f >= B(cut[i]) && f < B(cut[i+1]) && <Fill key={id}><Clip id={id} a={B(cut[i])} style={{filter:'brightness(1.35) saturate(1.2)'}} /></Fill>)}
    {/* black sheet with the year cut out of it: white text on black, multiplied over the footage */}
    <Mid style={{background:'#000', mixBlendMode:'multiply'}}><div style={{fontWeight:800, fontSize:760, letterSpacing:-34, lineHeight:1, color:'#fff', transform:`translateY(-40px) scale(${(1.25 - .25*tw(f, a, 20))*(1 + .05*(f - a)/140)*Math.pow(26, o)})`}}>2026</div></Mid>
    <div style={abs({left:0, right:0, bottom:120, opacity:1 - tw(f, k - 4, 8, 0, 1, lin)})}><Say t="The year private markets *opened* *up*" a={B(M(1))} size={74} weight={600} /></div></Fill>; };

const Card:React.FC<{n:number; big:string; small:string; img?:string}> = ({n, big, small, img}) => { const f = useF(), p = pop(f, B(n), 14, 120);
  return <div style={{width:510, height:470, borderRadius:44, background:'#141A10', border:'2px solid rgba(207,249,145,.35)', boxShadow:'0 40px 80px rgba(0,0,0,.5)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:22, transform:`perspective(1600px) translateY(${(1-p)*520}px) rotateX(${(1-p)*40}deg)`, opacity:Math.min(1, p*2)}}>
    <div style={{height:180, display:'flex', alignItems:'center'}}>{img ? <div style={{background:'#fff', borderRadius:30, padding:'30px 34px', display:'flex'}}><Img src={staticFile(img)} style={{width:330}} /></div> : <div style={{fontWeight:800, fontSize:190, lineHeight:1, color:C.lime}}>{big}</div>}</div>
    <div style={{fontWeight:700, fontSize:44, color:C.text, textAlign:'center', lineHeight:1.2, whiteSpace:'pre-line'}}>{small}</div></div>; };

const Drop = () => { const f = useF(), a = B(M(70)); if (f < a || f >= B(M(75.8))) return null;
  return <Shot a={a} b={B(M(75.8))} i="slam" o="none"><Ground bf={BF} mode="lime" />
    {Array.from({length:26}, (_, i) => { const s = 90 + rnd(i)*120, sp = 9 + rnd(i+40)*9, y = -260 + ((f - a)*sp + rnd(i+80)*1500)%1600, x = rnd(i+9)*1920 - 60; return Math.abs(x + s/2 - 960) > 560 || i%4 === 0 ? <Coin key={i} size={s} ry={f*(3 + rnd(i)*4) + i*40} rx={12} logo={['spacex','openai','kalshi'][i%3]} style={abs({left:x, top:y, opacity:Math.abs(x + s/2 - 960) > 560 ? 1 : .28}) as any} /> : null; })}
    <At n={M(70)} m={M(73)}><Mid style={{paddingBottom:90}}><div style={{fontWeight:800, fontSize:46, color:C.lime, background:C.ink, borderRadius:16, padding:'8px 30px 13px', marginBottom:6, transform:`scale(${pop(f, a + 4)})`}}>AUGUST</div><Slam t="Summer Drop" a={a + 2} size={270} g={INK} /></Mid></At>
    <At n={M(73)} m={M(75.8)} out={1}><Mid style={{paddingBottom:90}}><Count a={B(M(73))} to={1000} size={360} d={20} color={C.ink} /><Say t="wallets in one|summer giveaway" a={B(M(73.4))} size={80} color={C.ink} step={1.5} /></Mid></At></Shot>; };

const Record = () => <Shot a={B(M(79))} b={B(M(86))} i="slam" o="none"><Ground bf={BF} />
  <At n={M(79)} m={M(82.7)} out={2}><Mid style={{paddingBottom:90}}><Count a={B(M(79))} to={65} pre="$" suf="M+" size={400} d={18} /><Say t="traded in one *record* *week*" a={B(M(79.4))} size={84} step={1.6} /></Mid></At>
  <At n={M(82.7)} m={M(86)} out={1}><Mid style={{paddingBottom:90}}><Count a={B(M(82.7))} to={18000} suf="+" size={380} d={15} /><Say t="tOpenAI holders" a={B(M(82.9))} size={84} step={1} /></Mid></At></Shot>;

/** Kalshi's three launch prices as rising steps. */
const Tiers = () => { const f = useF(); return <Shot a={B(M(58))} b={B(M(62))} i="slam" o="none"><Ground bf={BF} /><div style={abs({left:110, top:210})}><Coin size={300} logo="kalshi" ry={Math.sin(f/14)*22} rx={8} /><div style={{height:30}} /><Say t="T-Kalshi" a={B(M(58))} size={150} align="left" weight={800} /><Say t="Three launch prices" a={B(M(58.4))} size={62} align="left" weight={600} step={1.5} /></div>
  {[12,13,14].map((v, i) => { const p = pop(f, B(M(58.2 + i*.6)), 14, 150), h = 300 + i*150; return <div key={v} style={abs({left:900 + i*310, bottom:150, width:280, height:h*p, borderRadius:'34px 34px 0 0', background:i === 2 ? `linear-gradient(180deg,#F2FFDD,${C.lime} 30%,#8AD251)` : `linear-gradient(180deg,${C.mid},${C.green})`, display:'flex', justifyContent:'center', paddingTop:34, overflow:'hidden'})}><div style={{fontWeight:800, fontSize:92, lineHeight:1, color:i === 2 ? C.ink : C.text}}>${v}B</div></div>; })}</Shot>; };

/** OpenAI's launch told as a chat. */
const Chat = () => { const f = useF(), a = B(M(62)), q = 'What just launched on Solana?', typed = q.slice(0, Math.max(0, Math.floor((f - a - 5)/1.05))), sent = B(M(65.5)), up = tw(f, sent, 12), z = keys(f, [[a,1.06],[B(M(66)),1.12],[B(M(70)),1.2]]);
  return <Shot a={a} b={B(M(70))} i="slam" o="none" drift={0}><Ground bf={BF} mode="cream" /><Fill style={{transform:`scale(${z})`, transformOrigin:'50% 46%'}}>
    <div style={abs({left:400, top:150, width:1120, height:680, borderRadius:48, background:'#fff', boxShadow:'0 50px 120px rgba(30,45,15,.22), 0 0 0 2px rgba(20,30,10,.06)'})}>
      {up > 0 && <div style={abs({right:50, top:54, background:C.sage, color:C.ink, borderRadius:38, padding:'20px 38px 25px', fontWeight:600, fontSize:46, opacity:up, transform:`translateY(${(1-up)*330}px)`})}>{q}</div>}
      {f > sent + 8 && <div style={abs({left:50, top:206, display:'flex', gap:40, alignItems:'center', opacity:tw(f, sent + 8, 6), transform:`translateY(${(1 - tw(f, sent + 8, 12))*50}px)`})}><Coin size={230} logo="openai" ry={(1 - tw(f, sent + 8, 36))*-400 + Math.sin(f/20)*14} rx={8} /><div><Say t="T-OpenAI" a={sent + 12} size={124} align="left" weight={800} color={C.ink} /><Say t="Live since June 25" a={sent + 18} size={56} align="left" weight={600} color={C.green} step={1.5} /></div></div>}
      <div style={abs({left:40, right:40, bottom:40, height:110, borderRadius:55, background:'#F1F2EC', display:'flex', alignItems:'center', padding:'0 24px 6px 46px', fontWeight:500, fontSize:44, color:f < sent ? C.ink : '#8A8F80', justifyContent:'space-between'})}><span>{f < sent ? typed + (Math.floor(f/8)%2 ? '|' : '') : 'Ask anything'}</span><div style={{width:72, height:72, borderRadius:36, background:C.ink, color:C.lime, display:'flex', alignItems:'center', justifyContent:'center', transform:`translateY(3px) scale(${1 - .18*Math.max(0, 1 - Math.abs(f - sent)/4)})`}}><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={C.lime} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V4M5 11l7-7 7 7" /></svg></div></div>
    </div></Fill></Shot>; };

/** Three upright phone clips side by side, each sliding in from a different side. */
const Trio:React.FC<{n:number; m:number; ids:string[]}> = ({n, m, ids}) => { const f = useF(); return <Shot a={B(n)} b={B(m)} i="cut" o="none" drift={.05}><Fill style={{background:'#000', flexDirection:'row', gap:10}}>{ids.map((id, i) => <div key={id} style={{flex:1, height:1080, overflow:'hidden', transform:`translateY(${(1 - tw(f, B(n) + i*3 - 4, 14))*(i%2 ? 1080 : -1080)}px)`}}><Clip id={id} a={B(n)} /></div>)}</Fill></Shot>; };

const Word:React.FC<{n:number; m:number; t:string; size?:number}> = ({n, m, t, size = 330}) => <At n={n} m={m} out={1}><Fill style={{background:'rgba(5,7,4,.28)'}} /><Mid style={{paddingBottom:60, filter:'drop-shadow(0 10px 40px rgba(0,0,0,.6))'}}><Slam t={t} a={B(n)} size={size} /></Mid></At>;

const Quests = () => { const f = useF(), z = tw(f, B(188), 24); return <Shot a={B(188)} b={B(196)} i="panL" o="none"><Ground bf={BF} mode="lime" />
  <div style={abs({left:130, top:290})}><div style={{display:'inline-block', fontWeight:800, fontSize:40, color:C.lime, background:C.ink, borderRadius:14, padding:'8px 26px 12px'}}>DECEMBER</div><Say t="Quests|went live" a={B(188) + 4} size={170} align="left" weight={800} color={C.ink} /><Say t="Up to $102 back in USDC" a={B(190)} size={58} align="left" weight={600} color={C.ink} /></div>
  <div style={abs({right:140, top:120, width:760, height:760, borderRadius:64, overflow:'hidden', boxShadow:'0 60px 110px rgba(15,30,5,.45)', transform:`perspective(1800px) rotateY(${-22 + 14*z + Math.sin(f/30)*3}deg) rotateX(6deg) scale(${.8 + .2*z})`})}>
    {f < B(191) ? <Clip id="key" a={B(188)} /> : <Clip id="quest" a={B(191)} />}</div></Shot>; };

const App = () => { const f = useF(), a = B(176), z = keys(f, [[a,1],[B(178.5),1],[B(180),1.75],[B(182),1.75],[B(182)+1,1.4],[B(184),1]]), first = f < B(182);
  return <Shot a={a} b={B(188)} i="slam" o="panL" drift={0}><Fill style={{transformOrigin:first ? '72% 52%' : '76% 60%', transform:`scale(${z})`}}>{first ? <Clip id="app1" a={a} /> : <Clip id="app2" a={B(182)} />}</Fill></Shot>; };

const flash:[string,number][] = [['rocket2',210],['hk2',211],['kphone',212],['case',213],['l1',214],['l8',215],['b2',216],['b7',217],['v',218]];
const Close = () => { const f = useF(); return <>
  <Foot id="chan3" n={228} m={235.5} drift={.06}><Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,0) 45%,rgba(5,7,4,.85))'}} /><Fill style={{background:'#000', opacity:1 - tw(f, B(228), 16, 0, 1, lin)}} /></Foot>
  <Talk at={126.25} end={131.3} size={76} w="What@0 we’re@.16 doing@.46 at@.62 Tessera@.78|is@1.2 trying@1.84 to@2.34 *close*@2.7 *that*@3.38 *gap*@3.78" />
  <Foot id="hug" n={235.5} m={244} dim={.3} drift={.05} /><Still src="miami" n={244} m={250} pos="50% 42%" />
  <At n={245} m={250}><Fill style={{background:'rgba(5,7,4,.4)'}} /></At>
  <Soft n={238.5} m={245} t="To everyone who traded, built,|baked and showed up" size={96} /><Soft n={245.3} m={250} t="*Thank* *you*" size={190} /></>; };

const Redacted = () => { const f = useF(); return <Shot a={B(250)} b={B(258)} i="cut" o="none"><Fill style={{background:'#050604'}} /><Mid>
  <Say t="The next company is still" a={B(250)} size={78} step={3} weight={600} /><div style={{height:190, display:'flex', alignItems:'center', gap:22, marginTop:12}}><div style={{fontWeight:800, fontSize:180, color:C.text, opacity:tw(f, B(251.5), 8)}}>T-</div>
  {[0,1,2].map((i) => <div key={i} style={{height:140, width:[330,210,280][i]*tw(f, B(252) + i*5, 10, 0, 1, io), background:C.lime, borderRadius:8}} />)}</div>
  <div style={{height:170, marginTop:34}}><Stamp t="CLASSIFIED" a={B(254)} size={84} color={C.redD} rot={-5} /></div></Mid></Shot>; };

const Finish = () => { const f = useF(), a = B(258); if (f < a) return null; return <Fill><Ground bf={BF*4} power={.8*tw(f, a, 40)} /><Mid style={{flexDirection:'column', gap:30, paddingBottom:40}}><Logo a={a + 4} size={200} /><Say t="See you in *2027*" a={B(261)} size={104} step={5} weight={700} />
  <div style={{fontWeight:700, fontSize:46, color:C.ink, background:C.lime, borderRadius:60, padding:'14px 46px 19px', transform:`scale(${pop(f, B(263), 15)})`}}>tessera.pe</div></Mid>
  <div style={abs({bottom:62, left:0, right:0, textAlign:'center', fontSize:30, fontWeight:500, color:C.mutedD, opacity:tw(f, B(262), 20)})}>Not financial advice. You could lose money. Restricted in the U.S., the U.K. and other regions.</div>
  <Fill style={{background:'#000', opacity:tw(f, FRAMES - 24, 22, 0, 1, lin)}} /></Fill>; };

export const Recap = () => { const f = useF(); return <Fill style={{background:'#000', fontFamily:'Outfit', color:C.text, overflow:'hidden'}}>
  <Shake at={[M(6),M(10),M(58),M(62),M(70),M(79),M(86),130,150,176,196,210].map(B)} amp={11}>
{/* 1. Opening: real voices over a tense pulse */}
  <Foot id="ceo1" n={T(1.2)} m={T(5.7)} drift={.09}><Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,.1) 45%,rgba(5,7,4,.88))'}} /><Fill style={{background:'#000', opacity:1 - tw(f, 36, 34, 0, 1, lin)}} /></Foot>
  <Talk at={1.2} end={5.7} size={78} w="How@.05 many@.21 of@.43 us@.63 actually@.93 traded,@1.45|even@2.03 held,@2.19 the@3.1 likes@3.33 of@3.42 *SpaceX?*@3.63" />
  <Foot id="door2" n={T(7.75)} m={T(9.95)} drift={.1}><Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,0) 50%,rgba(5,7,4,.8))'}} /></Foot>
  <Foot id="seat" n={T(5.7)} m={T(7.75)} drift={.1}><Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,.12) 40%,rgba(5,7,4,.82))'}} /></Foot>
  <Talk at={5.7} end={7.75} size={84} w="You’re@.05 not@.29 an@.45 *accredited*@.61 *investor*@.97" /><Talk at={7.75} end={9.95} size={84} w="You@.14 don’t@.4 have@.92 a@1.1 *seat*@1.22 *at*@1.36 *the*@1.5 *table*@1.6" />
  <Foot id="ceo2" n={T(9.95)} m={T(15.5)} drift={.08}><Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,0) 50%,rgba(5,7,4,.88))'}} /></Foot>
  <Foot id="ceo3" n={T(15.5)} m={T(17.6)} drift={.06}><Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,0) 50%,rgba(5,7,4,.88))'}} /></Foot>
  <At n={T(10.5)} m={T(15.5)}><div style={abs({left:110, top:150})}><div style={{display:'inline-block', background:C.lime, color:C.ink, borderRadius:16, padding:'10px 30px 15px', clipPath:`inset(0 ${(1 - tw(f, 316, 16))*100}% 0 0 round 16px)`}}><div style={{fontWeight:800, fontSize:50, lineHeight:1.15}}>Chan Ahn</div><div style={{fontWeight:600, fontSize:34, lineHeight:1.2}}>Founder and CEO</div></div></div></At>
  <Talk at={9.95} end={13.6} w="My@.05 name@.12 is@.22 Chan@.38 Ahn,@.6 and@1 I’m@1.08 the@1.2|founder@1.36 and@1.68 CEO@1.96 at@2.2 *Tessera*@2.6" size={74} />
  <Talk at={13.6} end={15.5} w="and@.05 we@.23 are@.49 *tokenizing*@.57|*private*@1.13 *assets*@1.51" size={74} />
  <Talk at={15.5} end={17.6} w="and@.02 starting@.33 with@.69|*private*@1.19 *equity*@1.7" size={74} />
  <Foot id="hand" n={T(17.6)} m={T(21.1)} dim={.25} drift={.12} /><Talk at={17.6} end={21.1} w="companies@.05 on@.75 *Solana*@1.45 very@1.95 *soon*@2.4" size={96} y={450} />
  <At n={T(21.1)} m={M(0)} out={1}><Mid><div style={{transform:`scale(${1 + .5*tw(f, 633, 78, 0, 1, inn)})`}}><Mark size={320} a={636} /></div></Mid></At>
  <Title />
  {/* 2. February: SpaceX, then the bar */}
  <Foot id="rocket1" n={M(6)} m={M(10)} /><Cap n={M(6)} m={M(10)} tag="FEBRUARY 12" t="The first token" size={170} />
  <Foot id="smoke" n={M(10)} m={M(15)} i="slam" dim={.5}><Row><Token n={M(10)} logo="spacex" /><div><Say t="SpaceX" a={B(M(10.4))} size={190} align="left" weight={800} /><Say t="*$200K* *vault.*|Filled the same day." a={B(M(11.2))} size={84} align="left" weight={600} /></div></Row></Foot>
  <Foot id="bar" n={M(15)} m={M(34)} drift={.03}><Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,0) 55%,rgba(5,7,4,.75))'}} /></Foot>
  <Talk at={B(M(15))/30 - .05 + 0} end={B(M(15))/30 - .05 + 3.45} size={84} y={90} w="I@.35 finally@.53 got@.79 access@1.05 to@1.41|*SpaceX*@1.67 *private*@2.11 *equity.*@2.49" />
  <Talk at={B(M(15))/30 - .05 + 3.45} end={B(M(15))/30 - .05 + 5.1} size={84} y={90} w="Seriously?@.1 What’s@.7 the@1.02 minimum?@1.12" />
  <Talk at={B(M(15))/30 - .05 + 5.1} end={B(M(15))/30 - .05 + 6.3} size={84} y={90} w="A@.02 *million*@.1 *dollars?*@.25" />
  <Talk at={B(M(15))/30 - .05 + 6.3} end={B(M(15))/30 - .05 + 8.1} size={84} y={90} w="Just@.19 a@.35 *dollar.*@.51" />
  <Talk at={B(M(15))/30 - .05 + 8.1} end={B(M(15))/30 - .05 + 9.1} size={84} y={90} w="What?!@.1" />
  {(['hk4','hk3','hk8'] as const).map((id, i) => <Foot key={id} id={id} n={M(34 + i*5/3)} m={M(34 + (i + 1)*5/3)} drift={.12} />)}
  <Cap n={M(34)} m={M(39)} tag="FEBRUARY" t="Hong Kong" size={200} sub="Consensus, Accelerate, and launch night" />
  {/* 3. May: Miami, Kalshi */}
  <Foot id="board" n={M(39)} m={M(41)} drift={.2} /><Still src="stage" n={M(41)} m={M(43)} pos="50% 30%" /><Still src="miami" n={M(43)} m={M(45)} pos="50% 42%" /><Cap n={M(41)} m={M(45)} tag="MAY" t="Miami" size={220} />
  <Foot id="duo" n={M(45)} m={M(58)} drift={.03}><Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,0) 60%,rgba(5,7,4,.75))'}} /></Foot>
  <Talk at={B(M(45))/30} end={B(M(45))/30 + 1.95} size={78} y={90} w="You@.14 see@.66 what@.82 *Tessera*@1.04 just@1.4 dropped?@1.6" />
  <Talk at={B(M(45))/30 + 1.95} end={B(M(45))/30 + 2.68} size={78} y={90} w="Nah,@0 what?@.36" />
  <Talk at={B(M(45))/30 + 2.68} end={B(M(58))/30} size={78} y={90} w="*Kalshi,*@.05 tokenized.@.88 *$12B*@1.96 valuation.@3" />
  <Tiers />
  {/* 4. June to October */}
  <Chat /><Drop /><Foot id="win" n={M(75.8)} m={M(79)} drift={.05} /><Record />
  <Foot id="case" n={M(86)} m={M(91)} i="slam" drift={.1} /><Cap n={M(86)} m={M(91)} tag="OCTOBER 13" t="$15,000 Creator Challenge" size={122} sub="Tessera x Stonk" />
  {/* 5. The host calls it, the music stops */}
  <Foot id="hostlon" n={T(68.5)} m={T(71.7)} i="cut" drift={.1}><Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,0) 45%,rgba(5,7,4,.85))'}} /></Foot>
  <Talk at={68.5} end={71.7} size={110} w="We’re@.4 here…@1 *London…*@1.95 *Breakpoint*@2.55" />
  {/* 7. The drop: London */}
  {([['l1',130,133],['l2',133,135],['l5',135,137],['l3',137,139],['l17',139,140.5],['l8',140.5,142],['l4',142,144]] as const).map(([id, n, m]) => <Foot key={id} id={id} n={n} m={m} drift={.12} i={n === 130 ? 'slam' : 'cut'} />)}
  <Word n={130} m={135} t="LONDON" size={420} /><Cap n={135} m={144} tag="NOVEMBER 16–17" t="Solana Breakpoint" size={170} />
  <Trio n={144} m={148} ids={['v1','v2','v3']} />
  {([['l15',148,149],['l16',149,150],['l12',150,151],['l6',151,152],['l13',152,153],['l14',153,154]] as const).map(([id, n, m]) => <Foot key={id} id={id} n={n} m={m} drift={.16} />)}
  <Foot id="b0" n={154} m={156.5} drift={.12} /><Foot id="hostin" n={156.5} m={163} drift={.05} />
  {([['b5',163,164.7],['b3',164.7,166.4],['b4',166.4,168],['b6',168,169.2]] as const).map(([id, n, m]) => <Foot key={id} id={id} n={n} m={m} drift={.12}><Scrim /></Foot>)}
  <Fill>{f >= B(156.5) && f < B(163) && <Scrim />}</Fill><Talk at={B(156.5)/30} end={B(163)/30} size={92} w="Ladies@.55 and@1.05 gentlemen,@1.2|welcome@1.75 to@2.4 *Bakepoint*@2.8" />
  <Talk at={B(163)/30} end={B(169.2)/30} size={110} w="No@.05 charts,@.27 no@1.05 trades,@1.27 *just*@2.13 *cakes*@2.45" />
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
  <Close /><Redacted /><Finish /><Ruler /><Bars />
  {/* white hits on the big musical moments */}
  {[M(0),130,154,196,220].map((n) => f >= B(n) && f < B(n) + 9 ? <Fill key={n} style={{background:'#F4FFE6', opacity:.8*(1 - (f - B(n))/9)}} /> : null)}
</Fill>; };
