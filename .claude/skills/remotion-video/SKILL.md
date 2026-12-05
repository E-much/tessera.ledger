---
name: remotion-video
description: Build motion graphics videos in code with Remotion (React) and render to MP4/WebM/GIF. Use for promos, product videos, social clips, animated captions, data/chart videos, title sequences, slideshows with motion, and any programmatic or templated video. Default tool for video output.
---

# Remotion video

## Setup (non-interactive)
```bash
mkdir video && cd video
npm init -y
npm i remotion @remotion/cli react react-dom
npm i -D typescript @types/react
# optional: @remotion/transitions @remotion/google-fonts @remotion/media-utils @remotion/shapes @remotion/paths @remotion/noise @remotion/lottie
```
If Chrome download is blocked, set `--browser-executable=/opt/pw-browsers/chromium` (or `Config.setBrowserExecutable`) — check `ls /opt/pw-browsers`.

## Structure
`src/index.ts`
```ts
import {registerRoot} from 'remotion';
import {Root} from './Root';
registerRoot(Root);
```
`src/Root.tsx`
```tsx
import {Composition} from 'remotion';
import {Main} from './Main';
export const Root = () => (
  <Composition id="Main" component={Main} durationInFrames={300} fps={30}
    width={1920} height={1080} defaultProps={{title: 'Hello'}} />
);
```

## Core APIs
- `useCurrentFrame()`, `useVideoConfig()` → `{fps, width, height, durationInFrames}`
- `interpolate(frame, [0, 20], [0, 1], {extrapolateLeft:'clamp', extrapolateRight:'clamp', easing: Easing.bezier(0.16,1,0.3,1)})`
- `spring({frame, fps, config:{damping:14, stiffness:150, mass:1}, delay: 5})`
- `<Sequence from={30} durationInFrames={60}>` to place beats; `<Series>` for back-to-back; `<AbsoluteFill>` for layers
- `<Img>`, `<Video>`/`<OffthreadVideo>`, `<Audio src={staticFile('music.mp3')} volume={f=>...}>`, `staticFile()` reads `public/`
- `@remotion/transitions`: `<TransitionSeries>` with `fade()`, `slide()`, `wipe()`, `linearTiming({durationInFrames:12})` / `springTiming()`
- `@remotion/google-fonts/Inter` → `loadFont()`; always wait for fonts
- Captions: split transcript into word timings, highlight active word by frame (`@remotion/captions` if available)
- `calculateMetadata` for dynamic duration (e.g., from audio length)

## Rules
- Everything must be deterministic from `frame` — no `Date.now()`, no CSS transitions/animations, no `Math.random()` (use `random('seed')`).
- Animate with `interpolate`/`spring`, applied to `transform`/`opacity`.
- Time in seconds × fps; keep beat sheet constants at top.
- Use `delayRender/continueRender` for async data.

## Example element
```tsx
const Title = ({text}:{text:string}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame:f, fps, config:{damping:14}});
  const y = interpolate(s, [0,1], [60, 0]);
  return <h1 style={{transform:`translateY(${y}px)`, opacity:s, fontSize:120}}>{text}</h1>;
};
```

## Preview and render
```bash
npx remotion still src/index.ts Main out/frame60.png --frame=60   # check key frames
npx remotion render src/index.ts Main out/video.mp4 --codec=h264 --crf=18
# vertical: set width 1080 height 1920; GIF: --codec=gif --every-nth-frame=2
```
Render several stills across the timeline and view them before the full render. Then follow `video-render` for QA/encoding.
