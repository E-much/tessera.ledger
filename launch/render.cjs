// Renders launch/index.html to an MP4, frame by frame.
// Usage: node launch/render.cjs [out.mp4] [fps]          (needs Playwright + ffmpeg)
//        node launch/render.cjs --stills dir t1 t2 ...    (PNG stills at given seconds)
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

(async () => {
const here = __dirname;
const url = pathToFileURL(path.join(here, "index.html")).href + "?render=1";
const args = process.argv.slice(2);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(url, { waitUntil: "networkidle" }).catch(() => page.goto(url));
await page.evaluate(() => document.fonts.ready);

if (args[0] === "--stills") {
  const [, dir, ...ts] = args;
  for (const t of ts) {
    await page.evaluate(t => window.seek(t), +t);
    await page.screenshot({ path: path.join(dir, `still_${String(t).padStart(5, "0")}.png`) });
  }
} else {
  const out = args[0] || path.join(here, "tessera-launch.mp4");
  const fps = +(args[1] || 30);
  const duration = await page.evaluate(() => window.DURATION);
  const total = Math.round(duration * fps);
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "slow", "-crf", "18", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  for (let f = 0; f < total; f++) {
    await page.evaluate(t => window.seek(t), f / fps);
    const buf = await page.screenshot({ type: "jpeg", quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
    if (f % 150 === 0) console.log(`frame ${f}/${total}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on("close", r));
  console.log("wrote", out);
}
await browser.close();
})();
