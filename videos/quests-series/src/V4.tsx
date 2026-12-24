import React from 'react';
import {C, Fill, Logo, Mid, Shot, Iris, Ground, Say, Slam, Coin, Check, Shake, abs, keys, pop, pulse, rnd, tw, useF, INK, clip, LIGHT, out, io} from './kit';
// 128.6 BPM: one beat = 14 frames
const BF = 14, b = (n:number) => Math.round(n*BF);
export const V4_FRAMES = b(41);
const Usdc:React.FC<{s:number; ry?:number; style?:React.CSSProperties}> = ({s, ry = 0, style}) => <Coin size={s} label="$" ry={ry} rx={10} style={style} />;
const Ticket:React.FC<{i:number; a:number}> = ({i, a}) => { const f = useF(), p = tw(f, a, 12); return <div style={{width:1040, height:150, borderRadius:38, background:C.ink, display:'flex', alignItems:'center', gap:40, padding:'0 44px', boxSizing:'border-box', transform:`translateX(${(1-p)*-1750}px) rotate(${(1-p)*-8}deg)`}}><Check a={a + 8} size={88} /><span style={{fontSize:62, fontWeight:700, color:C.text, flex:1, letterSpacing:-1}}>{`Activity ${i + 1}`}</span><span style={{fontSize:46, fontWeight:600, color:f >= a + 9 ? C.lime : '#6C7164'}}>{f >= a + 9 ? 'Verified' : 'Checking'}</span></div>; };
/** Ending: a magnifying glass reads the line, then opens until it fills the frame with the logo. */
const Lens:React.FC = () => { const f = useF(), a = b(34), go = b(37), x = keys(f, [[a,-260],[a + 12,430],[go - 3,1500],[go + 9,960]]), y = 540 + Math.sin((f - a)/9)*22*(1 - tw(f, go - 3, 12)), g = tw(f, go + 5, 15, 0, 1, io), r = 235 + g*1300, m = 1.75, logo = f >= go;
  const line = (c:string) => <Mid><div style={{fontSize:150, fontWeight:700, letterSpacing:-4, color:c, whiteSpace:'pre'}}>Take a closer look.</div></Mid>;
  return <Fill>{!logo && line(C.text)}{!logo && <div style={abs({left:x + 150, top:y + 150, width:250, height:62, borderRadius:31, background:'#E9FBD0', transformOrigin:'0 50%', transform:'rotate(45deg)'})} />}
    <Fill style={{clipPath:`circle(${r}px at ${x}px ${y}px)`, background:`radial-gradient(1500px 1000px at 960px 340px,#E9FFC8,${C.lime} 60%,${C.soft})`}}>{logo ? <Mid><Logo a={go} size={330} color={C.ink} mark={C.ink} /></Mid> : <Fill style={{transformOrigin:`${x}px ${y}px`, transform:`scale(${m})`}}>{line(C.ink)}</Fill>}</Fill>
    {g < 1 && <svg width="1920" height="1080" style={abs({inset:0})}><circle cx={x} cy={y} r={r} fill="none" stroke="#E9FBD0" strokeWidth="26" /></svg>}</Fill>; };
export const V4:React.FC = () => { const f = useF(), n = Math.round(keys(f, [[b(13),0],[b(18),102]], out));
  return <Fill style={{fontFamily:'Outfit', background:C.canvas}}><Shake at={[b(18), b(30)]} amp={18}>
    <Ground bf={BF} /><Iris a={b(4) - 3} b={b(13)}><Ground bf={BF} mode="lime" /></Iris><Iris a={b(20) - 3} b={b(25)}><Ground bf={BF} mode="cream" /></Iris>
    <Shot a={0} b={b(4)} i="cut" o="dive"><Mid><Say t="Just *spotted* this|from Tessera" a={-40} size={160} /><svg width="1920" height="1080" style={abs({inset:0})}><path d="M905 756 C 1080 736, 1300 734, 1465 748" fill="none" stroke={C.lime} strokeWidth="14" strokeLinecap="round" strokeDasharray="570" strokeDashoffset={570*(1 - tw(f, 8, 16, 0, 1, io))} /></svg></Mid></Shot>
    <Shot a={b(4)} b={b(7)} o="panU"><Mid><Say t="There are *live* *quests*|to complete" a={b(4)} size={168} color={C.ink} hi={C.green} /></Mid></Shot>
    <Shot a={b(7)} b={b(13)} i="panU" o="shrink"><Mid style={{gap:30}}><Say t="Each verified activity counts|towards your *potential* *USDC* *reward*" a={b(7)} size={84} color={C.ink} hi={C.green} step={1.7} /><div style={{height:16}} />{[0,1,2].map((i) => <Ticket key={i} i={i} a={b(8 + i)} />)}</Mid></Shot>
    <Shot a={b(13)} b={b(20)} i="dive" o="dive">{Array.from({length:16}, (_, i) => { const t = tw(f, b(18) + rnd(i)*4, 26, .55, 1), an = i/16*6.283 + .2; return f >= b(18) && <Usdc key={i} s={90 + rnd(i + 3)*90} ry={f*9 + i*40} style={{position:'absolute', left:900 + Math.cos(an)*t*1000, top:470 + Math.sin(an)*t*620 + t*t*60}} />; })}
      <Mid><div style={{fontSize:76, fontWeight:600, color:C.mutedD}}>You could get up to</div><div style={{fontSize:440, fontWeight:800, letterSpacing:-16, lineHeight:1.15, fontVariantNumeric:'tabular-nums', padding:'0 30px', transform:`scale(${1 + .13*Math.exp(-Math.max(0, f - b(18))/5)*(f >= b(18) ? 1 : 0)})`, ...clip(LIGHT)}}>${n}</div><div style={{fontSize:76, fontWeight:600, color:C.text}}>in USDC, per user</div></Mid></Shot>
    <Shot a={b(20)} b={b(25)} i="cut" o="panL"><Mid><Say t="Depending on your|*eligible* *presale* *purchase.*" a={b(20)} size={138} color={C.ink} hi={C.mid} /></Mid></Shot>
    <Shot a={b(25)} b={b(30)} i="panL" o="shrink"><Mid><Say t="Not a bad one if you're|already following the|*Tessera* *presale.*" a={b(25)} size={134} step={2} /></Mid></Shot>
    <Shot a={b(30)} b={b(34)} i="slam" o="dive"><Mid><Say t="Understand the|*requirements* first." a={b(30)} size={160} /></Mid></Shot>
    <Shot a={b(34)} b={b(41) + 9} i="cut" o="none" drift={0}><Lens /></Shot>
  </Shake></Fill>; };
