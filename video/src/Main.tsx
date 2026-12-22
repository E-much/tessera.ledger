import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {C, Center, Check, Coin, Eyebrow, Fill, Ground, Line, OVER, Rim, Rings, Show, W, Wordmark, at, io, len, loadFonts, out, pop, rgba, sc, scenes, tw, FPS} from './kit';
loadFonts();
const abs = (s:React.CSSProperties):React.CSSProperties => ({position:'absolute', ...s});

const Hook = () => {
  const f = useCurrentFrame(); const k = 'hook';
  const a = at(k,'two'), b = at(k,'it'), y = at(k,'twenty',0), c = at(k,'for'), m = at(k,'most');
  const n = tw(f, b, y + 26 - b, 0, 24, io); const z = tw(f, 4, 60, 2.5, 1, io);
  return <>
    <Show to={c - 2}>
      <Center>
        <div style={{transform:`scale(${z})`, textAlign:'center', marginTop:-40}}>
          <div style={{fontSize:150, height:170}}><W at={2} d={24} dy={0} style={{fontWeight:800, letterSpacing:-5}}>SpaceX</W></div>
          <div style={{opacity:tw(f,a-6,14), fontSize:330, fontWeight:800, letterSpacing:-14, lineHeight:1, color:n > 23.9 ? C.lime : C.text, fontVariantNumeric:'tabular-nums'}}>{2002 + Math.floor(n + .001)}</div>
        </div>
        <div style={abs({bottom:210, display:'flex', gap:22, alignItems:'flex-end', opacity:tw(f,a+6,14)})}>
          {Array.from({length:25}).map((_, i) => <div key={i} style={{width:7, borderRadius:9, height:i % 24 === 0 ? 58 : 30, background:i <= n ? C.lime : rgba(C.text,.2)}} />)}
        </div>
        <div style={abs({bottom:140, width:760, display:'flex', justifyContent:'space-between', fontSize:28, fontWeight:600, color:C.text})}>
          <span style={{opacity:tw(f,a+8,14)}}>Founded</span><span style={{opacity:tw(f,y+18,12)}}>Listed</span></div>
      </Center>
    </Show>
    <Show from={c - 2}>
      <Center style={{gap:26}}>
        <div style={{transform:`scale(${tw(f,c,34,1.5,1)})`}}><Line t="24 years." at={c} gap={6} size={280} hi={{0:C.lime}} /></div>
        <Line t="Most people could only watch." at={m} gap={7} size={84} weight={600} />
      </Center>
    </Show>
  </>;
};

const Problem = () => {
  const f = useCurrentFrame(); const k = 'problem';
  const a = at(k,"that's"), s = at(k,'shares'), u = at(k,'united'), g = at(k,'getting');
  const cam = tw(f, u - 22, 30, 0, 1, io) + tw(f, g - 16, 30, 0, 1, io);
  const card = (i:number, head:string, body:React.ReactNode) => { const d = i - cam; return (
    <div key={i} style={abs({left:'50%', top:'50%', transform:`translate(-50%,-50%) perspective(1800px) translateX(${d*1180}px) translateZ(${-Math.abs(d)*420}px) rotateY(${-d*24}deg) scale(${tw(f,s-14+i*4,24,.8,1)})`, opacity:tw(f,s-14+i*4,18)*(1 - Math.min(.65, Math.abs(d)*.6)), zIndex:10 - Math.round(Math.abs(d)*3)})}>
      <Rim w={1120} h={620} hot={1 - Math.min(.7, Math.abs(d)*.7)}><div style={{padding:'64px 72px', height:'100%', boxSizing:'border-box', display:'flex', flexDirection:'column'}}>
        <div style={{fontSize:26, fontWeight:700, letterSpacing:2.2, color:C.lime, textTransform:'uppercase'}}>{head}</div>{body}</div></Rim></div>); };
  const row = (t:string, fr:number) => { const p = pop(f,fr,15); return <div key={t} style={{display:'flex', alignItems:'center', gap:30, fontSize:76, fontWeight:800, letterSpacing:-2, color:C.text, opacity:Math.min(1,p), transform:`translateX(${(1-p)*-50}px)`}}><i style={{width:22, height:22, borderRadius:22, background:C.lime}} />{t}</div>; };
  return <>
    <Show to={s - 8}><Center><Line t="That's how private markets work." at={a} gap={6} size={112} hi={{2:C.lime,3:C.lime}} /></Center></Show>
    {f > s - 16 && <Fill>
      {card(0, 'Who holds the shares', <div style={{flex:1, display:'flex', flexDirection:'column', justifyContent:'center', gap:26}}>{row('Founders',at(k,'founders'))}{row('Staff',at(k,'staff'))}{row('Big funds',at(k,'big'))}</div>)}
      {card(1, 'US private deals', <div style={{flex:1, display:'flex', flexDirection:'column', justifyContent:'center', gap:22}}>
        <div style={{fontSize:104, fontWeight:800, letterSpacing:-3.5, lineHeight:1.02, color:C.text}}>Mostly for<br/><span style={{color:C.lime}}>accredited investors</span></div>
        <div style={{fontSize:36, fontWeight:500, color:C.mutedD, opacity:tw(f,at(k,'accredited'),14)}}>People who meet income, wealth or licence tests</div></div>)}
      {card(2, 'Getting out', <div style={{flex:1, display:'flex', flexDirection:'column', justifyContent:'center', gap:40}}>
        <div style={{fontSize:124, fontWeight:800, letterSpacing:-4, color:C.text}}>Can take years</div>
        <div style={{height:18, borderRadius:20, background:rgba(C.text,.12)}}><div style={{height:'100%', width:`${tw(f,g,70,2,34,Easing.out(Easing.quad))}%`, borderRadius:20, background:C.lime}} /></div>
      </div>)}
    </Fill>}
  </>;
};

const Cursor:React.FC<{x:number;y:number;s?:number}> = ({x,y,s = 1}) => <svg width="92" height="92" viewBox="0 0 46 46" style={abs({left:x, top:y, opacity:1, transform:`scale(${s*.8})`, transformOrigin:'20% 15%', filter:`drop-shadow(5px 8px 0 ${C.green})`})}><path d="M9 5 L37 21 L24 24.5 L17.5 37 Z" fill={C.lime} stroke={C.lime} strokeWidth="4" strokeLinejoin="round" /></svg>;
const Intro = () => {
  const f = useCurrentFrame(); const k = 'intro';
  const turns = at(k,'it'), tok = at(k,'tokens'), called = at(k,"they're");
  const beam = tw(f, 0, 26);
  return <>
    <Show to={turns - 4}>
      <Fill style={{opacity:beam, background:`radial-gradient(520px 1100px at 50% 100%, ${rgba(C.lime,.62 - .2*tw(f,0,40))}, ${rgba('#4FA32A',.28)} 45%, transparent 100%)`}} />
      <Center><div style={{transform:`scale(${tw(f,0,46,1.35,1)})`}}><Wordmark size={270} /></div>
      <div style={abs({top:710})}><Line t="A different route." at={at(k,'different')} size={62} weight={600} /></div></Center>
    </Show>
    <Show from={turns - 4}>
      {Array.from({length:9}).map((_, i) => { const p = tw(f, turns + i*3, 46); const an = i/9*Math.PI*2 + f/70 - (1-p)*2.4; const r = 470 + (1-p)*900;
        return <Coin key={i} x={960 + Math.cos(an)*r*1.42} y={540 + Math.sin(an)*r*.78} size={128 + Math.sin(an)*34} ry={f*3.1 + i*40} rx={14} label="T" o={Math.min(1,p*2)} />; })}
      <Show to={called - 2}><Center style={{gap:14}}><Line t="Private company exposure," at={turns+4} gap={8} size={78} weight={700} /><Line t="as tokens on Solana" at={tok-4} gap={6} size={78} weight={700} color={C.lime} /></Center></Show>
      <Show from={called - 2}><Center><div style={{transform:`scale(${tw(f,called,30,1.5,1)})`}}><W at={called+6} style={{fontSize:230, fontWeight:800, letterSpacing:-9}} color={C.lime}>T-Tokens</W></div></Center></Show>
    </Show>
  </>;
};

const What = () => {
  const f = useCurrentFrame(); const k = 'what';
  const a = at(k,'so'), t = at(k,'a'), y = at(k,'you',1), l = at(k,"it's"), v = at(k,'its'), cl = at(k,'your');
  const items:[string,number][] = [['Ownership',at(k,'own')],['Vote',at(k,'vote')],['Dividend',at(k,'dividend')]];
  return <>
    <Show to={t - 3}><Center><Line t="What would you actually hold?" at={a} gap={6} size={116} color={C.ink} /></Center></Show>
    <Show from={t - 3} to={l - 5}><Center style={{gap:70}}>
      <div style={{fontSize:150, fontWeight:800, letterSpacing:-5, color:C.ink, display:'flex', gap:40}}><W at={t} color={C.ink}>T-Token</W><W at={at(k,'not')} color={C.danger} from={C.danger}>is not</W><W at={at(k,'share')} color={C.ink}>a share</W></div>
      <div style={{display:'flex', gap:32, height:150}}>{items.map(([n, fr]) => { const p = pop(f,fr,13); return <div key={n} style={{opacity:Math.min(1,p), transform:`translateY(${(1-p)*60}px) scale(${.8+.2*p})`, display:'flex', alignItems:'center', gap:22, padding:'0 44px 0 34px', height:124, borderRadius:100, background:'#FFFFFF', border:`2px solid ${rgba(C.ink,.12)}`, fontSize:52, fontWeight:700, color:C.ink}}><Check at={fr+3} kind="no" size={64} />{n}</div>; })}</div>
    </Center></Show>
    <Show from={l - 5} to={v - 4}><Center><Rings at={l} w={1130} h={220}><span style={{fontSize:86, fontWeight:800, letterSpacing:-3, color:C.ink}}>Loan participation right</span></Rings></Center></Show>
    <Show from={v - 4}><Center>
      <div style={{position:'relative', width:1560, height:620}}>
        <svg width="1560" height="620" style={abs({inset:0})}>
          <path d="M330 330 C 560 330 620 140 1130 140" fill="none" stroke={C.muted} strokeWidth="5" strokeDasharray="4 18" strokeLinecap="round" opacity={tw(f,at(k,'linked')-6,16)} />
          <path d="M330 350 C 560 350 620 500 1130 500" pathLength={1} fill="none" stroke={C.green} strokeWidth="10" strokeDasharray="1" strokeDashoffset={1 - tw(f,at(k,'claim')-4,26,0,1,io)} strokeLinecap="round" /></svg>
        {[['You',30,250,v,300,C.ink,C.lime],['The company',1130,60,at(k,'linked'),430,'#FFFFFF',C.ink],['The issuer',1130,420,at(k,'claim'),430,C.lime,C.ink]].map(([n,x,yy,fr,w,bg,fg]:any) => { const p = pop(f,fr,15); return <div key={n} style={abs({left:x, top:yy, width:w, height:170, borderRadius:36, background:bg, color:fg, border:`2px solid ${rgba(C.ink,.12)}`, boxSizing:'border-box', display:'flex', alignItems:'center', justifyContent:'center', fontSize:60, fontWeight:800, letterSpacing:-2, opacity:Math.min(1,p), transform:`scale(${.7+.3*p})`})}>{n}</div>; })}
        <div style={abs({left:560, top:68, fontSize:38, fontWeight:600, color:C.muted, opacity:tw(f,at(k,'linked')+6,14)})}>Value is linked to</div>
        <div style={abs({left:520, top:520, fontSize:44, fontWeight:700, color:C.green, opacity:tw(f,at(k,'claim')+10,14)})}>Your claim is against</div>
      </div></Center></Show>
  </>;
};

const icons:Record<number,React.ReactNode> = {
  0:<><rect x="20" y="52" width="80" height="50" rx="8"/><path d="M12 52 L60 20 L108 52"/><path d="M42 66 V90 M60 66 V90 M78 66 V90"/></>,
  1:<><rect x="14" y="22" width="92" height="76" rx="12"/><rect x="30" y="40" width="26" height="40" rx="6" fill={C.lime}/><rect x="66" y="40" width="26" height="40" rx="6"/></>,
  2:<><path d="M14 98 H106"/><path d="M20 82 L46 56 L66 70 L102 26"/><path d="M80 26 H102 V48"/></>,
  3:<><circle cx="60" cy="24" r="13"/><circle cx="24" cy="90" r="13"/><circle cx="96" cy="90" r="13"/><path d="M54 36 L30 78 M66 36 L90 78 M38 90 H82"/></>};
const How = () => {
  const f = useCurrentFrame(); const k = 'how';
  const T = ['one','two','three','four'].map((w) => at(k,w)); const end = at(k,'move') + 12;
  let cam = 0; for (let i = 1; i < 4; i++) cam += tw(f, T[i] - 15, 28, 0, 1, io);
  const wide = tw(f, end, 40, 0, 1, io); const cx = cam*(1 - wide) + 1.5*wide; const s = 1 - wide*.61; const gap = 1360 - 170*wide; const seg = T.filter((t) => f >= t - 15).pop() ?? T[0]; const drift = tw(f, seg + 13, 170, 0, 1, Easing.linear)*(1 - wide);
  const tilt = [0,1,2].reduce((q,i) => q + Math.sin(Math.PI*interpolate(f,[T[i+1]-15,T[i+1]+13],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})),0);
  const data = [['Issuer','Money from the token sale is lent to an issuer set up for that one token.'],['Separate portfolio','The issuer lends it on, to a portfolio inside a Cayman Islands company.'],['Economic exposure','That portfolio holds the exposure to the private company.'],['Tokens on Solana','They can move between wallets and trade in open pools.']];
  return <>
    <Show to={T[0] - 5}><Center><Line t="How it's built" at={at(k,"here's")} gap={6} size={170} /></Center></Show>
    {f > T[0] - 8 && <Fill style={{perspective:2000, opacity:tw(f,T[0]-8,12)}}>
      <div style={abs({left:960, top:540 + 70*wide, transformStyle:'preserve-3d', transform:`scale(${s*(1 + .035*drift)}) rotateY(${tilt*-16}deg) rotateX(${tilt*5 + 3*(1-wide)}deg) translateX(${-cx*gap}px)`})}>
        <div style={abs({left:0, top:-4, width:gap*3, height:8, background:rgba(C.text,.14)})} /><div style={abs({left:0, top:-4, width:gap*cam, height:8, background:C.lime, boxShadow:`0 0 30px ${C.lime}`})} />
        {data.map(([h, b], i) => <div key={h} style={abs({left:i*gap - 560, top:-300, opacity:f > T[i] - 15 ? 1 : .25})}>
          <Rim w={1120} h={600} hot={Math.max(.35, 1 - Math.abs(cam - i), wide)}><div style={{padding:'62px 70px', height:'100%', boxSizing:'border-box', display:'flex', flexDirection:'column', justifyContent:'space-between'}}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}><div style={{fontSize:150, lineHeight:.85, fontWeight:800, letterSpacing:-6, color:C.lime}}>{i+1}</div>
              <svg width="170" height="170" viewBox="0 0 120 120" fill="none" stroke={C.lime} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" style={{transform:`scale(${pop(f,T[i],12)})`}}>{icons[i]}</svg></div>
            <div><div style={{fontSize:94, fontWeight:800, letterSpacing:-3, color:C.text, marginBottom:16, transform:`translateY(${wide*90}px) scale(${1+.18*wide})`, transformOrigin:'0 100%', whiteSpace:'nowrap'}}>{h}</div><div style={{fontSize:42, fontWeight:500, lineHeight:1.3, color:C.mutedD, opacity:1-wide}}>{b}</div></div>
          </div></Rim></div>)}
      </div></Fill>}
    {wide > 0 && <div style={abs({top:225, width:'100%'})}><Line t="One token. One issuer. One portfolio." at={end+26} gap={3} size={96} hi={{0:C.lime,2:C.lime,4:C.lime}} /></div>}
  </>;
};

const Proof = () => {
  const f = useCurrentFrame(); const k = 'proof';
  const ch = at(k,'chainlink'), a = at(k,'token'), b = at(k,'reported'), us = at(k,"that's"), un = at(k,'but'), pr = at(k,'proof',1) + 16, inf = at(k,'information'), no = at(k,'not');
  const bar = (n:string, fr:number, x:number, col:string) => <div style={abs({left:x, bottom:150, width:330, textAlign:'center'})}>
    <div style={{height:440, borderRadius:36, background:rgba(C.ink,.06), position:'relative', overflow:'hidden'}}><div style={abs({left:0, right:0, bottom:0, height:`${tw(f,fr,34,0,82)}%`, background:col, borderRadius:36})} /></div>
    <div style={{marginTop:26, fontSize:42, fontWeight:700, color:C.ink, opacity:tw(f,ch+10,14), whiteSpace:'nowrap', marginLeft:-60, marginRight:-60}}>{n}</div></div>;
  const orb = pop(f,ch,14);
  return <>
    <Show to={ch - 3}><Center><div style={{display:'flex', gap:50, fontSize:150, fontWeight:800, letterSpacing:-5}}><W at={at(k,'can')} color={C.ink}>Can you check it?</W><W at={at(k,'partly')} color={C.green}>Partly.</W></div></Center></Show>
    <Show from={ch - 3} to={un - 4}>
      {bar('Token supply',a,300,C.ink)}{bar('Reported exposure',b,1290,C.soft)}
      <div style={abs({left:960, top:500, transform:`translate(-50%,-50%) scale(${orb})`})}>
        {[430,330].map((d,i) => <div key={d} style={abs({left:-(d+Math.sin(f/14+i)*14)/2, top:-(d+Math.sin(f/14+i)*14)/2, width:d+Math.sin(f/14+i)*14, height:d+Math.sin(f/14+i)*14, borderRadius:'50%', background:rgba(C.soft,.28+.14*i)})} />)}
        <div style={abs({left:-125, top:-125, width:250, height:250, borderRadius:'50%', background:`radial-gradient(circle at ${36+Math.sin(f/20)*8}% 28%, #F4FFE4, ${C.lime} 38%, #6AA22F 100%)`, display:'flex', alignItems:'center', justifyContent:'center', textAlign:'center', fontSize:38, lineHeight:1.05, fontWeight:800, color:C.ink})}>Proof of<br/>reserve</div></div>
      <div style={abs({top:100, width:'100%', display:'flex', justifyContent:'center'})}><Eyebrow at={ch}>Published on-chain by Chainlink</Eyebrow></div>
      <div style={abs({top:820, left:710, width:500, textAlign:'center', fontSize:52, fontWeight:800, color:C.green, opacity:tw(f,us,12)})}>Useful.</div>
    </Show>
    <Show from={un - 4} to={pr - 3}><Center style={{gap:30}}><Line t="But the loan is" at={un} gap={5} size={92} weight={600} color={C.ink} /><div style={{transform:`scale(${tw(f,at(k,'unsecured')-3,18,1.5,1)})`}}><W at={at(k,'unsecured')-3} dy={0} color={C.danger} from={C.danger} style={{fontSize:250, fontWeight:800, letterSpacing:-9}}>unsecured</W></div></Center></Show>
    <Show from={pr - 3}><Center style={{gap:24}}><Eyebrow at={pr} style={{marginBottom:14}}>Proof of reserve is</Eyebrow><Line t="Information." at={Math.max(pr+4, inf-2)} size={190} color={C.green} /><Line t="Not a guarantee." at={no} gap={5} size={150} color={C.ink} /></Center></Show>
  </>;
};

const Price = () => {
  const f = useCurrentFrame(); const k = 'price';
  const r = at(k,'reference'), p = at(k,'pool'), d = at(k,'drift'), b = at(k,'buy');
  const X = 250, WD = 1420, n = 90;
  const ref = (u:number) => 610 - u*50, pool = (u:number) => ref(u) - 6 - Math.sin(u*9)*46*(1-u*.4) - Math.pow(Math.max(0,u-.42),1.25)*430 - Math.sin(u*41)*9;
  const pts = (fn:(u:number)=>number, m:number) => Array.from({length:Math.floor(m*n)+1}).map((_, i) => `${X+i/n*WD},${fn(i/n).toFixed(1)}`);
  const mr = tw(f,r,50,0,1,io), mp = tw(f,p,at(k,'apart')+14-p,0,1,Easing.inOut(Easing.quad)); const gap = tw(f,d,20)*mp;
  const area = gap > 0 ? [...pts(pool,mp), ...pts(ref,mp).reverse()].join(' ') : '';
  return <>
    <div style={abs({left:250, top:100})}><Line t="Two numbers to watch" at={6} gap={5} size={92} style={{justifyContent:'flex-start'}} /></div>
    <svg width="1920" height="1080" style={abs({inset:0})}>
      {[0,1,2,3].map((i) => <line key={i} x1={X} x2={X+WD} y1={330+i*140} y2={330+i*140} stroke={rgba(C.text,.1)} strokeWidth="2" />)}
      <polygon points={area} fill={rgba(C.lime,.16*gap)} />
      <polyline points={pts(ref,mr).join(' ')} fill="none" stroke={C.mutedD} strokeWidth="7" strokeLinecap="round" />
      <polyline points={pts(pool,mp).join(' ')} fill="none" stroke={C.lime} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      {mp > 0 && <circle cx={X+Math.floor(mp*n)/n*WD} cy={pool(Math.floor(mp*n)/n)} r="17" fill={C.lime} />}
      {f > b && <line x1={X+WD} x2={X+WD} y1={pool(1)+28} y2={pool(1)+28+(ref(1)-pool(1)-40)*tw(f,b,20)} stroke={C.text} strokeWidth="5" strokeDasharray="4 14" strokeLinecap="round" />}
    </svg>
    <div style={abs({left:270, top:655, fontSize:42, fontWeight:700, color:C.mutedD, opacity:tw(f,r,14)})}>Reference value</div>
    <div style={abs({left:760, top:405, fontSize:42, fontWeight:700, color:C.lime, opacity:tw(f,p,14)})}>Pool price</div>
    <div style={abs({right:290, top:425, padding:'16px 34px', borderRadius:100, background:C.lime, color:C.ink, fontSize:46, fontWeight:800, opacity:Math.min(1,pop(f,at(k,'premium'),12)), transform:`scale(${pop(f,at(k,'premium'),12)})`})}>Premium</div>
    <div style={abs({left:250, top:800, fontSize:28, fontWeight:600, color:C.text, opacity:tw(f,20,14)*.85})}>Illustrative chart. Not real prices.</div>
  </>;
};

const Exit = () => {
  const f = useCurrentFrame(); const k = 'exit';
  const r = at(k,'you'), l = at(k,'liquidity'), an = at(k,'announces'), w = at(k,'ninety'), m = at(k,'miss'), nf = at(k,'no');
  const x = [360,960,1560]; const line = tw(f,l,24,0,.0) + tw(f,an-6,26,0,.5,io) + tw(f,w-10,26,0,.5,io);
  const days = Math.round(tw(f,w,m+8-w,90,0,Easing.inOut(Easing.quad)));
  return <>
    <Show to={r - 3}><Center><Line t="So how does it end?" at={at(k,'so')} gap={6} size={150} color={C.ink} /></Center></Show>
    <Show from={r - 3} to={m - 4}>
      <div style={abs({top:130, width:'100%'})}><Line t={'No redemption before a liquidity event'} at={r} gap={5} size={80} color={C.ink} hi={{4:C.green,5:C.green}} /></div>
      <div style={abs({left:x[0], top:536, width:1200, height:8, borderRadius:8, background:rgba(C.ink,.12)})}><div style={{height:'100%', width:`${line*100}%`, background:C.green, borderRadius:8}} /></div>
      {[['Liquidity event','Investment sold for cash',l],['Start date','Announced by Tessera',an]].map(([h,s,fr]:any, i) => { const p = pop(f,fr,13); return <div key={h} style={abs({left:x[i]-300, top:480, width:600, textAlign:'center', opacity:Math.min(1,p)})}>
        <div style={{width:120, height:120, margin:'0 auto', borderRadius:100, background:C.ink, color:C.lime, fontSize:60, fontWeight:800, lineHeight:'120px', transform:`scale(${p})`}}>{i+1}</div><div style={{marginTop:36, fontSize:52, fontWeight:800, letterSpacing:-1.5, color:C.ink}}>{h}</div><div style={{marginTop:8, fontSize:34, fontWeight:500, color:C.muted}}>{s}</div></div>; })}
      {f >= w - 4 && <div style={abs({left:x[2]-120, top:420})}><Rings at={w} w={240} h={240} n={2}><div style={{textAlign:'center', color:C.ink}}><div style={{fontSize:104, fontWeight:800, lineHeight:.95, letterSpacing:-4, fontVariantNumeric:'tabular-nums'}}>{days}</div><div style={{fontSize:32, fontWeight:700}}>days left</div></div></Rings></div>}
      <div style={abs({left:x[2]-300, top:880, width:600, textAlign:'center', fontSize:52, fontWeight:800, letterSpacing:-1.5, color:C.ink, opacity:tw(f,w+8,14)})}>Redemption window</div>
    </Show>
    <Show from={m - 4}><Center style={{gap:20}}><Line t="Miss it," at={m} gap={5} size={130} weight={600} color={C.ink} /><Line t="no further claim." at={nf-3} gap={6} size={200} color={C.danger} from={C.danger} /></Center></Show>
  </>;
};

const SpaceX = () => {
  const f = useCurrentFrame(); const k = 'spacex'; const t = at(k,'t-spacex'), l = at(k,'spacex');
  const mv = tw(f,l-10,26,0,1,io);
  const rows:[string,string,'yes'|'wait',number][] = [['SpaceX listed','12 June 2026','yes',at(k,'listed')],['Underlying investment','Being sold','wait',at(k,'investment')],['Redemption start date','Not announced','wait',at(k,'no')]];
  return <>
    <Center style={{transform:`translateY(${-330*mv}px) scale(${1-.5*mv})`}}><div style={{textAlign:'center'}}><Eyebrow dark at={at(k,'first')} style={{fontSize:40, opacity:1-mv}}>The first real test</Eyebrow><div style={{transform:`scale(${tw(f,t-4,30,1.4,1)})`}}><W at={t-4} color={C.lime} style={{fontSize:270, fontWeight:800, letterSpacing:-11}}>T-SpaceX</W></div></div></Center>
    <div style={abs({left:260, top:340, perspective:1800})}><div style={{opacity:mv, transform:`rotateX(${tw(f,l-10,40,32,5)}deg) translateY(${(1-mv)*240}px)`}}><Rim w={1400} h={530}><div style={{padding:'18px 60px', height:'100%', boxSizing:'border-box', display:'flex', flexDirection:'column'}}>
      {rows.map(([a,b,kind,fr],i) => <div key={a} style={{flex:1, display:'flex', alignItems:'center', gap:34, borderTop:i ? `2px solid ${rgba(C.text,.1)}` : undefined, opacity:.2+.8*tw(f,fr,12)}}><div style={{width:72}}>{f >= fr && <Check dark at={fr} kind={kind} size={72} />}</div><span style={{fontSize:52, fontWeight:700, color:C.text, flex:1}}>{a}</span><span style={{fontSize:52, fontWeight:800, color:kind === 'yes' ? C.lime : C.warn, opacity:tw(f,fr+2,12)}}>{b}</span></div>)}
    </div></Rim></div></div>
    <div style={abs({left:260, top:905, fontSize:30, fontWeight:600, color:C.text, opacity:tw(f,at(k,'as'),14)})}>Status published by Tessera, 28 October 2026. Check for updates.</div>
  </>;
};

const Risk = () => {
  const f = useCurrentFrame(); const k = 'risk';
  const L:[string,number][] = [['Know the risks',at(k,'so')],['Prices can fall',at(k,'prices')],['Liquidity can dry up',at(k,'liquidity')],['No fixed maturity date',at(k,'there')],['You could lose everything',at(k,'and')]];
  const te = at(k,'tessera'); let pos = 0; for (let i = 1; i < L.length; i++) pos += tw(f,L[i][1]-5,14,0,1,io);
  const no:[string,number][] = [['United States',at(k,'united',0)],['United Kingdom',at(k,'united',1)],['China',at(k,'china')],['Other excluded places',at(k,'other')]];
  return <>
    <Show to={te - 4}><Fill style={{opacity:tw(f,0,14)}}>{L.map(([t],i) => { const d = i - pos; const q = Math.max(0, 1 - Math.abs(d)); return Math.abs(d) > 2.6 ? null : <div key={t} style={abs({top:540, width:'100%', textAlign:'center', transform:`translateY(calc(-50% + ${d*185}px)) perspective(900px) rotateX(${-d*24}deg) scale(${.52+.48*q})`, fontSize:156, fontWeight:800, letterSpacing:-6, whiteSpace:'nowrap', color:q > .5 ? (i === 4 ? C.danger : i ? C.ink : C.green) : C.muted, opacity:Math.max(.0, .28+.72*q-Math.max(0,Math.abs(d)-1)*.2)})}>{t}</div>; })}</Fill></Show>
    <Show from={te - 4}><Center style={{gap:64}}><Line t="Not available in" at={te} gap={5} size={130} color={C.ink} />
      <div style={{display:'flex', flexWrap:'wrap', justifyContent:'center', gap:28, width:1300}}>{no.map(([t,fr]) => { const p = pop(f,fr,14); return <div key={t} style={{opacity:Math.min(1,p), transform:`scale(${.75+.25*p})`, display:'flex', alignItems:'center', gap:22, height:124, padding:'0 46px 0 32px', borderRadius:100, background:'#FFFFFF', border:`2px solid ${rgba(C.ink,.12)}`, fontSize:54, fontWeight:700, color:C.ink}}><Check at={fr+2} kind="no" size={62} />{t}</div>; })}</div>
    </Center></Show>
  </>;
};

const Desk = () => {
  const f = useCurrentFrame(); const k = 'desk'; const rd = at(k,'read'), dk = at(k,'desk');
  const L:[string,number][] = [['Read the terms',rd],['Check the mint address',at(k,'check')],['Compare the prices',at(k,'compare')]];
  const z = tw(f,at(k,"that's")-6,30,0,1,io);
  const mini = (n:string,i:number) => <div key={n} style={{flex:1, borderRadius:26, background:C.panel, border:`2px solid ${rgba(C.lime,.16)}`, padding:28}}><div style={{fontSize:34, fontWeight:800, color:C.text}}>{n}</div>
    <svg viewBox="0 0 260 120" style={{width:'100%', marginTop:18}}><polyline fill="none" stroke={C.mutedD} strokeWidth="4" points="0,80 260,68" /><polyline fill="none" stroke={C.lime} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" points={Array.from({length:Math.floor(tw(f,rd+i*6,60,1,27))}).map((_,j) => `${j*10},${(76-j*.8+Math.sin(j*.7+i*2)*16-(i-1)*j*.7).toFixed(1)}`).join(' ')} /></svg>
    <div style={{display:'flex', justifyContent:'space-between', marginTop:16, fontSize:22, fontWeight:600}}><span style={{color:C.lime}}>Pool</span><span style={{color:C.mutedD}}>Reference</span></div></div>;
  return <>
    <Show to={rd - 5}><Center><Line t="Do your homework." at={at(k,'so')} gap={6} size={160} hi={{2:C.lime}} /></Center></Show>
    <Show from={rd - 4}>
      <div style={abs({left:130, top:300, opacity:1-z})}>{L.map(([t,fr]) => <div key={t} style={{display:'flex', alignItems:'center', gap:30, height:150, opacity:tw(f,fr,12), transform:`translateX(${tw(f,fr,18,-60,0)}px)`, fontSize:62, fontWeight:800, letterSpacing:-2, color:C.text}}>{f >= fr && <Check dark at={fr+2} kind="yes" size={76} />}{t}</div>)}</div>
      <div style={abs({left:960 + 560*(1-z), top:585 - 45*(1-z), transform:'translate(-50%,-50%)', perspective:1700})}><div style={{opacity:tw(f,rd-3,14), transform:`rotateY(${-24*(1-z)+Math.sin(f/40)*2}deg) rotateX(${tw(f,rd-6,40,24,7)}deg) scale(${.92+.12*z})`}}>
        <Rim w={1180} h={640}><div style={{padding:'34px 40px'}}><div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:34}}><span style={{fontSize:38, fontWeight:800, letterSpacing:-1, color:C.text}}>Tessera Desk</span><div style={{display:'flex', gap:10, fontSize:22, fontWeight:700}}>{['Arbitrage desk','Exit simulator','Verification'].map((t,i) => <span key={t} style={{padding:'12px 22px', borderRadius:50, background:i ? 'transparent' : C.lime, color:i ? C.mutedD : C.ink}}>{t}</span>)}</div></div>
          <div style={{display:'flex', gap:22}}>{['T-SpaceX','T-OpenAI','T-Kalshi'].map(mini)}</div>
          <div style={{marginTop:26, height:120, borderRadius:26, background:C.panel, border:`2px solid ${rgba(C.lime,.16)}`, display:'flex', alignItems:'center', padding:'0 30px', gap:20, fontSize:28, fontWeight:700, color:C.text}}>Mint address<span style={{color:C.lime}}>TSPXcLV…Pd99v</span><span style={{marginLeft:'auto', color:C.mutedD, fontSize:24}}>Illustration, no live data</span></div>
        </div></Rim></div></div>
      <div style={abs({top:84, width:'100%'})}><Line t="Tessera Desk" at={dk-10} gap={5} size={112} color={C.lime} /></div>
    </Show>
  </>;
};

const Outro = () => {
  const f = useCurrentFrame(); const k = 'outro'; const n = at(k,'now'), n2 = at(k,'a'), e = at(k,'at') + 26; const mk = tw(f,e,34,0,1,io);
  return <>
    <Fill style={{opacity:1}}>{[270,430,610,800].map((r,i) => <div key={r} style={abs({left:960-r, top:540-r, width:r*2, height:r*2, borderRadius:'50%', border:`2px solid ${rgba(C.lime,.17-.03*i)}`, boxSizing:'border-box', transform:`scale(${tw(f,i*3,40,.6,1)})`, opacity:1-.6*mk})} />)}
      {[[270,0,44,60],[430,2.2,76,-88],[430,5,40,-88],[610,1,96,120],[610,4,58,120],[800,3,110,-150]].map(([r,p,d,s],i) => { const a = p + f/s; return <div key={i} style={abs({left:960+Math.cos(a)*r-d/2, top:540+Math.sin(a)*r-d/2, width:d, height:d, borderRadius:'50%', opacity:tw(f,i*3,20)*(.75-.68*mk), background:`radial-gradient(circle at 35% 28%, #F7FFEC, ${C.lime} 35%, #4FA32A 72%, ${C.green})`, boxShadow:`0 0 40px ${rgba(C.lime,.4)}`})} />; })}</Fill>
    <Show to={n2 - 3}><Center><Line t="Private markets, tokenised." at={at(k,'private')} gap={8} size={138} /></Center></Show>
    <Show from={n2 - 3} to={n - 3}><Center style={{gap:12}}><Line t="A new idea," at={n2} gap={5} size={138} hi={{1:C.lime,2:C.lime}} /><Line t="with real trade-offs." at={at(k,'with')} gap={6} size={138} /></Center></Show>
    <Show from={n - 3} to={e + 6}><Center style={{gap:12}}><Line t="Now you know" at={n} gap={6} size={138} /><Line t="what you're looking at." at={at(k,'what')} gap={5} size={138} color={C.lime} /></Center></Show>
    {f > e && <Fill style={{alignItems:'center'}}>
      <div style={abs({top:215, opacity:mk, transform:`scale(${.86+.14*mk})`})}><Wordmark size={220} /></div>
      <div style={abs({top:510, opacity:tw(f,e+16,14), transform:`scale(${tw(f,e+16,20,.85,1)})`})}><Rim w={520} h={112} r={56}><div style={{height:'100%', display:'flex', alignItems:'center', paddingLeft:52, fontSize:50, fontWeight:600, letterSpacing:-1, color:C.text}}>{'tessera.pe'.slice(0, Math.max(0, Math.floor((f - e - 24)/2)))}<i style={{width:4, height:52, marginLeft:6, background:C.lime, opacity:f % 30 < 18 ? 1 : 0}} /></div></Rim>{f > e+42 && <Cursor x={tw(f,e+44,26,900,416,io)} y={tw(f,e+44,26,-40,58,io)} s={f > e+72 && f < e+78 ? .84 : 1} />}</div>
      <div style={abs({top:730, width:1700, textAlign:'center', fontSize:31, lineHeight:1.45, fontWeight:500, color:C.text, opacity:tw(f,e+10,18)})}>
        <b style={{fontWeight:700, color:C.lime}}>Made by a Tessera ambassador, @emuch4pf. Not an official Tessera video.</b><br/>Not financial advice. T-Tokens are high-risk loan participation rights, not shares. You could lose all your money.<br/>Not available in the US, UK, China or other excluded places. Read the terms first.<br/>AI voice by elevenlabs.io</div>
    </Fill>}
  </>;
};

const map:Record<string,[React.FC,boolean]> = {hook:[Hook,true],problem:[Problem,true],intro:[Intro,true],what:[What,false],how:[How,true],proof:[Proof,false],price:[Price,true],exit:[Exit,false],spacex:[SpaceX,true],risk:[Risk,false],desk:[Desk,true],outro:[Outro,true]};
const Scene:React.FC<{k:string; i:number}> = ({k, i}) => {
  const f = useCurrentFrame(); const [Comp, dark] = map[k]; const L = len(k) + (i ? 0 : 15); const last = i === scenes.length - 1;
  const inn = i ? tw(f, 0, OVER, 0, 1, Easing.linear) : 1; const x = last ? 0 : tw(f, L - 5, OVER + 5, 0, 1, Easing.bezier(0.7,0,0.84,0));
  return <AbsoluteFill style={{opacity:inn, fontFamily:'Outfit', color:C.text}}>
    <Ground dark={dark} seed={i} power={last ? interpolate(f,[L-140,L-20],[1,.35],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}) : 1} />
    <AbsoluteFill style={{opacity:1 - x, transform:`scale(${(i ? tw(f,0,18,.94,1) : 1)*(1 + x*.14)})`}}><Comp /></AbsoluteFill>
    {!last && <div style={abs({left:96, bottom:44, fontSize:24, fontWeight:600, color:dark ? C.text : C.ink, opacity:.8})}>High risk. Not financial advice.</div>}
  </AbsoluteFill>;
};
export const Main = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{background:C.canvas}}>
  {scenes.map((s, i) => <Sequence key={s.k} from={Math.round(s.start*FPS) - (i ? 0 : 15)} durationInFrames={len(s.k) + (i ? 0 : 15) + (i === scenes.length-1 ? 30 : OVER)}><Scene k={s.k} i={i} /></Sequence>)}
  <AbsoluteFill style={{backgroundImage:`url(${staticFile('grain.png')})`, backgroundPosition:`${(f*137)%960}px ${(f*89)%540}px`, opacity:.035}} />
  <AbsoluteFill style={{background:'#000', opacity:tw(f,5380,19,0,1,Easing.linear)}} />
  <Audio src={staticFile('mix.wav')} />
</AbsoluteFill>; };
