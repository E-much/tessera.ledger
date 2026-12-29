import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {C, Fill, Mid, useF, tw, keys, pop, abs, rnd, pulse, io, inn, lin, Ground, Shot, Say, Slam, Mark, Coin, Stamp, Shake, INK} from './kit';
import {POSTS} from './posts';
import {WORDS, CAP} from './letters';

export const BF = 12/7/4*30;
/** Time, in frames. S = seconds. K = bars of the first song, counted from the 2026 title. N = beats of the closing song, counted from its drop. */
const S = (s:number) => Math.round(s*30), K = (k:number) => S(15.1414 + k*12/7), DROP = 123.44, N = (n:number) => S(DROP + n*.5505);
export const FRAMES = N(108);

const Clip:React.FC<{id:string; a:number; pre?:number; style?:React.CSSProperties}> = ({id, a, pre = 7, style}) =>
  <Sequence from={Math.max(0, a - pre)} layout="none"><OffthreadVideo muted src={staticFile(`c/${id}.mp4`)} style={{width:'100%', height:'100%', objectFit:'cover', display:'block', ...style}} /></Sequence>;
type FP = {id:string; a:number; b:number; i?:any; drift?:number; dim?:number; pre?:number; blur?:number; children?:React.ReactNode};
/** Footage from frame a to frame b, with a slow push and a consistent grade. */
const Foot:React.FC<FP> = ({id, a, b, i = 'cut', drift = .07, dim = 0, pre, blur = 0, children}) =>
  <Shot a={a} b={b} i={i} o="none" drift={drift}><Clip id={id} a={a} pre={pre} style={{filter:`contrast(1.07) saturate(1.08)${blur ? ` blur(${blur}px)` : ''}`}} />{dim > 0 && <Fill style={{background:`rgba(5,7,4,${dim})`}} />}{children}</Shot>;
const Still:React.FC<{src:string; a:number; b:number; i?:any; pos?:string; dim?:number; blur?:number; drift?:number; zoom?:[number,string]; children?:React.ReactNode}> = ({src, a, b, i = 'cut', pos = '50% 50%', dim = 0, blur = 0, drift = .1, zoom, children}) =>
  <Shot a={a} b={b} i={i} o="none" drift={drift}><Img src={staticFile(src)} style={{width:'100%', height:'100%', objectFit:'cover', objectPosition:pos, transform:zoom ? `scale(${zoom[0]})` : blur ? 'scale(1.1)' : undefined, transformOrigin:zoom?.[1], filter:`contrast(1.06) saturate(1.05)${blur ? ` blur(${blur}px)` : ''}`}} />{dim > 0 && <Fill style={{background:`rgba(5,7,4,${dim})`}} />}{children}</Shot>;
const At:React.FC<{a:number; b:number; children:React.ReactNode; out?:number}> = ({a, b, children, out = 6}) => { const f = useF(); if (f < a || f >= b) return null; return <Fill style={{opacity:1 - tw(f, b - out, out, 0, 1, lin)}}>{children}</Fill>; };
const Scrim = () => <Fill style={{background:'linear-gradient(180deg,rgba(5,7,4,.42) 0%,rgba(5,7,4,0) 24%,rgba(5,7,4,0) 42%,rgba(5,7,4,.86) 100%)'}} />;
/** Tag plus headline, bottom left, over footage. */
const Cap:React.FC<{a:number; b:number; tag:string; t:string; size?:number}> = ({a, b, tag, t, size = 128}) => { const f = useF(), p = tw(f, a, 14);
  return <At a={a} b={b}><Scrim /><div style={abs({left:100, bottom:70})}>
    <div style={{display:'inline-block', background:C.lime, color:C.ink, fontWeight:800, fontSize:42, padding:'8px 26px 12px', clipPath:`inset(0 ${(1-p)*100}% 0 0 round 14px)`, marginBottom:14}}>{tag}</div>
    <Say t={t} a={a + 3} size={size} align="left" weight={800} /></div></At>; };
/** Quiet, centred line for the slow parts. */
const Soft:React.FC<{a:number; b:number; t:string; size?:number}> = ({a, b, t, size = 92}) => <At a={a} b={b} out={12}><Mid style={{textShadow:'0 4px 40px rgba(0,0,0,.7)'}}><Say t={t} a={a} size={size} step={5} weight={600} /></Mid></At>;
const Count:React.FC<{a:number; to:number; pre?:string; suf?:string; size?:number; d?:number; color?:string}> = ({a, to, pre = '', suf = '', size = 330, d = 26, color = C.lime}) => { const f = useF();
  return <div style={{fontWeight:800, fontSize:size, letterSpacing:-size*.035, lineHeight:1.1, color, fontVariantNumeric:'tabular-nums', whiteSpace:'pre'}}>{pre}{Math.round(tw(f, a, d, 0, to)).toLocaleString('en-US')}{suf}</div>; };


/** A month arrives: its name fills the frame as a cut-out with the month's own pictures playing inside, then the camera flies through one of its letters into them. */
const MonthIn:React.FC<{t:string; a:number; b:number; sheet?:string; lift?:number}> = ({t, a, b, sheet = '#050604', lift = .22}) => { const f = useF(); if (f < a || f >= b) return null;
  const w = WORDS[t], size = Math.min(1720/w.w, 860), x0 = 960 - w.w*size/2, base = 540 + CAP*size/2, k = b - 13, p = tw(f, k, 13, 0, 1, inn), q = tw(f, k, 12, 0, 1, io), z = Math.pow(29000/size, p)*(1 + .05*(f - a)/(k - a)), px = x0 + w.z*size, py = 540;
  // the word sits centred until the flight begins, then its chosen letter travels to the middle of the frame
  const cx = f < k ? 960 + (px - 960)*z : (960 + (px - 960)*1.05)*(1 - q) + 960*q;
  return <><Fill style={{background:C.lime, opacity:lift*(1 - p), mixBlendMode:'screen'}} /><svg width="1920" height="1080" style={abs({inset:0})}><mask id={`m${t}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><rect width="1920" height="1080" fill="#fff" /><g transform={`translate(${cx} ${py}) scale(${z}) translate(${-px} ${-py})`}>
    {[...t].map((c, i) => { const u = tw(f, a + i*1.3, 13); return <text key={i} x={x0 + w.x[i]*size} y={base + (1 - u)*(1080 - base + CAP*size + 60)*(i%2 ? -1 : 1)} fontFamily="Outfit" fontWeight={800} fontSize={size} fill="#000">{c}</text>; })}</g></mask><rect width="1920" height="1080" fill={sheet} opacity={1 - tw(f, b - 3, 3, 0, 1, lin)} mask={`url(#m${t})`} /></svg></>; };
/** After the month has arrived its name stays small in the corner. */
const TAGS:[string,number,number,boolean?][] = [['January',K(4),K(6)],['February',K(7),K(17)],['March',K(18),K(23),true],['April',K(24),K(28)],['May',K(29),K(34)],['June',K(35),K(37),true],['June',K(37),K(41)],['July',K(42),K(46)],['August',K(49.5),K(51),true],['September',K(52),K(55)],['October',K(56),K(62.66)],['November',N(4),N(38.5)],['December',N(52),N(59),true]];
const Tag = () => { const f = useF(); return <>{TAGS.map(([t, a, b, ink]) => { if (f < a || f >= b) return null; const p = tw(f, a, 14); return <div key={t + a} style={abs({left:100, top:64, display:'flex', alignItems:'center', gap:18, fontWeight:700, fontSize:54, lineHeight:1.2, letterSpacing:-1.2, color:ink ? C.ink : C.text, opacity:p, transform:`translateX(${(1 - p)*-40}px)`, textShadow:ink ? undefined : '0 2px 24px rgba(0,0,0,.75)'})}><div style={{width:12, height:46, borderRadius:6, background:ink ? C.green : C.lime}} />{t}</div>; })}</>; };

const Ico:React.FC<{d:string; n:string}> = ({d, n}) => <div style={{display:'flex', alignItems:'center', gap:10}}><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#71767B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>{n}</div>;
/** One of Tessera's posts as it looks on X: 640 px wide, `tall(lines, pic)` high. */
const tall = (lines:number, pic:number) => 272 + 37*lines + pic;
const Post:React.FC<{k:string; pic?:number; lines?:number; bare?:boolean}> = ({k, pic = 440, lines = 1, bare}) => { const d = POSTS[k];
  return <div style={{width:640, boxSizing:'border-box', borderRadius:bare ? 0 : 34, background:'#000', border:bare ? undefined : '2px solid #2F3336', boxShadow:bare ? undefined : '0 50px 120px rgba(0,0,0,.6)', padding:'26px 30px 22px', color:'#E7E9EA', fontFamily:'Outfit, "Noto Color Emoji"'}}>
    <div style={{display:'flex', alignItems:'center', gap:16}}><Img src={staticFile('x/avatar.jpg')} style={{width:66, height:66, borderRadius:14}} /><div style={{flex:1}}><div style={{display:'flex', alignItems:'center', gap:8, fontWeight:700, fontSize:31, lineHeight:1.15}}>Tessera Lab<svg width="30" height="30" viewBox="0 0 22 22"><path fill="#E8B923" d="M20.4 11c0-.65-.18-1.28-.52-1.83-.34-.55-.83-.99-1.41-1.27.22-.61.26-1.26.14-1.9-.13-.63-.44-1.21-.88-1.69-.48-.44-1.06-.75-1.69-.88-.64-.13-1.29-.08-1.9.14-.27-.59-.71-1.08-1.26-1.43C12.33 1.8 11.7 1.6 11 1.6s-1.33.2-1.88.54c-.55.35-.99.84-1.26 1.43-.61-.22-1.26-.27-1.9-.14-.63.13-1.21.44-1.69.88-.44.48-.75 1.06-.88 1.69-.12.64-.08 1.29.14 1.9-.58.28-1.07.72-1.41 1.27C1.78 9.72 1.6 10.35 1.6 11s.18 1.28.52 1.83c.34.55.83.99 1.41 1.27-.22.61-.26 1.26-.14 1.9.13.63.44 1.21.88 1.69.48.44 1.06.75 1.69.88.64.13 1.29.08 1.9-.14.27.59.71 1.08 1.26 1.43.55.34 1.18.54 1.88.54s1.33-.2 1.88-.54c.55-.35.99-.84 1.26-1.43.61.22 1.26.27 1.9.14.63-.13 1.21-.44 1.69-.88.44-.48.75-1.06.88-1.69.12-.64.08-1.29-.14-1.9.58-.28 1.07-.72 1.41-1.27.34-.55.52-1.18.52-1.83z" /><path fill="none" stroke="#000" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" d="M7 11.4l2.7 2.6 5-5.6" /></svg></div><div style={{fontSize:26, color:'#71767B'}}>@Tessera_PE</div></div>
      <svg width="34" height="34" viewBox="0 0 24 24" fill="#E7E9EA"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" /></svg></div>
    <div style={{fontWeight:500, fontSize:29, lineHeight:1.28, margin:'16px 0 16px', whiteSpace:'pre-line', overflowWrap:'anywhere', display:'-webkit-box', WebkitLineClamp:lines, WebkitBoxOrient:'vertical', overflow:'hidden'} as any}>{d.t}</div>
    <Img src={staticFile(`x/${k}.jpg`)} style={{width:'100%', height:pic, objectFit:'cover', objectPosition:'50% 0', borderRadius:24, border:'1px solid #2F3336', display:'block'}} />
    <div style={{fontSize:24, color:'#71767B', margin:'16px 0 14px'}}>{d.at} · <span style={{color:'#E7E9EA', fontWeight:700}}>{d.views}</span> Views</div>
    <div style={{borderTop:'1px solid #2F3336', paddingTop:14, display:'flex', justifyContent:'space-between', paddingRight:90, color:'#71767B', fontSize:25}}><Ico n={d.re} d="M4 11.5a7.5 7 0 0 1 7.5-7h1a7.5 7 0 0 1 0 14H12v3c-4-1.500-8-5-8-10z" /><Ico n={d.rp} d="M4 9l3.500-3.500L11 9M7.500 6v10a2 2 0 0 0 2 2H13M20 15l-3.500 3.500L13 15M16.500 18V8a2 2 0 0 0-2-2H11" /><Ico n={d.li} d="M12 20.500C7 17 3 13.500 3 9.300 3 6.500 5 4.500 7.500 4.500c1.800 0 3.500 1 4.500 2.800 1-1.800 2.700-2.800 4.500-2.800C19 4.500 21 6.500 21 9.300c0 4.200-4 7.700-9 11.200z" /></div></div>; };

/** A post alone on screen: first close enough to read, then the camera pulls back to the whole thing. */
const Hero:React.FC<{k:string; a:number; pic?:number; lines?:number; hold?:number; close?:number}> = ({k, a, pic = 440, lines = 1, hold = 22, close = 2.2}) => { const f = useF(), h = tall(lines, pic), fit = Math.min(1.5, 890/h), p = pop(f, a, 17, 120), q = tw(f, a + hold, 20, 0, 1, io), s = (close*(1 - q) + fit*q)*(1 + .0007*(f - a)), ty = (h/2 - 100 - 18*lines)*s*(1 - q);
  return <Mid><div style={{transform:`perspective(2600px) translateY(${ty + (1 - p)*900}px) scale(${s}) rotateX(${(1 - p)*-26}deg) rotateY(${q*Math.sin((f - a)/34)*5}deg)`}}><Post k={k} pic={pic} lines={lines} /></div></Mid>; };
/** The first launch, on a phone. */
const Phone:React.FC<{a:number}> = ({a}) => { const f = useF(), p = pop(f, a, 16, 90), z = tw(f, a + 22, 40, 0, 1, io);
  return <Mid><div style={{transform:`perspective(2400px) translateY(${(1 - p)*1200 + 40 + z*140}px) rotateY(${(1 - z)*-22 + 4}deg) rotateX(${(1 - z)*8}deg) scale(${.9 + .72*z})`}}><div style={{width:560, height:1130, borderRadius:84, padding:14, boxSizing:'border-box', background:'linear-gradient(145deg,#6b6f68,#1b1d1a 22%,#0c0d0b 70%,#54584f)', boxShadow:"0 80px 160px rgba(0,0,0,.7), 0 0 0 2px rgba(255,255,255,.28)"}}><div style={{width:532, height:1102, borderRadius:72, background:'#000', overflow:'hidden', position:'relative'}}>
    <div style={{height:62, display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 44px 0', fontWeight:700, fontSize:24, color:'#fff'}}><span>9:14</span><svg width="42" height="20" viewBox="0 0 42 20"><rect x="1" y="1" width="35" height="18" rx="6" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" /><rect x="4" y="4" width="27" height="12" rx="3" fill="#fff" /><rect x="38" y="6" width="3" height="8" rx="1.5" fill="#fff" fillOpacity=".5" /></svg></div>
    <div style={abs({left:186, top:14, width:160, height:42, borderRadius:21, background:'#0a0a0a', border:'1px solid #1d1d1d'})} />
    <div style={{height:70, display:'flex', alignItems:'center', padding:'0 26px', gap:30, borderBottom:'1px solid #2F3336', fontWeight:700, fontSize:28, color:'#fff'}}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12H4M11 5l-7 7 7 7" /></svg>Post</div>
    <div style={{width:640, transformOrigin:'0 0', transform:`scale(${532/640})`}}><Post k="spacex" pic={580} lines={1} bare /></div></div></div></div></Mid>; };

const Title = () => { const f = useF(), a = K(0), b = K(3); if (f < a || f >= b) return null; const k = b - 14, o = tw(f, k, 14, 0, 1, inn), ids = ['t1','t2','t3','t4'];
  return <Fill style={{background:'#000'}}>{ids.map((id, i) => f >= K(i*.75) && f < K(i*.75 + .75) && <Fill key={id}><Clip id={id} a={K(i*.75)} style={{filter:'brightness(1.35) saturate(1.2)'}} /></Fill>)}
    <Mid style={{background:'#000', mixBlendMode:'multiply'}}><div style={{fontWeight:800, fontSize:760, letterSpacing:-34, lineHeight:1, color:'#fff', transform:`translateY(-40px) scale(${(1.25 - .25*tw(f, a, 20))*(1 + .05*(f - a)/140)*Math.pow(26, o)})`}}>2026</div></Mid>
    <div style={abs({left:0, right:0, bottom:120, opacity:1 - tw(f, k - 4, 8, 0, 1, lin)})}><Say t="The year private markets *opened* *up*" a={a + 6} size={74} weight={600} /></div></Fill>; };

/** A T-token on its own: the coin spins in, the name lands under it. */
const TokenShot:React.FC<{a:number; b:number; logo:string; t:string; bg?:string; line?:string}> = ({a, b, logo, t, bg, line}) => { const f = useF(), p = pop(f, a, 13, 100);
  const inside = <Mid style={{paddingTop:20}}><div style={{transform:`translateY(${(1 - p)*-700}px)`, filter:'drop-shadow(0 50px 60px rgba(0,0,0,.6))'}}><Coin size={line ? 400 : 470} logo={logo} ry={(1 - tw(f, a, 46))*-600 + Math.sin((f - a)/24)*20} rx={8} /></div><div style={{height:34}} /><Slam t={t} a={a + 6} size={230} />{line && <Say t={line} a={a + 24} size={64} weight={600} />}</Mid>;
  return bg ? <Foot id={bg} a={a} b={b} i="slam" dim={.45} drift={.1}>{inside}</Foot> : <Shot a={a} b={b} i="slam" o="none"><Ground bf={BF} />{inside}</Shot>; };

/** March: the headlines, one at a time, marked like a newspaper. */
const LINES:[string,string,string][] = [['The Defiant','Tessera','unlocks private equity|for the on-chain world'],['Investing.com','Tessera','to bring private equity|to Solana blockchain'],['Cryptopolitan','Tessera','unlocks trillion-dollar|private markets for everyone']];
const Press = () => { const f = useF(); return <>{LINES.map(([src, n, t], i) => { const a = K(18 + i), b = K(19 + i), m = tw(f, a + 5, 12, 0, 1, io), [l1, l2] = t.split('|'), line = (x:React.ReactNode, d:number) => { const p = tw(f, a + d, 11); return <div style={{overflow:'hidden', paddingBottom:14, marginBottom:-14}}><div style={{transform:`translateY(${(1 - p)*105}%)`}}>{x}</div></div>; };
  return <Shot key={i} a={a} b={b} i="none" o="none" drift={.05}><Fill style={{background:C.cream}} /><div style={abs({left:150, top:300, color:C.ink})}><div style={{fontWeight:600, fontSize:46, color:C.green, marginBottom:20, opacity:tw(f, a, 6)}}>{src}</div>
    <div style={{fontWeight:800, fontSize:122, letterSpacing:-4, lineHeight:1.13}}>{line(<span style={{position:'relative', display:'inline-block'}}><span style={abs({left:-16, right:-16, top:'14%', bottom:'2%', background:C.lime, transformOrigin:'0 50%', transform:`scaleX(${m})`})} /><span style={{position:'relative'}}>{n}</span></span>, 0)}{line(l1, 2)}{line(l2, 4)}</div></div></Shot>; })}
  <Shot a={K(21)} b={K(23)} i="cut" o="none" drift={0}><Fill style={{background:C.cream}} /><Hero k="press" a={K(21)} lines={5} pic={420} hold={26} close={2} /></Shot></>; };

/** July: Jupiter's reward cards, dealt in a fan. */
const Cards = () => { const f = useF(), a = K(42); return <Shot a={a} b={K(46)} i="none" o="none" drift={.09}><Ground bf={BF} />
  {[-2,-1,0,1,2].map((k, i) => { const p = pop(f, a + 26 + i*4, 14, 120), turn = tw(f, a + 78 + i*5, 16, 0, 1, io), back = turn < .5; return <div key={k} style={abs({zIndex:9 - Math.abs(k), left:785, top:470, width:350, height:490, transformOrigin:'50% 190%', transform:`rotate(${k*17*p}deg) translateY(${(1 - p)*900}px)`})}><div style={{width:350, height:490, borderRadius:36, transform:`perspective(1400px) rotateY(${back ? turn*180 : turn*180 - 180}deg)`, background:back ? `linear-gradient(160deg,${C.mid},#1E3A12)` : `linear-gradient(160deg,#F2FFDD,${C.lime} 45%,#8AD251)`, border:'3px solid rgba(255,255,255,.28)', boxShadow:'0 40px 80px rgba(0,0,0,.55)', display:'flex', alignItems:'center', justifyContent:'center'}}>{back ? <Mark size={150} a={0} /> : <div style={{textAlign:'center', fontWeight:800, fontSize:i === 2 ? 132 : 100, letterSpacing:-4, color:C.ink}}>{i === 2 ? '$500' : <Mark size={130} a={0} color={C.ink} />}</div>}</div></div>; })}
  <div style={abs({left:0, right:0, top:96, textAlign:'center'})}><Count a={a} to={25000} pre="$" size={250} d={30} /><Say t="in reward cards with *Jupiter*" a={a + 12} size={72} weight={600} step={2} /></div></Shot>; };

/** August: tokens rain through the letters, then the drop itself. */
const Drop = () => { const f = useF(), a = K(46), b = K(51); if (f < a || f >= b) return null;
  return <Fill><Ground bf={BF} mode="lime" />
    {f < K(49.5) && Array.from({length:34}, (_, i) => { const s = 100 + rnd(i)*130, sp = 9 + rnd(i+40)*9, y = -260 + ((f - a)*sp + rnd(i+80)*1500)%1600, x = rnd(i+9)*1920 - 60, side = Math.abs(x + s/2 - 960) > 620; return side || f < K(47) ? <Coin key={i} size={s} ry={Math.sin(f/16 + i)*55} rx={12} logo={['spacex','openai','kalshi'][i%3]} style={abs({left:x, top:y}) as any} /> : null; })}
    <At a={K(47)} b={K(48.3)} out={1}><Mid style={{paddingBottom:20}}><Slam t="Summer Drop" a={K(47)} size={290} g={INK} /></Mid></At>
    <At a={K(48.3)} b={K(49.5)} out={1}><Mid><Count a={K(48.3)} to={1000} size={440} d={18} color={C.ink} /><Say t="wallets, one summer giveaway" a={K(48.5)} size={80} color={C.ink} step={1.5} /></Mid></At>
    {f >= K(49.5) && <Hero k="drop" a={K(49.5)} lines={3} pic={560} hold={12} close={1.9} />}</Fill>; };

/** One big number over a picture or the floor light. */
const Big:React.FC<{a:number; b:number; to:number; pre?:string; suf?:string; t:string; size?:number; children?:React.ReactNode}> = ({a, b, to, pre, suf, t, size = 440, children}) => <Shot a={a} b={b} i="slam" o="none">{children || <Ground bf={BF} />}<Mid><Count a={a} to={to} pre={pre} suf={suf} size={size} d={18} /><Say t={t} a={a + 10} size={88} step={1.6} /></Mid></Shot>;

const Trio:React.FC<{a:number; b:number; ids:string[]}> = ({a, b, ids}) => { const f = useF(); return <Shot a={a} b={b} i="cut" o="none" drift={.05}><Fill style={{background:'#000', flexDirection:'row', gap:10}}>{ids.map((id, i) => <div key={id} style={{flex:1, height:1080, overflow:'hidden', transform:`translateY(${(1 - tw(f, a + i*3 - 4, 14))*(i%2 ? 1080 : -1080)}px)`}}><Clip id={id} a={a} /></div>)}</Fill></Shot>; };

const Word:React.FC<{a:number; b:number; t:string; size?:number}> = ({a, b, t, size = 330}) => <At a={a} b={b} out={1}><Fill style={{background:'rgba(5,7,4,.28)'}} /><Mid style={{paddingBottom:60, filter:'drop-shadow(0 10px 40px rgba(0,0,0,.6))'}}><Slam t={t} a={a} size={size} /></Mid></At>;

const Quests = () => { const f = useF(), z = tw(f, N(52), 24); return <Shot a={N(52)} b={N(59)} i="panL" o="none"><Ground bf={BF} mode="lime" />
  <div style={abs({left:130, top:290})}><Say t="Quests|went live" a={N(52) + 4} size={170} align="left" weight={800} color={C.ink} /></div>
  <div style={abs({right:140, top:120, width:760, height:760, borderRadius:64, overflow:'hidden', boxShadow:'0 60px 110px rgba(15,30,5,.45)', transform:`perspective(1800px) rotateY(${-22 + 14*z + Math.sin(f/30)*3}deg) rotateX(6deg) scale(${.8 + .2*z})`})}>
    {f < N(55) ? <Clip id="key" a={N(52)} /> : <Clip id="quest" a={N(55)} />}</div></Shot>; };

const App = () => { const f = useF(), a = N(41), z = keys(f, [[a,1],[N(42.2),1],[N(43.2),1.75],[N(44.5),1.75],[N(44.5)+1,1.4],[N(46),1]]), first = f < N(44.5);
  return <Shot a={a} b={N(48)} i="slam" o="none" drift={0}><Fill style={{transformOrigin:first ? '72% 52%' : '76% 60%', transform:`scale(${z})`}}>{first ? <Clip id="app1" a={a} /> : <Clip id="app2" a={N(44.5)} />}</Fill></Shot>; };

const Redacted = () => { const f = useF(); return <Shot a={N(94)} b={N(101)} i="cut" o="none"><Fill style={{background:'#050604'}} /><Mid>
  <Say t="The next company is still" a={N(94)} size={78} step={3} weight={600} /><div style={{height:190, display:'flex', alignItems:'center', gap:22, marginTop:12}}><div style={{fontWeight:800, fontSize:180, color:C.text, opacity:tw(f, N(95.5), 8)}}>T-</div>
  {[0,1,2].map((i) => <div key={i} style={{height:140, width:[330,210,280][i]*tw(f, N(96) + i*5, 10, 0, 1, io), background:C.lime, borderRadius:8}} />)}</div>
  <div style={{height:170, marginTop:34}}><Stamp t="CLASSIFIED" a={N(98)} size={84} color={C.redD} rot={-5} /></div></Mid></Shot>; };

const Finish = () => { const f = useF(), a = N(101); if (f < a) return null; return <Fill><Ground bf={66} power={.8*tw(f, a, 40)} /><Mid><div style={{transform:`scale(${1 + .05*(f - a)/220})`}}><Say t="See you in *2027*" a={a + 6} size={190} step={7} weight={800} /></div></Mid>
  <Fill style={{background:'#000', opacity:tw(f, FRAMES - 24, 22, 0, 1, lin)}} /></Fill>; };
/** Cinema bars for the quiet first and last parts. */
const Bars = () => { const f = useF(), h = keys(f, [[K(0),84],[K(0)+12,0],[N(80),0],[N(81),84],[N(101),84],[N(103),0]]); return <><div style={abs({left:0, right:0, top:0, height:h, background:'#000'})} /><div style={abs({left:0, right:0, bottom:0, height:h, background:'#000'})} /></>; };

/** A run of quick shots: [clip, start, end] in bars or beats. */
const Run:React.FC<{l:readonly (readonly [string,number,number])[]; u:(n:number)=>number; drift?:number}> = ({l, u, drift = .13}) => <>{l.map(([id, n, m]) => <Foot key={id + n} id={id} a={u(n)} b={u(m)} drift={drift} />)}</>;
const HK = ['hk4','hk2','hk3','hk8','hk5','hk7','hk6','hk9'].map((id, i) => [id, 13 + i*.5, 13.5 + i*.5] as const);
const FLASH = ['rk','j1','hk2','l8','case2','b2','j3','b7'].map((id, i) => [id, 68 + i*.75, 68.75 + i*.75] as const);

export const Recap = () => { const f = useF(); return <Fill style={{background:'#000', fontFamily:'Outfit', color:C.text, overflow:'hidden'}}>
  <Shake at={[...[0,3,6,10,13,17,23,28,31.5,34,41,46,47,51,55,57.5,60].map(K), ...[0,38.5,41,48,59,62,65,75].map(N)]} amp={10}>
  {/* Quiet opening. The CEO is on screen here, and only here */}
  <Foot id="street" a={S(1.4)} b={S(5.5)} dim={.2} drift={.09}><Fill style={{background:'#000', opacity:1 - tw(f, S(1.4), 26, 0, 1, lin)}} /></Foot>
  <Soft a={S(.35)} b={S(2.8)} t="January 2026" size={80} /><Soft a={S(2.92)} b={S(5.5)} t="The world’s biggest private companies|were still behind a *locked* *door*" size={88} />
  <Foot id="chan1" a={S(5.5)} b={S(9.85)} drift={.08} pre={0}><Fill style={{background:'linear-gradient(90deg,rgba(5,7,4,.86),rgba(5,7,4,.5) 40%,rgba(5,7,4,0) 68%), linear-gradient(180deg,rgba(5,7,4,0) 60%,rgba(5,7,4,.8))'}} /></Foot>
  <At a={S(5.66)} b={S(9.85)}><div style={abs({left:130, top:330})}><Say t="Dr. Chan Ahn" a={S(5.66)} size={104} align="left" weight={800} /><Say t="*CEO,* *Tessera*" a={S(6.04)} size={54} align="left" weight={600} /></div></At>
  <Foot id="hand" a={S(9.85)} b={S(13.86)} dim={.36} drift={.12} /><Soft a={S(10.05)} b={S(13.86)} t="Private equity|for *everyone*" size={140} />
  <At a={S(13.86)} b={K(0)} out={1}><Mid><Mark size={300} a={S(13.86)} /></Mid></At>
  <Title />
  {/* January */}
  <Foot id="j1" a={K(3)} b={K(4.9)} pre={0} /><Run u={K} l={[['j2',4.9,5.45],['j3',5.45,6]]} />
  <Cap a={K(4)} b={K(6)} tag="THE PROMISE" t="35% of protocol revenue,|shared with *users*" size={130} />
  {/* February */}
  <Foot id="rk" a={K(6)} b={K(10)} pre={0} drift={.14} /><Cap a={K(7.1)} b={K(10)} tag="FEBRUARY 12" t="The first token" size={190} />
  <TokenShot a={K(10)} b={K(11)} logo="spacex" t="T-SpaceX" bg="smk" />
  <Foot id="smk" a={K(11)} b={K(13)} dim={.12} blur={10}><Phone a={K(11)} /></Foot>
  <Run u={K} l={HK} /><Cap a={K(13)} b={K(17)} tag="LAUNCH WEEK" t="Hong Kong" size={250} />
  {/* March */}
  <Still src="x/press2.jpg" a={K(17)} b={K(18)} drift={.2} /><Press />
  {/* April */}
  <Foot id="hk9" a={K(23)} b={K(24)} pre={0} /><Foot id="apr2" a={K(24)} b={K(28)} pre={0} dim={.6} drift={.12} />
  <At a={K(24)} b={K(28)} out={1}><Mid><Count a={K(24.1)} to={110} pre="$" suf="M+" size={470} d={62} /><Say t="traded in *under* *70* *days*" a={K(26)} size={96} weight={600} /></Mid></At>
  {/* May */}
  <Foot id="board" a={K(28)} b={K(29.5)} pre={0} drift={.12} /><Still src="p/stage.jpg" a={K(29.5)} b={K(30.4)} pos="50% 30%" /><Still src="p/miami.jpg" a={K(30.4)} b={K(31.5)} pos="50% 42%" /><Cap a={K(29.5)} b={K(31.5)} tag="SOLANA ACCELERATE" t="Miami" size={250} />
  <TokenShot a={K(31.5)} b={K(32.5)} logo="kalshi" t="T-Kalshi" />
  <Still src="p/miami.jpg" a={K(32.5)} b={K(34)} blur={14} dim={.55} pos="50% 42%"><Hero k="kalshi" a={K(32.5)} hold={16} /></Still>
  {/* June */}
  <Foot id="chat" a={K(34)} b={K(37)} pre={0} drift={.06} />
  <TokenShot a={K(37)} b={K(39)} logo="openai" t="T-OpenAI" line="Live on Solana, *June* *25*" />
  <Foot id="oai" a={K(39)} b={K(41)} dim={.45} blur={10}><Hero k="openai" a={K(39)} pic={326} hold={24} /></Foot>
  {/* July */}
  <Still src="x/jup.jpg" a={K(41)} b={K(42)} zoom={[1.9, "100% 44%"]} drift={.2} /><Cards />
  {/* August, September */}
  <Drop />
  <Still src="x/stock.jpg" a={K(51)} b={K(52)} pos="50% 34%" drift={.2} />
  <Big a={K(52)} b={K(53.5)} to={6000} pre="$" t="for *builders* on Solana"><Img src={staticFile('x/stock.jpg')} style={{position:'absolute', width:'100%', height:'100%', objectFit:'cover', objectPosition:'50% 34%'}} /><Fill style={{background:'rgba(5,7,4,.8)'}} /></Big>
  <Shot a={K(53.5)} b={K(55)} i="cut" o="none" drift={0}><Ground bf={BF} /><Hero k="stock" a={K(53.5)} lines={3} pic={520} hold={14} close={2} /></Shot>
  {/* October */}
  <Still src="x/record.jpg" a={K(55)} b={K(56)} pos="50% 0" zoom={[2, "100% 12%"]} drift={.2} />
  <Big a={K(56)} b={K(57.5)} to={65} pre="$" suf="M+" t="traded in one *record* *week*" size={520} />
  <Shot a={K(57.5)} b={K(59)} i="cut" o="none" drift={0}><Ground bf={BF} /><Hero k="record" a={K(57.5)} lines={5} pic={430} hold={20} close={2} /></Shot>
  <Big a={K(59)} b={K(60.2)} to={18000} suf="+" t="people holding *tOpenAI*" size={460} />
  <Foot id="case2" a={K(60.2)} b={K(62.66)} i="slam" drift={.1} /><Cap a={K(60.2)} b={K(62.66)} tag="CREATOR CHALLENGE" t="$15,000 on the line" size={170} />
  {/* November: the drop */}
  <Foot id="l1b" a={N(0)} b={N(4)} pre={0} /><Run u={N} l={[['l2',4,6],['l5',6,8],['l3',8,10],['l8',10,11.5],['l4',11.5,13]]} /><Cap a={N(4)} b={N(13)} tag="LONDON, 16–17 NOVEMBER" t="Solana Breakpoint" size={190} />
  <Trio a={N(13)} b={N(16)} ids={['v1','v2','v3']} /><Run u={N} drift={.16} l={[['l15',16,17],['l16',17,18],['l12',18,19],['l6',19,20],['l13',20,21]]} />
  <Run u={N} l={[['b0',21,23],['b1',23,25],['b2',25,27],['b9',27,29],['b5',29,30.5],['b3',30.5,32],['b4',32,33],['b6',33,34]]} /><Cap a={N(23)} b={N(29)} tag="BAKEPOINT" t="We let them cook" size={180} />
  <Trio a={N(34)} b={N(37)} ids={['w1','w2','w3']} /><Foot id="b7" a={N(37)} b={N(38.5)} /><Still src="p/winner.jpg" a={N(38.5)} b={N(41)} i="slam" pos="50% 20%" />
  <App /><At a={N(41)} b={N(44)}><div style={abs({left:350, top:52})}><div style={{display:'inline-block', background:C.lime, color:C.ink, fontWeight:800, fontSize:42, padding:'8px 26px 12px', borderRadius:18}}>NOV 18: The new web app</div></div></At>
  {/* December */}
  <Quests /><Foot id="knife" a={N(48)} b={N(52)} pre={0} />
  {/* The year, counted */}
  <Foot id="rk" a={N(59)} b={N(62)} i="slam" /><Word a={N(59)} b={N(62)} t="3 tokens" />
  <Foot id="hk9" a={N(62)} b={N(63)} /><Still src="p/miami.jpg" a={N(63)} b={N(64)} pos="50% 42%" /><Foot id="l6" a={N(64)} b={N(65)} /><Word a={N(62)} b={N(65)} t="3 cities" />
  <Foot id="band" a={N(65)} b={N(68)} /><Word a={N(65)} b={N(68)} t="1 community" size={270} />
  <Run u={N} drift={.2} l={FLASH} /><Trio a={N(74)} b={N(75)} ids={['v2','w3','v1']} />
  <Shot a={N(75)} b={N(80)} i="slam" o="none"><Ground bf={16.5} mode="lime" /><Mid style={{paddingBottom:40}}><Mark size={230} a={N(75)} color={C.ink} /><Slam t="What a year." a={N(75.6)} size={270} g={INK} /></Mid></Shot>
  {/* The letters each month arrives through */}
  {([['JANUARY',3],['FEBRUARY',6],['MARCH',17,C.cream],['APRIL',23],['MAY',28],['JUNE',34],['JULY',41],['AUGUST',46],['SEPTEMBER',51],['OCTOBER',55]] as [string,number,string?][]).map(([t, k, c]) => <MonthIn key={t} t={t} a={K(k)} b={K(k + 1)} sheet={c || (t === 'AUGUST' ? '#12300A' : undefined)} lift={['JUNE','AUGUST','OCTOBER','MARCH'].includes(t) ? 0 : t === 'SEPTEMBER' ? .55 : undefined} />)}
  <MonthIn t="NOVEMBER" a={N(0)} b={N(4)} /><MonthIn t="DECEMBER" a={N(48)} b={N(52)} lift={0} />
  </Shake>
  {/* The CEO's voice again, then thank you */}
  <Foot id="mis" a={N(80)} b={N(85.5)} drift={.08}><Scrim /><Fill style={{background:'#000', opacity:1 - tw(f, N(80), 16, 0, 1, lin)}} /></Foot>
  <Foot id="hug" a={N(85.5)} b={N(90)} dim={.35} drift={.05} /><Soft a={N(85.8)} b={N(90)} t="To everyone who traded, built,|baked and showed up" size={96} />
  <Still src="p/miami.jpg" a={N(90)} b={N(94)} pos="50% 42%" dim={.4} /><Soft a={N(90.2)} b={N(94)} t="*Thank* *you*" size={190} />
  <Redacted /><Finish /><Tag /><Bars />
  {/* white hits on the big musical moments */}
  {[K(0), K(13), K(47), N(0), N(59), N(75)].map((a) => f >= a && f < a + 9 ? <Fill key={a} style={{background:'#F4FFE6', opacity:.75*(1 - (f - a)/9)}} /> : null)}
</Fill>; };
