import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {B, C, Caption, Clip, Coin, Corners, Env, Fill, OldFilm, Phone, Postcard, Say, Scene, Shot, TacitMark, Tap, abs, inn, io, out, pop, rnd, tw, useF} from './kit';
export const FRAMES = B(118);
const Mid:React.FC<{children:React.ReactNode; style?:React.CSSProperties}> = ({children, style}) => <Fill style={{alignItems:'center', justifyContent:'center', ...style}}>{children}</Fill>;
const Desk:React.FC = () => <Fill style={{background:'radial-gradient(ellipse at 50% 42%, #4a4843, #1b1a18 75%)'}}><Corners /></Fill>;

const Mary:React.FC = () => { const f = useF(), p = tw(f, 0, 20); return <><Desk /><Mid><div style={{transform:`translateY(${(1 - p)*700}px) rotate(${-3 + (1 - p)*9}deg) scale(${1.1 + f*.0007})`}}><Postcard kind="mary" at={[30, 56, 110, 160, 188]} /></div></Mid></>; };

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
  <Say t="Private money on *Bitcoin* and *Ethereum.*" a={B(4)} size={100} color={C.grey} hi={C.ink} align="center" /></Mid>; };


/** Close on the line Tom should never have put on a postcard. */
const PoorTom:React.FC = () => { const f = useF(); return <><Desk /><Mid><div style={{transform:`translate(${640}px,${-60}px) rotate(-3deg) scale(${2.1 + f*.004})`}}><Postcard kind="mary" a={-99} /></div></Mid><Caption t="Poor Tom." size={196} a={2} /></>; };

/** Phone in the middle: coins go in, then the payment leaves as an envelope. */
const InOut:React.FC = () => { const f = useF(), snd = B(4), up = tw(f, 0, 22), z = tw(f, 8, 26, 0, 1, io), t0 = 22, n = f < t0 ? 0 : f < t0 + 4 ? 1 : f < t0 + 8 ? 2 : 3, sw = tw(f, snd + 4, 5, 0, 1, io), fly = tw(f, snd + 14, 20, 0, 1, inn);
  const amount = (c:number):React.CSSProperties => ({clipPath:`inset(440px ${393 - 43 - c*19.5}px 360px 30px)`, opacity:c ? 1 : 0});
  const Word:React.FC<{t:string; a:number; x:number; size:number}> = ({t, a, x, size}) => <div style={abs({left:x - 400, width:800, top:540 - size*.62, textAlign:'center', fontFamily:'TacitSerif', fontStyle:'italic', fontSize:size, letterSpacing:-size*.035, lineHeight:1.15, color:C.ink, whiteSpace:'pre', opacity:tw(f, a, 6), transform:`translateY(${(1 - tw(f, a, 16))*160}px)`})}>{t}</div>;
  return <Fill style={{background:`radial-gradient(circle at 50% 45%, #FFB04A, ${C.orange} 60%, #E67F06)`}}><Word t="Money" a={2} x={298} size={240} />{f < snd ? <Word t="in." a={6} x={1610} size={400} /> : <Word t="sent." a={snd} x={1610} size={330} />}
    <Phone cx={960} cy={560 + (1 - up)*900} fx={196} fy={426 + z*40} s={1.2 + z*.42} ry={-16 + z*12 + Math.sin(f/24)*3} rx={4 - z*4}><Shot n="deposit-0" /><Shot n="deposit-1" style={amount(n)} /><div style={abs({inset:0, opacity:sw})}><Shot n="send-0" /><Shot n="send-1" /></div><Tap x={70} y={472} a={18} /><Tap x={125} y={254} a={snd + 2} /></Phone>
    {['eth','tac','dai','wsteth','tac','eth','dai','eth'].map((c, i) => { const a = 6 + i*4.5, p = tw(f, a, 24, 0, 1, inn), x0 = [180,1700,420,1500,90,1810,560,1380][i], y0 = [180,240,860,820,560,620,80,120][i]; return f > a - 8 && p < 1 && <div key={i} style={abs({left:x0 + (880 - x0)*p, top:y0 + (560 - y0)*p - Math.sin(Math.PI*p)*120, transform:`scale(${tw(f, a - 8, 10)*(1 - p*.65)}) rotate(${p*200}deg)`})}><Coin n={c} s={170} /></div>; })}
    {f > snd + 8 && <div style={abs({left:960 - 330 + fly*1500, top:560 - 190 - fly*260, transform:`scale(${tw(f, snd + 8, 8)}) rotate(${-6 - fly*16}deg)`, filter:'drop-shadow(0 30px 40px rgba(60,30,0,.45))'})}><Env w={660} /></div>}</Fill>; };

/** Same payment, two views: through binoculars, and from the person who was paid. */
const Views:React.FC = () => { const f = useF(), split = tw(f, B(3.5), 18, 0, 1, io), w = 1920 - split*930, sx = w/2 + Math.sin(f/17)*46, sy = 590 + Math.cos(f/23)*26, R = 300;
  return <Fill style={{background:C.paper}}>
    <div style={abs({left:990, top:0, width:930, height:1080, background:C.paper})}><div style={abs({left:0, right:0, top:84})}><Say t="What *Mary* sees" size={92} color={C.ink} hi={C.orange} align="center" a={B(3.5) + 6} /></div>
      <div style={abs({left:125, top:320, width:680, height:470, background:'#FBF6E8', borderRadius:10, boxShadow:'0 40px 80px rgba(20,20,30,.28)', transform:`translateY(${(1 - tw(f, B(3.5) + 6, 20))*500}px) rotate(3deg)`, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:18})}><Coin n="eth" s={130} /><div style={{fontFamily:'TacitSerif', fontSize:150, lineHeight:1, color:C.ink}}>+1.5 ETH</div><div style={{fontFamily:'Hand', fontSize:38, color:C.grey}}>Just between us. Tom</div></div></div>
    <div style={abs({left:0, top:0, width:w, height:1080, overflow:'hidden', background:'#000'})}>
      <Fill style={{width:w, background:'radial-gradient(circle at 50% 50%, #8a8577, #4b483f)', clipPath:undefined, maskImage:`radial-gradient(circle ${R}px at ${sx - 190}px ${sy}px, #000 96%, transparent 100%), radial-gradient(circle ${R}px at ${sx + 190}px ${sy}px, #000 96%, transparent 100%)`, maskComposite:'add'}}>
        <div style={abs({left:w/2 - 310, top:590 - 183, transform:`rotate(-4deg) scale(${1 + f*.0012})`, filter:'drop-shadow(0 24px 30px rgba(0,0,0,.5))'})}><Env w={620} /></div>
        <div style={abs({left:sx - 500, top:sy, width:1000, height:2, background:'rgba(0,0,0,.45)'})} /><div style={abs({left:sx, top:sy - 220, width:2, height:440, background:'rgba(0,0,0,.45)'})} /></Fill>
      <div style={abs({left:0, right:0, top:84})}><Say t="What *they* see" size={92} align="center" hi={C.orange} /></div>
      {[['Who you paid?', B(2) + 4, -1], ['How much?', B(4.9), 1]].map(([t, a, d], i) => <div key={i} style={abs({left:w/2 - 330 + i*330, width:330, top:920, textAlign:'center', fontFamily:'Type', fontSize:38, color:'#fff', opacity:tw(f, a as number, 6)})}>{t as string}<div style={{color:C.orange, marginTop:8}}>No idea.</div></div>)}</div></Fill>; };

/** Envelopes pass overhead; each leaves a small coin in the pool. */
const Earn:React.FC = () => { const f = useF(), N = 19, step = B(1), cx = 1400, lvl = Math.min(1, f/(B(8)))*.62 + .12;
  return <Fill style={{background:C.ink}}><div style={abs({left:120, top:390})}><Say t="It earns while|it *sits.*" size={170} hi={C.orange} /><div style={{fontFamily:'Sans', fontSize:42, lineHeight:1.35, color:'#B9BAC0', marginTop:34, opacity:tw(f, 22, 14)}}>Each private send leaves a small<br />fee in the pool. Holders share it.</div></div>
    <div style={abs({left:cx - 330, top:400, width:660, height:660, borderRadius:330, border:`10px solid ${C.orange}`, overflow:'hidden', background:'#22242A', transform:`scale(${1 + .02*Math.exp(-(f%step)/5)})`})}>
      <svg width="660" height="660" style={abs({inset:-10})}><path d={`M0 ${660*(1 - lvl)} ${Array.from({length:34}, (_, i) => `L${i*20} ${660*(1 - lvl) + Math.sin(i/2.6 + f/7)*12}`).join(' ')} L660 660L0 660Z`} fill={C.orange} /></svg>
      <div style={abs({inset:0, display:'flex', alignItems:'center', justifyContent:'center'})}><TacitMark size={230} /></div></div>
    {Array.from({length:N}, (_, i) => { const at = (i - 2)*step, x = cx - 110 + (f - at)*15; return <div key={i} style={abs({left:x, top:70 + Math.sin(f/9 + i)*12, transform:`rotate(${Math.sin(f/11 + i*2)*5}deg)`})}><Env w={220} /></div>; })}
    {Array.from({length:N}, (_, i) => { const at = (i - 2)*step, p = tw(f, at, 13, 0, 1, inn); return f >= at && p < 1 && <div key={i} style={abs({left:cx - 35, top:180 + p*(400 + 660*(1 - lvl) - 200)})}><Coin n="eth" s={70} /></div>; })}</Fill>; };

/** The 1903 men again, in Tacit's colour: same hands, nothing to read. */
const Again:React.FC<{src:string; t:string; x?:number}> = ({src, t, x}) => { const f = useF(); return <><Clip src={src} z={[1.2, 1.5]} x={x} /><Fill style={{background:C.orange, mixBlendMode:'multiply'}} /><Fill style={{background:'linear-gradient(0deg, rgba(40,18,0,.75), transparent 50%)'}} />
  <div style={abs({right:130, top:90, transform:`rotate(${7 + f*.1}deg) scale(${1.5 - .5*tw(f, 0, 9)})`, filter:'drop-shadow(0 20px 30px rgba(40,15,0,.5))'})}><Env w={430} /></div><div style={abs({left:120, bottom:60})}><Say t={t} size={230} a={0} step={1.5} /></div></>; };

const Tear:React.FC = () => { const f = useF(), r = B(2.5), p = tw(f, r, 26, 0, 1, io), knock = f >= r ? Math.exp(-(f - r)*.35)*18*Math.cos((f - r)*2.4) : 0, inn2 = tw(f, 0, 14);
  const edge = Array.from({length:15}, (_, i) => `${50 + (i%2 ? 1.6 : -1.6) + (rnd(i) - .5)*2}% ${i/14*100}%`), L = `polygon(0 0, ${edge.join(',')}, 0 100%)`, R = `polygon(100% 0, ${edge.join(',')}, 100% 100%)`;
  return <Fill style={{background:`radial-gradient(circle at 50% 45%, #FFB04A, ${C.orange} 60%, #E67F06)`}}><Mid><div style={{opacity:tw(f, r + 2, 8), transform:`scale(${.9 + p*.1})`}}><Say t="Stop sending|*postcards.*" size={300} color={C.ink} align="center" a={-99} /></div></Mid>
    <Mid style={{transform:`translateX(${knock}px)`}}><div style={{position:'relative', width:1180, height:740, transform:`scale(${1.5 - inn2*.3 + Math.min(f, r)*.0012}) rotate(-3deg)`}}>
      {[L, R].map((c, i) => { const d = i ? 1 : -1; return <div key={i} style={abs({inset:0, clipPath:c, transform:`translate(${d*p*1150}px,${p*p*520}px) rotate(${d*p*38}deg)`})}><Postcard kind="crypto" a={-99} /></div>; })}</div></Mid></Fill>; };

const End:React.FC = () => { const f = useF(); return <><Paper />
  {Array.from({length:16}, (_, i) => { const side = i%2, sp = 4 + rnd(i + 3)*3.5, y = ((rnd(i)*1500 + f*sp)%1500) - 250, w = 190 + rnd(i + 9)*150; return <div key={i} style={abs({left:side ? 1490 + rnd(i + 20)*270 : -40 + rnd(i + 20)*270, top:y, transform:`rotate(${(rnd(i + 5) - .5)*50 + Math.sin(f/20 + i)*9}deg)`, filter:'drop-shadow(0 14px 18px rgba(20,20,30,.22))'})}><Env w={w} /></div>; })}
  <Mid style={{flexDirection:'column', gap:44, paddingBottom:40}}><div style={{display:'flex', alignItems:'center', transform:`scale(${(.8 + .2*pop(f, 0))*(1 + .03*Math.exp(-(f%B(2))/5))})`}}><TacitMark size={230} /><div style={{fontFamily:'TacitSerif', fontStyle:'italic', fontSize:260, lineHeight:1.15, letterSpacing:-8, color:C.ink, paddingLeft:40}}>tacit</div></div>
  <Say t="The *envelope* for your money." a={8} size={92} color={C.grey} hi={C.orange} align="center" />
  <div style={{fontFamily:'Sans', fontSize:50, color:C.card, background:C.ink, borderRadius:22, padding:'22px 56px 27px', opacity:tw(f, B(3), 10), transform:`translateY(${(1 - tw(f, B(3), 18))*40}px)`}}>tacit.finance</div></Mid>
  <div style={abs({left:0, right:0, bottom:44, textAlign:'center'})}><span style={{fontFamily:'Sans', fontSize:27, color:C.grey, background:C.paper, borderRadius:12, padding:'8px 22px', opacity:tw(f, B(4), 16)}}>Money going in or out of the pool still shows on-chain. Crypto is risky. Not financial advice.</span></div></>; };

const Reveal:React.FC = () => { const f = useF(), r = tw(f, 0, 20, 0, 1, io); return <Fill style={{clipPath:`circle(${105 + r*1300}px at 960px 793px)`}}><Paper /><Intro /></Fill>; };

/** Scene numbers are beats; the voice lines in mix.py are placed on the same beats. */
export const Film:React.FC = () => <Fill style={{background:'#000'}}>
  <Scene a={0} b={64}><OldFilm>
    <Scene a={0} b={8}><Clip src="clips/mailbox.mp4" x={45} /><Caption t="In 1903, a postcard|cost a *penny* to send." size={158} /><div style={abs({right:60, top:50, fontFamily:'Sans', fontSize:24, color:'rgba(255,255,255,.75)'})}>Real footage, 1903 · Library of Congress</div></Scene>
    <Scene a={8} b={21}><Mary /></Scene>
    <Scene a={21} b={26}><Clip src="clips/stamp.mp4" x={45} y={45} /><Caption t="The man who *stamped* it|could read it." a={8} /></Scene>
    <Scene a={26} b={30}><Clip src="clips/route.mp4" x={45} /><Caption t="So could the man|who *sorted* it." a={2} /></Scene>
    <Scene a={30} b={33}><Clip src="clips/leave.mp4" x={40} y={40} /><Caption t="And the man|who *carried* it." a={0} step={2} /></Scene>
    <Scene a={33} b={35.5}><PoorTom /></Scene>
    <Scene a={35.5} b={40}><Clip src="clips/sort.mp4" z={[1.12, 1.03]} /><Caption t="That’s why people|use *envelopes.*" a={2} /></Scene>
    <Scene a={40} b={47}><Crypto /></Scene>
    <Scene a={47} b={49}><Clip src="stock/photog.mp4" from={36} z={[1.1, 1.3]} x={80} /><Caption t="What you own." size={196} a={0} /></Scene>
    <Scene a={49} b={51}><Clip src="stock/binoc.mp4" z={[1.1, 1.3]} x={45} y={25} /><Caption t="Who you paid." size={196} a={-6} /></Scene>
    <Scene a={51} b={54}><Clip src="stock/hand.mp4" z={[1.05, 1.2]} /><Caption t="*Anyone* can look." size={196} a={0} /></Scene>
    <Scene a={54} b={56}><Clip src="stock/blinds.mp4" z={[1.25, 1.6]} x={33} y={62} /><Corners /></Scene>
    <Scene a={56} b={64}><Envelope /></Scene>
  </OldFilm></Scene>
  <Scene a={63} b={70}><Reveal /></Scene>
  <Scene a={70} b={76.5}><InOut /></Scene>
  <Scene a={76.5} b={84}><Views /></Scene>
  <Scene a={84} b={92}><Earn /></Scene>
  <Scene a={92} b={101}><OldFilm>
    <Scene a={0} b={2}><Again src="clips/stamp.mp4" t="Stamped." /></Scene>
    <Scene a={2} b={4}><Again src="clips/route.mp4" t="Sorted." /></Scene>
    <Scene a={4} b={6}><Again src="clips/leave.mp4" t="Carried." x={35} /></Scene>
    <Scene a={6} b={9}><Again src="clips/sort.mp4" t="Still *private.*" /></Scene>
  </OldFilm></Scene>
  <Scene a={101} b={106}><Tear /></Scene>
  <Scene a={106} b={119}><End /></Scene>
</Fill>;
