---
name: manim-animation
description: Animated explainers for math, science, algorithms, data structures, diagrams and technical concepts using Manim Community (Python). Use for equation animations, graph/function plots, geometric transformations, step-by-step technical visualizations, or 3Blue1Brown-style educational videos.
---

# Manim explainers

## Setup
```bash
pip install manim   # needs ffmpeg (present), cairo/pango; LaTeX optional (use Text instead of MathTex if no LaTeX)
```
## Scene template
```python
from manim import *
class Explainer(Scene):
    def construct(self):
        title = Text("Binary search", weight=BOLD).scale(0.9).to_edge(UP)
        self.play(Write(title))
        boxes = VGroup(*[Square(0.8).add(Text(str(n)).scale(0.5)) for n in range(1,10)]).arrange(RIGHT, buff=0.1)
        self.play(LaggedStart(*[FadeIn(b, shift=UP*0.3) for b in boxes], lag_ratio=0.08))
        ptr = Arrow(DOWN, UP).next_to(boxes[4], DOWN)
        self.play(GrowArrow(ptr)); self.play(boxes[4].animate.set_color(YELLOW))
        self.wait(1)
```
Key animations: `Create`, `Write`, `FadeIn/FadeOut(shift=)`, `Transform`/`ReplacementTransform`, `TransformMatchingTex`, `Indicate`, `Circumscribe`, `LaggedStart`, `.animate` chains, `ValueTracker` + `always_redraw` for live values, `Axes().plot(f)`, `NumberPlane`, `MovingCameraScene` for zooms, `ThreeDScene`.
Rate functions: `smooth` (default), `rate_functions.ease_out_expo`, `there_and_back`.

## Render
```bash
manim -ql scene.py Explainer      # quick preview 480p15
manim -qh scene.py Explainer      # 1080p60 final
manim -qh -r 1080,1920 scene.py Explainer   # vertical
manim -s scene.py Explainer       # last frame still for checking
```
Output in `media/videos/...`. Add VO/music with `video-render`. Style: dark background, 2–3 accent colors, one concept per scene, pause (`self.wait`) after each reveal.
