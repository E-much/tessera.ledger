import React from "react"; import {AbsoluteFill, Img, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame} from "remotion";
import {Avatar, F, Fonts, Grain, INK, MUTE, N, Panel, Scribble, SketchWipe, Words, io, ip, pop} from "./kit";
import type base from "../wrapped.config.json"; type Cfg = typeof base;
const s = (t: number) => Math.round(t * 30);
// Beat sheet in seconds. Every cut is on a 0.5 s beat (120 BPM); scripts/music.py uses the same times.
const T = {tagline: 3, stats: 6, stats2: 10, projects: 14, posts: 18, thanks: 27, next: 33, end: 37};
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

const Title: React.FC<{cfg: Cfg}> = ({cfg}) => { const f = useCurrentFrame(), text = [...`${cfg.name} ${cfg.year}`], at = 10, step = 4.5, n = Math.max(0, Math.min(text.length, Math.floor((f - at) / step) + 1)), done = at + text.length * step;
  const up = ip(f, [s(T.tagline) - 6, s(T.tagline) + 12], [0, 1], io), blink = f < done || Math.floor((f - done) / 9) % 2 === 0;
  return <AbsoluteFill style={{alignItems: "center", justifyContent: "center", transform: `scale(${1 + f / 180 * .035})`}}>
    <div style={{fontFamily: N, fontWeight: 900, fontSize: 176, color: INK, whiteSpace: "pre", letterSpacing: "-.02em", lineHeight: 1, display: "flex", alignItems: "center", transform: `translateY(${-70 * up}px)`}}>
      <span style={{position: "relative"}}><span style={{visibility: "hidden"}}>{text.join("")}</span><span style={{position: "absolute", left: 0, top: 0}}>{text.slice(0, n).join("")}{f < s(T.tagline) && <span style={{display: "inline-block", width: 12, height: 150, marginLeft: 12, verticalAlign: "-14px", background: INK, opacity: blink ? 1 : 0}} />}</span></span></div>
    <div style={{position: "absolute", top: 600, width: "100%"}}><Words text={cfg.tagline} at={s(T.tagline)} style={{fontFamily: F, fontWeight: 600, fontSize: 68, color: INK, letterSpacing: "-.025em"}} />
      <div style={{display: "flex", justifyContent: "center", marginTop: 14}}><Scribble p={ip(f, [s(T.tagline) + 30, s(T.tagline) + 52], [0, 1], io)} w={1120} seed="tag" /></div></div>
  </AbsoluteFill>; };

type Stat = {id: string; value: number | string | null; suffix: string; label: string; standIn?: {value: number | string; suffix: string; label: string}};
const CW = 552, CH = 400, GAP = 34;
const StatCard: React.FC<{st: Stat; i: number; at: number; slots: boolean}> = ({st, i, at, slots}) => { const f = useCurrentFrame(), empty = st.value === null, d = empty && !slots && st.standIn ? st.standIn : st, hole = d.value === null;
  const p = ip(f, [at, at + 17], [0, 1], io), slide = ip(f, [at, at + 20], [90, 0]), c = ip(f, [at + 8, at + 46]);
  const v = hole ? "?" : typeof d.value === "number" ? fmt(d.value * c) : String(d.value).slice(0, Math.ceil(String(d.value).length * ip(f, [at + 8, at + 26])));
  const full = hole ? "?" : (typeof d.value === "number" ? fmt(d.value) : String(d.value)) + d.suffix, size = Math.min(150, 470 / (full.length * .61));
  return <div style={{position: "absolute", left: (i % 3) * (CW + GAP), top: Math.floor(i / 3) * (CH + GAP), width: CW, height: CH, transform: `translateX(${slide}px)`}}>
    <SketchWipe p={p} w={CW} h={CH} seed={st.id}><div style={{width: CW, height: CH, boxSizing: "border-box", borderRadius: 30, background: "#fff", border: hole ? "4px dashed #8b8b90" : "3px solid #0b0b0c", boxShadow: "0 18px 44px rgba(0,0,0,.17)", padding: "0 42px", display: "flex", flexDirection: "column", justifyContent: "center"}}>
      <div style={{fontFamily: F, fontWeight: 900, fontSize: size, height: 156, marginBottom: 22, display: "flex", alignItems: "center", letterSpacing: "-.045em", color: hole ? "#9a9a9f" : INK, fontVariantNumeric: "tabular-nums", whiteSpace: "pre"}}>{v}{!hole && d.suffix}</div>
      <Scribble p={ip(f, [at + 24, at + 44], [0, 1], io)} w={150} seed={st.id + "u"} sw={7} />
      <div style={{fontFamily: F, fontWeight: 600, fontSize: 38, lineHeight: 1.18, color: INK, letterSpacing: "-.02em", marginTop: 22, height: 90}}>{d.label}</div></div></SketchWipe></div>; };
const Stats: React.FC<{cfg: Cfg; slots: boolean}> = ({cfg, slots}) => { const f = useCurrentFrame(), r2 = s(T.stats2 - T.stats), up = ip(f, [r2 - 12, r2 + 6], [0, 1], io);
  return <AbsoluteFill><div style={{position: "absolute", left: (1920 - 3 * CW - 2 * GAP) / 2, top: 340 + (123 - 340) * up, transform: `scale(${1 + f / 240 * .012})`, width: 3 * CW + 2 * GAP, height: 2 * CH + GAP}}>
    {(cfg.stats as Stat[]).map((st, i) => <StatCard key={st.id} st={st} i={i} slots={slots} at={i < 3 ? 12 + i * 15 : r2 + (i - 3) * 15} />)}</div></AbsoluteFill>; };

const Projects: React.FC<{cfg: Cfg}> = ({cfg}) => { const f = useCurrentFrame(), W = 312, g = 30, n = cfg.projects.length;
  return <AbsoluteFill style={{alignItems: "center"}}><Words text={cfg.projectsTitle} at={6} style={{marginTop: 214, fontFamily: F, fontWeight: 800, fontSize: 104, letterSpacing: "-.045em", color: INK}} />
    <div style={{position: "absolute", top: 480, left: (1920 - n * W - (n - 1) * g) / 2, display: "flex", gap: g}}>{cfg.projects.map((p, i) => { const at = 22 + i * 15, q = pop(f, at, 11, 190), svg = p.logo?.endsWith("tessera.svg"), pad = p.logo?.endsWith("genlayer.svg");
      return <div key={p.name} style={{width: W, opacity: Math.min(1, q * 2), transform: `scale(${.4 + .6 * q}) rotate(${(1 - q) * (i % 2 ? 14 : -14)}deg)`}}>
        <div style={{width: W, height: W, borderRadius: 58, overflow: "hidden", background: svg ? "#fff" : "#0b0b0c", border: svg ? "4px solid #0b0b0c" : "none", boxSizing: "border-box", boxShadow: "0 20px 44px rgba(0,0,0,.26)", display: "flex", alignItems: "center", justifyContent: "center"}}>
          {p.logo ? <Img src={staticFile(p.logo)} style={{width: svg ? "80%" : pad ? "56%" : "100%", height: svg ? "80%" : pad ? "56%" : "100%", objectFit: pad ? "contain" : "cover", filter: "grayscale(1) contrast(1.15)"}} /> : <span style={{fontFamily: F, fontWeight: 800, fontSize: 60, color: "#fff", letterSpacing: "-.045em"}}>{p.name}</span>}</div>
        <div style={{textAlign: "center", marginTop: 24, fontFamily: F, fontWeight: 700, fontSize: 42, letterSpacing: "-.03em", color: INK}}>{p.logo ? p.name : ""}</div></div>; })}</div></AbsoluteFill>; };

const I: Record<string, string> = {r: "M4 5h16v11H11l-5 4v-4H4z", t: "M7 7h9v8m-3-3 3 3 3-3M17 17H8V9m3 3L8 9 5 12", l: "M12 20C5 15 3 12 3 8.5A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 9 1.5C21 12 19 15 12 20z", v: "M5 20v-7m5 7V4m5 16v-9m5 9V8"};
const Metric: React.FC<{d: string; n: number}> = ({d, n}) => <span style={{display: "flex", alignItems: "center", gap: 9}}><svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke={MUTE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"><path d={I[d]} /></svg>{fmt(n)}</span>;
const PostCard: React.FC<{p: Cfg["posts"][number]; cfg: Cfg; w: number}> = ({p, cfg, w}) => { const shot = p.screenshot as string | null;
  if (shot) return <Img src={staticFile(shot)} style={{width: w, display: "block", borderRadius: 26, filter: "grayscale(1)", boxShadow: "0 26px 60px rgba(0,0,0,.36)"}} />;
  const lines = p.text.split("\n").filter(x => x.trim()).join("\n");
  return <div style={{width: w, boxSizing: "border-box", background: "#fff", borderRadius: 26, border: "2px solid #c9c9cd", boxShadow: "0 26px 60px rgba(0,0,0,.36)", padding: "30px 32px 24px", fontFamily: F, color: INK}}>
    <div style={{paddingLeft: 118, height: 78}}><div style={{fontFamily: N, fontWeight: 900, fontSize: 35, lineHeight: 1.15}}>{cfg.name}</div><div style={{fontSize: 27, fontWeight: 500, color: MUTE}}>{cfg.handle} · {p.date}</div></div>
    <div style={{fontSize: 31, lineHeight: 1.32, fontWeight: 500, letterSpacing: "-.012em", whiteSpace: "pre-line", marginTop: 16, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" as any, overflow: "hidden"}}>{lines}</div>
    <Img src={staticFile(p.image)} style={{width: "100%", height: w * .5, objectFit: "cover", objectPosition: "50% 6%", borderRadius: 18, marginTop: 18, display: "block", filter: "grayscale(1) contrast(1.06)"}} />
    <div style={{display: "flex", justifyContent: "space-between", marginTop: 18, fontSize: 28, fontWeight: 600, color: MUTE, fontVariantNumeric: "tabular-nums"}}><Metric d="r" n={p.replies} /><Metric d="t" n={p.reposts} /><Metric d="l" n={p.likes} /><Metric d="v" n={p.views} /></div></div>; };
// where each card lands: centre x, centre y, tilt, width, seconds after the scene starts. The last one is the hero.
const SPOTS = [[430, 420, -9, 700, 1], [1470, 440, 8, 700, 1.75], [900, 660, -4, 700, 2.5], [1500, 720, -7, 700, 3.25], [420, 700, 7, 700, 4], [1150, 400, 5, 700, 4.75], [620, 480, -6, 720, 5.5], [960, 540, 3, 900, 6.5]];
const Posts: React.FC<{cfg: Cfg}> = ({cfg}) => { const f = useCurrentFrame(), ps = cfg.posts, sp = SPOTS.slice(SPOTS.length - ps.length), hero = s(sp[sp.length - 1][4]);
  const dim = ip(f, [hero, hero + 14], [0, 1]);
  return <AbsoluteFill><AbsoluteFill style={{alignItems: "center", justifyContent: "center", opacity: 1 - ip(f, [54, 70])}}><Words text={cfg.postsTitle} at={5} style={{fontFamily: F, fontWeight: 900, fontSize: 190, letterSpacing: "-.055em", color: INK}} /></AbsoluteFill>
    <AbsoluteFill style={{transform: `scale(${1 + ip(f, [30, 285], [0, .03], io)})`}}>{ps.map((p, i) => { const [x, y, r, w, t] = sp[i], at = s(t), last = i === ps.length - 1; if (f < at) return null;
      const q = pop(f, at, 15, 150), a = pop(f, at + 6, 11, 210), side = i % 2 ? 1 : -1;
      return <div key={i} style={{position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) translate(${(1 - q) * side * 260}px, ${(1 - q) * 900}px) rotate(${r + (1 - q) * side * 22}deg) scale(${last ? 1.12 - .12 * q : 1})`, filter: !last && dim > 0 ? `brightness(${1 - .42 * dim})` : undefined}}>
        <PostCard p={p} cfg={cfg} w={w} /><Avatar src={cfg.avatar} size={122} style={{position: "absolute", left: 14, top: 4, transform: `scale(${a}) rotate(${-r}deg)`}} /></div>; })}</AbsoluteFill></AbsoluteFill>; };

const Thanks: React.FC<{cfg: Cfg}> = ({cfg}) => { const f = useCurrentFrame(), COL = 11, ROW = 6, cx = 157, cy = 152, cells: number[][] = [];
  for (let r = 0; r < ROW; r++) for (let c = 0; c < COL; c++) if (!((r === 2 || r === 3) && c > 0 && c < COL - 1)) cells.push([c, r]);
  return <AbsoluteFill style={{transform: `scale(${1 + f / 180 * .03})`}}>{cells.map(([c, r], i) => { const src = cfg.people[(i * 7) % cfg.people.length], d = Math.hypot((c - 5) * 1, (r - 2.5) * 1.6), at = 34 + d * 7 + random(`p${i}`) * 9, q = pop(f, at, 11, 180);
      return <div key={i} style={{position: "absolute", left: 960 + (c - 5) * cx, top: 540 + (r - 2.5) * cy, transform: `translate(-50%,-50%) translateY(${Math.sin(f / 22 + i) * 4}px) scale(${q})`}}><Avatar src={src} size={136} ring={5} /></div>; })}
    <AbsoluteFill style={{alignItems: "center", justifyContent: "center"}}>{cfg.thanks.map((l, i) => <Words key={i} text={l} at={6 + i * 14} style={{fontFamily: F, fontWeight: 900, fontSize: 104, lineHeight: 1.14, letterSpacing: "-.05em", color: INK}} />)}</AbsoluteFill></AbsoluteFill>; };

const Next: React.FC<{cfg: Cfg}> = ({cfg}) => { const f = useCurrentFrame(), W = 780, H = 560;
  return <AbsoluteFill><div style={{position: "absolute", top: 96, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 190, lineHeight: 1, letterSpacing: "-.05em", color: INK, transform: `scale(${1.5 - .5 * ip(f, [2, 14])})`, opacity: ip(f, [2, 8])}}>2027</div>
    {cfg.next.map((c, i) => { const at = 15 + i * 15, q = ip(f, [at, at + 20]); return <div key={i} style={{position: "absolute", left: 160 + i * (W + 40), top: 380, width: W, height: H, transform: `translateX(${(1 - q) * (i ? 1100 : -1100)}px) rotate(${(i ? 1.5 : -1.5) * q}deg)`, borderRadius: 34, overflow: "hidden", background: "#0b0b0c", boxShadow: "0 28px 60px rgba(0,0,0,.38)"}}>
      <div style={{position: "absolute", inset: 0, transform: `scale(${1.08 + f / 120 * .08}) translateX(${(i ? -1 : 1) * f * .12}px)`, filter: "grayscale(1) contrast(1.1)", opacity: .9}}>
        {c.video ? <Sequence from={at} layout="none"><OffthreadVideo muted src={staticFile(c.video)} style={{width: "100%", height: "100%", objectFit: "cover"}} /></Sequence> : <Img src={staticFile(c.image!)} style={{width: "100%", height: "100%", objectFit: "cover", objectPosition: "72% 50%"}} />}</div>
      <div style={{position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 34%, rgba(0,0,0,.97) 64%)"}} />
      <div style={{position: "absolute", left: 44, bottom: 36, fontFamily: F, fontWeight: 900, fontSize: 86, letterSpacing: "-.045em", color: "#fff"}}>{c.title}</div></div>; })}</AbsoluteFill>; };

const End: React.FC<{cfg: Cfg}> = ({cfg}) => { const f = useCurrentFrame();
  return <AbsoluteFill style={{background: "#000", alignItems: "center", justifyContent: "center", transform: `scale(${1 + f / 90 * .02})`}}><Avatar src={cfg.avatar} size={210} ring={5} style={{boxShadow: "0 0 70px rgba(255,255,255,.22)"}} />
    <div style={{fontFamily: N, fontWeight: 900, fontSize: 168, letterSpacing: "-.02em", color: "#fff", lineHeight: 1, marginTop: 46, textShadow: "0 0 60px rgba(255,255,255,.28)"}}>{cfg.name}</div>
    <Words text={cfg.bye} at={10} step={4} style={{fontFamily: F, fontWeight: 600, fontSize: 68, color: "#d6d6da", marginTop: 34, letterSpacing: "-.025em"}} /></AbsoluteFill>; };

export const Wrapped: React.FC<{cfg: Cfg; slots: boolean}> = ({cfg, slots}) => { const f = useCurrentFrame(), end = s(T.end), tail = 18;
  const scenes: [number, number, React.ReactNode][] = [[0, T.stats, <Title cfg={cfg} />], [T.stats, T.projects, <Stats cfg={cfg} slots={slots} />], [T.projects, T.posts, <Projects cfg={cfg} />], [T.posts, T.thanks, <Posts cfg={cfg} />], [T.thanks, T.next, <Thanks cfg={cfg} />], [T.next, T.end, <Next cfg={cfg} />]];
  return <Fonts><AbsoluteFill style={{background: "#000"}}>
    {scenes.map(([a, b, el], i) => <Sequence key={i} from={s(a)} durationInFrames={s(b) - s(a) + (b === T.end ? 0 : tail)}>{i ? <WipeIn seed={`scene${i}`}><Panel>{el}</Panel></WipeIn> : <Panel>{el}</Panel>}</Sequence>)}
    {f < end && <Grain />}<Sequence from={end}><End cfg={cfg} /><Grain dark /></Sequence></AbsoluteFill></Fonts>; };
const WipeIn: React.FC<{seed: string; children: React.ReactNode}> = ({seed, children}) => <SketchWipe p={ip(useCurrentFrame(), [0, 16], [.02, 1], io)} w={1920} h={1080} seed={seed} n={26} stroke={7}>{children}</SketchWipe>;
