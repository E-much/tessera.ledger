# Tacit: "It's time to go quiet" (67 s, 1920x1080, 30 fps)

Shot order and pacing follow John Odunayo's GoDark film; every shot, line and screen here is rebuilt for Tacit.

- `src/Film.tsx` scenes in order, `src/scenes3d.tsx` 3D phone, hand, tiles and laptop, `src/kit.tsx` text and looks, `src/gl.tsx` 3D base
- `voices.py` records the three voices (Kokoro: am_onyx lowered, af_bella, am_michael), `mix.py` places voice, effects and song
- `cutout.py` removes the green screens, `render.sh <song>` builds both videos

Sources: Tacit screens are real captures of tacit.finance and its Starfish app. The orange button state and the "What others see" card are illustrations. Wallets, amounts and the news show are made up.
Stock footage (Mixkit 28293, 23887, 24263, 31378, 14044, 46990) and recorded effects (Mixkit sfx ids in `mix.py`) are not committed, and neither is the version with the song. Hand model: WebXR Input Profiles (MIT). Font: Outfit (OFL).
