// node render.cjs AUDIO_CLIP OUT.mp4   |   node render.cjs --stills DIR n n n
// 60fps; fast moments average 8 sub-frames for real motion blur.
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),path=require('path'),fs=require('fs');
const R=29.97,FPS=60,N=272,SUB=8,BLUR=[[0,10],[14,26],[36,61],[77,96]];
(async()=>{const [a,b,...rest]=process.argv.slice(2);const br=await chromium.launch();
const open=async()=>{const pg=await br.newPage({viewport:{width:1080,height:1080}});await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.evaluate(()=>window.ready);
 return async n=>{await pg.evaluate(n=>window.seek(n),n);return pg.screenshot({type:'png'})}};
if(a=='--stills'){const shot=await open();fs.mkdirSync(b,{recursive:true});for(const n of rest)fs.writeFileSync(`${b}/${n.padStart(3,'0')}.png`,await shot(+n));return br.close()}
const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'amb-'));
const WK=Math.max(1,Math.min(4,require('os').cpus().length-1)),run=require('util').promisify(require('child_process').execFile);let next=0;
await Promise.all(Array.from({length:WK},async()=>{const shot=await open();for(let i;(i=next++)<N;){const n=i/FPS*R,f=`${tmp}/${String(i).padStart(4,'0')}`;
 if(BLUR.some(([p,q])=>n>=p&&n<=q)){const l=[];for(let k=0;k<SUB;k++){const q=`${f}_${k}.png`;fs.writeFileSync(q,await shot(Math.max(0,n+(k/SUB-.5)*.45)));l.push('-i',q)}
  await run('ffmpeg',['-v','error','-y',...l,'-filter_complex',`mix=inputs=${SUB}`,'-frames:v','1',f+'.png']);for(let k=0;k<SUB;k++)fs.unlinkSync(`${f}_${k}.png`)}
 else fs.writeFileSync(f+'.png',await shot(n))}}));
await br.close();
execFileSync('ffmpeg',['-v','error','-y','-framerate',''+FPS,'-i',tmp+'/%04d.png','-i',a,'-map','0:v','-map','1:a','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','14','-preset','slow','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',b]);
fs.rmSync(tmp,{recursive:true})})();
