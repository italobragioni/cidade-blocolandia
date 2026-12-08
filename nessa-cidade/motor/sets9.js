import * as THREE from 'three';
import { M, box, cyl, canvasTex, makeChar, makeHouse, makeFence, makeTree, addMoon } from './world.js';
import { CAST } from './sets.js';

// ---------- sapatinhos vermelhos com laço ----------
export function makeShoes() {
  const g = new THREE.Group();
  const red = M(0xd8202a, { roughness: 0.35, metalness: 0.1 });
  const sole = M(0x2a1a14);
  const shoes = [];
  for (const sx of [-0.13, 0.13]) {
    const s = new THREE.Group(); s.position.x = sx; g.add(s); shoes.push(s);
    box(0.2, 0.04, 0.4, sole, 0, 0.02, 0, s);
    box(0.19, 0.1, 0.38, red, 0, 0.09, 0, s);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), red); toe.scale.set(0.95, 0.9, 1.1); toe.position.set(0, 0.1, 0.12); s.add(toe);
    box(0.2, 0.12, 0.05, red, 0, 0.18, -0.17, s); // calcanhar
    box(0.21, 0.025, 0.04, M(0x1a1a1a), 0, 0.16, 0.0, s); // tira
    const bow = new THREE.Group(); bow.position.set(0, 0.2, 0.1); s.add(bow);
    const bm = M(0xffffff, { roughness: 0.6 });
    const l1 = box(0.09, 0.06, 0.02, bm, -0.05, 0, 0, bow); l1.rotation.z = 0.35;
    const l2 = box(0.09, 0.06, 0.02, bm, 0.05, 0, 0, bow); l2.rotation.z = -0.35;
    box(0.035, 0.04, 0.03, bm, 0, 0, 0.005, bow);
    s.userData.bow = bow;
  }
  g.userData.shoes = shoes;
  return g;
}

// ---------- o Homem do Saco: altíssimo, curvado, pés enormes descalços ----------
export function makeSackMan() {
  const root = new THREE.Group();
  const coat = M(0x3b3026, { roughness: 0.95 }), skin = M(0xc9c3b2, { roughness: 0.7 }), dark = M(0x15110e);
  const body = new THREE.Group(); root.add(body);
  const legs = [];
  for (const sx of [-0.42, 0.42]) {
    const l = new THREE.Group(); l.position.set(sx, 2.6, 0); body.add(l); legs.push(l);
    box(0.36, 2.5, 0.36, M(0x2a241e), 0, -1.25, 0, l);
    // pé enorme descalço com dedos compridos
    const foot = new THREE.Group(); foot.position.set(0, -2.55, 0.35); l.add(foot);
    box(0.62, 0.22, 1.25, skin, 0, 0.11, 0.1, foot);
    for (let k = 0; k < 5; k++) { const toe = box(0.1, 0.12, 0.38, skin, -0.24 + k * 0.12, 0.07, 0.86 + (k === 2 ? 0.04 : 0) - Math.abs(k - 2) * 0.05, foot); toe.rotation.x = 0.1; box(0.08, 0.03, 0.08, M(0x6b6050), -0.24 + k * 0.12, 0.13, 1.02 - Math.abs(k - 2) * 0.05, foot); }
  }
  const torso = box(1.5, 2.3, 0.8, coat, 0, 3.75, 0, body);
  for (let i = 0; i < 4; i++) box(0.12, 0.12, 0.05, M(0x8a7a5a), 0, 4.5 - i * 0.5, 0.42, body);
  // saco nas costas
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), M(0x9a7d52, { roughness: 1 })); sack.scale.set(1, 1.25, 0.8); sack.position.set(0.2, 3.9, -0.95); body.add(sack);
  cyl(0.18, 0.28, 0.35, M(0x9a7d52), 0.2, 5.25, -0.95, body);
  // braços compridos com dedos finos
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sx * 0.95, 4.75, 0); body.add(a); arms.push(a);
    box(0.36, 2.6, 0.36, coat, 0, -1.3, 0, a);
    box(0.32, 0.4, 0.3, skin, 0, -2.75, 0, a);
    for (let f = 0; f < 4; f++) { const fi = box(0.05, 0.6, 0.05, skin, -0.12 + f * 0.08, -3.2, 0.05, a); fi.rotation.x = 0.15; }
  }
  // cabeça
  const head = new THREE.Group(); head.position.set(0, 5.0, 0.1); body.add(head);
  cyl(0.18, 0.22, 0.4, skin, 0, 0.1, 0, head);
  const skull = cyl(0.55, 0.5, 1.05, skin, 0, 0.75, 0, head, 20); skull.scale.z = 0.9;
  const hat = M(0x1c1714);
  cyl(1.05, 1.05, 0.07, hat, 0, 1.3, 0, head, 24); cyl(0.55, 0.62, 0.6, hat, 0, 1.6, 0, head, 20);
  const tex = canvasTex(256, 256, (g) => {
    // olhos amarelos brilhando
    for (const x of [78, 178]) { g.fillStyle = '#1a1200'; g.beginPath(); g.ellipse(x, 90, 34, 26, 0, 0, 7); g.fill(); g.fillStyle = '#ffd21a'; g.beginPath(); g.ellipse(x, 90, 24, 18, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, 90, 5, 15, 0, 0, 7); g.fill(); }
    // sorriso de orelha a orelha
    g.fillStyle = '#2a0306'; g.beginPath(); g.moveTo(14, 150); g.quadraticCurveTo(128, 250, 242, 150); g.quadraticCurveTo(128, 190, 14, 150); g.fill();
    g.fillStyle = '#efe6c8';
    for (let i = 0; i < 15; i++) { const x = 28 + i * 14, y = 160 + Math.sin((i / 14) * Math.PI) * 20; g.beginPath(); g.moveTo(x - 6, y - 3); g.lineTo(x + 6, y - 3); g.lineTo(x, y + 13); g.fill(); }
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), new THREE.MeshStandardMaterial({ map: tex, transparent: true, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.55 }));
  face.position.set(0, 0.72, 0.5); head.add(face);
  const glow = new THREE.PointLight(0xffd21a, 0, 3, 1.5); glow.position.set(0, 0.8, 1.2); head.add(glow);
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const sm = { root, body, head, arms, legs, face, glow };
  sm.pose = (t = 0, { bend = 0, reach = 0, pat = 0 } = {}) => {
    body.rotation.set(bend * 0.55, 0, Math.sin(t * 0.8) * 0.02);
    head.rotation.set(-bend * 0.25, Math.sin(t * 0.6) * 0.1, Math.sin(t * 1.1) * 0.12);
    arms.forEach((a, k) => a.rotation.set(0, 0, (k ? 1 : -1) * -0.08));
    if (reach) arms.forEach((a, k) => { a.rotation.x = -1.2 * reach + Math.sin(t * 5 + k) * 0.08; a.rotation.z = (k ? 1 : -1) * 0.12; });
    if (pat) { arms[1].rotation.x = -0.9 * pat + Math.max(0, Math.sin(t * 8)) * 0.25; }
    legs.forEach(l => l.rotation.set(0, 0, 0));
  };
  sm.pose(0);
  return sm;
}

// ---------- entrada da casa à noite (corte: rua em z>0, casa em z<0) ----------
// Parede da frente em z=0, porta x[-0.8,0.8] y[0,3]; janelinha x[1.6,2.4] y[1.4,2.2]. Quarto do narrador em x<-2.4 (dentro).
function buildEntrada() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070a1c); scene.fog = new THREE.Fog(0x0b1030, 16, 60);
  scene.add(new THREE.HemisphereLight(0x5a6aaa, 0x1a1a28, 1.1));
  const moon = new THREE.DirectionalLight(0x9fb4ff, 0.8); moon.position.set(-10, 20, 14); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  const sc = moon.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -20; scene.add(moon);
  addMoon(scene, [-25, 30, 60], 3);
  // chão: grama na frente, calçada, varanda
  box(80, 0.2, 60, M(0x2c4a2a), 0, -0.12, 30, scene);
  box(80, 0.22, 3, M(0x6d6d6d), 0, -0.1, 9, scene);
  box(80, 0.2, 8, M(0x26262c), 0, -0.13, 14, scene);
  box(9, 0.25, 2.6, M(0x8d8d8d), 0, 0.12, 1.3, scene); // varanda
  box(1.6, 0.18, 2.4, M(0x8d8d8d), 0, 0.1, 3.6, scene);
  // tapete
  const matT = canvasTex(256, 160, (g) => { g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#c99a5a'; g.lineWidth = 10; g.strokeRect(12, 12, 232, 136); g.fillStyle = '#e8c27a'; g.font = '44px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LAR', 128, 82); });
  const mat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 1.0), new THREE.MeshStandardMaterial({ map: matT, roughness: 1 })); mat.position.set(0, 0.27, 0.75); mat.receiveShadow = true; scene.add(mat);
  // parede da frente da casa (com buracos de porta e janelinha)
  const wallM = M(0xe9dcc0), inM = M(0xcfe0d8);
  const W = (w, h, x, y) => { box(w, h, 0.25, wallM, x, y, 0, scene); };
  W(5.2, 5, -3.4, 2.5); W(0.8, 5, 1.2, 2.5); W(1.6, 2.0, 0, 4.0); W(0.8, 1.4, 2.0, 0.7); W(0.8, 2.8, 2.0, 3.6); W(3.2, 5, 4.0, 2.5);
  // telhado (beiral)
  const r = box(14, 0.3, 3.2, M(0xa13d2c), 0, 5.4, 0.3, scene); r.rotation.x = -0.35;
  // porta (pivô na dobradiça esquerda)
  const door = new THREE.Group(); door.position.set(-0.8, 0, 0); scene.add(door);
  box(1.6, 3.0, 0.12, M(0x2f6fb5), 0.8, 1.5, 0, door);
  box(1.2, 0.9, 0.04, M(0x285e9a), 0.8, 2.2, 0.08, door); box(1.2, 0.9, 0.04, M(0x285e9a), 0.8, 0.9, 0.08, door);
  cyl(0.07, 0.07, 0.12, 0xd4af37, 1.4, 1.5, 0.1, door).rotation.x = Math.PI / 2;
  cyl(0.07, 0.07, 0.12, 0xd4af37, 1.4, 1.5, -0.1, door).rotation.x = Math.PI / 2;
  // batente
  const fr = M(0xffffff); box(0.12, 3.1, 0.35, fr, -0.86, 1.55, 0, scene); box(0.12, 3.1, 0.35, fr, 0.86, 1.55, 0, scene); box(1.84, 0.14, 0.35, fr, 0, 3.07, 0, scene);
  // janelinha com moldura e vidro
  box(0.95, 0.1, 0.32, fr, 2.0, 1.4, 0, scene); box(0.95, 0.1, 0.32, fr, 2.0, 2.2, 0, scene); box(0.1, 0.9, 0.32, fr, 1.6, 1.8, 0, scene); box(0.1, 0.9, 0.32, fr, 2.4, 1.8, 0, scene);
  box(0.05, 0.8, 0.05, fr, 2.0, 1.8, 0.0, scene); box(0.8, 0.05, 0.05, fr, 2.0, 1.8, 0.0, scene);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshStandardMaterial({ color: 0xaac4ff, transparent: true, opacity: 0.1, roughness: 0.05 })); glass.position.set(2.0, 1.8, 0); scene.add(glass);
  // luz da varanda
  const lampM = new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffc870, emissiveIntensity: 2 });
  box(0.3, 0.4, 0.25, lampM, 1.2, 3.3, 0.22, scene);
  const porch = new THREE.PointLight(0xffc870, 9, 7, 1.5); porch.position.set(1.2, 3.2, 0.9); porch.castShadow = true; scene.add(porch);
  // dentro: chão de taco, paredes, corredor + quarto
  box(14, 0.2, 7, M(0x9a6a40), 0, -0.1, -3.5, scene);
  box(14, 0.2, 7, M(0xf2f2f2), 0, 5.1, -3.5, scene);
  box(14, 5, 0.2, inM, 0, 2.5, -7, scene);
  box(0.2, 5, 7, inM, -7, 2.5, -3.5, scene); box(0.2, 5, 7, inM, 7, 2.5, -3.5, scene);
  box(0.2, 5, 4.2, inM, -2.4, 2.5, -4.9, scene); // divisória do quarto (com vão perto da frente)
  // quarto: cama, criado-mudo, abajur
  const bed = new THREE.Group(); bed.position.set(-4.8, 0, -3.2); scene.add(bed);
  box(2.0, 0.5, 3.6, M(0x8a5a35), 0, 0.55, 0, bed);
  for (const [x, z] of [[-0.9, -1.7], [0.9, -1.7], [-0.9, 1.7], [0.9, 1.7]]) box(0.15, 0.35, 0.15, M(0x6b4423), x, 0.17, z, bed);
  box(1.9, 0.25, 3.4, M(0xf4f4f4), 0, 0.92, 0, bed);
  const blanket = box(1.95, 0.2, 2.4, M(0x3e7cc9), 0, 1.06, 0.55, bed);
  box(1.2, 0.25, 0.6, M(0xffffff), 0, 1.15, -1.35, bed);
  box(2.0, 1.4, 0.15, M(0x8a5a35), 0, 1.0, -1.85, bed);
  box(0.8, 0.9, 0.7, M(0x8a5a35), 1.5, 0.45, -1.3, bed);
  const nl = new THREE.PointLight(0x9fb4ff, 2.5, 6, 1.4); nl.position.set(-4.8, 3.5, -1.5); scene.add(nl);
  const hall = new THREE.PointLight(0xffe2b8, 4, 8, 1.4); hall.position.set(1.0, 4.2, -2.5); scene.add(hall);
  // quadros e cabideiro no corredor
  box(0.9, 0.7, 0.05, M(0xb8860b), 3.6, 2.8, -6.88, scene); box(0.75, 0.55, 0.06, M(0x6aa9e9), 3.6, 2.8, -6.86, scene);
  cyl(0.06, 0.06, 2.6, 0x6b4423, 4.8, 1.3, -1.0, scene);
  // vizinhança: casas com sapatinhos na porta
  const neighbors = [];
  for (const [x, z, c] of [[-13, -4, 0x7fb0d6], [13, -4, 0xe8a5b0], [-26, -4, 0xb5d68a], [26, -4, 0xf0d27a]]) {
    const h = makeHouse({ wall: c, night: true, w: 8, d: 7 }); h.position.set(x, 0, z); scene.add(h);
    const sh = makeShoes(); sh.scale.setScalar(1.1); sh.position.set(x, 0.27, z + 4.3); sh.rotation.y = (x % 3) * 0.1; scene.add(sh); neighbors.push(sh);
    const pl = new THREE.PointLight(0xffc870, 5, 6, 1.5); pl.position.set(x, 3, z + 4.6); scene.add(pl);
  }
  for (const x of [-20, -7, 7, 20]) { const f = makeFence(4.5); f.position.set(x, 0, 7.4); scene.add(f); }
  const t1 = makeTree(1.1); t1.position.set(-6.5, 0, 6); scene.add(t1);
  // poste
  cyl(0.1, 0.14, 6, M(0x2b2b2b), 6.5, 3, 8.5, scene);
  box(0.5, 0.3, 0.5, new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffd27a, emissiveIntensity: 2.5 }), 6.5, 6.1, 8.5, scene);
  const sl = new THREE.PointLight(0xffd27a, 14, 14, 1.4); sl.position.set(6.5, 5.8, 8.5); scene.add(sl);
  // sapatinhos de casa
  const shoes = makeShoes(); shoes.position.set(0, 0.29, 0.8); scene.add(shoes);
  // luz pra o susto
  const scare = new THREE.PointLight(0xffd21a, 0, 7, 1.3); scare.position.set(2.0, 2.8, 2.2); scene.add(scare);
  // elenco
  const narrator = CAST.narrator(); const mom = CAST.mom();
  const dad = makeChar({ shirt: 0x2e8b57, pants: 0x34495e, hair: 0x3a2412, hairStyle: 'short', face: 'smile' });
  box(0.5, 0.12, 0.06, M(0x3a2412), 0, 0.27, 0.49, dad.head); // bigode
  const brush = new THREE.Group(); brush.position.set(0, -1.15, 0.25); dad.armR.add(brush);
  box(0.16, 0.12, 0.5, M(0x8b5a2b), 0, 0, 0, brush); box(0.14, 0.12, 0.46, M(0x222222), 0, -0.1, 0, brush);
  const held = makeShoes().userData.shoes[0].clone(); held.scale.setScalar(1.3); held.position.set(0, -1.25, 0.2); held.rotation.set(-1.2, 0, 0); dad.armL.add(held);
  const sack = makeSackMan(); sack.root.visible = false;
  scene.add(narrator.root, mom.root, dad.root, sack.root);
  return { scene, narrator, mom, dad, brush, held, sack, shoes, neighbors, door, bed, blanket, porch, scare, mat };
}

export const BUILDERS = { entrada: buildEntrada };
