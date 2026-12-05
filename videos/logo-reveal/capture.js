// Usage: node capture.js <html> <seconds> <outdir>
const {chromium}=require('playwright');
(async()=>{const [html,dur,out]=process.argv.slice(2);const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
await p.goto('file://'+require('path').resolve(html));await p.waitForFunction(()=>window.ready);
const fps=30;for(let i=0;i<fps*+dur;i++){await p.evaluate(t=>window.seek(t),i/fps);
await p.locator('#stage').screenshot({path:`${out}/${String(i).padStart(5,'0')}.png`});}await b.close();})();
