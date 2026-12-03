# Tessera launch film

A 71-second product film (1920×1080, 30 fps). It follows the structure of an app-launch reel (Based Mobile V3): short phrases that type or rise in, and each app screen rebuilt as a clean graphic that moves on its own. Large lime spheres wipe between sections, and a 3D logo leads into the end card.

Every number and label comes from the real tessera.pe screens in the walkthrough recording (branch `claude/beautiful-lovelace-mkg2tj`, `video/walkthrough/screen-clips`). Logo, colors and the Outfit font come from tessera.pe.

| Time | Section |
|---|---|
| 0–4 s | Introducing → tessera. → T-tokens |
| 4–12 s | "Find the names before they list": the Companies list, then the Kalshi page's About text and stats |
| 12–16 s | "verified with Proof of Reserves" |
| 16–33 s | Search → sources (Chainlink, Solana, Tessera Works Foundation) → OpenAI chart → your value → Buy |
| 33–35 s | The Buy T-OpenAI window: $100 picked, Buy now pressed |
| 35–38 s | "Get exposure to SpaceX / OpenAI / Kalshi" |
| 38–45 s | You pay / you get for each token → confirm on Solana → success |
| 45–56 s | "Get in early": how auctions work, the T-SpaceX presale (100% filled, $279.07K raised), View auction |
| 56–62 s | "Track every position": portfolio, Add funds |
| 62–71 s | 3D logo → tessera. → "Private markets. Within reach." → logo, tessera.pe and the disclaimer |

## Files
- `tessera-launch.mp4`: the rendered film with its soundtrack.
- `index.html`: the film as an HTML timeline. Open it in a browser to play it. Space pauses it, and the bar at the bottom scrubs it.
- `render.cjs`: renders `index.html` frame by frame (`node launch/render.cjs out.mp4 30`). Needs Playwright and ffmpeg.
- `soundtrack.py`: synthesizes the music, whooshes, typing and clicks (`python3 launch/soundtrack.py out.wav`). Needs numpy.
- `brand/`, `fonts/`: company icons as the app shows them, and Outfit.

To mux:
```
ffmpeg -i silent.mp4 -i music.wav -c:v copy -c:a aac -b:a 192k -shortest launch/tessera-launch.mp4
```
The scene times in `index.html` (`SCENES`) and the cue times in `soundtrack.py` (`CUTS` and the click list) must stay in step.
