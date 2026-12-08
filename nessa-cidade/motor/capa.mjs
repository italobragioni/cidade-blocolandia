// Capa chamativa 1080x1920 (estilo clickbait de Shorts).
// Uso: SHOTS=shotsN.js node capa.mjs <plano> <u> "LINHA 1|LINHA 2" saida.jpg [alvoX,alvoY|-] [zoom] [centroX,centroY]
//   alvoX,alvoY (0–1, opcional): posição NA CAPA FINAL do rosto do monstro -> círculo vermelho + seta. "-" = sem seta.
//     Dica: gere primeiro sem alvo ("-"), olhe a capa, meça onde está o rosto do monstro e gere de novo com o alvo.
//   zoom (opcional, padrão 1.15): aproxima o quadro em volta do centro
//   centroX,centroY (0–1, opcional, padrão 0.5,0.6): ponto do quadro original em que o zoom se centraliza
// Faz: cores mais fortes, vinheta vermelha, texto gigante (linha 1 branca, linha 2 amarela com brilho vermelho).
import {chromium} from 'playwright'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const HERE=path.dirname(fileURLToPath(import.meta.url));
const [i,u,txt,out]=[+process.argv[2],+process.argv[3],process.argv[4],process.argv[5]];
const alvo=process.argv[6]&&process.argv[6]!=='-'?process.argv[6].split(',').map(Number):null;
const zoom=+(process.argv[7]||1.15);
const centro=process.argv[8]?process.argv[8].split(',').map(Number):[0.5,0.6];
const baixo=process.env.TEXTO==='baixo'; // TEXTO=baixo põe o texto embaixo (quando o monstro está no alto do quadro)
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto(`file://${HERE}/index.html?shots=./${process.env.SHOTS}`); await p.waitForFunction('window.ready',null,{timeout:60000});
const d=await p.evaluate(async ([i,u,txt,alvo,zoom,baixo,centro])=>{
  frame(i,2.0,u,''); const c=document.querySelector('canvas'); const g=c.getContext('2d'); const W=c.width,H=c.height;
  // 1) zoom + cores fortes
  const src=document.createElement('canvas'); src.width=W; src.height=H; src.getContext('2d').drawImage(c,0,0);
  const cx=centro[0]*W, cy=centro[1]*H;
  const sw=W/zoom, sh=H/zoom, sx=Math.max(0,Math.min(W-sw,cx-sw/2)), sy=Math.max(0,Math.min(H-sh,cy-sh/2));
  g.filter='contrast(1.3) saturate(1.7) brightness(1.08)'; g.drawImage(src,sx,sy,sw,sh,0,0,W,H); g.filter='none';
  const map=(x,y)=>[x*W,y*H];
  // 2) vinheta vermelha nas bordas + escurecido no topo pro texto
  let gr=g.createRadialGradient(W/2,H*0.62,H*0.25,W/2,H*0.62,H*0.75);
  gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(0.7,'rgba(90,0,0,0.35)'); gr.addColorStop(1,'rgba(60,0,0,0.85)');
  g.fillStyle=gr; g.fillRect(0,0,W,H);
  if(baixo){ gr=g.createLinearGradient(0,H,0,H*0.58); gr.addColorStop(0,'rgba(0,0,0,0.85)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,H*0.58,W,H*0.42); }
  else { gr=g.createLinearGradient(0,0,0,H*0.42); gr.addColorStop(0,'rgba(0,0,0,0.85)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,W,H*0.42); }
  // 3) círculo + seta no monstro
  if(alvo){
    const [tx,ty]=map(alvo[0],alvo[1]); const R=170;
    for(const [col,lw] of [['#fff',38],['#e00000',22]]){ g.strokeStyle=col; g.lineWidth=lw; g.beginPath(); g.arc(tx,ty,R,0,Math.PI*2); g.stroke(); }
    const fx=tx<W/2?W*0.86:W*0.14, fy=baixo?Math.max(ty+R+60,H*0.5):Math.max(Math.min(ty-R-60,H*0.55),H*0.33); // sai do lado oposto, fora do texto
    const ang=Math.atan2(ty-fy,tx-fx), ex=tx-Math.cos(ang)*(R+20), ey=ty-Math.sin(ang)*(R+20);
    for(const [col,lw,hs] of [['#fff',46,100],['#e00000',28,80]]){
      g.strokeStyle=col; g.fillStyle=col; g.lineWidth=lw; g.lineCap='round';
      const bx=ex-Math.cos(ang)*hs*0.8, by=ey-Math.sin(ang)*hs*0.8;
      g.beginPath(); g.moveTo(fx,fy); g.lineTo(bx,by); g.stroke();
      g.beginPath(); g.moveTo(ex,ey); g.lineTo(ex-Math.cos(ang-0.5)*hs,ey-Math.sin(ang-0.5)*hs); g.lineTo(ex-Math.cos(ang+0.5)*hs,ey-Math.sin(ang+0.5)*hs); g.closePath(); g.fill();
    }
  }
  // 4) texto gigante
  await document.fonts.load('100px "Lilita One"');
  const lines=txt.toUpperCase().split('|'); g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round';
  let y=baixo?H-150-lines.length*230:150;
  lines.forEach((l,k)=>{
    const last=k===lines.length-1; let fs=last?230:170; g.font=`${fs}px "Lilita One"`;
    while(g.measureText(l).width>1010 && fs>80){ fs-=6; g.font=`${fs}px "Lilita One"`; }
    y+=fs*0.5;
    g.save(); g.translate(W/2,y); g.rotate(last?-0.035:0);
    g.shadowColor='rgba(0,0,0,0.9)'; g.shadowOffsetY=12; g.shadowBlur=0;
    g.strokeStyle='#000'; g.lineWidth=fs*0.22; g.strokeText(l,0,0); g.shadowColor='transparent';
    if(last){ g.shadowColor='#ff1a1a'; g.shadowBlur=45; }
    g.fillStyle=last?'#ffe600':'#ffffff'; g.fillText(l,0,0); g.restore();
    y+=fs*0.5+18;
  });
  return c.toDataURL('image/jpeg',0.92);},[i,u,txt,alvo,zoom,baixo,centro]);
fs.writeFileSync(out,Buffer.from(d.split(',')[1],'base64')); await b.close();
