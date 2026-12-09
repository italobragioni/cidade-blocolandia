import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar, makeHouse, makeFence, makeTree, addClouds, skyTex } from './world.js';
import { CAST, buildKitchen } from './sets.js';

// ---------- dente de leite ----------
const toothM = new THREE.MeshStandardMaterial({ color: 0xfffbea, roughness: 0.35, emissive: 0xfff6dd, emissiveIntensity: 0.12 });
export function makeTooth(s = 1) {
  const g = new THREE.Group();
  box(0.12, 0.1, 0.1, toothM, 0, 0.09, 0, g);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), toothM); top.scale.set(1, 0.6, 0.85); top.position.y = 0.14; g.add(top);
  const r1 = box(0.04, 0.08, 0.05, toothM, -0.035, 0.03, 0, g); r1.rotation.z = 0.25;
  const r2 = box(0.04, 0.08, 0.05, toothM, 0.035, 0.03, 0, g); r2.rotation.z = -0.25;
  g.scale.setScalar(s);
  return g;
}
function fillTeeth(parent, n, r, h, y0, s = 1, seed = 1) {
  let k = seed; const rnd = () => (k = (k * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    const a = rnd() * 7, rr = Math.sqrt(rnd()) * r; const t = makeTooth(s * (0.8 + rnd() * 0.4));
    t.position.set(Math.cos(a) * rr, y0 + rnd() * h, Math.sin(a) * rr); t.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); parent.add(t);
  }
}

// ---------- o Motorista: boné azul, unhas compridas; sem o boné, um sorriso cheio de dentinhos de criança ----------
function calmTex() {
  return canvasTex(256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 140); gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 140);
    for (const x of [88, 168]) { g.fillStyle = '#0b0b0b'; g.beginPath(); g.ellipse(x, 100, 20, 9, 0, 0, 7); g.fill(); g.fillStyle = '#e8f0c0'; g.beginPath(); g.arc(x + 3, 100, 3.5, 0, 7); g.fill(); }
    g.strokeStyle = '#2a2a22'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(92, 186); g.lineTo(164, 184); g.stroke();
    g.fillStyle = 'rgba(40,50,40,0.35)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(70 + (i * 37) % 120, 200 + (i * 13) % 40, 2, 0, 7); g.fill(); }
  });
}
function grinTex() {
  return canvasTex(512, 512, (g) => {
    // olhos arregalados, pupila mínima
    for (const x of [150, 362]) {
      g.fillStyle = '#1a0a0a'; g.beginPath(); g.ellipse(x, 150, 72, 62, 0, 0, 7); g.fill();
      g.fillStyle = '#fffbe8'; g.beginPath(); g.ellipse(x, 150, 60, 52, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(200,0,0,0.6)'; g.lineWidth = 3; for (let k = 0; k < 6; k++) { const a = k * 1.05; g.beginPath(); g.moveTo(x + Math.cos(a) * 58, 150 + Math.sin(a) * 50); g.lineTo(x + Math.cos(a + 0.2) * 34, 150 + Math.sin(a + 0.2) * 30); g.stroke(); }
      g.fillStyle = '#000'; g.beginPath(); g.arc(x + (x < 256 ? 8 : -8), 156, 11, 0, 7); g.fill();
    }
    // sobrancelhas
    g.strokeStyle = '#111'; g.lineWidth = 16; g.lineCap = 'round';
    g.beginPath(); g.moveTo(80, 70); g.lineTo(210, 98); g.stroke(); g.beginPath(); g.moveTo(432, 70); g.lineTo(302, 98); g.stroke();
    // sorriso enorme de orelha a orelha
    const top = (x) => 262 + Math.pow((x - 256) / 236, 2) * -40 + 0;
    const bot = (x) => 300 + (1 - Math.pow((x - 256) / 236, 2)) * 170;
    g.fillStyle = '#3a0408'; g.beginPath(); g.moveTo(20, top(20));
    for (let x = 20; x <= 492; x += 8) g.lineTo(x, top(x)); for (let x = 492; x >= 20; x -= 8) g.lineTo(x, bot(x)); g.fill();
    g.fillStyle = '#8a1020'; g.beginPath(); g.ellipse(256, 420, 90, 26, 0, 0, 7); g.fill();
    // fileiras de dentinhos de criança (muitos, tortos, de tamanhos diferentes)
    let k = 7; const rnd = () => (k = (k * 9301 + 49297) % 233280) / 233280;
    const tooth = (x, y, w, h, up) => {
      g.save(); g.translate(x, y); g.rotate((rnd() - 0.5) * 0.35);
      g.fillStyle = '#7a6a50'; g.beginPath(); g.roundRect(-w / 2 - 2, up ? -2 : -h - 2, w + 4, h + 4, 7); g.fill();
      g.fillStyle = rnd() < 0.15 ? '#efe2b8' : '#fffdf2'; g.beginPath(); g.roundRect(-w / 2, up ? 0 : -h, w, h, 6); g.fill();
      g.restore();
    };
    for (let x = 34; x <= 478; x += 21) { if (rnd() < 0.06) continue; tooth(x, top(x) - 2, 17 + rnd() * 5, 26 + rnd() * 10, true); }
    for (let x = 44; x <= 468; x += 21) { if (rnd() < 0.06) continue; tooth(x, bot(x) + 2, 17 + rnd() * 5, 26 + rnd() * 10, false); }
    for (let x = 80; x <= 432; x += 23) tooth(x + (rnd() - 0.5) * 6, top(x) + 34 + rnd() * 8, 15 + rnd() * 5, 22 + rnd() * 8, true);
    for (let x = 96; x <= 416; x += 23) tooth(x + (rnd() - 0.5) * 6, bot(x) - 34 - rnd() * 8, 15 + rnd() * 5, 22 + rnd() * 8, false);
    for (let x = 150; x <= 362; x += 25) tooth(x + (rnd() - 0.5) * 8, top(x) + 68 + rnd() * 10, 14 + rnd() * 4, 20 + rnd() * 6, true);
  });
}
export function makeMotorista() {
  const root = new THREE.Group();
  const skin = M(0xb9c7a4, { roughness: 0.7 }), shirt = M(0x2f5f8f), pants = M(0x22303f), nail = M(0xd8c98a, { roughness: 0.3 });
  const body = new THREE.Group(); root.add(body);
  const legs = [];
  for (const sx of [-0.27, 0.27]) { const l = new THREE.Group(); l.position.set(sx, 1.0, 0); body.add(l); legs.push(l); box(0.5, 1.0, 0.52, pants, 0, -0.5, 0, l); box(0.52, 0.12, 0.6, 0x151515, 0, -0.95, 0.03, l); }
  box(1.05, 1.05, 0.55, shirt, 0, 1.5, 0, body);
  box(0.5, 0.08, 0.04, M(0xffffff), 0, 1.95, 0.29, body);
  box(0.22, 0.16, 0.04, M(0xd4af37, { metalness: 0.6, roughness: 0.3 }), 0.28, 1.75, 0.29, body);
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sx * 0.78, 1.95, 0); body.add(a); arms.push(a);
    box(0.48, 0.95, 0.5, shirt, 0, -0.38, 0, a);
    box(0.44, 0.3, 0.46, skin, 0, -0.98, 0, a);
    for (let f = 0; f < 4; f++) {
      const fx = -0.15 + f * 0.1, L = f === 1 ? 0.62 : 0.45;
      box(0.07, 0.35, 0.07, skin, fx, -1.28, 0.12, a);
      const n = box(0.05, L, 0.05, nail, fx, -1.45 - L / 2, 0.14, a); n.rotation.x = 0.12;
      if (sx > 0 && f === 1) { const tip = new THREE.Object3D(); tip.position.set(fx, -1.45 - L, 0.2); a.add(tip); a.userData.tip = tip; }
    }
  }
  const neck = new THREE.Group(); neck.position.set(0, 2.02, 0); body.add(neck);
  const neckM = box(0.34, 0.3, 0.34, skin, 0, 0.12, 0, neck);
  const head = new THREE.Group(); head.position.set(0, 0.0, 0); neck.add(head);
  const skull = cyl(0.46, 0.46, 0.86, skin, 0, 0.46, 0, head, 24); skull.scale.set(1.12, 1, 1);
  const mk = (tex, w) => new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.8, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.25 }));
  const calm = mk(calmTex(), 0.8); calm.position.set(0, 0.46, 0.52); head.add(calm);
  const grin = mk(grinTex(), 1.0); grin.position.set(0, 0.42, 0.525); grin.visible = false; head.add(grin);
  // topo da cabeça careca com veias
  const cap = new THREE.Group(); cap.position.set(0, 0.88, 0); head.add(cap);
  const capM = M(0x1f3a6b, { roughness: 0.7 });
  box(1.08, 0.3, 1.08, capM, 0, 0.1, 0, cap); box(1.0, 0.06, 0.5, capM, 0, -0.02, 0.72, cap);
  box(0.22, 0.16, 0.03, M(0xd4af37, { metalness: 0.6, roughness: 0.3 }), 0, 0.12, 0.555, cap);
  const glow = new THREE.PointLight(0xff3030, 0, 4, 1.5); glow.position.set(0, 0.5, 1.4); head.add(glow);
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const d = { tip: arms[1].userData.tip, root, body, head, neck, neckM, arms, legs, cap, calm, grin, glow };
  // capOff 0..1, turn (rad, cabeça girando), grin 0/1, rise 0..1 (levanta do banco), reach 0..1, count 0..1 (mão direita contando), stretch (pescoço)
  d.pose = (t = 0, { capOff = 0, turn = 0, grinOn = 0, rise = 0, reach = 0, count = 0, stretch = 0, lean = 0, wheel = 0 } = {}) => {
    const sit = 1 - rise;
    legs.forEach(l => l.rotation.set(-Math.PI / 2 * sit, 0, 0)); body.position.y = -0.95 * sit;
    body.rotation.set(lean * 0.4, 0, Math.sin(t * 0.9) * 0.015);
    arms.forEach((a, k) => a.rotation.set(-0.5 * wheel + Math.sin(t * 2 + k) * 0.03 * wheel, 0, (k ? -1 : 1) * -0.06));
    if (count) { const a = arms[1]; a.rotation.x = -0.75 + Math.sin(t * 9) * 0.06; a.rotation.z = -0.45; }
    if (capOff) { const a = arms[0]; const e = Math.min(1, capOff * 1.6); a.rotation.x = -2.9 * Math.min(1, e * 1.2) + 1.2 * Math.max(0, capOff - 0.55); a.rotation.z = 0.25; }
    if (reach) arms.forEach((a, k) => { a.rotation.x = -1.5 * reach + Math.sin(t * 6 + k) * 0.08; a.rotation.z = (k ? 1 : -1) * 0.18 * reach; });
    cap.visible = capOff < 0.98; cap.position.set(-0.4 * capOff, 0.88 + 0.9 * capOff, 0.3 * capOff); cap.rotation.set(-0.6 * capOff, 0, 0.5 * capOff);
    head.rotation.set(-0.08 * grinOn, turn, Math.sin(t * 1.3) * 0.05 * grinOn);
    neck.scale.y = 1; neckM.scale.y = 1 + stretch * 3; head.position.y = stretch * 0.8; neckM.position.y = 0.12 + stretch * 0.4;
    calm.visible = !grinOn; grin.visible = !!grinOn;
  };
  d.pose(0);
  return d;
}

// ---------- ônibus escolar amarelo (frente em +z, porta do lado +x) ----------
const FLOOR = 0.8;
export function makeBus() {
  const g = new THREE.Group();
  const yellow = M(0xf2c01e, { roughness: 0.45 }), black = M(0x1c1c1c), cream = M(0xe3dcc8), green = M(0x2e7d32, { roughness: 0.7 });
  const zF = 5.5, zB = -6.5, L = zF - zB, zc = (zF + zB) / 2;
  box(4.5, 0.5, L, M(0x2a2a2a), 0, 0.55, zc, g);
  box(4.3, 0.04, L - 0.2, M(0x55575a), 0, FLOOR + 0.02, zc, g);
  box(0.5, 0.03, L - 0.6, M(0x3a3a3a), 0, FLOOR + 0.05, zc, g); // passadeira do corredor
  for (const sx of [-1, 1]) {
    const x = sx * 2.2;
    const z0 = zB, z1 = sx > 0 ? 3.9 : zF; const ln = z1 - z0, cz = (z0 + z1) / 2;
    box(0.12, 2.1, ln, yellow, x, FLOOR + 1.05, cz, g);
    box(0.03, 2.0, ln - 0.1, cream, x - sx * 0.08, FLOOR + 1.05, cz, g);
    box(0.04, 0.16, ln, black, x + sx * 0.07, 2.25, cz, g);
    box(0.12, 0.95, L, yellow, x, 5.08, zc, g);
    for (let z = zB + 0.1; z <= z1 + 0.01; z += 1.55) box(0.16, 1.7, 0.2, yellow, x, 3.75, Math.min(z, z1 - 0.1), g);
    if (sx > 0) box(0.16, 1.7, 0.2, yellow, x, 3.75, zF - 0.1, g);
    const tp = textPlane('ESCOLAR', 4.0, 0.7, { bg: '#f2c01e', fg: '#111', size: 0.8 }); tp.position.set(x + sx * 0.07, 1.55, -1.2); tp.rotation.y = sx * Math.PI / 2; g.add(tp);
    for (const wz of [3.6, -4.2]) { if (sx > 0 && wz > 3) { } const w = cyl(0.62, 0.62, 0.45, black, x + sx * 0.05, 0.62, wz, g, 20); w.rotation.z = Math.PI / 2; cyl(0.3, 0.3, 0.47, M(0x999999), x + sx * 0.05, 0.62, wz, g, 14).rotation.z = Math.PI / 2; }
  }
  box(4.6, 0.2, L + 0.2, M(0xf5efd8), 0, 5.6, zc, g);
  for (let z = -5; z <= 3; z += 2.5) box(0.5, 0.05, 1.4, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2d8, emissiveIntensity: 1.2 }), 0, 5.48, z, g);
  // frente
  box(4.5, 1.9, 0.15, yellow, 0, FLOOR + 0.95, zF, g); box(4.5, 1.0, 0.15, yellow, 0, 5.1, zF, g); box(0.15, 1.9, 0.15, black, 0, 3.65, zF, g);
  box(0.2, 1.9, 0.15, yellow, -2.2, 3.65, zF, g); box(0.2, 1.9, 0.15, yellow, 2.2, 3.65, zF, g);
  const sign = textPlane('ESCOLAR', 2.6, 0.62, { bg: '#f2c01e', fg: '#111', size: 0.85 }); sign.position.set(0, 5.1, zF + 0.08); g.add(sign);
  const hl = new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff0c0, emissiveIntensity: 1.5 });
  box(0.6, 0.35, 0.08, hl, -1.6, 1.35, zF + 0.08, g); box(0.6, 0.35, 0.08, hl, 1.6, 1.35, zF + 0.08, g);
  box(4.6, 0.35, 0.3, black, 0, 0.6, zF + 0.1, g);
  // traseira
  box(4.5, 4.8, 0.15, yellow, 0, 3.2, zB, g); box(4.3, 4.6, 0.03, cream, 0, 3.2, zB + 0.09, g);
  const back = textPlane('ESCOLAR', 2.6, 0.62, { bg: '#f2c01e', fg: '#111', size: 0.85 }); back.position.set(0, 4.6, zB - 0.08); back.rotation.y = Math.PI; g.add(back);
  const tl = new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: 1.2 });
  box(0.45, 0.45, 0.06, tl, -1.7, 1.4, zB - 0.08, g); box(0.45, 0.45, 0.06, tl, 1.7, 1.4, zB - 0.08, g);
  // porta sanfonada (2 folhas)
  const glassM = new THREE.MeshStandardMaterial({ color: 0x9fc4e8, transparent: true, opacity: 0.35, roughness: 0.05 });
  const leaves = [];
  for (const [pz, dir] of [[5.3, 1], [3.9, -1]]) {
    const p = new THREE.Group(); p.position.set(2.22, FLOOR, pz); g.add(p); leaves.push(p);
    box(0.08, 3.8, 0.12, black, 0, 1.9, -dir * 0.05, p); box(0.08, 3.8, 0.12, black, 0, 1.9, -dir * 0.65, p);
    box(0.08, 0.12, 0.7, black, 0, 3.75, -dir * 0.35, p); box(0.08, 0.12, 0.7, black, 0, 0.06, -dir * 0.35, p); box(0.08, 0.1, 0.7, black, 0, 1.4, -dir * 0.35, p);
    const gl = box(0.03, 3.6, 0.6, glassM, 0, 1.9, -dir * 0.35, p); gl.castShadow = false;
    p.userData.dir = dir;
  }
  box(0.9, 0.2, 1.4, M(0x777777), 2.6, 0.45, 4.6, g); // degrau
  // bancos verdes
  const seats = [];
  for (const z of [2.3, 0.75, -0.8, -2.35, -3.9, -5.45]) for (const x of [-1.3, 1.3]) {
    box(1.6, 0.25, 0.9, green, x, 1.65, z, g); box(1.6, 1.3, 0.18, green, x, 2.35, z - 0.45, g); box(1.6, 0.1, 0.22, M(0x9e9e9e, { metalness: 0.5, roughness: 0.3 }), x, 3.02, z - 0.45, g);
    box(0.1, 0.8, 0.1, M(0x555555), x, 1.15, z, g); seats.push([x, z]);
  }
  // banco do motorista, painel, volante
  box(1.0, 0.25, 0.95, black, -1.3, 1.85, 4.3, g); const seatBack = box(1.0, 1.7, 0.2, black, -1.3, 2.8, 3.8, g);
  box(4.3, 1.6, 0.9, M(0x2b2b2b), 0, 1.6, 5.0, g);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 24), M(0x111111)); wheel.position.set(-1.3, 2.95, 4.95); wheel.rotation.x = -0.95; g.add(wheel);
  cyl(0.06, 0.06, 0.6, M(0x111111), -1.3, 2.65, 5.1, g).rotation.x = -0.6;
  // a caixinha da passagem: pedestal + pote de vidro cheio de dentes + bandeja
  const ped = box(0.62, 1.5, 0.9, M(0x8a8a8a, { metalness: 0.5, roughness: 0.4 }), -0.2, FLOOR + 0.75, 4.0, g);
  const jar = new THREE.Group(); jar.position.set(-0.2, FLOOR + 1.5, 3.8); g.add(jar);
  const jg = cyl(0.25, 0.25, 0.55, new THREE.MeshStandardMaterial({ color: 0xdff0ff, transparent: true, opacity: 0.3, roughness: 0.05 }), 0, 0.275, 0, jar, 20); jg.castShadow = false;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.035, 8, 24), M(0xc0392b)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.56; jar.add(rim);
  fillTeeth(jar, 70, 0.2, 0.42, 0.02, 0.75, 3);
  const lab = textPlane('PASSAGEM', 0.5, 0.15, { bg: '#fffbe6', fg: '#b01818', size: 0.8 }); lab.position.set(0.255, 0.3, 0); lab.rotation.y = Math.PI / 2; jar.add(lab);
  const tray = new THREE.Group(); tray.position.set(-0.2, FLOOR + 1.5, 4.28); g.add(tray);
  box(0.42, 0.03, 0.3, M(0x6b4423), 0, 0.015, 0, tray);
  const trayTeeth = []; for (let i = 0; i < 5; i++) { const t = makeTooth(0.8); t.position.set(-0.15 + i * 0.075, 0.03, 0); tray.add(t); trayTeeth.push(t); }
  // luzes internas
  const inLights = [];
  for (const z of [3.5, -1.5]) { const l = new THREE.PointLight(0xfff2d8, 7, 11, 1.4); l.position.set(0, 5.0, z); g.add(l); inLights.push(l); }
  g.traverse(o => { if (o.isMesh && o.castShadow === false) return; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const bus = { root: g, ped, seatBack, leaves, jar, tray, trayTeeth, inLights, seats, wheel, FLOOR };
  bus.door = (k) => leaves.forEach(p => { p.rotation.y = p.userData.dir * k * 1.35; });
  bus.door(1);
  return bus;
}

// ---------- rua com ponto de ônibus e escola (de dia) ----------
function buildOnibus() {
  const scene = new THREE.Scene();
  const sky = skyTex(false); scene.background = sky; scene.fog = new THREE.Fog(0xbfe3ff, 40, 150);
  const hemi = new THREE.HemisphereLight(0xdff1ff, 0x6b8f4e, 1.4); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.6); sun.position.set(-18, 30, 14); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.far = 120; sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);
  addClouds(scene);
  box(200, 0.2, 260, M(0x5f9a45), 0, -0.12, -40, scene);
  box(10, 0.06, 260, M(0x3a3a3e), 0, 0.0, -40, scene);
  for (let z = 80; z > -170; z -= 6) box(0.25, 0.02, 2.8, M(0xffffff), -0.3, 0.04, z, scene);
  box(4.2, 0.28, 260, M(0xc4c0b8), 7.1, 0.12, -40, scene); box(4.2, 0.28, 260, M(0xc4c0b8), -7.1, 0.12, -40, scene);
  // ponto de ônibus
  const stop = new THREE.Group(); stop.position.set(8.0, 0.26, 4.2); scene.add(stop);
  for (const z of [-1.5, 1.5]) box(0.12, 3.6, 0.12, M(0x444444), 0.6, 1.8, z, stop);
  box(1.6, 0.12, 3.6, M(0x2f6fb5), 0.4, 3.65, 0, stop); box(0.06, 2.4, 3.2, new THREE.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.35 }), 1.1, 1.9, 0, stop);
  box(0.5, 0.12, 2.8, M(0x8b5a2b), 0.7, 0.9, 0, stop);
  const ps = textPlane('PONTO', 1.0, 0.4, { bg: '#2f6fb5', fg: '#fff', size: 0.8 }); ps.position.set(-0.5, 3.3, -1.9); ps.rotation.y = -Math.PI / 2; stop.add(ps);
  cyl(0.06, 0.06, 3.0, M(0x777777), -0.5, 1.5, -1.9, stop);
  // casas
  const cols = [0xfde9c9, 0xe3f1e6, 0xf7e1e6, 0xe8eef7, 0xfff6d6];
  let i = 0;
  for (const z of [18, 4, -10, -24]) { const h = makeHouse({ wall: cols[i++ % 5], w: 8, d: 7 }); h.position.set(16, 0, z); h.rotation.y = -Math.PI / 2; scene.add(h); }
  for (const z of [16, 2, -12, -26, -40, -54]) { const h = makeHouse({ wall: cols[i++ % 5], w: 8, d: 7 }); h.position.set(-16, 0, z); h.rotation.y = Math.PI / 2; scene.add(h); }
  for (const z of [10, -4, -18, -32, -46]) { const t = makeTree(1.1); t.position.set(-10.5, 0, z); scene.add(t); }
  for (const z of [11, -3, -17]) { const t = makeTree(1.0); t.position.set(11, 0, z); scene.add(t); }
  // escola
  const school = new THREE.Group(); school.position.set(17, 0, -48); scene.add(school);
  box(9, 7, 18, M(0xd9734e), 0, 3.5, 0, school); box(9.4, 0.5, 18.4, M(0xf2f2f2), 0, 7.2, 0, school);
  for (let z = -7; z <= 7; z += 3.5) for (const y of [2.3, 5.3]) box(0.1, 1.5, 2.0, M(0x9fd3ff, { roughness: 0.1 }), -4.52, y, z, school);
  box(0.1, 3.0, 2.6, M(0x7a4a2a), -4.52, 1.5, 0, school);
  const esc = textPlane('ESCOLA', 6, 1.4, { bg: '#ffffff', fg: '#1d4f9a', size: 0.85 }); esc.position.set(-4.6, 6.2, 0); esc.rotation.y = -Math.PI / 2; school.add(esc);
  for (const z of [-9, -3, 3, 9]) { const f = makeFence(6, 0x2e7d32); f.position.set(-5.5, 0.26, z); f.rotation.y = Math.PI / 2; school.add(f); }
  cyl(0.08, 0.08, 9, M(0xcccccc), -6.5, 4.5, -8, school); box(0.05, 1.2, 1.8, M(0x2e9e3e), -6.5, 8.2, -7.1, school);
  // ônibus
  const bus = makeBus(); bus.root.position.set(2.4, 0, 0); scene.add(bus.root);
  // elenco
  const narrator = CAST.narrator();
  const kids = [0, 1, 2, 4].map(k => CAST.kid(k));
  const driver = makeMotorista(); driver.root.scale.setScalar(1.08);
  bus.root.add(driver.root); driver.root.position.set(-1.3, 1.98, 4.3);
  scene.add(narrator.root, ...kids.map(k => k.root));
  // dente na mão da criança
  const held = makeTooth(1.3); held.position.set(0, -1.25, 0.18); narrator.armR.add(held);
  const kidTooth = makeTooth(1.3); kidTooth.position.set(0, -1.25, 0.18); kids[0].armR.add(kidTooth);
  const falling = makeTooth(0.9); bus.root.add(falling); falling.visible = false;
  const mood = (k) => {
    sun.intensity = 2.6 * (1 - 0.8 * k); hemi.intensity = 1.4 * (1 - 0.7 * k);
    scene.background = k > 0 ? new THREE.Color().setRGB(0.75 - 0.6 * k, 0.85 - 0.72 * k, 1.0 - 0.85 * k) : sky;
    scene.fog.color.setRGB(0.75 - 0.6 * k, 0.88 - 0.75 * k, 1.0 - 0.85 * k);
    bus.inLights.forEach(l => { l.color.setRGB(1, 0.95 - 0.7 * k, 0.85 - 0.7 * k); l.intensity = 7; });
  };
  return { scene, bus, driver, narrator, kids, held, kidTooth, falling, mood, school, stop, sun };
}

// ---------- cozinha de casa com o potinho de margarina e o calendário ----------
function buildCozinhaDente() {
  const S = buildKitchen();
  const scene = S.scene;
  // potinho de margarina
  const tub = new THREE.Group(); tub.position.set(0, 1.64, 0.35); S.table.add(tub);
  const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.32, 24, 1, true), M(0xffd54a, { roughness: 0.4, side: THREE.DoubleSide })); tw.position.y = 0.16; tub.add(tw);
  cyl(0.3, 0.3, 0.02, M(0xf5f0e0), 0, 0.01, 0, tub, 24);
  const lbl = textPlane('MARGARINA', 0.55, 0.16, { bg: '#ffd54a', fg: '#1d5e20', size: 0.8 }); lbl.position.set(0, 0.17, 0.345); tub.add(lbl);
  const tt = new THREE.Group(); tub.add(tt); fillTeeth(tt, 9, 0.18, 0.06, 0.06, 0.9, 11);
  const lid = new THREE.Group(); lid.position.set(0.75, 0.02, 0.1); S.table.add(lid); lid.position.y = 1.65;
  cyl(0.36, 0.36, 0.05, M(0x2e7d32), 0, 0.02, 0, lid, 24);
  // calendário na parede
  const calT = canvasTex(256, 320, (g) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#c62828'; g.fillRect(0, 0, 256, 60);
    g.fillStyle = '#fff'; g.font = '38px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DEZEMBRO', 128, 32);
    g.strokeStyle = '#bbb'; g.lineWidth = 2; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.strokeRect(6 + c * 35, 70 + r * 48, 35, 48);
    g.fillStyle = '#555'; g.font = '14px sans-serif'; let d = 1; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) if (d <= 31) g.fillText(String(d++), 16 + c * 35, 80 + r * 48);
    const toothAt = (c, r) => { const x = 23 + c * 35, y = 98 + r * 48; g.fillStyle = '#fff'; g.strokeStyle = '#1565c0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 10, y - 10); g.lineTo(x + 10, y - 10); g.lineTo(x + 9, y + 2); g.lineTo(x + 5, y + 12); g.lineTo(x, y + 4); g.lineTo(x - 5, y + 12); g.lineTo(x - 9, y + 2); g.closePath(); g.fill(); g.stroke(); };
    toothAt(2, 0); toothAt(5, 1); toothAt(1, 3);
  });
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.75), new THREE.MeshStandardMaterial({ map: calT, roughness: 0.9 })); cal.position.set(4.6, 3.3, -5.88); scene.add(cal);
  // a marca nova (aparece com o plano)
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g) => { g.strokeStyle = '#d00'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(12, 12); g.lineTo(52, 52); g.moveTo(52, 12); g.lineTo(12, 52); g.stroke(); }), transparent: true }));
  mark.position.set(4.6 + 0.0, 3.3 - 0.05, -5.86); scene.add(mark);
  const mom = CAST.mom(); scene.add(mom.root);
  const pen = box(0.06, 0.35, 0.06, M(0xd00000), 0, -1.25, 0.2, mom.armR);
  const win = new THREE.PointLight(0xfff0d0, 8, 10, 1.3); win.position.set(3, 4, -3.5); scene.add(win);
  return { ...S, tub, tubTeeth: tt, lid, cal, mark, mom, pen };
}

export const BUILDERS = { onibus: buildOnibus, cozinhaDente: buildCozinhaDente };
