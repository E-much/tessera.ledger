---
name: lottie-animation
description: Create, edit, play or convert Lottie (Bodymovin JSON / dotLottie) vector animations — animated icons, loaders, onboarding illustrations, UI animations for web and mobile apps. Use for lightweight scalable animations or when the user mentions Lottie, LottieFiles, .json/.lottie animations.
---

# Lottie animation

## Playing
- Web: `<script src="https://unpkg.com/lottie-web/build/player/lottie.min.js">` then `lottie.loadAnimation({container, renderer:'svg', loop:true, autoplay:true, path:'anim.json'})`; or `@lottiefiles/dotlottie-web` for `.lottie`.
- Remotion: `@remotion/lottie` `<Lottie animationData={json} />` (frame-synced).
- Mobile: lottie-ios / lottie-android / lottie-react-native.

## Authoring JSON by hand (small animations)
Top level: `{"v":"5.7.4","fr":30,"ip":0,"op":60,"w":512,"h":512,"layers":[...]}`.
Shape layer (`ty:4`) with `ks` transform: `o` opacity, `r` rotation, `p` position, `a` anchor, `s` scale. Animated property: `{"a":1,"k":[{"t":0,"s":[0],"o":{"x":[0.16],"y":[1]},"i":{"x":[0.3],"y":[1]}},{"t":20,"s":[100]}]}`; static: `{"a":0,"k":100}`. Shapes in `shapes`: group `gr` containing `rc` rect / `el` ellipse / `sh` path, `fl` fill (`c` rgba 0–1), `st` stroke, `tr` transform, `tm` trim paths (for line-draw).
Keep it valid: generate with a Python/JS script rather than typing large JSON; validate by loading in lottie-web via Playwright and screenshotting frames.

## Editing existing files
Recolor: walk JSON, replace `fl`/`st` `c.k` arrays. Retime: scale `t`, `ip`, `op`, change `fr`. Text layers `ty:5`. Remove layers by `nm`.

## Converting
- Lottie → MP4/GIF: render frames in browser (lottie `goToAndStop(frame, true)` + Playwright screenshots) then ffmpeg (see `video-render`), or via Remotion.
- SVG → Lottie: build shape layers from path data.

Keep files small: fewer layers, no embedded rasters, round numbers to 2–3 decimals.
