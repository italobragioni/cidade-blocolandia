import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar, makeHouse, makeTree, addClouds } from './world.js';
import { CAST } from './sets.js';
import { makeDog } from './sets4.js';
// "Nessa cidade" — o semáforo de quatro cores.
// cruzamento: avenida ao longo do eixo x (asfalto z[-4,4]), faixa de pedestre em x[-1.9,1.9]. Calçada do narrador: z<-4 (todo mundo olha pra +z).
// Semáforo no poste (2.1, z=-4.5), de frente pra +z, com vermelho/amarelo/verde/roxo. O Zebrão (gigante listrado de preto e branco) atravessa de +z pra -z.

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ball = (r, mat, p, par, seg = 28) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), typeof mat === 'number' ? M(mat) : mat); m.position.copy(p); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
function link(r0, r1, mat, parent, seg = 18) {
  const m = cyl(r0, r1, 1, mat, 0, 0, 0, parent, seg);
  m.userData.to = (a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
  return m;
}
const glow = (c, k) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.35 });
const BLACK = new THREE.MeshBasicMaterial({ color: 0x0b060f }), WHITE = new THREE.MeshBasicMaterial({ color: 0xffffff });
const stripes = (n, wav = 0, w = 512) => { const t = canvasTex(w, 512, (g, W, H) => { g.fillStyle = '#f6f3fa'; g.fillRect(0, 0, W, H); g.fillStyle = '#15101c'; for (let i = 0; i < n; i++) { const y0 = (i + 0.25) * H / n, h = H / n * 0.5; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, y0 + Math.sin(x / W * Math.PI * 4 + i) * wav); for (let x = W; x >= 0; x -= 8) g.lineTo(x, y0 + h + Math.sin(x / W * Math.PI * 4 + i + 0.7) * wav); g.fill(); } }); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }); };
const sky = (stops) => canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([a, c]) => gr.addColorStop(a, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

// mãos na frente dos olhos: kL/kR 0..1
export function cover(ch, kL = 1, kR = kL) {
  const dn = V(0, -1, 0);
  for (const [a, s, k] of [[ch.armL, -1, kL], [ch.armR, 1, kR]]) { const q = new THREE.Quaternion().setFromUnitVectors(dn, V(-s * 0.5, 0.5, 0.74).normalize()); a.quaternion.slerp(q, k); }
}

function makeEye(r, iris) {
  const g = new THREE.Group(); ball(r, glow(0xfffbe8, 0.35), V(0, 0, 0), g).castShadow = false;
  const look = new THREE.Group(); g.add(look); const i = ball(r * 0.62, glow(iris, 0.8), V(0, 0, r * 0.48), look); i.castShadow = false;
  const p = ball(r * 0.34, BLACK, V(0, 0, r * 0.84), look); p.castShadow = false; const h = ball(r * 0.12, WHITE, V(r * 0.22, r * 0.3, r * 1.08), look); h.castShadow = false;
  const lm = M(0x2a1f36, { side: THREE.DoubleSide }); const up = new THREE.Mesh(new THREE.SphereGeometry(r * 1.1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), lm), dn = up.clone(); g.add(up, dn);
  g.open = (k) => { up.rotation.x = -k * 1.05; dn.rotation.x = Math.PI + k * 1.2; }; g.look = look; g.pupil = p; g.open(1); return g;
}

// Zebrão: gigante listrado, pernas e braços compridos, sorriso de dentes quadrados. Cabeça de raio ~1 olhando pra +z local.
export function makeZebrao() {
  const root = new THREE.Group(); const S1 = stripes(7), SB = stripes(9, 10), SH = stripes(8, 12), dark = M(0x1a1422), mane = M(0x7a2be0, { roughness: 0.6 }), nail = M(0x7a2be0, { roughness: 0.3 });
  const body = ball(1, SB, V(0, 0, 0), root, 40); body.scale.set(1.5, 2.1, 1.3);
  const legs = [0, 1].map(() => ({ a: link(0.36, 0.3, S1, root), b: link(0.3, 0.22, S1, root), k: ball(0.36, dark, V(0, 0, 0), root), f: (() => { const f = new THREE.Group(); root.add(f); const s = ball(0.5, 0xf6f3fa, V(0, 0.2, 0.3), f); s.scale.set(0.95, 0.5, 1.5); for (let i = 0; i < 4; i++) { const t = ball(0.17, 0xf6f3fa, V((i - 1.5) * 0.26, 0.15, 1.02 - Math.abs(i - 1.2) * 0.07), f); const n = ball(0.11, nail, V((i - 1.5) * 0.26, 0.22, 1.13 - Math.abs(i - 1.2) * 0.07), f); n.scale.y = 0.6; } return f; })() }));
  const arms = [0, 1].map(() => ({ a: link(0.24, 0.2, S1, root), b: link(0.2, 0.15, S1, root), k: ball(0.24, dark, V(0, 0, 0), root), h: (() => { const h = new THREE.Group(); root.add(h); ball(0.3, 0xf6f3fa, V(0, 0, 0), h); const fs = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.position.set((i - 1.5) * 0.17, -0.1, 0); h.add(g); const f = cyl(0.08, 0.07, 0.75, 0xf6f3fa, 0, -0.35, 0, g, 10); ball(0.085, nail, V(0, -0.74, 0.02), g, 12); g.rotation.z = (i - 1.5) * 0.16; fs.push(g); } h.fs = fs; return h; })() }));
  const NN = 12, neck = []; for (let i = 0; i < NN; i++) neck.push(ball(0.42, i % 2 ? 0xf6f3fa : dark, V(0, 0, 0), root, 20));
  const head = new THREE.Group(); root.add(head); const sk = ball(1, SH, V(0, 0, 0), head, 48); sk.scale.set(1.08, 1.12, 0.95);
  for (let i = 0; i < 9; i++) { const a = -0.35 + i * 0.36; for (const c of [-1, 0, 1]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.2, c ? 0.6 : 0.85, 6), mane); const n = V(c * 0.24, Math.cos(a), -Math.sin(a)).normalize(); m.position.set(n.x * 1.25, n.y * 1.25, n.z * 1.1); m.quaternion.setFromUnitVectors(V(0, 1, 0), V(c * 0.5, n.y, n.z).normalize()); m.castShadow = true; head.add(m); } }
  for (const s of [-1, 1]) { const e = ball(0.26, SH, V(s * 0.72, 1.08, -0.1), head); e.scale.set(0.75, 1.7, 0.45); e.rotation.z = -s * 0.4; const i = ball(0.17, 0xff7ac0, V(s * 0.73, 1.08, 0.02), head); i.scale.set(0.7, 1.6, 0.3); i.rotation.z = -s * 0.4; }
  const eyes = [-1, 1].map((s) => { const e = makeEye(0.36, 0xa020ff); e.position.set(s * 0.42, 0.32, 0.72); e.rotation.y = s * 0.12; head.add(e); return e; });
  for (const s of [-1, 1]) ball(0.055, BLACK, V(s * 0.12, 0.1, 0.97), head, 10);
  // sorrisão: boca escura + gengiva + dentes quadrados em cima e embaixo, na superfície da cabeça
  const mouth = new THREE.Group(); mouth.position.set(0, -0.42, 0); head.add(mouth);
  const mi = ball(0.8, M(0x4a0820), V(0, 0, 0.16), mouth, 32); const tM = M(0xfffbe6, { roughness: 0.2, emissive: 0xfffbe6, emissiveIntensity: 0.25 }), gum = M(0xe0457a, { roughness: 0.4 });
  const N = 9, T = [[], []]; for (let j = 0; j < 2; j++) for (let i = 0; i < N; i++) { const a = (i / (N - 1) - 0.5) * 1.9; const g = new THREE.Group(); g.position.set(Math.sin(a) * 0.86, 0, 0.14 + Math.cos(a) * 0.82); g.rotation.y = a; const c = Math.abs(i - (N - 1) / 2) / 4; const t = box(0.185, 0.3 - c * 0.08, 0.1, tM, 0, 0, 0, g); const gu = ball(0.11, gum, V(0, (j ? -1 : 1) * 0.16, -0.01), g, 10); gu.scale.set(1.05, 0.7, 0.7); mouth.add(g); T[j].push([g, c]); }
  const smile = (open) => { mi.scale.set(1.05, 0.2 + 0.66 * open, 1.05); mi.position.set(0, -0.2 * open, 0.16 + 0.05 * open); T.forEach((r, j) => r.forEach(([g, c]) => { g.position.y = (j ? -0.14 - 0.55 * open * (1 - c * 0.75) : 0.14 + 0.03 * open) + c * c * 0.28; })); };
  const nv = V(0, 0, 0);
  const tube = (o, a, b, bend) => { const m = a.clone().lerp(b, 0.5).add(bend); o.a.userData.to(a, m); o.b.userData.to(m, b); o.k.position.copy(m); };
  // pose: hip = centro do corpo; feet [L,R] = chão (y = altura do pé); hands [L,R]; h = cabeça; look = alvo; dir = direção que ele anda (ângulo y); tip = ponta do pé 0..1
  const pose = (t, { hip, feet, hands, h, s = 1, look, open = 0, eye = 1, dir = Math.PI, tip = 0.5, tilt = 0, gaze = [0, 0] }) => {
    body.position.copy(hip); body.rotation.set(0, dir, Math.sin(t * 2) * 0.05); const rt = V(Math.cos(dir), 0, -Math.sin(dir)), fw = V(Math.sin(dir), 0, Math.cos(dir));
    legs.forEach((l, i) => { const sd = i ? 1 : -1; const f = feet[i]; const heel = f.clone().add(V(0, 0.35 + 0.75 * tip, 0)); tube(l, hip.clone().addScaledVector(rt, sd * 0.7).add(V(0, -1.2, 0)), heel, fw.clone().multiplyScalar(0.9).addScaledVector(rt, sd * 0.35)); l.f.position.copy(f).add(V(0, 0.62 * tip, 0)); l.f.rotation.set(0, 0, 0); l.f.rotation.order = 'YXZ'; l.f.rotation.y = dir; l.f.rotation.x = tip * 0.75; });
    arms.forEach((l, i) => { const sd = i ? 1 : -1; const hd = hands ? hands[i] : hip.clone().addScaledVector(rt, sd * 2.3).addScaledVector(fw, 1.4).add(V(0, 0.6 + Math.sin(t * 3 + i * 2) * 0.2, 0)); const sh = hip.clone().addScaledVector(rt, sd * 1.25).add(V(0, 0.9, 0)); tube(l, sh, hd, V(0, -0.5, 0).addScaledVector(rt, sd * 0.8)); l.h.position.copy(hd); l.h.rotation.order = 'YXZ'; l.h.rotation.set(hands ? -0.2 : 0.3, dir, 0); });
    head.position.copy(h); head.scale.setScalar(s); head.rotation.set(0, 0, 0); head.lookAt(look); head.rotateZ(tilt); smile(open); eyes.forEach((e) => { e.open(eye); e.look.rotation.set(gaze[0], gaze[1], 0); });
    const a = hip.clone().add(V(0, 1.7, 0)).addScaledVector(fw, 0.2); const back = V(0, 0, -1).applyQuaternion(head.quaternion); const b = h.clone().addScaledVector(back, 0.6 * s).add(V(0, -0.35 * s, 0)); const c1 = a.clone().add(V(0, 1.8, 0)), c2 = b.clone().addScaledVector(back, 1.4).add(V(0, 0.4, 0));
    neck.forEach((m, i) => { const k = i / (NN - 1), q = 1 - k; m.position.copy(nv).addScaledVector(a, q * q * q).addScaledVector(c1, 3 * q * q * k).addScaledVector(c2, 3 * q * k * k).addScaledVector(b, k * k * k); m.scale.setScalar(1.35 - 0.3 * k); });
  };
  return { root, head, eyes, legs, arms, pose };
}

// semáforo de 4 cores: caixa com centro na origem, lentes pra +z
export function makeSemaforo() {
  const g = new THREE.Group(); const yb = M(0x1d1a26, { roughness: 0.45 }); box(1.15, 4.0, 0.6, yb, 0, 0, 0, g); box(1.35, 4.2, 0.12, 0xffc21a, 0, 0, -0.26, g);
  const L = {}; [['r', 0xff2418, 1.42], ['y', 0xffb300, 0.5], ['g', 0x1fe05a, -0.42], ['p', 0x8c14ff, -1.36]].forEach(([k, c, y]) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0, roughness: 0.25 }); const r = k === 'p' ? 0.43 : 0.36; const l = ball(r, m, V(0, y, 0.28), g, 32); l.scale.z = 0.5; l.castShadow = false; const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.03, 0.05, 10, 32), M(0x3a3348)); ring.position.set(0, y, 0.31); g.add(ring); const v = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.06, r + 0.06, 0.42, 28, 1, true, Math.PI * 0.5, Math.PI), M(0x1d1a26, { side: THREE.DoubleSide })); v.rotation.x = Math.PI / 2; v.position.set(0, y + 0.02, 0.5); g.add(v); L[k] = { m, l, c }; });
  g.set = (k, a = 1) => { for (const q in L) { const on = q === k ? a : 0; L[q].m.emissiveIntensity = 1.3 * on; L[q].m.color.set(L[q].c).multiplyScalar(on ? 1 : 0.22); L[q].l.scale.set(1 + 0.06 * on, 1 + 0.06 * on, 0.5); } }; g.L = L; return g;
}

function makeCar(color, who) {
  const root = new THREE.Group(), b = new THREE.Group(); root.add(b); const cm = M(color, { roughness: 0.3 }), dk = M(0x17131c), cr = M(0xc9ced6, { metalness: 0.5, roughness: 0.3 });
  box(1.8, 0.75, 3.9, cm, 0, 0.8, 0, b); box(1.7, 0.12, 2.0, cm, 0, 2.12, -0.35, b); for (const x of [-0.8, 0.8]) for (const z of [-1.28, 0.58]) box(0.1, 0.95, 0.1, cm, x, 1.6, z, b); box(1.9, 0.2, 0.2, cr, 0, 0.55, 1.97, b); box(1.9, 0.2, 0.2, cr, 0, 0.55, -1.97, b);
  for (const s of [-1, 1]) { ball(0.19, glow(0xfff0b0, 1.2), V(s * 0.62, 0.92, 1.93), b, 16).castShadow = false; } box(0.7, 0.08, 0.06, dk, 0, 0.9, 1.97, b);
  const wheels = []; for (const x of [-0.85, 0.85]) for (const z of [-1.2, 1.2]) { const w = new THREE.Group(); w.position.set(x, 0.4, z); root.add(w); cyl(0.4, 0.4, 0.28, 0x161616, 0, 0, 0, w, 22).rotation.z = Math.PI / 2; cyl(0.18, 0.18, 0.3, cr, 0, 0, 0, w, 6).rotation.z = Math.PI / 2; wheels.push(w); }
  who.root.scale.setScalar(0.62); who.root.position.set(0, 0.72, -0.3); b.add(who.root); root.b = b; root.who = who; root.drive = (t, v) => { wheels.forEach((w) => { w.rotation.x = t * 9 * v; }); b.position.y = Math.abs(Math.sin(t * 12)) * 0.04 * v; }; return root;
}

function buildCruzamento() {
  const scene = new THREE.Scene(); const dia = sky([[0, '#2f86e0'], [0.6, '#84c6f7'], [1, '#e4f5ff']]), rox = sky([[0, '#1a0638'], [0.5, '#5a189a'], [0.8, '#b04be0'], [1, '#f09be8']]);
  const hemi = new THREE.HemisphereLight(0xdff1ff, 0x8a8f6e, 1.4); scene.add(hemi); const sun = new THREE.DirectionalLight(0xfff0d8, 2.5); sun.position.set(9, 18, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; { const c = sun.shadow.camera; c.left = -18; c.right = 18; c.top = 18; c.bottom = -18; c.far = 60; } scene.add(sun);
  const key = new THREE.PointLight(0xffe8f8, 0, 16, 1.0), rim = new THREE.PointLight(0xb040ff, 0, 18, 1.0); scene.add(key, rim);
  box(260, 0.1, 160, 0x6dbb4f, 0, -0.12, 0, scene).castShadow = false; box(200, 0.1, 8, 0x4d4f5c, 0, -0.05, 0, scene); for (let x = -60; x < 60; x += 4) if (Math.abs(x + 1) > 4) box(2, 0.012, 0.18, 0xffe08a, x + 1, 0.01, 0, scene);
  for (let i = 0; i < 7; i++) box(3.8, 0.014, 0.6, 0xf7f7fb, 0, 0.012, -3.45 + i * 1.15, scene);
  for (const s of [-1, 1]) { box(200, 0.2, 3.4, 0xd9cdc2, 0, 0.02, s * 5.7, scene); for (let i = -4; i <= 4; i++) { const h = makeHouse({ wall: [0xffd9a0, 0x9fd8c8, 0xf5a9b8, 0xa9c8f0][(i + 8 + (s > 0 ? 2 : 0)) % 4], roof: [0xb8432f, 0x8a4b2f, 0x6d5a8c][(i + 9) % 3], door: [0x2f6fb5, 0xc0392b, 0x2e8b57][(i + 9) % 3] }); h.position.set(i * 9.5 + (s > 0 ? 4 : 1), 0, s * 13.5); h.rotation.y = s > 0 ? Math.PI : 0; scene.add(h); const t = makeTree(0.8); t.position.set(i * 9.5 + (s > 0 ? -1 : 5.8), 0, s * 8.6); scene.add(t); } }
  addClouds(scene); const clouds = scene.children.slice(-9);
  const post = cyl(0.13, 0.17, 6.9, 0x4a4450, 2.1, 3.45, -4.9, scene); const sem = makeSemaforo(); sem.position.set(2.1, 5.3, -4.5); scene.add(sem);
  // elenco
  const n = CAST.narrator(), mom = CAST.mom(), kids = [0, 1, 3].map((i) => CAST.kid(i)), vovo = makeChar({ shirt: 0x2e9b8a, pants: 0x5b3f78, hair: 0xe6e6ec, hairStyle: 'bun', face: 'grandma', scale: 0.92 }), tio = CAST.adult(1);
  const guarda = makeChar({ shirt: 0xd8ff2e, pants: 0x1d2a4a, hair: 0x1d2a4a, hairStyle: 'cap', face: 'neutral' }); box(1.02, 0.14, 0.52, 0xf4f4f4, 0, 1.62, 0, guarda.body); box(1.02, 0.14, 0.52, 0xf4f4f4, 0, 1.3, 0, guarda.body); box(0.24, 0.2, 0.04, 0xffd21f, 0, 0.98, 0.49, guarda.head); box(0.56, 0.3, 0.02, 0xffffff, 0, 1.78, 0.26, guarda.body).visible = false;
  const apito = new THREE.Group(); apito.position.set(0, 0.15, 0.56); guarda.head.add(apito); cyl(0.09, 0.09, 0.1, 0xff3b30, 0, 0, 0.1, apito).rotation.z = Math.PI / 2; box(0.1, 0.06, 0.16, 0xff3b30, 0, 0.05, 0, apito);
  const dog = makeDog({ color: 0xe0a050, dark: 0x8a5527, scale: 0.85 }); box(0.8, 0.14, 0.72, 0xff3b30, 0, -0.26, 0.05, dog.head); const dEyes = dog.head.children.filter((c) => c.geometry && Math.abs(c.position.z - 0.46) < 0.01);
  // motoboy
  const moto = new THREE.Group(); scene.add(moto); const red = M(0xe02a2a, { roughness: 0.3 }), blk = M(0x18161d); const mw = []; for (const z of [-0.95, 0.95]) { const w = new THREE.Group(); w.position.set(0, 0.5, z); moto.add(w); const t = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.13, 12, 28), blk); t.rotation.y = Math.PI / 2; t.castShadow = true; w.add(t); box(0.06, 0.7, 0.06, 0xcccccc, 0, 0, 0, w); box(0.06, 0.06, 0.7, 0xcccccc, 0, 0, 0, w); mw.push(w); }
  box(0.36, 0.45, 1.0, red, 0, 0.95, 0.1, moto); box(0.38, 0.14, 0.9, blk, 0, 1.2, -0.45, moto); box(0.4, 0.5, 0.3, red, 0, 1.3, 0.82, moto); ball(0.16, glow(0xfff0b0, 1.4), V(0, 1.35, 0.98), moto, 16); const hb = cyl(0.04, 0.04, 1.1, blk, 0, 1.62, 0.72, moto); hb.rotation.z = Math.PI / 2; for (const s of [-1, 1]) link(0.05, 0.05, 0xb0b0b8, moto, 8).userData.to(V(s * 0.12, 0.5, 0.95), V(s * 0.12, 1.6, 0.72));
  const boy = makeChar({ shirt: 0xff7a1a, pants: 0x2b2b3a, hair: 0x2a1a10, face: 'neutral', scale: 0.9 }); boy.root.position.set(0, 1.15, -0.4); moto.add(boy.root); const hel = new THREE.Mesh(new THREE.SphereGeometry(0.72, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), M(0x1a1a22, { roughness: 0.2, side: THREE.DoubleSide })); hel.position.set(0, 0.5, -0.13); hel.rotation.x = -0.62; boy.head.add(hel); boy.head.children.filter((c) => c.position.y > 0.6 && c !== hel).forEach((c) => { c.visible = false; }); const bag = box(1.15, 1.1, 0.8, 0xe02a2a, 0, 1.75, -0.75, boy.body); const bt = textPlane('LANCHE', 1.1, 0.4, { bg: '#e02a2a', fg: '#fff', size: 0.8 }); bt.position.set(0, 1.75, -1.16); bt.rotation.y = Math.PI; boy.body.add(bt);
  const carA = makeCar(0xffc21a, CAST.adult(2)), carB = makeCar(0x2fa8e0, CAST.adult(4)), carC = makeCar(0xe8485a, CAST.adult(0)); scene.add(carA, carB, carC);
  const mon = makeZebrao(); scene.add(mon.root);
  const people = [n, mom, ...kids, vovo, tio, guarda]; scene.add(dog.root, ...people.map((p) => p.root));
  const S = { scene, hemi, sun, key, rim, sem, post, narrator: n, mom, kids, vovo, tio, guarda, dog, moto, boy, mw, carA, carB, carC, mon, V, apito };
  S.roxo = (k) => { // 0 = dia, 1 = roxo
    const c = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k); scene.background = k > 0.5 ? rox : dia; scene.fog = new THREE.Fog(c(0xcfeaff, 0x7a2bc0), 30, 110); hemi.color.copy(c(0xdff1ff, 0xc88cff)); hemi.groundColor.copy(c(0x8a8f6e, 0x4a2068)); hemi.intensity = 1.4 - 0.35 * k; sun.color.copy(c(0xfff0d8, 0xd9a0ff)); sun.intensity = 2.5 - 1.1 * k; clouds.forEach((q) => { q.visible = k < 0.5; }); if (k > 0.5) sem.set('p', k);
  };
  S.reset = (t) => {
    for (const p of people) { p.root.visible = false; p.root.rotation.set(0, 0, 0); p.pose('idle', t); p.head.rotation.set(0, 0, 0); } n.setFace('neutral'); mom.setFace('tired'); dog.root.visible = moto.visible = mon.root.visible = false; carA.visible = carB.visible = carC.visible = false; key.intensity = rim.intensity = 0; key.color.set(0xffe8f8); sem.rotation.set(0, 0, 0); sem.set('r'); S.roxo(0); dEyes.forEach((e) => e.scale.set(1, 1, 1)); dog.legs.forEach((l) => l.scale.set(1, 1, 1)); for (const c of [carA, carB, carC]) { c.who.pose('sitdesk', t); c.who.setFace('neutral'); c.drive(t, 0); }
  };
  S.put = (c, x, z, ry = 0, f, pose) => { c.root.visible = true; c.root.position.set(x, 0.12, z); c.root.rotation.y = ry; if (f) c.setFace(f); if (pose) c.pose(pose[0], pose[1]); return c; };
  S.car = (c, x, z, dir) => { c.visible = true; c.position.set(x, 0, z); c.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; return c; };
  S.sleepers = (t) => { S.car(carA, -4.6, -2, 1); S.car(carB, 4.6, 2, -1); S.car(carC, -9.2, -2, 1); for (const c of [carA, carB, carC]) { c.who.setFace('asleep'); cover(c.who, 1); } };
  S.dogEyes = (k) => { dEyes.forEach((e) => { e.scale.y = 1 - 0.8 * k; }); };
  S.zebra = (t, o) => { mon.root.visible = true; mon.pose(t, o); };
  return S;
}
export const BUILDERS = { cruzamento: buildCruzamento };
