import React from 'react';
import {useCurrentFrame} from 'remotion';
import {BOX, MID, toPath, zigzag} from '../geometry';
import {ease, fontFamily, GREEN, INK, rise} from '../theme';
import {Wire} from './Wire';
/** `length` can be animated to stretch it. The label rolls from `label` to `nextLabel` at `changeAt`. */
export const Resistor: React.FC<{length: number; label: string; nextLabel?: string; changeAt?: number; start: number; labelStart: number}> = ({length, label, nextLabel, changeAt = Infinity, start, labelStart}) => {
  const f = useCurrentFrame(), l = rise(f, labelStart), c = Number.isFinite(changeAt) ? ease(f, changeAt, 20) : 0, x = BOX.right + 78;
  const text = (t: string, o: number, dy: number, fill: string) => o > 0 && <text x={x} y={MID + 23 + dy} fontSize="66" fontWeight="700" fill={fill} opacity={o}>{t}</text>;
  return <g><Wire d={toPath(zigzag(length))} start={start} duration={30} />
    <g opacity={Math.min(1, l)} transform={`translate(${14*(1 - l)},0)`} fontFamily={fontFamily}>{text(label, 1 - Math.min(1, c*2), -44*c, INK)}{nextLabel && text(nextLabel, Math.max(0, c*2 - 1), 44*(1 - c), GREEN)}</g></g>;
};
