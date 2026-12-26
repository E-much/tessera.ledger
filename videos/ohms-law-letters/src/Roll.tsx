import React from 'react';
/** One odometer wheel. `at` can be fractional: 3.5 shows the wheel halfway between 3 and 4. */
export const Wheel: React.FC<{at: number; size: number}> = ({at, size}) => {
  const lo = Math.floor(at), t = at - lo, h = size*1.16, cell = (n: number, y: number) => <span style={{position: 'absolute', inset: 0, textAlign: 'center', transform: `translateY(${y*h}px)`}}>{((n%10) + 10)%10}</span>;
  return <span style={{display: 'inline-block', position: 'relative', overflow: 'hidden', width: size*.63, height: h, lineHeight: `${h}px`, fontSize: size, verticalAlign: 'bottom'}}>{cell(lo, -t)}{t > 0 && cell(lo + 1, 1 - t)}</span>;
};
/** A number with rolling digits. Each wheel turns only while the one to its right passes 9. */
export const Odometer: React.FC<{value: number; size: number; decimals?: 0 | 1}> = ({value, size, decimals = 1}) => {
  const tenths = value*10, units = Math.floor(value + 1e-9) + Math.max(0, (value + 1e-9)%1*10 - 9);
  return <span style={{display: 'inline-flex'}}>{decimals ? <><Wheel at={units} size={size} /><span style={{fontSize: size, lineHeight: `${size*1.16}px`, width: size*.26, textAlign: 'center'}}>.</span><Wheel at={Math.abs(tenths - Math.round(tenths)) < 1e-6 ? Math.round(tenths) : tenths} size={size} /></> : <Wheel at={value} size={size} />}</span>;
};
