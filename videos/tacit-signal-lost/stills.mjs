// node stills.mjs <bundle> <outDir> <step|f1,f2,…>   contact sheet, 4 pages at once
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer'; import {execFileSync} from 'child_process'; import fs from 'fs';
const [serveUrl, d, w] = process.argv.slice(2), browserExecutable = '/opt/pw-browsers/chromium', puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions:{gl:'swangle'}});
const composition = await selectComposition({serveUrl, id:'Film', puppeteerInstance}); fs.rmSync(d, {recursive:true, force:true}); fs.mkdirSync(d, {recursive:true});
const q = w.includes(',') ? w.split(',').map(Number) : Array.from({length:Math.ceil(composition.durationInFrames/w)}, (_, i) => i*w + (w >> 1));
await Promise.all([0,1,2,3].map(async () => { while (q.length) { const frame = q.shift(); if (frame < composition.durationInFrames) await renderStill({serveUrl, composition, frame, output:`${d}/${String(frame).padStart(4,'0')}.jpeg`, chromiumOptions:{gl:'swangle'}, onBrowserLog:(l) => process.env.LOG && console.log(l.text), timeoutInMilliseconds:115000, imageFormat:'jpeg', scale:+(process.env.S ?? .5), puppeteerInstance}); } }));
execFileSync('montage', ['-label','%t',`${d}/*.jpeg`,'-tile','5x','-geometry','480x270+4+4','-background','#777',`${d}.jpg`]); await puppeteerInstance.close({silent:true}); console.log(composition.durationInFrames);
