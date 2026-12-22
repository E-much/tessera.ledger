// Consecutive frames at a chosen scale: node scripts/seq.mjs <outdir> <scale> <gl> <from> <to>
import {selectComposition,renderFrames} from '@remotion/renderer'; import fs from 'fs';
const [o,sc,gl,a,b]=process.argv.slice(2); fs.mkdirSync(o,{recursive:true}); const x='/opt/pw-browsers/chromium', serveUrl=process.env.BUNDLE, ch={gl:gl==='none'?null:gl};
const composition=await selectComposition({serveUrl,id:'Main',browserExecutable:x,chromiumOptions:ch}); const t=Date.now();
await renderFrames({serveUrl,composition,inputProps:{},frameRange:[+a,+b],outputDir:o,imageFormat:'jpeg',scale:+sc,browserExecutable:x,chromiumOptions:ch,concurrency:2,onStart:()=>{},onFrameUpdate:()=>{},muted:true}); console.log(gl,sc,(Date.now()-t)/1000+'s');
