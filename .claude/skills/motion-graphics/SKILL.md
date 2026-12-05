---
name: motion-graphics
description: Entry point for ANY motion graphics, animation, animated video, title sequence, logo reveal, explainer, promo, social clip (Reels/TikTok/Shorts), lower third, transition, or animated UI work. Read this first, before writing animation code or choosing a tool. It sets the motion-design principles and routes to the specialist skills (remotion-video, web-animation, kinetic-typography, lottie-animation, manim-animation, after-effects-scripting, video-render).
---

# Motion graphics: principles and routing

Always prefer these motion skills over generic page/doc skills when the output moves.

## 1. Pick the tool

| Deliverable | Use skill |
|---|---|
| MP4/WebM video (promo, social clip, product video, captions, data video) | `remotion-video` (default for video) |
| Animation that lives in a web page / artifact / UI | `web-animation` |
| Animated text, quotes, lyric videos, titles | `kinetic-typography` (+ remotion or web) |
| Lightweight vector animation for apps/sites (JSON) | `lottie-animation` |
| Math, diagrams, technical explainers | `manim-animation` |
| User works in Adobe After Effects | `after-effects-scripting` |
| Turning frames/HTML into a video file, encoding, audio muxing, GIFs | `video-render` |

## 2. Brief before building (ask only what's missing)
Duration, aspect ratio (16:9 1920x1080, 9:16 1080x1920, 1:1 1080x1080, 4:5 1080x1350), fps (30 default; 60 for UI/smooth; 24 for cinematic), brand colors/fonts/logo, copy/script, music/VO, output format. Sensible defaults if unspecified: 30fps, 1080p, 6–15s, sans-serif display font, high-contrast palette.

## 3. Storyboard first
Write a beat sheet: `time range → what's on screen → motion → transition`. Keep each beat 0.8–3s. One idea per beat. Build the timeline from this table.

## 4. Core motion principles
- **Easing is everything.** Never linear for UI/objects. Defaults:
  - Enter: ease-out `cubic-bezier(0.16, 1, 0.3, 1)` (expo-out)
  - Exit: ease-in `cubic-bezier(0.7, 0, 0.84, 0)`
  - Move on screen: ease-in-out `cubic-bezier(0.65, 0, 0.35, 1)`
  - Springs for playful/physical: damping 12–20, stiffness 100–200, mass 1.
- **Durations** (at 30fps): micro 6–9f (200–300ms), standard 12–18f (400–600ms), hero 24–45f. Exits ~70% of enter length.
- **Stagger** related items 2–5 frames apart; never animate a group in perfect unison.
- **Overlap / follow-through**: start the next element before the previous fully settles (offset 30–50%).
- **Anticipation & overshoot**: small counter-move or 3–8% overshoot on hero elements.
- **Hierarchy**: one focal motion at a time; secondary motion is smaller/slower.
- **Hold**: give readable text ≥ (words ÷ 3) seconds, min 1.2s, after it lands.
- **Transforms only**: animate opacity, translate, scale, rotate, clip/mask, blur — avoid layout properties.
- **Motion blur/feel**: add subtle blur or scale on fast moves; keep 1–2 px grain/texture optional.
- **Rhythm**: cut and hit key moves on music beats (beat interval = 60/BPM s).
- **Safe areas**: keep text inside 90% title-safe; for 9:16 avoid top 14% and bottom 20% (platform UI).
- **Loops**: last frame must equal first frame state.

## 5. Common recipes
Logo reveal (mask wipe + scale 0.9→1 + glow), lower third (bar slides in, text staggers 3f behind), counter/number ticker (ease-out over 1–2s, tabular-nums), text slam (scale 1.4→1 with 4% overshoot + shake 2–3f), wipe/slide/zoom/whip-pan transitions (8–12f), parallax (layers move at 0.3x/0.6x/1x), kinetic chart (bars grow staggered with ease-out), shape morph, particle burst, typewriter.

## 6. Quality bar before delivering
Render a contact sheet / key frames and LOOK at them (see `video-render`): check legibility, timing holds, no clipping outside safe area, no jank, audio in sync, file plays. Report duration, resolution, fps, file path.
