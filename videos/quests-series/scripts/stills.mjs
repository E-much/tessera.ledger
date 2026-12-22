// Contact sheets: node scripts/stills.mjs <bundle> <outDir> V1 V2 …  (one still every 24 frames, 4 pages at once)
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer'; import {execFileSync} from 'child_process'; import fs from 'fs';
const [serveUrl, dir, ...ids] = process.argv.slice(2), browserExecutable = '/opt/pw-browsers/chromium', puppeteerInstance = await openBrowser('chrome', {browserExecutable});
for (const id of ids) { const composition = await selectComposition({serveUrl, id, puppeteerInstance}), d = `${dir}/${id}`; fs.rmSync(d, {recursive:true, force:true}); fs.mkdirSync(d, {recursive:true});
  const q = []; for (let f = 0; f < composition.durationInFrames; f += 24) q.push(f); if (process.env.FRAMES) q.splice(0, q.length, ...process.env.FRAMES.split(',').map(Number));
  await Promise.all([0,1,2,3].map(async () => { while (q.length) { const frame = q.shift(); await renderStill({serveUrl, composition, frame, output:`${d}/${String(frame).padStart(4,'0')}.jpeg`, imageFormat:'jpeg', scale:.5, puppeteerInstance}); } }));
  execFileSync('montage', ['-label','%t',`${d}/*.jpeg`,'-tile','5x','-geometry','480x270+4+4','-background','#777',`${dir}/${id}.jpg`]); console.log(id, composition.durationInFrames/30 + 's'); }
await puppeteerInstance.close({silent:true});
