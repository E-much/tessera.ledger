import React from 'react';
import {useCurrentFrame} from 'remotion';
import {pathLength, pointAt, Pt} from '../geometry';
import {ease, GREEN} from '../theme';
/** Dots moving along a closed path. `speed` is in pixels per frame: a number, or a function of the frame.
 *  Distance is added up frame by frame, so a speed change never makes the dots jump. */
export const CurrentDots: React.FC<{path: Pt[]; speed: number | ((frame: number) => number); start: number; count?: number; radius?: number; hide?: (p: Pt) => boolean}> = ({path, speed, start, count = 20, radius = 13, hide}) => {
  const f = useCurrentFrame(); if (f < start) return null;
  let travelled = 0; for (let i = start; i < f; i++) travelled += typeof speed === 'number' ? speed : speed(i);
  const total = pathLength(path), base = 2400;   // the loop is measured as a fraction, so it can change length smoothly
  return <g>{Array.from({length: count}, (_, i) => { const u = (i/count + travelled/base)%1, p = pointAt(path, u*total), s = ease(f, start + i, 12); return hide?.(p) ? null : <circle key={i} cx={p[0]} cy={p[1]} r={radius*s} fill={GREEN} />; })}</g>;
};
