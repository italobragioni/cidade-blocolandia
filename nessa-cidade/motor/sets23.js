import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar, makeHouse, makeTree } from './world.js';
import { CAST } from './sets.js';
import { makeDog } from './sets4.js';
// "Nessa cidade" — ninguém pega pipa caída. Rua de dia: asfalto z[-2.4,4.6], calçada z[-4.1,-2.4], muro e portão do narrador em z=-4.2 (x=0),
// casa atrás. O Pescador: gigante rosa de 3 olhos e chapéu de palha no meio das nuvens, pesca criança com pipa (tênis pendurados no chapéu).

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ball = (r, mat, p, par, seg = 24) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat); m.position.copy(p); m.castShadow = true; par.add(m); return m; };
function link(r0, r1, mat, parent, seg = 12) {
  const m = cyl(r0, r1, 1, mat, 0, 0, 0, parent, seg);
  m.userData.to = (a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
  return m;
}

// pipa: losango de 1.5x1.6 no plano XY (centro na origem, ponta de cima +y), varetas e rabiola de lacinhos
export function makePipa(c1, c2) {
  const g = new THREE.Group(); const p = new THREE.Group(); g.add(p);
  const tri = (a, b, c, col) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: 0.6, emissive: col, emissiveIntensity: 0.22 })); m.castShadow = true; p.add(m); };
  const T = [0, 0.75, 0], B = [0, -0.85, 0], L = [-0.75, 0.15, 0], R = [0.75, 0.15, 0], C = [0, 0.15, 0.06];
  tri(L, C, T, c1); tri(C, R, T, c2); tri(B, C, L, c2); tri(B, R, C, c1);
  const wd = M(0xc98d4a); box(0.045, 1.62, 0.03, wd, 0, -0.05, 0.07, p); box(1.52, 0.045, 0.03, wd, 0, 0.15, 0.07, p);
  const tail = []; for (let i = 0; i < 16; i++) { const b = new THREE.Group(); g.add(b); const m = M(i % 2 ? c1 : c2, { side: THREE.DoubleSide }); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 4), m); w.rotation.z = s * Math.PI / 2; w.position.x = s * 0.1; w.scale.z = 0.35; w.castShadow = true; b.add(w); } tail.push(b); }
  // ampX = serpenteado lateral, ampZ = ondulação pra fora do plano
  const wag = (t, ampX = 0.2, ampZ = 0.02, sp = 4) => tail.forEach((b, i) => { const k = Math.min(1, i / 5); b.position.set(Math.sin(i * 0.55 - t * sp) * ampX * k, -0.95 - i * 0.155, Math.sin(i * 0.6 - t * sp * 1.1) * ampZ * k); b.rotation.z = Math.cos(i * 0.55 - t * sp) * ampX * 1.6 * k; });
  wag(0); return { root: g, p, wag };
}

const teeth = (g, xs, yTop, dir, h, w) => { for (const x of xs) { g.beginPath(); g.moveTo(x - w, yTop(x)); g.quadraticCurveTo(x - w * 0.2, yTop(x) + dir * h * 0.6, x, yTop(x) + dir * h); g.quadraticCurveTo(x + w * 0.2, yTop(x) + dir * h * 0.6, x + w, yTop(x)); g.fill(); } };
const mouthTex = (open) => canvasTex(1024, 512, (g) => {
  const s = (x) => Math.sin(Math.PI * (x - 20) / 984);
  const top = (x) => (open ? 130 - 95 * s(x) : 50 + 170 * s(x)), bot = (x) => (open ? 140 + 350 * s(x) : 60 + 400 * s(x));
  const path = () => { g.beginPath(); g.moveTo(20, top(20)); for (let x = 20; x <= 1004; x += 12) g.lineTo(x, top(x)); for (let x = 1004; x >= 20; x -= 12) g.lineTo(x, bot(x)); g.closePath(); };
  path(); g.fillStyle = '#1b0210'; g.fill(); g.save(); g.clip();
  if (open) { g.fillStyle = '#ff5b6e'; g.beginPath(); g.ellipse(512, 480, 270, 120, 0, 0, 7); g.fill(); g.strokeStyle = '#c93450'; g.lineWidth = 8; g.beginPath(); g.moveTo(512, 380); g.lineTo(512, 500); g.stroke(); }
  g.fillStyle = '#fffbe2'; const up = [], dn = []; for (let i = 0; i < 13; i++) { up.push(62 + i * 75); dn.push(100 + i * 75); }
  for (const x of up) teeth(g, [x], (q) => top(q) - 8, 1, (bot(x) - top(x)) * (open ? 0.3 : 0.62) + 25, 34);
  for (const x of dn) teeth(g, [x], (q) => bot(q) + 8, -1, (bot(x) - top(x)) * (open ? 0.28 : 0.6) + 15, 30);
  g.restore(); path(); g.strokeStyle = '#4a0626'; g.lineWidth = 14; g.lineJoin = 'round'; g.stroke();
});

export function makePescador() {
  const root = new THREE.Group(); const PINK = 0xe23b78, DK = 0x9c1d55;
  const sk = M(PINK, { roughness: 0.45 }), dk = M(DK, { roughness: 0.5 });
  const body = ball(1.35, dk, V(0, -2.0, -0.7), root); body.scale.set(1.25, 1, 0.8);
  const head = new THREE.Group(); root.add(head);
  const skull = ball(1, sk, V(0, 0, 0), head, 40); skull.scale.set(1.18, 0.98, 0.92);
  const mk = (open) => { const tex = mouthTex(open); const m = new THREE.Mesh(new THREE.SphereGeometry(1.015, 48, 24, 0.35, Math.PI - 0.7, Math.PI / 2 - (open ? 0.18 : 0.02), open ? 1.1 : 0.82), new THREE.MeshStandardMaterial({ map: tex, transparent: true, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35, roughness: 0.5 })); m.scale.copy(skull.scale); head.add(m); return m; };
  const grin = mk(false), maw = mk(true); maw.visible = false;
  const eyes = []; for (const [x, y, z, r] of [[-0.55, 0.3, 0.68, 0.25], [0, 0.42, 0.8, 0.31], [0.56, 0.3, 0.68, 0.22]]) {
    const e = new THREE.Group(); e.position.set(x, y, z); head.add(e);
    const w = ball(r, new THREE.MeshStandardMaterial({ color: 0xfff36b, emissive: 0xffe02a, emissiveIntensity: 0.5, roughness: 0.2 }), V(0, 0, 0), e); w.castShadow = false;
    const p = ball(r * 0.45, new THREE.MeshBasicMaterial({ color: 0x14000c }), V(0, 0, r * 0.72), e); p.scale.set(0.5, 1.25, 0.8); p.castShadow = false;
    const h = ball(r * 0.14, new THREE.MeshBasicMaterial({ color: 0xffffff }), V(r * 0.28, r * 0.35, r * 0.95), e); h.castShadow = false; eyes.push(e);
  }
  // barbatanas no lugar das orelhas
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.75, 8), i % 2 ? sk : dk); f.position.set(s * 1.38, 0.22 - i * 0.24, -0.05); f.rotation.z = -s * (Math.PI / 2 - 0.5 + i * 0.4); f.scale.z = 0.4; f.castShadow = true; head.add(f); }
  // chapéu de palha + tênis pendurados
  const strawT = canvasTex(256, 256, (g) => { g.fillStyle = '#e9c25c'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#d3a53e' : '#f4d57c'; g.fillRect(0, i * 16, 256, 7); } });
  const straw = new THREE.MeshStandardMaterial({ map: strawT, roughness: 0.9, side: THREE.DoubleSide });
  const hat = new THREE.Group(); hat.position.set(0, 0.74, -0.08); hat.rotation.set(-0.1, 0, -0.06); head.add(hat);
  cyl(0.62, 1.7, 0.28, straw, 0, 0.12, 0, hat, 40); cyl(0.5, 0.66, 0.5, straw, 0, 0.45, 0, hat, 40); cyl(0.67, 0.69, 0.14, 0xc4161c, 0, 0.3, 0, hat, 40);
  const trophies = []; const cols = [0x2e7dd7, 0xffffff, 0xe67e22, 0x27ae60];
  [-1.25, -0.82, 0.82, 1.25].forEach((a, i) => { const p = new THREE.Group(); p.position.set(Math.sin(a) * 1.62, 0.0, Math.cos(a) * 1.62); hat.add(p); const L = 0.42 + (i % 2) * 0.16; cyl(0.012, 0.012, L, 0xffffff, 0, -L / 2, 0, p, 6); const sh = new THREE.Group(); sh.position.y = -L - 0.12; sh.rotation.set(0.5, a + 1.2, 0); p.add(sh); box(0.17, 0.12, 0.4, cols[i], 0, 0, 0, sh); box(0.17, 0.14, 0.17, cols[i], 0, 0.11, -0.11, sh); box(0.19, 0.05, 0.43, 0xf4f4f4, 0, -0.07, 0, sh); trophies.push(p); });
  // braços e carretel
  const arms = []; for (const s of [-1, 1]) { const a = link(0.2, 0.26, dk, root), b = link(0.17, 0.2, sk, root), el = ball(0.25, sk, V(0, 0, 0), root); const h = new THREE.Group(); root.add(h); ball(0.2, sk, V(0, 0, 0), h); for (let f = 0; f < 4; f++) { const q = link(0.045, 0.065, sk, h); q.userData.to(V(-s * 0.1, 0.12 - f * 0.1, 0.14), V(-s * 0.36, 0.13 - f * 0.1, 0.2)); const c = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 8), M(0x2a0716)); c.position.set(-s * 0.42, 0.13 - f * 0.1, 0.2); c.rotation.z = s * Math.PI / 2; h.add(c); } arms.push({ s, a, b, el, h }); }
  const reel = new THREE.Group(); root.add(reel);
  const spT = canvasTex(256, 64, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#b9c4d6'; g.fillRect(i * 16, 0, 16, 64); } });
  const sp = new THREE.Group(); reel.add(sp); const c0 = cyl(0.25, 0.25, 0.7, new THREE.MeshStandardMaterial({ map: spT, roughness: 0.8 }), 0, 0, 0, sp, 24); c0.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const d = cyl(0.36, 0.36, 0.08, 0xb5651d, s * 0.38, 0, 0, sp, 24); d.rotation.z = Math.PI / 2; box(0.1, 0.6, 0.1, 0x6d3a12, s * 0.43, 0, 0, sp); }
  const pose = (t, { look = null, open = false, tilt = 0, reelY = -1.35 } = {}) => {
    grin.visible = !open; maw.visible = open; head.rotation.set(0, 0, 0); if (look) head.lookAt(look); head.rotateZ(tilt + Math.sin(t * 1.3) * 0.04);
    trophies.forEach((p, i) => { p.rotation.z = Math.sin(t * 2.4 + i * 1.3) * 0.22; });
    const w = Math.sin(t * 7) * 0.1, c = Math.cos(t * 7) * 0.1; reel.position.set(0, reelY, 1.35); sp.rotation.x = t * 9;
    for (const m of arms) { const sh = V(m.s * 1.35, -1.6, -0.1), el = V(m.s * 1.5, reelY - 0.35, 1.0), hp = V(m.s * 0.62, reelY + w * m.s, 1.35 + c * m.s); m.a.userData.to(sh, el); m.b.userData.to(el, hp); m.el.position.copy(el); m.h.position.copy(hp); }
  };
  pose(0); return { root, head, reel, pose, eyes, body };
}

function buildRuaPipa() {
  const scene = new THREE.Scene();
  const sky = (stops) => canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([a, c]) => gr.addColorStop(a, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const skyD = sky([[0, '#2f8fe6'], [0.6, '#8cc9f5'], [1, '#d8efff']]), skyS = sky([[0, '#140b33'], [0.55, '#33306f'], [1, '#4d7f9c']]);
  const hemi = new THREE.HemisphereLight(0xdff1ff, 0x7a8a6a, 1.4); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.5); sun.position.set(10, 22, 16); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005;
  { const c = sun.shadow.camera; c.left = -18; c.right = 18; c.top = 18; c.bottom = -18; c.far = 80; } scene.add(sun);
  const face = new THREE.PointLight(0xfff0e0, 0, 14, 1.2); scene.add(face); const big = new THREE.PointLight(0xffe0f0, 0, 60, 0.9); scene.add(big);
  // chão
  const asf = canvasTex(512, 512, (g) => { g.fillStyle = '#555962'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.12)'; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); } }); asf.wrapS = asf.wrapT = THREE.RepeatWrapping; asf.repeat.set(14, 2);
  const grass = box(120, 0.1, 120, 0x6dbb4f, 0, -0.1, 0, scene); grass.castShadow = false;
  box(120, 0.1, 7, new THREE.MeshStandardMaterial({ map: asf, roughness: 0.95 }), 0, -0.04, 1.1, scene);
  for (let x = -30; x <= 30; x += 3.4) if (Math.abs(x) > 1) box(1.6, 0.012, 0.16, 0xf2d14a, x + 0.2, 0.012, 1.1, scene);
  for (const z of [-3.25, 5.5]) { box(120, 0.16, 1.7, 0xc9c4b8, 0, 0.02, z, scene); box(120, 0.18, 0.14, 0xe9e5da, 0, 0.03, z + (z < 0 ? 0.85 : -0.85), scene); }
  // casas
  const hs = [[0, 0xffd9a0, 0xb8432f, 0x2f6fb5], [-10.5, 0x9fd8c8, 0x8a4b2f, 0xc0392b], [10.5, 0xf5a9b8, 0x6d5a8c, 0x2e8b57], [-21, 0xf7e08a, 0x9a3b2b, 0x2f6fb5], [21, 0xa9c8f0, 0xb8432f, 0x8e44ad]];
  for (const [x, w, r, d] of hs) { const a = makeHouse({ wall: w, roof: r, door: d }); a.position.set(x, 0, -10.5); scene.add(a); const b = makeHouse({ wall: w, roof: r, door: d }); b.position.set(x + 4, 0, 13); b.rotation.y = Math.PI; scene.add(b); }
  // muro + portão
  const wallM = M(0xf2ead8), cap = M(0xb5523b); for (const s of [-1, 1]) { box(4, 1.35, 0.25, wallM, s * 3.1, 0.67, -4.3, scene); box(4.1, 0.12, 0.38, cap, s * 3.1, 1.4, -4.3, scene); box(0.36, 1.9, 0.36, cap, s * 1.1, 0.95, -4.3, scene); for (let i = 0; i < 2; i++) box(8.5, 1.1, 0.2, i ? 0x8fb8a8 : 0xd98f8f, s * (9.4), 0.55, -4.3, scene).visible = i === (s > 0 ? 1 : 0); }
  const gate = new THREE.Group(); gate.position.set(-0.92, 0, -4.3); scene.add(gate); const gm = M(0x1f5fa8, { metalness: 0.3, roughness: 0.4 });
  for (let i = 0; i < 8; i++) box(0.08, 1.45, 0.08, gm, 0.06 + i * 0.245, 0.85, 0, gate); for (const y of [0.25, 1.45]) box(1.84, 0.1, 0.1, gm, 0.92, y, 0, gate);
  const num = textPlane('27', 0.5, 0.36, { bg: '#1f5fa8', fg: '#fff', size: 0.8 }); num.position.set(1.9, 0.95, -4.16); scene.add(num);
  for (const [x, z, s] of [[-5.4, -6.6, 0.95], [5.6, -7, 0.85], [15.5, -6.5, 1], [-15.5, -6.5, 1]]) { const t = makeTree(s); t.position.set(x, 0, z); scene.add(t); }
  for (const x of [-7.2, 8.2]) { cyl(0.11, 0.15, 7, 0x9a8f82, x, 3.5, -2.9, scene); box(1.5, 0.12, 0.12, 0x7a6f62, x, 6.5, -2.9, scene).rotation.y = Math.PI / 2; }
  for (const dz of [-0.6, 0, 0.6]) { const w = link(0.018, 0.018, M(0x222222), scene, 6); w.userData.to(V(-30, 6.6, -2.9 + dz), V(30, 6.6, -2.9 + dz)); }

  // nuvens: brancas de dia, roxas na hora do susto. cloudK: 0 = fechadas na frente do rosto, 1 = abertas
  const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.35 });
  const far = new THREE.Group(); scene.add(far); const puff = (g, n, r, sx, sy, sd) => { for (let j = 0; j < n; j++) { const a = Math.sin(j * 12.9 + sd) * 43758.5; const q = a - Math.floor(a), b = Math.sin(j * 78.2 + sd) * 12543.1, q2 = b - Math.floor(b); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (0.6 + q * 0.6), 2), cm); m.position.set((j / (n - 1) - 0.5) * sx, (q2 - 0.5) * sy, (q - 0.5) * r); g.add(m); } };
  for (const [x, y, z] of [[-22, 22, -42], [20, 26, -46], [-34, 34, -50], [36, 18, -48], [2, 38, -52]]) { const g = new THREE.Group(); g.position.set(x, y, z); puff(g, 6, 3, 12, 3, x); far.add(g); }
  const near = new THREE.Group(); scene.add(near); const cL = new THREE.Group(), cR = new THREE.Group(), cB = new THREE.Group(); near.add(cL, cR, cB); puff(cL, 9, 1.9, 8, 5, 3); puff(cR, 9, 1.9, 8, 5, 8); puff(cB, 9, 1.6, 13, 1.5, 5);

  // elenco
  const n = CAST.narrator(), kids = [0, 1, 2, 3].map((i) => CAST.kid(i));
  const vovo = makeChar({ shirt: 0xb07cc6, pants: 0x5b3f78, hair: 0xe6e6ec, hairStyle: 'bun', face: 'grandma', scale: 0.92 }); box(0.8, 0.85, 0.06, 0xfdf3d8, 0, 1.4, 0.27, vovo.body);
  const dog = makeDog({ color: 0xd99a4e, dark: 0x8a5527, scale: 0.6 });
  const post = makeChar({ shirt: 0xf7c81e, pants: 0x1f3a7a, hair: 0x1f3a7a, hairStyle: 'cap', face: 'neutral', scale: 0.92 }); box(0.75, 0.7, 0.4, 0x1f3a7a, 0, 1.45, -0.45, post.body);
  // bicicleta (frente = +z) com o carteiro em cima
  const bike = new THREE.Group(); scene.add(bike); const wheels = []; const red = M(0xd32f2f, { roughness: 0.35 }), blk = M(0x1c1c1c);
  for (const z of [-0.85, 0.85]) { const w = new THREE.Group(); w.position.set(0, 0.55, z); bike.add(w); const t = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.07, 10, 28), blk); t.rotation.y = Math.PI / 2; t.castShadow = true; w.add(t); for (let i = 0; i < 3; i++) { const s = box(0.03, 0.92, 0.03, 0xcccccc, 0, 0, 0, w); s.rotation.x = i * Math.PI / 3; } wheels.push(w); }
  for (const [a, b] of [[[0, 0.55, -0.85], [0, 0.5, 0]], [[0, 0.5, 0], [0, 1.15, 0.6]], [[0, 0.55, -0.85], [0, 1.1, -0.3]], [[0, 1.1, -0.3], [0, 1.15, 0.6]], [[0, 0.5, 0], [0, 1.15, -0.32]], [[0, 0.55, 0.85], [0, 1.45, 0.6]]]) link(0.045, 0.045, red, bike, 8).userData.to(V(...a), V(...b));
  box(0.9, 0.06, 0.06, blk, 0, 1.47, 0.58, bike); box(0.3, 0.1, 0.45, blk, 0, 1.2, -0.32, bike); box(0.6, 0.4, 0.4, 0xc98d4a, 0, 1.25, 1.0, bike);
  bike.add(post.root); post.root.position.set(0, 0.25, -0.32);
  const pA = makePipa(0xffd21f, 0x7a3bd1), pB = makePipa(0xf02626, 0xffffff);
  const tenis = new THREE.Group(); box(0.26, 0.16, 0.6, 0x2e7dd7, 0, 0.14, 0, tenis); box(0.26, 0.2, 0.26, 0x2e7dd7, 0, 0.28, -0.16, tenis); box(0.29, 0.08, 0.64, 0xffffff, 0, 0.05, 0, tenis); box(0.2, 0.03, 0.2, 0xffffff, 0, 0.24, 0.1, tenis);
  const line = link(1, 1, new THREE.MeshBasicMaterial({ color: 0xffffff }), scene, 6); line.castShadow = false;
  const hand = new THREE.Group(); box(0.5, 0.24, 0.16, 0xf5c518, 0, 0, 0, hand); const sleeve = link(0.2, 0.2, 0xb07cc6, scene, 4);
  scene.add(n.root, vovo.root, dog.root, pA.root, pB.root, tenis, hand, ...kids.map((k) => k.root));
  const mon = makePescador(); scene.add(mon.root);

  const S = { scene, hemi, sun, face, big, narrator: n, kids, vovo, dog, post, bike, wheels, pA, pB, tenis, line, hand, sleeve, mon, gate, near, cL, cR, cB, cm, V };
  S.string = (a, b, r = 0.016) => { line.visible = true; line.userData.to(a, b); line.scale.x = line.scale.z = r; };
  S.reset = (t) => {
    scene.background = skyD; hemi.intensity = 1.4; hemi.color.set(0xdff1ff); sun.intensity = 2.5; sun.color.set(0xfff4e0); face.intensity = big.intensity = 0; cm.color.set(0xffffff); cm.emissive.set(0xffffff); cm.emissiveIntensity = 0.35; scene.fog = null;
    for (const o of [line, hand, sleeve, tenis, bike, pA.root, pB.root, dog.root, mon.root, near]) o.visible = false; gate.rotation.y = 0;
    for (const c of [n, vovo, ...kids]) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.pose('idle', t); for (const a of [c.armL, c.armR]) a.visible = true; }
    n.setFace('neutral'); vovo.setFace('grandma'); for (const p of [pA, pB]) { p.root.rotation.set(0, 0, 0); p.root.scale.setScalar(1); p.p.rotation.x = 0; p.p.position.z = 0; p.wag(t); }
  };
  S.storm = (k = 1) => { scene.background = skyS; hemi.intensity = 0.95; hemi.color.set(0xa8a8ff); sun.intensity = 0.8; sun.color.set(0xffc8e0); cm.color.set(0x8f86c9); cm.emissive.set(0x4a3f96); cm.emissiveIntensity = 0.4; };
  S.put = (c, x, z, ry = 0, f, pose) => { c.root.visible = true; c.root.position.set(x, 0, z); c.root.rotation.y = ry; if (f) c.setFace(f); if (pose) c.pose(pose[0], pose[1]); return c; };
  // pipa deitada no asfalto (ponta de cima virada pra -z, rabiola vindo pra +z), com uns puxõezinhos
  S.lay = (p, x, z, t, tug = 0, ry = 0.35) => { p.root.visible = true; p.root.position.set(x, 0.07, z); p.root.rotation.set(-Math.PI / 2, 0, ry, 'YXZ'); p.p.rotation.x = tug * 0.5; p.p.position.z = 0.85 * Math.sin(tug * 0.5); p.wag(t, 0.22 + tug * 0.1, 0.0, 2 + 2 * tug); return p; };
  S.gate = gate;
  S.giant = (t, x, y, z, s, o = {}, open = 1) => { mon.root.visible = true; near.visible = true; mon.root.position.set(x, y, z); mon.root.scale.setScalar(s); mon.pose(t, o); near.position.set(x, y, z); near.scale.setScalar(s / 5); cL.position.set(-3 - 7.5 * open, -1.5, 4); cR.position.set(3 + 7.5 * open, -1.5, 4); cB.position.set(0, -10.2, 4); mon.root.updateMatrixWorld(true); };
  S.reelW = () => mon.reel.localToWorld(V(0, -0.2, 0.25));
  S.hang = (x, y, z, ry, t, f = 'scared') => { S.put(n, x, z, ry, f); n.root.position.y = y; n.armL.rotation.set(-2.95, 0, 0.12); n.armR.rotation.set(-2.95, 0, -0.12); n.legL.rotation.x = Math.sin(t * 11) * 0.6; n.legR.rotation.x = -Math.sin(t * 11) * 0.6; n.body.rotation.z = Math.sin(t * 4) * 0.1; };
  return S;
}
export const BUILDERS = { ruaPipa: buildRuaPipa };
