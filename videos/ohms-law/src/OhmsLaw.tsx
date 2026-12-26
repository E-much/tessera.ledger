import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Battery} from './components/Battery'; import {CurrentDots} from './components/CurrentDots'; import {Equation} from './components/Equation'; import {Readout} from './components/Readout'; import {Resistor} from './components/Resistor'; import {Wire} from './components/Wire';
import {BOX, GAP, MID, Pt, toPath, wireBack, wireOut, zigzag} from './geometry';
import {ease, fontFamily, GREEN, GREY, INK, rise, WHITE} from './theme';
import {AMPS_A, AMPS_B, OHMS_A, OHMS_B, T, VOLTS} from './timing';

const PX_PER_AMP = 2;   // dot speed follows the current: 3 A = 6 px per frame, 1.5 A = 3 px per frame

const Title: React.FC = () => { const f = useCurrentFrame(), s = rise(f, T.title.start + 6), line = ease(f, T.title.start + 26, 30), out = ease(f, T.title.end - 16, 16); if (f >= T.title.end) return null;
  return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - out, transform: `translateY(${-40*out}px)`}}><div style={{fontFamily, fontWeight: 700, fontSize: 176, letterSpacing: -6, color: INK, opacity: Math.min(1, s), transform: `translateY(${50*(1 - s)}px)`}}>Ohm’s Law</div>
    <div style={{width: 836, height: 12, borderRadius: 6, background: GREEN, marginTop: 14, transform: `scaleX(${line})`, transformOrigin: 'left'}} /></AbsoluteFill>; };

const Circuit: React.FC = () => { const f = useCurrentFrame(), {build, flow, increase, outro} = T, length = 210 + 170*ease(f, increase.change, increase.length), m = ease(f, outro.start, outro.move);
  const loop: Pt[] = [...wireOut(length), ...zigzag(length).slice(1), ...wireBack(length).slice(1), [BOX.left, MID - GAP/2]];
  const speed = (i: number) => PX_PER_AMP*(AMPS_A + (AMPS_B - AMPS_A)*ease(i, increase.change, increase.length));
  const cx = (BOX.left + BOX.right)/2, scale = 1 - .5*m;
  return <svg width="1920" height="1080" style={{position: 'absolute', overflow: 'visible'}}><g transform={`translate(${cx + (960 - cx)*m},${MID + (250 - MID)*m}) scale(${scale}) translate(${-cx},${-MID})`}>
    <Wire d={toPath(wireOut(length))} start={build.wireOut} duration={46} /><Wire d={toPath(wireBack(length))} start={build.wireBack} duration={46} />
    <Battery x={BOX.left} y={MID} gap={GAP} label={`${VOLTS} V`} start={build.battery} labelStart={build.labels} />
    <Resistor length={length} label={`${OHMS_A} Ω`} nextLabel={`${OHMS_B} Ω`} changeAt={increase.change + 16} start={build.resistor} labelStart={build.labels + 6} />
    <CurrentDots path={loop} speed={speed} start={flow.start} hide={([x, y]) => x === BOX.left && Math.abs(y - MID) < GAP/2 + 12} /></g></svg>; };

const Numbers: React.FC = () => { const f = useCurrentFrame(), {flow, increase, outro} = T, out = ease(f, outro.start, 18); if (f < flow.start || out >= 1) return null;
  const line = (top: number, child: React.ReactNode) => <div style={{position: 'absolute', left: 1340, top}}>{child}</div>;
  return <AbsoluteFill style={{opacity: 1 - out}}>{line(250, <Equation text="I = V ÷ R" start={flow.symbolic} />)}
    {line(352, <Equation text={`${VOLTS} ÷ ${OHMS_A} = *${AMPS_A}* *A*`} start={flow.numeric} end={increase.change + 10} />)}{line(352, <Equation text={`${VOLTS} ÷ ${OHMS_B} = *${AMPS_B}* *A*`} start={increase.equation} />)}
    {line(560, <Readout label="Current" unit="A" start={flow.readout - 8} counts={[{at: flow.readout, duration: flow.count, to: AMPS_A}, {at: increase.change, duration: increase.length, to: AMPS_B}]} />)}</AbsoluteFill>; };

const Outro: React.FC = () => { const f = useCurrentFrame(), s = rise(f, T.outro.line); if (f < T.outro.start) return null;
  return <><div style={{position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center'}}><Equation text="V = I × R" start={T.outro.formula} size={220} stagger={5} /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', fontFamily, fontWeight: 500, fontSize: 58, letterSpacing: -.6, color: GREY, opacity: Math.min(1, s), transform: `translateY(${24*(1 - s)}px)`}}>More resistance, less current.</div></>; };

/** Set `voiceover` to a file name in public/ (for example "voiceover.mp3") to add the narration. */
export const OhmsLaw: React.FC<{voiceover: string | null}> = ({voiceover}) => <AbsoluteFill style={{background: WHITE}}>
  <Title /><Circuit /><Numbers /><Outro />{voiceover && <Audio src={staticFile(voiceover)} />}</AbsoluteFill>;
