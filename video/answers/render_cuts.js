// node answers/render_cuts.js still   -> one still per scene (build/ans/cutstills)
// node answers/render_cuts.js frames  -> build/ans/cuts/<idx>/%05d.jpg for every cutaway in the EDL (30 fps, motion blur)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'..');const mk=fs.readFileSync(R+'/assets/tessera_mark.path.txt','utf8');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await b.newPage({viewport:{width:1920,height:1080}});
 pg.on('pageerror',e=>console.error('PAGEERR',e.message));await pg.goto('file://'+R+'/answers/cuts.html');
 await pg.evaluate(async m=>{for(const w of[700,800,900])await document.fonts.load(`${w} 20px "Inter Display"`);await document.fonts.load('700 20px "JBM"');await init(m,true)},mk);
 const shot=async(k,t,d)=>Buffer.from((await pg.evaluate(([k,t,d])=>frameJPEG(k,t,d),[k,t,d])).split(',')[1],'base64');
 if(process.argv[2]==='still'){const keys=['restricted','vaultkey','wallet','wallets','vault','fcfs','prorata','stairs','claim','market','clock','dexes','boxes','token','chain','verify','coin'];
   fs.mkdirSync(R+'/build/ans/cutstills',{recursive:true});for(const k of keys)fs.writeFileSync(`${R}/build/ans/cutstills/${k}.png`,await shot(k,+(process.argv[3]||1.9),2.4));await b.close();return}
 const e=JSON.parse(fs.readFileSync(R+'/build/ans/edl.json'));const only=process.argv[3]?process.argv[3].split(',').map(Number):null;
 for(const [i,c] of e.broll.entries()){if(only&&!only.includes(i))continue;const dir=`${R}/build/ans/cuts/${String(i).padStart(2,'0')}`;fs.mkdirSync(dir,{recursive:true});
   const n=Math.round(c.dur*30)+2;for(let f=0;f<n;f++)fs.writeFileSync(`${dir}/${String(f+1).padStart(5,'0')}.png`,await shot(c.src,f/30,c.dur));console.log(i,c.src,n)}
 await b.close()})();
