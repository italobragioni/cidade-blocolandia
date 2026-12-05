import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar, makeTree, makeHouse, makeFence, lightDay, addClouds, faceTex } from './world.js';
import { CAST, buildStreet, buildBedroom, buildKitchen } from './sets.js';

// ---------- angels ----------
const gold = () => new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffc94a, emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.2 });
const wingTex = canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(40, 128, 10, 60, 128, 230); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#ffe7a8');
  g.fillStyle = gr; g.beginPath(); g.moveTo(10, 128); g.bezierCurveTo(60, 0, 240, 10, 250, 60); g.bezierCurveTo(200, 90, 230, 120, 190, 140); g.bezierCurveTo(220, 170, 160, 190, 150, 200); g.bezierCurveTo(120, 230, 60, 200, 10, 128); g.fill();
  g.strokeStyle = 'rgba(200,160,60,0.6)'; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(30, 128); g.lineTo(240 - i * 25, 50 + i * 35); g.stroke(); }
});
export function makeAngel() {
  const root = new THREE.Group(); const inner = new THREE.Group(); root.add(inner);
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.38, 0.9, 16), new THREE.MeshStandardMaterial({ color: 0xfff6dc, emissive: 0xfff0c0, emissiveIntensity: 0.45, roughness: 0.6 }));
  robe.position.y = 0.45; inner.add(robe);
  const head = new THREE.Group(); head.position.y = 1.05; inner.add(head);
  const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.46, 20), gold()); head.add(sk);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: faceTex('smile'), transparent: true, emissive: 0xffffff, emissiveMap: faceTex('smile'), emissiveIntensity: 0.25 }));
  face.position.z = 0.265; head.add(face);
  const curl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), gold()); curl.position.set(0, 0.28, 0.05); head.add(curl);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: 0xfff2a8 }));
  halo.rotation.x = Math.PI / 2; halo.position.y = 0.48; head.add(halo);
  const wings = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(0.08 * s, 0.75, -0.12); inner.add(w);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: wingTex, transparent: true, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: wingTex, emissiveIntensity: 0.5, depthWrite: false }));
    p.position.x = 0.42 * s; if (s < 0) p.scale.x = -1; w.add(p); wings.push(w);
  }
  const a = { root, inner, wings, head, face };
  a.anim = (t) => { inner.position.y = Math.sin(t * 2.2) * 0.08; const f = Math.sin(t * 7) * 0.35; wings[0].rotation.y = 0.5 + f; wings[1].rotation.y = -0.5 - f; head.rotation.z = Math.sin(t * 1.3) * 0.1; };
  a.anim(0);
  return a;
}
export function attachAngel(kid, side = 1) {
  const a = makeAngel(); a.root.position.set(0.75 * side, 2.35, -0.55); kid.root.add(a.root); kid.angel = a; return a;
}

// ---------- narrator extras: scars patch + grey wings ----------
export function addBackStuff(ch) {
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.98), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => {
    g.fillStyle = '#f5c518'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#2e7dd7'; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 30, 0); g.lineTo(i * 30 + 26, 0); g.lineTo(i * 30 + 10, 40 + (i % 3) * 22); g.fill(); g.beginPath(); g.moveTo(i * 30, 256); g.lineTo(i * 30 + 26, 256); g.lineTo(i * 30 + 14, 210 - (i % 2) * 24); g.fill(); }
    g.strokeStyle = '#c0574f'; g.lineWidth = 12; g.lineCap = 'round';
    g.beginPath(); g.moveTo(85, 70); g.lineTo(98, 175); g.stroke(); g.beginPath(); g.moveTo(171, 70); g.lineTo(158, 175); g.stroke();
    g.strokeStyle = '#e8a19a'; g.lineWidth = 4; for (const [x0, x1] of [[85, 98], [171, 158]]) for (let y = 85; y < 175; y += 18) { const x = x0 + (x1 - x0) * (y - 70) / 105; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y + 4); g.stroke(); }
  }), roughness: 0.8 }));
  patch.position.set(0, 0, -0.256); patch.rotation.y = Math.PI; patch.visible = false; ch.torso.add(patch);
  const wings = new THREE.Group(); wings.position.set(0, 0.15, -0.3); ch.torso.add(wings);
  const fm = M(0x9e9ea6, { roughness: 0.9 }), fm2 = M(0x7a7a84, { roughness: 0.9 });
  const ws = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.x = 0.2 * s; wings.add(w);
    for (let i = 0; i < 5; i++) { const f = box(0.9 - i * 0.12, 0.16, 0.05, i % 2 ? fm : fm2, s * (0.45 - i * 0.02), 0.25 - i * 0.16, 0, w); f.rotation.z = s * (0.35 + i * 0.12) + (i === 2 ? s * 0.2 : 0); }
    ws.push(w);
  }
  wings.scale.setScalar(0.001); wings.visible = false;
  ch.patch = patch; ch.wings = wings; ch.wingParts = ws;
  ch.setWings = (k, t = 0, flap = 0) => { wings.visible = k > 0.01; wings.scale.setScalar(Math.max(0.001, k)); ws[0].rotation.y = -0.3 - Math.sin(t * 14) * flap; ws[1].rotation.y = 0.3 + Math.sin(t * 14) * flap; ws[0].rotation.z = 0.15; ws[1].rotation.z = -0.2; };
  return ch;
}

export const CAST3 = {
  narr: () => addBackStuff(CAST.narrator()),
  lili: () => makeChar({ shirt: 0xf06292, pants: 0xad1457, hair: 0x5d3a1a, hairStyle: 'long', face: 'smile', scale: 0.6 }),
  mom: () => makeChar({ shirt: 0x26a69a, pants: 0x37474f, hair: 0x6b2e12, hairStyle: 'bun', face: 'neutral' }),
};

function bicycle() {
  const g = new THREE.Group(); const m = M(0xe53935, { metalness: 0.3, roughness: 0.4 });
  for (const x of [-0.8, 0.8]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 24), M(0x111111)); w.position.set(x, 0.45, 0); w.castShadow = true; g.add(w); }
  const a = box(1.6, 0.08, 0.08, m, 0, 0.75, 0, g); const b = box(0.08, 0.6, 0.08, m, -0.2, 0.95, 0, g); box(0.4, 0.08, 0.25, 0x222222, -0.2, 1.25, 0, g);
  box(0.08, 0.7, 0.08, m, 0.6, 1.0, 0, g); box(0.08, 0.08, 0.7, 0x222222, 0.6, 1.35, 0, g);
  return g;
}

// ---------- sets ----------
function buildAngelStreet() {
  const S = buildStreet(false);
  const kids = []; for (let i = 0; i < 5; i++) { const k = CAST.kid(i); k.setFace('smile'); attachAngel(k, i % 2 ? -1 : 1); S.scene.add(k.root); kids.push(k); }
  const toddler = CAST.kid(1); toddler.root.scale.setScalar(0.5); toddler.setFace('smile'); attachAngel(toddler); S.scene.add(toddler.root);
  const bike = bicycle(); bike.scale.setScalar(0.55); S.scene.add(bike);
  const juca = CAST.juca(); juca.setFace('old'); const ja = attachAngel(juca); S.scene.add(juca.root);
  const moms = [CAST3.mom(), CAST.adult(1)]; moms.forEach(m => S.scene.add(m.root));
  const narr = CAST3.narr(); const lili = CAST3.lili(); S.scene.add(narr.root, lili.root);
  const antenna = new THREE.Group(); cyl(0.04, 0.04, 2, 0x888888, 0, 1, 0, antenna); for (let i = 0; i < 4; i++) box(1.2 - i * 0.2, 0.04, 0.04, 0x888888, 0, 1.4 + i * 0.18, 0, antenna); antenna.position.set(-1.5, 6.6, -13); S.scene.add(antenna);
  return { ...S, kids, toddler, bike, juca, moms, narr, lili };
}

function buildSorveteria() {
  const S = buildStreet(false);
  S.houses.forEach(h => { if (Math.abs(h.position.x) < 12 && h.position.z < 0) h.visible = false; });
  S.trees.forEach(t => { if (Math.abs(t.position.x) < 14 && t.position.z < 0) t.visible = false; });
  const b = new THREE.Group(); b.position.set(0, 0, -14); S.scene.add(b);
  box(14, 7, 6, 0xffd6e7, 0, 3.5, 0, b);
  for (let i = 0; i < 7; i++) box(2, 0.3, 1.6, i % 2 ? 0xffffff : 0x4fc3f7, -6 + i * 2, 4.2, 3.6, b);
  // ghost of the old hospital cross + letters
  const ghost = textPlane('HOSPITAL', 6, 0.9, { bg: null, fg: 'rgba(180,60,60,0.35)', size: 0.8 }); ghost.position.set(0, 6.3, 3.02); b.add(ghost);
  const sign = textPlane('SORVETERIA', 8, 1.5, { bg: '#ffffff', fg: '#ec407a', size: 0.8 }); sign.position.set(0, 5.2, 3.05); b.add(sign);
  box(4, 2.6, 0.1, M(0x9fd3ef, { roughness: 0.1 }), -3, 1.6, 3.02, b); box(1.5, 2.8, 0.1, 0x8e5a2b, 3, 1.4, 3.02, b);
  const cone = new THREE.Group(); cone.position.set(5, 7.2, 1); b.add(cone);
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.4, 16), M(0xd7a35b)); c.rotation.x = Math.PI; c.position.y = 1.2; cone.add(c);
  for (const [y, col] of [[2.6, 0xff80ab], [3.4, 0xfff59d], [4.1, 0x80deea]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 16), M(col)); s.position.y = y; s.castShadow = true; cone.add(s); }
  const kids = []; for (let i = 0; i < 3; i++) { const k = CAST.kid(i + 2); k.setFace('smile'); attachAngel(k, i % 2 ? 1 : -1); k.root.position.set(-4 + i * 3, 0.2, -8.5); S.scene.add(k.root); kids.push(k); }
  return { ...S, kids };
}

function buildHomeBedroom() {
  const S = buildBedroom(false);
  S.mom.root.visible = false; S.creature.root.visible = false; S.broom.visible = false; S.narrator.root.visible = false;
  const narr = CAST3.narr(); const lili = CAST3.lili(); S.scene.add(narr.root, lili.root);
  return { ...S, narr, lili };
}

function buildPool() {
  const scene = new THREE.Scene(); lightDay(scene); addClouds(scene);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M(0x6dbb4f)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  box(16, 0.3, 12, 0xe8e0cf, 0, 0.15, 0, scene);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), new THREE.MeshStandardMaterial({ color: 0x29b6f6, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.85 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.25, -1); scene.add(water);
  box(10.4, 0.12, 0.2, 0xffffff, 0, 0.36, 2.1, scene); box(10.4, 0.12, 0.2, 0xffffff, 0, 0.36, -4.1, scene);
  const kids = []; for (let i = 0; i < 4; i++) { const k = CAST.kid(i); k.setFace('laugh'); attachAngel(k, i % 2 ? 1 : -1); k.root.position.set(-3.5 + i * 2.3, -0.9, -1.4 + (i % 2) * 1.2); scene.add(k.root); kids.push(k); }
  const narr = CAST3.narr(); narr.root.position.set(1.0, 0.3, 3.2); scene.add(narr.root);
  const mom = CAST3.mom(); mom.root.position.set(2.6, 0.3, 3.6); scene.add(mom.root);
  const umb = new THREE.Group(); umb.position.set(5.5, 0.3, 3.5); scene.add(umb); cyl(0.06, 0.06, 3.2, 0xffffff, 0, 1.6, 0, umb); const top = new THREE.Mesh(new THREE.ConeGeometry(2, 0.8, 8), M(0xff7043)); top.position.y = 3.3; top.castShadow = true; umb.add(top);
  return { scene, kids, narr, mom };
}

function buildLiliStuff() {
  // kitchen with cake + mom holding Lili
  const S = buildKitchen();
  S.narrator.root.visible = false;
  S.cafe.visible = false; S.cam.visible = false; S.mug.visible = false;
  const cake = new THREE.Group(); cake.position.set(0, 1.64, 0); S.table.add(cake);
  const plate = cyl(0.55, 0.55, 0.04, 0xffffff, 0, 0.02, 0, cake);
  const slice = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.4, 24, 1, false, 0, Math.PI / 4), M(0x8d5524)); slice.position.y = 0.24; cake.add(slice);
  const icing = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 24, 1, false, 0, Math.PI / 4), M(0xfff0f5)); icing.position.y = 0.46; cake.add(icing);
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), M(0xd50000)); cherry.position.set(0.2, 0.55, 0.12); cake.add(cherry);
  const narr = CAST3.narr(); const lili = CAST3.lili(); const mom = CAST3.mom(); S.scene.add(narr.root, lili.root, mom.root);
  return { ...S, narr, lili, mom, cake };
}

function bandeirinhas(scene, x0, x1, z, y) {
  const cols = [0xe53935, 0xfdd835, 0x43a047, 0x1e88e5, 0xffffff];
  const n = Math.floor((x1 - x0) / 0.6);
  for (let i = 0; i < n; i++) { const x = x0 + i * 0.6; const sag = Math.sin(i / n * Math.PI) * 0.6; const f = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), M(cols[i % 5], { side: THREE.DoubleSide })); f.position.set(x, y - sag, z); scene.add(f); }
}

function buildRiver() {
  const scene = new THREE.Scene(); lightDay(scene); addClouds(scene);
  scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5b8fd9'); gr.addColorStop(0.6, '#f5b98a'); gr.addColorStop(1, '#ffd9a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0xf3c7a0, 40, 140);
  scene.children.forEach(o => { if (o.isDirectionalLight) { o.color.set(0xffc58a); o.position.set(-25, 18, 10); } });
  const gm = M(0x6dbb4f);
  box(200, 3, 96, gm, 0, -1.5, 52, scene); box(200, 3, 96, gm, 0, -1.5, -52, scene);
  box(200, 3, 0.2, M(0x7a5a3a), 0, -1.5, 4.0, scene); box(200, 3, 0.2, M(0x7a5a3a), 0, -1.5, -4.0, scene);
  const wtex = canvasTex(256, 256, (g) => { g.fillStyle = '#2f8fd6'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; for (let i = 0; i < 30; i++) { const x = Math.random() * 256, y = Math.random() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 22, y); g.stroke(); } });
  wtex.wrapS = wtex.wrapT = THREE.RepeatWrapping; wtex.repeat.set(30, 2);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 8), new THREE.MeshStandardMaterial({ map: wtex, roughness: 0.15, metalness: 0.1 }));
  water.rotation.x = -Math.PI / 2; water.position.y = -2.6; scene.add(water);
  // bridge across river along z at x=0
  const br = new THREE.Group(); scene.add(br);
  box(2.6, 0.25, 12, 0x8d6e63, 0, 0.12, 0, br);
  for (let z = -5.5; z <= 5.5; z += 1) { box(0.12, 1.0, 0.12, 0x6d4c41, -1.25, 0.75, z, br); box(0.12, 1.0, 0.12, 0x6d4c41, 1.25, 0.75, z, br); }
  box(0.1, 0.1, 12, 0x6d4c41, -1.25, 1.2, 0, br); box(0.1, 0.1, 12, 0x6d4c41, 1.25, 1.2, 0, br);
  // broken railing gap where Lili slips
  br.children.forEach(o => { if (Math.abs(o.position.x - 1.25) < 0.01 && o.position.y > 1.1) o.scale.z = 1; });
  for (const z of [-3, 0, 3]) box(0.4, 3, 0.4, 0x5d4037, 0, -1.5, z, br);
  // festival on near bank
  for (let i = 0; i < 4; i++) { const st = new THREE.Group(); st.position.set(-9 + i * 5.5, 0, 9); scene.add(st); box(3, 1.2, 1.5, 0xfff3e0, 0, 0.6, 0, st); box(3.4, 0.2, 2, i % 2 ? 0xe53935 : 0x1e88e5, 0, 2.6, 0.2, st); for (const x of [-1.4, 1.4]) box(0.1, 2.6, 0.1, 0x6d4c41, x, 1.3, 0.9, st); }
  bandeirinhas(scene, -14, 14, 6.5, 4.0); bandeirinhas(scene, -14, 14, 11, 4.4);
  for (const x of [-14, 14]) { cyl(0.08, 0.08, 4.5, 0x6d4c41, x, 2.2, 6.5, scene); cyl(0.08, 0.08, 4.8, 0x6d4c41, x, 2.4, 11, scene); }
  for (const [x, z] of [[-18, 14], [16, 16], [-8, -12], [10, -14]]) { const t = makeTree(1.2); t.position.set(x, 0, z); scene.add(t); }
  const crowd = [];
  for (let i = 0; i < 8; i++) { const c = i % 3 === 0 ? CAST.adult(i) : CAST.kid(i); c.setFace('neutral'); attachAngel(c, i % 2 ? 1 : -1); c.root.position.set(-6 + i * 1.6 + (i > 3 ? 2.6 : 0), 0, 5.6 + (i % 2) * 0.9); c.root.rotation.y = Math.PI; scene.add(c.root); crowd.push(c); }
  const narr = CAST3.narr(); const lili = CAST3.lili(); scene.add(narr.root, lili.root);
  const splash = new THREE.Group(); scene.add(splash); splash.visible = false;
  for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); d.userData.a = i / 10 * Math.PI * 2; splash.add(d); }
  return { scene, crowd, narr, lili, water, wtex, splash };
}

function buildNursery2() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a1530);
  scene.add(new THREE.HemisphereLight(0xffe6d0, 0x302040, 1.0));
  const l = new THREE.PointLight(0xffd8a0, 25, 10, 1.2); l.position.set(0, 4, 2); l.castShadow = true; scene.add(l);
  box(10, 0.2, 10, 0xd7ccc8, 0, -0.1, 0, scene); box(10, 6, 0.2, 0xffe0b2, 0, 3, -3, scene);
  const crib = new THREE.Group(); scene.add(crib);
  box(2.4, 0.15, 1.4, 0xffffff, 0, 1.0, 0, crib); for (let x = -1.1; x <= 1.1; x += 0.27) box(0.06, 0.9, 0.06, 0xffffff, x, 1.5, -0.68, crib);
  for (const [x, z] of [[-1.15, -0.65], [1.15, -0.65], [-1.15, 0.65], [1.15, 0.65]]) box(0.1, 2.0, 0.1, 0xffffff, x, 1.0, z, crib);
  box(2.2, 0.2, 1.2, 0x90caf9, 0, 1.15, 0, crib);
  const baby = addBackStuff(makeChar({ shirt: 0x90caf9, pants: 0x90caf9, hair: 0x2a1a10, hairStyle: 'short', face: 'smile', scale: 0.4 }));
  baby.root.position.set(0, 1.25, 0); crib.add(baby.root); baby.setWings(0.9);
  const glow = new THREE.PointLight(0xfff2c0, 8, 4, 1.5); glow.position.set(0, 2.2, -0.5); scene.add(glow);
  const mom = CAST3.mom(); mom.root.position.set(1.8, 0, 0.6); mom.root.rotation.y = -1.0; mom.setFace('smile'); scene.add(mom.root);
  return { scene, baby, mom };
}

function buildSewing() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfe3ff);
  scene.add(new THREE.HemisphereLight(0xfff6e6, 0x8a7a6a, 1.3));
  const sun = new THREE.DirectionalLight(0xffe0b8, 1.8); sun.position.set(6, 9, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); scene.add(sun);
  box(14, 0.2, 14, 0x9c6b43, 0, -0.1, 0, scene); box(14, 6, 0.2, 0xf3e2c3, 0, 3, -5, scene);
  box(3, 2.4, 0.1, M(0xbfe3ff, { emissive: 0xbfe3ff, emissiveIntensity: 0.6 }), 2.5, 3.4, -4.88, scene);
  const chair = new THREE.Group(); chair.position.set(-1.2, 0, -1.5); scene.add(chair);
  box(1.1, 0.15, 1.1, 0x8e3b46, 0, 1.0, 0, chair); box(1.1, 1.4, 0.15, 0x8e3b46, 0, 1.7, -0.5, chair); for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) box(0.1, 1.0, 0.1, 0x5d3a1a, x, 0.5, z, chair);
  const mom = CAST3.mom(); mom.root.position.set(-1.2, 1.07, -1.4); mom.pose('sit'); mom.setFace('smile'); scene.add(mom.root);
  const shirt = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, transparent: true, map: canvasTex(256, 220, (g) => { g.fillStyle = '#2e7dd7'; g.fillRect(40, 0, 176, 220); g.fillRect(0, 0, 256, 70); g.clearRect(0, 70, 40, 150); g.clearRect(216, 70, 40, 150); g.fillStyle = 'rgba(0,0,0,0)'; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(95, 100, 14, 40, 0.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(161, 100, 14, 40, -0.1, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#fff'; g.setLineDash([6, 6]); g.lineWidth = 3; g.beginPath(); g.ellipse(95, 100, 18, 44, 0.1, 0, 7); g.stroke(); g.beginPath(); g.ellipse(161, 100, 18, 44, -0.1, 0, 7); g.stroke(); }) }));
  shirt.position.set(-1.2, 2.0, -0.7); shirt.rotation.x = -0.35; scene.add(shirt);
  const narr = CAST3.narr(); narr.root.position.set(0.8, 0, -0.6); narr.root.rotation.y = -0.6; narr.setFace('smile'); scene.add(narr.root);
  const lili = CAST3.lili(); lili.root.position.set(1.8, 0, -0.2); lili.root.rotation.y = -0.8; lili.setFace('smile'); scene.add(lili.root);
  return { scene, mom, shirt, narr, lili };
}

export const BUILDERS = {
  angelStreet: buildAngelStreet, sorveteria: buildSorveteria, homeBed: buildHomeBedroom, pool: buildPool, liliStuff: buildLiliStuff,
  river: buildRiver, nursery2: buildNursery2, sewing: buildSewing,
};
