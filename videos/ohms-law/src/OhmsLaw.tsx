import React from 'react';
import {AbsoluteFill, Audio, interpolateColors, staticFile, useCurrentFrame} from 'remotion';
import {Battery} from './components/Battery'; import {Callout} from './components/Callout'; import {Camera} from './components/Camera'; import {CurrentDots} from './components/CurrentDots'; import {Equation, MorphEquation} from './components/Equation'; import {Readout} from './components/Readout'; import {Resistor, resistorWidth} from './components/Resistor'; import {Odometer, Wheel} from './components/Roll'; import {Wire} from './components/Wire';
import {bottomLeft, bottomRight, BOX, GAP, loop, MID, topLeft, topRight, topWire, toPath} from './geometry';
import {ease, fontFamily, GREEN, GREY, INK, measure, ohmsAt, rise, STROKE, WHITE} from './theme';
import {AMPS_A, T, VOLTS} from './timing';

const PX_PER_AMP = 2.6;   // dot speed follows the current, so half the current is half the speed
const COLUMN = 1330, TITLE = 210, UNDERLINE_Y = 655;

/** Letters rise out of a mask one by one, then leave the same way. */
const Title: React.FC = () => { const f = useCurrentFrame(); if (f > T.title.exit + 34) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 385, display: 'flex', justifyContent: 'center', overflow: 'hidden', height: TITLE*1.2, fontFamily, fontWeight: 700, fontSize: TITLE, lineHeight: `${TITLE*1.16}px`, color: INK, whiteSpace: 'pre'}}>{[...'Ohm’s Law'].map((c, i) => { const s = rise(f, T.title.letters + i*2.2, 15), o = ease(f, T.title.exit + i*1.2, 18); return <span key={i} style={{display: 'inline-block', transform: `translateY(${TITLE*1.2*(1 - s) - TITLE*1.25*o}px) rotate(${(1 - s)*7}deg)`}}>{c}</span>; })}</div>; };

/** The title underline travels up and turns into the top wire. */
const Underline: React.FC = () => { const f = useCurrentFrame(), {underline, handoff} = T.title, draw = ease(f, underline, 32), m = ease(f, handoff, 40), half = measure('Ohm’s Law', TITLE)/2 - 8, [a, b] = topWire;
  const mix = (p: number, q: number) => p + (q - p)*m, x1 = mix(960 - half, a[0]), x2 = mix(960 + half, b[0]), y = mix(UNDERLINE_Y, a[1]);
  return draw > 0 ? <line x1={x1} x2={x1 + (x2 - x1)*draw} y1={y} y2={y} stroke={interpolateColors(ease(f, handoff + 14, 28), [0, 1], [GREEN, INK])} strokeWidth={mix(13, STROKE)} strokeLinecap="round" /> : null; };

const Circuit: React.FC = () => { const f = useCurrentFrame(), {build, flow, increase, outro} = T;
  const length = 230 + 165*rise(f, increase.change + 4, 8.5, 70), m = ease(f, outro.start, 48), cx = (BOX.left + BOX.right)/2, k = 1 - .53*m, zoom = `translate(${cx + (960 - cx)*m}px,${MID + (222 - MID)*m}px) scale(${k}) translate(${-cx}px,${-MID}px)`;
  return <AbsoluteFill style={{transformOrigin: '0 0', transform: zoom}}><svg width="1920" height="1080" style={{position: 'absolute', overflow: 'visible'}}>
      <Underline /><Wire d={toPath(topLeft)} start={build.legs} duration={24} /><Wire d={toPath(topRight(length))} start={build.legs} duration={28} />
      <Battery x={BOX.left} y={MID} gap={GAP} start={build.battery} /><Resistor length={length} start={build.resistor} />
      <Wire d={toPath(bottomLeft)} start={build.close - 6} duration={44} /><Wire d={toPath(bottomRight(length))} start={build.close} duration={38} />
      <CurrentDots path={loop(length, resistorWidth(length))} speed={(i) => PX_PER_AMP*VOLTS/ohmsAt(i)} start={flow.start} hidden={GAP + 14} /></svg>
    <Callout x={BOX.left + 104} y={MID} side={1} name="Battery" start={build.callouts}>{`${VOLTS} V`}</Callout>
    <Callout x={BOX.right - 72} y={MID} side={-1} name="Resistor" start={build.callouts + 12}><Wheel at={ohmsAt(f)} size={74} /> Ω</Callout></AbsoluteFill>; };

const Numbers: React.FC = () => { const f = useCurrentFrame(), {flow, increase, outro} = T; if (f < flow.start) return null;
  const amps = VOLTS/ohmsAt(f), counting = AMPS_A*ease(f, flow.readout + 6, flow.count), swap = ease(f, increase.change - 10, 16), H = 74*1.16;
  const leave = (i: number): React.CSSProperties => { const o = ease(f, outro.start + i*4, 18); return {position: 'absolute', left: COLUMN, opacity: 1 - o, transform: `translateX(${70*o}px)`}; };
  // "3 A" hands over to a live number, so the equation is true on every frame of the change
  const result = <span style={{display: 'inline-block', position: 'relative', overflow: 'hidden', height: H, width: 250, verticalAlign: 'bottom'}}><span style={{position: 'absolute', transform: `translateY(${-H*swap}px)`}}>{`${AMPS_A} A`}</span><span style={{position: 'absolute', transform: `translateY(${H*(1 - swap)}px)`, display: 'flex'}}><Odometer value={amps} size={74} />{' A'}</span></span>;
  return <><MorphEquation from={{tokens: ['I', '=', 'V', '÷', 'R'], x: COLUMN, y: 300, size: 74, align: 'left'}} to={{tokens: ['V', '=', 'I', '×', 'R'], x: 960, y: 610, size: 250, align: 'center'}} order={[2, 1, 0, 3, 4]} start={flow.symbolic} morph={outro.morph} duration={outro.morphLength} />
    {f < outro.start + 30 && <><div style={{...leave(0), top: 360}}><Equation size={74} start={flow.numeric} parts={[{node: `${VOLTS}`}, {node: '÷'}, {node: <Wheel at={ohmsAt(f)} size={74} />}, {node: '='}, {node: result, color: GREEN}]} /></div>
    <div style={{...leave(1), top: 548}}><Readout label="Current" unit="A" value={f < increase.change ? counting : amps} start={flow.readout} /></div></>}</>; };

const Closing: React.FC = () => { const f = useCurrentFrame(); if (f < T.outro.line) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center', gap: 16, fontFamily, fontWeight: 500, fontSize: 60, color: GREY}}>{'More resistance, less current.'.split(' ').map((w, i) => { const s = rise(f, T.outro.line + i*5 + (i > 1 ? 10 : 0)); return <span key={i} style={{opacity: Math.min(1, s), transform: `translateY(${34*(1 - s)}px)`}}>{w}</span>; })}</div>; };

/** Set `voiceover` to a file name in public/ (for example "voiceover.mp3") to add the narration. */
export const OhmsLaw: React.FC<{voiceover: string | null}> = ({voiceover}) => <AbsoluteFill style={{background: WHITE}}>
  <Camera><Title /><Circuit /><Numbers /><Closing /></Camera>{voiceover && <Audio src={staticFile(voiceover)} />}</AbsoluteFill>;
