import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar } from './world.js';
import { CAST, buildBedroom } from './sets.js';

// ---------- o Seu Armário (monstro que mora no guarda-roupa) ----------
function armarioFace(open) {
  return canvasTex(320, 280, (g) => {
    g.fillStyle = '#6e6578'; g.fillRect(0, 0, 320, 280);
    for (let i = 0; i < 600; i++) { const c = 90 + Math.random() * 40; g.fillStyle = `rgba(${c},${c - 12},${c + 14},0.35)`; g.fillRect(Math.random() * 320, Math.random() * 280, 2 + Math.random() * 5, 2 + Math.random() * 5); }
    // muitos olhos amarelos, de tamanhos diferentes
    const eyes = [[95, 95, 34], [225, 95, 34], [160, 52, 22], [40, 60, 16], [282, 62, 16], [160, 125, 14], [55, 150, 12], [268, 148, 12]];
    for (const [x, y, r] of eyes) {
      g.fillStyle = 'rgba(20,10,25,0.8)'; g.beginPath(); g.ellipse(x, y, r * 1.35, r * 1.2, 0, 0, 7); g.fill();
      g.fillStyle = '#ffd21a'; g.beginPath(); g.ellipse(x, y, r, r * 0.85, 0, 0, 7); g.fill();
      g.fillStyle = '#120806'; g.beginPath(); g.ellipse(x, y, r * 0.22, r * 0.75, 0, 0, 7); g.fill();
    }
    if (!open) {
      g.fillStyle = '#1a0306'; g.beginPath(); g.moveTo(30, 195); g.quadraticCurveTo(160, 275, 290, 195); g.quadraticCurveTo(160, 238, 30, 195); g.fill();
      g.fillStyle = '#f4efd8'; for (let i = 0; i < 18; i++) { const x = 45 + i * 13.5; const y = 203 + Math.sin((i / 17) * Math.PI) * 26; g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.lineTo(x, y + 14); g.fill(); }
    } else {
      g.fillStyle = '#1a0306'; g.beginPath(); g.ellipse(160, 215, 110, 58, 0, 0, 7); g.fill();
      g.fillStyle = '#5a0b12'; g.beginPath(); g.ellipse(160, 240, 60, 22, 0, 0, 7); g.fill();
      g.fillStyle = '#f4efd8';
      for (let i = 0; i < 14; i++) { const a = Math.PI + (i + 0.5) / 14 * Math.PI; const x = 160 + Math.cos(a) * 100, y = 215 + Math.sin(a) * 50; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.lineTo(x, y + 20); g.fill(); }
      for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI; const x = 160 + Math.cos(a) * 96, y = 215 + Math.sin(a) * 48; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.lineTo(x, y - 18); g.fill(); }
    }
  });
}

export function makeSeuArmario() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const skin = M(0x4a4452, { roughness: 1 }), coat = M(0x5a3d28, { roughness: 0.9 }), pants = M(0x2b2433);
  const legs = [];
  for (const sx of [-0.35, 0.35]) {
    const thigh = new THREE.Group(); thigh.position.set(sx, 2.4, 0); body.add(thigh);
    box(0.42, 1.25, 0.45, pants, 0, -0.6, 0, thigh);
    const shin = new THREE.Group(); shin.position.set(0, -1.2, 0); thigh.add(shin);
    box(0.28, 1.15, 0.28, skin, 0, -0.58, 0, shin); box(0.42, 0.14, 0.9, skin, 0, -1.15, 0.22, shin);
    legs.push({ thigh, shin });
  }
  const torso = new THREE.Group(); torso.position.set(0, 2.4, 0); body.add(torso);
  box(1.3, 1.9, 0.8, coat, 0, 0.95, 0, torso);
  box(1.42, 0.9, 0.86, coat, 0, -0.25, 0, torso); // aba do casaco
  for (let i = 0; i < 4; i++) cyl(0.06, 0.06, 0.04, 0xc9a227, 0.12, 1.5 - i * 0.42, 0.42, torso).rotation.x = Math.PI / 2;
  const scarf = box(1.36, 0.28, 0.88, M(0xb83a3a), 0, 1.82, 0, torso);
  for (let i = 0; i < 3; i++) box(1.37, 0.06, 0.89, 0xf1e3c4, 0, 1.74 + i * 0.08, 0, torso);
  const neck = new THREE.Group(); neck.position.set(0, 1.9, 0); torso.add(neck);
  box(0.32, 0.4, 0.32, skin, 0, 0.18, 0, neck);
  const head = new THREE.Group(); head.position.set(0, 0.35, 0); neck.add(head);
  box(1.55, 1.3, 1.1, M(0x6e6578, { roughness: 1 }), 0, 0.65, 0, head);
  const faceC = armarioFace(false), faceO = armarioFace(true);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceC, roughness: 1, emissive: 0xffffff, emissiveMap: faceC, emissiveIntensity: 0.3 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.53, 1.28), faceMat); face.position.set(0, 0.65, 0.556); head.add(face);
  // cabide de arame espetado na cabeça
  const wire = M(0xb0b4b8, { metalness: 0.7, roughness: 0.3 });
  const hg = new THREE.Group(); hg.position.set(0.25, 1.3, 0); hg.rotation.z = -0.25; head.add(hg);
  cyl(0.025, 0.025, 1.0, wire, 0, 0.12, 0, hg).rotation.z = Math.PI / 2;
  const l1 = cyl(0.025, 0.025, 0.62, wire, -0.26, 0.28, 0, hg); l1.rotation.z = -1.05;
  const l2 = cyl(0.025, 0.025, 0.62, wire, 0.26, 0.28, 0, hg); l2.rotation.z = 1.05;
  cyl(0.025, 0.025, 0.25, wire, 0, 0.55, 0, hg);
  // cabelo ralo
  for (let i = 0; i < 7; i++) { const s = box(0.07, 0.4 + Math.random() * 0.3, 0.07, 0x111111, -0.55 + i * 0.18, 1.35, -0.2 + Math.random() * 0.4, head); s.rotation.z = (Math.random() - 0.5) * 0.8; }
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sx * 0.82, 1.7, 0); torso.add(a);
    box(0.42, 1.2, 0.48, coat, 0, -0.45, 0, a);
    const fore = new THREE.Group(); fore.position.set(0, -1.05, 0); a.add(fore);
    box(0.2, 1.6, 0.2, skin, 0, -0.8, 0, fore);
    const hand = new THREE.Group(); hand.position.set(0, -1.6, 0); fore.add(hand);
    box(0.4, 0.3, 0.16, skin, 0, -0.1, 0, hand);
    for (let f = 0; f < 4; f++) { const fi = box(0.06, 0.85, 0.06, skin, (f - 1.5) * 0.11, -0.6, 0.02, hand); fi.rotation.z = (f - 1.5) * 0.08; }
    a.userData.fore = fore; arms.push(a);
  }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  root.scale.setScalar(0.9);
  const m = { root, body, torso, neck, head, face, arms, legs };
  m.setOpen = (o) => { faceMat.map = faceMat.emissiveMap = o ? faceO : faceC; faceMat.needsUpdate = true; };
  // rise: 0 agachado -> 1 em pé; lean: inclina pra frente; reach: braço direito; reachL: braço esquerdo; tilt: cabeça de lado
  m.pose = (t = 0, { rise = 1, lean = 0, reach = 0, reachL = 0, open = false, tilt = 0, twitch = 0, look = 0 } = {}) => {
    const r = Math.max(0, Math.min(1, rise)); const a = 1.15 * (1 - r);
    body.position.set(0, -2.4 * (1 - Math.cos(a)), -0.35 * (1 - r));
    legs.forEach(({ thigh, shin }) => { thigh.rotation.set(-a, 0, 0); shin.rotation.set(2 * a, 0, 0); });
    const tl = 0.5 * (1 - r) + lean;
    torso.rotation.set(tl, 0, Math.sin(t * 0.9) * 0.03);
    neck.rotation.set(-tl * 0.85 + look, 0, 0);
    head.rotation.set(0, Math.sin(t * 0.5) * 0.05, tilt + Math.sin(t * 23) * 0.04 * twitch);
    arms.forEach((ar, k) => { ar.rotation.set(0, 0, (k ? -1 : 1) * 0.08); ar.userData.fore.rotation.set(-0.2, 0, 0); });
    if (reach) { const ar = arms[1]; ar.rotation.x = -1.3 * reach - tl; ar.rotation.z = 0.2 * reach; ar.userData.fore.rotation.x = -0.2 * reach; }
    if (reachL) { const ar = arms[0]; ar.rotation.x = -1.3 * reachL - tl; ar.rotation.z = -0.2 * reachL; ar.userData.fore.rotation.x = -0.2 * reachL; }
    m.setOpen(open);
  };
  m.pose(0);
  return m;
}

// ---------- guarda-roupa com duas portas ----------
function makeWardrobe() {
  const g = new THREE.Group();
  const wood = M(0x6b4226, { roughness: 0.75 }), dark = M(0x3d2414), inside = M(0x0b0709, { roughness: 1 });
  box(2.6, 4.6, 0.1, inside, 0, 2.3, -0.65, g);
  box(0.12, 4.6, 1.4, wood, -1.25, 2.3, 0, g); box(0.12, 4.6, 1.4, wood, 1.25, 2.3, 0, g);
  box(2.62, 0.16, 1.42, wood, 0, 4.55, 0, g); box(2.6, 0.3, 1.4, wood, 0, 0.15, 0, g);
  box(2.9, 0.22, 1.6, dark, 0, 4.72, 0.05, g); box(2.8, 0.12, 1.55, dark, 0, 0.32, 0.05, g);
  box(2.4, 4.0, 0.05, inside, 0, 2.4, -0.55, g); // fundo escuro
  cyl(0.04, 0.04, 2.4, M(0x888888, { metalness: 0.6 }), 0, 3.9, -0.1, g).rotation.z = Math.PI / 2; // varão
  const doors = [];
  for (const side of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(side * 1.3, 0, 0.7); g.add(p);
    const d = box(1.28, 4.15, 0.1, wood, -side * 0.64, 2.43, 0, p);
    box(1.0, 1.6, 0.04, dark, -side * 0.64, 3.35, 0.06, p); box(1.0, 1.6, 0.04, dark, -side * 0.64, 1.45, 0.06, p);
    const knob = cyl(0.07, 0.07, 0.12, 0xd4af37, -side * 1.12, 2.4, 0.1, p); knob.rotation.x = Math.PI / 2;
    doors.push(p);
  }
  const sign = textPlane('', 0.95, 0.5, { bg: '#fffbe6', fg: '#1f4fbf', size: 0.8, lines: ['SEU', 'ARMÁRIO'] }); sign.position.set(0.64, 3.3, 0.085); sign.rotation.z = 0.06; doors[0].add(sign);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // portas: 0 = esquerda, 1 = direita; open(a) abre as duas (rad), jitter = tremor
  g.userData.open = (aL, aR = aL) => { doors[0].rotation.y = -aL; doors[1].rotation.y = aR; };
  g.userData.doors = doors;
  return g;
}

// ---------- quarto com o guarda-roupa ----------
function buildQuartoArmario() {
  const S = buildBedroom(false);
  const { scene } = S;
  S.chair.visible = false; S.broom.visible = false; S.creature.root.visible = false;
  const W = makeWardrobe(); W.position.set(4.18, 0, -1.6); W.rotation.y = -Math.PI / 2; scene.add(W);
  const mon = makeSeuArmario(); scene.add(mon.root);
  const dad = makeChar({ shirt: 0x2e7d5b, pants: 0x1f3d32, hair: 0x2a1a10, hairStyle: 'short', face: 'angry', extra: (ch) => { box(0.5, 0.1, 0.06, 0x2a1a10, 0, 0.27, 0.49, ch.head); } });
  scene.add(dad.root);
  // relógio digital no criado-mudo
  const clk = new THREE.Group(); clk.position.set(-3.95, 1.0, -3.45); clk.rotation.y = 0.5; scene.add(clk);
  box(0.62, 0.34, 0.26, 0x1a1a1a, 0, 0.17, 0, clk);
  const disp = textPlane('03:00', 0.54, 0.26, { bg: '#100204', fg: '#ff2a2a', size: 0.6, emissive: true }); disp.position.set(0, 0.17, 0.135); clk.add(disp);
  const cl = new THREE.PointLight(0xff3030, 1.2, 1.6, 1.5); cl.position.set(-3.85, 1.25, -3.1); scene.add(cl);
  // luz fraca de dentro do armário (roxa) para a revelação
  const wl = new THREE.PointLight(0x9a6cff, 0, 7, 1.4); wl.position.set(3.2, 3.2, -1.6); scene.add(wl);
  return { ...S, wardrobe: W, mon, dad, clock: clk, wlight: wl };
}

export const BUILDERS = { quartoArm: buildQuartoArmario };
