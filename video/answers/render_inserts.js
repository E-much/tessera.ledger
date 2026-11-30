// Renders chosen FAQ-video scenes as standalone inserts -> build/ans/inserts/<key>/%05d.jpg (30 fps) + inserts.json
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'..');const tl=JSON.parse(fs.readFileSync(R+'/build/faq/timeline.json'));const mk=fs.readFileSync(R+'/assets/tessera_mark.path.txt','utf8');
const pick={counter:s=>s.p.vis&&s.p.vis.t==='counter',chips:s=>s.p.vis&&s.p.vis.t==='chips',
 pills_wallets:s=>s.p.vis&&s.p.vis.t==='pills'&&s.p.vis.items[0]==='Phantom',key_control:s=>s.type==='say'&&s.p.text.startsWith('Users retain'),
 split_rules:s=>s.p.vis&&s.p.vis.t==='split'&&s.p.vis.a[0].startsWith('FIRST'),tiers:s=>s.p.vis&&s.p.vis.t==='tiers',
 flow_presale:s=>s.p.vis&&s.p.vis.t==='flow'&&s.p.vis.nodes[0]==='Presale closes',meter:s=>s.p.vis&&s.p.vis.t==='meter',
 split_sell:s=>s.p.vis&&s.p.vis.t==='split'&&s.p.vis.a[0]==='SELLING',isolate:s=>s.p.vis&&s.p.vis.t==='isolate',bars:s=>s.p.vis&&s.p.vis.t==='bars'};
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await b.newPage({viewport:{width:1920,height:1080}});
 pg.on('pageerror',e=>console.error('PAGEERR',e.message));await pg.goto('file://'+R+'/faq/render.html');
 await pg.evaluate(async([t,m])=>{window.HIDE_QTAG=1;for(const w of[400,500,600,700,800])await document.fonts.load(`${w} 20px "Inter Display"`);for(const w of[400,500,600,700])await document.fonts.load(`${w} 20px "Outfit"`);await document.fonts.load('400 20px "JBM"');await document.fonts.load('700 20px "JBM"');init(t,m)},[tl,mk]);
 const meta={};for(const [k,f] of Object.entries(pick)){const sc=tl.scenes.find(s=>s.type==='say'&&f(s));if(!sc){console.log('missing',k);continue}
  const dir=`${R}/build/ans/inserts/${k}`;fs.mkdirSync(dir,{recursive:true});const n=Math.round(sc.dur*30);
  for(let i=0;i<n;i++){const d=await pg.evaluate(t=>frameJPEG(t),sc.start+i/30+0.001);fs.writeFileSync(`${dir}/${String(i+1).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
  meta[k]={dur:+(n/30).toFixed(3),text:sc.p.text};console.log(k,n)}
 fs.writeFileSync(R+'/build/ans/inserts.json',JSON.stringify(meta,null,1));await b.close()})();
