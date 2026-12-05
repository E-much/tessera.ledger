---
name: kinetic-typography
description: Animated text design — kinetic typography, lyric videos, quote animations, title cards, text reveals, word-by-word captions, typewriter, text slams, split-letter animations. Use whenever text is the main moving element, in video (Remotion) or web.
---

# Kinetic typography

## Approach
1. Split copy into phrases (2–5 words per screen). Mark emphasis words.
2. Time to audio: words at VO timestamps or on beats (60/BPM s). Without audio: ~3 words/s, hold ≥1.2s.
3. Split into units: line → word → character. Animate the smallest unit that reads well (words for most, characters for short hero words).
4. Vary scale: emphasis words 1.5–3× size, heavier weight, accent color.

## Reveal vocabulary (pick 2–3 per piece, stay consistent)
- Rise + fade: y 40→0, opacity 0→1, expo-out, stagger 2–3f/word
- Mask/clip reveal: text slides up from behind a clip line (overflow hidden)
- Slam: scale 1.6→1 with overshoot, 2f shake, optional flash
- Typewriter: characters appear every 1–2f with cursor blink (15f period)
- Blur in: blur 12px→0 + letter-spacing tightening
- Scramble/decode: random glyphs settle into final letters (seeded)
- Highlight sweep: background bar scaleX 0→1 behind the word
- Swap/rotate: word rotates in on X axis (perspective 800px)
- Karaoke captions: active word color/scale change, others dimmed

## Layout
- Big, bold display fonts (Inter Tight, Montserrat, Bebas Neue, Archivo Black, Space Grotesk); 1–2 families max.
- Tight leading (0.9–1.05) for stacked titles; optical centering.
- Contrast ≥ 4.5:1; outline or shadow over footage.
- 9:16: max ~4 words per line, center third of screen.

## Implementation
Remotion: map words to `<Sequence from={start}>` with per-word `spring`. Web: wrap words in `<span style="--i:n">` and stagger CSS animation / GSAP `stagger`. Exit before the next phrase (ease-in, ~70% duration), or transform the previous phrase into the next (match cut).

## Gotcha
Word spans set to `display:inline-block` can lose the spaces between them (especially inside grid/flex parents). Add `margin-right:.25em` per word (or `gap` on a flex row) instead of relying on whitespace. Always check a contact sheet.
