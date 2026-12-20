import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar, makeHouse, makeTree, addClouds } from './world.js';
import { CAST } from './sets.js';
// "Nessa cidade" — todo mundo usa meia trocada.
// ruaMeia: calçada de dia (fileira em z=0 olhando pra +z) e o altar do casamento em x=40.
// lavanderia: máquina de lavar gigante (frente em z=0, boca redonda em (0,1.7) raio 1.08, tambor oco até z=-2.2); sala x[-4,4] z[-2.6,9.5] y[0,7].
// Cem-Pés: centopeia vermelha de meias, uma diferente em cada pé. A meia preferida do narrador (amarela de estrela azul) está no pé "fav".

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ball = (r, mat, p, par, seg = 24) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), typeof mat === 'number' ? M(mat) : mat); m.position.copy(p); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
function link(r0, r1, mat, parent, seg = 14) {
  const m = cyl(r0, r1, 1, mat, 0, 0, 0, parent, seg);
  m.userData.to = (a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = Math.max(0.001, d.length()); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
  return m;
}
const glow = (c, k) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.35 });

// ---------- estampas ----------
const star = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
const heart = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.8, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.8, y - r * 0.2, x, y + r); g.fill(); };
const grid = (f) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) f(43 + i * 85 + (j % 2 ? 20 : -20), 43 + j * 85); };
const PAT = {
  fav: (g) => { g.fillStyle = '#ffd400'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1b49e0'; grid((x, y) => star(g, x, y, 34)); },
  bola: (g) => { g.fillStyle = '#ff3b6b'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; grid((x, y) => { g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); }); },
  abacaxi: (g) => { g.fillStyle = '#3ad0c4'; g.fillRect(0, 0, 256, 256); grid((x, y) => { g.fillStyle = '#12843a'; for (const a of [-14, 0, 14]) { g.beginPath(); g.moveTo(x - 9 + a * 0.4, y - 8); g.lineTo(x + a * 1.3, y - 40); g.lineTo(x + 9 + a * 0.4, y - 8); g.fill(); } g.fillStyle = '#ffc21a'; g.beginPath(); g.ellipse(x, y + 12, 21, 28, 0, 0, 7); g.fill(); g.strokeStyle = '#c27a00'; g.lineWidth = 3; for (const k of [-10, 4, 18]) { g.beginPath(); g.moveTo(x - 17, y + 8 + k); g.lineTo(x + 17, y + 18 + k * 0.8); g.stroke(); } }); },
  listra: (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#1fa34a'; g.fillRect(0, i * 32, 256, 32); } },
  coracao: (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e5173c'; grid((x, y) => heart(g, x, y, 24)); },
  xadrez: (g) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i + j) % 2 ? '#ff8a1a' : '#4a1c8c'; g.fillRect(i * 43, j * 43, 43, 43); } },
  zig: (g) => { g.fillStyle = '#7a2be0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#7dff5a'; g.lineWidth = 16; for (let j = 0; j < 4; j++) { g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(i * 32, 32 + j * 64 + (i % 2 ? 18 : -18)); g.stroke(); } },
  melancia: (g) => { g.fillStyle = '#ff4757'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2bb34a'; g.fillRect(0, 0, 256, 34); g.fillRect(0, 222, 256, 34); g.fillStyle = '#23151a'; grid((x, y) => { g.beginPath(); g.ellipse(x, y, 7, 13, 0, 0, 7); g.fill(); }); },
  azul: (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#bfe6ff' : '#1769e0'; g.fillRect(0, i * 32, 256, 32); } },
  rosa: (g) => { g.fillStyle = '#ff9bd0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff27a'; grid((x, y) => star(g, x, y, 28)); },
};
export const KINDS = Object.keys(PAT); const mats = {};
export const sockMat = (k) => mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, PAT[k]), roughness: 0.95 }));

// veste meia num boneco blocado: bermuda + meião por cima do pé (sem sapato)
export function wear(ch, kL, kR) {
  [[ch.legL, kL], [ch.legR, kR]].forEach(([l, k]) => {
    const [p, shoe] = l.children; p.scale.y = 0.5; p.position.y = -0.25; shoe.visible = false;
    const m = sockMat(k); const a = box(0.4, 0.5, 0.42, m, 0, -0.68, 0, l), c = box(0.47, 0.12, 0.49, m, 0, -0.5, 0, l), f = box(0.46, 0.26, 0.8, m, 0, -0.87, 0.16, l); l.sock = [a, c, f];
  });
  return ch;
}

// pé da centopeia: origem no tornozelo de cima, perna desce em -y, dedos pra +z
function bugFoot(mat, skin, claw) {
  const g = new THREE.Group(); const sock = new THREE.Group(), bare = new THREE.Group(); g.add(sock, bare); bare.visible = false;
  cyl(0.21, 0.18, 0.5, mat, 0, -0.35, 0, sock, 16); const cf = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 18), mat); cf.rotation.x = Math.PI / 2; cf.position.y = -0.1; sock.add(cf); const f = ball(0.25, mat, V(0, -0.62, 0.16), sock, 18); f.scale.set(0.95, 0.8, 1.65);
  cyl(0.11, 0.12, 0.55, skin, 0, -0.3, 0, bare, 12); const b = ball(0.22, skin, V(0, -0.6, 0.1), bare, 18); b.scale.set(1.05, 0.7, 1.3); for (let i = 0; i < 3; i++) { ball(0.1, skin, V((i - 1) * 0.16, -0.63, 0.38 - Math.abs(i - 1) * 0.05), bare, 12); const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 8), claw); c.rotation.x = Math.PI / 2; c.position.set((i - 1) * 0.18, -0.63, 0.56 - Math.abs(i - 1) * 0.05); bare.add(c); }
  g.sock = sock; g.bare = bare; return g;
}
export function makeCemPes() {
  const N = 22, root = new THREE.Group(); const sk = M(0xe8322a, { roughness: 0.45 }), belly = M(0xffa06a, { roughness: 0.6 }), dk = M(0x8c1220, { roughness: 0.5 }), claw = M(0x2a1016);
  const segs = []; for (let i = 0; i < N; i++) { const g = new THREE.Group(); root.add(g); const b = ball(0.5, i % 2 ? sk : dk, V(0, 0, 0), g, 24); b.scale.set(1.05, 1, 0.72); const be = ball(0.42, belly, V(0, -0.16, 0), g, 18); be.scale.set(0.95, 0.95, 0.75);
    const fs = [-1, 1].map((s, j) => { const p = new THREE.Group(); p.position.set(s * 0.4, -0.1, 0); g.add(p); const up = cyl(0.11, 0.13, 0.5, sk, 0, -0.2, 0, p, 10); const k = KINDS[(i * 3 + j * 4 + 1) % KINDS.length]; const f = bugFoot(sockMat(k === 'fav' ? 'azul' : k), sk, claw); f.position.y = -0.38; p.add(f); p.s = s; p.foot = f; return p; }); g.fs = fs; segs.push(g); }
  const fav = segs[N - 4].fs[1]; { const i = fav.foot; fav.remove(i); fav.foot = bugFoot(sockMat('fav'), M(0xffb48c, { roughness: 0.6 }), claw); fav.foot.position.y = -0.38; fav.add(fav.foot); }
  const head = new THREE.Group(); root.add(head); const hb = ball(1, sk, V(0, 0, 0), head, 44); hb.scale.set(1.12, 1, 0.95);
  for (const s of [-1, 1]) { const ch = ball(0.2, 0xff8a7a, V(s * 0.85, -0.1, 0.52), head, 16); ch.scale.z = 0.5; }
  const eyes = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.43, 0.36, 0.7); e.rotation.y = s * 0.14; head.add(e); ball(0.38, glow(0xffe23a, 0.6), V(0, 0, 0), e, 28).castShadow = false; const lk = new THREE.Group(); e.add(lk); const p = ball(0.17, new THREE.MeshBasicMaterial({ color: 0x0b060f }), V(0, 0, 0.345), lk, 18); p.scale.z = 0.5; const h = ball(0.05, new THREE.MeshBasicMaterial({ color: 0xffffff }), V(0.06, 0.07, 0.42), lk, 10); p.castShadow = h.castShadow = false; e.look = lk; return e; });
  for (const s of [-1, 1]) for (const [x, y, r] of [[0.2, 0.83, 0.12], [0.55, 0.8, 0.09]]) { const q = ball(r, glow(0xfff27a, 0.5), V(s * x, y, 0.5), head, 14); ball(r * 0.45, new THREE.MeshBasicMaterial({ color: 0x0b060f }), V(s * x, y + r * 0.1, 0.5 + r * 0.75), head, 10); q.castShadow = false; }
  // antenas com pregador de roupa na ponta
  const ant = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.35, 0.85, 0.1); head.add(a); link(0.05, 0.06, dk, a).userData.to(V(0, 0, 0), V(s * 0.35, 0.65, 0.05)); link(0.04, 0.05, dk, a).userData.to(V(s * 0.35, 0.65, 0.05), V(s * 0.75, 0.95, 0.25)); const pg = new THREE.Group(); pg.position.set(s * 0.8, 0.95, 0.27); pg.rotation.z = -s * 0.9; a.add(pg); const pc = M(s > 0 ? 0x22c1ff : 0xffe14a); box(0.12, 0.6, 0.14, pc, -0.07, -0.05, 0, pg).rotation.z = 0.1; box(0.12, 0.6, 0.14, pc, 0.07, -0.05, 0, pg).rotation.z = -0.1; return a; });
  // espuma de sabão no alto da cabeça
  const foam = new THREE.Group(); head.add(foam); const fm = M(0xf4fbff, { roughness: 0.2, emissive: 0xcfe8ff, emissiveIntensity: 0.25 }); for (const [x, y, z, r] of [[0, 1.02, -0.1, 0.3], [0.25, 0.97, -0.2, 0.24], [-0.26, 0.98, -0.15, 0.22], [0.06, 1.22, -0.2, 0.2], [-0.5, 0.82, -0.3, 0.17], [0.5, 0.85, -0.3, 0.16]]) ball(r, fm, V(x, y, z), foam, 16);
  // bocona: escuro por dentro, dentes pontudos em cima e embaixo
  const mouth = new THREE.Group(); mouth.position.set(0, -0.36, 0); head.add(mouth); const mi = ball(0.82, M(0x3a0410), V(0, 0, 0.16), mouth, 32); const tm = M(0xfffbe6, { roughness: 0.2, emissive: 0xfffbe6, emissiveIntensity: 0.25 }); const tg = ball(0.4, 0xff6f9c, V(0, -0.5, 0.55), mouth, 18);
  const NT = 11, T = [[], []]; for (let j = 0; j < 2; j++) for (let i = 0; i < NT; i++) { const a = (i / (NT - 1) - 0.5) * 2.0; const c = Math.abs(i - 5) / 5; const t = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.36 - 0.12 * c, 8), tm); t.rotation.x = j ? 0 : Math.PI; const g = new THREE.Group(); g.position.set(Math.sin(a) * 0.9, 0, 0.14 + Math.cos(a) * 0.85); g.rotation.y = a; g.add(t); mouth.add(g); T[j].push([g, c]); }
  const smile = (o) => { mi.scale.set(1.08, 0.16 + 0.66 * o, 1.05); mi.position.y = -0.22 * o; tg.scale.set(1, 0.2 + 0.4 * o, 1); tg.position.y = -0.18 - 0.42 * o; T.forEach((r, j) => r.forEach(([g, c]) => { g.position.y = (j ? -0.08 - 0.6 * o * (1 - c * 0.8) : 0.06 + 0.06 * o) + c * c * 0.26; })); };
  const q0 = new THREE.Matrix4();
  // pts: espinha da cauda até a cabeça; look: alvo; s: tamanho da cabeça; open: boca; wig: agitação dos pés; R: lado direito do corpo; minZ: esconde o que ainda está na máquina
  const pose = (t, { pts, look, s = 1, open = 0.3, wig = 1, R = V(1, 0, 0), bare = false, tilt = 0, gaze = [0, 0], minZ = -99, splay = 1.15 }) => {
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const p = c.getSpacedPoints(N);
    segs.forEach((g, i) => { const a = p[i], T3 = c.getTangentAt(Math.min(0.999, (i + 0.01) / N)).normalize(); const r = R.clone().addScaledVector(T3, -R.dot(T3)).normalize(); const up = T3.clone().cross(r); q0.makeBasis(r, up, T3); g.quaternion.setFromRotationMatrix(q0); g.position.copy(a); g.visible = a.z > minZ;
      g.fs.forEach((f) => { const w = Math.sin(t * 13 + i * 0.9 + (f.s > 0 ? 0 : Math.PI)); f.rotation.set(-0.35 * w * wig, 0, f.s * (splay + 0.16 * w * wig)); f.foot.rotation.set(0, 0, -f.s * 0.25); }); });
    fav.foot.sock.visible = !bare; fav.foot.bare.visible = bare;
    head.position.copy(p[N]); head.scale.setScalar(s); head.up.set(0, 1, 0); head.lookAt(look); head.rotateZ(tilt); smile(open); eyes.forEach((e) => e.look.rotation.set(gaze[0], gaze[1], 0)); ant.forEach((a, i) => { a.rotation.set(0.15 * Math.sin(t * 6 + i), 0, 0.15 * Math.sin(t * 5 + i * 2)); });
  };
  // só os olhos acesos no escuro
  const soOlhos = (v) => { head.children.forEach((c) => { c.visible = !v || eyes.includes(c); }); };
  return { root, head, segs, fav, pose, eyes, soOlhos };
}

const sky = (stops) => canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([a, c]) => gr.addColorStop(a, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const putter = (c, x, z, ry = 0, f, pose) => { c.root.visible = true; c.root.position.set(x, 0, z); c.root.rotation.y = ry; if (f) c.setFace(f); if (pose) c.pose(pose[0], pose[1]); return c; };

function buildRua() {
  const scene = new THREE.Scene(); scene.background = sky([[0, '#2f86e0'], [0.6, '#84c6f7'], [1, '#e4f5ff']]); scene.fog = new THREE.Fog(0xcfeaff, 30, 110);
  scene.add(new THREE.HemisphereLight(0xdff1ff, 0x9a9a7e, 1.5)); const sun = new THREE.DirectionalLight(0xfff0d8, 2.5); sun.position.set(9, 16, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; { const c = sun.shadow.camera; c.left = -12; c.right = 12; c.top = 12; c.bottom = -12; c.far = 60; } scene.add(sun, sun.target);
  box(300, 0.1, 160, 0x6dbb4f, 0, -0.12, 0, scene).castShadow = false; box(60, 0.1, 5, 0xe3d4c2, -5, -0.05, 0, scene); for (let i = -14; i < 12; i++) box(0.05, 0.01, 5, 0xbfae9a, i * 2, 0.003, 0, scene); box(60, 0.1, 8, 0x4d4f5c, -5, -0.1, 6.6, scene);
  for (let i = -3; i <= 2; i++) { const h = makeHouse({ wall: [0xffd9a0, 0x9fd8c8, 0xf5a9b8, 0xa9c8f0][(i + 8) % 4], roof: [0xb8432f, 0x8a4b2f, 0x6d5a8c][(i + 9) % 3], door: [0x2f6fb5, 0xc0392b, 0x2e8b57][(i + 9) % 3] }); h.position.set(i * 9.5 + 2, 0, -9); scene.add(h); const t = makeTree(0.8); t.position.set(i * 9.5 + 6.8, 0, -4.4); scene.add(t); }
  addClouds(scene);
  // altar: x=40
  const A = new THREE.Group(); A.position.set(40, 0, 0); scene.add(A); box(3.2, 0.04, 14, 0xd81e3a, 0, 0.0, 3, A); const wm = M(0xffffff); for (const s of [-1, 1]) cyl(0.12, 0.12, 4.2, wm, s * 2.1, 2.1, -1.3, A); const arch = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.12, 10, 30, Math.PI), wm); arch.position.set(0, 4.2, -1.3); A.add(arch);
  for (let i = 0; i < 34; i++) { const k = i / 33; const a = k * Math.PI; const p = i % 2 ? V(Math.cos(a) * 2.1, 4.2 + Math.sin(a) * 2.1, -1.15) : V(i % 4 ? -2.1 : 2.1, 0.4 + (i / 34) * 3.8, -1.15); ball(0.26 + (i % 3) * 0.05, [0xff5a9a, 0xffffff, 0xffc21a, 0x58c26a][i % 4], p, A, 12); }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) box(1.8, 0.8, 0.3, wm, s * 3.3, 0.5, 1.2 + i * 1.6, A);
  const petals = []; for (let i = 0; i < 40; i++) { const p = box(0.12, 0.02, 0.1, i % 2 ? 0xff9bc4 : 0xffffff, 0, 0, 0, A); p.castShadow = false; petals.push(p); }
  // elenco
  const n = wear(CAST.narrator(), 'fav', 'listra'), dad = wear(makeChar({ shirt: 0x3f8f5a, pants: 0x3a3f55, hair: 0x2a1a10, face: 'smile' }), 'bola', 'abacaxi');
  const K = [wear(CAST.kid(0), 'coracao', 'zig'), wear(CAST.kid(1), 'xadrez', 'rosa'), wear(CAST.kid(3), 'melancia', 'azul')]; const vo = wear(makeChar({ shirt: 0x2e9b8a, pants: 0x5b3f78, hair: 0xe6e6ec, hairStyle: 'bun', face: 'grandma', scale: 0.9 }), 'zig', 'coracao'), tio = wear(CAST.adult(1), 'listra', 'rosa');
  const noivo = wear(makeChar({ shirt: 0x1a1a24, pants: 0x1a1a24, hair: 0x2a1a10, face: 'smile' }), 'bola', 'abacaxi'); box(0.4, 0.75, 0.04, 0xffffff, 0, 1.6, 0.25, noivo.body); box(0.3, 0.14, 0.06, 0xd81e3a, 0, 1.9, 0.28, noivo.body);
  const noiva = wear(makeChar({ shirt: 0xffffff, pants: 0xffffff, hair: 0x6b2e12, hairStyle: 'bun', face: 'laugh' }), 'xadrez', 'melancia'); const sk = cyl(0.52, 1.0, 0.8, 0xffffff, 0, 0.95, 0, noiva.body, 22); sk.scale.z = 0.8; const veu = box(1.15, 1.7, 0.06, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), 0, 0.2, -0.56, noiva.head); for (let i = 0; i < 5; i++) ball(0.1, i % 2 ? 0xff5a9a : 0xffffff, V(-0.4 + i * 0.2, 1.03, 0.4), noiva.head, 10); const bq = new THREE.Group(); bq.position.set(0, 1.35, 0.62); noiva.body.add(bq); for (let i = 0; i < 8; i++) ball(0.14, [0xff5a9a, 0xffc21a, 0xff3b3b][i % 3], V(Math.cos(i * 0.8) * 0.17, Math.sin(i * 0.8) * 0.17, (i % 2) * 0.08), bq, 10);
  const P = [n, dad, ...K, vo, tio, noivo, noiva]; scene.add(...P.map((c) => c.root)); const mon = makeCemPes(); scene.add(mon.root);
  const S = { scene, sun, n, dad, K, vo, tio, noivo, noiva, mon, put: putter };
  S.reset = (t) => { P.forEach((c) => { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.pose('idle', t); }); mon.root.visible = false; petals.forEach((p, i) => { p.position.set(Math.sin(i * 7.3) * 3 + Math.sin(t * 2 + i) * 0.2, 5.5 - ((t * 1.3 + i * 0.37) % 5.5), Math.cos(i * 3.1) * 1.6 + 0.6); p.rotation.set(t * 3 + i, i, t * 2); }); };
  S.sunAt = (x) => { sun.position.set(x + 7, 16, 14); sun.target.position.set(x, 0, 0); };
  return S;
}

function buildLavanderia() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0d1c);
  const hemi = new THREE.HemisphereLight(0xeaf6ff, 0x9a8f80, 1.4); scene.add(hemi); const key = new THREE.DirectionalLight(0xfff0d8, 1.7); key.position.set(4, 8, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; { const c = key.shadow.camera; c.left = -8; c.right = 8; c.top = 8; c.bottom = -8; c.far = 40; } scene.add(key);
  const spot = new THREE.PointLight(0xffe2c0, 0, 14, 1.0), inn = new THREE.PointLight(0x7dffd0, 0, 9, 1.0), rim = new THREE.PointLight(0x4a7dff, 0, 16, 1.0); scene.add(spot, inn, rim); inn.position.set(0, 1.9, -1.2);
  const tile = canvasTex(512, 512, (g) => { g.fillStyle = '#e9fbf7'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i * 3 + j * 5) % 7 === 0 ? '#ffb35a' : (i + j) % 2 ? '#6fd0c6' : '#8fe0d6'; g.fillRect(i * 128 + 4, j * 128 + 4, 120, 120); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping;
  const wallM = (x, y) => { const t = tile.clone(); t.repeat.set(x, y); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }); };
  box(8.2, 7, 0.1, wallM(3, 2.6), 0, 3.5, -2.65, scene); box(0.1, 7, 12.4, wallM(4.4, 2.6), -4.1, 3.5, 3.5, scene); box(0.1, 7, 12.4, wallM(4.4, 2.6), 4.1, 3.5, 3.5, scene); box(8.2, 7, 0.1, 0xffd9a8, 0, 3.5, 9.6, scene); box(8.4, 0.1, 12.4, 0xf2ead8, 0, 7.05, 3.5, scene).castShadow = false;
  const fl = canvasTex(256, 256, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#fff5e0' : '#e0705a'; g.fillRect(i * 128, j * 128, 128, 128); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(4, 6); box(8.2, 0.1, 12.4, new THREE.MeshStandardMaterial({ map: fl, roughness: 0.45 }), 0, -0.05, 3.5, scene);
  box(2.0, 3.9, 0.12, 0x8a5a3a, 1.8, 1.95, 9.5, scene); ball(0.1, 0xffc928, V(1.1, 1.9, 9.4), scene, 12);
  // máquina
  const mac = new THREE.Group(); scene.add(mac); const wh = M(0xf7f9fc, { roughness: 0.25 }), st = M(0xaeb8c4, { metalness: 0.6, roughness: 0.3 });
  const sh = new THREE.Shape(); sh.moveTo(-1.55, 0.1); sh.lineTo(1.55, 0.1); sh.lineTo(1.55, 3.9); sh.lineTo(-1.55, 3.9); sh.closePath(); const ho = new THREE.Path(); ho.absarc(0, 1.7, 1.08, 0, Math.PI * 2, true); sh.holes.push(ho); const fp = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false, curveSegments: 40 }), wh); fp.position.z = -0.12; fp.castShadow = fp.receiveShadow = true; mac.add(fp);
  for (const s of [-1, 1]) box(0.1, 3.8, 2.3, wh, s * 1.5, 2, -1.25, mac); box(3.1, 0.1, 2.4, wh, 0, 3.9, -1.2, mac);
  const dt = canvasTex(512, 256, (g) => { g.fillStyle = '#7f8c9c'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#39424f'; for (let i = 0; i < 20; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(13 + i * 25.6, 16 + j * 32, 6, 0, 7); g.fill(); } }); const drum = new THREE.Group(); drum.position.set(0, 1.7, 0); mac.add(drum);
  const dc = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 2.3, 36, 1, true), new THREE.MeshStandardMaterial({ map: dt, side: THREE.BackSide, metalness: 0.4, roughness: 0.4 })); dc.rotation.x = Math.PI / 2; dc.position.z = -1.25; drum.add(dc); const bk = new THREE.Mesh(new THREE.CircleGeometry(1.22, 36), M(0x2c3440)); bk.position.z = -2.38; drum.add(bk);
  const rg = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.1, 14, 44), st); rg.position.set(0, 1.7, 0.02); rg.castShadow = true; mac.add(rg);
  const door = new THREE.Group(); door.position.set(-1.25, 1.7, 0.1); mac.add(door); const dr = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.17, 14, 44), M(0x2f7de0, { roughness: 0.3 })); dr.position.set(1.25, 0, 0.1); dr.castShadow = true; door.add(dr); const gl = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 12, 0, Math.PI * 2, 0, 0.75), new THREE.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false })); gl.rotation.x = Math.PI / 2; gl.position.set(1.25, 0, -0.95); door.add(gl); box(0.14, 0.5, 0.2, st, 2.3, 0, 0.22, door);
  box(2.9, 0.75, 0.06, 0x2f7de0, 0, 3.42, 0.02, mac); const dial = cyl(0.25, 0.28, 0.16, 0xffd21f, -0.1, 3.42, 0.12, mac, 24); dial.rotation.x = Math.PI / 2; box(0.8, 0.45, 0.06, wh, -0.95, 3.42, 0.06, mac); const led = textPlane('LAVANDO', 0.95, 0.4, { bg: '#0b2a12', fg: '#6bff8a', size: 0.5, emissive: true }); led.position.set(0.88, 3.42, 0.06); mac.add(led);
  const clothes = new THREE.Group(); clothes.position.set(0, 1.7, -0.75); mac.add(clothes); KINDS.forEach((k, i) => { const a = i / KINDS.length * Math.PI * 2, r = 0.5 + (i % 3) * 0.14; const f = new THREE.Group(); f.position.set(Math.cos(a) * r, Math.sin(a) * r, (i % 2) * 0.2); f.rotation.z = a * 2; clothes.add(f); const b = ball(0.24, sockMat(k), V(0, 0, 0), f, 16); b.scale.set(0.9, 1.5, 0.8); const c = ball(0.22, sockMat(k), V(0.22, -0.32, 0), f, 16); c.scale.set(1.5, 0.8, 0.8); });
  const foam = new THREE.Group(); mac.add(foam); const fm = M(0xf7fcff, { roughness: 0.2, emissive: 0xd8eeff, emissiveIntensity: 0.2 }); for (let i = 0; i < 16; i++) ball(0.17 + (i % 4) * 0.05, fm, V(-0.8 + (i % 8) * 0.23, 0.95 + (i > 7 ? 0.18 : 0) + Math.abs((i % 8) - 3.5) * 0.06, -0.5 - (i > 7 ? 0.25 : 0)), foam, 14);
  // prateleira, cesto, varal de meias sozinhas
  box(2.0, 0.1, 0.7, 0xb5703a, -2.9, 4.6, -2.2, scene); for (const [x, c, h] of [[-3.4, 0xff5a3c, 0.8], [-2.8, 0x22b8ff, 0.65], [-2.3, 0xffd21f, 0.75]]) { box(0.42, h, 0.36, c, x, 4.65 + h / 2, -2.2, scene); cyl(0.1, 0.1, 0.16, 0xffffff, x, 4.73 + h, -2.2, scene); }
  const cesto = new THREE.Group(); scene.add(cesto); cyl(0.75, 0.6, 0.9, M(0xffa83a, { side: THREE.DoubleSide }), 0, 0.45, 0, cesto, 22); for (let i = 0; i < 9; i++) ball(0.28, sockMat(KINDS[i % KINDS.length === 0 ? 5 : i % KINDS.length]), V(Math.cos(i * 2.2) * 0.36, 0.95 + (i % 3) * 0.1, Math.sin(i * 2.2) * 0.36), cesto, 14).scale.set(1.2, 0.7, 0.9); cesto.position.set(-2.9, 0, 1.2);
  const varal = new THREE.Group(); scene.add(varal); const vl = cyl(0.025, 0.025, 8, 0xffffff, 0, 5.35, 1.2, varal); vl.rotation.z = Math.PI / 2; const vs = []; for (let i = 0; i < 8; i++) { const f = new THREE.Group(); f.position.set(-3.5 + i, 5.35, 1.2); varal.add(f); const m = sockMat(KINDS[(i * 3 + 1) % KINDS.length]); box(0.34, 0.75, 0.12, m, 0, -0.4, 0, f); box(0.6, 0.3, 0.12, m, 0.14, -0.78, 0, f); box(0.08, 0.26, 0.18, 0xd9a05a, 0, 0.02, 0, f); vs.push(f); }
  // meia preferida solta
  const meia = new THREE.Group(); scene.add(meia); const fv = sockMat('fav'); cyl(0.2, 0.17, 0.55, fv, 0, -0.28, 0, meia, 16).scale.z = 0.75; const cf = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.055, 8, 18), fv); cf.rotation.x = Math.PI / 2; meia.add(cf); const mf = ball(0.23, fv, V(0, -0.6, 0.16), meia, 18); mf.scale.set(0.8, 0.8, 1.6);
  // pé de dentro da máquina (perna comprida que sai do tambor)
  const leg = new THREE.Group(); scene.add(leg); const skm = M(0xe8322a, { roughness: 0.45 }); const l1 = link(0.14, 0.16, skm, leg), l2 = link(0.15, 0.17, skm, leg), kn = ball(0.18, skm, V(0, 0, 0), leg, 16), lf = bugFoot(fv, skm, M(0x2a1016)); leg.add(lf);
  const n = wear(CAST.narrator(), 'listra', 'coracao'), mom = wear(CAST.mom(), 'xadrez', 'rosa'); scene.add(n.root, mom.root); const mon = makeCemPes(); scene.add(mon.root);
  const S = { scene, n, mom, mon, mac, door, drum, clothes, foam, cesto, varal, meia, leg, key, spot, inn, rim, hemi, put: putter };
  S.night = () => { hemi.intensity = 0.3; hemi.color.set(0x8098ff); key.intensity = 0.35; key.color.set(0x9fb6ff); };
  S.reset = (t) => { hemi.intensity = 1.4; hemi.color.set(0xeaf6ff); key.intensity = 1.7; key.color.set(0xfff0d8); spot.intensity = inn.intensity = rim.intensity = 0; spot.color.set(0xffe2c0); inn.color.set(0x7dffd0); for (const c of [n, mom]) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.pose('idle', t); } n.setFace('neutral'); mom.setFace('tired'); mon.root.visible = meia.visible = leg.visible = false; mon.soOlhos(false); inn.position.set(0, 1.9, -1.2); door.rotation.y = 0; door.visible = true; clothes.visible = foam.visible = true; clothes.rotation.z = 0; mac.position.set(0, 0, 0); mac.rotation.z = 0; varal.visible = cesto.visible = true; vs.forEach((f, i) => { f.rotation.z = Math.sin(t * 2 + i) * 0.08; }); meia.rotation.set(0, 0, 0); meia.scale.setScalar(1); };
  S.spin = (t, k = 1) => { clothes.rotation.z = -t * 9 * k; mac.rotation.z = Math.sin(t * 34) * 0.008 * k; mac.position.y = Math.abs(Math.sin(t * 27)) * 0.03 * k; };
  S.foot = (a, k, b, ry, rx, wig = 0) => { leg.visible = true; l1.userData.to(a, k); l2.userData.to(k, b); kn.position.copy(k); lf.position.copy(b); lf.rotation.set(rx + wig, ry, 0); };
  S.hand = (ch, side = 'R') => { ch.root.updateWorldMatrix(true, true); return ch['arm' + side].localToWorld(V(0, -1.05, 0.05)); };
  return S;
}
export const BUILDERS = { ruaMeia: buildRua, lavanderia: buildLavanderia };
