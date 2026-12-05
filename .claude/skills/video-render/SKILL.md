---
name: video-render
description: Turn animations into finished video files and check them — capture HTML/canvas/SVG animation frame-by-frame with Playwright, encode with ffmpeg (MP4 H.264, WebM, ProRes, GIF), add/mix music and voiceover, burn subtitles, resize/crop for 16:9, 9:16, 1:1, make contact sheets for QA. Use at the end of any motion graphics job or whenever encoding/muxing video.
---

# Rendering, encoding and QA

## Frame capture from a web animation (deterministic)
Make the page expose `window.seek(t)` (pause all animations, set time: `document.getAnimations().forEach(a=>{a.pause();a.currentTime=t*1000})`, GSAP `tl.pause().seek(t)`, canvas `draw(t)`).
```js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+process.argv[2]);const fps=30,dur=+process.argv[3];
for(let i=0;i<fps*dur;i++){await p.evaluate(t=>window.seek(t),i/fps);
await p.screenshot({path:`frames/${String(i).padStart(5,'0')}.png`});}await b.close();})();
```
Never record in real time for final output — seek per frame.

## ffmpeg recipes
```bash
# frames -> MP4 (web/social safe)
ffmpeg -y -framerate 30 -i frames/%05d.png -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow -movflags +faststart out.mp4
# add music, fade out last 1s, cut to video length
ffmpeg -y -i out.mp4 -i music.mp3 -filter_complex "[1:a]afade=t=out:st=$((DUR-1)):d=1[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest final.mp4
# duck music under VO
ffmpeg -i v.mp4 -i music.mp3 -i vo.wav -filter_complex "[1:a][2:a]sidechaincompress=threshold=0.05:ratio=8[m];[m][2:a]amix=inputs=2[a]" -map 0:v -map "[a]" -c:v copy -c:a aac out.mp4
# WebM (transparent ok with yuva420p)
ffmpeg -framerate 30 -i frames/%05d.png -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 30 out.webm
# ProRes 4444 with alpha (for editors)
ffmpeg -framerate 30 -i frames/%05d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le out.mov
# high-quality GIF
ffmpeg -i out.mp4 -vf "fps=15,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" out.gif
# 16:9 -> 9:16 blurred background
ffmpeg -i in.mp4 -vf "split[a][b];[a]scale=1080:1920,boxblur=20[bg];[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2" vert.mp4
# burn subtitles
ffmpeg -i in.mp4 -vf "subtitles=subs.srt:force_style='Fontsize=24,Outline=2'" out.mp4
```
Platform targets: Reels/TikTok/Shorts 1080x1920 30fps H.264 AAC ≤60s; YouTube 1920x1080 or 3840x2160; LinkedIn/X 1080x1080 or 1920x1080, ≤ ~200MB.

## QA (always)
```bash
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration -of compact out.mp4
ffmpeg -y -i out.mp4 -vf "fps=1,scale=480:-1,tile=4x3" -frames:v 1 contact.png
```
Open `contact.png` and inspect: text legible and in safe area, timing, no black/blank frames, colors right. Fix and re-render before delivering. Report path, duration, resolution, fps, size.
