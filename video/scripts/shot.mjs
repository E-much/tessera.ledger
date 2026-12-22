import {bundle} from '@remotion/bundler'; import {renderStill,selectComposition} from '@remotion/renderer'; import path from 'path';
const o=process.argv[2]; const T=process.argv.slice(3).map(Number); const x='/opt/pw-browsers/chromium';
const u=await bundle({entryPoint:path.resolve('src/index.ts')}); const c=await selectComposition({serveUrl:u,id:'Main',browserExecutable:x});
for(let i=0;i<T.length;i+=4) await Promise.all(T.slice(i,i+4).map((t,j)=>renderStill({serveUrl:u,composition:c,frame:Math.round(t*30),output:`${o}/${String(i+j).padStart(2,'0')}.png`,scale:.5,browserExecutable:x})));
