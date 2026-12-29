import {createRequire} from 'module';import http from 'http';import fs from 'fs';import {spawn} from 'child_process';
const {chromium}=createRequire('/')('playwright');
const [,,mode,...a]=process.argv;const MT={html:'text/html',js:'text/javascript',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{try{const p='.'+q.url.split('?')[0],f=p==='./'?'./index.html':p;const b=fs.readFileSync(f);r.setHeader('content-type',MT[f.split('.').pop()]||'');r.end(b);}catch{r.statusCode=404;r.end();}}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('console',m=>/error|warn/i.test(m.type())&&!/GPU stall|useProgram/.test(m.text())&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${srv.address().port}/`);await p.evaluate(()=>A.init());
const grab=(t,fps,n,q)=>p.evaluate(([t,fps,n,q])=>{const r=A.frame(t,fps,n);return [document.querySelector('canvas').toDataURL('image/jpeg',q).split(',')[1],r];},[t,fps,n,q]);
if(mode==='stills'){const n=+a[0];for(const t of a.slice(1)){const s=Date.now(),[d,r]=await grab(+t,30,n,.92);fs.writeFileSync(`st/${(+t).toFixed(2).padStart(5,'0')}.jpg`,Buffer.from(d,'base64'));console.log(t,JSON.stringify(r),Date.now()-s,'ms');}}
else{ // range: fps from to out maxN
 const [fps,f0,f1,dir,n]=[+a[0],+a[1],+a[2],a[3],+(a[4]||0)];fs.mkdirSync(dir,{recursive:true});for(let i=f0;i<f1;i++){const o=`${dir}/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(o))continue;const [d]=await grab(i/fps,fps,n,.97);fs.writeFileSync(o+'.tmp',Buffer.from(d,'base64'));fs.renameSync(o+'.tmp',o);}}
await b.close();srv.close();
