// Prévia de planos. Uso: SHOTS=shotsN.js node still.mjs '[0,1,2]' 0.6 <pasta_saida>
import {chromium} from 'playwright'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const HERE=path.dirname(fileURLToPath(import.meta.url));
const list=JSON.parse(process.argv[2]), U=+(process.argv[3]||0.5), OUT=process.argv[4]||'stills';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto(`file://${HERE}/index.html?shots=./${process.env.SHOTS}`); await p.waitForFunction('window.ready',null,{timeout:60000});
fs.mkdirSync(OUT,{recursive:true});
for(const i of list){const d=await p.evaluate(([i,u])=>frame(i,1.3,u,''),[i,U]); fs.writeFileSync(`${OUT}/s${String(i).padStart(2,'0')}_${U}.jpg`,Buffer.from(d.split(',')[1],'base64'));}
await b.close();
