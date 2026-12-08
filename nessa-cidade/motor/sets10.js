import * as THREE from 'three';
import { M, box, cyl, canvasTex, makeChar } from './world.js';
import { CAST } from './sets.js';

// ---------- o Tonho: roxo, mais alto que a porta, dente de tubarão ----------
function tonhoFace(open) {
  return canvasTex(256, 256, (g) => {
    // sobrancelhas grossas
    g.fillStyle = '#2a0f3a'; g.save(); g.translate(70, 46); g.rotate(0.18); g.fillRect(-36, -8, 72, 16); g.restore();
    g.save(); g.translate(186, 46); g.rotate(-0.18); g.fillRect(-36, -8, 72, 16); g.restore();
    // olhões amarelos
    for (const x of [72, 184]) {
      g.fillStyle = '#1a0a22'; g.beginPath(); g.arc(x, 92, 38, 0, 7); g.fill();
      g.fillStyle = '#ffe14a'; g.beginPath(); g.arc(x, 92, 31, 0, 7); g.fill();
      g.fillStyle = '#111'; g.beginPath(); g.ellipse(x + 3, 94, 8, 22, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 12, 80, 6, 0, 7); g.fill();
    }
    // bocão com dente de tubarão
    g.fillStyle = '#3a0612';
    g.beginPath(); g.moveTo(22, 150);
    if (open) { g.quadraticCurveTo(128, 280, 234, 150); g.quadraticCurveTo(128, 168, 22, 150); }
    else { g.quadraticCurveTo(128, 236, 234, 150); g.quadraticCurveTo(128, 176, 22, 150); }
    g.fill();
    if (open) { g.fillStyle = '#d0405a'; g.beginPath(); g.ellipse(128, 222, 40, 14, 0, 0, 7); g.fill(); }
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 11; i++) { const x = 34 + i * 19, y = 152 + Math.sin((i / 10) * Math.PI) * 18; g.beginPath(); g.moveTo(x - 9, y - 2); g.lineTo(x + 9, y - 2); g.lineTo(x, y + 22); g.fill(); }
    const by = open ? 0 : 1;
    for (let i = 0; i < 9; i++) { const x = 52 + i * 19, y = (open ? 238 : 200) + Math.sin((i / 8) * Math.PI) * (open ? 14 : 8); g.beginPath(); g.moveTo(x - 8, y + 2); g.lineTo(x + 8, y + 2); g.lineTo(x, y - (open ? 20 : 14)); g.fill(); }
  });
}
export function makeTonho() {
  const root = new THREE.Group();
  const purple = M(0x7b3fc4, { roughness: 0.75 }), light = M(0xb894ec, { roughness: 0.8 }), dark = M(0x4a2380), claw = M(0xf4efe0, { roughness: 0.4 });
  const body = new THREE.Group(); root.add(body);
  const legs = [];
  for (const sx of [-0.55, 0.55]) {
    const l = new THREE.Group(); l.position.set(sx, 1.3, 0); body.add(l); legs.push(l);
    box(0.62, 1.3, 0.62, purple, 0, -0.65, 0, l);
    box(0.75, 0.25, 0.95, dark, 0, -1.18, 0.12, l);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 6), claw); c.rotation.x = Math.PI / 2; c.position.set(-0.22 + k * 0.22, -1.2, 0.65); l.add(c); }
  }
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 18), purple); belly.scale.set(1, 1.2, 0.85); belly.position.y = 2.4; body.add(belly);
  const patch = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 14), light); patch.scale.set(0.95, 1.1, 0.5); patch.position.set(0, 2.25, 0.62); body.add(patch);
  for (const [x, y, z] of [[-0.8, 3.0, 0.5], [0.95, 2.1, 0.45], [-0.95, 1.9, 0.3], [0.6, 3.2, 0.55]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), dark); s.scale.z = 0.4; s.position.set(x, y, z); body.add(s); }
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sx * 1.05, 3.2, 0); body.add(a); arms.push(a);
    box(0.42, 2.0, 0.42, purple, 0, -1.0, 0, a);
    box(0.5, 0.45, 0.5, purple, 0, -2.15, 0, a);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.32, 6), claw); c.rotation.x = Math.PI; c.position.set(-0.15 + k * 0.15, -2.5, 0.12); a.add(c); }
  }
  const head = new THREE.Group(); head.position.set(0, 3.55, 0); body.add(head);
  const skull = cyl(0.82, 0.86, 1.4, purple, 0, 0.7, 0, head, 28); skull.scale.z = 0.9;
  cyl(0.82, 0.82, 0.08, purple, 0, 1.4, 0, head, 28).scale.z = 0.9;
  for (const sx of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 10), M(0xffe9b0)); h.position.set(sx * 0.48, 1.65, 0); h.rotation.z = -sx * 0.3; head.add(h);
    const ear = box(0.18, 0.4, 0.3, dark, sx * 0.88, 0.85, 0, head); ear.rotation.z = sx * 0.4;
  }
  const texC = tonhoFace(false), texO = tonhoFace(true);
  const faceMat = new THREE.MeshStandardMaterial({ map: texC, transparent: true, emissive: 0xffffff, emissiveMap: texC, emissiveIntensity: 0.35, roughness: 0.8 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), faceMat); face.position.set(0, 0.72, 0.78); head.add(face);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const glow = new THREE.PointLight(0xffe14a, 0, 4, 1.5); glow.position.set(0, 0.9, 1.6); head.add(glow);
  const tn = { root, body, head, arms, legs, face, glow };
  tn.mouth = (open) => { const t = open ? texO : texC; if (faceMat.map !== t) { faceMat.map = t; faceMat.emissiveMap = t; faceMat.needsUpdate = true; } };
  tn.pose = (t = 0, { sit = 0, wave = 0, talk = 0, lean = 0, reach = 0, hug = 0 } = {}) => {
    body.position.set(0, Math.sin(t * 2) * 0.03 - sit * 1.05, 0);
    body.rotation.set(lean * 0.35, 0, Math.sin(t * 0.9) * 0.025);
    head.rotation.set(-lean * 0.2, Math.sin(t * 0.6) * 0.1, Math.sin(t * 1.1) * 0.06);
    arms[0].rotation.set(0, 0, -0.12); arms[1].rotation.set(0, 0, 0.12);
    legs.forEach(l => l.rotation.set(-sit * Math.PI / 2, 0, 0));
    if (wave) { arms[1].rotation.set(0, 0, 2.5 + Math.sin(t * 8) * 0.3); }
    if (reach) { arms.forEach((a, k) => { a.rotation.x = -1.3 * reach + Math.sin(t * 4 + k) * 0.06; }); }
    if (hug) { arms.forEach((a, k) => { a.rotation.x = -1.0; a.rotation.z = (k ? -1 : 1) * 0.5; }); }
    tn.mouth(talk ? Math.sin(t * 14) > 0 : false);
  };
  tn.pose(0);
  return tn;
}

// deixa um personagem transparente (0 = sumiu, 1 = normal)
export function ghost(ch, a) {
  if (!ch._mats) { ch._mats = []; ch.root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.t0 = o.material.transparent; ch._mats.push(o.material); } }); }
  for (const m of ch._mats) { const tr = a < 0.999 || m.userData.t0; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = a; m.depthWrite = a > 0.97; }
}

// ---------- sala de jantar de manhã ----------
// Mesa no centro (topo y=1.63). Tonho atrás (z=-1.7, de frente pra +z), narrador na ponta direita (x=+2.4), mãe na ponta esquerda (x=-2.4).
// Parede do fundo z=-6 com porta em x=-3.8 (3,0 de altura) e janela em x=2.6.
function buildSalaJantar() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf6e6c8);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a6a4a, 1.5));
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.2); sun.position.set(5, 9, -2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -10; sc.right = 10; sc.top = 10; sc.bottom = -10; scene.add(sun);
  // chão de taco e paredes
  box(14, 0.2, 14, M(0xb07a4a), 0, -0.1, 0, scene);
  for (let x = -6.5; x < 7; x += 1.0) box(0.03, 0.01, 14, M(0x8a5a32), x, 0.005, 0, scene);
  const wallT = canvasTex(256, 256, (g) => { g.fillStyle = '#f7d98c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f1c96a'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 256); });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(5, 2);
  const wallM = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 });
  box(14, 6, 0.2, wallM, 0, 3, -6, scene); box(0.2, 6, 14, wallM, -6.5, 3, 0, scene); box(0.2, 6, 14, wallM, 6.5, 3, 0, scene);
  box(14, 0.4, 0.25, M(0xffffff), 0, 0.2, -5.85, scene);
  { const c = box(14, 0.2, 14, new THREE.MeshBasicMaterial({ color: 0xe9dcc0 }), 0, 6.1, 0, scene); c.castShadow = false; c.receiveShadow = false; }
  // porta (bem menor que o Tonho)
  const fr = M(0xffffff);
  box(1.6, 3.0, 0.12, M(0x2f6fb5), -3.8, 1.5, -5.85, scene);
  box(1.2, 0.9, 0.04, M(0x285e9a), -3.8, 2.2, -5.78, scene); box(1.2, 0.9, 0.04, M(0x285e9a), -3.8, 0.9, -5.78, scene);
  cyl(0.07, 0.07, 0.12, 0xd4af37, -3.2, 1.5, -5.74, scene).rotation.x = Math.PI / 2;
  box(0.14, 3.1, 0.3, fr, -4.66, 1.55, -5.85, scene); box(0.14, 3.1, 0.3, fr, -2.94, 1.55, -5.85, scene); box(1.86, 0.16, 0.3, fr, -3.8, 3.08, -5.85, scene);
  // janela com céu de manhã
  const skyM = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0xa8dcff, emissiveIntensity: 1.1 });
  box(2.4, 1.7, 0.05, skyM, 2.6, 3.0, -5.88, scene);
  box(2.6, 0.12, 0.3, fr, 2.6, 2.1, -5.85, scene); box(2.6, 0.12, 0.3, fr, 2.6, 3.9, -5.85, scene); box(0.12, 1.9, 0.3, fr, 1.35, 3.0, -5.85, scene); box(0.12, 1.9, 0.3, fr, 3.85, 3.0, -5.85, scene); box(0.08, 1.7, 0.1, fr, 2.6, 3.0, -5.8, scene);
  for (const sx of [1.0, 4.2]) box(0.6, 2.4, 0.1, M(0xd8504a), sx, 2.9, -5.75, scene);
  // quadros: desenho de criança com o Tonho
  const drawT = canvasTex(256, 200, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 200); g.fillStyle = '#7b3fc4'; g.fillRect(40, 40, 70, 130); g.fillStyle = '#ffe14a'; g.beginPath(); g.arc(60, 70, 10, 0, 7); g.arc(90, 70, 10, 0, 7); g.fill(); g.fillStyle = '#2e7dd7'; g.fillRect(160, 110, 40, 60); g.fillStyle = '#f5c518'; g.beginPath(); g.arc(180, 95, 18, 0, 7); g.fill(); g.strokeStyle = '#e33'; g.lineWidth = 6; g.beginPath(); g.moveTo(110, 120); g.lineTo(160, 130); g.stroke(); });
  box(1.3, 1.05, 0.06, M(0x8a5a32), -1.2, 3.6, -5.88, scene);
  const dr = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.9), new THREE.MeshStandardMaterial({ map: drawT, roughness: 0.9 })); dr.position.set(-1.2, 3.6, -5.84); scene.add(dr);
  // aparador
  box(3.0, 1.3, 0.9, M(0x8a5a35), -6.0, 0.65, -2.0, scene).rotation.y = Math.PI / 2;
  // mesa
  const table = new THREE.Group(); scene.add(table);
  box(4.0, 0.15, 2.4, M(0xffffff), 0, 1.55, 0, table);
  for (const [x, z] of [[-1.8, -1.0], [1.8, -1.0], [-1.8, 1.0], [1.8, 1.0]]) box(0.14, 1.5, 0.14, M(0x6b4423), x, 0.75, z, table);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.4), new THREE.MeshStandardMaterial({ map: canvasTex(256, 160, (g) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) { g.fillStyle = (i + j) % 2 ? '#2f8f5a' : '#fff'; g.fillRect(i * 16, j * 16, 16, 16); } }) }));
  cloth.rotation.x = -Math.PI / 2; cloth.position.y = 1.635; cloth.receiveShadow = true; table.add(cloth);
  const TOP = 1.64;
  const plate = (r, x, z) => { const g = new THREE.Group(); g.position.set(x, TOP, z); table.add(g); cyl(r, r * 0.8, 0.06, M(0xffffff, { roughness: 0.3 }), 0, 0.03, 0, g, 28); cyl(r * 0.75, r * 0.75, 0.01, M(0xeaf2ff), 0, 0.065, 0, g, 28); return g; };
  // prato do Tonho: montanha de comida
  const pT = plate(0.62, 0, -0.55);
  for (let k = 0; k < 7; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), M(k % 2 ? 0xf2efe4 : 0x5a2e14)); s.scale.y = 0.65; s.position.set(Math.cos(k * 0.9) * 0.28, 0.16 + (k > 4 ? 0.2 : 0), Math.sin(k * 0.9) * 0.24); pT.add(s); }
  const leg = new THREE.Group(); leg.position.set(0.05, 0.55, 0); leg.rotation.z = 0.5; pT.add(leg); cyl(0.13, 0.17, 0.4, 0xb5651d, 0, 0.1, 0, leg); cyl(0.04, 0.04, 0.25, 0xffffff, 0, -0.2, 0, leg);
  for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), M(0xff8c2a)); s.position.set(-0.3 + k * 0.25, 0.42, 0.25); pT.add(s); }
  // prato do narrador: quase nada
  const pN = plate(0.34, 1.35, 0.1);
  const pea = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M(0x6abf3a)); pea.position.set(0.05, 0.1, 0); pN.add(pea);
  const pea2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M(0x6abf3a)); pea2.position.set(-0.07, 0.1, 0.06); pN.add(pea2);
  const pM = plate(0.36, -1.35, 0.1);
  const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), M(0xf2efe4)); s1.scale.y = 0.6; s1.position.set(0, 0.1, 0); pM.add(s1);
  // copos e jarra
  cyl(0.09, 0.08, 0.3, new THREE.MeshStandardMaterial({ color: 0xffa64a, transparent: true, opacity: 0.85 }), 1.2, TOP + 0.15, -0.35, table);
  const big = cyl(0.22, 0.2, 0.55, new THREE.MeshStandardMaterial({ color: 0xffa64a, transparent: true, opacity: 0.85 }), -0.75, TOP + 0.27, -0.75, table);
  // cadeiras
  const chair = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(1.0, 0.12, 1.0, M(0x8a5a35), 0, 1.0, 0, g); for (const [a, b] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) box(0.1, 1.0, 0.1, M(0x6b4423), a, 0.5, b, g); box(1.0, 1.3, 0.1, M(0x8a5a35), 0, 1.7, -0.46, g); return g; };
  const chairN = chair(2.55, 0.1, -Math.PI / 2), chairM = chair(-2.55, 0.1, Math.PI / 2);
  // lustre
  cyl(0.02, 0.02, 1.4, 0x333333, 0, 5.4, 0, scene);
  cyl(0.25, 0.7, 0.5, new THREE.MeshStandardMaterial({ color: 0xf4d03f, emissive: 0xffc860, emissiveIntensity: 0.7 }), 0, 4.5, 0, scene);
  const lamp = new THREE.PointLight(0xffd9a0, 14, 12, 1.3); lamp.position.set(0, 4.2, 0.4); lamp.castShadow = true; scene.add(lamp);
  // luz do susto (roxa)
  const scare = new THREE.PointLight(0xb066ff, 0, 8, 1.3); scare.position.set(0, 4.5, 2.5); scene.add(scare);
  // elenco
  const narrator = CAST.narrator(); const mom = CAST.mom(); mom.setFace('smile');
  const tonho = makeTonho();
  scene.add(narrator.root, mom.root, tonho.root);
  return { scene, narrator, mom, tonho, table, chairN, chairM, pT, pN, pM, sun, lamp, scare, skyM, TOP };
}

export const BUILDERS = { salaJantar: buildSalaJantar };
