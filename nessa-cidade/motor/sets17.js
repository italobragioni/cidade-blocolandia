import * as THREE from 'three';
import { M, box, cyl, canvasTex, makeChar, makeHouse, lightNight, addMoon, textPlane } from './world.js';
import { CAST } from './sets.js';

// "Nessa cidade" — chaminé tampada com tijolo. Sala com lareira (boca tampada de tijolo), porta com meia na maçaneta,
// tapete "LIMPE OS PÉS", arvorezinha de Natal. Telhado à noite com chaminés cimentadas.
// O Fuligem: magro, preto de carvão, gorro vermelho rasgado, olhos e dentes em brasa; desce de cabeça pra baixo.

function brickTex(rep = [3, 6], base = '#a4472f') {
  const t = canvasTex(256, 256, (g) => {
    g.fillStyle = '#7d7468'; g.fillRect(0, 0, 256, 256);
    const cols = ['#a4472f', '#b5533a', '#933d28', '#a94b30'];
    for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) {
      g.fillStyle = cols[(r * 3 + c + 8) % 4]; const x = c * 64 + (r % 2) * 32;
      g.fillRect(x + 3, r * 32 + 3, 58, 26);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
}

// rosto do Fuligem: olhos em brasa inclinados, sorriso de orelha a orelha com dentes em brasa
function fuligemFaceTex() {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 256, 256);
    const ember = (x, y, rx, ry, rot) => {
      const gr = g.createRadialGradient(x, y, 2, x, y, rx); gr.addColorStop(0, '#fff6a0'); gr.addColorStop(0.45, '#ffb020'); gr.addColorStop(1, '#ff3a00');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill();
    };
    ember(82, 96, 34, 15, 0.35); ember(174, 96, 34, 15, -0.35);
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(86, 98, 5, 12, 0.35, 0, 7); g.ellipse(170, 98, 5, 12, -0.35, 0, 7); g.fill();
    // boca
    g.fillStyle = '#1a0000'; g.beginPath(); g.moveTo(14, 150); g.quadraticCurveTo(128, 250, 242, 150); g.quadraticCurveTo(128, 196, 14, 150); g.fill();
    for (let i = 0; i < 14; i++) {
      const x = 26 + i * 15, y0 = 156 + Math.sin(i / 13 * Math.PI) * 26;
      const gr = g.createLinearGradient(x, y0, x, y0 + 18); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(1, '#ff5a00');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 7, y0 + 18); g.lineTo(x + 14, y0); g.fill();
    }
    for (let i = 0; i < 11; i++) {
      const x = 46 + i * 15, y1 = 196 + Math.sin(i / 10 * Math.PI) * 22;
      g.fillStyle = '#ff7a10'; g.beginPath(); g.moveTo(x, y1); g.lineTo(x + 7, y1 - 15); g.lineTo(x + 14, y1); g.fill();
    }
  });
}

export function makeFuligem() {
  const soot = 0x141216, rag = 0x1f1a1c;
  const c = makeChar({ shirt: rag, pants: rag, skin: soot, hair: 0x000000, hairStyle: 'none', face: 'neutral', scale: 1.0 });
  const fm = c.facePlane.material; const ft = fuligemFaceTex(); fm.map = ft; fm.emissive = new THREE.Color(0xffffff); fm.emissiveMap = ft; fm.emissiveIntensity = 1.1; fm.needsUpdate = true;
  c.setFace = () => {};
  ft.center.set(0.5, 0.5);
  c.flip = (on) => { ft.rotation = on ? Math.PI : 0; };
  c.torso.scale.set(0.72, 1.3, 0.7); c.torso.position.y = 1.62;
  for (const l of [c.legL, c.legR]) l.scale.set(0.6, 1.5, 0.6);
  c.head.position.y = 2.2; c.head.scale.set(1.05, 1.0, 1.0);
  // braços compridos e finos com garras
  for (const a of [c.armL, c.armR]) {
    a.children.forEach((ch) => ch.visible = false);
    a.position.y = 2.05;
    box(0.26, 1.5, 0.26, M(rag), 0, -0.75, 0, a);
    box(0.22, 1.3, 0.22, M(soot), 0, -2.1, 0, a);
    const hand = new THREE.Group(); hand.position.y = -2.8; a.add(hand); a.userData.hand = hand;
    box(0.42, 0.36, 0.18, M(soot), 0, -0.1, 0, hand);
    for (let i = 0; i < 4; i++) { const f = box(0.07, 0.7, 0.07, M(soot), -0.15 + i * 0.1, -0.6, 0, hand); f.rotation.z = (i - 1.5) * 0.08; const n = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 5), M(0xff5a10, { emissive: 0xff3a00, emissiveIntensity: 0.6 })); n.position.y = -0.44; n.rotation.x = Math.PI; f.add(n); }
  }
  // fuligem pingando / farrapos
  for (let i = 0; i < 6; i++) box(0.12, 0.3 + (i % 3) * 0.15, 0.05, M(rag), -0.32 + i * 0.13, 0.95, 0.27, c.body);
  // gorro vermelho rasgado, caído pro lado
  const gorro = new THREE.Group(); gorro.position.set(0, 0.8, 0); c.head.add(gorro);
  cyl(0.56, 0.56, 0.2, M(0xd8cfc0), 0, 0, 0, gorro, 20);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.3, 12), M(0xc01818, { roughness: 0.9, emissive: 0x400000 })); cone.position.set(0.12, 0.6, -0.05); cone.rotation.z = -0.45; cone.castShadow = true; gorro.add(cone);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), M(0x9a9080)); pom.position.set(0.5, 1.18, -0.08); gorro.add(pom);
  c.gorro = gorro;
  const glow = new THREE.PointLight(0xff6a20, 3, 4, 1.6); glow.position.set(0, 0.42, 0.9); c.head.add(glow); c.glow = glow;
  c.root.userData.lift = 0.5;
  c.arms = (k, t = 0) => { // k=0 braços pendurados, k=1 braços abertos pra frente (garras)
    const w = Math.sin(t * 4) * 0.06;
    c.armL.rotation.set(-1.25 * k + w, 0, 0.12 + 0.35 * k); c.armR.rotation.set(-1.25 * k - w, 0, -0.12 - 0.35 * k);
  };
  return c;
}

// mão comprida de carvão (sozinha, pra descer pela chaminé)
function makeMao() {
  const g = new THREE.Group(); const soot = M(0x141216);
  box(0.24, 2.2, 0.24, soot, 0, 1.1, 0, g);
  box(0.46, 0.4, 0.2, soot, 0, -0.1, 0, g);
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group(); f.position.set(-0.17 + i * 0.113, -0.3, 0); g.add(f);
    box(0.08, 0.75, 0.08, soot, 0, -0.37, 0, f);
    const n = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.24, 5), M(0xff5a10, { emissive: 0xff3a00, emissiveIntensity: 0.8 })); n.position.y = -0.85; n.rotation.x = Math.PI; f.add(n);
    fingers.push(f);
  }
  g.fingers = fingers;
  return g;
}

function makeNoel() {
  const n = makeChar({ shirt: 0xc62828, pants: 0xc62828, hair: 0xffffff, hairStyle: 'bald', face: 'smile' });
  const W = M(0xffffff);
  box(0.95, 0.5, 0.22, W, 0, 0.0, 0.42, n.head); // barba
  box(0.5, 0.12, 0.1, W, 0, 0.3, 0.5, n.head); // bigode
  box(1.05, 0.16, 0.56, M(0x111111), 0, 1.1, 0, n.body); box(0.22, 0.2, 0.06, M(0xffd21a), 0, 1.1, 0.29, n.body);
  box(0.16, 0.9, 0.04, W, 0, 1.55, 0.26, n.body);
  const g = new THREE.Group(); g.position.set(0, 0.85, 0); n.head.add(g);
  cyl(0.52, 0.52, 0.2, W, 0, 0, 0, g, 20);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.0, 12), M(0xc62828)); cone.position.set(0.1, 0.5, 0); cone.rotation.z = -0.35; g.add(cone);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), W); pom.position.set(0.3, 0.95, 0); g.add(pom);
  // presente na mão
  const gift = new THREE.Group(); box(0.6, 0.5, 0.5, M(0x2e7d32), 0, 0, 0, gift); box(0.62, 0.52, 0.1, M(0xffd21a), 0, 0, 0, gift); box(0.1, 0.52, 0.52, M(0xffd21a), 0, 0, 0, gift);
  gift.position.set(0, -1.1, 0.4); n.armR.add(gift); n.gift = gift;
  return n;
}

function makeSock(color = 0xc62828) {
  const g = new THREE.Group();
  box(0.26, 0.5, 0.1, M(color), 0, -0.25, 0, g); box(0.4, 0.2, 0.1, M(color), 0.08, -0.55, 0, g); box(0.3, 0.12, 0.12, M(0xffffff), 0, 0.02, 0, g);
  return g;
}

function buildSalaLareira() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0c0f22);
  const hemi = new THREE.HemisphereLight(0xffe0c0, 0x2a2030, 1.3); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe6c8, 1.4); key.position.set(4, 7, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera; sc.left = -10; sc.right = 10; sc.top = 10; sc.bottom = -10; scene.add(key, key.target);
  // chão e paredes
  box(14, 0.2, 12, M(0x8a5a3a), 0, -0.1, 0, scene);
  for (let x = -6.5; x < 7; x += 1.0) box(0.03, 0.01, 12, M(0x6a4228), x, 0.005, 0, scene);
  const wallT = canvasTex(256, 256, (g) => { g.fillStyle = '#e8d3a8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#d9c090'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 256); });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(5, 2);
  const wm = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 });
  box(14, 6, 0.2, wm, 0, 3, -5, scene); box(0.2, 6, 12, wm, -6.5, 3, 0, scene); box(0.2, 6, 12, wm, 6.0, 3, 0, scene);
  { const c = box(14, 0.2, 12, new THREE.MeshBasicMaterial({ color: 0x1a1612 }), 0, 6.1, 0, scene); c.castShadow = false; }
  // LAREIRA: corpo de tijolo saindo da parede, boca 1.6 x 1.3
  const bm = new THREE.MeshStandardMaterial({ map: brickTex([1, 6]), roughness: 0.9 });
  const bmw = new THREE.MeshStandardMaterial({ map: brickTex([2, 3]), roughness: 0.9 });
  const FZ = -4.2; // frente da lareira
  box(0.6, 1.3, 0.8, bm, -1.1, 0.65, -4.6, scene); box(0.6, 1.3, 0.8, bm, 1.1, 0.65, -4.6, scene);
  box(2.8, 4.7, 0.8, bmw, 0, 1.3 + 4.7 / 2, -4.6, scene);
  box(3.2, 0.18, 1.0, M(0x5a3a22), 0, 1.4, -4.5, scene); // prateleira (mantel)
  box(3.0, 0.1, 0.9, M(0x6a6058), 0, 0.05, -3.75, scene); // soleira
  // dentro da boca: fundo preto, cinza e brasas
  box(1.6, 1.3, 0.05, new THREE.MeshBasicMaterial({ color: 0x030202 }), 0, 0.65, -4.87, scene);
  box(0.05, 1.3, 0.8, M(0x0a0808), -0.8, 0.65, -4.6, scene); box(0.05, 1.3, 0.8, M(0x0a0808), 0.8, 0.65, -4.6, scene);
  box(1.6, 0.05, 0.8, M(0x2a2624), 0, 0.03, -4.6, scene);
  const embers = [];
  for (let i = 0; i < 9; i++) { const e = box(0.14, 0.07, 0.1, new THREE.MeshStandardMaterial({ color: 0x331100, emissive: 0xff4a00, emissiveIntensity: 0.6 }), -0.5 + i * 0.12, 0.09, -4.55 + (i % 3) * 0.1, scene); e.rotation.y = i; embers.push(e); }
  for (let i = 0; i < 3; i++) { const l = cyl(0.08, 0.08, 0.9, M(0x2a1a10), 0, 0.15, -4.6 + i * 0.08 - 0.08, scene); l.rotation.z = Math.PI / 2; l.rotation.y = (i - 1) * 0.4; }
  // tampa de tijolo da boca (4 x 5)
  const tampa = new THREE.Group(); scene.add(tampa);
  const backing = box(1.6, 1.3, 0.04, M(0x8a8278), 0, 0.65, FZ - 0.08, tampa);
  const bricks = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
    const b = box(0.38, 0.24, 0.16, M([0xa4472f, 0xb5533a, 0x933d28][(r + c) % 3]), -0.6 + c * 0.4 + (r % 2 ? 0.05 : -0.05), 0.14 + r * 0.26, FZ, tampa);
    bricks.push(b);
  }
  bricks.sort((a, b) => b.position.y - a.position.y); // de cima pra baixo
  // olhos espiando por uma fresta (gancho)
  const eyeT = canvasTex(256, 128, (g) => { for (const x of [70, 186]) { const gr = g.createRadialGradient(x, 64, 2, x, 64, 40); gr.addColorStop(0, '#fff6a0'); gr.addColorStop(0.4, '#ffaa20'); gr.addColorStop(1, 'rgba(255,40,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, 64, 42, 20, 0, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, 64, 5, 14, 0, 0, 7); g.fill(); } });
  const peek = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: eyeT, transparent: true }));
  peek.position.set(-0.2, 0.92, FZ - 0.2); scene.add(peek);
  const fireL = new THREE.PointLight(0xff6a20, 0, 6, 1.5); fireL.position.set(0, 0.8, -3.6); scene.add(fireL);
  // pilha de tijolos no chão
  const pile = new THREE.Group(); pile.position.set(1.9, 0, -3.3); scene.add(pile);
  for (let i = 0; i < 14; i++) { const b = box(0.38, 0.24, 0.18, M([0xa4472f, 0xb5533a, 0x933d28][i % 3]), ((i * 0.37) % 0.9) - 0.45, 0.12 + Math.floor(i / 5) * 0.24, ((i * 0.53) % 0.6) - 0.3, pile); b.rotation.y = i * 0.7; }
  // fuligem caindo (partículas)
  const sootG = new THREE.BufferGeometry(); const sp = []; for (let i = 0; i < 260; i++) sp.push((Math.random() - 0.5) * 1.4, Math.random() * 1.3, -4.6 + (Math.random() - 0.5) * 0.6);
  sootG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const sootP = new THREE.Points(sootG, new THREE.PointsMaterial({ color: 0x222222, size: 0.05 })); sootP.visible = false; scene.add(sootP);
  const sootBase = sp.slice();
  // meias na lareira
  [[-1.15, 0xc62828], [1.15, 0x2e7d32]].forEach(([x, c]) => { const s = makeSock(c); s.position.set(x, 1.3, -3.95); scene.add(s); });
  // arvorezinha de Natal
  const tree = new THREE.Group(); tree.position.set(-3.0, 0, -3.6); scene.add(tree);
  cyl(0.12, 0.12, 0.5, M(0x6b4423), 0, 0.25, 0, tree);
  for (let i = 0; i < 3; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(1.0 - i * 0.25, 1.1, 10), M(0x2e7d32)); cn.position.y = 0.9 + i * 0.6; cn.castShadow = true; tree.add(cn); }
  const star = box(0.25, 0.25, 0.08, new THREE.MeshStandardMaterial({ color: 0xffd21a, emissive: 0xffc000, emissiveIntensity: 1 }), 0, 2.75, 0, tree); star.rotation.z = Math.PI / 4;
  const bulbs = [];
  for (let i = 0; i < 16; i++) { const a = i * 1.9, y = 0.7 + (i / 16) * 1.7, r = 0.95 - (i / 16) * 0.7; const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: [0xff3030, 0xffd21a, 0x30a0ff][i % 3], emissive: [0xff3030, 0xffd21a, 0x30a0ff][i % 3], emissiveIntensity: 1.2 })); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); tree.add(b); bulbs.push(b); }
  // presentes
  [[-2.4, -2.7, 0x1f5fd6], [-3.5, -2.6, 0xe8b10c]].forEach(([x, z, c], k) => { const s = 0.45 + k * 0.1; box(s, s, s, M(c), x, s / 2, z, scene); box(s + 0.02, 0.08, s * 0.25, M(0xffffff), x, s, z, scene); });
  // janela (noite) no fundo à direita
  const winT = canvasTex(128, 128, (g) => { g.fillStyle = '#141a45'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5); });
  box(1.8, 1.6, 0.05, new THREE.MeshStandardMaterial({ map: winT, emissive: 0x334488, emissiveIntensity: 0.6 }), 3.6, 3.0, -4.88, scene);
  const fr = M(0xffffff); box(2.0, 0.14, 0.25, fr, 3.6, 2.2, -4.85, scene); box(2.0, 0.14, 0.25, fr, 3.6, 3.8, -4.85, scene); box(0.14, 1.7, 0.25, fr, 2.6, 3.0, -4.85, scene); box(0.14, 1.7, 0.25, fr, 4.6, 3.0, -4.85, scene);
  // porta da frente (parede esquerda) com meia na maçaneta e tapete
  const DZ = 1.6;
  const door = new THREE.Group(); door.position.set(-6.38, 0, DZ); scene.add(door);
  const leaf = new THREE.Group(); leaf.position.set(0, 0, -0.75); door.add(leaf); // dobradiça
  box(0.1, 2.6, 1.5, M(0x8b3a1a), 0.0, 1.3, 0.75, leaf);
  box(0.12, 0.12, 0.12, M(0xd4af37, { metalness: 0.6, roughness: 0.3 }), 0.1, 1.25, 1.3, leaf);
  const sockD = makeSock(0xc62828); sockD.position.set(0.14, 1.2, 1.3); sockD.rotation.y = Math.PI / 2; leaf.add(sockD);
  box(0.2, 2.8, 0.15, M(0xffffff), 0.05, 1.4, -0.07, door); box(0.2, 2.8, 0.15, M(0xffffff), 0.05, 1.4, 1.57, door); box(0.2, 0.15, 1.8, M(0xffffff), 0.05, 2.75, 0.75, door);
  const outside = box(0.05, 2.6, 1.5, new THREE.MeshBasicMaterial({ color: 0x0a1030 }), -0.1, 1.3, 0.75, door);
  const mat = new THREE.Group(); mat.position.set(-5.5, 0.015, DZ); scene.add(mat);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.6), M(0x6a4a2a)); m.rotation.x = -Math.PI / 2; mat.add(m);
    const tx = textPlane('LIMPE OS PÉS', 1.4, 0.7, { bg: null, fg: '#f2e6c8', size: 0.42 }); tx.rotation.x = -Math.PI / 2; tx.rotation.z = Math.PI / 2; tx.position.y = 0.006; mat.add(tx); }
  // sofá virado pra lareira
  const sofa = new THREE.Group(); sofa.position.set(1.0, 0, 1.4); sofa.rotation.y = Math.PI; scene.add(sofa);
  const smm = M(0x7a3a5a); box(3.2, 0.7, 1.3, smm, 0, 0.55, 0, sofa); box(3.2, 1.2, 0.35, smm, 0, 1.2, 0.55, sofa); box(0.35, 1.0, 1.3, smm, -1.6, 0.9, 0, sofa); box(0.35, 1.0, 1.3, smm, 1.6, 0.9, 0, sofa);
  box(0.9, 0.55, 0.22, M(0xf2c94c), 0.9, 1.1, 0.3, sofa);
  // abajur
  const lampL = new THREE.PointLight(0xffd8a0, 8, 9, 1.5); lampL.position.set(4.2, 2.6, -2.5); scene.add(lampL);
  cyl(0.05, 0.05, 2.0, M(0x333333), 4.2, 1.0, -2.5, scene); cyl(0.25, 0.45, 0.5, new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffd080, emissiveIntensity: 0.8 }), 4.2, 2.2, -2.5, scene);
  // elenco
  const narrator = CAST.narrator(); const mom = CAST.mom(); const noel = makeNoel(); const ful = makeFuligem(); const mao = makeMao();
  scene.add(narrator.root, mom.root, noel.root, ful.root, mao);
  const S = { scene, hemi, key, fireL, lampL, tampa, bricks, peek, pile, sootP, sootBase, embers, bulbs, tree, door, leaf, mat, sofa, narrator, mom, noel, ful, mao, FZ };
  S.hidePeople = () => { for (const c of [narrator, mom, noel, ful]) c.root.visible = false; mao.visible = false; };
  // modo: 0 = sala acesa (noite comum), 1 = madrugada escura
  S.dark = (k) => {
    hemi.intensity = 1.3 - 1.05 * k; hemi.color.set(k > 0.5 ? 0x5a6aaa : 0xffe0c0);
    key.intensity = 1.4 * (1 - k) + 0.15 * k; lampL.intensity = 8 * (1 - k);
    bulbs.forEach((b) => b.material.emissiveIntensity = k > 0.5 ? 0.5 : 1.2);
  };
  S.bricksLeft = (n) => { bricks.forEach((b, i) => b.visible = i >= bricks.length - n); backing.visible = n >= bricks.length - 1; };
  S.soot = (on, t) => {
    sootP.visible = on; if (!on) return;
    const a = sootG.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) { a[i + 1] = ((sootBase[i + 1] - t * (0.6 + (i % 7) * 0.08)) % 1.3 + 1.3) % 1.3; }
    sootG.attributes.position.needsUpdate = true;
  };
  return S;
}

// telhados à noite: todas as chaminés tampadas e cimentadas
function buildTelhado() {
  const scene = new THREE.Scene();
  lightNight(scene); addMoon(scene, [-25, 30, -60], 4);
  scene.fog = new THREE.Fog(0x0b1030, 25, 110);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M(0x2f4a2a)); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; scene.add(gnd);
  const bm = new THREE.MeshStandardMaterial({ map: brickTex([1, 2]), roughness: 0.9 });
  const capM = M(0x9a9690, { roughness: 1 });
  const chim = [];
  const pals = [[0xf4f1ea, 0xb8432f], [0xd8e6f2, 0x3b5b8a], [0xf2d6b3, 0x8a3b2b], [0xf2c6c6, 0x5a4a3a], [0xe0f0d0, 0xa84a2a]];
  const houses = [[0, 0], [11, 0], [-11, 0], [22, 0], [-22, 0], [5.5, -14], [-5.5, -14], [16.5, -14], [-16.5, -14]];
  houses.forEach(([x, z], i) => {
    const [w, r] = pals[i % 5]; const h = makeHouse({ wall: w, roof: r, night: true }); h.position.set(x, 0, z); scene.add(h);
    // esconde a chaminé original e põe uma de tijolo com tampa de cimento
    const c = box(1.0, 2.2, 1.0, bm, x + 2, 6.5, z - 1.2, scene);
    const cap = box(1.15, 0.22, 1.15, capM, x + 2, 7.7, z - 1.2, scene);
    chim.push({ c, cap });
  });
  // a chaminé de casa: camada de cimento molhado que cresce
  const wet = box(1.12, 0.06, 1.12, M(0xc8c4bc, { roughness: 0.4 }), 2, 7.84, -1.2, scene);
  const bucket = new THREE.Group(); bucket.position.set(1.0, 6.45, -0.6); scene.add(bucket);
  cyl(0.28, 0.22, 0.45, M(0x333333), 0, 0.22, 0, bucket); cyl(0.26, 0.26, 0.04, M(0xb8b4ac), 0, 0.43, 0, bucket);
  // escada encostada
  const lad = new THREE.Group(); lad.position.set(-3.2, 0, 4.0); lad.rotation.x = -0.25; scene.add(lad);
  for (const sx of [-0.35, 0.35]) box(0.1, 5.4, 0.1, M(0xb0b0b0), sx, 2.7, 0, lad);
  for (let y = 0.4; y < 5.2; y += 0.45) box(0.7, 0.06, 0.08, M(0xb0b0b0), 0, y, 0, lad);
  // pai com colher de pedreiro
  const pai = makeChar({ shirt: 0x2e7d32, pants: 0x34495e, hair: 0x3a2412, hairStyle: 'cap', face: 'determined' });
  const trowel = new THREE.Group(); cyl(0.05, 0.05, 0.3, M(0x6b4423), 0, 0, 0, trowel); const blade = box(0.32, 0.03, 0.45, M(0xcfcfcf, { metalness: 0.6, roughness: 0.3 }), 0, -0.18, 0.18, trowel); const glob = box(0.2, 0.08, 0.2, M(0xc8c4bc), 0, -0.14, 0.2, trowel);
  trowel.position.set(0, -1.15, 0.15); pai.armR.add(trowel); pai.trowel = trowel; pai.glob = glob;
  scene.add(pai.root);
  const porch = new THREE.PointLight(0xffc06a, 6, 8, 1.5); porch.position.set(0, 3, 5); scene.add(porch);
  const S = { scene, chim, wet, bucket, pai, lad };
  S.hidePeople = () => { pai.root.visible = false; };
  return S;
}

export const BUILDERS = { salaLareira: buildSalaLareira, telhado: buildTelhado };
