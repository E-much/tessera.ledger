import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {easeInOut, fontFamily, GREEN, GREY, rise} from '../theme';
export type Count = {at: number; duration: number; to: number};
/** A number that counts to each value in turn. */
export const Readout: React.FC<{label: string; unit: string; from?: number; counts: Count[]; start: number; decimals?: number}> = ({label, unit, from = 0, counts, start, decimals = 1}) => {
  const f = useCurrentFrame(), s = rise(f, start); let v = from;
  for (const c of counts) v = interpolate(f, [c.at, c.at + c.duration], [v, c.to], {easing: easeInOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{fontFamily, opacity: Math.min(1, s), transform: `translateY(${24*(1 - s)}px)`}}><div style={{fontSize: 40, fontWeight: 500, color: GREY}}>{label}</div>
    <div style={{fontSize: 190, fontWeight: 700, color: GREEN, letterSpacing: -6, lineHeight: 1.15, fontVariantNumeric: 'tabular-nums', whiteSpace: 'pre'}}>{v.toFixed(decimals)}<span style={{fontSize: 96, letterSpacing: 0}}> {unit}</span></div></div>;
};
