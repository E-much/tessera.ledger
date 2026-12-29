import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {createStage} from './world/stage.js'; import {SCENES} from './scenes.js'; import {STILL_CAPTIONS} from './captions.js';
const FONTS = [['Playfair', 700, 'playfair-display-latin-700-normal'], ['Playfair', 900, 'playfair-display-latin-900-normal'], ['Oswald', 500, 'oswald-latin-500-normal'], ['Oswald', 700, 'oswald-latin-700-normal'], ['Inter', 500, 'inter-latin-500-normal'], ['Inter', 600, 'inter-latin-600-normal'], ['Inter', 700, 'inter-latin-700-normal'], ['Outfit', 600, 'outfit-600'], ['Outfit', 800, 'outfit-800']];
let fonts; const loadFonts = () => fonts || (fonts = Promise.all(FONTS.map(async ([f, w, u]) => { const x = new FontFace(f, `url(${staticFile(`fonts/${u}.woff2`)})`, {weight: String(w)}); await x.load(); document.fonts.add(x); })));
const shadow = '0 3px 0 rgba(0,0,0,.55), 0 0 26px rgba(0,0,0,.75), 0 8px 34px rgba(0,0,0,.8)';
export const Caption = ({words, hot}) => <div style={{position: 'absolute', left: 60, right: 60, top: 1296, height: 224, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', gap: '0 24px', fontFamily: 'Outfit', fontWeight: 800, fontSize: 94, lineHeight: 1.08, letterSpacing: -1.5, textShadow: shadow}}>{words.map((w, i) => <span key={i} style={{color: i === hot ? '#ffcf5e' : '#fffaf0', transform: i === hot ? 'scale(1.05)' : 'none'}}>{w}</span>)}</div>;
const EndCard = () => <div style={{position: 'absolute', left: 70, right: 70, top: 210, textAlign: 'center', fontFamily: 'Outfit', color: '#fffaf0', textShadow: shadow}}><div style={{fontWeight: 800, fontSize: 126, lineHeight: 1.02, letterSpacing: -3}}>Follow so you<br />don't miss it.</div></div>;
export const Main = () => {
  const f = useCurrentFrame(), {fps, width, height} = useVideoConfig(), t = f / fps, ref = useRef(null), stage = useRef(null), [ready, setReady] = useState(false), [h] = useState(() => delayRender('world', {timeoutInMilliseconds: 240000}));
  let i = SCENES.length - 1; while (i && t < SCENES[i].at - 1e-6) i--; const s = SCENES[i];
  useLayoutEffect(() => { loadFonts().then(() => { stage.current = createStage(ref.current, width, height); setReady(true); }); }, []);
  useLayoutEffect(() => { if (!ready) return; const t0 = performance.now(); stage.current.render(s.run, t - s.at, f); stage.current.S.r.getContext().finish(); console.log(`draw ${f} ${Math.round(performance.now() - t0)}ms`); continueRender(h); }, [ready, f]);
  const c = STILL_CAPTIONS[s.id];
  return <AbsoluteFill style={{background: '#050b08'}}><canvas ref={ref} width={width} height={height} style={{width, height}} /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 60%, rgba(4,10,7,.55) 69%, rgba(4,10,7,.55) 79%, rgba(4,10,7,.3) 100%)'}} />{s.id === 'end' && <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(4,10,7,.75) 0%, rgba(4,10,7,.66) 30%, transparent 44%)'}} />}{s.id === 'end' && <EndCard />}{c && <Caption {...c} />}</AbsoluteFill>;
};
