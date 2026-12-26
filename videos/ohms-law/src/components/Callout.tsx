import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, fontFamily, GREY, INK, rise} from '../theme';
/** Thin leader line from a part to its label. `side` is the direction the line runs. */
export const Callout: React.FC<{x: number; y: number; side: 1 | -1; name: string; start: number; children: React.ReactNode}> = ({x, y, side, name, start, children}) => {
  const f = useCurrentFrame(), line = ease(f, start, 18), a = rise(f, start + 10), b = rise(f, start + 15), dot = rise(f, start, 12, 170); if (f <= start) return null;
  const row = (s: number): React.CSSProperties => ({opacity: Math.min(1, s), transform: `translateX(${side*-26*(1 - s)}px)`});
  return <><svg width="1920" height="1080" style={{position: 'absolute', inset: 0, overflow: 'visible'}}><circle cx={x} cy={y} r={7*dot} fill={INK} /><line x1={x} x2={x + side*78*line} y1={y} y2={y} stroke={INK} strokeWidth="3" strokeLinecap="round" /></svg>
    <div style={{position: 'absolute', top: y - 45, ...(side > 0 ? {left: x + 100} : {right: 1920 - x + 100}), textAlign: side > 0 ? 'left' : 'right', fontFamily}}>
      <div style={{fontSize: 74, lineHeight: '86px', fontWeight: 700, color: INK, letterSpacing: -1, whiteSpace: 'pre', ...row(a)}}>{children}</div><div style={{fontSize: 34, fontWeight: 500, color: GREY, ...row(b)}}>{name}</div></div></>;
};
