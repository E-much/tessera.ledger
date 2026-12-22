import React from 'react';
import {C, Fill, Mid, Shot, Iris, Ground, Say, Coin, Check, Stamp, Shake, End, Mark, abs, keys, pop, rnd, tw, useF, io} from './kit';
// 90 BPM: one beat = 20 frames
const BF = 20, b = (n:number) => Math.round(n*BF);
export const V3_FRAMES = b(41);
const PAPER = '#ECE7D8';
/** Black bar that sweeps over text; `off` peels it away again. */
const Bar:React.FC<{a:number; off?:number; children:React.ReactNode; color?:string; pad?:string}> = ({a, off = 1e9, children, color = '#000', pad = '0 .14em'}) => { const f = useF(), p = tw(f, a, 9, 0, 1, io), q = tw(f, off, 11, 0, 1, io); return <span style={{position:'relative', display:'inline-block', padding:pad}}>{children}<span style={abs({top:'8%', bottom:'4%', left:`${q*100}%`, width:`${p*(1-q)*100}%`, background:color})} /></span>; };
const mono:React.CSSProperties = {fontFamily:'Mono', fontWeight:700};
const Hud:React.FC = () => { const f = useF(), t = `${String(Math.floor(f/30)).padStart(2,'0')}:${String(f%30).padStart(2,'0')}`; return <Fill style={{...mono, fontSize:28, color:C.lime}}>
  {[[60,60,0],[1860,60,90],[1860,1020,180],[60,1020,270]].map(([x, y, r], i) => <svg key={i} style={abs({left:x, top:y, overflow:'visible'})} width="1" height="1"><path d="M0 60 V0 H60" fill="none" stroke={C.lime} strokeWidth="4" transform={`rotate(${r})`} /></svg>)}
  <div style={abs({left:100, top:88})}>FILE 001</div><div style={abs({right:100, top:88, display:'flex', gap:16, alignItems:'center'})}><span style={{width:18, height:18, borderRadius:9, background:C.redD, opacity:f%30 < 18 ? 1 : .15}} />{t}</div></Fill>; };

const Field:React.FC<{a:number; k:string; w:number; v?:string}> = ({a, k, w, v}) => { const f = useF(); return <div style={{display:'flex', alignItems:'center', fontSize:54, height:104, borderBottom:'3px solid #CFC8B2', color:C.ink, ...mono}}><span style={{width:400, color:'#76715F'}}>{k}</span>{v ? <span style={{background:C.lime, padding:'4px 26px', transform:`scale(${pop(f, a, 11)})`}}>{v}</span> : <span style={{height:62, width:w*tw(f, a, 10, 0, 1, io), background:'#111'}} />}</div>; };
const Folder:React.FC = () => { const f = useF(), a = b(8), drop = tw(f, a - 2, 9, 0, 1, io), open = tw(f, b(12) - 6, 20, 0, 1, io), z = keys(f, [[b(12)-6,1],[b(13.5),1.04],[b(17),1.08]]);
  return <Mid style={{perspective:2400}}><div style={{position:'relative', width:1240, height:800, transformStyle:'preserve-3d', transform:`translateY(${(1-drop)*-1100 + open*60}px) scale(${z}) rotateX(${20 - 14*open}deg) rotateZ(${-5 + 5*open}deg)`}}>
    <div style={abs({inset:0, background:'#A8BD7C', borderRadius:22})} /><div style={abs({left:40, top:-62, width:400, height:90, background:'#A8BD7C', borderRadius:'22px 22px 0 0'})} />
    <div style={abs({left:40, right:40, top:24, bottom:30, background:PAPER, padding:'48px 64px', boxSizing:'border-box', opacity:f < b(12) - 6 ? 0 : 1})}><div style={{...mono, fontSize:64, color:C.ink, marginBottom:26}}>CLASSIFIED FILE 001</div>
      <Field k="COMPANY" w={560} a={b(12.5)} /><Field k="SECTOR" w={380} a={b(12.8)} /><Field k="FOUNDED" w={250} a={b(13.1)} /><Field k="REVEAL" w={460} a={b(13.4)} /><Field k="QUESTS" w={0} v="LIVE" a={b(14)} /></div>
    <div style={abs({inset:0, transformOrigin:'50% 0%', transform:`rotateX(${open*172}deg)`, background:`linear-gradient(160deg,${C.lime},#B4D886)`, borderRadius:22, backfaceVisibility:'hidden', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'flex-start', paddingTop:90, boxSizing:'border-box', gap:34, boxShadow:'0 50px 120px rgba(0,0,0,.6)'})}><Mark size={210} color={C.ink} /><div style={{...mono, fontSize:72, color:C.ink}}>FILE 001</div><Stamp t="CLASSIFIED" a={b(9)} size={118} font="Mono" style={{position:'absolute', top:530}} /></div></div></Mid>; };
/** The hidden company: a hex token whose face never resolves. */
const Wrapped:React.FC<{a:number}> = ({a}) => { const f = useF(), hex = 'polygon(50% 0,93.3% 25%,93.3% 75%,50% 100%,6.7% 75%,6.7% 25%)', p = pop(f, a, 13); return <div style={{width:520, height:520, position:'relative', transform:`perspective(1500px) rotateY(${Math.sin(f/22)*26}deg) scale(${p})`}}><div style={abs({inset:0, clipPath:hex, background:'#7DB548'})} /><div style={abs({inset:34, clipPath:hex, background:C.lime})}>
  {Array.from({length:81}, (_, i) => <div key={i} style={abs({left:110 + (i%9)*26, top:110 + Math.floor(i/9)*26, width:26, height:26, background:C.ink, opacity:rnd(i + Math.floor(f/4)*81) > .5 ? 1 : .15})} />)}</div></div>; };
const Mission:React.FC<{a:number; n:string; t:string}> = ({a, n, t}) => { const f = useF(), p = tw(f, a, 13); return <div style={{width:1420, height:190, display:'flex', alignItems:'center', gap:52, padding:'0 56px', boxSizing:'border-box', background:'#12160E', border:'3px solid #3B4A2B', borderRadius:22, opacity:tw(f, a, 5), transform:`translateX(${(1-p)*900}px)`}}><span style={{...mono, fontSize:60, color:C.lime}}>{n}</span><span style={{flex:1, fontSize:80, fontWeight:700, color:C.text, letterSpacing:-2}}>{t}</span><Check a={a + BF*.75} size={104} /></div>; };

export const V3:React.FC = () => { const f = useF();
  return <Fill style={{fontFamily:'Outfit', background:C.canvas}}><Shake at={[b(8) + 7, b(9) + 5, b(30), b(34)]} amp={18}>
    <Ground bf={BF} mode="black" /><Iris a={b(34) - 4} b={b(35) - 5 + BF}><Ground bf={BF} mode="black" /></Iris>
    <Shot a={0} b={b(4)} i="cut" o="none"><Mid><Say t="Some opportunities are|worth *paying* *attention* *to*" a={-40} size={132} /></Mid></Shot>
    <Shot a={b(4)} b={b(8)} i="cut" o="dive"><Mid><div style={{fontSize:140, fontWeight:700, color:C.text, letterSpacing:-3.6, textAlign:'center', lineHeight:1.2}}>before the <Bar a={b(5)} color={C.lime}>name</Bar><br />is even <span style={{color:C.lime}}>revealed.</span></div></Mid></Shot>
    <Shot a={b(8) - 2} b={b(17)} i="none" o="dive" drift={.02}><Folder /></Shot>
    <Shot a={b(17)} b={b(21)} i="dive" o="panL"><div style={abs({left:150, top:280})}><Wrapped a={b(17)} /></div><div style={abs({left:790, top:330})}><Say align="left" t="The next company|is still *under* *wraps.*" a={b(17)} size={122} />{f >= b(19) && <Say align="left" t="The early missions are already open." a={b(19)} size={60} weight={600} color={C.mutedD} step={1.6} />}</div></Shot>
    <Shot a={b(21)} b={b(26)} i="panL" o="shrink"><Mid style={{gap:36}}><Mission a={b(21)} n="01" t="Explore the quests" /><Mission a={b(22)} n="02" t="Take part" /><Mission a={b(23)} n="03" t="Follow the story" /></Mid></Shot>
    <Shot a={b(26)} b={b(30)} i="dive" o="shrink"><Mid style={{gap:60}}><div style={{display:'flex', gap:90}}>{[-1,0,1].map((i) => <Coin key={i} size={i ? 260 : 340} q={!i} logo={i < 0 ? 'openai' : i ? 'kalshi' : undefined} ry={keys(f, [[b(26),-400 + i*60],[b(28),0],[b(30),20]])} rx={6} style={{alignSelf:'center'}} />)}</div><Say t="Private-market exposure, onchain,|through *T-Tokens.*" a={b(26) + 6} size={100} /></Mid></Shot>
    <Shot a={b(30)} b={b(34)} i="slam" o="none"><Mid><div style={{fontSize:132, fontWeight:700, color:C.text, letterSpacing:-3.4, textAlign:'center', lineHeight:1.25}}>The <Bar a={b(31)} color={C.lime}>identity</Bar><br />is still classified.</div></Mid></Shot>
    <Shot a={b(34)} b={b(37)} i="cut" o="dive"><Mid><div style={{fontSize:124, fontWeight:700, color:C.text, letterSpacing:-3.2, textAlign:'center', lineHeight:1.25}}>The opportunity to get<br />involved in the <Bar a={0} off={b(34) + 9} color={C.lime}><span style={{color:C.lime}}>quests</span></Bar><br />isn't.</div></Mid></Shot>
    <Hud />
    {f >= b(37) && <Fill><Ground bf={BF} /></Fill>}
    <Shot a={b(37)} b={b(41) + 9} i="cut" o="none" drift={.03}><End a={b(37) - 14} bf={BF*.6} line="Take a look *before* *the* *reveal.*" url="tessera.pe/home" note="Not financial advice. Restricted in the U.S., the U.K. and other excluded regions." /></Shot>
  </Shake></Fill>; };
