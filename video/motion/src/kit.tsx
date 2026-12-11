import React from 'react';
import {
  AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig,
  continueRender, delayRender, staticFile, random,
} from 'remotion';

// ---------- tokens ----------
export const C = {
  ink: '#121826', mute: '#4A5160', soft: '#6B7280', faint: '#8A90A0', dim: '#A3A8B6', line: '#E4E7EE',
  blue: '#3D4BE0', coral: '#FF7A59', peach: '#FFC9B3', mint: '#A9E3D9', lav: '#CFC6F7',
  kbg: '#D3F1EC', kfg: '#0E6B62', obg: '#E7E2FB', ofg: '#4B36A8',
};
export const SANS = 'Jakarta, system-ui, sans-serif';
export const MONO = 'PlexMono, ui-monospace, monospace';

export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),      // expo-out: entrances
  in: Easing.bezier(0.7, 0, 0.84, 0),       // exits
  inOut: Easing.bezier(0.65, 0, 0.35, 1),   // on-screen moves / camera
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = (f: number, a: number, b: number, from: number, to: number, easing = E.out) =>
  interpolate(f, [a, b], [from, to], {...clamp, easing});

// ---------- fonts ----------
let fontsLoaded = false;
export const useFonts = () => {
  const [handle] = React.useState(() => (fontsLoaded ? null : delayRender('fonts')));
  React.useEffect(() => {
    if (!handle) return;
    const faces = [
      new FontFace('Jakarta', `url(${staticFile('jakarta.woff')})`, {weight: '200 800'}),
      new FontFace('PlexMono', `url(${staticFile('plexmono.woff')})`),
    ];
    Promise.all(faces.map((f) => f.load())).then((fs) => {
      fs.forEach((f) => document.fonts.add(f));
      fontsLoaded = true;
      continueRender(handle);
    });
  }, [handle]);
};

// ---------- camera: keyframed focus point + zoom, eased between keys ----------
export type CamKey = {t: number; x: number; y: number; s: number; r?: number};
export const camAt = (sec: number, keys: CamKey[]) => {
  if (sec <= keys[0].t) return {...keys[0], r: keys[0].r ?? 0};
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (sec <= b.t) {
      const p = E.inOut((sec - a.t) / (b.t - a.t));
      return {x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, s: a.s + (b.s - a.s) * p, r: (a.r ?? 0) + ((b.r ?? 0) - (a.r ?? 0)) * p, t: sec};
    }
  }
  const l = keys[keys.length - 1];
  return {...l, r: l.r ?? 0};
};

/** World layer. depth<1 = background (moves less), >1 = foreground (moves more). */
export const World: React.FC<{cam: {x: number; y: number; s: number; r: number}; depth?: number; children: React.ReactNode}> = ({cam, depth = 1, children}) => {
  const s = 1 + (cam.s - 1) * depth;
  const tx = 960 - (960 + (cam.x - 960) * depth) * s;
  const ty = 540 - (540 + (cam.y - 540) * depth) * s;
  return (
    <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s}) rotate(${cam.r * depth}deg)`}}>
      {children}
    </AbsoluteFill>
  );
};

// ---------- background ----------
export const Backdrop: React.FC = () => (
  <AbsoluteFill style={{background:
    'radial-gradient(1200px 800px at 72% 42%, #FFFFFF 0%, rgba(255,255,255,0) 70%),' +
    'radial-gradient(900px 700px at 10% 110%, #EEF0FB 0%, rgba(238,240,251,0) 70%), #F2F3F7'}} />
);

export const DotGrid: React.FC<{opacity?: number}> = ({opacity = 1}) => (
  <AbsoluteFill style={{
    left: -1920, top: -1080, width: 1920 * 3, height: 1080 * 3, opacity,
    backgroundImage: 'radial-gradient(rgba(18,24,38,.075) 1.2px, transparent 1.3px)', backgroundSize: '32px 32px',
    WebkitMaskImage: 'radial-gradient(1100px 700px at 50% 50%, #000 0%, transparent 70%)',
  }} />
);

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 12; // animated grain, ~15fps
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.085, mixBlendMode: 'multiply'}}>
      <svg width="1920" height="1080">
        <filter id={`g${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" /></filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Floating pastel tile with slow deterministic drift. */
export const Tile: React.FC<{x: number; y: number; size: number; color: string; rot?: number; blur?: number; seed: string; inAt?: number}> = ({x, y, size, color, rot = 0, blur = 0, seed, inAt = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ph = random(seed) * Math.PI * 2;
  const t = f / fps;
  const dx = Math.sin(t * 0.45 + ph) * 10, dy = Math.cos(t * 0.38 + ph) * 14, dr = Math.sin(t * 0.3 + ph) * 4;
  const s = spring({frame: f - inAt * fps, fps, config: {damping: 16, stiffness: 120}});
  return <div style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '24%', background: color,
    transform: `translate(${dx}px, ${dy}px) rotate(${rot + dr}deg) scale(${s})`, filter: blur ? `blur(${blur}px)` : undefined, opacity: blur ? 0.9 : 1}} />;
};

// ---------- card ----------
export const SHADOW = (k: number) =>
  `0 1px 1px rgba(18,24,38,${0.04 * k}), 0 2px 4px rgba(18,24,38,${0.04 * k}), 0 ${12 * k}px ${24 * k}px -8px rgba(18,24,38,${0.1 * k}), 0 ${40 * k}px ${80 * k}px -24px rgba(18,24,38,${0.22 * k})`;

/** A 3D card that flies in from depth with a spring and settles with a slow living drift. */
export const Card: React.FC<{
  x: number; y: number; w: number; h: number; inAt: number; ry?: number; rx?: number; rz?: number; z?: number;
  from?: {x?: number; y?: number; z?: number; rx?: number}; pad?: string; children?: React.ReactNode; style?: React.CSSProperties; persp?: number;
}> = ({x, y, w, h, inAt, ry = 0, rx = 0, rz = 0, z = 0, from = {}, pad = '44px 48px', children, style, persp = 2200}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - inAt * fps, fps, config: {damping: 15, stiffness: 110, mass: 1}});
  const op = interpolate(f - inAt * fps, [0, 8], [0, 1], clamp);
  const t = f / fps;
  const live = Math.sin(t * 0.5 + x * 0.01) * 1.2; // slow breathing rotation
  const fx = from.x ?? 0, fy = from.y ?? 120, fz = from.z ?? -700, frx = from.rx ?? 24;
  const tx = fx * (1 - p), ty = fy * (1 - p), tz = z + fz * (1 - p);
  const shadowK = interpolate(p, [0, 1], [0.2, 1], clamp);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, perspective: persp, perspectiveOrigin: '50% 40%', opacity: op}}>
      <div style={{width: '100%', height: '100%', background: '#fff', borderRadius: 28, padding: pad, boxShadow: SHADOW(shadowK),
        transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotateX(${rx + frx * (1 - p)}deg) rotateY(${ry + live}deg) rotateZ(${rz}deg)`,
        position: 'relative', overflow: 'hidden', ...style}}>
        {children}
      </div>
    </div>
  );
};

// ---------- type ----------
export const Label: React.FC<{children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({children, color = C.soft, style}) => (
  <div style={{fontFamily: MONO, fontSize: 15, letterSpacing: '.12em', textTransform: 'uppercase', color, ...style}}>{children}</div>
);

/** Number that counts up with expo-out, tabular figures, slight blur while moving. */
export const Counter: React.FC<{to: number; start: number; dur?: number; from?: number; prefix?: string; decimals?: number; style?: React.CSSProperties}> = ({to, start, dur = 1.1, from, prefix = '', decimals = 0, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lf = f - start * fps;
  const p = interpolate(lf, [0, dur * fps], [0, 1], {...clamp, easing: E.out});
  const f0 = from ?? to * 0.82;
  const v = f0 + (to - f0) * p;
  const rise = interpolate(lf, [0, 16], [1, 0], {...clamp, easing: E.out}); // number rises out of a mask as it starts rolling
  const moving = p > 0 && p < 0.97;
  const txt = prefix + v.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: '.08em'}}>
      <span style={{display: 'inline-block', fontVariantNumeric: 'tabular-nums', transform: `translateY(${rise * 100}%)`, opacity: lf < 0 ? 0 : 1,
        filter: moving ? `blur(${(1 - p) * 1.6}px)` : undefined, ...style}}>{txt}</span>
    </span>
  );
};

/** Words rise from behind a mask line, staggered. */
export const MaskWords: React.FC<{text: string; start: number; stagger?: number; style?: React.CSSProperties; blurIn?: boolean}> = ({text, start, stagger = 3, style, blurIn}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', columnGap: '.22em', ...style}}>
      {words.map((w, i) => {
        const s = f - start * fps - i * stagger;
        const p = interpolate(s, [0, 22], [0, 1], {...clamp, easing: E.out});
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: '.12em', marginBottom: '-.12em'}}>
            <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 105}%)`,
              filter: blurIn ? `blur(${(1 - p) * 10}px)` : undefined, opacity: blurIn ? p : 1}}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Mono text that types in, with a short blinking cursor while typing. */
export const TypeOn: React.FC<{text: string; start: number; cps?: number; style?: React.CSSProperties}> = ({text, start, cps = 40, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = Math.max(0, Math.floor((f / fps - start) * cps));
  const done = n >= text.length;
  const showCursor = f / fps >= start && (!done || (f / fps - start - text.length / cps) < 0.6) && Math.floor(f / 8) % 2 === 0;
  return <span style={style}>{text.slice(0, n)}<span style={{opacity: showCursor ? 1 : 0}}>▍</span></span>;
};
