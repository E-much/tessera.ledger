import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, Fill, Mid, Shot, Iris, Ground, Say, Slam, Coin, Check, Toggle, Stamp, Shake, Mark, abs, keys, pop, pulse, rnd, tw, useF, INK, io} from './kit';
// 120 BPM: one beat = 15 frames
const BF = 15, b = (n:number) => Math.round(n*BF);
export const V1_FRAMES = b(58);

const Dial:React.FC = () => { const f = useF(), z = keys(f, [[0,1.3],[b(4)-4,1.36],[b(5),1.62],[b(8),1.8]]), roll = (k:number) => Math.floor(rnd(Math.floor(f/2)*3 + k)*10);
  return <Mid style={{transform:`scale(${z})`}}><svg width="980" height="980" viewBox="-490 -490 980 980" style={{position:'absolute'}}>
    {Array.from({length:60}, (_, i) => { const on = i < (f/b(8))*57, r = i%5 ? 440 : 425; return <line key={i} x1="0" x2="0" y1={-r} y2="-470" stroke={on ? C.lime : '#3A4030'} strokeWidth={i%5 ? 6 : 11} strokeLinecap="round" transform={`rotate(${i*6})`} />; })}
    <circle r="385" fill="none" stroke="#2B3322" strokeWidth="2" /></svg>
    {f >= b(4) && <div style={{position:'absolute', top:672, fontFamily:'Mono', fontWeight:700, fontSize:36, color:C.lime, opacity:.75*tw(f, b(4), 8)}}>{f < b(5.5) ? `${roll(1)}${roll(2)}:${roll(3)}${roll(4)}:${roll(5)}${roll(6)}` : 'DATE: TBD'}</div>}</Mid>; };

const Row:React.FC<{t:string; s:string; on?:number; a:number; hot?:boolean}> = ({t, s, on, a, hot}) => { const f = useF(), p = tw(f, a, 16), lit = on !== undefined && f >= on;
  return <div style={{width:1400, height:230, borderRadius:44, background:lit ? C.ink : '#FFF', border:`3px solid ${lit ? C.lime : '#E2DFD4'}`, boxShadow:'0 34px 70px rgba(40,50,20,.16)', display:'flex', alignItems:'center', padding:'0 60px', boxSizing:'border-box', opacity:tw(f, a, 6), transform:`translateY(${(1-p)*220}px) rotateX(${(1-p)*-40}deg) scale(${hot && lit ? 1 + .07*tw(f, on!, 12) : 1})`}}>
    <div style={{flex:1}}><div style={{fontSize:76, fontWeight:700, color:lit ? C.text : C.ink, letterSpacing:-2}}>{t}</div><div style={{fontSize:42, fontWeight:600, color:lit ? C.lime : C.muted}}>{lit ? 'Already open' : s}</div></div><Toggle a={on} /></div>; };

const People:React.FC<{a:number}> = ({a}) => { const f = useF(), scan = tw(f, a + 8, b(4.5), -140, 2060, io);
  return <Fill>{Array.from({length:40}, (_, i) => { const x = 150 + (i%10)*180, y = 190 + Math.floor(i/10)*170, done = rnd(i + 9) > .55, hit = scan > x, lit = hit && done, p = pop(f, a + rnd(i)*9, 14); return <div key={i} style={abs({left:x - 58, top:y - 58, width:116, height:116, borderRadius:32, background:lit ? C.lime : '#1B2016', transform:`scale(${p*(lit ? 1.08 : .94)})`, overflow:'hidden', opacity:hit && !done ? .4 : 1})}>
      <svg viewBox="0 0 100 100"><circle cx="50" cy="40" r="17" fill={lit ? C.ink : '#4E5747'} /><path d="M18 96 a32 32 0 0 1 64 0z" fill={lit ? C.ink : '#4E5747'} /></svg></div>; })}
    <div style={abs({left:scan - 3, top:90, width:6, height:720, background:C.lime, borderRadius:6})} /><div style={abs({left:scan - 230, top:90, width:230, height:720, background:'linear-gradient(90deg,transparent,rgba(207,249,145,.2))'})} /></Fill>; };

const Step:React.FC<{n:number; a:number; on:number; title:string; children:React.ReactNode; out:boolean}> = ({n, a, on, title, children, out}) => { const f = useF(), p = tw(f, a - 5, 18), q = out ? tw(f, a + b(4) - 5, 18) : 0; if (f < a - 5) return null;
  return <div style={abs({left:260, top:190, width:1400, height:700, borderRadius:60, background:'#FFF', boxShadow:'0 60px 120px rgba(20,40,0,.28)', transformOrigin:'50% 100%', transform:`perspective(2200px) translateY(${(1-p)*1000 - q*60}px) translateZ(${-q*170}px) rotateX(${(1-p)*-28 + q*4}deg)`, filter:q > .05 ? `brightness(${1 - q*.14})` : undefined})}>
    <div style={abs({left:70, top:56, fontSize:44, fontWeight:700, color:C.green})}>{`Step ${n}`}</div><div style={abs({right:64, top:50})}><Check a={on} size={116} /></div>
    <div style={abs({left:0, right:0, top:170, height:290, display:'flex', alignItems:'center', justifyContent:'center'})}>{children}</div><div style={abs({left:0, right:0, bottom:70, textAlign:'center', fontSize:78, fontWeight:700, letterSpacing:-2.2, color:C.ink})}>{title}</div></div>; };
const XGlyph = () => <svg width="150" height="150" viewBox="0 0 24 24"><path fill="#fff" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>;

/** Ending: the Quests switch, full size, with the Tessera mark as its knob. */
const BigSwitch:React.FC = () => { const f = useF(), on = b(51.5), p = tw(f, on, 11, 0, 1, io), lit = f >= on + 5, k = 1 + .06*Math.exp(-Math.max(0, f - on - 9)/5)*(f >= on + 9 ? 1 : 0);
  return <><div style={abs({left:500, top:170, width:920, height:470, borderRadius:240, background:lit ? C.lime : '#D9D8CC', transform:`scale(${k})`, boxShadow:'0 50px 110px rgba(40,50,20,.2)'})}><div style={abs({left:35 + 450*p, top:35, width:400, height:400, borderRadius:200, background:lit ? C.ink : '#FFF', display:'flex', alignItems:'center', justifyContent:'center', transform:`rotate(${(p - 1)*360}deg)`})}><Mark size={225} color={lit ? C.lime : '#C6C6B9'} /></div></div>
    <div style={abs({left:0, right:0, top:735})}>{f >= on + 4 && <Say t="Tessera Quests are *live* *now.*" a={on + 4} size={122} color={C.ink} hi={C.mid} />}</div></>; };

export const V1:React.FC = () => { const f = useF();
  const link = tw(f, b(27), 14, 0, 1, io), fly = tw(f, b(31), 14, 0, 1, io);
  return <Fill style={{fontFamily:'Outfit', background:C.canvas}}><Shake at={[b(16), b(28), b(32), b(36), b(41), b(52)]}>
    <Ground bf={BF} /><Iris a={b(8) - 3} b={b(20)}><Ground bf={BF} mode="cream" /></Iris><Iris a={b(26) - 5} b={b(38)}><Ground bf={BF} mode="lime" /></Iris><Iris a={b(50) - 3}><Ground bf={BF} mode="cream" /></Iris><Iris a={b(42) - 3} b={b(46)}><Ground bf={BF} mode="cream" /></Iris>
    <Shot a={0} b={b(8)} i="cut" o="dive"><Dial />{f < b(4) ? <Mid><Say t="The next|Tessera auction" a={-40} size={136} /></Mid> : <Mid><Say t="could be *closer*|than you think." a={b(4)} size={136} /></Mid>}</Shot>
    <Shot a={b(8)} b={b(12)} o="panU"><Mid><Say t="But there's something|you need to do *first.*" a={b(8)} size={136} color={C.ink} hi={C.mid} /></Mid></Shot>
    <Shot a={b(12)} b={b(20)} i="panU" o="shrink"><Mid style={{gap:50, perspective:1800}}><Row t="Tessera auction" s="Not live yet" a={b(12)} /><Row t="Tessera Quests" s="Checking…" on={b(16)} a={b(13)} hot /></Mid></Shot>
    <Shot a={b(20)} b={b(26)} i="dive" o="dive"><People a={b(20)} /><div style={abs({left:0, right:0, bottom:70})}>{f < b(23) ? <Say t="Tessera will review accounts that *complete* *the* *quests*" a={b(20)} size={66} step={2} /> : <Say t="when selecting the next group of *auction* *participants.*" a={b(23)} size={66} step={2} />}</div></Shot>
    <Shot a={b(26)} b={b(38)} i="cut" o="panL" drift={.03}>
      <Step n={1} a={b(26)} on={b(28)} title="Connect your X account" out><div style={{display:'flex', alignItems:'center', gap:120*(1 - link)}}><div style={{width:250, height:250, borderRadius:62, background:'#000', display:'flex', alignItems:'center', justifyContent:'center'}}><XGlyph /></div><div style={{width:80, height:14, background:C.mid, borderRadius:9, transform:`scaleX(${link})`}} /><div style={{width:250, height:250, borderRadius:62, background:C.lime, display:'flex', alignItems:'center', justifyContent:'center'}}><Mark size={160} color={C.ink} /></div></div></Step>
      <Step n={2} a={b(30)} on={b(32)} title="Subscribe to the newsletter" out><svg width="420" height="280" viewBox="0 0 420 280" style={{overflow:'visible'}}><rect width="420" height="280" rx="34" fill={C.ink} /><g transform={`translate(0,${-120*(1-fly) + 14})`}><rect x="50" y="-10" width="320" height="180" rx="16" fill={C.lime} /><rect x="84" y="30" width="190" height="18" rx="9" fill={C.ink} /><rect x="84" y="68" width="250" height="14" rx="7" fill="#7FA853" /></g><path d="M0 60 L210 190 L420 60 V246 a34 34 0 0 1 -34 34 H34 a34 34 0 0 1 -34 -34z" fill="#23271D" /></svg></Step>
      <Step n={3} a={b(34)} on={b(36)} title="Hold at least $1 of each eligible asset" out={false}><div style={{display:'flex', gap:70}}>{[0,1,2].map((i) => { const p = pop(f, b(34) + 7 + i*5, 12); return <Coin key={i} size={250} label="$1" ry={(1-p)*-500 + Math.sin(f/16 + i)*16} rx={8} style={{opacity:Math.min(1, p*3)}} />; })}</div></Step></Shot>
    <Shot a={b(38)} b={b(42)} i="panL" o="shrink"><Mid style={{gap:56}}><Say t="That puts your account|*under* *consideration.*" a={b(38)} size={122} /><Stamp t="NOT A GUARANTEED SPOT" a={b(41) - 5} size={66} color={C.yellow} rot={-3} /></Mid></Shot>
    <Shot a={b(42)} b={b(46)} o="panU"><Mid style={{gap:54}}><div style={{display:'flex', gap:60}}>{['us','uk'].map((k, i) => <div key={k} style={{position:'relative', transform:`scale(${pop(f, b(42) + i*4, 12)})`}}><Img src={staticFile(`company-logos/flag_${k}.png`)} style={{width:420, height:240, objectFit:'cover', borderRadius:30, display:'block', filter:`saturate(${1 - .75*tw(f, b(43), 8)})`}} /><svg viewBox="0 0 420 240" style={abs({inset:0})}><path d="M60 200 L360 40" stroke={C.red} strokeWidth="26" strokeLinecap="round" strokeDasharray="345" strokeDashoffset={345*(1 - tw(f, b(43) + i*4, 8))} /></svg></div>)}</div>
      <Say t="Restricted in the U.S., the U.K.|and other excluded regions." a={b(42) + 4} size={82} color={C.ink} step={1.8} /></Mid></Shot>
    <Shot a={b(46)} b={b(50)} i="panU" o="dive"><Mid><Say t="*Don't* *wait* for the|auction to begin." a={b(46)} size={150} /></Mid></Shot>
    <Shot a={b(50)} b={b(58) + 9} i="slam" o="none" drift={.04}><BigSwitch /></Shot>
  </Shake></Fill>; };
