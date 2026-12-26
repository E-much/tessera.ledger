import React from 'react';
import {useCurrentFrame} from 'remotion';
import {fontFamily, GREEN, GREY, rise} from '../theme';
import {Odometer} from './Roll';
/** Big live number with rolling digits. */
export const Readout: React.FC<{label: string; unit: string; value: number; start: number; size?: number}> = ({label, unit, value, start, size = 210}) => {
  const f = useCurrentFrame(), a = rise(f, start), b = rise(f, start + 4), c = rise(f, start + 9), st = (s: number, y = 40): React.CSSProperties => ({opacity: Math.min(1, s), transform: `translateY(${y*(1 - s)}px)`});
  return <div style={{fontFamily}}><div style={{fontSize: 40, fontWeight: 500, color: GREY, ...st(a, 24)}}>{label}</div>
    <div style={{display: 'flex', alignItems: 'flex-end', fontWeight: 700, color: GREEN, marginLeft: -size*.05}}><span style={st(b)}><Odometer value={value} size={size} /></span><span style={{fontSize: size*.48, lineHeight: `${size*.74}px`, marginLeft: size*.1, ...st(c)}}>{unit}</span></div></div>;
};
