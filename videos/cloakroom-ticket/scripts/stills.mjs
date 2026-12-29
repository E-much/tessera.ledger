// node scripts/stills.mjs [scene ids…]  -> build/stills/N-id.png
import {bundle} from '@remotion/bundler'; import {openBrowser, selectComposition, renderStill} from '@remotion/renderer'; import path from 'path'; import fs from 'fs'; import {SCENES} from '../src/scenes.js';
const want = process.argv.slice(2), chromiumOptions = {gl: 'swangle'}, browserExecutable = '/opt/pw-browsers/chromium'; fs.mkdirSync('build/stills', {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.js'), publicDir: path.resolve('public')}), puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions}), composition = await selectComposition({serveUrl, id: 'Main', puppeteerInstance, chromiumOptions});
const q = [...SCENES.entries()].filter(([, s]) => !want.length || want.includes(s.id));
await Promise.all([0, 1, 2].map(async () => { while (q.length) { const [i, s] = q.shift(); await renderStill({serveUrl, composition, frame: Math.round((s.at + s.still) * 30), output: `build/stills/${i + 1}-${s.id}.png`, puppeteerInstance, chromiumOptions, timeoutInMilliseconds: 240000, onBrowserLog: (l) => l.type === 'error' && console.log(l.text.slice(0, 600))}); console.log('done', s.id); } }));
await puppeteerInstance.close({silent: true});
