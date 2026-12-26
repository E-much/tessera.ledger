import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, INK, STROKE} from '../theme';
/** Draws itself along any SVG path. */
export const Wire: React.FC<{d: string; start: number; duration: number; color?: string; width?: number}> = ({d, start, duration, color = INK, width = STROKE}) => {
  const p = ease(useCurrentFrame(), start, duration);
  return p > 0 ? <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={p < 1 ? '1 1' : undefined} strokeDashoffset={p < 1 ? 1 - p : undefined} /> : null;
};
