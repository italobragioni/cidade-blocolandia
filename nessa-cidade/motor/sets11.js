import * as THREE from 'three';
import { M, box, cyl, canvasTex, makeChar, makeHouse, makeFence, lightNight, addMoon, skyTex } from './world.js';
import { CAST } from './sets.js';

// ---------- a Árvore: pinheiro de Natal que é monstro ----------
// Origem no chão, de frente pra +z. Altura ~5,2. Bolinhas com olho do lado de trás (viram pra frente com eyes=1).
function mouthTex() {
  return canvasTex(256, 160, (g) => {
    g.fillStyle = '#1a0306'; g.beginPath(); g.ellipse(128, 80, 122, 74, 0, 0, 7); g.fill();
    g.fillStyle = '#a3142a'; g.beginPath(); g.ellipse(128, 128, 60, 20, 0, 0, 7); g.fill();
    g.fillStyle = '#fffbe8';
    for (let i = 0; i < 9; i++) { const x = 22 + i * 26.5, y = 14 + Math.abs(i - 4) * 5; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.lineTo(x, y + 40); g.fill(); }
    for (let i = 0; i < 8; i++) { const x = 36 + i * 26.5, y = 148 - Math.abs(i - 3.5) * 6; g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x + 11, y); g.lineTo(x, y - 34); g.fill(); }
  });
}
function eyeTex(iris = '#ffd21a') {
  return canvasTex(128, 128, (g) => {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
    g.fillStyle = iris; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(64, 64, 9, 32, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(80, 46, 9, 0, 7); g.fill();
  });
}
export function makeArvore() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const green = M(0x1f7a3a, { roughness: 0.85, flatShading: true }), green2 = M(0x2e9a4a, { roughness: 0.85, flatShading: true });
  const trunk = cyl(0.32, 0.38, 0.9, M(0x6b4423), 0, 0.45, 0, body, 10);
  const tiers = [[2.0, 1.7, 1.35], [1.65, 1.6, 2.35], [1.25, 1.5, 3.3], [0.85, 1.3, 4.15]]; // raio, altura, centro y
  const cones = tiers.map(([r, h, y], k) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), k % 2 ? green2 : green); c.position.y = y; body.add(c); return c; });
  const rAt = (y) => { let best = 0; for (const [r, h, cy] of tiers) { const v = (cy + h / 2 - y) / h; if (v >= 0 && v <= 1) best = Math.max(best, r * v); } return best; };
  // estrela
  const star = new THREE.Group(); star.position.set(0, 4.95, 0); body.add(star);
  const sm = new THREE.MeshStandardMaterial({ color: 0xffd21a, emissive: 0xffb000, emissiveIntensity: 0.9 });
  for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 4), sm); p.rotation.z = (k / 5) * Math.PI * 2; p.translateY(0.2); star.add(p); }
  // bolinhas com olho
  const eTex = eyeTex(), eTex2 = eyeTex('#ff3a2a');
  const balls = [];
  const cols = [0xd61f2c, 0xe8b10c, 0x1f5fd6, 0xd61f2c, 0xc2c7d0, 0xe8b10c, 0x1f5fd6, 0xd61f2c, 0xe8b10c, 0xc2c7d0, 0x1f5fd6, 0xd61f2c];
  const spots = [[-1.15, 1.05], [1.15, 1.2], [-1.45, 0.85], [-0.5, 2.25], [0.5, 2.3], [-1.2, 1.5], [1.2, 1.7], [-0.35, 2.95], [0.45, 3.0], [0.0, 3.75], [-0.8, 2.55], [0.85, 2.6]];
  spots.forEach(([x, y], k) => {
    const r = rAt(y); const zz = Math.sqrt(Math.max(0.01, r * r - x * x)) * 0.92;
    const g = new THREE.Group(); g.position.set(x, y - 0.15, zz + 0.12); body.add(g);
    const big = k === 3 || k === 4; const rad = big ? 0.27 : 0.18;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(rad, 18, 14), M(cols[k], { roughness: 0.25, metalness: 0.4 })); g.add(ball);
    cyl(0.05, 0.05, 0.08, 0xd4af37, 0, rad + 0.02, 0, g, 8);
    const eye = new THREE.Mesh(new THREE.CircleGeometry(rad * 0.72, 24), new THREE.MeshStandardMaterial({ map: big ? eTex2 : eTex, emissive: 0xffffff, emissiveMap: big ? eTex2 : eTex, emissiveIntensity: 0.55 }));
    eye.position.z = rad * 1.01; eye.scale.z = 1; const eg = new THREE.Group(); eg.add(eye); g.add(eg);
    // olho começa virado pra trás
    balls.push({ g, eg, eye, k, base: (k * 1.7) % 6.28 });
  });
  // olhões da revelação (ficam escondidos no meio dos galhos até eyes>0.5)
  // pisca-pisca
  const bulbs = []; const bc = [0xff3030, 0x30ff60, 0x3080ff, 0xffe030, 0xff40ff];
  for (let i = 0; i < 34; i++) {
    const a = i * 0.95, y = 0.75 + i * 0.12; const r = rAt(y) + 0.04; if (r < 0.1) continue;
    const m = new THREE.MeshStandardMaterial({ color: bc[i % 5], emissive: bc[i % 5], emissiveIntensity: 0 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), m); b.position.set(Math.sin(a) * r, y, Math.cos(a) * r); body.add(b); bulbs.push(m);
  }
  // boca (no 2º andar, inclinada como o cone)
  const mt = mouthTex();
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), new THREE.MeshStandardMaterial({ map: mt, transparent: true, roughness: 0.6, emissive: 0x330000, emissiveIntensity: 0.4 }));
  const mg = new THREE.Group(); mg.position.set(0, 1.2, rAt(1.2) + 0.1); mg.rotation.x = -Math.atan(2.0 / 1.7) * 0.8; mg.add(mouth); body.add(mg);
  // braços-galho
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sx * 1.1, 2.3, 0.2); body.add(a); arms.push(a);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.0, 7), green); c.rotation.z = sx * Math.PI / 2; c.position.x = sx * 1.0; a.add(c);
    for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.4, 5), M(0x4a2a12)); f.rotation.z = sx * Math.PI / 2; f.position.set(sx * 2.05, -0.12 + k * 0.12, 0.05); a.add(f); }
  }
  const glow = new THREE.PointLight(0xff3a20, 0, 6, 1.4); glow.position.set(0, 2.4, 1.8); body.add(glow);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const A = { root, body, balls, bulbs, mouth, mg, arms, glow, star, face: mg };
  // eyes: 0 = olhos virados pra trás, 1 = todos olhando pra frente; blink 0..1; mouth 0..1; lights 0..1; lean; reach 0..1
  A.pose = (t = 0, { eyes = 0, blink = 0, mouth: mo = 0, lights = 0, lean = 0, reach = 0, breathe = 0.3, shiver = 0 } = {}) => {
    const br = Math.sin(t * 2.2) * 0.03 * breathe;
    body.scale.set(1 + br, 1 - br * 0.5, 1 + br);
    body.rotation.set(lean * 0.35, 0, Math.sin(t * 40) * 0.012 * shiver);
    for (const b of balls) {
      const e = Math.max(0, Math.min(1, eyes * 1.4 - (b.k % 4) * 0.12));
      b.eg.rotation.y = Math.PI * (1 - e) + Math.sin(t * 1.3 + b.base) * 0.15 * e;
      b.eg.scale.y = 1 - 0.92 * blink;
      b.g.rotation.z = Math.sin(t * 1.6 + b.base) * 0.12;
    }
    bulbs.forEach((m, i) => { m.emissiveIntensity = lights * (Math.sin(t * 6 + i * 1.3) > -0.2 ? 2.2 : 0.2); });
    mouth.visible = mo > 0.02; mg.scale.set(0.6 + 0.4 * mo, Math.max(0.05, mo), 1);
    arms.forEach((a, k) => { const s = k ? 1 : -1; a.rotation.set(-1.0 * reach, 0, s * (-0.9 + 1.2 * reach) + Math.sin(t * 3 + k) * 0.05); });
    star.rotation.z = Math.sin(t * 1.5) * 0.15; star.children.forEach(c => c.material.emissiveIntensity = 0.9);
  };
  A.pose(0);
  return A;
}

function chainLinks(parent, from, to, n, mat) {
  const links = []; const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  for (let i = 0; i <= n; i++) {
    const p = a.clone().lerp(b, i / n); p.y -= Math.sin((i / n) * Math.PI) * 0.15;
    const l = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 6, 12), mat); l.position.copy(p);
    l.lookAt(b); l.rotateY(Math.PI / 2); if (i % 2) l.rotateX(Math.PI / 2); l.castShadow = true; parent.add(l); links.push(l);
  }
  return links;
}
function makeRain(scene, cx, cz, w) {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xaac4ff, transparent: true, opacity: 0.45 });
  const drops = [];
  for (let i = 0; i < 380; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.55, 0.018), m); d.userData = { x: cx + (Math.random() - 0.5) * w, z: cz + (Math.random() - 0.5) * w, o: Math.random() * 9 }; g.add(d); drops.push(d); }
  scene.add(g); g.visible = false;
  g.update = (t) => { for (const d of drops) { const y = 9 - ((t * 14 + d.userData.o * 3) % 9.5); d.position.set(d.userData.x, y, d.userData.z); } };
  return g;
}
const dadChar = () => {
  const d = makeChar({ shirt: 0x2e7d32, pants: 0x37474f, hair: 0x3a2412, hairStyle: 'short', face: 'scared' });
  for (const a of [d.armL, d.armR]) box(0.62, 0.48, 0.62, M(0xc62828), 0, -1.0, 0, a); // luvas grossas
  return d;
};

// ---------- quintal de noite ----------
// Casa ao fundo (parede z=-4), porta em x=-2; árvore em (2.2,0,0.5) presa por corrente numa estaca em (3.6,0,1.8).
function buildQuintal() {
  const scene = new THREE.Scene();
  lightNight(scene); addMoon(scene, [-25, 30, -50], 3.5);
  const hemi = scene.children.find(o => o.isHemisphereLight);
  box(40, 0.2, 40, M(0x2f6b34), 0, -0.1, 0, scene);
  for (let i = 0; i < 160; i++) { const b = box(0.05, 0.18, 0.05, M(0x3d8a3f), (Math.random() - 0.5) * 16, 0.08, (Math.random() - 0.5) * 14, scene); b.castShadow = false; }
  // casa
  const wall = M(0xf2dfc0);
  box(14, 6, 0.3, wall, 0, 3, -4, scene);
  box(15, 0.5, 2, M(0xa63a2a), 0, 6.1, -3.6, scene);
  box(1.6, 3.0, 0.1, M(0x7d3c98), -2.2, 1.5, -3.82, scene); cyl(0.07, 0.07, 0.1, 0xd4af37, -1.65, 1.5, -3.75, scene).rotation.x = Math.PI / 2;
  const winM = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb84a, emissiveIntensity: 1.2 });
  for (const x of [1.2, 4.6]) { box(1.8, 1.4, 0.05, winM, x, 3.1, -3.83, scene); box(2.0, 0.12, 0.2, M(0xffffff), x, 2.35, -3.8, scene); box(0.1, 1.4, 0.1, M(0xffffff), x, 3.1, -3.79, scene); }
  const porch = new THREE.PointLight(0xffc070, 18, 12, 1.3); porch.position.set(-2.2, 3.6, -2.8); porch.castShadow = true; scene.add(porch);
  cyl(0.15, 0.15, 0.3, new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffc060, emissiveIntensity: 1.5 }), -2.2, 3.4, -3.7, scene);
  // cerca
  for (let x = -7; x <= 7; x += 0.7) { box(0.25, 1.4, 0.08, M(0xf4f4f4), x, 0.7, 4.5, scene); }
  box(14.5, 0.12, 0.08, M(0xf4f4f4), 0, 1.0, 4.47, scene);
  for (let z = -4; z <= 4.5; z += 0.7) { box(0.08, 1.4, 0.25, M(0xf4f4f4), 6.8, 0.7, z, scene); box(0.08, 1.4, 0.25, M(0xf4f4f4), -6.8, 0.7, z, scene); }
  // árvore e corrente
  const arvore = makeArvore(); arvore.root.position.set(2.2, 0, 0.5); scene.add(arvore.root);
  const stake = cyl(0.07, 0.07, 0.9, M(0x555a60, { metalness: 0.6, roughness: 0.4 }), 4.2, 0.35, 2.6, scene, 8);
  cyl(0.13, 0.13, 0.06, M(0x555a60, { metalness: 0.6 }), 4.2, 0.8, 2.6, scene, 12);
  const chainM = M(0x8d939a, { metalness: 0.8, roughness: 0.35 });
  const chain = new THREE.Group(); scene.add(chain);
  chainLinks(chain, [2.2 + 0.42, 0.55, 0.5 + 0.1], [4.2, 0.75, 2.6], 20, chainM);
  // volta da corrente no tronco
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const l = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 6, 12), chainM); l.position.set(2.2 + Math.sin(a) * 0.42, 0.55, 0.5 + Math.cos(a) * 0.42); l.rotation.y = a + (i % 2 ? Math.PI / 2 : 0); chain.add(l); }
  // corrente solta (final): só da estaca até o chão, arrebentada
  const loose = new THREE.Group(); scene.add(loose); loose.visible = false;
  chainLinks(loose, [4.2, 0.75, 2.6], [3.3, 0.06, 1.7], 12, chainM);
  // prato de biscoito
  const plate = new THREE.Group(); plate.position.set(3.0, 0, 2.9); scene.add(plate);
  cyl(0.42, 0.36, 0.05, M(0xffffff, { roughness: 0.3 }), 0, 0.03, 0, plate, 24);
  const cookies = new THREE.Group(); plate.add(cookies);
  for (let k = 0; k < 6; k++) { const c = cyl(0.13, 0.13, 0.04, M(0xc98a3c), Math.cos(k) * 0.2, 0.08 + (k > 3 ? 0.04 : 0), Math.sin(k) * 0.2, cookies, 14); for (let j = 0; j < 3; j++) { const ch = box(0.03, 0.02, 0.03, 0x3a1d0a, 0, 0.02, 0, c); ch.position.set((j - 1) * 0.06, 0.025, ((j * 7) % 3 - 1) * 0.05); } }
  const crumbs = new THREE.Group(); plate.add(crumbs); crumbs.visible = false;
  for (let k = 0; k < 22; k++) box(0.03 + Math.random() * 0.03, 0.02, 0.03 + Math.random() * 0.03, 0xc98a3c, (Math.random() - 0.5) * 0.55, 0.065, (Math.random() - 0.5) * 0.55, crumbs);
  // caixa de enfeites
  const caixa = box(0.8, 0.45, 0.6, M(0xc62828), 0.6, 0.22, 1.6, scene); box(0.82, 0.08, 0.15, M(0xffd21a), 0.6, 0.46, 1.6, scene);
  const rain = makeRain(scene, 2, 1.5, 12);
  const sun = scene.children.find(o => o.isDirectionalLight);
  const narrator = CAST.narrator(); const mom = CAST.mom(); const dad = dadChar();
  scene.add(narrator.root, mom.root, dad.root);
  const night = scene.background, dayBg = skyTex(false);
  const S = { scene, arvore, chain, loose, plate, cookies, crumbs, rain, narrator, mom, dad, porch, winM, hemi, sun, caixa };
  S.setDay = (d) => {
    scene.background = d ? dayBg : night; scene.fog.color.set(d ? 0xcfe8ff : 0x0b1030);
    hemi.intensity = d ? 2.4 : 1.3; hemi.color.set(d ? 0xffffff : 0x5a6aaa); sun.intensity = d ? 2.6 : 0.9; sun.color.set(d ? 0xfff2d8 : 0x9fb4ff);
    porch.intensity = d ? 0 : 18; winM.emissiveIntensity = d ? 0.1 : 1.2;
  };
  return S;
}

// ---------- sala de madrugada ----------
// Sofá encostado na parede da direita (x=+4.2, de frente pra -x). Árvore no balde em (-1.2,0,-2.4). Janela com chuva no fundo (z=-5).
function buildSalaNatal() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0c0f22);
  const hemi = new THREE.HemisphereLight(0x6a78c0, 0x22202e, 1.1); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0x9fb4ff, 1.0); moon.position.set(-2, 7, -9); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  const sc = moon.shadow.camera; sc.left = -10; sc.right = 10; sc.top = 10; sc.bottom = -10; scene.add(moon);
  box(14, 0.2, 12, M(0x8a5a3a), 0, -0.1, 0, scene);
  for (let x = -6.5; x < 7; x += 1.0) box(0.03, 0.01, 12, M(0x6a4228), x, 0.005, 0, scene);
  const wallT = canvasTex(256, 256, (g) => { g.fillStyle = '#9fc7b0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8bb79e'; for (let y = 0; y < 256; y += 64) for (let x = (y / 64) % 2 * 32; x < 256; x += 64) { g.beginPath(); g.arc(x + 16, y + 16, 8, 0, 7); g.fill(); } });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(5, 2);
  const wm = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 });
  box(14, 6, 0.2, wm, 0, 3, -5, scene); box(0.2, 6, 12, wm, -6.5, 3, 0, scene); box(0.2, 6, 12, wm, 6.0, 3, 0, scene);
  { const c = box(14, 0.2, 12, new THREE.MeshBasicMaterial({ color: 0x1a1d2e }), 0, 6.1, 0, scene); c.castShadow = false; }
  // janela com chuva
  const winT = canvasTex(128, 128, (g) => { g.fillStyle = '#1b2550'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(180,200,255,0.5)'; g.lineWidth = 1.5; for (let i = 0; i < 70; i++) { const x = Math.random() * 128, y = Math.random() * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 10); g.stroke(); } });
  box(2.6, 2.0, 0.05, new THREE.MeshStandardMaterial({ map: winT, emissive: 0x334488, emissiveIntensity: 0.6 }), 2.0, 3.1, -4.88, scene);
  const fr = M(0xffffff); box(2.8, 0.14, 0.25, fr, 2.0, 2.05, -4.85, scene); box(2.8, 0.14, 0.25, fr, 2.0, 4.15, -4.85, scene); box(0.14, 2.2, 0.25, fr, 0.65, 3.1, -4.85, scene); box(0.14, 2.2, 0.25, fr, 3.35, 3.1, -4.85, scene); box(0.08, 2.0, 0.1, fr, 2.0, 3.1, -4.82, scene);
  // tapete
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), M(0x8e2b3a)); rug.rotation.x = -Math.PI / 2; rug.position.set(0.8, 0.012, -0.6); rug.receiveShadow = true; scene.add(rug);
  // sofá
  const sofa = new THREE.Group(); sofa.position.set(4.4, 0, -0.6); sofa.rotation.y = -Math.PI / 2; scene.add(sofa);
  const sm = M(0x3d5aa8); box(3.6, 0.7, 1.4, sm, 0, 0.55, 0, sofa); box(3.6, 1.3, 0.35, sm, 0, 1.2, -0.6, sofa); box(0.35, 1.0, 1.4, sm, -1.8, 0.9, 0, sofa); box(0.35, 1.0, 1.4, sm, 1.8, 0.9, 0, sofa);
  box(1.0, 0.6, 0.25, M(0xf2c94c), 1.1, 1.15, -0.3, sofa); // almofada
  const blanket = box(1.6, 0.12, 1.2, M(0xd35454), -0.4, 0.95, 0.05, sofa);
  // balde e árvore
  const arvore = makeArvore(); arvore.root.position.set(-1.2, 0.55, -2.4); scene.add(arvore.root);
  const bucket = cyl(0.75, 0.6, 0.8, M(0xb71c1c), -1.2, 0.4, -2.4, scene, 16); cyl(0.77, 0.77, 0.08, M(0xffd21a), -1.2, 0.78, -2.4, scene, 16);
  // presentes
  [[0.1, -1.5, 0x2e7d32], [-2.3, -1.6, 0x1f5fd6], [-0.4, -1.1, 0xe8b10c]].forEach(([x, z, c], k) => { const s = 0.45 + k * 0.1; box(s, s, s, M(c), x, s / 2, z, scene); box(s + 0.02, 0.08, s * 0.25, M(0xffffff), x, s, z, scene); });
  // poça e folhas no chão (ele arrastou na chuva)
  for (let k = 0; k < 8; k++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.2 + k * 0.03, 12), new THREE.MeshStandardMaterial({ color: 0x3a4a7a, roughness: 0.1, metalness: 0.3 })); p.rotation.x = -Math.PI / 2; p.position.set(-0.6 + k * 0.5, 0.014, -1.8 + k * 0.5); scene.add(p); }
  const treeLight = new THREE.PointLight(0xffd080, 0, 9, 1.3); treeLight.position.set(-1.2, 3.0, -1.2); scene.add(treeLight);
  const narrator = CAST.narrator(); scene.add(narrator.root);
  return { scene, arvore, narrator, sofa, blanket, treeLight, hemi, moon, bucket };
}

export const BUILDERS = { quintal: buildQuintal, salaNatal: buildSalaNatal };
