import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar } from './world.js';
import { CAST, buildBedroom } from './sets.js';

// ---------- o último pão ----------
export function makeBread(s = 1) {
  const g = new THREE.Group();
  const crust = M(0xd08a3c, { roughness: 0.75 });
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.42, 6, 14), crust); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 0.85); b.castShadow = true; g.add(b);
  const cut = box(0.38, 0.03, 0.07, 0xf3d9a4, 0, 0.16, 0, g); cut.rotation.y = 0.15;
  g.scale.setScalar(s); return g;
}

// ---------- o Homem de Farinha ----------
export function makeFlourMan() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const skinTex = canvasTex(256, 256, (g) => {
    g.fillStyle = '#e9e3d6'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { const c = 200 + Math.random() * 55; g.fillStyle = `rgba(${c},${c - 8},${c - 20},0.5)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 5, 2 + Math.random() * 5); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(120,100,80,0.25)'; g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 8 + Math.random() * 30); }
  });
  const skin = new THREE.MeshStandardMaterial({ map: skinTex, roughness: 1 });
  const dark = M(0x1a0a08);
  // pernas e tronco
  const legs = [];
  for (const sx of [-0.5, 0.5]) { const l = new THREE.Group(); l.position.set(sx, 2.4, 0); box(0.7, 2.4, 0.7, skin, 0, -1.2, 0, l); body.add(l); legs.push(l); }
  const torso = box(2.0, 2.2, 1.1, skin, 0, 3.5, 0, body);
  box(2.1, 0.9, 1.15, M(0xf7f3ea), 0, 2.85, 0.02, body); // avental rasgado
  // braços longos
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sx * 1.3, 4.4, 0);
    box(0.6, 2.0, 0.6, skin, 0, -1.0, 0, a);
    const fore = new THREE.Group(); fore.position.set(0, -2.0, 0); a.add(fore);
    box(0.52, 1.9, 0.52, skin, 0, -0.95, 0, fore);
    const hand = new THREE.Group(); hand.position.set(0, -1.95, 0); fore.add(hand);
    box(0.7, 0.45, 0.4, skin, 0, -0.15, 0, hand);
    for (let f = 0; f < 4; f++) box(0.13, 0.85, 0.13, skin, (f - 1.5) * 0.17, -0.75, 0.05, hand);
    a.userData.fore = fore; a.userData.hand = hand; body.add(a); arms.push(a);
  }
  // cabeça
  const neck = box(0.7, 0.5, 0.7, skin, 0, 4.8, 0, body);
  const head = new THREE.Group(); head.position.set(0, 5.0, -0.1); body.add(head);
  const skull = box(1.8, 1.3, 1.5, skin, 0, 1.05, 0, head);
  // olhos: buracos pretos com pupila amarela
  const eyes = [];
  for (const sx of [-0.42, 0.42]) {
    box(0.5, 0.42, 0.06, dark, sx, 1.3, 0.75, head);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd23a }));
    p.position.set(sx + (sx > 0 ? -0.06 : 0.06), 1.28, 0.8); head.add(p); eyes.push(p);
  }
  box(0.22, 0.14, 0.06, 0x8a7d6a, 0, 0.95, 0.76, head); // nariz
  // dentes de cima
  const toothM = M(0xfaf5e4, { roughness: 0.5 });
  for (let i = 0; i < 8; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 4), toothM); t.rotation.x = Math.PI; t.position.set(-0.63 + i * 0.18, 0.32, 0.66); head.add(t); }
  // boca (interior) e mandíbula
  box(1.6, 0.5, 1.2, M(0x3a0508, { roughness: 0.9 }), 0, 0.25, -0.05, head);
  const jaw = new THREE.Group(); jaw.position.set(0, 0.42, -0.7); head.add(jaw);
  box(1.75, 0.42, 1.45, skin, 0, -0.21, 0.72, jaw);
  box(1.4, 0.06, 1.2, M(0x6a1418), 0, 0.01, 0.7, jaw);
  for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 4), toothM); t.position.set(-0.54 + i * 0.18, 0.12, 1.35); jaw.add(t); }
  // chapéu de padeiro amassado
  const hatM = M(0xffffff, { roughness: 0.9 });
  const hat = new THREE.Group(); hat.position.set(0.1, 1.7, 0); hat.rotation.z = -0.25; head.add(hat);
  cyl(0.75, 0.75, 0.5, hatM, 0, 0.25, 0, hat); const puff = cyl(0.95, 0.75, 0.7, hatM, 0.1, 0.8, 0, hat); puff.rotation.z = 0.2;
  // farinha escorrendo
  for (let i = 0; i < 10; i++) box(0.08, 0.2 + Math.random() * 0.5, 0.05, 0xffffff, -0.8 + Math.random() * 1.6, 1.6 - Math.random() * 0.3, 0.76, head);
  // poeira de farinha caindo
  const dust = new THREE.Group(); body.add(dust);
  const dm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });
  for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), dm); d.userData.o = [Math.random() * 2.6 - 1.3, Math.random(), Math.random() * 1.4 - 0.4]; dust.add(d); }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const fm = { root, body, head, jaw, arms, legs, eyes, skull, face: skull };
  fm.pose = (t = 0, { jaw: j = 0.05, lean = 0, knock = 0, reach = 0 } = {}) => {
    body.rotation.set(lean, 0, Math.sin(t * 0.8) * 0.02);
    head.rotation.set(0, Math.sin(t * 0.6) * 0.08, Math.sin(t * 0.9) * 0.1);
    jaw.rotation.x = j + Math.sin(t * 9) * 0.02 * (j > 0.2 ? 1 : 0);
    arms.forEach((a, k) => { a.rotation.set(0, 0, (k ? 1 : -1) * -0.08); a.userData.fore.rotation.set(0, 0, 0); });
    if (knock) { const a = arms[1]; a.rotation.x = -1.3; a.userData.fore.rotation.x = -0.25 - Math.max(0, Math.sin(t * 10)) * 0.45; }
    body.children.forEach(c => c.visible = !knock || c === arms[1]);
    if (reach) { arms.forEach((a, k) => { a.rotation.x = -1.4 - reach * 0.3; a.rotation.z = (k ? 1 : -1) * 0.25; a.userData.fore.rotation.x = -0.3; }); }
    dust.children.forEach((d) => { const [x, o, z] = d.userData.o; d.position.set(x, 5.5 - ((t * 0.6 + o * 5) % 5), z); });
  };
  fm.pose(0);
  return fm;
}

// ---------- padaria por dentro ----------
function buildPadaria() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a1a10);
  scene.add(new THREE.HemisphereLight(0xffe7c2, 0x5a3b28, 1.0));
  const key = new THREE.DirectionalLight(0xffe2b0, 1.3); key.position.set(4, 9, 7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera; sc.left = -10; sc.right = 10; sc.top = 10; sc.bottom = -10; scene.add(key);
  const floorT = canvasTex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e9dcc4' : '#7a2e22'; g.fillRect(i * 64, j * 64, 64, 64); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(6, 6);
  box(20, 0.2, 20, new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.6 }), 0, -0.1, 0, scene);
  const wall = M(0xf0dcb4);
  box(20, 7, 0.2, wall, 0, 3.5, -5, scene); box(0.2, 7, 20, wall, -8, 3.5, 0, scene); box(0.2, 7, 20, wall, 8, 3.5, 0, scene);
  box(20, 1.2, 0.25, 0x8a4b2a, 0, 0.6, -4.88, scene);
  const sign = textPlane('PADARIA PÃO DE CADA DIA', 8, 1.0, { bg: '#7b3f1d', fg: '#ffe08a', size: 0.62 }); sign.position.set(0, 5.6, -4.88); scene.add(sign);
  // prateleiras vazias atrás (com cestos vazios)
  for (let r = 0; r < 3; r++) { box(9, 0.12, 0.8, 0x6b3a1e, 0, 1.6 + r * 1.2, -4.5, scene); for (let k = 0; k < 4; k++) box(1.1, 0.35, 0.6, 0xc8a165, -3.3 + k * 2.2, 1.85 + r * 1.2, -4.5, scene); }
  // relógio marcando quase fechar
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 6; g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.moveTo(64, 64); g.lineTo(38, 70); g.stroke(); }) }));
  clock.position.set(5.6, 5.4, -4.88); scene.add(clock);
  // balcão + vitrine
  const counter = new THREE.Group(); counter.position.set(0, 0, -1.6); scene.add(counter);
  box(9, 1.4, 1.3, 0x8a4b2a, 0, 0.7, 0, counter); box(9.1, 0.1, 1.4, 0xd9c19a, 0, 1.42, 0, counter);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, depthWrite: false });
  const vit = new THREE.Group(); vit.position.set(-0.6, 1.47, 0); counter.add(vit);
  box(3.4, 0.95, 0.05, glassM, 0, 0.48, 0.6, vit); box(3.4, 0.05, 1.2, glassM, 0, 0.95, 0, vit); box(0.05, 0.95, 1.2, glassM, -1.7, 0.48, 0, vit); box(0.05, 0.95, 1.2, glassM, 1.7, 0.48, 0, vit);
  for (const x of [-1.7, 1.7]) for (const z of [-0.6, 0.6]) box(0.06, 0.97, 0.06, 0xd4af37, x, 0.48, z, vit);
  for (let k = 0; k < 3; k++) box(0.95, 0.04, 0.8, M(0xb0b0b0, { metalness: 0.6, roughness: 0.35 }), -1.1 + k * 1.1, 0.03, 0, vit);
  for (let i = 0; i < 18; i++) box(0.04, 0.02, 0.04, 0xc98a45, -1.5 + Math.random() * 3, 0.06, (Math.random() - 0.5) * 0.7, vit);
  const breadSpot = new THREE.SpotLight(0xffd59a, 30, 6, 0.35, 0.7, 1.2); breadSpot.position.set(-0.6, 4.2, -0.4); scene.add(breadSpot, breadSpot.target);
  const bread = makeBread(1.0); scene.add(bread);
  const BREAD0 = new THREE.Vector3(0.5, 1.72, -1.6); bread.position.copy(BREAD0);
  breadSpot.target.position.copy(BREAD0);
  box(0.6, 0.5, 0.5, 0x333333, 3.4, 1.7, -1.6, scene); // caixa registradora
  const lamp = new THREE.PointLight(0xffc77a, 18, 14, 1.4); lamp.position.set(0, 5.5, 1); scene.add(lamp);
  // padeiro
  const baker = makeChar({ shirt: 0xffffff, pants: 0x3e2723, hair: 0x2b1b12, hairStyle: 'short', face: 'sadsmile', skin: 0xf3d58a });
  const bh = new THREE.Group(); bh.position.set(0, 0.85, -0.02); baker.head.add(bh); cyl(0.5, 0.5, 0.35, 0xffffff, 0, 0.15, 0, bh); cyl(0.62, 0.5, 0.45, 0xffffff, 0, 0.5, 0, bh);
  baker.root.position.set(0.3, 0, -3.0); scene.add(baker.root);
  // fila
  const line = [];
  for (let i = 0; i < 5; i++) { const a = CAST.adult(i); a.root.position.set(-5.6 + i * 1.5, 0, 0.6); a.root.rotation.y = Math.PI * 0.5; scene.add(a.root); line.push(a); }
  const narr = CAST.narrator(); narr.root.position.set(0.5, 0, 0.1); narr.root.rotation.y = Math.PI; scene.add(narr.root);
  return { scene, bread, BREAD0, baker, line, narr, counter };
}

// ---------- quarto com o Homem de Farinha na janela ----------
function buildQuartoFarinha() {
  const S = buildBedroom(false);
  S.mom.root.visible = false; S.broom.visible = false; S.creature.root.visible = false;
  S.window.children.forEach(o => { const g = o.geometry; if (!g) return; if (g.type === 'CylinderGeometry' || (g.parameters && (g.parameters.height === 0.08 || g.parameters.width === 0.12))) o.visible = false; });
  const fm = makeFlourMan(); S.scene.add(fm.root);
  const bread = makeBread(0.9); S.scene.add(bread); bread.position.set(-4.2, 1.55, -3.6); // mesinha (meio comido)
  bread.children[0].scale.set(0.6, 1, 0.85); bread.children[0].position.x = -0.12;
  const face = new THREE.PointLight(0xd8e0ff, 10, 6, 1.4); face.position.set(1.8, 3.6, -3.6); S.scene.add(face);
  return { ...S, fm, bread2: bread };
}

export const BUILDERS = { padaria: buildPadaria, quartoF: buildQuartoFarinha };
