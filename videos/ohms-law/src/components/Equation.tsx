import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, fontFamily, GREEN, INK, rise} from '../theme';
/** Words arrive one after another. Wrap a word in *stars* to make it green. `end` lifts the line away. */
export const Equation: React.FC<{text: string; start: number; end?: number; size?: number; stagger?: number}> = ({text, start, end = Infinity, size = 74, stagger = 4}) => {
  const f = useCurrentFrame(), out = Number.isFinite(end) ? ease(f, end, 14) : 0; if (f < start || out >= 1) return null;
  return <div style={{fontFamily, fontSize: size, fontWeight: 700, lineHeight: 1.2, letterSpacing: -size*.015, display: 'flex', gap: size*.27, whiteSpace: 'pre', opacity: 1 - out, transform: `translateY(${-size*.4*out}px)`}}>
    {text.split(' ').map((w, i) => { const s = rise(f, start + i*stagger); return <span key={i} style={{color: w.startsWith('*') ? GREEN : INK, opacity: Math.min(1, s), transform: `translateY(${size*.35*(1 - s)}px)`}}>{w.replace(/\*/g, '')}</span>; })}</div>;
};
