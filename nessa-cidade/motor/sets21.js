import * as THREE from 'three';
import { M, box, cyl, canvasTex, makeChar } from './world.js';
import { CAST } from './sets.js';

// ---------- texturas ----------
// olhos vermelhos brilhando (rosto do pai de madrugada), sem boca (a boca é separada)
export const redEyesTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#ff2a1a'; g.shadowColor = '#ff0000'; g.shadowBlur = 24;
  for (const x of [84, 172]) { g.beginPath(); g.ellipse(x, 104, 26, 30, 0, 0, 7); g.fill(); }
  g.shadowBlur = 0; g.fillStyle = '#ffd0c0'; for (const x of [84, 172]) { g.beginPath(); g.ellipse(x, 104, 6, 14, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#111'; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.moveTo(50, 60); g.lineTo(112, 82); g.moveTo(206, 60); g.lineTo(144, 82); g.stroke();
});
// boca aberta do queixo até a barriga, com dentes nas bordas
const mouthTex = canvasTex(256, 512, (g) => {
  g.fillStyle = '#1a0204'; g.beginPath(); g.ellipse(128, 256, 112, 248, 0, 0, 7); g.fill();
  const gr = g.createRadialGradient(128, 300, 10, 128, 300, 200); gr.addColorStop(0, '#5a0008'); gr.addColorStop(1, 'rgba(26,2,4,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(128, 256, 104, 238, 0, 0, 7); g.fill();
  g.fillStyle = '#b8323e'; g.beginPath(); g.ellipse(128, 420, 50, 60, 0, 0, 7); g.fill(); // língua
  g.fillStyle = '#f4eedc';
  for (let i = 0; i < 13; i++) { // dentes das bordas
    const y = 40 + i * 34; const half = Math.sqrt(Math.max(0, 1 - ((y - 256) / 248) ** 2)) * 112;
    g.beginPath(); g.moveTo(128 - half, y - 14); g.lineTo(128 - half + 40, y); g.lineTo(128 - half, y + 14); g.fill();
    g.beginPath(); g.moveTo(128 + half, y - 14); g.lineTo(128 + half - 40, y); g.lineTo(128 + half, y + 14); g.fill();
  }
  for (let i = 0; i < 5; i++) { const x = 64 + i * 32; g.beginPath(); g.moveTo(x - 14, 22); g.lineTo(x, 70); g.lineTo(x + 14, 22); g.fill(); }
  for (let i = 0; i < 4; i++) { const x = 80 + i * 32; g.beginPath(); g.moveTo(x - 14, 495); g.lineTo(x, 450); g.lineTo(x + 14, 495); g.fill(); }
  g.strokeStyle = '#111'; g.lineWidth = 8; g.beginPath(); g.ellipse(128, 256, 114, 250, 0, 0, 7); g.stroke();
});
// desenho de criança na porta da geladeira
const drawingTex = canvasTex(256, 200, (g) => {
  g.fillStyle = '#fffef5'; g.fillRect(0, 0, 256, 200);
  g.lineWidth = 5; g.lineCap = 'round';
  const kid = (x, h, c) => { g.strokeStyle = c; g.beginPath(); g.arc(x, 180 - h, 14, 0, 7); g.moveTo(x, 194 - h); g.lineTo(x, 160); g.moveTo(x - 16, 170 - h * 0.6); g.lineTo(x + 16, 170 - h * 0.6); g.moveTo(x, 160); g.lineTo(x - 12, 190); g.moveTo(x, 160); g.lineTo(x + 12, 190); g.stroke(); };
  kid(60, 110, '#8e44ad'); kid(130, 70, '#2e7dd7'); kid(200, 120, '#e67e22');
  g.fillStyle = '#e33'; g.font = '30px "Lilita One"'; g.textAlign = 'center'; g.fillText('MINHA FAMÍLIA', 128, 34);
});

// ---------- cadeado ----------
function makePadlock(s = 1) {
  const g = new THREE.Group();
  const gold = M(0xd4a017, { roughness: 0.3, metalness: 0.75 });
  box(0.34, 0.3, 0.13, gold, 0, 0, 0, g);
  const hole = box(0.05, 0.1, 0.02, M(0x222222), 0, -0.04, 0.07, g); hole.castShadow = false;
  const shackle = new THREE.Group(); g.add(shackle);
  const tor = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 20, Math.PI), M(0xbfc5cc, { roughness: 0.25, metalness: 0.9 }));
  tor.position.y = 0.2; shackle.add(tor);
  for (const x of [-0.11, 0.11]) cyl(0.03, 0.03, 0.12, M(0xbfc5cc, { roughness: 0.25, metalness: 0.9 }), x, 0.16, 0, shackle, 8);
  g.scale.setScalar(s);
  return { g, shackle };
}
// chave dourada
function makeKey(s = 1) {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xffc928, roughness: 0.25, metalness: 0.8, emissive: 0x664400, emissiveIntensity: 0.6 });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 8, 16), gold); bow.castShadow = true; g.add(bow);
  box(0.035, 0.26, 0.03, gold, 0, -0.19, 0, g);
  box(0.07, 0.035, 0.03, gold, 0.035, -0.28, 0, g); box(0.05, 0.035, 0.03, gold, 0.03, -0.22, 0, g);
  g.scale.setScalar(s);
  return { g, mat: gold };
}

// ---------- cozinha com a geladeira trancada ----------
// Geladeira na parede do fundo (z=-4.6), frente em z=-3.2, x de 0.75 a 2.45. Porta articulada em x=0.75.
// Quarto da mãe em X0=30 (cama com a cabeceira no -z).
function buildCozinhaCadeado() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0d18);
  const hemi = new THREE.HemisphereLight(0xfff4e0, 0x4a3a30, 1.6); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff0d0, 1.4); key.position.set(-6, 8, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera; sc.left = -10; sc.right = 10; sc.top = 10; sc.bottom = -10; scene.add(key);
  // piso xadrez
  const floorT = canvasTex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e8e2d4' : '#4a6b8a'; g.fillRect(i * 64, j * 64, 64, 64); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(5, 5);
  box(14, 0.2, 14, new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.7 }), 0, -0.1, 0, scene);
  const wallT = canvasTex(256, 256, (g) => { g.fillStyle = '#bfe0d2'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a9cdbd'; g.lineWidth = 3; for (let x = 0; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(256, x); g.stroke(); } });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(5, 3);
  const wm = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 });
  box(14, 6.2, 0.2, wm, 0, 3.1, -4.7, scene); box(0.2, 6.2, 14, wm, -5.6, 3.1, 0, scene); box(0.2, 6.2, 14, wm, 5.6, 3.1, 0, scene);
  { const c = box(14, 0.2, 14, new THREE.MeshBasicMaterial({ color: 0x181820 }), 0, 6.25, 0, scene); c.castShadow = false; }
  // janela na parede esquerda
  const winM = new THREE.MeshStandardMaterial({ color: 0x9fd3ef, emissive: 0x9fd3ef, emissiveIntensity: 0.5 });
  box(0.08, 1.8, 2.2, winM, -5.48, 3.3, -0.8, scene);
  box(0.15, 0.12, 2.4, M(0xffffff), -5.45, 2.36, -0.8, scene); box(0.15, 0.12, 2.4, M(0xffffff), -5.45, 4.24, -0.8, scene);
  box(0.15, 1.8, 0.1, M(0xffffff), -5.45, 3.3, -0.8, scene);
  // bancada + armários à esquerda
  box(4.4, 1.5, 1.2, M(0xf2efe6), -2.9, 0.75, -4.0, scene); box(4.5, 0.12, 1.3, M(0x5d4037), -2.9, 1.56, -3.98, scene);
  for (let x = -4.6; x < -0.8; x += 1.1) { box(0.95, 1.2, 0.04, M(0xe7dfcc), x + 0.5, 0.75, -3.38, scene); box(0.25, 0.05, 0.05, M(0x888888), x + 0.5, 1.15, -3.34, scene); }
  box(4.4, 1.3, 0.8, M(0xf2efe6), -2.9, 4.4, -4.2, scene);
  box(1.0, 0.1, 0.7, M(0xaab4bd, { metalness: 0.6, roughness: 0.3 }), -2.4, 1.63, -3.9, scene); // pia
  cyl(0.04, 0.04, 0.5, M(0xaab4bd, { metalness: 0.7 }), -2.4, 1.85, -4.3, scene, 8);
  // mesa e cadeiras
  box(2.0, 0.12, 1.4, M(0x8d5a34), -2.8, 1.5, 0.8, scene); for (const [x, z] of [[-3.7, 0.2], [-1.9, 0.2], [-3.7, 1.4], [-1.9, 1.4]]) box(0.1, 1.45, 0.1, M(0x8d5a34), x, 0.72, z, scene);
  const bowl = cyl(0.3, 0.2, 0.2, M(0xe74c3c), -2.8, 1.66, 0.8, scene, 16);
  // geladeira
  const fr = new THREE.Group(); scene.add(fr);
  const white = M(0xf6f6f2, { roughness: 0.35 });
  box(1.7, 3.7, 0.1, white, 1.6, 1.85, -4.45, fr); box(0.1, 3.7, 1.3, white, 0.8, 1.85, -3.85, fr); box(0.1, 3.7, 1.3, white, 2.4, 1.85, -3.85, fr);
  box(1.7, 0.1, 1.3, white, 1.6, 3.65, -3.85, fr); box(1.7, 0.25, 1.3, white, 1.6, 0.12, -3.85, fr);
  const linerM = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0xdff0ff, emissiveIntensity: 0.05, roughness: 0.6 });
  box(1.48, 3.3, 0.02, linerM, 1.6, 1.9, -4.38, fr); box(0.02, 3.3, 1.1, linerM, 0.86, 1.9, -3.85, fr); box(0.02, 3.3, 1.1, linerM, 2.34, 1.9, -3.85, fr);
  box(1.48, 0.02, 1.1, linerM, 1.6, 3.58, -3.85, fr);
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.55, roughness: 0.1 });
  for (const y of [0.95, 1.75, 2.6]) box(1.48, 0.04, 1.05, glass, 1.6, y, -3.85, fr);
  // comida
  const pudim = new THREE.Group(); pudim.position.set(1.6, 1.77, -3.65); fr.add(pudim);
  cyl(0.38, 0.38, 0.03, M(0xffffff), 0, 0.015, 0, pudim, 24);
  cyl(0.22, 0.3, 0.3, M(0xf2c26b, { roughness: 0.4 }), 0, 0.18, 0, pudim, 24);
  cyl(0.22, 0.22, 0.04, M(0x8a3e0c, { roughness: 0.2 }), 0, 0.34, 0, pudim, 24);
  box(0.28, 0.55, 0.28, M(0xffffff), 1.05 + 0.12, 2.9, -3.8, fr); box(0.29, 0.12, 0.29, M(0x2e86c1), 1.17, 3.0, -3.8, fr);
  cyl(0.09, 0.09, 0.6, M(0x27ae60, { roughness: 0.3 }), 2.1, 2.92, -3.75, fr, 12);
  for (let i = 0; i < 4; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), M(0xfff3e0)); e.scale.y = 1.3; e.position.set(1.2 + i * 0.2, 1.08, -3.6); fr.add(e); }
  box(0.5, 0.3, 0.4, M(0xe74c3c), 2.0, 1.12, -3.8, fr);
  // porta
  const door = new THREE.Group(); door.position.set(0.75, 0, -3.2); fr.add(door);
  box(1.7, 3.6, 0.14, white, 0.85, 1.85, 0.07, door);
  box(0.08, 1.2, 0.1, M(0xaab4bd, { metalness: 0.7, roughness: 0.3 }), 1.5, 2.2, 0.2, door);
  const draw = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.6), new THREE.MeshStandardMaterial({ map: drawingTex, roughness: 0.9 }));
  draw.position.set(0.7, 2.7, 0.145); draw.rotation.z = 0.05; door.add(draw);
  for (const [x, y, c] of [[0.4, 3.0, 0xe74c3c], [1.0, 3.0, 0x2ecc71], [0.5, 1.6, 0xf1c40f]]) { const m = cyl(0.06, 0.06, 0.04, M(c), x, y, 0.16, door, 12); m.rotation.x = Math.PI / 2; }
  // porta por dentro (prateleiras)
  for (const y of [1.2, 2.0, 2.8]) box(1.4, 0.3, 0.2, linerM, 0.85, y, -0.1, door);
  // trinco + cadeado
  box(0.12, 0.18, 0.1, M(0x999999, { metalness: 0.7 }), 2.47, 2.2, -3.25, fr);
  box(0.12, 0.18, 0.1, M(0x999999, { metalness: 0.7 }), 1.62, 2.2, 0.17, door);
  const lock = makePadlock(1.3); lock.g.position.set(2.48, 1.95, -3.05); scene.add(lock.g);
  const floorLock = makePadlock(1.3); floorLock.g.position.set(1.1, 0.12, -1.4); floorLock.g.rotation.set(-Math.PI / 2 + 0.2, 0, 0.5); scene.add(floorLock.g);
  floorLock.shackle.position.y = 0.12; floorLock.shackle.rotation.y = 0.9;
  // luz da geladeira
  const fridgeL = new THREE.PointLight(0xdcefff, 0, 14, 1.1); fridgeL.position.set(1.6, 2.2, -2.7); scene.add(fridgeL);
  const moon = new THREE.DirectionalLight(0x7d8cff, 0); moon.position.set(-9, 6, -1); scene.add(moon);
  const red = new THREE.PointLight(0xff2010, 0, 3, 1.5); scene.add(red);

  // ---------- quarto da mãe (X0=30) ----------
  const X0 = 30;
  box(10, 0.2, 10, M(0x7a5236), X0, -0.1, 0, scene);
  const qT = canvasTex(256, 256, (g) => { g.fillStyle = '#c8b6e2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#b8a3d6'; for (let y = 0; y < 256; y += 40) for (let x = (y / 40 % 2) * 20; x < 256; x += 40) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
  qT.wrapS = qT.wrapT = THREE.RepeatWrapping; qT.repeat.set(3, 2);
  const qm = new THREE.MeshStandardMaterial({ map: qT, roughness: 0.95 });
  box(10, 6, 0.2, qm, X0, 3, -3.6, scene); box(0.2, 6, 10, qm, X0 - 4, 3, 0, scene); box(0.2, 6, 10, qm, X0 + 4.5, 3, 0, scene);
  box(2.6, 0.5, 3.8, M(0x6b4423), X0, 0.5, -0.3, scene); box(2.4, 0.35, 3.6, M(0xffffff), X0, 0.92, -0.3, scene);
  box(2.6, 2.2, 0.25, M(0x6b4423), X0, 1.1, -2.25, scene);
  box(1.6, 0.3, 0.8, M(0xf5f0ff), X0, 1.25, -1.75, scene);
  const blanket = box(2.5, 0.35, 1.8, M(0x8e44ad), X0, 1.25, 0.55, scene);
  box(0.8, 0.9, 0.8, M(0x6b4423), X0 + 2.0, 0.45, -1.9, scene);
  const abaj = cyl(0.25, 0.35, 0.4, new THREE.MeshStandardMaterial({ color: 0xffe9b0, emissive: 0xffc870, emissiveIntensity: 0.3 }), X0 + 2.0, 1.4, -1.9, scene, 12);
  const qWin = box(2.0, 1.6, 0.08, new THREE.MeshStandardMaterial({ color: 0x223366, emissive: 0x3a4f99, emissiveIntensity: 0.8 }), X0 - 1.2, 3.6, -3.48, scene);
  const qMoon = new THREE.PointLight(0x8fa0ff, 8, 12, 1.2); qMoon.position.set(X0 - 1.0, 3.4, -2.6); scene.add(qMoon);
  const qLamp = new THREE.PointLight(0xffc070, 3, 6, 1.5); qLamp.position.set(X0 + 1.8, 2.0, -1.4); scene.add(qLamp);

  // ---------- elenco ----------
  const narrator = CAST.narrator(); const mom = CAST.mom();
  const dad = makeChar({ shirt: 0x2e86c1, pants: 0x1b4f72, hair: 0x2a1a10, hairStyle: 'short', face: 'smile' });
  scene.add(narrator.root, mom.root, dad.root);
  // listras do pijama do pai
  for (let i = 0; i < 4; i++) box(1.02, 0.07, 0.52, M(0xeaf2f8), 0, 1.15 + i * 0.25, 0, dad.body);
  // colher na mão do pai
  const spoon = new THREE.Group(); spoon.position.set(0, -1.1, 0.2); dad.armR.add(spoon);
  box(0.05, 0.5, 0.03, M(0xcfd6dc, { metalness: 0.8, roughness: 0.2 }), 0, -0.1, 0, spoon);
  const sb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), M(0xcfd6dc, { metalness: 0.8, roughness: 0.2 })); sb.scale.set(1, 1.4, 0.4); sb.position.y = -0.4; spoon.add(sb);
  // boca do pai-monstro: do queixo até a barriga (pendurada pelo topo)
  const mouth = new THREE.Group(); mouth.position.set(0, 2.32, 0.5); dad.body.add(mouth);
  const mm = new THREE.MeshStandardMaterial({ map: mouthTex, transparent: true, emissive: 0xff3030, emissiveMap: mouthTex, emissiveIntensity: 0.25, roughness: 0.8, side: THREE.DoubleSide });
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.35), mm); mp.position.y = -0.675; mouth.add(mp);
  // chave no pescoço da mãe
  const mkey = makeKey(1.6); mkey.g.position.set(0, 1.72, 0.32); mom.body.add(mkey.g);
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 6, 24), M(0x333333)); cord.rotation.x = Math.PI / 2 - 0.5; cord.position.set(0, 1.95, 0.05); mom.body.add(cord);

  const S = { scene, hemi, key, fridgeL, moon, red, door, lock, floorLock, pudim, linerM, winM, narrator, mom, dad, spoon, mouth, mkey, cord, blanket, X0, qMoon, qLamp };
  S.reset = (t) => {
    scene.background.set(0x0b0d18);
    hemi.intensity = 1.6; hemi.color.set(0xfff4e0); key.intensity = 1.4; moon.intensity = 0; fridgeL.intensity = 0; red.intensity = 0;
    linerM.emissiveIntensity = 0.05; winM.emissive.set(0x9fd3ef); winM.emissiveIntensity = 0.5;
    door.rotation.y = 0; lock.g.visible = true; lock.shackle.position.y = 0; lock.g.rotation.set(0, 0, Math.sin(t * 3) * 0.12); floorLock.g.visible = false;
    narrator.root.visible = false; narrator.root.position.set(1.6, 0, 0); narrator.root.rotation.set(0, Math.PI, 0); narrator.pose('idle', t); narrator.setFace('neutral');
    mom.root.visible = false; mom.root.rotation.set(0, 0, 0); mom.pose('idle', t); mom.setFace('tired');
    mkey.g.position.set(0, 1.72, 0.32); mkey.g.rotation.set(0, 0, 0); mkey.g.visible = true; cord.visible = true;
    dad.root.visible = false; dad.root.scale.setScalar(1); dad.root.position.set(-1, 0, 0); dad.root.rotation.set(0, 0, 0); dad.pose('idle', t); dad.setFace('smile');
    spoon.visible = false; mouth.visible = false; mouth.scale.set(1, 1, 1);
  };
  // madrugada: cozinha escura, só a lua pela janela
  S.dark = (t) => {
    scene.background.set(0x03040a);
    hemi.intensity = 0.28; hemi.color.set(0x4a5aa0); key.intensity = 0; moon.intensity = 0.5;
    winM.emissive.set(0x2a3a80); winM.emissiveIntensity = 0.6;
  };
  // geladeira aberta (k 0..1)
  S.open = (k, t = 0) => {
    door.rotation.y = -1.9 * k; lock.g.visible = false;
    const f = k > 0.05 ? 1 : 0;
    fridgeL.intensity = f * (26 + Math.sin(t * 40) * (k < 0.3 ? 6 : 0)); linerM.emissiveIntensity = f * 0.9;
  };
  // mãe dormindo na cama (de barriga pra cima, cabeça no -z)
  S.momInBed = (t) => {
    mom.root.visible = true; mom.pose('idle', t); mom.root.rotation.set(-Math.PI / 2, 0, 0); mom.root.position.set(X0, 1.15, 1.3);
    mom.setFace('asleep'); mom.head.rotation.y = 0; mom.body.position.y = 0; mom.torso.scale.z = 1 + Math.sin(t * 2.2) * 0.04;
  };
  // pai virado monstro (k 0..1 = abertura da boca)
  S.monster = (k, t = 0) => {
    dad.root.visible = true; dad.root.scale.setScalar(1.3); dad.setFace('red'); mouth.visible = true; mouth.scale.y = 0.25 + 0.75 * k;
    spoon.visible = false;
  };
  const _set = dad.setFace;
  dad.setFace = (k) => { if (k === 'red') { dad.facePlane.material.map = redEyesTex; dad.facePlane.material.needsUpdate = true; } else _set(k); };
  S.eyeGlow = (k = 1) => { dad.facePlane.updateWorldMatrix(true, false); red.position.copy(dad.facePlane.getWorldPosition(new THREE.Vector3())); red.position.z += 0.5; red.intensity = 4 * k; };
  return S;
}

export const BUILDERS = { cozinhaCadeado: buildCozinhaCadeado };
