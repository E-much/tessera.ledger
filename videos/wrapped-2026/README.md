# 乇-MUCH福 2026 wrapped

40 s, 1920x1080, 30 fps. Text and music only, no voiceover. The finished file is `out/emuch-2026-wrapped.mp4`.

## Change a number, post or picture
Everything on screen comes from `wrapped.config.json`. Edit it, then run `npm install` once and `bash scripts/render.sh` (about 7 minutes on 4 cores).

| What | Where |
|---|---|
| Rally campaigns, creator tier, Rally streak | `stats[].value`, currently `null`. While it is `null`, the card shows `standIn` instead. Tier can be a word, e.g. `"Gold"`. |
| Posts, impressions | `stats[].value` and `label`. Set `suffix` to `""` when the number is exact. |
| Real post screenshots | put the image in `public/posts/` and set `"screenshot": "posts/name.png"` on that post. It replaces the rebuilt card. Keep 8 posts or fewer; the last one is the big one on top. |
| 2Factor logo | put them in `public/logos/` (square works best) and set `projects[].logo`. |
| Thank-you wall | swap files in `public/people/` (48 pictures, `00.jpg` to `47.jpg`). |

`out/stat-slots-preview.jpg` shows the stat grid with the three Rally cards empty.

## Where the numbers come from (read 23 Dec 2026)
- 20,316 posts and 560 followers: the public X profile. Posts is all time, not 2026 only.
- 99,168 views, 4,032 likes, 1,373 replies: added up from 845 photo and video posts and replies, 29 Jan to 23 Dec 2026. Text-only posts are not in it, so the real totals are higher.
- 67: how many of those 845 tag @Tessera_PE.
- Post cards are rebuilt from the real post text, picture and counts. They are not screenshots.
- Thank-you wall: the 48 accounts seen most often replying to or reposting the 40 most-engaged of those posts.

## Music
`scripts/music.py` writes the track in code (120 BPM, no samples), adapted from `quests-series` on `claude/elegant-tesla-wdc2cy`. Nothing to license. Cuts in `src/Wrapped.tsx` land on its beats.

Reused from earlier videos: Tessera mark, grain, Inter, the quests video clip, the moon banner.
