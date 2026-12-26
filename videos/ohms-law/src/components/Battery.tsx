import React from 'react';
import {useCurrentFrame} from 'remotion';
import {fontFamily, INK, rise, STROKE} from '../theme';
/** Long plate is positive, short plate is negative. (x, y) is the centre. */
export const Battery: React.FC<{x: number; y: number; gap: number; start: number}> = ({x, y, gap, start}) => {
  const f = useCurrentFrame(), plate = (dy: number, half: number, at: number, w: number) => { const p = rise(f, at, 12, 150); return p > .01 && <line x1={x - half*p} x2={x + half*p} y1={y + dy} y2={y + dy} stroke={INK} strokeWidth={w} strokeLinecap="round" />; };
  const sign = (t: string, dy: number, at: number) => { const s = rise(f, at); return <text x={x - 62} y={y + dy} textAnchor="middle" fontFamily={fontFamily} fontSize="42" fontWeight="700" fill={INK} opacity={Math.min(1, s)} transform={`translate(${12*(1 - s)},0)`}>{t}</text>; };
  return <g>{plate(-gap/2, 74, start, STROKE)}{plate(gap/2, 40, start + 5, STROKE + 7)}{sign('+', -44, start + 14)}{sign('−', 72, start + 18)}</g>;
};
