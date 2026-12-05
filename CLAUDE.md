# Claude instructions for this repo

## Motion graphics
For any motion graphics, animation or video work, use the project skills in `.claude/skills/`
instead of the generic document/page skills. Start with `motion-graphics` (principles and
tool routing), then use the specialist skill it points to:

- `remotion-video` — videos in code (React), default for MP4 output
- `web-animation` — CSS/SVG/Canvas/GSAP animation in web pages
- `kinetic-typography` — animated text, lyric/quote videos, captions
- `lottie-animation` — Lottie JSON animations for apps/sites
- `manim-animation` — math/technical explainer animations
- `after-effects-scripting` — After Effects expressions and scripts
- `video-render` — frame capture, ffmpeg encoding, audio, QA
