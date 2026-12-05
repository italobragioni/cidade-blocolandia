// Uso: PROD=<pasta> SHOTS=shotsN.js node render.mjs ['[0,1,2]']
// Lê PROD/timeline.json e grava PROD/shots/shot_XX.mp4
import {chromium} from 'playwright'; import fs from 'fs'; import {spawn} from 'child_process'; import path from 'path'; import {fileURLToPath} from 'url';
const HERE=path.dirname(fileURLToPath(import.meta.url));
const PROD=process.env.PROD, SHOTS=process.env.SHOTS;
const TL=JSON.parse(fs.readFileSync(PROD+'/timeline.json','utf8'));
const FPS=30, OUT=PROD+'/shots'; fs.mkdirSync(OUT,{recursive:true});
const only=process.argv[2]?JSON.parse(process.argv[2]):null;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto(`file://${HERE}/index.html?shots=./${SHOTS}`); await p.waitForFunction('window.ready',null,{timeout:60000});
const cap=(t)=>{let c=null;for(const k of TL.chunks){if(k.s-0.05<=t)c=k;else break;} if(!c) return ''; const nx=TL.chunks[TL.chunks.indexOf(c)+1]; if(t>c.e+0.35 && (!nx||nx.s>t)) return ''; return c.t;};
for(const sh of TL.shots){
  if(only && !only.includes(sh.i)) continue;
  const f0=Math.round(sh.s*FPS), f1=Math.round(sh.e*FPS), nf=f1-f0;
  const tmp=`${OUT}/tmp_${sh.i}.mp4`, fin=`${OUT}/shot_${String(sh.i).padStart(2,'0')}.mp4`;
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',String(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-r',String(FPS),tmp]);
  for(let f=f0;f<f1;f++){
    const t=f/FPS, u=nf>1?(f-f0)/(nf-1):0;
    const d=await p.evaluate(([i,t,u,c])=>frame(i,t,u,c),[sh.i,t,u,cap(t)]);
    const buf=Buffer.from(d.slice(23),'base64');
    if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
  }
  ff.stdin.end(); const code=await new Promise(r=>ff.on('close',r));
  if(code===0) fs.renameSync(tmp,fin); console.log('shot',sh.i,nf,code);
}
await b.close();
