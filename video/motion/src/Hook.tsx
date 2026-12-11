import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {
  C, SANS, MONO, E, clamp, ease, useFonts, camAt, World, Backdrop, DotGrid, Grain, Tile, Card, Label, Counter, MaskWords, TypeOn,
} from './kit';

// Beat sheet (seconds). Re-timed to the voiceover once it exists.
const B = {
  tokenIn: 0.35,      // "T-SpaceX trades at…"
  tokenCount: 1.5,    // "…five hundred thirty-seven"
  spcxIn: 4.0,        // "The SpaceX shares behind it…"
  spcxCount: 5.4,     // "…six hundred seventy-six"
  barFill: 8.0,       // "That's twenty percent cheaper"
  gapSeg: 8.75,
  chip: 9.15,
  pullBack: 10.2,     // "So is something fishy…"
  eyebrow: 11.35,
  head1: 11.55,
  head2: 12.45,
  end: 15,
};

const CAM = [
  {t: 0, x: 1310, y: 690, s: 1.8, r: -1.4},
  {t: 3.5, x: 1320, y: 660, s: 1.66, r: -1},
  {t: 5.2, x: 1470, y: 440, s: 1.48, r: 0.6},
  {t: 7.7, x: 1455, y: 465, s: 1.42, r: 0.4},
  {t: 8.9, x: 1400, y: 610, s: 1.38, r: -0.2},
  {t: 10.2, x: 1385, y: 620, s: 1.33, r: -0.3},
  {t: 11.6, x: 960, y: 540, s: 1.0, r: 0},
  {t: 15, x: 975, y: 540, s: 1.025, r: 0},
];

const GapChip: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lf = f - B.chip * fps;
  const s = spring({frame: lf, fps, config: {damping: 9, stiffness: 180, mass: 0.9}});
  const scale = interpolate(s, [0, 1], [1.7, 1]);
  const shake = lf >= 0 && lf < 6 ? Math.sin(lf * 2.6) * (6 - lf) * 0.9 : 0;
  const op = interpolate(lf, [0, 4], [0, 1], clamp);
  const glow = interpolate(lf, [0, 10, 40], [0, 1, 0.6], clamp);
  return (
    <div style={{position: 'absolute', left: 1600, top: 600, perspective: 2200, opacity: op}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: '-.02em', color: '#fff', background: C.coral,
        borderRadius: 999, padding: '18px 30px', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums',
        boxShadow: `0 20px 40px -12px rgba(255,122,89,${0.6 * glow}), 0 0 0 ${interpolate(lf, [0, 14], [0, 26], clamp)}px rgba(255,122,89,${interpolate(lf, [0, 14], [0.35, 0], clamp)})`,
        transform: `rotateY(-18deg) translate(${shake}px, 0) rotate(-4deg) scale(${scale})`}}>
        −20.5%
      </div>
    </div>
  );
};

const TokenCard: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fill = ease(f, B.barFill * fps, (B.barFill + 0.9) * fps, 0, 0.795);
  const seg = ease(f, B.gapSeg * fps, (B.gapSeg + 0.6) * fps, 0, 1);
  const stripeShift = (f % 30) / 30 * 12;
  const pulse = 0.55 + 0.45 * Math.cos((f / fps) * Math.PI * 1.2);
  return (
    <Card x={1030} y={470} w={560} h={400} inAt={B.tokenIn} ry={-18} rx={6} z={60} from={{y: 160, z: -900, rx: 30}}>
      <Label style={{display: 'flex', justifyContent: 'space-between'}}>
        <span>1 T-SpaceX token</span>
        <span style={{color: C.blue, display: 'flex', alignItems: 'center', gap: 8}}>
          <i style={{width: 9, height: 9, borderRadius: 9, background: C.blue, opacity: pulse, boxShadow: `0 0 0 ${6 * (1 - pulse)}px rgba(61,75,224,.18)`}} />live
        </span>
      </Label>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 150, letterSpacing: '-.05em', lineHeight: 1, marginTop: 34, color: C.blue}}>
        <Counter to={537} start={B.tokenCount} dur={1.15} prefix="$" />
      </div>
      <div style={{fontFamily: SANS, fontSize: 20, fontWeight: 500, color: C.soft, marginTop: 22, opacity: ease(f, (B.tokenCount + 0.6) * fps, (B.tokenCount + 1.1) * fps, 0, 1)}}>Pool price · Dec 9</div>
      {/* track */}
      <div style={{position: 'absolute', left: 48, right: 48, bottom: 44, height: 14, borderRadius: 7, background: '#EEF0F4', opacity: ease(f, (B.barFill - 0.4) * fps, B.barFill * fps, 0, 1)}} />
      <div style={{position: 'absolute', left: 48, bottom: 44, height: 14, borderRadius: 7, background: C.blue, width: `calc((100% - 96px) * ${fill})`}} />
      <div style={{position: 'absolute', right: 48, bottom: 44, height: 14, borderRadius: 7, width: 'calc((100% - 96px) * .205 - 6px)',
        backgroundImage: `repeating-linear-gradient(135deg, ${C.coral} 0 3px, transparent 3px 9px)`, backgroundPosition: `${stripeShift}px 0`,
        boxShadow: `inset 0 0 0 2px ${C.coral}`, transformOrigin: 'left center', transform: `scaleX(${seg})`, opacity: seg > 0 ? 1 : 0}} />
    </Card>
  );
};

const SpcxCard: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const bar = ease(f, B.barFill * fps, (B.barFill + 0.9) * fps, 0, 1);
  return (
    <Card x={1210} y={150} w={560} h={400} inAt={B.spcxIn} ry={-18} rx={6} z={-260} from={{x: 120, y: -140, z: -800, rx: -20}}>
      <Label>5 × SPCX shares</Label>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 150, letterSpacing: '-.05em', lineHeight: 1, marginTop: 34, color: C.ink}}>
        <Counter to={676} start={B.spcxCount} dur={1.15} prefix="$" />
      </div>
      <div style={{fontFamily: SANS, fontSize: 20, fontWeight: 500, color: C.soft, marginTop: 22, opacity: ease(f, (B.spcxCount + 0.6) * fps, (B.spcxCount + 1.1) * fps, 0, 1)}}>5 × $135.13 · Dec 8 close</div>
      <div style={{position: 'absolute', left: 48, right: 48, bottom: 44, height: 14, borderRadius: 7, background: C.ink, transformOrigin: 'left', transform: `scaleX(${bar})`}} />
    </Card>
  );
};

const Headline: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sq = ease(f, B.eyebrow * fps, (B.eyebrow + 0.5) * fps, 0, 1);
  return (
    <div style={{position: 'absolute', left: 120, top: 250, width: 860}}>
      <div style={{fontFamily: MONO, fontSize: 17, letterSpacing: '.14em', textTransform: 'uppercase', color: C.soft, display: 'flex', alignItems: 'center', gap: 14, height: 22}}>
        <i style={{width: 10, height: 10, borderRadius: 3, background: C.blue, transform: `scale(${sq}) rotate(${(1 - sq) * 90}deg)`}} />
        <TypeOn text="T-SpaceX · Solana · Dec 9, 2026" start={B.eyebrow + 0.1} cps={55} style={{color: C.ink}} />
      </div>
      <div style={{marginTop: 40, fontFamily: SANS, fontWeight: 800, fontSize: 128, lineHeight: 0.94, letterSpacing: '-.045em'}}>
        <MaskWords text="20% cheaper." start={B.head1} stagger={4} />
        <MaskWords text="Fishy, or normal?" start={B.head2} stagger={4} blurIn style={{color: C.dim, marginTop: 4}} />
      </div>
    </div>
  );
};

const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const o = ease(f, (B.head1 + 0.4) * fps, (B.head1 + 1) * fps, 0, 1);
  const prog = ease(f, (B.head1 + 0.6) * fps, (B.head1 + 1.4) * fps, 0, 1);
  return (
    <div style={{position: 'absolute', left: 120, right: 120, bottom: 64, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      fontFamily: MONO, fontSize: 15, color: C.faint, letterSpacing: '.06em', opacity: o}}>
      <span>Prices as of Dec 8–9, 2026</span>
      <span style={{display: 'flex', gap: 6}}>
        {Array.from({length: 10}).map((_, i) => (
          <span key={i} style={{width: 22, height: 4, borderRadius: 2, background: '#DADDE6', overflow: 'hidden'}}>
            {i === 0 && <span style={{display: 'block', height: '100%', background: C.ink, width: `${prog * 100}%`}} />}
          </span>
        ))}
      </span>
    </div>
  );
};

const Scene: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cam = camAt(f / fps, CAM);
  return (
    <AbsoluteFill style={{overflow: 'hidden', fontFamily: SANS, color: C.ink}}>
      <Backdrop />
      {/* far layer */}
      <World cam={cam} depth={0.55}>
        <DotGrid />
        <Tile seed="a" x={1760} y={60} size={120} color={C.lav} rot={18} blur={14} />
        <Tile seed="b" x={300} y={-40} size={90} color={C.mint} rot={-10} blur={10} />
      </World>
      {/* main layer */}
      <World cam={cam}>
        <Headline />
        <SpcxCard />
        <TokenCard />
        <GapChip />
        <Tile seed="c" x={930} y={250} size={34} color={C.blue} rot={14} inAt={0.9} />
        <Tile seed="d" x={880} y={900} size={22} color={C.mint} rot={-10} inAt={4.4} />
        <Tile seed="e" x={1820} y={880} size={26} color={C.peach} rot={8} inAt={8.6} />
      </World>
      {/* near layer: big out-of-focus tiles that sweep past */}
      <World cam={cam} depth={1.6}>
        <Tile seed="f" x={-60} y={720} size={200} color={C.peach} rot={-12} blur={18} />
        <Tile seed="g" x={2050} y={-160} size={170} color={C.mint} rot={10} blur={20} />
      </World>
      <Chrome />
      <Grain />
    </AbsoluteFill>
  );
};

export const Hook: React.FC<{blur?: boolean}> = ({blur = true}) =>
  blur ? (
    <CameraMotionBlur shutterAngle={160} samples={6}>
      <Scene />
    </CameraMotionBlur>
  ) : <Scene />;
