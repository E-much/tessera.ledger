import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire('/')('playwright');
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)));
await p.goto('file://'+process.cwd()+'/logo.html');for(const k of ['cube','bell'])fs.writeFileSync(`logo/${k}.png`,Buffer.from(await p.evaluate(k=>L.draw(k,2048),k),'base64'));await b.close();
