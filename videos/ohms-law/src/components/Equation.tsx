import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, fontFamily, INK, measure, rise} from '../theme';
/** A row of parts that spring in one after another. A part can be text or any element, such as a rolling digit. */
export const Equation: React.FC<{parts: {node: React.ReactNode; color?: string}[]; start: number; size: number; stagger?: number}> = ({parts, start, size, stagger = 5}) => {
  const f = useCurrentFrame();
  return <div style={{fontFamily, fontSize: size, lineHeight: `${size*1.16}px`, fontWeight: 700, display: 'flex', gap: size*.26, whiteSpace: 'pre'}}>{parts.map(({node, color = INK}, i) => { const s = rise(f, start + i*stagger); return <span key={i} style={{color, opacity: Math.min(1, s), transform: `translateY(${size*.5*(1 - s)}px)`}}>{node}</span>; })}</div>;
};

type Row = {tokens: string[]; x: number; y: number; size: number; align: 'left' | 'center'};
/** Centre of every token in a row. */
const layout = ({tokens, x, size, align}: Row) => { const gap = size*.26, w = tokens.map((t) => measure(t, size)), total = w.reduce((a, b) => a + b, 0) + gap*(w.length - 1); let c = align === 'left' ? x : x - total/2; return tokens.map((_, i) => { const m = c + w[i]/2; c += w[i] + gap; return m; }); };
/** `grow` scales a letter from its baseline. "I = V ÷ R" whose letters travel and rearrange into "V = I × R". `order` says which place in `to` each token of `from` moves to. */
export const MorphEquation: React.FC<{from: Row; to: Row; order: number[]; start: number; morph: number; duration: number; colors?: Record<string, string>; grow?: Record<string, number>}> = ({from, to, order, start, morph, duration, colors = {}, grow = {}}) => {
  const f = useCurrentFrame(), a = layout(from), b = layout(to); if (f < start) return null;
  return <>{from.tokens.map((t, i) => { const j = order[i], s = rise(f, start + i*5), m = ease(f, morph + 6 + i*2, duration), down = ease(f, morph, duration*.62), next = to.tokens[j], swap = t !== next, dx = b[j] - a[i];
    const x = a[i] + dx*m, lift = i === j ? 0 : Math.sin(Math.PI*m)*(j < i ? -140 : 170), y = from.y + (to.y - from.y)*down + lift + from.size*.5*(1 - s), k = (from.size + (to.size - from.size)*m)/to.size;
    const glyph = (g: string, o: number, r: number) => o > 0 && <div style={{position: 'absolute', left: x - 300, width: 600, top: y - to.size*.58, textAlign: 'center', fontFamily, fontWeight: 700, fontSize: to.size, lineHeight: `${to.size*1.16}px`, color: colors[g] ?? INK, opacity: o*Math.min(1, s), transform: `translateY(${.336*to.size*k*(1 - (grow[g] ?? 1))}px) scale(${k*(grow[g] ?? 1)}) rotate(${r}deg)`}}>{g}</div>;
    return <React.Fragment key={i}>{glyph(t, swap ? Math.max(0, 1 - m*2) : 1, swap ? m*90 : 0)}{swap && glyph(next, Math.max(0, m*2 - 1), (m - 1)*90)}</React.Fragment>; })}</>;
};
