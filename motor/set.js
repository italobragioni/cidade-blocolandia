import * as T from 'three';
let seed=11;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o});
function tex(w,h,f,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t}
const box=(g,x,y,z,w,h,d,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m.isMaterial?m:M(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const cyl=(g,x,y,z,a,b,h,m,n=20)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m.isMaterial?m:M(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const sph=(g,x,y,z,r,m)=>{const o=new T.Mesh(new T.IcosahedronGeometry(r,4),m.isMaterial?m:M(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const noise=(q,w,h,n,a)=>{for(let i=0;i<n;i++){q.fillStyle=`rgba(${R()>.5?'255,255,255':'60,30,40'},${a*R()})`;const r=4+R()*40;q.beginPath();q.arc(R()*w,R()*h,r,0,7);q.fill()}};
const pint=(c,az)=>tex(512,512,(q)=>{q.fillStyle=c;q.fillRect(0,0,512,512);noise(q,512,512,90,.06);if(az){for(let i=0;i<8;i++)for(let j=0;j<8;j++){q.fillStyle=(i+j)%2?az:'#fff8ea';q.fillRect(i*64+2,j*64+2,60,60);q.fillStyle=(i+j)%2?'#fff8ea':az;q.beginPath();q.moveTo(i*64+32,j*64+10);q.lineTo(i*64+54,j*64+32);q.lineTo(i*64+32,j*64+54);q.lineTo(i*64+10,j*64+32);q.fill()}}});
const porta=(c)=>tex(64,512,(q)=>{for(let i=0;i<26;i++){const g=q.createLinearGradient(0,i*20,0,i*20+20);g.addColorStop(0,'#fff');g.addColorStop(.25,c);g.addColorStop(.85,c);g.addColorStop(1,'#33283c');q.fillStyle=g;q.fillRect(0,i*20,64,20)}});
export function bairro(){seed=11;const s=new T.Scene(),g=new T.Group();
 s.background=tex(8,512,(q)=>{const k=q.createLinearGradient(0,0,0,512);k.addColorStop(0,'#4da6e8');k.addColorStop(.45,'#a9dbf3');k.addColorStop(.62,'#ffe9bd');k.addColorStop(1,'#ffd08a');q.fillStyle=k;q.fillRect(0,0,8,512)});
 s.fog=new T.Fog('#ffe9cc',26,105);
 s.add(new T.HemisphereLight('#dff0ff','#c98a6a',1.5));const d=new T.DirectionalLight('#ffdca0',3.6);d.position.set(7,9,3);d.target.position.set(-1,0,-8);s.add(d.target);d.castShadow=true;d.shadow.mapSize.set(4096,4096);Object.assign(d.shadow.camera,{left:-20,right:20,top:18,bottom:-16,far:60});d.shadow.bias=-.0004;d.shadow.normalBias=.03;d.shadow.radius=6;s.add(d);
 // ESQUERDA: padaria e casas
 const L=[['#f3b63f','#2f7fc1',5.2,1],['#e8705a',null,4.6,0],['#7cc7b2','#e39a2f',5.6,0],['#f2dcae',null,4.8,0],['#d987a6','#3b8f6b',5.4,0]];
 L.forEach(([c,az,h,pad],i)=>{const z=-.9-i*5.2,x=-5.2;box(g,x,h/2,z,4.4,h,5.1,new T.MeshStandardMaterial({map:pint(c),roughness:.9}));if(az)box(g,-2.98,.6,z,.06,1.2,5.1,new T.MeshStandardMaterial({map:pint('#fff',az),roughness:.35}));box(g,-2.94,h-.12,z,.3,.24,5.2,'#fff4e0');
  if(pad){box(g,-2.97,1.55,z,.08,2.5,3.6,M('#3a2017'));for(let r=0;r<3;r++){box(g,-2.86,.95+r*.55,z,.34,.05,3.4,'#a8693a');for(let k=0;k<12;k++){const p=sph(g,-2.78,1.08+r*.55,z-1.5+k*.27,.12,M(['#e09a45','#c97a2c','#f0c070'][(k+r)%3]));p.scale.set(.9,.75,1.25)}}
   box(g,-2.55,.55,z,.8,1.1,3.7,M('#fff2dc'));box(g,-2.5,1.13,z,.95,.07,3.8,M('#8a4a2a',{roughness:.3}));for(let k=0;k<11;k++){const a=box(g,-2.25,3.05,z-1.9+k*.38,1.5,.06,.38,k%2?'#fff':'#d7363a');a.rotation.z=-.32;const b=box(g,-1.55,2.72,z-1.9+k*.38,.05,.26,.38,k%2?'#fff':'#d7363a')}
   box(g,-2.9,3.75,z,.12,.75,3.2,M('#7a2f1e'));const pn=sph(g,-2.78,3.75,z,.26,M('#f0b45a'));pn.scale.set(.5,.8,2.4);}
  else{box(g,-2.96,1.3,z-1.1,.06,2.6,1.7,new T.MeshStandardMaterial({map:porta(['#5f8fb8','#8a9a72','#b8896a','#6f86a8'][i-1]),roughness:.5}));box(g,-2.96,1.75,z+1.25,.08,1.35,1.4,'#fff4e0');box(g,-2.92,1.75,z+1.25,.06,1.15,1.2,M('#6db3d6',{roughness:.15,metalness:.2}));for(let k=0;k<6;k++)cyl(g,-2.84,1.75,z+.75+k*.2,.018,.018,1.2,'#2b2440',6);}
  box(g,-2.94,h*.72,z,.05,.05,4.6,'#fff4e0');});
 // DIREITA: muro com cobogo, portoes, casas
 const Rr=[['#5fa8d8','#f0b030',4.9],['#f6e2b8','#c8503c',5.7],['#ef9250',null,4.7],['#9bc46a','#2f7fc1',5.3],['#efc9d4',null,5]];
 Rr.forEach(([c,az,h],i)=>{const z=.4-i*5.2,x=5.4;box(g,x,h/2,z,4.4,h,5.1,new T.MeshStandardMaterial({map:pint(c),roughness:.9}));if(az)box(g,3.17,.6,z,.06,1.2,5.1,new T.MeshStandardMaterial({map:pint('#fff',az),roughness:.35}));box(g,3.12,h-.12,z,.3,.24,5.2,'#fff4e0');
  for(let r=0;r<4;r++)for(let k=0;k<6;k++){box(g,3.14,2.0+r*.36,z+.35+k*.36,.1,.34,.34,'#fff0d8');box(g,3.08,2.0+r*.36,z+.35+k*.36,.05,.2,.2,'#4a3040')}
  box(g,3.13,1.25,z-1.3,.08,2.5,1.5,M(['#a8323c','#2f6f57','#34507e','#8a4a2a','#a8323c'][i],{roughness:.4}));box(g,3.07,1.25,z-.95,.06,.1,.1,'#f7d154');for(let k=0;k<4;k++)box(g,3.08,.5+k*.5,z-1.3,.04,.32,1.15,M(['#c24650','#3f8a6e','#48689c','#a8623a','#c24650'][i]));
  cyl(g,2.85,.25,z+1.4,.24,.17,.5,'#b5573a');for(let k=0;k<7;k++){const p=sph(g,2.85+(R()-.5)*.4,.75+R()*.5,z+1.4+(R()-.5)*.4,.2+R()*.1,M(k%3?'#3f9a4e':'#5db85a'))}});
 // postes e fios
 for(let i=0;i<5;i++){const z=-1.6-i*6;cyl(g,2.15,3.2,z,.09,.13,6.4,'#a89a92');box(g,2.15,5.7,z,1.6,.1,.1,'#7a5a42');cyl(g,2.45,5.0,z,.2,.2,.55,'#8d95a3');const lm=box(g,1.5,5.35,z,.9,.07,.12,'#8d95a3')}
 for(let k=0;k<7;k++){const pts=[];for(let i=0;i<5;i++)for(let j=0;j<12;j++){const u=j/12;pts.push(new T.Vector3(1.45+k*.23,5.78-(k>4?.5:0)-Math.sin(u*3.1416)*(.3+k*.05),4.4-i*6-u*6))}const t=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),140,.013,5),M('#2b2440'));g.add(t)}
 // morro com casinhas ao fundo
 for(let i=0;i<7;i++){const m=sph(g,-26+i*9,-4,-50-(i%2)*6,12+R()*4,M(i%2?'#6fbf5c':'#58ab58'));m.scale.y=.95;m.castShadow=false}
 for(let i=0;i<95;i++){const x=-9+R()*18,yy=1+R()*7.5;const b=box(g,x,yy,-31-yy*.75,1.5,1.3,1.4,['#e8705a','#f3b63f','#7cc7b2','#5fa8d8','#f2dcae','#d987a6','#c98a5a'][i%7]);box(g,x+.1,yy+.1,-31-yy*.75+.72,.4,.45,.04,'#3b3350')}
 for(let i=0;i<8;i++){const X=-24+i*7+R()*3,Y=22+R()*15,K=.7+R()*.6;for(let k=0;k<6;k++){const m=new T.Mesh(new T.IcosahedronGeometry((k===2||k===3?2.3:1.5)*K,4),new T.MeshBasicMaterial({color:'#ffffff',fog:false,toneMapped:false}));m.position.set(X+(k-2.5)*1.5*K,Y+(k===2||k===3?.7*K:0),-60);m.scale.y=.72;s.add(m)}}
 s.add(g);const mir=g.clone();mir.scale.y=-1;mir.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.material=o.material.clone();o.material.side=T.DoubleSide}});s.add(mir);
 const calc=tex(1024,1024,(q)=>{q.fillStyle='#efe6d8';q.fillRect(0,0,1024,1024);q.fillStyle='#3a3548';for(let k=-1;k<5;k++){q.beginPath();for(let y=0;y<=1024;y+=8)q.lineTo(k*256+128+Math.sin(y/1024*6.283*2)*60,y);for(let y=1024;y>=0;y-=8)q.lineTo(k*256+240+Math.sin(y/1024*6.283*2)*60,y);q.fill()}q.strokeStyle='rgba(90,70,80,.35)';q.lineWidth=2;for(let i=0;i<48;i++)for(let j=0;j<48;j++){q.strokeRect(i*21.3+R()*3,j*21.3+R()*3,19,19)}noise(q,1024,1024,60,.05)},3,14);
 const f=new T.Mesh(new T.PlaneGeometry(6.2,60),new T.MeshStandardMaterial({map:calc,transparent:true,opacity:.74,roughness:.45}));f.rotation.x=-Math.PI/2;f.position.set(.1,.002,-22);f.receiveShadow=true;s.add(f);return s}

export function feira(){const s=bairro(),g=new T.Group();const F=['#e2352f','#f39a1e','#f7d23a','#5cb83c','#8a3fa0','#f06a7a'];
 for(let i=0;i<6;i++)for(const e of[-1,1]){const x=e*1.75,z=.6-i*2.9;box(g,x,.42,z,1.15,.84,2.2,M(['#2f7fc1','#3f9a6e','#d7363a'][(i+(e>0))%3]));
  for(let r=0;r<3;r++)for(let k=0;k<6;k++)for(let q=0;q<2;q++){const o=sph(g,x-e*(.38-r*.32)+(R()-.5)*.05,.93+r*.13+q*.08,z-.88+k*.35+q*.08,.14,M(F[(i*2+r+(e>0?3:0)+(k>2))%6],{roughness:.4}))}
  for(const a of[-1,1])cyl(g,x-e*.5,1.25,z+a*1.05,.03,.03,2.5,'#c9b8a8',8);
  for(let k=0;k<7;k++){const w=box(g,x,2.5,z-1.05+k*.35,1.6,.05,.35,k%2?'#fff8ea':['#d7363a','#2f7fc1','#f0a020'][(i+(e>0))%3]);w.rotation.z=e*.22;const v=box(g,x-e*.77,2.2,z-1.05+k*.35,.05,.26,.35,k%2?'#fff8ea':['#d7363a','#2f7fc1','#f0a020'][(i+(e>0))%3])}}
 s.add(g);return s}
const sala=(par,piso)=>{seed=5;const s=new T.Scene();s.background=new T.Color('#9fd8f5');s.add(new T.HemisphereLight('#fff4e4','#c08a70',1.7));const d=new T.DirectionalLight('#ffdca6',3);d.position.set(5,7,7);d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-8,right:8,top:8,bottom:-8});d.shadow.bias=-.0005;d.shadow.normalBias=.03;d.shadow.radius=6;s.add(d);return s};
const taco=()=>{const t=tex(512,512,(q)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++)for(let k=0;k<4;k++){q.fillStyle=['#b9733c','#a9652f','#c58148','#9c5a2a'][(i*3+j*5+k*7)%4];if((i+j)%2)q.fillRect(i*64+k*16,j*64,15,63);else q.fillRect(i*64,j*64+k*16,63,15)}});t.repeat.set(4,4);return t};
export function quarto(){const s=sala(),g=new T.Group();box(g,0,2,-3.1,8,4.6,.2,new T.MeshStandardMaterial({map:pint('#6fb9c9'),roughness:.9}));box(g,-3.1,2,0,.2,4.6,7,M('#7cc4d2'));box(g,3.1,2,0,.2,4.6,7,M('#5fa8ba'));
 box(g,0,-.05,0,8,.1,8,new T.MeshStandardMaterial({map:taco(),roughness:.35}));box(g,0,.1,-2.98,8,.2,.08,'#fff4e0');
 box(g,0,.85,-2.9,1.9,1.5,.14,M('#8a4a2a',{roughness:.4}));for(const a of[-1,1]){cyl(g,a*.95,.85,-2.88,.07,.07,1.75,'#7a3d22');sph(g,a*.95,1.78,-2.88,.11,'#c98a3a')}
 box(g,0,.3,-1.5,1.8,.35,2.8,'#7a3d22');box(g,0,.56,-1.5,1.75,.26,2.75,'#fff8ee');const t=sph(g,0,.88,-2.6,.5,M('#ffffff'));t.scale.set(1.2,.42,.45);
 box(g,1.5,.4,-2.5,.75,.8,.75,M('#a8602e',{roughness:.4}));box(g,1.5,.42,-2.1,.6,.28,.05,'#c27a42');sph(g,1.5,.42,-2.05,.05,'#f7d154');
 // janela
 box(g,-1.75,2.35,-2.99,1.35,1.5,.06,new T.MeshBasicMaterial({color:'#aee2fa'}));for(const y of[1.6,2.35,3.1])box(g,-1.75,y,-2.94,1.45,.07,.08,'#fff4e0');for(const x of[-2.43,-1.75,-1.07])box(g,x,2.35,-2.94,.07,1.5,.08,'#fff4e0');for(const a of[-1,1])for(let k=0;k<4;k++)cyl(g,-1.75+a*(.62+k*.09),2.35,-2.85,.06,.07,1.75,M('#ffcf4a'),10);cyl(g,-1.75,3.25,-2.85,.03,.03,2.2,'#7a3d22',8).rotation.z=Math.PI/2;
 // prateleira, bola, pipa
 box(g,1.35,2.35,-2.8,1.5,.07,.4,'#8a4a2a');sph(g,.95,2.57,-2.75,.19,'#ffffff');for(let k=0;k<5;k++)box(g,1.35+k*.13,2.38+.2+(k%2)*.03,-2.8,.1,.42,.28,['#e8705a','#2f7fc1','#f3b63f','#3f9a6e','#8c6fc4'][k]);
 const p=box(g,1.45,3.4,-2.93,.75,.75,.02,M('#e2352f'));p.rotation.z=.785;const p2=box(g,1.45,3.4,-2.91,.36,.36,.02,M('#ffc420'));p2.rotation.z=.785;
 const tp=cyl(g,0,.01,.6,1.35,1.35,.03,M('#e8705a'),48);cyl(g,0,.02,.6,1.05,1.05,.03,M('#fff0d8'),48);cyl(g,0,.03,.6,.7,.7,.03,M('#2f7fc1'),48);
 s.add(g);return s}
export function escola(){const s=sala(),g=new T.Group();box(g,0,2.2,-5,9,5,.2,M('#f3e6c4'));box(g,0,.65,-4.88,9,1.3,.06,M('#4a9a82',{roughness:.4}));box(g,0,1.33,-4.85,9,.07,.1,'#fff');box(g,-3.3,2.2,-1,.2,5,9,M('#efe0b8'));box(g,3.3,2.2,-1,.2,5,9,M('#e6d4a6'));box(g,-3.19,.65,-1,.06,1.3,9,M('#4a9a82'));box(g,3.19,.65,-1,.06,1.3,9,M('#418a74'));
 box(g,0,-.05,-1,9,.1,10,new T.MeshStandardMaterial({map:tex(256,256,q=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){q.fillStyle=(i+j)%2?'#e9ddc6':'#c98a6a';q.fillRect(i*64,j*64,63,63)}},3,3),roughness:.3}));
 box(g,1.5,2.55,-4.86,1.3,1,.06,'#8a4a2a');box(g,1.5,2.55,-4.82,1.18,.88,.05,'#c99a5a');[['#e2352f',0],['#2f7fc1',1],['#f3b63f',2],['#3f9a6e',3]].forEach(([c,i])=>box(g,1.2+(i%2)*.55,2.76-(i>1)*.42,-4.78,.4,.32,.02,c));
 cyl(g,0,4.1,-2,.04,.04,.8,'#8d95a3');cyl(g,0,3.7,-2,.16,.2,.2,'#fff');for(let k=0;k<3;k++){const b=box(g,Math.cos(k*2.09)*.6,3.7,-2+Math.sin(k*2.09)*.6,1,.03,.2,'#fff');b.rotation.y=-k*2.09}
 box(g,2.6,1,-4.6,.9,2,.5,M('#8d95a3'));box(g,2.6,1,-4.33,.8,1.85,.04,M('#a9b3c2'));
 s.add(g);return s}
let rr,cs={};const K=(cam,W,H)=>{const k=new T.PerspectiveCamera(cam.fov,W/H,.1,200);k.position.set(...cam.p);k.lookAt(...cam.l);k.updateMatrixWorld();return k};
export function proj(cam,W=1080,H=1920){const k=K(cam,W,H),pj=(x,y,z)=>{const v=new T.Vector3(x,y,z).project(k);return[(v.x+1)/2*W,(1-v.y)/2*H]};return{pj,at:(x,z,h=1)=>{const a=pj(x,0,z),b=pj(x,1,z);return{x:a[0],y:a[1],s:(a[1]-b[1])*h/510}}}}
export function shoot(nome,cam,W,H){if(!rr){rr=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});rr.shadowMap.enabled=true;rr.shadowMap.type=T.PCFSoftShadowMap;rr.toneMapping=T.ACESFilmicToneMapping;rr.toneMappingExposure=1.05}rr.setSize(W,H);if(!cs[nome]){cs[nome]={bairro,feira,quarto,escola}[nome]();rr.shadowMap.autoUpdate=true}rr.render(cs[nome],K(cam,W,H));rr.shadowMap.autoUpdate=false;return rr.domElement}
