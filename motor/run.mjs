import {chromium} from 'playwright';import fs from 'fs';import {spawn} from 'child_process';
// node run.mjs EP bg|still|video|capa ...
import path from 'path';const DIR=path.dirname(new URL(import.meta.url).pathname);process.chdir(DIR);const [ep,mode,A,B]=process.argv.slice(2);fs.mkdirSync('out/'+ep,{recursive:true});
const b=await chromium.launch({...(fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',e=>{const t=e.text();if(!/GL Driver|willRead/.test(t))console.log(t)});await p.goto('file://'+DIR+'/index.html?ep='+ep);await p.waitForFunction('window.ready');
const save=(d,f)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));const I=await p.evaluate('info()'),D=await p.evaluate('D');
if(mode==='info'){fs.writeFileSync(`out/${ep}/shots.json`,JSON.stringify({T:I.map(s=>s.t),D}))}
else if(mode==='bg'){if(!A)fs.rmSync('bg',{recursive:true,force:true});fs.mkdirSync('bg',{recursive:true});let n=0;const only=A?A.split(',').map(Number):null;for(let i=0;i<I.length;i++){if(only&&!only.includes(i))continue;for(let f=0;f<I[i].n;f++){const o=`bg/${i}_${f}.jpg`;if(!only&&fs.existsSync(o))continue;save(await p.evaluate(([i,f])=>bg(i,f),[i,f]),o);n++}}console.log('bg',n)}
else if(mode==='capa')save(await p.evaluate('capa()'),`out/${ep}/capa.jpg`);
else if(mode==='still'){fs.rmSync('/tmp/still',{recursive:true,force:true});fs.mkdirSync('/tmp/still');const ts=A==='mid'?I.map(s=>s.t+s.d*(+B||.6)):A.split(',').map(Number);let k=0;for(const t of ts)save(await p.evaluate(t=>frame(t,true,.85),t),`/tmp/still/${String(k++).padStart(2,'0')}.jpg`)}
else{const N=Math.round(D*30),k=+A,n=+B,f0=Math.floor(N*k/n),f1=Math.floor(N*(k+1)/n);const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',`out/${ep}/part${k}.mp4`]);for(let f=f0;f<f1;f++){const d=await p.evaluate(t=>frame(t,false),f/30);if(!ff.stdin.write(Buffer.from(d.slice(23),'base64')))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('ok',k)}
await b.close();
