import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, Fill, Mid, Shot, Iris, Ground, Say, Slam, Coin, Mark, Shake, Logo, abs, keys, pop, rnd, tw, useF, INK, io} from './kit';
// Cut to the owner's song (121.7 BPM). b(19), b(36) and b(55) are its three big hits.
const BF = 14.79, b = (n:number) => Math.max(0, Math.round(n*BF - 3));
export const V2_FRAMES = 924;

const Person:React.FC<{x:number; y:number; c:string; s?:number; o?:number}> = ({x, y, c, s = 1, o = 1}) => <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}><circle r="25" cy="-24" fill={c} /><path d="M-41 52 a41 44 0 0 1 82 0z" fill={c} /></g>;

/** A stock search that finds nothing. */
const Search:React.FC = () => { const f = useF(), q = 'OpenAI'.slice(0, Math.max(0, Math.floor((f - 14)/6))), miss = f >= b(5), p = tw(f, b(5), 12);
  return <div style={abs({left:310, top:480, width:1300, background:'#FFF', borderRadius:52, boxShadow:'0 50px 110px rgba(40,50,20,.18)', border:'3px solid #E2DFD4', overflow:'hidden'})}>
    <div style={{height:170, display:'flex', alignItems:'center', gap:36, padding:'0 56px'}}><svg width="66" height="66" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2.6" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="7" /><path d="M16 16l5.5 5.5" /></svg>
      <div style={{fontSize:80, fontWeight:600, color:q ? C.ink : '#B5B6AA', letterSpacing:-1.5, whiteSpace:'pre'}}>{q || 'Search stocks'}<span style={{display:'inline-block', width:6, height:76, background:C.mid, marginLeft:8, verticalAlign:'middle', opacity:!miss && f%20 < 12 ? 1 : 0}} /></div></div>
    <div style={{height:230*p, borderTop:p > 0 ? '3px solid #ECE9DF' : undefined, overflow:'hidden'}}><div style={{height:230, display:'flex', alignItems:'center', justifyContent:'center', gap:34}}><svg width="80" height="80" viewBox="0 0 100 100" style={{transform:`scale(${pop(f, b(5) + 3, 10)})`}}><circle cx="50" cy="50" r="50" fill={C.red} /><path d="M33 33L67 67M67 33L33 67" stroke="#fff" strokeWidth="11" strokeLinecap="round" /></svg><div style={{fontSize:72, fontWeight:700, color:C.red}}>Not on the stock market</div></div></div></div>; };

/** Insiders sit inside the ring with the company; then the camera pulls back to everyone outside it. */
const Ring:React.FC = () => { const f = useF(), a = b(10), t = b(14.5), z = keys(f, [[a,1.0],[t - 5,1.06],[t + 16,.82],[b(19),.8]]), dash = 2*Math.PI*330;
  return <div style={abs({left:960, top:665, transform:`scale(${z})`})}><svg width="1" height="1" style={{overflow:'visible', position:'absolute'}}>
    {Array.from({length:64}, (_, i) => { const an = i*2.39996, r = 445 + Math.sqrt(i)*105, x = Math.cos(an)*r, y = Math.sin(an)*r*.72; return y > -400 && Math.hypot(x, y) > 420 && <Person key={i} x={x} y={y + Math.sin(f/8 + i)*5} c="#6A7262" s={pop(f, t + 2 + rnd(i)*10, 14)} />; })}
    <circle r="330" fill="#10160B" stroke={C.lime} strokeWidth="10" strokeDasharray={dash} strokeDashoffset={dash*(1 - tw(f, a, 18, 0, 1, io))} transform="rotate(-90)" />
    {[0,1,2,3,4,5].map((i) => { const an = i*Math.PI/3 + Math.PI/6 + f/240; return <Person key={i} x={Math.cos(an)*235} y={Math.sin(an)*235} c={C.lime} s={pop(f, a + 6 + i*3, 12)*1.08} />; })}</svg>
    <Img src={staticFile('company-logos/openai.png')} style={abs({width:230, left:-115, top:-128, transform:`scale(${pop(f, a, 12)})`})} /></div>; };

/** A loan as a round token; one slice of it is yours. */
const Slice:React.FC = () => { const f = useF(), p = tw(f, b(40.5), 16), th = .62, R = 300, x = Math.cos(-th)*R, y = Math.sin(th)*R, d = 72*p, q = pop(f, b(39), 14);
  return <svg width="760" height="760" viewBox="-380 -380 760 760" style={abs({left:110, top:160, overflow:'visible', transform:`scale(${q}) rotate(${(1-q)*-90}deg)`})}>
    <path d={`M0 0 L${x} ${y} A${R} ${R} 0 1 1 ${x} ${-y}z`} fill="#26321B" stroke="#55703B" strokeWidth="8" strokeLinejoin="round" /><g transform="translate(-135,26)"><text textAnchor="middle" fontSize="80" fontWeight="700" fill="#93AE77">Loan</text></g>
    <g transform={`translate(${d},0) scale(${1 + .05*p})`}><path d={`M0 0 L${x} ${-y} A${R} ${R} 0 0 1 ${x} ${y}z`} fill={C.lime} stroke="#F2FFDD" strokeWidth="8" strokeLinejoin="round" /><text x="196" y="19" textAnchor="middle" fontSize="60" fontWeight="800" fill={C.ink} opacity={p}>You</text></g></svg>; };

/** The value moves both ways. */
const Wave:React.FC = () => { const f = useF(), t0 = b(43), n = 120, p = tw(f, t0, b(47) - t0 - 6, .04, 1, (x) => x), Y = (u:number) => 730 - 130*Math.sin(u*9.2) - 60*Math.sin(u*21 + 1), X = (u:number) => 200 + u*1500;
  const pts = Array.from({length:n}, (_, i) => i/(n - 1)).filter((u) => u <= p), cx = X(p), cy = Y(p);
  return <><svg width="1920" height="1080" style={abs({inset:0})}><line x1="200" x2="1720" y1="730" y2="730" stroke="#3E4A32" strokeWidth="4" strokeDasharray="4 18" strokeLinecap="round" /><path d={pts.map((u, i) => `${i ? 'L' : 'M'}${X(u)} ${Y(u)}`).join(' ') + ` L${cx} ${cy}`} fill="none" stroke={C.lime} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <Coin size={150} logo="openai" ry={Math.sin(f/9)*22} style={{position:'absolute', left:cx - 75, top:cy - 75}} /></>; };

/** Ending: the insiders' ring from the start breaks open and everyone who was waiting walks in. */
const Open:React.FC = () => { const f = useF(), a = b(55), o = tw(f, a + 8, 34, 0, 1, io), r = 215 + 235*o, seg = 2*Math.PI*r/6;
  return <><div style={abs({left:960, top:440, transform:'scale(.88)'})}><svg width="1" height="1" style={{overflow:'visible', position:'absolute'}}>
    <circle r={r} fill="none" stroke={C.lime} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${seg*(1 - .42*o)} ${seg*.42*o}`} transform={`rotate(${-90 + 50*o + f*.25})`} />
    {Array.from({length:30}, (_, i) => { const an = i*2.39996 + .4, end = 225 + Math.sqrt((i + 1)/30)*165, p = tw(f, a + 12 + rnd(i)*20, 34, 0, 1, io), q = 1250 - (1250 - end)*p, x = Math.cos(an)*q, y = Math.sin(an)*q; return <Person key={i} x={x} y={y + Math.abs(Math.sin(f/3 + i))*-14*Math.sin(Math.PI*p)} s={.78} c={q < r - 6 ? C.lime : '#6A7262'} />; })}</svg>
    <Mark size={250} a={a - 6} style={abs({left:-125, top:-123})} /></div>
    <div style={abs({left:0, right:0, top:880})}><Say t="Another *way* *in.*" a={b(57)} size={122} /></div></>; };

export const V2:React.FC = () => { const f = useF();
  return <Fill style={{fontFamily:'Outfit', background:C.canvas}}><Shake at={[b(5), b(19), b(36), b(55)]} amp={16}>
    <Ground bf={BF} />{f < b(10) && <Ground bf={BF} mode="cream" />}<Iris a={b(19) - 2} b={b(23)}><Ground bf={BF} mode="lime" /></Iris><Iris a={b(30) - 3} b={b(36)}><Ground bf={BF} mode="cream" /></Iris><Iris a={b(36) - 1} b={b(39)}><Ground bf={BF} mode="lime" /></Iris>
    <Shot a={0} b={b(10)} i="cut" o="dive" drift={.03}><div style={abs({left:0, right:0, top:150})}>{f < b(5) ? <Say t="Try buying *OpenAI*|on the stock market." a={-40} size={128} color={C.ink} hi={C.mid} /> : <Say t="You can't.|It's still *private.*" a={b(5)} size={128} color={C.ink} hi={C.mid} />}</div><Search /></Shot>
    <Shot a={b(10)} b={b(19)} i="dive" o="shrink" drift={0}><Ring /><div style={abs({left:0, right:0, top:90})}>{f < b(14.5) ? <Say t="*Insiders* and *big* *funds* get in early." a={b(10)} size={96} /> : <Say t="Everyone else has to *wait.*" a={b(14.5)} size={96} />}</div></Shot>
    <Shot a={b(19)} b={b(23)} i="cut" o="dive"><Mid style={{gap:44}}><Logo a={b(19) - 7} size={260} color={C.ink} mark={C.ink} /><Say t="opens another way in." a={b(20)} size={104} color={C.ink} /></Mid></Shot>
    <Shot a={b(23)} b={b(27)} i="dive" o="panL"><div style={abs({left:170, top:270})}><Coin size={540} logo="openai" ry={keys(f, [[b(23),-430],[b(25),-18],[b(27),14]])} rx={6} /></div><div style={abs({left:830, top:330})}><Slam t="T-OpenAI" a={b(23) + 3} size={196} /><Say align="left" t="A token that follows|an investment in OpenAI." a={b(24)} size={76} weight={600} /></div></Shot>
    <Shot a={b(27)} b={b(30)} i="panL" o="dive"><Mid><Say t="Some T-Tokens start from" a={b(27)} size={84} weight={600} /><Slam t="$1" a={b(27) + 5} size={560} /></Mid></Shot>
    <Shot a={b(30)} b={b(36)} i="cut" o="shrink" drift={.12}><Mid><Say t="So do you own|OpenAI *shares?*" a={b(30)} size={176} color={C.ink} hi={C.mid} step={4} /></Mid></Shot>
    <Shot a={b(36)} b={b(39)} i="slam" o="dive"><Mid><Slam t="No." a={b(36) - 4} size={620} g={INK} /></Mid></Shot>
    <Shot a={b(39)} b={b(43)} i="dive" o="panL"><Slice /><div style={abs({left:930, top:380})}><Say align="left" t="You hold a|*slice* *of* *a* *loan.*" a={b(39)} size={140} /></div></Shot>
    <Shot a={b(43)} b={b(47)} i="panL" o="shrink" drift={.02}><Wave /><div style={abs({left:0, right:0, top:140})}><Say t="What you get back depends on|how the *real* *investment* does." a={b(43)} size={100} step={2} /></div></Shot>
    <Shot a={b(47)} b={b(51)} i="dive" o="none"><Mid><Say t="It's *not* risk-free." a={b(47)} size={176} hi={C.redD} /></Mid></Shot>
    <Shot a={b(51)} b={b(55)} i="cut" o="dive"><Mid><Say t="So understand it|*before* you buy." a={b(51)} size={170} /></Mid></Shot>
    <Shot a={b(55)} b={940} i="cut" o="none" drift={.04}><Open /></Shot>
  </Shake></Fill>; };
