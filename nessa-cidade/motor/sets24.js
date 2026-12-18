import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar, makeHouse, makeTree } from './world.js';
import { CAST } from './sets.js';
// "Nessa cidade" — ninguém compra do carro do ovo.
// ruaOvo: rua ao longo do eixo z (asfalto x[-3.5,3.5]), o carro do ovo olha pra +z. Prédio de janelas em x=60, janela da vó em x=90 (paredes viradas pra +z, z=0).
// quartoOvo: quarto x[-4,4.4] z[-4,4], janelão sem vidro na parede do fundo (x 0–3.6, y 1.2–4.4) e a Dona Choca (galinha gigante de bobes) lá fora.

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ball = (r, mat, p, par, seg = 24) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), typeof mat === 'number' ? M(mat) : mat); m.position.copy(p); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
const cone = (r, h, mat, p, par, seg = 10) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), typeof mat === 'number' ? M(mat) : mat); m.position.copy(p); m.castShadow = true; par.add(m); return m; };
function link(r0, r1, mat, parent, seg = 12) {
  const m = cyl(r0, r1, 1, mat, 0, 0, 0, parent, seg);
  m.userData.to = (a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
  return m;
}
const glow = (c, k) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.3 });
const BLACK = new THREE.MeshBasicMaterial({ color: 0x0d0508 }), WHITE = new THREE.MeshBasicMaterial({ color: 0xffffff });

// olho (olha pra +z): branco, íris laranja, pupila em fenda e pálpebra. open 0..1
function makeEye(r, lid, iris = 0xff8a00) {
  const g = new THREE.Group(); ball(r, glow(0xfff4d0, 0.35), V(0, 0, 0), g).castShadow = false;
  const look = new THREE.Group(); g.add(look);
  const i = ball(r * 0.68, glow(iris, 0.6), V(0, 0, r * 0.42), look); i.castShadow = false;
  const p = ball(r * 0.36, BLACK, V(0, 0, r * 0.82), look); p.scale.set(0.55, 1.35, 0.8); p.castShadow = false;
  const h = ball(r * 0.13, WHITE, V(r * 0.25, r * 0.35, r * 1.02), look); h.castShadow = false;
  const lm = M(lid, { roughness: 0.5, side: THREE.DoubleSide });
  const up = new THREE.Mesh(new THREE.SphereGeometry(r * 1.12, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lm), dn = up.clone(); g.add(up, dn);
  g.open = (k) => { g.visible = k > 0.02; up.rotation.x = -k * 1.0; dn.rotation.x = Math.PI + k * 1.25; };
  g.look = look; g.open(1); return g;
}

// ovo com olho escondido
export function makeEgg(r, hero = false, color = 0xf2d2ae) {
  const g = new THREE.Group(); const m = ball(r, M(color, { roughness: 0.45 }), V(0, 0, 0), g, hero ? 32 : 12); m.scale.set(1, 1.28, 1);
  if (hero) {
    const e = makeEye(r * 0.52, color, 0xff6a00); e.position.set(0, r * 0.1, r * 0.66); g.add(e); g.eye = e;
    const cr = canvasTex(256, 256, (q) => { q.strokeStyle = '#3a1608'; q.lineWidth = 9; q.lineJoin = 'round'; const z = (p) => { q.beginPath(); q.moveTo(...p[0]); p.slice(1).forEach((a) => q.lineTo(...a)); q.stroke(); }; z([[40, 40], [70, 70], [60, 95], [95, 115], [80, 150]]); z([[215, 30], [190, 62], [205, 92], [170, 110]]); z([[70, 70], [105, 60], [120, 85]]); });
    const c = new THREE.Mesh(new THREE.SphereGeometry(r * 1.012, 32, 20, Math.PI * 0.12, Math.PI * 0.76, 0.35, 1.6), new THREE.MeshStandardMaterial({ map: cr, transparent: true })); c.scale.set(1, 1.28, 1); g.add(c); g.crack = c;
  }
  return g;
}
// cartela de ovos n x m; heroes = índices com olho
export function makeTray(n = 5, m = 6, r = 0.13, heroes = []) {
  const g = new THREE.Group(); const sx = r * 2.15; const w = n * sx + 0.06, d = m * sx + 0.06;
  const cm = M(0x8d8f9c, { roughness: 1 }); box(w, 0.1, d, cm, 0, 0.05, 0, g); box(w, 0.1, 0.04, cm, 0, 0.14, d / 2, g); box(w, 0.1, 0.04, cm, 0, 0.14, -d / 2, g); box(0.04, 0.1, d, cm, w / 2, 0.14, 0, g); box(0.04, 0.1, d, cm, -w / 2, 0.14, 0, g);
  const eggs = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = j * n + i; const e = makeEgg(r, heroes.includes(k), k % 3 ? 0xf2d2ae : 0xe3b184); e.position.set((i - (n - 1) / 2) * sx, 0.1 + r * 1.05, (j - (m - 1) / 2) * sx); g.add(e); eggs.push(e); if (e.eye) { e.eye.open(0); e.crack.visible = false; } }
  return { root: g, eggs, w, d };
}

// pintinho-monstro: bola felpuda com olhão e bico de dentinhos
export function makePinto(color = 0xffd21f) {
  const root = new THREE.Group(); const b = new THREE.Group(); root.add(b); const fm = M(color, { roughness: 0.95 });
  ball(0.3, fm, V(0, 0.36, 0), b); for (let i = 0; i < 90; i++) { const a = i * 2.4, y = 1 - 2 * (i + 0.5) / 90, q = Math.sqrt(1 - y * y); const n = V(Math.cos(a) * q, y, Math.sin(a) * q); if (n.z > 0.62) continue; const c = cone(0.06, 0.12, fm, n.clone().multiplyScalar(0.31).add(V(0, 0.36, 0)), b, 5); c.quaternion.setFromUnitVectors(V(0, 1, 0), n); }
  const eye = makeEye(0.14, color); eye.position.set(0, 0.46, 0.21); b.add(eye);
  const bk = ball(0.12, 0xff7a1a, V(0, 0.27, 0.27), b); bk.scale.set(1.15, 0.4, 0.9); const mo = ball(0.1, BLACK, V(0, 0.215, 0.27), b); mo.scale.set(1.15, 0.5, 0.9); const lo = ball(0.11, 0xe05a10, V(0, 0.15, 0.25), b); lo.scale.set(1.05, 0.3, 0.9);
  for (let i = -2; i <= 2; i++) { const t = cone(0.02, 0.06, WHITE, V(i * 0.045, 0.22, 0.37 - Math.abs(i) * 0.015), b, 6); t.rotation.x = Math.PI; }
  for (const s of [-1, 1]) { box(0.05, 0.12, 0.05, 0xff7a1a, s * 0.12, 0.05, 0, root); box(0.14, 0.03, 0.18, 0xff7a1a, s * 0.12, 0.015, 0.05, root); const w = ball(0.14, fm, V(s * 0.3, 0.36, 0), b); w.scale.set(0.35, 0.8, 1); }
  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 8, 0, 7, 0, 1.2), M(0xf2d2ae, { side: THREE.DoubleSide })); sh.position.y = 0.55; sh.rotation.z = 0.2; b.add(sh);
  root.eye = eye; root.b = b; return root;
}

// o carro do ovo: van quadradona, 2.4 x 4.6, frente +z
export function makeVan() {
  const root = new THREE.Group(), b = new THREE.Group(); root.add(b);
  const cream = M(0xfff0c9, { roughness: 0.35 }), red = M(0xd8342b, { roughness: 0.35 }), dark = M(0x17131c, { roughness: 0.3 }), chrome = M(0xc9ced6, { metalness: 0.5, roughness: 0.3 });
  box(2.4, 0.95, 4.6, red, 0, 0.98, 0, b); box(2.3, 1.25, 4.45, cream, 0, 2.05, -0.05, b); box(2.42, 0.1, 4.62, chrome, 0, 1.45, 0, b);
  const roof = box(2.36, 0.14, 4.5, red, 0, 2.74, -0.05, b);
  const ws = box(2.0, 0.85, 0.06, new THREE.MeshStandardMaterial({ color: 0x0b0a12, roughness: 0.15, metalness: 0.2 }), 0, 2.08, 2.19, b); box(2.14, 0.07, 0.1, chrome, 0, 2.54, 2.2, b); box(2.14, 0.07, 0.1, chrome, 0, 1.63, 2.2, b);
  box(2.56, 0.22, 0.25, chrome, 0, 0.55, 2.35, b); const hl = glow(0xfff0b0, 1.6); const lamps = []; for (const s of [-1, 1]) { const r = cyl(0.3, 0.3, 0.1, chrome, s * 0.8, 1.02, 2.33, b, 24); r.rotation.x = Math.PI / 2; const l = cyl(0.23, 0.23, 0.13, hl, s * 0.8, 1.02, 2.35, b, 24); l.rotation.x = Math.PI / 2; lamps.push(l); }
  const pl = textPlane('OVO-0030', 0.8, 0.24, { bg: '#e8e8e8', fg: '#222', size: 0.55 }); pl.position.set(0, 0.56, 2.49); b.add(pl); for (let i = 0; i < 4; i++) box(0.7, 0.05, 0.05, dark, 0, 0.82 + i * 0.12, 2.32, b);
  const wheels = []; for (const x of [-1.12, 1.12]) for (const z of [-1.45, 1.45]) { const w = new THREE.Group(); w.position.set(x, 0.45, z); root.add(w); const t = cyl(0.45, 0.45, 0.3, 0x161616, 0, 0, 0, w, 24); t.rotation.z = Math.PI / 2; const h = cyl(0.22, 0.22, 0.33, chrome, 0, 0, 0, w, 6); h.rotation.z = Math.PI / 2; wheels.push(w); }
  // lateral +x: janela de venda (buraco preto), toldo e placa
  box(0.04, 0.95, 1.7, BLACK, 1.16, 2.06, 0.3, b); box(0.35, 0.07, 1.9, chrome, 1.3, 1.55, 0.3, b);
  const aw = new THREE.Group(); aw.position.set(1.2, 2.64, 0.3); aw.rotation.z = -0.35; b.add(aw); for (let i = 0; i < 8; i++) box(0.8, 0.05, 0.25, i % 2 ? 0xffffff : 0xd8342b, 0.4, 0, -0.875 + i * 0.25, aw);
  const sg = textPlane('', 2.5, 0.72, { bg: '#ffe23d', fg: '#c4161c', size: 0.6, lines: ['30 OVOS R$1'] }); sg.position.set(1.215, 0.98, 0.1); sg.rotation.y = Math.PI / 2; b.add(sg);
  for (const s of [-1, 1]) box(0.04, 0.7, 0.8, 0x0b0a12, s * 1.16, 2.1, 1.65, b);
  // placa no teto, bagageiro, alto-falante e cartelas
  const top = textPlane('OVO', 1.5, 0.62, { bg: '#ffe23d', fg: '#c4161c', size: 0.95 }); top.position.set(-0.3, 3.16, 2.08); b.add(top); const topB = box(1.6, 0.7, 0.08, 0xc4161c, -0.3, 3.16, 2.03, b);
  for (const s of [-1, 1]) box(0.06, 0.06, 4.0, chrome, s * 1.05, 3.0, -0.2, b);
  const sp = new THREE.Group(); sp.position.set(0.86, 3.2, 1.85); b.add(sp); const ho = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.1, 0.62, 24, 1, true), M(0xe9ecf2, { side: THREE.DoubleSide, roughness: 0.35 })); ho.rotation.x = Math.PI / 2; ho.position.z = 0.3; ho.castShadow = true; sp.add(ho); const bk = cyl(0.14, 0.14, 0.3, 0x9aa1ad, 0, 0, -0.1, sp); bk.rotation.x = Math.PI / 2; ball(0.1, dark, V(0, 0, 0.22), sp); cyl(0.04, 0.04, 0.5, dark, 0, -0.3, 0, sp);
  const trays = []; for (const z of [0.75, -1.1]) { const t = makeTray(5, 5, 0.17, z > 0 ? [22] : []); t.root.position.set(-0.05, 2.82, z); b.add(t.root); trays.push(t); }
  root.b = b; root.drive = (t, v = 1) => { wheels.forEach((w) => { w.rotation.x = t * 8 * v; }); b.position.y = Math.abs(Math.sin(t * 11)) * 0.05 * v; b.rotation.z = Math.sin(t * 8) * 0.02 * v; sp.rotation.z = Math.sin(t * 19) * 0.1 * v; sp.rotation.x = Math.sin(t * 23) * 0.08; trays.forEach((q) => q.eggs.forEach((e, i) => { e.position.y = 0.28 + Math.abs(Math.sin(t * 12 + i * 1.7)) * 0.05 * v; })); };
  Object.assign(root, { trays, sp, ws, roof, hl, lamps, wheels, top, topB }); return root;
}

// Dona Choca: galinha gigante branca de bobes cor-de-rosa, bicão cheio de dentes. Cabeça de raio ~1 olhando pra +z; pescoço vai de "base" até ela.
export function makeChoca() {
  const root = new THREE.Group(); const fm = M(0xfdf6ea, { roughness: 0.85 }), fd = M(0xd9c8d8, { roughness: 0.9 }), red = M(0xe01f2d, { roughness: 0.4 }), bk = M(0xff8a1c, { roughness: 0.35 }), bkd = M(0xd9600a, { roughness: 0.4 }), pink = M(0xff5fa8, { roughness: 0.5 });
  const head = new THREE.Group(); root.add(head); const sk = ball(1, fm, V(0, 0.1, 0), head, 40); sk.scale.set(1.05, 1.0, 0.95);
  for (let i = 0; i < 170; i++) { const a = i * 2.39996, y = 0.8 - 1.7 * (i / 170), q = Math.sqrt(Math.max(0, 1 - y * y)); const n = V(Math.cos(a) * q, y, Math.sin(a) * q); if (n.z > 0.3) continue; const c = cone(0.17, 0.4, i % 5 ? fm : fd, n.clone().multiplyScalar(0.98).add(V(0, 0.1, 0)), head, 5); c.quaternion.setFromUnitVectors(V(0, 1, 0), n.clone().add(V(0, -1.5, 0)).normalize()); }
  // crista
  for (const [z, r] of [[0.5, 0.2], [0.22, 0.28], [-0.12, 0.33], [-0.45, 0.27]]) { const c = ball(r, red, V(0, 1.12 + r * 0.45 - Math.abs(z) * 0.25, z), head); c.scale.set(0.8, 1.35, 0.95); }
  // bobes
  for (const s of [-1, 1]) for (const [x, y, z] of [[0.42, 1.0, 0.25], [0.72, 0.8, 0.05], [0.5, 0.98, -0.25]]) { const g = new THREE.Group(); g.position.set(s * x, y, z); g.rotation.z = -s * 0.65; head.add(g); const c = cyl(0.15, 0.15, 0.42, pink, 0, 0.06, 0, g, 16); c.rotation.x = Math.PI / 2; for (const zz of [-0.12, 0, 0.12]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.02, 6, 18), M(0xffc1dd)); t.position.set(0, 0.06, zz); g.add(t); } }
  const eyes = [-1, 1].map((s) => { const e = makeEye(0.34, 0x6fb7e8, s < 0 ? 0xff5a00 : 0xff5a00); e.position.set(s * 0.42, 0.42, 0.72); e.rotation.y = s * 0.12; head.add(e); for (let i = -1; i <= 1; i++) { const l = cone(0.03, 0.24, BLACK, V(i * 0.16 + s * 0.06, 0.36, 0.14), e, 5); l.rotation.z = -i * 0.35 - s * 0.15; l.rotation.x = 0.3; } return e; });
  // bico: metade de cima fixa, de baixo abre; dentes na borda
  const half = (mat, up) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, up ? 0 : Math.PI / 2, Math.PI / 2), mat); m.castShadow = true; return m; };
  const rim = (g, dir, n, h) => { for (let i = 0; i < n; i++) { const a = Math.PI * (0.06 + 0.88 * i / (n - 1)); const big = 0.8 + 0.4 * Math.sin(a) + (i % 2 ? 0.12 : -0.1); const t = cone(0.062, h * big, M(0xfffbe6, { roughness: 0.25, emissive: 0xfffbe6, emissiveIntensity: 0.15 }), V(Math.cos(a) * 0.72, dir * h * big * 0.45, Math.sin(a) * 0.76), g, 8); if (dir < 0) t.rotation.x = Math.PI; } };
  const up = new THREE.Group(); up.position.set(0, -0.08, 0.5); head.add(up); const u = half(bk, true); u.scale.set(0.82, 0.36, 0.86); up.add(u); const ud = new THREE.Mesh(new THREE.CircleGeometry(1, 32), M(0x7a0f22, { side: THREE.DoubleSide })); ud.rotation.x = Math.PI / 2; ud.scale.set(0.8, 0.84, 1); up.add(ud); rim(up, -1, 13, 0.24); for (const s of [-1, 1]) { const n = ball(0.05, BLACK, V(s * 0.16, 0.3, 0.45), up); n.scale.set(1, 0.6, 1.4); }
  const lo = new THREE.Group(); lo.position.set(0, -0.12, 0.42); head.add(lo); const l = half(bkd, false); l.scale.set(0.78, 0.3, 0.84); lo.add(l); const ld = new THREE.Mesh(new THREE.CircleGeometry(1, 32), M(0x8f1428, { side: THREE.DoubleSide })); ld.rotation.x = -Math.PI / 2; ld.scale.set(0.77, 0.82, 1); lo.add(ld); rim(lo, 1, 12, 0.2); const tg = ball(0.36, 0xff5d7a, V(0, 0.03, 0.25), lo); tg.scale.set(0.9, 0.28, 1.3);
  const th = ball(0.6, M(0x2a040c), V(0, -0.25, 0.42), head); th.scale.set(1.25, 0.72, 1.06);
  for (const s of [-1, 1]) { const w = ball(0.2, red, V(s * 0.3, -0.62, 0.35), lo); w.scale.set(0.7, 1.5, 0.6); }
  // pescoço
  const N = 15, seg = []; for (let i = 0; i < N; i++) { const g = new THREE.Group(); root.add(g); ball(0.62, fm, V(0, 0, 0), g, 18); for (let j = 0; j < 9; j++) { const a = j / 9 * Math.PI * 2 + i; const c = cone(0.16, 0.5, (j + i) % 4 ? fm : fd, V(Math.cos(a) * 0.6, -0.1, Math.sin(a) * 0.6), g, 5); c.rotation.set(Math.sin(a) * 2.5, 0, -Math.cos(a) * 2.5); } seg.push(g); }
  const col = new THREE.Group(); root.add(col); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ball(0.15, 0x35c7e0, V(Math.cos(a) * 0.78, -0.16 * Math.sin(a), Math.sin(a) * 0.78), col, 12); }
  // pose: h = posição da cabeça, s = escala, base = de onde sai o pescoço, look = alvo, open 0..1
  const pose = (t, { h, s = 1, base, look, open = 0, tilt = 0, blink = 1 }) => {
    head.position.copy(h); head.scale.setScalar(s); head.rotation.set(0, 0, 0); head.lookAt(look); head.rotateZ(tilt + Math.sin(t * 1.7) * 0.05);
    lo.rotation.x = 0.12 + open * 0.62; up.rotation.x = -open * 0.22; eyes.forEach((e) => { e.open(blink); e.look.rotation.set(Math.sin(t * 3) * 0.06, Math.sin(t * 2.3) * 0.12, 0); });
    const a = base, d = h.clone().add(V(0, -0.35 * s, -0.45 * s)), c1 = a.clone().add(V(Math.sin(t * 1.3) * 0.4, (d.y - a.y) * 1.1 + 0.8, 0)), c2 = d.clone().add(V(0, -0.4 * s, -1.6 * s));
    seg.forEach((g, i) => { const k = i / (N - 1), q = 1 - k; g.position.set(0, 0, 0).addScaledVector(a, q * q * q).addScaledVector(c1, 3 * q * q * k).addScaledVector(c2, 3 * q * k * k).addScaledVector(d, k * k * k); g.scale.setScalar(s * (1.25 - 0.15 * k)); g.rotation.y = i; });
    col.visible = true; col.position.copy(d).add(V(0, -0.25 * s, 0.05 * s)); col.scale.setScalar(s * 1.02);
  };
  return { root, head, eyes, pose, col, lo };
}

const sky = (stops) => canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([a, c]) => gr.addColorStop(a, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const NIGHT = () => sky([[0, '#0a0a2e'], [0.55, '#22307a'], [1, '#5a55b0']]);

// parede (W x H, base y=0, frente +z) com buraco; devolve grupo com venezianas
function windowWall(W, H, hx, hy, hw, hh, wall, shut, room) {
  const g = new THREE.Group(); const m = M(wall); const L = hx - hw / 2, R = hx + hw / 2;
  box(L + W / 2, H, 0.3, m, (-W / 2 + L) / 2, H / 2, 0, g); box(W / 2 - R, H, 0.3, m, (W / 2 + R) / 2, H / 2, 0, g); box(hw, hy, 0.3, m, hx, hy / 2, 0, g); box(hw, H - hy - hh, 0.3, m, hx, (H + hy + hh) / 2, 0, g);
  const tr = M(0xffffff); box(hw + 0.3, 0.14, 0.55, tr, hx, hy - 0.02, 0.1, g); box(hw + 0.3, 0.14, 0.4, tr, hx, hy + hh + 0.05, 0.05, g); for (const x of [L, R]) box(0.12, hh, 0.4, tr, x, hy + hh / 2, 0.03, g);
  const rm = M(room); if (room) { box(W, H, 0.1, rm, 0, H / 2, -2.6, g); }
  const sh = []; for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s < 0 ? L : R, hy + hh / 2, 0.22); g.add(p); const sm = M(shut); box(hw / 2, hh, 0.08, sm, -s * hw / 4, 0, 0, p); for (let i = 0; i < 5; i++) box(hw / 2 - 0.16, 0.05, 0.12, M(new THREE.Color(shut).multiplyScalar(0.65).getHex()), -s * hw / 4, (i - 2) * hh / 5.5, 0.02, p); sh.push(p); }
  g.shut = (k) => { sh[0].rotation.y = -(1 - k) * 2.75; sh[1].rotation.y = (1 - k) * 2.75; }; g.shut(0); return g;
}

function buildRuaOvo() {
  const scene = new THREE.Scene(); const sunS = sky([[0, '#4a2a86'], [0.45, '#e0567a'], [0.75, '#ffa24d'], [1, '#ffe08a']]), nS = NIGHT();
  const hemi = new THREE.HemisphereLight(0xffd9c0, 0x7a5a78, 1.3); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffc27a, 2.6); sun.position.set(12, 14, 16); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; { const c = sun.shadow.camera; c.left = -18; c.right = 18; c.top = 18; c.bottom = -18; c.far = 70; } scene.add(sun);
  const pt = new THREE.PointLight(0xffd9a0, 0, 14, 1.2); scene.add(pt); const beam = new THREE.PointLight(0xfff0b0, 0, 16, 1.1); scene.add(beam);
  box(260, 0.1, 160, 0x6f9f4a, 0, -0.1, -20, scene).castShadow = false; box(7, 0.1, 120, 0x57545f, 0, -0.04, -20, scene); for (let z = -60; z < 30; z += 4) box(0.2, 0.012, 2, 0xffe08a, 0, 0.012, z, scene);
  for (const s of [-1, 1]) { box(2, 0.18, 120, 0xd9c9bd, s * 4.5, 0.02, -20, scene); for (let i = 0; i < 7; i++) { const h = makeHouse({ wall: [0xffd9a0, 0x9fd8c8, 0xf5a9b8, 0xa9c8f0][(i + (s > 0 ? 2 : 0)) % 4], roof: [0xb8432f, 0x8a4b2f, 0x6d5a8c][i % 3], door: [0x2f6fb5, 0xc0392b, 0x2e8b57][i % 3] }); h.position.set(s * 10.5, 0, 9 - i * 10); h.rotation.y = -s * Math.PI / 2; scene.add(h); const t = makeTree(0.8); t.position.set(s * 7.2, 0, 4 - i * 10); scene.add(t); } for (let i = 0; i < 4; i++) { const z = 2 - i * 14; cyl(0.08, 0.12, 5.5, 0x4a4450, s * 5.2, 2.75, z, scene); ball(0.28, glow(0xffe9a8, 1.4), V(s * 5.2, 5.6, z), scene); } }
  // prédio de janelas (x=60): 2 colunas x 3 andares
  const wins = []; const bl = new THREE.Group(); bl.position.set(60, 0, 0); scene.add(bl); const who = [CAST.kid(1), CAST.adult(0), CAST.kid(4), CAST.adult(1), CAST.mom(), CAST.kid(3)];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const k = r * 2 + c; const w = windowWall(2.7, 3.1, 0, 0.95, 1.5, 1.55, [0xffb38a, 0xf7c58e][(r + c) % 2], [0x2f8f83, 0x3a6fc0, 0xb0417a][k % 3], 0xffd98a); w.position.set((c - 0.5) * 2.7, r * 3.1, 0); bl.add(w); const ch = who[k]; ch.root.scale.setScalar(0.78); ch.root.position.set(0, 0, -0.75); w.add(ch.root); wins.push({ w, ch }); }
  box(5.5, 0.3, 0.7, 0xb5523b, 0, 9.4, 0.1, bl);
  // janela da vó (x=90)
  const vg = new THREE.Group(); vg.position.set(90, 0, 0); scene.add(vg); const vm = windowWall(7, 6, 0, 1.0, 2.4, 2.0, 0xf5a9b8, 0x3a6fc0, 0x8fc7a8); vg.add(vm);
  const vovo = makeChar({ shirt: 0xb07cc6, pants: 0x5b3f78, hair: 0xe6e6ec, hairStyle: 'bun', face: 'grandma', scale: 0.92 }); vg.add(vovo.root);
  const lamp = new THREE.Group(); lamp.position.set(0.72, 2.78, -0.75); vg.add(lamp); const bulbM = glow(0xfff0a0, 2); ball(0.14, bulbM, V(0, -0.1, 0), lamp); const shd = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.3, 20, 1, true), M(0xd8342b, { side: THREE.DoubleSide })); shd.position.y = 0.05; lamp.add(shd); const cord = cyl(0.015, 0.015, 0.7, 0xffffff, 0.16, -0.4, 0, lamp, 6); ball(0.05, 0xffffff, V(0.16, -0.76, 0), lamp);
  for (const x of [-0.9, -0.45, 0.45, 0.9]) { cyl(0.16, 0.12, 0.26, 0xb5523b, x, 1.2, 0.28, vg); ball(0.18, [0xffd21f, 0xff5fa8][x > 0 ? 1 : 0], V(x, 1.45, 0.28), vg, 12); }
  const viajei = new THREE.Group(); vg.add(viajei); const vp = textPlane('VIAJEI!', 1.7, 0.62, { bg: '#fffbe6', fg: '#c4161c', size: 0.72 }); vp.position.z = 0.04; viajei.add(vp); box(1.8, 0.72, 0.05, 0x8a5a2b, 0, 0, 0, viajei);

  const van = makeVan(); const n = CAST.narrator(), kids = [0, 1, 2].map((i) => CAST.kid(i)); scene.add(van, n.root, ...kids.map((k) => k.root));
  const hand = makeTray(5, 6, 0.11); scene.add(hand.root); const coin = cyl(0.13, 0.13, 0.04, M(0xffd21f, { metalness: 0.6, roughness: 0.25 }), 0, 0, 0, scene, 24); coin.rotation.x = Math.PI / 2;
  const fm = M(0xfdf6ea, { roughness: 0.85 }), arm = link(0.22, 0.17, fm, scene); const claw = new THREE.Group(); scene.add(claw); for (let f = 0; f < 4; f++) { const q = link(0.05, 0.07, M(0xffa51c), claw); const zz = (f - 1.5) * 0.2; q.userData.to(V(0, 0, 0), V(0.55, -0.02, zz)); const c = cone(0.05, 0.24, 0x24121a, V(0.65, -0.03, zz * 1.15), claw, 8); c.rotation.z = -Math.PI / 2 - 0.2; }
  ball(0.17, 0xffa51c, V(0, 0, 0), claw);
  const eyes = [-1, 1].map((s) => { const e = makeEye(0.27, 0x0b0a12); e.position.set(s * 0.36, 2.08, 2.2); van.b.add(e); return e; });
  const S = { scene, hemi, sun, pt, beam, van, narrator: n, kids, wins, vovo, vm, bulbM, viajei, hand, coin, arm, claw, eyes, V };
  S.reset = (t) => {
    scene.background = sunS; scene.fog = new THREE.Fog(0xffa25e, 30, 90); hemi.intensity = 1.35; hemi.color.set(0xffd9c0); sun.intensity = 2.6; sun.color.set(0xffc27a); pt.intensity = beam.intensity = 0;
    for (const o of [hand.root, coin, arm, claw, viajei]) o.visible = false; for (const e of eyes) e.visible = false; for (const c of [n, ...kids]) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.pose('idle', t); } n.setFace('neutral');
    van.visible = true; van.position.set(0, 0, 0); van.rotation.y = 0; van.drive(t, 1); van.top.visible = van.topB.visible = true; const h = van.trays[0].eggs[22]; h.eye.open(0); h.crack.visible = false; bulbM.emissiveIntensity = 2;
  };
  S.hero = van.trays[0].eggs[22];
  S.night = () => { scene.background = nS; scene.fog = new THREE.Fog(0x1c2460, 18, 70); hemi.intensity = 0.9; hemi.color.set(0x8f9cff); sun.intensity = 0.8; sun.color.set(0xa8b8ff); };
  S.put = (c, x, z, ry = 0, f, pose) => { c.root.visible = true; c.root.position.set(x, 0, z); c.root.rotation.y = ry; if (f) c.setFace(f); if (pose) c.pose(pose[0], pose[1]); return c; };
  return S;
}

function buildQuartoOvo() {
  const scene = new THREE.Scene(); scene.background = NIGHT();
  const hemi = new THREE.HemisphereLight(0x8f9cff, 0x3a2a50, 0.9); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xa8b8ff, 1.1); moon.position.set(4, 9, -10); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.bias = -0.001; { const c = moon.shadow.camera; c.left = -9; c.right = 9; c.top = 9; c.bottom = -9; c.far = 40; } scene.add(moon);
  const warm = new THREE.PointLight(0xffa040, 0, 9, 1.2), key = new THREE.PointLight(0xfff0e0, 0, 18, 1.0); scene.add(warm, key);
  const flo = canvasTex(512, 512, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#a8744a' : '#96643e'; g.fillRect(i * 64, 0, 64, 512); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(i * 64, 0, 3, 512); } });
  box(8.6, 0.2, 8, new THREE.MeshStandardMaterial({ map: flo, roughness: 0.8 }), 0.2, -0.1, 0, scene);
  const wall = windowWall(8.6, 5.4, 1.6, 1.2, 3.6, 3.2, 0x5fa8c8, 0xd8342b, 0); wall.position.set(0.2, 0, -4); wall.rotation.y = 0; wall.children.filter((c) => c.type === 'Group').forEach((c) => { c.visible = false; }); scene.add(wall); // janela x 0–3.6
  const ow = box(8.6, 1.16, 0.06, 0xffd9a0, 0.2, 0.58, -4.2, scene); box(4.2, 5.4, 0.06, 0xffd9a0, -2.1, 2.7, -4.2, scene); box(0.8, 5.4, 0.06, 0xffd9a0, 4.1, 2.7, -4.2, scene); box(4, 0.9, 0.06, 0xffd9a0, 1.8, 4.97, -4.2, scene);
  const side = M(0x4f94b8); box(0.2, 5.4, 8, side, -4.1, 2.7, 0, scene); box(0.2, 5.4, 8, side, 4.5, 2.7, 0, scene); const back = box(8.6, 5.4, 0.2, side, 0.2, 2.7, 4.1, scene);
  box(8.6, 0.2, 8.2, 0xe8eef2, 0.2, 5.5, 0, scene);
  // cortinas
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cyl(0.13, 0.15, 3.5, 0xffd21f, 1.8 + s * (2.05 - i * 0.17) , 2.75, -3.72, scene, 10); const rod = cyl(0.05, 0.05, 4.6, 0x8a5a2b, 1.8, 4.52, -3.7, scene); rod.rotation.z = Math.PI / 2;
  // cama
  const bed = new THREE.Group(); bed.position.set(-2.5, 0, -2.0); scene.add(bed); box(2.2, 0.5, 3.5, 0x8a5a2b, 0, 0.35, 0, bed); box(2.3, 1.7, 0.2, 0x6d4320, 0, 0.85, -1.75, bed); box(2.05, 0.3, 3.35, 0xfdf6ea, 0, 0.7, 0, bed); box(1.3, 0.28, 0.6, 0xffffff, 0, 0.95, -1.35, bed);
  const blT = canvasTex(256, 256, (g) => { g.fillStyle = '#2f6fd0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffd21f'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(32 + i * 64, 32 + j * 64, 14, 0, 7); g.fill(); } }); box(2.14, 0.42, 2.2, new THREE.MeshStandardMaterial({ map: blT }), 0, 0.82, 0.62, bed);
  const post = textPlane('GOL!', 1.3, 1.6, { bg: '#ff8a1c', fg: '#fff', size: 0.35 }); post.position.set(-2.5, 3.5, -3.82); scene.add(post);
  const table = new THREE.Group(); scene.add(table); box(1.5, 0.12, 1.5, 0xa0622d, 0, 1.0, 0, table); for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) box(0.12, 1, 0.12, 0x7a4820, x, 0.5, z, table);
  const tray = makeTray(5, 5, 0.13, [12, 16, 18, 22, 8, 20, 24]); tray.root.position.y = 1.06; table.add(tray.root);
  const steam = []; const sm = () => new THREE.MeshBasicMaterial({ color: 0xffe0b0, transparent: true, opacity: 0.3, depthWrite: false }); for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), sm()); scene.add(s); steam.push(s); }
  // lá fora
  box(80, 0.1, 60, 0x2f5a3a, 0, -0.3, -34, scene); box(80, 0.1, 6, 0x3a3a48, 0, -0.24, -11.5, scene); for (const [x, w, r] of [[-9, 0x9fd8c8, 0x8a4b2f], [2, 0xf5a9b8, 0x6d5a8c], [13, 0xa9c8f0, 0xb8432f]]) { const h = makeHouse({ wall: w, roof: r, night: true }); h.position.set(x, 0, -22); scene.add(h); }
  const van = makeVan(); van.position.set(3.4, -0.2, -11.5); van.rotation.y = 0.5; scene.add(van);
  const mon = makeChoca(); scene.add(mon.root); const n = CAST.narrator(); scene.add(n.root);
  const pintos = [0xffd21f, 0x7fe0c0, 0xff9ac2, 0xffd21f, 0xa8c8ff, 0xffb35a, 0xffd21f].map((c) => { const p = makePinto(c); scene.add(p); return p; });
  const mama = new THREE.Group(); cyl(0.13, 0.13, 0.36, 0xfdfdfd, 0, 0, 0, mama); cyl(0.15, 0.15, 0.1, 0x35c7e0, 0, 0.22, 0, mama); ball(0.08, 0xffb07a, V(0, 0.32, 0), mama); scene.add(mama);
  const S = { scene, hemi, moon, warm, key, bed, table, tray, steam, van, mon, narrator: n, pintos, mama, back, V };
  S.reset = (t) => { hemi.intensity = 0.9; moon.intensity = 1.1; warm.intensity = key.intensity = 0; mon.root.visible = false; mama.visible = false; for (const p of pintos) { p.visible = false; p.rotation.set(0, 0, 0); p.scale.setScalar(1); p.eye.open(1); } for (const s of steam) s.visible = false; table.visible = false; n.root.visible = false; n.root.rotation.set(0, 0, 0); n.root.position.set(0, 0, 0); n.pose('idle', t); n.setFace('neutral'); van.drive(t, 0.3); tray.eggs.forEach((e) => { e.scale.setScalar(1); if (e.eye) { e.eye.open(0); e.crack.visible = false; } }); };
  S.put = (c, x, z, ry = 0, f, pose) => { c.root.visible = true; c.root.position.set(x, 0, z); c.root.rotation.y = ry; if (f) c.setFace(f); if (pose) c.pose(pose[0], pose[1]); return c; };
  S.choca = (t, o) => { mon.root.visible = true; mon.pose(t, { base: V(3.2, 2.4, -11.8), ...o }); };
  S.box = (t, x, z, hot = 1) => { table.visible = true; table.position.set(x, 0, z); warm.position.set(x, 2.0, z + 0.3); warm.intensity = hot * (7 + Math.sin(t * 4) * 2); steam.forEach((s, i) => { s.visible = true; const k = (t * 0.45 + i / 9) % 1; s.position.set(x + Math.sin(i * 2.4) * 0.45 + Math.sin(t * 2 + i) * 0.06, 1.5 + k * 1.3, z + Math.cos(i * 2.4) * 0.4); s.scale.setScalar(0.6 + k * 1.6); s.material.opacity = 0.28 * (1 - k); }); };
  S.breathe = (t, a = 0.1) => tray.eggs.forEach((e, i) => { const k = Math.sin(t * 5 + (i % 3) * 0.5); e.scale.set(1 + a * k, 1 + a * 0.7 * k, 1 + a * k); });
  S.pinto = (i, x, y, z, ry, t) => { const p = pintos[i]; p.visible = true; p.position.set(x, y + Math.abs(Math.sin(t * 8 + i)) * 0.08, z); p.rotation.y = ry; p.rotation.z = Math.sin(t * 6 + i) * 0.12; return p; };
  return S;
}
export const BUILDERS = { ruaOvo: buildRuaOvo, quartoOvo: buildQuartoOvo };
