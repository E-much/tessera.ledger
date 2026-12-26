import React from 'react';
import {useCurrentFrame} from 'remotion';
import {pathLength, Pt, slice, toPath} from '../geometry';
import {GREEN, rise, STROKE} from '../theme';
/** Dots moving along a closed path, each with a trail that gets shorter as it slows.
 *  `phase` is how far they have moved, as a fraction of the loop; `speed` (px per frame) only sets the trail. */
export const CurrentDots: React.FC<{path: Pt[]; phase: number; speed: number; start: number; count: number; radius?: number; hidden?: number}> = ({path, phase, speed, start, count, radius = 13, hidden = 0}) => {
  const f = useCurrentFrame(); if (f < start) return null;
  const total = pathLength(path), tail = speed*7.5*Math.min(1, (f - start)/20);
  return <g>{Array.from({length: count}, (_, i) => { const d = ((i/count + phase)%1)*total, s = rise(f, start + i, 14), end = total - hidden; if (d < 6 || d > end) return null;
    const p = slice(path, Math.max(0, d - .5), d).pop()!, trail = (len: number, o: number) => <path d={toPath(slice(path, Math.max(0, d - len), d))} fill="none" stroke={GREEN} strokeWidth={STROKE + 1} strokeLinecap="round" strokeLinejoin="round" opacity={o*Math.min(1, s)} />;
    return <g key={i}>{trail(tail, .4)}{trail(tail*.66, .5)}{trail(tail*.33, .75)}<circle cx={p[0]} cy={p[1]} r={radius*s} fill={GREEN} /></g>; })}</g>;
};
