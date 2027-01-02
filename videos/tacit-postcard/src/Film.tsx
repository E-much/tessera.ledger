import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {B, C, Caption, Clip, Corners, Fill, OldFilm, Phone, Postcard, Say, Scene, Shot, TacitMark, Tap, abs, inn, io, out, pop, rnd, tw, useF} from './kit';
export const FRAMES = 1800;
const Mid:React.FC<{children:React.ReactNode; style?:React.CSSProperties}> = ({children, style}) => <Fill style={{alignItems:'center', justifyContent:'center', ...style}}>{children}</Fill>;
const Desk:React.FC = () => <Fill style={{background:'radial-gradient(ellipse at 50% 42%, #4a4843, #1b1a18 75%)'}}><Corners /></Fill>;

const Mary:React.FC = () => { const f = useF(), p = tw(f, 0, 20); return <><Desk /><Mid><div style={{transform:`translateY(${(1 - p)*700}px) rotate(${-3 + (1 - p)*9}deg) scale(${1.1 + f*.0007})`}}><Postcard kind="mary" a={6} /></div></Mid></>; };

/** The same postcard, now carrying a crypto payment. */
const Crypto:React.FC = () => { const f = useF(), p = tw(f, 0, 20), z = tw(f, B(4), 28, 0, 1, io);
  return <><Desk /><Mid><div style={{transform:`translate(${-60 + z*240}px,${130 - z*80}px) rotate(${3 - z*3}deg) scale(${(.94 + z*.31)*(1.25 - .25*p)})`, opacity:tw(f, 0, 5)}}><Postcard kind="crypto" a={8} /></div></Mid>
    <Fill style={{background:'linear-gradient(180deg, rgba(0,0,0,.86), rgba(0,0,0,.5) 17%, transparent 30%)', opacity:1 - z}} /><div style={abs({left:0, right:0, top:62, opacity:1 - z})}><Say t="Today, most crypto is *still* a postcard." size={126} align="center" /></div>
    <div style={abs({left:40, bottom:30, fontFamily:'Sans', fontSize:24, color:'rgba(255,255,255,.6)'})}>Example payment</div></>; };

/** Card drops into an envelope, the flap folds, Tacit's mark seals it. */
const Envelope:React.FC = () => { const f = useF(), drop = tw(f, B(1), 24, 0, 1, io), flap = tw(f, B(3), 14, 0, 1, io), seal = B(5), sp = tw(f, seal - 5, 5, 0, 1, inn), W = 1120, H = 660, shut = flap > .5;
  const paper = '#E9DFC6', knock = f >= seal ? Math.exp(-(f - seal)*.4)*16*Math.cos((f - seal)*2.6) : 0;
  return <><Desk /><Mid style={{transform:`translateY(${200 + knock}px)`}}><div style={{position:'relative', width:W, height:H}}>
    <div style={abs({inset:0, background:'#CDBF9F', borderRadius:10, boxShadow:'0 50px 110px rgba(0,0,0,.55)'})} />
    {!shut && <svg width={W} height={H*.33} viewBox="0 0 100 100" preserveAspectRatio="none" style={abs({left:0, bottom:H, transformOrigin:'50% 100%', transform:`scaleY(${1 - flap*2})`})}><path d="M0 100L50 4L100 100Z" fill="#D8CBAC" /></svg>}
    <div style={abs({left:50, top:-620 + drop*640, transformOrigin:'0 0', transform:'scale(.865)', clipPath:`inset(-200px -200px ${drop > .9 ? 20 : 0}px -200px)`})}><Postcard kind="crypto" a={-99} /></div>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={abs({inset:0})}><path d={`M0 0L${W*.53} ${H*.58}L0 ${H}Z`} fill="#DDD0B2" /><path d={`M${W} 0L${W*.47} ${H*.58}L${W} ${H}Z`} fill="#DDD0B2" /><path d={`M0 ${H}L${W/2} ${H*.42}L${W} ${H}Z`} fill={paper} stroke="#C4B592" strokeWidth="2" /></svg>
    {shut && <svg width={W} height={H*.62} viewBox="0 0 100 100" preserveAspectRatio="none" style={abs({left:0, top:0, transformOrigin:'50% 0', transform:`scaleY(${flap*2 - 1})`, filter:'drop-shadow(0 8px 10px rgba(0,0,0,.28))'})}><path d="M0 0L50 97L100 0Z" fill="#EFE6CF" /></svg>}
    {f >= seal - 5 && <div style={abs({left:W/2 - 105, top:H*.58 - 105, transform:`scale(${2.6 - 1.6*sp})`, opacity:sp, filter:'drop-shadow(0 10px 14px rgba(0,0,0,.45))'})}><TacitMark size={210} /></div>}
  </div></Mid>
    <Fill style={{background:'linear-gradient(180deg, rgba(0,0,0,.8), rgba(0,0,0,.4) 18%, transparent 32%)', opacity:tw(f, 30, 12)}} /><div style={abs({left:0, right:0, top:60})}><Say t="Your money needs an *envelope* too." size={126} align="center" a={34} /></div></>; };

const Paper:React.FC = () => { const f = useCurrentFrame(); return <Fill style={{background:C.paper}}>{Array.from({length:150}, (_, i) => <div key={i} style={abs({left:rnd(i)*1920, top:rnd(i + 400)*1080, fontFamily:'Type', fontSize:20, color:C.ink, opacity:.05 + .09*(.5 + .5*Math.sin(f/16 + i))})}>{'/+:|%#'[i%6]}</div>)}</Fill>; };

const Intro:React.FC = () => { const f = useF(), w = tw(f, B(1) + 8, 20, 0, 1, io); return <Mid style={{flexDirection:'column', gap:36}}>
  <div style={{display:'flex', alignItems:'center'}}><TacitMark size={210} style={{transform:`translateY(${(1 - tw(f, 10, 20, 0, 1, io))*326}px)`}} /><div style={{width:w*430, overflow:'hidden'}}><div style={{fontFamily:'TacitSerif', fontStyle:'italic', fontSize:230, lineHeight:1.15, letterSpacing:-7, color:C.ink, paddingLeft:38}}>tacit</div></div></div>
  <Say t="Private money on *Bitcoin* and *Ethereum.*" a={B(3)} size={100} color={C.grey} hi={C.ink} align="center" /></Mid>; };

const k = (f:number, a:number, x:number, y:number, d = 30) => tw(f, a, d, x, y, io);
/** One continuous phone shot through deposit, send and earn. y values are screenshot y + 50 for the status bar. */
const App:React.FC = () => { const f = useF(), d1 = B(4), snd = B(12), s1 = B(16), e0 = B(24);
  const enter = tw(f, 0, 30), lift = tw(f, B(34) - 10, 10, 0, 1, inn);
  // camera: whole phone, amount box, whole phone, recipient, earnings rows
  const cam = (v:number[]) => v[0] + k(f, d1, 0, v[1] - v[0]) + k(f, snd - 20, 0, v[2] - v[1]) + k(f, s1, 0, v[3] - v[2]) + k(f, e0 - 6, 0, v[4] - v[3]);
  const s = cam([1.12, 2.25, 1.12, 2.15, 2.2])*(1 + .018*Math.sin(f/38)), fx = cam([196, 196, 196, 196, 196]), fy = cam([426, 440, 426, 560, 625]), ry = cam([-13, -5, -11, -5, -5]) + Math.sin(f/50)*1.5;
  const t0 = B(6), n = f < t0 ? 0 : f < t0 + 5 ? 1 : f < t0 + 9 ? 2 : 3, m0 = B(18), m = f < m0 ? 0 : f < m0 + 5 ? 1 : f < m0 + 9 ? 2 : 3;
  const sw = tw(f, snd + 8, 6, 0, 1, io)*(1 - tw(f, e0, 6, 0, 1, io));
  const amount = (c:number):React.CSSProperties => ({clipPath:`inset(440px ${393 - 43 - c*19.5}px 360px 30px)`, opacity:c ? 1 : 0});
  const T:React.FC<{a:number; b:number; t:string; sub:string}> = ({a, b, t, sub}) => { const o = 1 - tw(f, B(b) - 8, 8, 0, 1, inn); return f < B(a) || f >= B(b) ? null : <div style={abs({left:120, top:0, height:1080, width:900, display:'flex', flexDirection:'column', justifyContent:'center', gap:34, opacity:o, transform:`translateY(${(o - 1)*40}px)`})}>
    <Say t={t} a={B(a) + 6} size={164} color={C.ink} hi={C.orange} /><div style={{fontFamily:'Sans', fontSize:42, lineHeight:1.35, color:C.grey, opacity:tw(f, B(a) + 20, 16), transform:`translateY(${(1 - tw(f, B(a) + 20, 16))*20}px)`}}>{sub.split('|').map((x, i) => <div key={i}>{x}</div>)}</div></div>; };
  return <><Fill style={{transform:`translateY(${(1 - enter)*900 - lift*1300}px)`}}><Phone cx={1400} cy={540} fx={fx} fy={fy} s={s} ry={ry + (1 - enter)*-24}>
      <Shot n="deposit-0" /><Shot n="deposit-1" style={amount(n)} />
      <div style={abs({inset:0, opacity:sw})}><Shot n="send-0" /><Shot n="send-1" style={amount(m)} /></div>
      <Tap x={70} y={472} a={B(5) + 6} /><Tap x={125} y={254} a={snd + 5} /><Tap x={70} y={472} a={B(17) + 6} />
      {f > e0 + 8 && <div style={abs({left:22, top:565, width:349, height:36, borderRadius:8, border:`2px solid ${C.orange}`, opacity:tw(f, B(26), 10)})} />}
    </Phone></Fill>
    <Fill style={{background:`linear-gradient(90deg, ${C.paper} 46%, rgba(230,230,228,0) 55%)`}} />
    <T a={0} b={12} t="Put your|money *in.*" sub="The app is called Starfish.|It takes ETH, TAC, DAI or wstETH." />
    <T a={12} b={24} t="Send it|*privately.*" sub="People can’t read who you|paid or how much." />
    <T a={24} b={34} t="Earn while|it *sits.*" sub="Private sends leave a small fee|in the pool. Holders share it." /></>; };

const End:React.FC = () => { const f = useF(); return <><Mid style={{flexDirection:'column', gap:40, paddingBottom:50, transform:`scale(${1 + f*.00022})`}}>
  <TacitMark size={170} style={{transform:`scale(${pop(f, 2)*(1 + .05*Math.exp(-(f%B(2))/5))})`}} />
  <Say t="Stop sending *postcards.*" a={8} size={210} color={C.ink} hi={C.orange} align="center" />
  <div style={{fontFamily:'Sans', fontSize:46, color:C.card, background:C.ink, borderRadius:22, padding:'22px 54px 26px', opacity:tw(f, B(3), 10), transform:`translateY(${(1 - tw(f, B(3), 18))*40}px)`}}>tacit.finance</div></Mid>
  <div style={abs({left:0, right:0, bottom:58, textAlign:'center', fontFamily:'Sans', fontSize:27, color:C.grey, opacity:tw(f, B(4), 16)})}>Money going in or out of the pool still shows on-chain. Crypto is risky. Not financial advice.</div></>; };

const Colour:React.FC = () => { const f = useF(), r = tw(f, 0, 20, 0, 1, io); return <Fill style={{clipPath:`circle(${105 + r*1300}px at 960px 793px)`}}><Paper /><Scene a={0} b={7}><Intro /></Scene><Scene a={7} b={41}><App /></Scene><Scene a={41} b={59}><End /></Scene></Fill>; };

export const Film:React.FC = () => <Fill style={{background:'#000'}}>
  <Scene a={0} b={64}><OldFilm>
    <Scene a={0} b={8}><Clip src="clips/mailbox.mp4" x={45} /><Caption t="In 1903, a postcard|cost a *penny* to send." size={158} /><div style={abs({right:60, top:50, fontFamily:'Sans', fontSize:24, color:'rgba(255,255,255,.75)'})}>Real footage, 1903 · Library of Congress</div></Scene>
    <Scene a={8} b={16}><Mary /></Scene>
    <Scene a={16} b={20}><Clip src="clips/stamp.mp4" x={45} y={45} /><Caption t="The man who stamped it" /></Scene>
    <Scene a={20} b={24}><Clip src="clips/route.mp4" x={45} /><Caption t="The man who sorted it" /></Scene>
    <Scene a={24} b={28}><Clip src="clips/leave.mp4" x={40} y={40} /><Caption t="The man who carried it" /></Scene>
    <Scene a={28} b={34}><Clip src="stock/blinds.mp4" x={40} /><Caption t="*All* of them could read it." size={172} /></Scene>
    <Scene a={34} b={40}><Clip src="clips/sort.mp4" z={[1.12, 1.03]} /><Caption t="So people put their secrets|in *envelopes.*" size={150} /></Scene>
    <Scene a={40} b={48}><Crypto /></Scene>
    <Scene a={48} b={50}><Clip src="stock/photog.mp4" from={36} z={[1.1, 1.3]} x={80} /><Caption t="What you own." size={196} a={1} /></Scene>
    <Scene a={50} b={52}><Clip src="stock/binoc.mp4" z={[1.1, 1.3]} x={45} y={25} /><Caption t="Who you paid." size={196} a={1} /></Scene>
    <Scene a={52} b={56}><Clip src="stock/hand.mp4" z={[1.05, 1.2]} /><Caption t="*Anyone* can look." size={196} a={1} /></Scene>
    <Scene a={56} b={64}><Envelope /></Scene>
  </OldFilm></Scene>
  <Scene a={63} b={122}><Colour /></Scene>
</Fill>;
