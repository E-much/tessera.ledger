import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {clamp, fontFamily, GREEN, INK, rise, STROKE, WHITE} from '../theme';
/** Ammeter: the standard "A in a circle". It pulses each time a dot reaches it. */
export const Meter: React.FC<{x: number; y: number; r: number; start: number; hits: number[]}> = ({x, y, r, start, hits}) => {
  const f = useCurrentFrame(), s = rise(f, start, 12, 150); if (f <= start) return null;
  const last = hits.filter((h) => h <= f).pop(), glow = last === undefined ? 0 : interpolate(f - last, [0, 11], [1, 0], clamp);
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    {hits.filter((h) => h <= f && f - h < 22).map((h) => { const t = (f - h)/22, o = 1 - (1 - t)**3; return <circle key={h} r={r + 44*o} fill="none" stroke={GREEN} strokeWidth={5*(1 - t)} opacity={.8*(1 - t)} />; })}
    <g transform={`scale(${1 + .09*glow})`}><circle r={r} fill={WHITE} stroke={INK} strokeWidth={STROKE} /><circle r={r - STROKE/2 + .5} fill={GREEN} opacity={glow} />
      <text y={15} textAnchor="middle" fontFamily={fontFamily} fontWeight="700" fontSize="42" fill={glow > .5 ? WHITE : INK}>A</text></g></g>;
};
/** Every dot that passes the meter leaves a tick, and the ticks drift left. Fast current packs them close, slow current spreads them out. */
export const Rhythm: React.FC<{x: number; y: number; width: number; height?: number; perFrame?: number; hits: number[]}> = ({x, y, width, height = 46, perFrame = 2.3, hits}) => {
  const f = useCurrentFrame();
  return <svg width="1920" height="1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{hits.filter((h) => h <= f).map((h) => { const age = f - h, tx = x + width - age*perFrame; if (tx < x) return null;
    const s = rise(age, 0, 11, 190), h2 = height/2*s*(1 + .5*Math.max(0, 1 - age/9)); return <line key={h} x1={tx} x2={tx} y1={y - h2} y2={y + h2} stroke={GREEN} strokeWidth="7" strokeLinecap="round" opacity={Math.min(1, (tx - x)/110)} />; })}</svg>;
};
