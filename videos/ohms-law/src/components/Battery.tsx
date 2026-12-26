import React from 'react';
import {useCurrentFrame} from 'remotion';
import {fontFamily, INK, rise, STROKE} from '../theme';
/** Long plate is positive, short plate is negative. (x, y) is the centre. */
export const Battery: React.FC<{x: number; y: number; gap: number; label: string; start: number; labelStart: number}> = ({x, y, gap, label, start, labelStart}) => {
  const f = useCurrentFrame(), a = rise(f, start), b = rise(f, start + 5), l = rise(f, labelStart);
  const plate = (dy: number, half: number, p: number, w: number) => p > .01 && <line x1={x - half*p} x2={x + half*p} y1={y + dy} y2={y + dy} stroke={INK} strokeWidth={w} strokeLinecap="round" />;
  return <g>{plate(-gap/2, 78, a, STROKE)}{plate(gap/2, 40, b, STROKE + 7)}
    <g opacity={Math.min(1, l)} transform={`translate(${-14*(1 - l)},0)`} fontFamily={fontFamily} fill={INK}><text x={x - 112} y={y + 23} textAnchor="end" fontSize="66" fontWeight="700">{label}</text><text x={x + 66} y={y - 38} textAnchor="middle" fontSize="42" fontWeight="500">+</text><text x={x + 66} y={y + 66} textAnchor="middle" fontSize="42" fontWeight="500">−</text></g></g>;
};
