import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar, makeCreature } from './world.js';
import { CAST } from './sets.js';

// ---------- a merendeira: 4 braços, touca, avental ----------
function merFace(kind) {
  return canvasTex(256, 256, (g) => {
    g.lineCap = 'round';
    const bigEye = (x, y, r, pr) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(x, y + 3, pr, 0, 7); g.fill(); };
    if (kind === 'grin') {
      // olhos pequenos e fixos + sorriso largo demais
      for (const x of [86, 170]) { g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, 100, 11, 15, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 3, 94, 4, 0, 7); g.fill(); }
      g.strokeStyle = '#111'; g.lineWidth = 7; g.beginPath(); g.moveTo(58, 74); g.lineTo(110, 82); g.moveTo(198, 74); g.lineTo(146, 82); g.stroke();
      g.fillStyle = '#5a0f12'; g.beginPath(); g.moveTo(40, 150); g.quadraticCurveTo(128, 250, 216, 150); g.quadraticCurveTo(128, 175, 40, 150); g.fill();
      g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const x = 58 + i * 17.5; g.fillRect(x, 156 + Math.sin(i / 8 * Math.PI) * 8, 13, 14); }
      g.fillStyle = 'rgba(230,90,90,0.5)'; g.beginPath(); g.arc(50, 140, 16, 0, 7); g.arc(206, 140, 16, 0, 7); g.fill();
    } else if (kind === 'smile') {
      for (const x of [86, 170]) { g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, 104, 12, 16, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, 98, 4, 0, 7); g.fill(); }
      g.strokeStyle = '#111'; g.lineWidth = 9; g.beginPath(); g.moveTo(80, 162); g.quadraticCurveTo(128, 212, 176, 162); g.stroke();
      g.fillStyle = 'rgba(230,90,90,0.45)'; g.beginPath(); g.arc(56, 145, 16, 0, 7); g.arc(200, 145, 16, 0, 7); g.fill();
    } else if (kind === 'shh') {
      bigEye(84, 100, 32, 9); bigEye(172, 100, 32, 9);
      g.strokeStyle = '#111'; g.lineWidth = 7; g.beginPath(); g.moveTo(52, 56); g.lineTo(106, 64); g.moveTo(204, 56); g.lineTo(150, 64); g.stroke();
      g.fillStyle = '#3a0508'; g.beginPath(); g.ellipse(128, 190, 16, 12, 0, 0, 7); g.fill();
      // o dedo na boca
      g.fillStyle = '#c98a5a'; g.strokeStyle = '#6b3d1f'; g.lineWidth = 4; g.beginPath(); g.roundRect(114, 150, 28, 106, 14); g.fill(); g.stroke();
      g.fillStyle = '#f4d7c4'; g.beginPath(); g.roundRect(119, 154, 18, 16, 6); g.fill();
    } else if (kind === 'scared') {
      bigEye(84, 104, 30, 8); bigEye(172, 104, 30, 8);
      g.strokeStyle = '#111'; g.lineWidth = 7; g.beginPath(); g.moveTo(52, 70); g.lineTo(104, 58); g.moveTo(204, 70); g.lineTo(152, 58); g.stroke();
      g.fillStyle = '#3a0508'; g.beginPath(); g.ellipse(128, 192, 22, 18, 0, 0, 7); g.fill();
    }
  });
}
export function makeMerendeira() {
  const c = makeChar({ shirt: 0xf4f4f4, pants: 0x2f6fb5, skin: 0xc98a5a, hair: 0x3a1d0c, hairStyle: 'bun', face: 'smile', scale: 1.18 });
  const shirt = M(0xf4f4f4), skin = M(0xc98a5a), apron = M(0x7fc8e8);
  // avental
  box(0.9, 1.45, 0.06, apron, 0, 1.15, 0.28, c.body);
  box(0.5, 0.25, 0.04, M(0x5aaed2), 0, 0.85, 0.32, c.body);
  // touca branca (redinha)
  const cap = cyl(0.56, 0.5, 0.32, M(0xffffff, { roughness: 1 }), 0, 0.98, -0.03, c.head, 24); cap.scale.z = 0.95;
  const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffffff, { roughness: 1 })); capTop.position.set(0, 1.12, -0.03); capTop.scale.set(1, 0.45, 0.95); c.head.add(capTop);
  // 2º par de braços (mais baixo, na cintura)
  const armL2 = new THREE.Group(), armR2 = new THREE.Group();
  armL2.position.set(-0.75, 1.45, 0.02); armR2.position.set(0.75, 1.45, 0.02);
  for (const a of [armL2, armR2]) { box(0.42, 0.9, 0.44, shirt, 0, -0.3, 0, a); box(0.4, 0.24, 0.42, skin, 0, -0.85, 0, a); c.body.add(a); }
  c.armL2 = armL2; c.armR2 = armR2; c.arms = [c.armL, c.armR, armL2, armR2];
  // conchas (uma em cada mão)
  c.ladles = c.arms.map((a) => {
    const g = new THREE.Group(); g.position.set(0, -0.95, 0.15); a.add(g);
    cyl(0.03, 0.03, 1.1, M(0xb8bec4, { metalness: 0.7, roughness: 0.3 }), 0, -0.4, 0.05, g, 8);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(0xb8bec4, { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide })); bowl.position.set(0, -0.95, 0.05); g.add(bowl);
    return g;
  });
  c.setLadles = (v) => c.ladles.forEach((l) => (l.visible = v));
  const faces = { grin: merFace('grin'), smile: merFace('smile'), shh: merFace('shh'), scared: merFace('scared') };
  const baseSet = c.setFace;
  c.setFace = (k) => { if (faces[k]) { c.facePlane.material.map = faces[k]; c.facePlane.material.needsUpdate = true; } else baseSet(k); };
  c.setFace('smile');
  // olhos que brilham no escuro
  const glow = new THREE.PointLight(0xffe08a, 0, 3, 1.5); glow.position.set(0, 0.45, 0.9); c.head.add(glow); c.glow = glow;
  // pose base do 2º par (mexe junto com idle)
  const basePose = c.pose;
  c.pose = (name, t = 0) => { basePose(name, t); armL2.rotation.set(0, 0, 0.08); armR2.rotation.set(0, 0, -0.08); if (name === 'walk') { const s = Math.sin(t * 7); armL2.rotation.x = s * 0.5; armR2.rotation.x = -s * 0.5; } };
  // mexer as 4 panelas: k = 0..1 quanto os braços vão pra frente
  c.stir = (t, k = 1) => {
    c.arms.forEach((a, i) => {
      const ph = t * 6 + i * 1.6, low = i >= 2, side = i % 2 === 0 ? -1 : 1;
      a.rotation.x = (low ? -1.65 : -1.35) * k + Math.sin(ph) * 0.12;
      a.rotation.z = side * (low ? 0.5 : -0.12) * k + Math.cos(ph) * 0.08;
    });
  };
  return c;
}

// ---------- refeitório da escola + despensa ----------
// Fogão industrial (4 panelas) em z=-3.2, merendeira atrás (z=-4.4) de frente pra +z. Fila de crianças em x=0.4, z=-1.9.. +2.
// Despensa: x 5.5..9.5, z -6..-0.5; porta na parede x=5.5 (dobradiça em z=-4.6, vai até z=-3.4). Entrada do refeitório: porta dupla na parede x=-10 (z 2..5).
function buildCantina() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0f1e);
  const hemi = new THREE.HemisphereLight(0xf4f8ff, 0x8a7a68, 1.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.6); sun.position.set(-6, 10, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; scene.add(sun);
  // piso de ladrilho
  const floorT = canvasTex(256, 256, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#e9e4d6' : '#c9d6c2'; g.fillRect(i * 32, j * 32, 32, 32); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(5, 5);
  box(20, 0.2, 20, new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.6 }), 0, -0.1, 3, scene);
  // paredes: azulejo embaixo, tinta em cima
  const wallT = canvasTex(256, 256, (g) => { g.fillStyle = '#f3ecd2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#bfe0d0'; g.fillRect(0, 150, 256, 106); g.strokeStyle = '#9cc8b4'; g.lineWidth = 2; for (let x = 0; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, 150); g.lineTo(x, 256); g.stroke(); } for (let y = 150; y <= 256; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.fillStyle = '#2e8b6a'; g.fillRect(0, 144, 256, 8); });
  wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.set(4, 1);
  const wallM = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 });
  box(20, 7, 0.2, wallM, 0, 3.5, -6, scene);           // fundo
  box(0.2, 7, 20, wallM, -10, 3.5, 3, scene);          // esquerda (entrada)
  box(0.2, 7, 20, wallM, 9.6, 3.5, 3, scene);          // direita
  box(20, 7, 0.2, wallM, 0, 3.5, 13, scene);           // frente
  { const c = box(20, 0.2, 20, new THREE.MeshStandardMaterial({ color: 0xdedad0, roughness: 1 }), 0, 7.1, 3, scene); c.castShadow = false; }
  // luminárias fluorescentes
  const tubeM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4fbff, emissiveIntensity: 1.4 });
  const tubes = [];
  for (const [x, z] of [[-6, 0], [-6, 6], [0, 0], [0, 6], [-3, -3.5], [3, -3.5]]) { tubes.push(box(0.5, 0.08, 2.4, tubeM, x, 6.95, z, scene)); }
  const lights = [[-5, 1], [1, 1], [-3, 7], [0, -3.5]].map(([x, z]) => { const l = new THREE.PointLight(0xf4f8ff, 18, 14, 1.2); l.position.set(x, 6.2, z); scene.add(l); return l; });
  // janela alta (dia / noite)
  const skyM = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0xa8dcff, emissiveIntensity: 1.0 });
  for (const z of [1, 7]) { box(0.05, 1.6, 3.0, skyM, -9.88, 5.2, z, scene); box(0.25, 0.12, 3.2, M(0xffffff), -9.85, 4.35, z, scene); box(0.1, 1.6, 0.1, M(0xffffff), -9.85, 5.2, z, scene); }
  // cartazes
  const menu = textPlane('', 2.4, 1.6, { bg: '#fff', lines: ['CARDÁPIO', 'SEG: SOPA', 'SEX: SOPA'], fg: '#c0392b', size: 0.75 }); menu.position.set(-2.2, 4.6, -5.88); scene.add(menu);
  const p2 = textPlane('', 2.0, 1.2, { bg: '#ffe14a', lines: ['NÃO CORRA', 'NO REFEITÓRIO'], fg: '#1d3b8a', size: 0.7 }); p2.position.set(2.4, 4.7, -5.88); scene.add(p2);
  // fogão industrial + 4 panelões
  const steel = M(0x9aa3ad, { metalness: 0.6, roughness: 0.35 }), dark = M(0x2b2f35, { metalness: 0.4, roughness: 0.5 });
  box(4.6, 1.25, 1.3, steel, 0, 0.625, -3.2, scene);
  box(4.7, 0.08, 1.4, dark, 0, 1.28, -3.2, scene);
  for (let i = 0; i < 4; i++) box(0.5, 0.3, 0.05, dark, -1.65 + i * 1.1, 0.75, -2.53, scene);
  const POTX = [-1.65, -0.55, 0.55, 1.65];
  const pots = POTX.map((x) => {
    const g = new THREE.Group(); g.position.set(x, 1.32, -3.2); scene.add(g);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.48, 0.78, 28, 1, true), M(0xc9ced4, { metalness: 0.75, roughness: 0.25, side: THREE.DoubleSide })); w.position.y = 0.39; w.castShadow = true; g.add(w);
    cyl(0.48, 0.48, 0.03, 0x777777, 0, 0.02, 0, g, 28);
    cyl(0.53, 0.53, 0.05, M(0xdde2e6, { metalness: 0.7, roughness: 0.25 }), 0, 0.78, 0, g, 28).material.side = THREE.DoubleSide;
    const soup = cyl(0.47, 0.47, 0.02, new THREE.MeshStandardMaterial({ color: 0xe8862a, roughness: 0.5, emissive: 0x5a2000, emissiveIntensity: 0.2 }), 0, 0.66, 0, g, 28);
    for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M(k % 2 ? 0xf6d26a : 0x6abf3a)); b.position.set(Math.cos(k * 1.7) * 0.27, 0.68, Math.sin(k * 1.7) * 0.27); g.add(b); }
    for (const sx of [-1, 1]) box(0.14, 0.08, 0.1, 0x555555, sx * 0.55, 0.65, 0, g);
    return g;
  });
  // vapor
  const steamM = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 1, depthWrite: false });
  const steam = [];
  for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), steamM); s.userData = { x: POTX[i % 4], ph: i * 0.37 }; scene.add(s); steam.push(s); }
  const steamUpd = (t, on = 1) => steam.forEach((s) => { const k = (t * 0.45 + s.userData.ph) % 1; s.visible = !!on; s.position.set(s.userData.x + Math.sin(t * 2 + s.userData.ph * 9) * 0.15, 2.1 + k * 0.7, -3.2 + Math.cos(s.userData.ph * 7) * 0.15); s.scale.setScalar(0.4 + k * 0.9); s.material.opacity = 0.22; });
  // prateleira de pratos atrás
  box(5.5, 0.1, 0.6, M(0x8a5a35), 0, 3.2, -5.6, scene);
  for (let i = 0; i < 10; i++) { const p = cyl(0.22, 0.22, 0.04, M(0xffffff, { roughness: 0.3 }), -2.4 + i * 0.52, 3.5, -5.6, scene, 20); p.rotation.x = Math.PI / 2; }
  // mesas compridas e banquinhos
  const tables = [];
  for (const z of [1.2, 4.6, 8.0]) for (const x of [-5.8, -0.4]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); tables.push(g);
    box(4.2, 0.12, 1.4, M(0xf1c40f), 0, 1.3, 0, g);
    for (const [a, b] of [[-1.9, -0.55], [1.9, -0.55], [-1.9, 0.55], [1.9, 0.55]]) box(0.1, 1.3, 0.1, 0x555555, a, 0.65, b, g);
    for (const sz of [-1.15, 1.15]) for (let k = 0; k < 3; k++) { cyl(0.28, 0.28, 0.08, M([0xe74c3c, 0x3498db, 0x2ecc71][k]), -1.4 + k * 1.4, 0.85, sz, g, 16); cyl(0.05, 0.05, 0.85, 0x555555, -1.4 + k * 1.4, 0.42, sz, g, 8); }
    for (let k = 0; k < 2; k++) { const tr = box(0.7, 0.05, 0.5, M(0x95a5a6), -0.9 + k * 1.8, 1.39, -0.25 + k * 0.4, g); cyl(0.18, 0.15, 0.12, M(0xffffff), -0.9 + k * 1.8, 1.48, -0.25 + k * 0.4, g, 14); }
  }
  // porta dupla da entrada (parede x=-10)
  const entr = [];
  box(0.3, 0.3, 3.6, M(0xffffff), -9.85, 4.2, 3.5, scene);
  for (const [z0, s] of [[1.75, 1], [5.25, -1]]) { const h = new THREE.Group(); h.position.set(-9.85, 0, z0); scene.add(h); box(0.12, 4.0, 1.7, M(0x2e6b8a), 0, 2.0, s * 0.85, h); box(0.14, 1.0, 0.9, M(0x9fd3ef, { roughness: 0.2 }), 0, 3.0, s * 0.85, h); entr.push({ h, s }); }
  const outside = box(0.05, 4, 3.4, new THREE.MeshBasicMaterial({ color: 0x0a0c18 }), -10.05, 2, 3.5, scene);
  const setEntr = (k) => entr.forEach(({ h, s }) => (h.rotation.y = s * k * 1.3));
  // ---------- despensa ----------
  const pw = M(0xe8dcc0, { roughness: 0.95 });
  box(0.2, 7, 3.4, pw, 5.5, 3.5, -4.3, scene);           // parede da despensa (antes da porta, z -6..-2.6)
  box(0.2, 7, 0.9, pw, 5.5, 3.5, -0.95, scene);          // depois da porta (z -1.4..-0.5)
  box(0.2, 3.8, 1.2, pw, 5.5, 5.1, -2.0, scene);         // acima da porta (porta 3.2 de altura)
  const front = box(4.1, 7, 0.2, pw, 7.55, 3.5, -0.5, scene); // frente da despensa (some nos planos de dentro)
  for (const z of [-2.62, -1.38]) box(0.3, 3.25, 0.08, M(0xffffff), 5.5, 1.62, z, scene);
  box(0.3, 0.1, 1.3, M(0xffffff), 5.5, 3.22, -2.0, scene);
  // porta (dobradiça em z=-2.6; abre pro refeitório, -x)
  const doorH = new THREE.Group(); doorH.position.set(5.5, 0, -2.6); scene.add(doorH);
  const door = box(0.1, 3.15, 1.18, M(0x8a5a35), 0.0, 1.6, 0.6, doorH);
  box(0.12, 0.6, 0.5, M(0xffffff), 0.0, 2.5, 0.6, doorH);
  const plate = textPlane('DESPENSA', 0.5, 0.18, { bg: '#ffffff', fg: '#333', size: 0.8 }); plate.rotation.y = -Math.PI / 2; plate.position.set(-0.07, 2.5, 0.6); doorH.add(plate);
  cyl(0.06, 0.06, 0.25, 0xd4af37, 0.0, 1.5, 1.0, doorH).rotation.z = Math.PI / 2;
  const setDoor = (k) => (doorH.rotation.y = -k * 1.5); // 0 = fechada, 1 = aberta pra dentro
  // prateleiras com mantimentos
  const shelfM = M(0x9a6a3a);
  const labels = ['ARROZ', 'FEIJÃO', 'MACARRÃO', 'AÇÚCAR', 'FUBÁ', 'SAL'];
  for (const y of [0.9, 2.1, 3.3, 4.5]) {
    box(0.9, 0.08, 5.2, shelfM, 9.05, y, -3.3, scene);
    for (let k = 0; k < 6; k++) {
      const z = -5.5 + k * 0.85;
      if ((k + y * 3) % 3 < 1.5) { const s = box(0.6, 0.7, 0.55, M([0xf5f0e0, 0xe8d6a8][k % 2], { roughness: 1 }), 9.0, y + 0.39, z, scene); const lb = textPlane(labels[(k + Math.round(y)) % 6], 0.5, 0.22, { bg: '#fff', fg: '#c0392b', size: 0.6 }); lb.rotation.y = -Math.PI / 2; lb.position.set(8.69, y + 0.4, z); scene.add(lb); }
      else for (let j = 0; j < 2; j++) cyl(0.17, 0.17, 0.42, M([0xc0392b, 0x27ae60, 0xf39c12][(k + j) % 3], { metalness: 0.3, roughness: 0.4 }), 9.0, y + 0.25, z - 0.18 + j * 0.36, scene, 14);
    }
  }
  for (const z of [-5.9, -0.7]) box(0.9, 5.0, 0.08, shelfM, 9.05, 2.5, z, scene);
  // sacos no chão
  for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), M(0xd8c79a, { roughness: 1 })); s.scale.set(1, 1.2, 0.8); s.position.set(6.3 + k * 0.6, 0.5, -5.5); scene.add(s); }
  const bulb = cyl(0.1, 0.1, 0.2, new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffc860, emissiveIntensity: 1.5 }), 7.5, 5.8, -3.2, scene);
  cyl(0.01, 0.01, 1.2, 0x333333, 7.5, 6.5, -3.2, scene);
  const pLight = new THREE.PointLight(0xffb060, 10, 8, 1.4); pLight.position.set(7.5, 5.5, -3.2); scene.add(pLight);
  // luz fria da noite / do monstro
  const night = new THREE.PointLight(0x6a7cff, 0, 22, 1.0); night.position.set(-6, 6, 3); scene.add(night);
  const rim = new THREE.PointLight(0x9fb4ff, 0, 9, 1.3); scene.add(rim);
  const mood = (k) => {
    hemi.intensity = 1.5 * (1 - k) + 0.35 * k; hemi.color.setHex(k > 0.5 ? 0x5a6aaa : 0xf4f8ff);
    sun.intensity = 1.6 * (1 - k);
    lights.forEach((l) => (l.intensity = 18 * (1 - k)));
    tubeM.emissiveIntensity = 1.4 * (1 - k) + 0.05;
    skyM.emissive.setHex(k > 0.5 ? 0x1a2050 : 0xa8dcff); skyM.color.setHex(k > 0.5 ? 0x141a45 : 0xbfe6ff);
    night.intensity = 30 * k; pLight.intensity = 10 * (1 - k) + 3.5 * k;
  };
  mood(0);
  // ---------- elenco ----------
  const mer = makeMerendeira(); scene.add(mer.root);
  const narrator = CAST.narrator(); scene.add(narrator.root);
  const kids = [0, 1, 2, 4].map((i) => { const k = CAST.kid(i); scene.add(k.root); return k; });
  const creature = makeCreature(); creature.root.scale.setScalar(0.82); scene.add(creature.root);
  creature.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  return { scene, front, mer, narrator, kids, creature, pots, POTX, steamUpd, setDoor, doorH, setEntr, mood, night, rim, pLight, tables, sun };
}

export const BUILDERS = { cantina: buildCantina };
