import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {C, Fill, Mid, useF, tw, keys, pop, abs, rnd, pulse, io, inn, lin, Ground, Shot, Say, Slam, Mark, Logo, Coin, Stamp, Shake, LIGHT, INK} from './kit';

// Song grid: 109 BPM, the drop is beat 130 = exactly 72 s
export const BF = .5505*30;
export const B = (n:number) => Math.round((.435 + n*.5505)*30);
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
const YEAR:[number,number][] = [[34,0],[42,1.1],[46,1.4],[70,1.75],[73,2.3],[78,3.4],[81,4.2],[95,4.6],[98,5.8],[106,5.9],[109,7.1],[116,7.4],[118,9.05],[123,9.1],[125,9.4],[129,9.9],[131,10.5],[174,10.58],[177,10.63],[187,10.7],[190,11.5],[196,11.6],[222,11.97]];
const inR = (f:number, r:number[][]) => r.some(([a, b]) => f >= B(a) && f < B(b));
const Ruler = () => { const f = useF(); if (f < B(42) || f >= B(226) || inR(f, [[129,130],[154,158],[174,188]])) return null; const L = inR(f, [[108,117],[188,196],[220,226]]), lit = L ? C.green : C.lime, dim = L ? 'rgba(15,15,13,.55)' : 'rgba(255,255,255,.7)'; const v = keys(f, YEAR.map(([n, x]) => [B(n), x])), W = 1700, u = W/12, op = tw(f, B(42), 16);
  return <div style={abs({left:110, bottom:54, width:W, height:60, opacity:op})}>
    <div style={abs({left:0, right:0, top:0, height:4, borderRadius:4, background:L ? 'rgba(15,15,13,.2)' : 'rgba(255,255,255,.28)'})} /><div style={abs({left:0, top:0, height:4, borderRadius:4, width:v*u, background:lit})} />
    <div style={abs({left:v*u - 11, top:-9, width:22, height:22, borderRadius:11, background:lit, boxShadow:`0 0 ${18 + 16*pulse(f, BF)}px ${C.lime}`})} />
    {MONTHS.map((m, i) => <div key={m} style={abs({left:i*u, width:u, top:16, textAlign:'center', fontWeight:700, fontSize:26, letterSpacing:1, color:Math.floor(v) === i ? lit : dim, textShadow:L ? undefined : '0 1px 8px rgba(0,0,0,.7)'})}>{m}</div>)}</div>; };
/** Cinema bars for the quiet first and last parts. */
const Bars = () => { const f = useF(), h = keys(f, [[B(33),84],[B(33)+12,0],[B(226),0],[B(228),84],[B(258),84],[B(261),0]]); return <><div style={abs({left:0, right:0, top:0, height:h, background:'#000'})} /><div style={abs({left:0, right:0, bottom:0, height:h, background:'#000'})} /></>; };

/** A T-token drops in, spins and settles. */
const Token:React.FC<{n:number; logo:string; size?:number; x?:number}> = ({n, logo, size = 470}) => { const f = useF(), a = B(n), p = pop(f, a, 12, 110);
  return <div style={{transform:`translateY(${(1-p)*-900}px) scale(${1 + .02*pulse(f, BF)})`, filter:'drop-shadow(0 50px 60px rgba(0,0,0,.55))'}}><Coin size={size} logo={logo} ry={(1-tw(f, a, 40))*-540 + Math.sin(f/22)*16} rx={8} /></div>; };
const Row:React.FC<{children:React.ReactNode; gap?:number}> = ({children, gap = 110}) => <Mid style={{flexDirection:'row', gap, paddingBottom:70}}>{children}</Mid>;

const Title = () => { const f = useF(), a = B(33); if (f < a || f >= B(42)) return null; const k = B(39), o = tw(f, k, B(42) - k, 0, 1, inn);
  const ids = ['t1','t2','t3','t4'], cut = [33,35,37,39,42];
  return <Fill style={{background:'#000'}}>{ids.map((id, i) => f >= B(cut[i]) && f < B(cut[i+1]) && <Fill key={id}><Clip id={id} a={B(cut[i])} style={{filter:'brightness(1.35) saturate(1.2)'}} /></Fill>)}
    {/* black sheet with the year cut out of it: white text on black, multiplied over the footage */}
    <Mid style={{background:'#000', mixBlendMode:'multiply'}}><div style={{fontWeight:800, fontSize:760, letterSpacing:-34, lineHeight:1, color:'#fff', transform:`translateY(-40px) scale(${(1.25 - .25*tw(f, a, 20))*(1 + .05*(f - a)/140)*Math.pow(26, o)})`}}>2026</div></Mid>
    <div style={abs({left:0, right:0, bottom:120, opacity:1 - tw(f, k - 4, 8, 0, 1, lin)})}><Say t="The year private markets *opened* *up*" a={B(35)} size={74} weight={600} /></div></Fill>; };

const Card:React.FC<{n:number; big:string; small:string; img?:string}> = ({n, big, small, img}) => { const f = useF(), p = pop(f, B(n), 14, 120);
  return <div style={{width:510, height:470, borderRadius:44, background:'#141A10', border:'2px solid rgba(207,249,145,.35)', boxShadow:'0 40px 80px rgba(0,0,0,.5)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:22, transform:`perspective(1600px) translateY(${(1-p)*520}px) rotateX(${(1-p)*40}deg)`, opacity:Math.min(1, p*2)}}>
    <div style={{height:180, display:'flex', alignItems:'center'}}>{img ? <div style={{background:'#fff', borderRadius:30, padding:'30px 34px', display:'flex'}}><Img src={staticFile(img)} style={{width:330}} /></div> : <div style={{fontWeight:800, fontSize:190, lineHeight:1, color:C.lime}}>{big}</div>}</div>
    <div style={{fontWeight:700, fontSize:44, color:C.text, textAlign:'center', lineHeight:1.2, whiteSpace:'pre-line'}}>{small}</div></div>; };

const Drop = () => { const f = useF(), a = B(108); if (f < a || f >= B(117)) return null;
  return <Shot a={a} b={B(117)} i="slam" o="none"><Ground bf={BF} mode="lime" />
    {Array.from({length:26}, (_, i) => { const s = 90 + rnd(i)*120, sp = 9 + rnd(i+40)*9, y = -260 + ((f - a)*sp + rnd(i+80)*1500)%1600, x = rnd(i+9)*1920 - 60; return Math.abs(x + s/2 - 960) > 560 || i%4 === 0 ? <Coin key={i} size={s} ry={f*(3 + rnd(i)*4) + i*40} rx={12} logo={['spacex','openai','kalshi'][i%3]} style={abs({left:x, top:y, opacity:Math.abs(x + s/2 - 960) > 560 ? 1 : .28}) as any} /> : null; })}
    <At n={108} m={112.5}><Mid style={{paddingBottom:90}}><div style={{fontWeight:800, fontSize:46, color:C.lime, background:C.ink, borderRadius:16, padding:'8px 30px 13px', marginBottom:6, transform:`scale(${pop(f, a + 4)})`}}>AUGUST</div><Slam t="Summer Drop" a={a + 2} size={270} g={INK} /></Mid></At>
    <At n={112.5} m={117} out={1}><Mid style={{paddingBottom:90}}><Count a={B(112.5)} to={1000} size={360} d={20} color={C.ink} /><Say t="wallets in one|summer giveaway" a={B(113)} size={80} color={C.ink} step={1.5} /></Mid></At></Shot>; };

const Record = () => <><Shot a={B(117)} b={B(124)} i="slam" o="none"><Ground bf={BF} />
  <At n={117} m={119.5} out={2}><Mid style={{paddingBottom:90}}><Say t="Then came one record week" a={B(117)} size={120} step={2} /></Mid></At>
  <At n={119.5} m={122} out={2}><Mid style={{paddingBottom:90}}><Count a={B(119.5)} to={65} pre="$" suf="M+" size={400} d={18} /><Say t="traded in one week" a={B(119.7)} size={84} /></Mid></At>
  <At n={122} m={124} out={1}><Mid style={{paddingBottom:90}}><Count a={B(122)} to={18000} suf="+" size={380} d={15} /><Say t="tOpenAI holders" a={B(122.1)} size={84} step={1} /></Mid></At></Shot></>;

/** Three upright phone clips side by side, each sliding in from a different side. */
const Trio:React.FC<{n:number; m:number; ids:string[]}> = ({n, m, ids}) => { const f = useF(); return <Shot a={B(n)} b={B(m)} i="cut" o="none" drift={.05}><Fill style={{background:'#000', flexDirection:'row', gap:10}}>{ids.map((id, i) => <div key={id} style={{flex:1, height:1080, overflow:'hidden', transform:`translateY(${(1 - tw(f, B(n) + i*3 - 4, 14))*(i%2 ? 1080 : -1080)}px)`}}><Clip id={id} a={B(n)} /></div>)}</Fill></Shot>; };

const Word:React.FC<{n:number; m:number; t:string; size?:number}> = ({n, m, t, size = 330}) => <At n={n} m={m} out={1}><Fill style={{background:'rgba(5,7,4,.28)'}} /><Mid style={{paddingBottom:60, filter:'drop-shadow(0 10px 40px rgba(0,0,0,.6))'}}><Slam t={t} a={B(n)} size={size} /></Mid></At>;

const Quests = () => { const f = useF(), z = tw(f, B(188), 24); return <Shot a={B(188)} b={B(196)} i="panL" o="none"><Ground bf={BF} mode="lime" />
  <div style={abs({left:130, top:290})}><div style={{display:'inline-block', fontWeight:800, fontSize:40, color:C.lime, background:C.ink, borderRadius:14, padding:'8px 26px 12px'}}>DECEMBER</div><Say t="Quests|went live" a={B(188) + 4} size={170} align="left" weight={800} color={C.ink} /><Say t="Up to $102 back in USDC" a={B(190)} size={58} align="left" weight={600} color={C.ink} /></div>
  <div style={abs({right:140, top:120, width:760, height:760, borderRadius:64, overflow:'hidden', boxShadow:'0 60px 110px rgba(15,30,5,.45)', transform:`perspective(1800px) rotateY(${-22 + 14*z + Math.sin(f/30)*3}deg) rotateX(6deg) scale(${.8 + .2*z})`})}>
    {f < B(191) ? <Clip id="key" a={B(188)} /> : <Clip id="quest" a={B(191)} />}</div></Shot>; };

const App = () => { const f = useF(), a = B(176), z = keys(f, [[a,1],[B(178.5),1],[B(180),1.75],[B(182),1.75],[B(182)+1,1.5],[B(186),1.12]]), first = f < B(182);
  return <Shot a={a} b={B(188)} i="slam" o="panL" drift={0}><Fill style={{transformOrigin:first ? '72% 52%' : '76% 60%', transform:`scale(${z})`}}>{first ? <Clip id="app1" a={a} /> : <Clip id="app2" a={B(182)} />}</Fill></Shot>; };

const flash:[string,number][] = [['rocket2',210],['hk2',211],['kphone',212],['case',213],['l1',214],['l8',215],['b2',216],['b7',217],['v',218]];
const Close = () => { const f = useF(); return <>
  <Foot id="chan3" n={228} m={238} drift={.06}><Fill style={{background:'linear-gradient(90deg,rgba(5,7,4,.88),rgba(5,7,4,.55) 45%,rgba(5,7,4,.05) 75%)', opacity:1}} /><Fill style={{background:'#000', opacity:1 - tw(f, B(228), 26, 0, 1, lin)}} /></Foot>
  <At n={229} m={238} out={12}><div style={abs({left:130, top:330})}><Say t="“What we are doing|at Tessera is trying|to *close* *that* *gap.”*" a={B(229)} size={74} align="left" step={4.5} weight={600} /><div style={{marginTop:24, opacity:tw(f, B(233), 16), fontWeight:600, fontSize:42, color:C.lime}}>Dr. Chan Ahn, CEO</div></div></At>
  <Foot id="hug" n={238} m={245} dim={.3} drift={.05} /><Still src="miami" n={245} m={250} pos="50% 42%" />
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
  <Shake at={[42,46.5,86,97,108,117,124,130,150,176,196,210].map(B)} amp={11}>
  {/* 1. Quiet opening */}
  <Foot id="street" n={2} m={9} dim={.2} drift={.09}><Fill style={{background:'#000', opacity:1 - tw(f, B(2), 26, 0, 1, lin)}} /></Foot>
  <Soft n={.5} m={4.6} t="January 2026" size={80} /><Soft n={4.8} m={9} t="The world’s biggest private companies|were still behind a *locked* *door*" size={88} />
  <Foot id="chan1" n={9} m={17} drift={.08}><Fill style={{background:'linear-gradient(90deg,rgba(5,7,4,.86),rgba(5,7,4,.5) 40%,rgba(5,7,4,0) 68%)'}} /></Foot>
  <At n={9.5} m={17}><div style={abs({left:130, bottom:200})}><Say t="Dr. Chan Ahn" a={B(9.5)} size={104} align="left" weight={800} /><Say t="*CEO,* *Tessera*" a={B(10.5)} size={54} align="left" weight={600} /></div></At>
  <Foot id="chan2" n={17} m={24} drift={.08}><Fill style={{background:'linear-gradient(90deg,rgba(5,7,4,.88),rgba(5,7,4,.5) 40%,rgba(5,7,4,0) 66%)'}} /></Foot>
  <At n={17.3} m={24}><div style={abs({left:130, top:330})}><Say t="had a|different|idea" a={B(17.5)} size={112} align="left" weight={700} step={5} /></div></At>
  <Foot id="hand" n={24} m={30.5} dim={.36} drift={.12} /><Soft n={24.5} m={30.5} t="Private equity|for *everyone*" size={140} />
  <At n={30.5} m={33} out={1}><Mid><Mark size={300} a={B(30.5)} /></Mid></At>
  <Title />
  {/* 2. February: SpaceX, Hong Kong */}
  <Foot id="rocket1" n={42} m={46.5} /><Cap n={42} m={46.5} tag="FEBRUARY 12" t="The first token" size={160} />
  <Foot id="smoke" n={46.5} m={53} i="slam" dim={.5}><Row><Token n={46.5} logo="spacex" /><div><Say t="SpaceX" a={B(47)} size={190} align="left" weight={800} /><Say t="*$200K* *vault.*|Filled the same day." a={B(48.5)} size={84} align="left" weight={600} /></div></Row></Foot>
  <Foot id="rocket2" n={53} m={58} drift={.12} /><Cap n={53} m={58} tag="T-SPACEX" t="Live on Solana" size={160} />
  {([['hk4',58,60],['hk2',60,62],['hk3',62,64],['hk8',64,65.5],['hk5',65.5,67],['hk7',67,68.5],['hk6',68.5,70]] as const).map(([id, n, m]) => <Foot key={id} id={id} n={n} m={m} drift={.1} />)}
  <Cap n={58} m={64} tag="FEBRUARY" t="Hong Kong" size={200} sub="Consensus, Accelerate, and launch night" /><Cap n={64} m={70} tag="HONG KONG" t="One packed house" size={150} />
  {/* 3. Foundations */}
  <Shot a={B(70)} b={B(78)} i="slam" o="none"><Ground bf={BF} /><At n={70} m={78}><div style={abs({top:100, left:0, right:0})}><Say t="Built to be *checked*" a={B(70)} size={110} /></div><Row gap={50}><div style={{display:'flex', gap:50, marginTop:170}}><Card n={71} big="" img="company-logos/chainlink.png" small={'Chainlink chosen\nas oracle partner'} /><Card n={72} big="0" small={'critical findings\nin the audit'} /><Card n={73} big="24/7" small={'trading\non Solana'} /></div></Row></At></Shot>
  {/* 4. May: Miami, Kalshi */}
  <Foot id="board" n={78} m={81} ox="40% 90%" drift={.2} /><Still src="stage" n={81} m={83.5} pos="50% 30%" /><Still src="miami" n={83.5} m={86} pos="50% 42%" /><Cap n={81} m={86} tag="MAY" t="Miami" size={220} />
  <Shot a={B(86)} b={B(92)} i="slam" o="none"><Ground bf={BF} /><Row><Token n={86} logo="kalshi" /><div><Say t="Kalshi" a={B(86.5)} size={200} align="left" weight={800} /><Say t="Three launch tiers|*$12B,* *$13B,* *$14B*" a={B(88)} size={84} align="left" weight={600} /></div></Row></Shot>
  <Foot id="kphone" n={92} m={95.5} drift={.12} /><Cap n={92} m={95.5} tag="T-KALSHI" t="The $13B pool sold out fast" size={112} />
  {/* 5. June: OpenAI */}
  <Shot a={B(95.5)} b={B(102)} i="slam" o="none"><Ground bf={BF} /><Row><Token n={95.5} logo="openai" /><div><div style={{display:'inline-block', background:C.lime, color:C.ink, fontWeight:800, fontSize:40, padding:'8px 26px 12px', borderRadius:14}}>JUNE 25</div><Say t="OpenAI" a={B(96)} size={200} align="left" weight={800} /><Say t="Live on Solana" a={B(97.5)} size={84} align="left" weight={600} /></div></Row></Shot>
  <Shot a={B(102)} b={B(108)} i="cut" o="none"><Ground bf={BF} power={1.2} /><Mid style={{paddingBottom:300}}><div style={{display:'flex', gap:90}}>{['spacex','kalshi','openai'].map((l, i) => <Token key={l} n={102 + i*.5} logo={l} size={340} />)}</div></Mid><div style={abs({left:0, right:0, bottom:180})}><Say t="Three companies. *Five* *months.*" a={B(103.5)} size={124} weight={800} /></div></Shot>
  {/* 6. Drums in: Summer Drop, record week, challenge, silence */}
  <Drop /><Record />
  <Foot id="case" n={124} m={129} i="slam" drift={.1} /><Cap n={124} m={129} tag="OCTOBER 13" t="$15,000 Creator Challenge" size={122} sub="Tessera x Stonk" />
  {/* 7. The drop: London */}
  {([['l1',130,133],['l2',133,135],['l5',135,137],['l3',137,139],['l7',139,140.5],['l8',140.5,142],['l4',142,144]] as const).map(([id, n, m]) => <Foot key={id} id={id} n={n} m={m} drift={.12} i={n === 130 ? 'slam' : 'cut'} />)}
  <Word n={130} m={135} t="LONDON" size={420} /><Cap n={135} m={144} tag="NOVEMBER 16–17" t="Solana Breakpoint" size={170} />
  <Trio n={144} m={148} ids={['v1','v2','v3']} />
  {([['l9',148,149],['l11',149,150],['l12',150,151],['l10',151,152],['l13',152,153],['l14',153,154]] as const).map(([id, n, m]) => <Foot key={id} id={id} n={n} m={m} drift={.16} />)}
  <Foot id="b0" n={154} m={158} drift={.12} />
  {([['b1',158,160],['b2',160,162],['b5',162,164],['b3',164,165],['b4',165,166],['b6',166,167],['b10',167,168.5]] as const).map(([id, n, m]) => <Foot key={id} id={id} n={n} m={m} drift={.12} />)}
  <Cap n={158} m={164} tag="BAKEPOINT" t="We let them cook" size={160} />
  <Trio n={168.5} m={172} ids={['w1','w2','w3']} /><Foot id="b7" n={172} m={174} /><Still src="winner" n={174} m={176} i="slam" pos="50% 20%" />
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
  {[33,130,154,196,220].map((n) => f >= B(n) && f < B(n) + 9 ? <Fill key={n} style={{background:'#F4FFE6', opacity:.8*(1 - (f - B(n))/9)}} /> : null)}
</Fill>; };
