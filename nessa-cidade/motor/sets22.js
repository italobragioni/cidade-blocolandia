import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar } from './world.js';
import { CAST } from './sets.js';
// "Nessa cidade" — ninguém anda sozinho no elevador. Cabine x[-1.6,1.6] z[-1.6,1.6] y[0,4.6], porta em z=+1.7 (vão x[-1.1,1.1], y[0,3.5]);
// saguão do prédio em z>1.8. O Passageiro: monstro verde-escuro babão grudado no teto, quepe vermelho de ascensorista, pescoço que estica.
// Paredes escondíveis pra câmera: S.wall.L/R/B/F/C.

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// boca: sorriso enorme cheio de dentes (aplicada num pedaço de esfera, acompanha a curva da cabeça)
const grinTex = canvasTex(1024, 512, (g) => {
  const top = (x) => 60 + 190 * Math.sin(Math.PI * x / 1024), bot = (x) => 70 + 400 * Math.sin(Math.PI * x / 1024);
  g.beginPath(); g.moveTo(20, 40); for (let x = 20; x <= 1004; x += 12) g.lineTo(x, top(x)); for (let x = 1004; x >= 20; x -= 12) g.lineTo(x, bot(x)); g.closePath();
  g.fillStyle = '#2a0208'; g.fill(); g.save(); g.clip();
  g.fillStyle = '#c23a50'; g.beginPath(); g.ellipse(512, 500, 220, 90, 0, 0, 7); g.fill();
  g.fillStyle = '#fff8dc';
  const n = 15; for (let i = 0; i < n; i++) {
    const x0 = 40 + i * 63, x1 = x0 + 60, xm = (x0 + x1) / 2; const h = (bot(xm) - top(xm)) * 0.5;
    g.beginPath(); g.moveTo(x0, top(x0) - 12); g.lineTo(xm, top(xm) + h); g.lineTo(x1, top(x1) - 12); g.fill();
    g.beginPath(); g.moveTo(x0 + 30, bot(x0 + 30) + 12); g.lineTo(xm + 30, bot(xm + 30) - h * 0.8); g.lineTo(x1 + 30, bot(x1 + 30) + 12); g.fill();
  }
  g.restore(); g.strokeStyle = '#081a14'; g.lineWidth = 14; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(20, 40); for (let x = 20; x <= 1004; x += 12) g.lineTo(x, top(x)); for (let x = 1004; x >= 20; x -= 12) g.lineTo(x, bot(x)); g.closePath(); g.stroke();
});

const SKIN = 0x2f7d5b, DARK = 0x1d4d3a;
// tubo entre dois pontos (recalculável)
function link(r0, r1, mat, parent) {
  const m = cyl(r0, r1, 1, mat, 0, 0, 0, parent, 12);
  m.userData.to = (a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  return m;
}
export function makePassageiro() {
  const root = new THREE.Group(); const sk = M(SKIN, { roughness: 0.35 }), dk = M(DARK, { roughness: 0.4 });
  const ball = (r, mat, p, par) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mat); m.position.copy(p); m.castShadow = true; par.add(m); return m; };
  const body = ball(0.62, dk, V(0, 4.25, -0.2), root); body.scale.set(1.15, 0.5, 1.3);
  for (let i = 0; i < 5; i++) ball(0.1, sk, V(0, 4.0 + Math.abs(i - 2) * 0.03, -0.75 + i * 0.27), root); // espinha
  // 6 pernas compridas agarradas nas quinas
  const hands = [];
  for (const sx of [-1, 1]) for (const [z1, y1, z2] of [[0.75, 3.75, 1.3], [-0.2, 3.5, -0.1], [-1.0, 3.75, -1.4]]) {
    const a = V(sx * 0.5, 4.2, z1 * 0.5 - 0.15), e = V(sx * 1.15, 3.8, z1), h = V(sx * 1.52, y1, z2);
    link(0.1, 0.13, dk, root).userData.to(a, e); link(0.07, 0.1, sk, root).userData.to(h, e); ball(0.13, sk, e, root);
    const hg = new THREE.Group(); hg.position.copy(h); root.add(hg); hands.push(hg);
    for (let f = 0; f < 4; f++) link(0.02, 0.045, sk, hg).userData.to(V(0.02 * -sx, -0.35 + Math.abs(f - 1.5) * 0.08, (f - 1.5) * 0.2), V(0, 0, 0));
  }
  const neck = []; for (let i = 0; i < 8; i++) neck.push(ball(0.2, i % 2 ? dk : sk, V(0, 0, 0), root));
  const head = new THREE.Group(); root.add(head);
  const skull = ball(0.72, sk, V(0, 0, 0), head); skull.scale.set(1.08, 0.95, 0.92);
  const grinM = new THREE.MeshStandardMaterial({ map: grinTex, transparent: true, emissive: 0xffffff, emissiveMap: grinTex, emissiveIntensity: 0.3, roughness: 0.5 });
  const grin = new THREE.Mesh(new THREE.SphereGeometry(0.735, 40, 20, 0.35, Math.PI - 0.7, Math.PI / 2 - 0.1, 0.85), grinM); grin.scale.copy(skull.scale); head.add(grin);
  const eyes = [];
  for (const sx of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(sx * 0.3, 0.27, 0.5); head.add(e);
    const w = ball(0.23, new THREE.MeshStandardMaterial({ color: 0xfffff0, emissive: 0xfff8c0, emissiveIntensity: 0.45, roughness: 0.2 }), V(0, 0, 0), e); w.castShadow = false;
    const p = ball(0.07, new THREE.MeshBasicMaterial({ color: 0x8a0010 }), V(0, 0, 0.185), e); p.castShadow = false;
    const p2 = ball(0.035, new THREE.MeshBasicMaterial({ color: 0x000000 }), V(0, 0, 0.235), e); p2.castShadow = false;
    eyes.push(e);
  }
  // quepe de ascensorista
  const cap = new THREE.Group(); cap.position.set(0.12, 0.66, 0); cap.rotation.z = -0.2; head.add(cap);
  cyl(0.34, 0.36, 0.32, 0xc4161c, 0, 0.12, 0, cap, 24); cyl(0.37, 0.37, 0.07, M(0xffc928, { metalness: 0.5, roughness: 0.3 }), 0, -0.02, 0, cap, 24); ball(0.06, M(0xffc928), V(0, 0.31, 0), cap);
  // baba
  const slime = new THREE.MeshStandardMaterial({ color: 0xb6ff5a, emissive: 0x5fae10, emissiveIntensity: 0.5, roughness: 0.08, transparent: true, opacity: 0.88 });
  const drool = cyl(0.035, 0.02, 0.5, slime, 0.2, -0.75, 0.5, root, 10); const dt = ball(0.06, slime, V(0.2, -1, 0.5), root);
  const tmp = new THREE.Object3D();
  // hp = posição da cabeça; look = ponto pra onde olha; roll = inclinação (PI = de ponta-cabeça)
  const pose = (t, hp, look, roll = 0) => {
    drool.visible = dt.visible = true; body.scale.y = 0.5 + Math.sin(t * 3) * 0.03;
    head.position.copy(hp); head.up.set(0, 1, 0); head.lookAt(look); head.rotateZ(roll);
    const a = V(0, 4.1, 0.1), c = V(hp.x * 0.3, Math.min(4.1, hp.y + 0.75), hp.z - 0.75);
    neck.forEach((n, i) => { const k = i / 7, q = 1 - k; n.position.set(0, 0, 0).addScaledVector(a, q * q).addScaledVector(c, 2 * q * k).addScaledVector(hp, k * k); n.scale.setScalar(1.05 + Math.sin(t * 5 + i) * 0.06); });
    eyes.forEach((e, i) => { e.rotation.z = 0; e.scale.setScalar(1 + (i ? 0.12 : 0)); });
    const L = 0.45 + 0.15 * Math.sin(t * 2.5); const f = V(0.18, -0.5, 0.5).applyQuaternion(head.quaternion).add(hp);
    drool.position.set(f.x, f.y - L / 2, f.z); drool.scale.y = L / 0.5; dt.position.set(f.x, f.y - L, f.z);
  };
  return { root, head, hands, pose, slime, cap, eyes, drool: (v) => { drool.visible = dt.visible = v; } };
}

function makeFishbowl() {
  const g = new THREE.Group();
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.13, roughness: 0.05, depthWrite: false });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 20), glass); b.renderOrder = 3; g.add(b);
  const w = new THREE.Mesh(new THREE.SphereGeometry(0.4, 28, 20, 0, Math.PI * 2, Math.PI * 0.36, Math.PI * 0.64), new THREE.MeshStandardMaterial({ color: 0x49b6f0, transparent: true, opacity: 0.16, depthWrite: false })); w.renderOrder = 2; g.add(w);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.035, 8, 24), M(0xe8f8ff)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.35; g.add(rim);
  cyl(0.24, 0.14, 0.08, 0xf2a7c3, 0, -0.34, 0, g);
  const fish = new THREE.Group(); g.add(fish);
  const or = new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: 0xff5a00, emissiveIntensity: 0.8 });
  const fb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), or); fb.scale.set(1.25, 0.95, 0.7); fish.add(fb);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 4), or); tail.rotation.z = -Math.PI / 2; tail.position.x = -0.24; tail.scale.z = 0.35; fish.add(tail);
  for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), M(0xffffff)); e.position.set(0.11, 0.05, sz * 0.085); fish.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), new THREE.MeshBasicMaterial({ color: 0 })); p.position.set(0.13, 0.05, sz * 0.13); fish.add(p); }
  return { g, fish, tail };
}

function buildElevador() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0a10);
  const hemi = new THREE.HemisphereLight(0xfff4e4, 0x5a4a40, 1.5); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff0d8, 1.5); key.position.set(4, 9, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006;
  { const c = key.shadow.camera; c.left = -8; c.right = 8; c.top = 8; c.bottom = -8; } scene.add(key);
  const wall = { L: new THREE.Group(), R: new THREE.Group(), B: new THREE.Group(), F: new THREE.Group(), C: new THREE.Group() }; for (const k in wall) scene.add(wall[k]);
  // cabine: lambri de madeira embaixo, painel creme em cima, corrimão
  const cream = M(0xe9d9b8), wood = M(0x8a4b25, { roughness: 0.5 }), steel = M(0xb9c2ca, { metalness: 0.55, roughness: 0.3 }), gold = M(0xd9a52e, { metalness: 0.6, roughness: 0.3 });
  const side = (g, x) => { box(0.1, 4.6, 3.3, cream, x, 2.3, 0, g); for (const z of [-1.07, 0, 1.07]) box(0.04, 1.2, 0.95, wood, x - Math.sign(x) * 0.07, 0.72, z, g); box(0.07, 0.09, 3.0, gold, x - Math.sign(x) * 0.17, 1.5, 0, g); };
  side(wall.L, -1.65); side(wall.R, 1.65);
  box(3.4, 4.6, 0.1, cream, 0, 2.3, -1.65, wall.B); for (const x of [-1.07, 0, 1.07]) box(0.95, 1.2, 0.04, wood, x, 0.72, -1.58, wall.B); box(3.0, 0.09, 0.07, gold, 0, 1.5, -1.48, wall.B);
  const fl = canvasTex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#f1e8d8' : '#9c2b2b'; g.fillRect(i * 64, j * 64, 64, 64); } });
  box(3.3, 0.1, 3.3, new THREE.MeshStandardMaterial({ map: fl, roughness: 0.5 }), 0, -0.05, 0, scene);
  box(3.4, 0.1, 3.4, M(0xd8ccb0), 0, 4.65, 0, wall.C);
  const lampM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0c8, emissiveIntensity: 1.4 });
  for (const x of [-1.15, 1.15]) { const l = box(0.35, 0.05, 2.4, lampM, x, 4.58, 0, wall.C); l.castShadow = false; }
  const cabL = new THREE.PointLight(0xfff0d0, 8, 9, 1.2); cabL.position.set(0, 3.2, 0.9); scene.add(cabL);
  // frente: batentes + portas de correr
  const tile = M(0x3f6f8f), frame = gold;
  box(1.0, 4.6, 0.14, steel, -1.6, 2.3, 1.72, wall.F); box(1.0, 4.6, 0.14, steel, 1.6, 2.3, 1.72, wall.F); box(2.3, 1.1, 0.14, steel, 0, 4.05, 1.72, wall.F);
  const dl = new THREE.Group(), dr = new THREE.Group(); wall.F.add(dl, dr);
  for (const [d, s] of [[dl, -1], [dr, 1]]) { box(1.12, 3.5, 0.07, steel, s * 0.56, 1.75, 1.8, d); box(0.8, 2.9, 0.02, M(0xa3aeb8, { metalness: 0.5, roughness: 0.35 }), s * 0.6, 1.8, 1.845, d); box(0.05, 3.5, 0.08, M(0x333333), s * 0.025, 1.75, 1.8, d); }
  // saguão
  const hall = new THREE.Group(); scene.add(hall);
  for (const s of [-1, 1]) { box(4.4, 6, 0.1, tile, s * 3.35 + s * 0.15, 3, 1.93, hall); box(0.16, 3.7, 0.2, frame, s * 1.2, 1.85, 1.97, hall); }
  box(2.6, 2.5, 0.1, tile, 0, 4.75, 1.93, hall); box(2.56, 0.16, 0.2, frame, 0, 3.6, 1.97, hall);
  const hf = canvasTex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#ece6da' : '#c9bfae'; g.fillRect(i * 64, j * 64, 64, 64); } }); hf.wrapS = hf.wrapT = THREE.RepeatWrapping; hf.repeat.set(4, 4);
  box(12, 0.1, 12, new THREE.MeshStandardMaterial({ map: hf, roughness: 0.4 }), 0, -0.06, 7.7, hall);
  const bk = M(0xe7c9a0); box(12, 6, 0.1, bk, 0, 3, 12.5, hall); box(0.1, 6, 12, bk, -5.2, 3, 7.7, hall); box(0.1, 6, 12, bk, 5.2, 3, 7.7, hall);
  const plate = textPlane('', 1.1, 0.9, { bg: '#b3121a', fg: '#ffffff', size: 0.82, lines: ['NUNCA', 'SUBA', 'SOZINHO!'] }); plate.position.set(1.95, 2.35, 2.0); hall.add(plate); box(1.2, 1.0, 0.03, 0xffffff, 1.95, 2.35, 1.975, hall);
  cyl(0.35, 0.25, 0.6, 0xb5651d, -2.1, 0.3, 2.6, hall); for (let i = 0; i < 9; i++) { const lf = box(0.16, 1.3, 0.04, 0x2e8b3d, -2.1 + Math.sin(i * 0.7) * 0.28, 1.15, 2.6 + Math.cos(i * 0.7) * 0.28, hall); lf.rotation.set(Math.cos(i * 0.7) * 0.4, 0, -Math.sin(i * 0.7) * 0.4); }
  box(1.8, 1.4, 0.8, wood, 3.6, 0.7, 3.8, hall); box(2.0, 0.1, 1.0, cream, 3.6, 1.45, 3.8, hall);
  // visor LED (cabine: parede direita perto da porta; saguão: em cima da porta)
  const ledC = document.createElement('canvas'); ledC.width = 512; ledC.height = 256; const ledT = new THREE.CanvasTexture(ledC); ledT.colorSpace = THREE.SRGBColorSpace;
  const ledM = new THREE.MeshBasicMaterial({ map: ledT }); let last = '';
  const led = (txt, col = '#ff3b20', sub = '') => { const k = txt + col + sub; if (k === last) return; last = k; const g = ledC.getContext('2d'); g.fillStyle = '#140404'; g.fillRect(0, 0, 512, 256); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 22; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${txt.length > 3 ? 122 : 190}px "Lilita One"`; g.fillText(txt, 256, sub ? 105 : 135); if (sub) { g.font = '44px "Lilita One"'; g.fillText(sub, 256, 212); } g.shadowBlur = 0; ledT.needsUpdate = true; };
  const hl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), ledM); hl.position.set(0, 4.05, 2.02); hall.add(hl); box(1.0, 0.55, 0.06, 0x222222, 0, 4.05, 1.985, hall);
  const panel = new THREE.Group(); panel.position.set(1.585, 2.2, 0.95); panel.rotation.y = -Math.PI / 2; wall.R.add(panel);
  box(0.95, 1.75, 0.06, steel, 0, 0, 0, panel); const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.42), ledM); pl.position.set(0, 0.6, 0.035); panel.add(pl);
  const btns = []; for (let i = 0; i < 8; i++) { const bm = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffb020, emissiveIntensity: 0 }); const b = cyl(0.09, 0.09, 0.05, bm, (i % 2 ? 0.2 : -0.2), 0.22 - Math.floor(i / 2) * 0.27, 0.04, panel, 20); b.rotation.x = Math.PI / 2; btns.push(bm); const n = textPlane(String(i + 1), 0.1, 0.1, { bg: null, fg: '#222', size: 0.9 }); n.position.set((i % 2 ? 0.2 : -0.2), 0.22 - Math.floor(i / 2) * 0.27, 0.07); panel.add(n); }
  const red = new THREE.PointLight(0xff2a18, 0, 9, 1.2); red.position.set(1.0, 2.8, 0.9); scene.add(red);
  const face = new THREE.PointLight(0xeaffd0, 0, 6, 1.2); scene.add(face);

  // elenco
  const n = CAST.narrator(); const pack = box(0.75, 0.85, 0.35, 0xe67e22, 0, 1.55, -0.42, n.body); box(0.5, 0.35, 0.12, 0xf39c12, 0, 1.35, -0.63, n.body);
  const marta = makeChar({ shirt: 0xe26aa5, pants: 0x6c3483, hair: 0xe4e4ea, hairStyle: 'bun', face: 'glasses', scale: 0.92 });
  for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M(0xffffff)); const a = (i / 7 - 0.5) * 2.2; p.position.set(Math.sin(a) * 0.36, 2.0 - Math.cos(a) * 0.1, 0.27); marta.body.add(p); }
  const bowl = makeFishbowl(); bowl.g.position.set(0, 1.55, 0.8); marta.body.add(bowl.g);
  const porter = makeChar({ shirt: 0x1f3a7a, pants: 0x14213d, hair: 0x16265a, hairStyle: 'cap', face: 'smile' });
  for (const y of [1.25, 1.5, 1.75]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), gold); b.position.set(0, y, 0.26); porter.body.add(b); } box(1.0, 0.07, 1.0, gold, 0, 0.78, 0, porter.head);
  const finger = new THREE.Group(); finger.position.set(0, -1.07, 0); porter.armR.add(finger); const fIdx = box(0.12, 0.32, 0.12, 0xf5c518, 0, -0.14, 0.1, finger); const f2 = box(0.12, 0.32, 0.12, 0xf5c518, 0.16, -0.14, 0.1, finger);
  const ext = [CAST.adult(1), CAST.adult(2), CAST.kid(0), CAST.kid(1)];
  scene.add(n.root, marta.root, porter.root, ...ext.map((e) => e.root));
  const mon = makePassageiro(); scene.add(mon.root);
  // dedos compridos do Passageiro segurando a porta (plano do gancho e do final)
  const grip = new THREE.Group(); scene.add(grip); const gs = M(SKIN, { roughness: 0.35 }); const gf = [];
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(0, -i * 0.21, 0); grip.add(f); box(0.5, 0.13, 0.12, gs, 0.2, 0, 0.1, f); const q = new THREE.Group(); q.position.set(0.44, 0, 0.1); f.add(q); box(0.13, 0.13, 0.13, gs, 0, 0, 0, q); const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 8), M(0x0c1a14)); c.rotation.z = -Math.PI / 2; c.position.x = 0.19; q.add(c); gf.push(f); }
  // gota de baba e mancha no ombro
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 14), mon.slime); scene.add(drop);
  const splat = new THREE.Group(); splat.position.set(0.72, 2.22, 0); n.body.add(splat);
  for (const [x, y, z, r] of [[0, 0, 0, 0.2], [0.12, -0.04, 0.15, 0.13], [-0.1, -0.02, 0.14, 0.12], [0.02, -0.14, 0.24, 0.09], [0.1, -0.3, 0.25, 0.06]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mon.slime); s.position.set(x, y, z); s.scale.y = 0.6; splat.add(s); }

  const S = { scene, hemi, key, wall, cabL, red, face, lampM, led, btns, narrator: n, marta, bowl, porter, finger, f2, ext, mon, grip, gf, drop, splat, dl, dr, hall, V };
  S.doors = (k) => { dl.position.x = -1.08 * k; dr.position.x = 1.08 * k; };
  S.reset = (t) => {
    for (const k in wall) wall[k].visible = true; hall.visible = true;
    hemi.intensity = 1.5; hemi.color.set(0xfff4e4); key.intensity = 1.5; cabL.intensity = 8; cabL.color.set(0xfff0d0); lampM.emissiveIntensity = 1.4; red.intensity = 0; face.intensity = 0;
    S.doors(0); led('T', '#ffb020'); btns.forEach((b) => b.emissiveIntensity = 0);
    for (const c of [n, marta, porter, ...ext]) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.pose('idle', t); }
    n.setFace('neutral'); marta.setFace('glasses'); porter.setFace('smile'); f2.visible = false; finger.visible = false;
    mon.root.visible = false; grip.visible = false; drop.visible = false; splat.visible = false;
    bowl.fish.position.set(Math.sin(t * 2) * 0.1, Math.sin(t * 3) * 0.04 - 0.03, 0); bowl.fish.rotation.y = -Math.PI / 2 + Math.sin(t * 2.2) * 0.5; bowl.tail.rotation.y = Math.sin(t * 16) * 0.5;
  };
  // clima de susto: luz fraca piscando + vermelho do LOTADO
  S.scary = (t, r = 1) => { hemi.intensity = 0.28; hemi.color.set(0x8fa4e0); key.intensity = 0; const f = Math.sin(t * 23) > 0.86 ? 0.4 : 1; cabL.intensity = 1.6 * f; lampM.emissiveIntensity = 0.45 * f; red.intensity = r * (13 + 7 * Math.sin(t * 9)); led('LOTADO', '#ff2a18'); };
  S.put = (c, x, z, ry = 0, face, pose) => { c.root.visible = true; c.root.position.set(x, 0, z); c.root.rotation.y = ry; if (face) c.setFace(face); if (pose) c.pose(pose[0], pose[1]); return c; };
  S.hold = () => { marta.armL.rotation.set(-1.15, 0, 0.45); marta.armR.rotation.set(-1.15, 0, -0.45); };
  S.lightFace = (p, k = 5) => { face.position.copy(p); face.intensity = k; };
  return S;
}
export const BUILDERS = { elevador: buildElevador };
