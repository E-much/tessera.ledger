---
name: web-animation
description: Motion graphics and animation inside web pages, HTML artifacts and UIs — CSS keyframes, transitions, SVG animation (stroke drawing, morphing, masks), Canvas/WebGL particles, Web Animations API, GSAP timelines, scroll-driven animation, animated hero sections, loaders, micro-interactions. Use when the animation plays in a browser rather than as a video file.
---

# Web animation

## Choose
- Simple states/micro-interactions → CSS transitions.
- Sequenced intro / looping motion → CSS `@keyframes` or WAAPI.
- Complex timelines, stagger, scroll scenes → GSAP (`https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js`, with ScrollTrigger) — check artifact CSP rules if publishing.
- Many particles / generative → Canvas 2D with `requestAnimationFrame`; heavy 3D → WebGL/Three.js.
- Vector illustration motion → inline SVG (+ CSS/GSAP).

## Patterns
```css
:root{--ease-out:cubic-bezier(.16,1,.3,1);--ease-in-out:cubic-bezier(.65,0,.35,1)}
.reveal{opacity:0;transform:translateY(24px);animation:in .7s var(--ease-out) forwards;animation-delay:calc(var(--i)*60ms)}
@keyframes in{to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
```
SVG line draw:
```css
path{stroke-dasharray:var(--len);stroke-dashoffset:var(--len);animation:draw 1.6s var(--ease-in-out) forwards}
@keyframes draw{to{stroke-dashoffset:0}}
```
(get `--len` via `path.getTotalLength()`.)

WAAPI:
```js
el.animate([{transform:'scale(.9)',opacity:0},{transform:'scale(1)',opacity:1}],
  {duration:600,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards',delay:i*60});
```
GSAP timeline:
```js
gsap.timeline({defaults:{ease:'expo.out',duration:.8}})
  .from('.logo',{scale:.8,autoAlpha:0})
  .from('.word',{y:40,autoAlpha:0,stagger:.06},'-=.4')
  .to('.bar',{scaleX:1,transformOrigin:'left'},'<');
```
Canvas loop: fixed timestep from `performance.now()`, devicePixelRatio scaling, clear+draw per frame.

## Rules
- Animate only `transform`, `opacity`, `filter`, `clip-path`; add `will-change` sparingly.
- Respect `prefers-reduced-motion`.
- 60fps target; avoid layout thrash; pause offscreen (`IntersectionObserver`).
- For export to video, make time controllable (`seek(t)`) and use `video-render` (Playwright frame capture).
