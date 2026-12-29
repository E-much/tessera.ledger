// node scripts/stills.mjs <outDir> <frame,frame,…>
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer'; import fs from 'fs';
const [dir, list] = process.argv.slice(2), browserExecutable = '/opt/pw-browsers/chromium', puppeteerInstance = await openBrowser('chrome', {browserExecutable}), serveUrl = 'build/bundle';
const composition = await selectComposition({serveUrl, id:'Recap', puppeteerInstance}); fs.mkdirSync(dir, {recursive:true}); const q = list.split(',').map(Number);
await Promise.all([0,1,2,3].map(async () => { while (q.length) { const frame = q.shift(); await renderStill({serveUrl, composition, frame, output:`${dir}/${String(frame).padStart(4,'0')}.jpeg`, imageFormat:'jpeg', scale:.5, puppeteerInstance}); } }));
await puppeteerInstance.close({silent:true});
