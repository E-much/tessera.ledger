import React, {useState, useEffect} from "react";
import {AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame} from "remotion";
export const INK = "#0b0b0c", MUTE = "#5d5d62", FPS = 30;
export const F = "Inter, 'Name', sans-serif", N = "'Name', Inter, sans-serif";
export const out = Easing.bezier(.16, 1, .3, 1), inn = Easing.bezier(.7, 0, .84, 0), io = Easing.bezier(.65, 0, .35, 1);
export const ip = (f: number, a: [number, number], b: [number, number] = [0, 1], easing = out) => interpolate(f, a, b, {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing});
export const pop = (f: number, at: number, damping = 14, stiffness = 170) => spring({frame: f - at, fps: FPS, config: {damping, stiffness, mass: .8}});

export const Fonts: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [h] = useState(() => delayRender("fonts")); const [ok, setOk] = useState(false);
  useEffect(() => { Promise.all([...[500, 600, 700, 800, 900].map(w => new FontFace("Inter", `url(${staticFile(`fonts/inter-${w}.woff2`)})`, {weight: String(w)})),
    new FontFace("Name", `url(${staticFile("fonts/name-noto-sans-sc-900.woff2")})`, {weight: "900"})].map(f => f.load().then(x => (document.fonts as any).add(x)))).then(() => { setOk(true); continueRender(h); }); }, []);
  return ok ? <>{children}</> : null; };

/** The glowing white card on a black frame that every scene sits on. */
export const Panel: React.FC<{children?: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: "#000"}}>
  <div style={{position: "absolute", inset: "34px 44px", borderRadius: 46, background: "#fff", filter: "blur(9px)", boxShadow: "0 0 60px 6px rgba(255,255,255,.28)"}} />
  <div style={{position: "absolute", inset: "34px 44px", borderRadius: 46, filter: "blur(9px)", background: "radial-gradient(ellipse 74% 78% at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,.16) 80%, rgba(0,0,0,.58) 104%)"}} />
  {children}</AbsoluteFill>;

export const Grain: React.FC<{dark?: boolean}> = ({dark}) => { const k = Math.floor(useCurrentFrame() / 2);
  return <AbsoluteFill style={{backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "960px 540px", backgroundPosition: `${Math.floor(random(`x${k}`) * 960)}px ${Math.floor(random(`y${k}`) * 540)}px`, opacity: dark ? .045 : .12, mixBlendMode: dark ? "screen" : "multiply", filter: dark ? "brightness(.7) contrast(1.5)" : "brightness(1.8) contrast(1.25)"}} />; };

/** Pencil-line wipe: content is revealed behind a wobbly hand-drawn edge moving left to right. p: 0..1 */
export const SketchWipe: React.FC<{p: number; w: number; h: number; seed: string; n?: number; children: React.ReactNode; style?: React.CSSProperties; stroke?: number}> = ({p, w, h, seed, n = 14, children, style, stroke = 4}) => {
  const k = Math.floor(useCurrentFrame() / 3); const amp = Math.min(46, w * .06);
  const edge = (s: string, dx: number) => Array.from({length: n + 1}, (_, i) => [interpolate(p, [0, 1], [-amp * 1.6, w + amp * 1.6]) + dx + (random(`${seed}${s}${i}`) - .5) * 2 * amp + (random(`${seed}${s}${i}${k}`) - .5) * 9, h * i / n]);
  const e = edge("a", 0), pts = (a: number[][]) => a.map(q => q.map(v => v.toFixed(1)).join(",")).join(" ");
  if (p <= 0) return null;
  return <div style={{position: "absolute", width: w, height: h, ...style}}>
    <div style={{position: "absolute", inset: 0, clipPath: p >= 1 ? undefined : `polygon(-60px -60px, ${e.map(([x, y], i) => `${x.toFixed(1)}px ${i === 0 ? -60 : i === n ? h + 60 : y.toFixed(1)}px`).join(", ")}, -60px ${h + 60}px)`}}>{children}</div>
    {p < 1 && <svg width={w} height={h} style={{position: "absolute", inset: 0, overflow: "hidden"}} fill="none" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
      <polyline points={pts(e)} strokeWidth={stroke} /><polyline points={pts(edge("b", 22))} strokeWidth={stroke * .45} opacity={.7} /><polyline points={pts(edge("c", -26))} strokeWidth={stroke * .35} opacity={.45} /></svg>}
  </div>; };

/** Hand-drawn underline */
export const Scribble: React.FC<{p: number; w: number; seed: string; color?: string; sw?: number}> = ({p, w, seed, color = INK, sw = 6}) => { const k = Math.floor(useCurrentFrame() / 4);
  const d = Array.from({length: 7}, (_, i) => `${i ? "L" : "M"}${(w * i / 6).toFixed(1)} ${(12 + (random(seed + i) - .5) * 9 + (random(seed + i + "k" + k) - .5) * 2).toFixed(1)}`).join(" ");
  return <svg width={w} height={26} style={{display: "block", overflow: "visible"}}><path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke={p > 0 ? color : "none"} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>; };

export const Avatar: React.FC<{src: string; size: number; ring?: number; style?: React.CSSProperties}> = ({src, size, ring = 6, style}) =>
  <div style={{width: size, height: size, borderRadius: "50%", border: `${ring}px solid #fff`, boxShadow: "0 10px 26px rgba(0,0,0,.34)", overflow: "hidden", background: "#ddd", boxSizing: "border-box", ...style}}><Img src={staticFile(src)} style={{width: "100%", height: "100%", objectFit: "cover", display: "block"}} /></div>;

export const Words: React.FC<{text: string; at: number; step?: number; style?: React.CSSProperties}> = ({text, at, step = 3, style}) => { const f = useCurrentFrame();
  return <div style={{display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: ".26em", ...style}}>{text.split(" ").map((w, i) => { const p = ip(f, [at + i * step, at + i * step + 14]);
    return <span key={i} style={{display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 34}px)`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined}}>{w}</span>; })}</div>; };
