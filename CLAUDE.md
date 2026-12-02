# Tessera video editing — the owner's preferences

The owner (X: @emuch4pf) is a Tessera ambassador who makes interview edits about Tessera
(@Tessera_PE). Read this before any video or caption work. These preferences were set over
many rounds of feedback; follow them without being asked again.

## What a video is

- Built from **real interview footage** (podcasts, team clips). **No AI voiceover and no AI-written script.**
  The only text Claude writes is short chapter titles and on-screen keyword hits.
- Use the **real Tessera logo** in `video/assets/` (lime `#D2FB95`, near-black `#121317`). Never invent a logo.
- Length: **at least 5 minutes** for the main cut.
- Pick one theme per video and order the soundbites so every join reads as a complete thought
  (no clipped last words, no "that/even there" pointing at something that was cut).
- The owner trusts Claude to choose the order of clips; no need to send a cut list for approval first.

## Look and edit style (reference: LayerZero teaser, see `video/sources/README.md`)

- **Intro / cold open (~20 s): no stock footage at all.** Black card with typed mono text, then quick glitch
  cuts of the speaker's strongest short lines with big centred captions, then the logo snapping together on lime.
- **Main video:** speaker cropped full-frame, jump cuts with punch-in zoom, ums and uhs removed,
  word-by-word captions (white, current word lime), lower third on first appearance, occasional host cutaways.
- **Keyword hits:** mix two styles. **Only some (about 8 of 20) pop up from behind the speaker**
  (person mask); the rest slam in front over a darkened frame. Never put every keyword behind.
- **Stock / B-roll: very few (about 5)**, only where the picture clearly matches the words
  (e.g. rocket launch on "growth curve", Times Square on "buy and sell stocks"). None in the intro.
- **White chapter cards: only the sentence.** No logo, no corner text, no page numbers, no cursor.
- Palette: black, white and Tessera lime only. No green grid backgrounds, no grain-heavy looks,
  **no light leaks/glow overlays**.
- End: "Closing the access gap."-style line, logo on lime with @Tessera_PE, then credits:
  featuring, interview source, B-roll licences, **"EDIT: @emuch4pf"**, and a not-financial-advice line.

## Planned: owner's own FAQ answers ("search and found" format)

- The owner records themselves answering each FAQ question, **one short clip per question** (Q1, Q2, ...),
  uploaded straight into the chat (Google Drive is unreliable on their network). They look into the camera.
- **One search only, at the start** (no repeated search per question). A chat box types the owner's request:
  "Can you find me a video that explains everything I need to know about Tessera before I start?"
  The assistant replies "On it. Searching…", then the dramatic search, then "Found it." and the owner's video plays.
- **No other voice** (not a sibling, no AI voice). Between answers, a **white card with the next FAQ question** (text only).
- **Chosen opening: `video/demo/phone3d.html`** (real CSS 3D, 60 fps, rendered by `render_phone3d.js`), modelled on the
  Pretty_zee reference studied frame by frame: **one continuous camera move, no cuts**. The phone shows **the owner's real home screen**
  (`video/assets/owner_home_screen.png`) with a Google icon added in the empty slot → lime tap ripple on Google → Google opens out of its icon → the page **explodes out of the
  phone** into 3D (logo, search bar, tiles) → question types → "On it. Searching…" + results streaming past in depth →
  silence → "Found ▢ it." with the video card between the words, hand-drawn circle, lime underline, and **the owner's
  song drops in right at FOUND** → camera dives into the card → full-screen answer. Depth-of-field follows what is read. **Motion blur** (4 sub-frames per frame). White background.
- Don't copy Tessera's official "AI Support Chat" for this, so it is not mistaken for an official Tessera video.
- **Length is not required to be 5 minutes for this video** (owner: "the minute doesn't matter").
- **Cut grammar slips, filler words ("yeah", "so yeah", "you know", "I mean") and every look-down / head bob**
  (the owner checks notes on a second phone; detect with `answers/lookdown.py`, face-landmark head pitch/yaw + eye gaze).
- **But don't make the cutting obvious.** Keep natural lead-ins ("yeah, basically…", "so…", "you know, the likes of…",
  "I mean…") and short natural pauses; only split a phrase on really long gaps; punch-in zoom only on real jumps,
  not on every join; ~25 ms audio crossfades. Remove only real slips and look-downs, not every filler.
- **Remove the "so"s the owner uses to remember the next line** (sentence-initial "So" after a pause, "So yeah" + pause),
  so it doesn't feel crammed; keep the conversational ones ("Okay, so…", "So that's it."). Find exact cut points by
  transcribing each spliced candidate (whisper merges short words), never cut mid-word.
- **Framing: wide, the owner sits back in the frame** (full 1920×1080, no tight crop/punch-in on the face);
  only a slight 1.06 change on cuts inside one clip.
- **No skin retouch: leave the owner's face as it is** (owner, 1 Dec: "the pimples clean is too much"). Don't run `answers/retouch.py`.
- Opening line is **"Wagwan guys"** (Whisper hears "What's going on"). Q6 opens "this is a **beautiful** question".
- Keep the owner's "selling your tokens is just as easy as buying it" (owner wants it).
- **Logos appear only where the owner names them**, each one popping up beside them the moment it's said
  (Jupiter on one side, Meteora on the other; Solflare / Phantom / MetaMask one by one). A plain "Solana wallet"
  mention gets no wallet-logo row.
- Lines the owner re-records as **voice notes** (camera not on them) play as **full-screen animation moments**: the matching
  animation large in the centre over a blurred, dimmed shot of the room, captions on, then back to the owner on camera.
  Match their loudness to the camera takes.
- **Make it really dramatic**: keyword slams in the owner's own words (some behind, most in front), flashes and hits on
  each animation moment, logos popping in with a hit.
- **End card for this video: logo + "Tessera" only, no "@Tessera_PE".**
- **v8 structure (2 Dec re-shoot, `sources/owner_answers4`)**: after "Found it" a fast **teaser** of the punchiest lines
  (cold-open style, big captions, beat up), then each question **types into the same Google search bar** as the opening
  (instead of plain white text cards), music **builds into every question**, a cleaner punchier grade and slight handheld
  drift, and a couple of **real-footage shots** where the words clearly match (Times Square night on "easy as buying",
  financial district on "market decides"). The owner's recording script is in `sources/faq/recording_script.md`.
- Logo cutaways (wallets, DEXes, Solana, Chainlink) must be **fully visible**, fitted into the free wall on the frame's
  left (`answers/cutbox.py` + drawOverlay), never cut off by the edge.
- **No FAQ explainer cards.** Instead, **dramatic concept cutaways** over the voice (`answers/cuts.html`): vault opening onto
  Solana, real wallet/DEX logos flying in, US/UK flags with a RESTRICTED stamp, Chainlink logo + VERIFIED, 24/7 clock,
  price stairs, claim, market, segregated boxes, $1 coin. **They sit in the same frame as the speaker, beside them
  (transparent, no background card), and carry no explanatory text** — only words that are part of the picture
  (RESTRICTED / VERIFIED stamps, 24/7, $1). No logo names, no labels. **No question tag and no Tessera logo in the corners.**
- Logos live in `video/assets/logos/` (Phantom, Solflare, MetaMask, Solana, Jupiter, Meteora from the owner; Chainlink and
  US/UK flags from Wikimedia Commons).
- Google page in the opening must look like the real Google app (search bar with mic + Lens, shortcuts, feed cards).
- Captions, keyword hits (some behind them), their song, white question cards.
- The FAQ text is saved in `video/sources/faq/faq.md`; the animated FAQ video engine is in `video/faq/`.

## Sound

- Music: **energetic and cinematic**, no vocals. Currently the owner's chosen track
  (`video/assets/music/`), looped on whole beats.
- **Loud in the intro, on white cards and on the logo.** Under the voice: about 20 dB down for interview edits;
  **for the owner's FAQ answers they want the beat louder, ~12 dB under the voice** (1 Dec).
- **Whooshes very quiet.** Punchy impacts on keyword hits are fine. No piano/extra melodic stingers over the song.
- Claude cannot listen to audio: check levels by measurement and ask the owner to confirm by ear.

## Captions and posts for X / groups

- **Must not sound AI.** The owner prefers **the speaker's exact words** as quotes (only ums/uhs/stutters removed,
  never paraphrased), with a short hype line around them when asked (e.g. "chan ahn is HIM 🔥").
- Keep it short. No talk about token prices or returns.
- Credit the podcast source in a reply.

## Pipeline (in `video/v2/`)

`edl.py` (cut list → `build/v2/edl.json`) → `extract.py` (camera crops) → `extract_broll.py` →
`masks.py` + `headpos.py` (behind-speaker hits) → `render2.js video …` (4 parallel chunks) →
`mix2.py` (soundtrack) → ffmpeg concat + mux. Sources and their links: `video/sources/README.md`.
Interview transcripts: ElevenLabs Scribe (`api.elevenlabs.io` is connected). X videos download via
`api.fxtwitter.com` → `video.twimg.com`. YouTube is not reachable from the cloud environment;
ask the owner to upload the file instead.
