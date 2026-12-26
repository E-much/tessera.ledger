import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, easeInOut, INK} from '../theme';
import {CAMERA} from '../timing';
/** Moves everything inside it along CAMERA. A faint dot grid behind travels a little slower, which gives depth. */
export const Camera: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame(), at = (k: 1 | 2 | 3) => interpolate(f, CAMERA.map((c) => c[0]), CAMERA.map((c) => c[k]), {easing: easeInOut, ...clamp});
  const x = at(1), y = at(2), z = at(3), move = (d: number) => `translate(960px,540px) scale(${1 + (z - 1)*d}) translate(${-(960 + (x - 960)*d)}px,${-(540 + (y - 540)*d)}px)`;
  return <AbsoluteFill><AbsoluteFill style={{transformOrigin: '0 0', transform: move(.55), opacity: interpolate(f, [0, 40], [0, 1], clamp)}}>
      <svg width="1920" height="1080" style={{overflow: 'visible'}}><defs><pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><circle cx="30" cy="30" r="2.4" fill={INK} opacity=".13" /></pattern></defs><rect x="-600" y="-600" width="3120" height="2280" fill="url(#grid)" /></svg></AbsoluteFill>
    <AbsoluteFill style={{transformOrigin: '0 0', transform: move(1)}}>{children}</AbsoluteFill></AbsoluteFill>;
};
