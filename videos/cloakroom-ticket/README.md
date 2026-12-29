# Cloakroom ticket: explainer, 1080x1920, 30 fps

What happens to a token when all the shares behind it are sold. Built with Remotion and three.js; every visual is drawn in code.

Status: approval stills only (`stills/`). The full animation, voice and sound come after sign-off.

- `SCRIPT.md`: the spoken script. `scripts/voice.py`: records it. `src/scenes.js`: one function per scene. `src/world/`: materials, objects, wallet screen, lens and grading.
- `npm install`, then `node scripts/stills.mjs [scene ids]` writes `build/stills/`.
- Facts checked 29 December 2026 against https://terms.tessera.pe/ (section 2.2) and https://terms.tessera.pe/disclosures (last updated 14 December 2026). Check the disclosures again before the final render.
- The issuer chooses USDC or USDT, so the claim screen must not offer the holder a choice.
