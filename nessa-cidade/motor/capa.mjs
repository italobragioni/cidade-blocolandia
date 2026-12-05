// Capa 1080x1920. Uso: SHOTS=shotsN.js node capa.mjs <shot> <u> "LINHA 1|LINHA 2" saida.jpg
import {chromium} from 'playwright'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const HERE=path.dirname(fileURLToPath(import.meta.url));
const [i,u,txt,out]=[+process.argv[2],+process.argv[3],process.argv[4],process.argv[5]];
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto(`file://${HERE}/index.html?shots=./${process.env.SHOTS}`); await p.waitForFunction('window.ready',null,{timeout:60000});
const d=await p.evaluate(([i,u,txt])=>{frame(i,2.0,u,''); const c=document.querySelector('canvas'); const g=c.getContext('2d');
  const lines=txt.split('|'); g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round';
  lines.forEach((l,k)=>{const fs=l.length>14?110:140; g.font=`${fs}px "Lilita One"`; const y=330+k*(fs+30);
    g.strokeStyle='#000'; g.lineWidth=28; g.strokeText(l,540,y); g.fillStyle=k===lines.length-1?'#ffd400':'#fff'; g.fillText(l,540,y);});
  return c.toDataURL('image/jpeg',0.9);},[i,u,txt]);
fs.writeFileSync(out,Buffer.from(d.split(',')[1],'base64')); await b.close();
