import React from 'react';
import {useCurrentFrame} from 'remotion';
import {pathLength, Pt, slice, toPath} from '../geometry';
import {GREEN, rise, STROKE} from '../theme';
/** Dots moving along a closed path, each with a trail that gets shorter as it slows.
 *  `speed` is in pixels per frame: a number, or a function of the frame. Distance is added up
 *  frame by frame, so a change of speed never makes the dots jump. */
export const CurrentDots: React.FC<{path: Pt[]; speed: number | ((frame: number) => number); start: number; count?: number; radius?: number; hidden?: number}> = ({path, speed, start, count = 16, radius = 14, hidden = 0}) => {
  const f = useCurrentFrame(); if (f < start) return null;
  const v = (i: number) => typeof speed === 'number' ? speed : speed(i); let travelled = 0; for (let i = start; i < f; i++) travelled += v(i)*rise(i, start, 30, 40);
  const total = pathLength(path), base = 2700, tail = v(f)*11*Math.min(1, (f - start)/20);   // measured as a fraction of the loop, so the loop can change length
  return <g>{Array.from({length: count}, (_, i) => { const d = ((i/count + travelled/base)%1)*total, s = rise(f, start + i*1.5, 14), end = total - hidden; if (d < 6 || d > end) return null;
    const p = slice(path, Math.max(0, d - .5), d).pop()!, trail = (len: number, o: number) => <path d={toPath(slice(path, Math.max(0, d - len), d))} fill="none" stroke={GREEN} strokeWidth={STROKE + 1} strokeLinecap="round" strokeLinejoin="round" opacity={o*Math.min(1, s)} />;
    return <g key={i}>{trail(tail, .4)}{trail(tail*.66, .5)}{trail(tail*.33, .75)}<circle cx={p[0]} cy={p[1]} r={radius*s} fill={GREEN} /></g>; })}</g>;
};
