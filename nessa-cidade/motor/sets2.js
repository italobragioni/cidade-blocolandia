import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar, makeTree, makeHouse, makeFence, lightDay, lightNight, addMoon, addClouds } from './world.js';
import { CAST, buildStreet, buildKitchen, buildBedroom, buildClassroom } from './sets.js';

export const CAST2 = {
  pai: () => {
    const c = makeChar({ shirt: 0xf2f2f2, pants: 0x2b2f3a, hair: 0x1a1410, hairStyle: 'short', face: 'smile', skin: 0xf3d58a });
    c.skull = c.head.children[0];
    c.skull.material = new THREE.MeshStandardMaterial({ color: 0xf3d58a, roughness: 0.25, metalness: 0.05 }); // waxy
    const white = box(0.05, 0.05, 0.75, 0xffffff, 0.18, 1.02, 0.0, c.head); white.visible = false; c.whiteHair = white;
    const w2 = box(0.04, 0.3, 0.05, 0xffffff, 0.18, 0.98, 0.36, c.head); w2.rotation.z = 0.3; w2.visible = false; c.whiteHair2 = w2;
    return c;
  },
  vovo: () => makeChar({ shirt: 0x7e57c2, pants: 0x5d4037, hair: 0xcfcfcf, hairStyle: 'bun', face: 'grandma' }),
  tiagoDad: () => makeChar({ shirt: 0x43a047, pants: 0x37474f, hair: 0x6d4c41, hairStyle: 'bald', face: 'old' }),
  biaDad: () => makeChar({ shirt: 0xef6c00, pants: 0x263238, hair: 0x9e9e9e, hairStyle: 'short', face: 'glasses' }),
};
function cane(ch) { const g = new THREE.Group(); cyl(0.05, 0.05, 1.9, 0x5d3a1a, 0, -0.95, 0, g); const h = box(0.35, 0.08, 0.08, 0x5d3a1a, 0.12, 0, 0, g); g.position.set(0, -1.05, 0.15); ch.armR.add(g); return g; }

function photoTex(kind) {
  return canvasTex(300, 380, (g) => {
    g.fillStyle = '#f5eedc'; g.fillRect(0, 0, 300, 380);
    const gr = g.createLinearGradient(0, 20, 0, 300); gr.addColorStop(0, kind === 'wedding' ? '#cfe3f5' : '#bfe0b0'); gr.addColorStop(1, '#f7f1e0');
    g.fillStyle = gr; g.fillRect(20, 20, 260, 300);
    const person = (x, y, s, shirt, face) => {
      g.fillStyle = shirt; g.fillRect(x - 28 * s, y, 56 * s, 70 * s);
      g.fillStyle = '#f3c518'; g.fillRect(x - 22 * s, y - 50 * s, 44 * s, 46 * s);
      g.fillStyle = '#111'; g.fillRect(x - 10 * s, y - 34 * s, 5 * s, 7 * s); g.fillRect(x + 5 * s, y - 34 * s, 5 * s, 7 * s);
      g.fillRect(x - 8 * s, y - 18 * s, 16 * s, 3 * s);
    };
    const smudge = (x, y) => {
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${40 + Math.random() * 30},${30 + Math.random() * 20},${40 + Math.random() * 30},${0.08 + Math.random() * 0.1})`; g.beginPath(); g.ellipse(x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 110, 18 + Math.random() * 25, 30 + Math.random() * 30, 0, 0, 7); g.fill(); }
    };
    if (kind === 'wedding') { person(110, 180, 1.3, '#222', 1); g.fillStyle = '#fff'; person(190, 185, 1.25, '#fafafa', 1); g.fillStyle = '#fff'; g.fillRect(166, 120, 50, 18); g.fillStyle = '#6b2e12'; g.fillRect(170, 118, 44, 10); }
    if (kind === 'family') { person(100, 190, 1.2, '#9b59b6'); person(200, 200, 0.85, '#2e7dd7'); smudge(150, 180); }
    if (kind === 'family2') { person(90, 200, 0.85, '#2e7dd7'); smudge(190, 170); g.fillStyle = '#f3c518'; g.beginPath(); g.arc(240, 60, 22, 0, 7); g.fill(); }
    if (kind === 'birthday') { person(150, 215, 0.9, '#2e7dd7'); smudge(70, 170); smudge(235, 175); g.fillStyle = '#e91e63'; g.fillRect(110, 260, 80, 40); g.fillStyle = '#ff0'; g.fillRect(146, 240, 6, 20); }
  });
}

function buildLiving() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfe3ff);
  scene.add(new THREE.HemisphereLight(0xfff6e6, 0x8a7a6a, 1.3));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.8); sun.position.set(6, 9, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); scene.add(sun);
  box(14, 0.2, 14, 0x9c6b43, 0, -0.1, 0, scene);
  const wall = M(0xf3e2c3); box(14, 6, 0.2, wall, 0, 3, -5, scene); box(0.2, 6, 14, wall, -6, 3, 0, scene);
  box(14, 1.0, 0.25, 0xffffff, 0, 0.5, -4.88, scene);
  const frames = {};
  const frame = (kind, x, y, w, h, rot = 0) => {
    const g = new THREE.Group(); g.position.set(x, y, -4.85); g.rotation.z = rot; scene.add(g);
    box(w + 0.2, h + 0.2, 0.08, 0x6b4423, 0, 0, 0, g);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: photoTex(kind), roughness: 0.6 })); p.position.z = 0.05; g.add(p);
    frames[kind] = g; return g;
  };
  frame('wedding', -2.6, 3.4, 1.5, 1.9, 0.02); frame('family', -0.6, 3.6, 1.2, 1.5, -0.03); frame('family2', 1.1, 3.2, 1.1, 1.4, 0.04); frame('birthday', 2.8, 3.6, 1.3, 1.65, -0.02);
  // sofa
  const so = new THREE.Group(); so.position.set(0, 0, -2.6); scene.add(so);
  box(4.2, 0.9, 1.6, 0x8e3b46, 0, 0.45, 0, so); box(4.2, 1.2, 0.4, 0x8e3b46, 0, 1.3, -0.6, so); box(0.4, 1.2, 1.6, 0x8e3b46, -2.1, 0.9, 0, so); box(0.4, 1.2, 1.6, 0x8e3b46, 2.1, 0.9, 0, so);
  // door on left wall + muddy shoes
  box(0.15, 3.2, 1.6, 0x6b3a1e, -5.9, 1.6, 2.5, scene);
  const shoes = new THREE.Group(); shoes.position.set(-4.6, 0, 2.7); scene.add(shoes);
  for (const z of [-0.3, 0.3]) { const sh = new THREE.Group(); sh.position.set(0, 0, z); shoes.add(sh); box(0.9, 0.35, 0.42, 0x2b1a12, 0, 0.18, 0, sh); box(0.4, 0.3, 0.4, 0x2b1a12, -0.25, 0.45, 0, sh); for (let i = 0; i < 7; i++) box(0.18 + Math.random() * 0.2, 0.08, 0.2, 0x4a3320, -0.3 + Math.random() * 0.6, 0.05 + Math.random() * 0.3, (Math.random() - 0.5) * 0.4, sh); }
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.12 + Math.random() * 0.15, 12), M(0x4a3320)); m.rotation.x = -Math.PI / 2; m.position.set(-4.0 + i * 0.35, 0.01, 2.6 + Math.sin(i) * 0.3); scene.add(m); }
  const pai = CAST2.pai(); scene.add(pai.root);
  const narrator = CAST.narrator(); scene.add(narrator.root);
  return { scene, frames, pai, narrator, shoes };
}

function buildDads() {
  const S = buildStreet(false);
  const t = CAST2.tiagoDad(), b = CAST2.biaDad(), j = CAST.juca(), p = CAST2.pai();
  j.setFace('old'); cane(j);
  [t, b, j, p].forEach(c => S.scene.add(c.root));
  return { ...S, tiagoDad: t, biaDad: b, juca: j, pai: p };
}

function buildKitchenFam() {
  const S = buildKitchen();
  const v = CAST2.vovo(), p = CAST2.pai(); S.scene.add(v.root, p.root);
  S.narrator.root.visible = false;
  return { ...S, vovo: v, pai: p };
}

function buildDawnStreet() {
  const S = buildStreet(true);
  const p = CAST2.pai(); S.scene.add(p.root);
  return { ...S, pai: p };
}

function buildMirror() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x101420);
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x303040, 0.9));
  const l = new THREE.PointLight(0xfff3dd, 25, 10, 1.3); l.position.set(0, 4.5, 1.5); l.castShadow = true; scene.add(l);
  box(10, 0.2, 10, 0xdfe6ea, 0, -0.1, 0, scene);
  // tiled wall with mirror opening
  const tile = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#cfe7e8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#9fb9ba'; g.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }) });
  tile.map.wrapS = tile.map.wrapT = THREE.RepeatWrapping; tile.map.repeat.set(3, 2);
  box(3.6, 6, 0.2, tile, -3.2, 3, -3, scene); box(3.6, 6, 0.2, tile, 3.2, 3, -3, scene); box(2.8, 2.2, 0.2, tile, 0, 1.1, -3, scene); box(2.8, 1.4, 0.2, tile, 0, 5.3, -3, scene);
  box(3.1, 0.2, 0.3, 0xd4af37, 0, 4.6, -2.9, scene); box(3.1, 0.2, 0.3, 0xd4af37, 0, 2.2, -2.9, scene); box(0.2, 2.6, 0.3, 0xd4af37, -1.45, 3.4, -2.9, scene); box(0.2, 2.6, 0.3, 0xd4af37, 1.45, 3.4, -2.9, scene);
  const sink = box(2.2, 0.3, 1.2, 0xffffff, 0, 2.0, -2.3, scene); box(1.4, 2.0, 0.9, 0xeeeeee, 0, 1.0, -2.4, scene);
  // mirrored room behind glass
  box(10, 0.2, 10, 0xdfe6ea, 0, -0.1, -9, scene);
  box(10, 6, 0.2, tile, 0, 3, -13.5, scene);
  const l2 = new THREE.PointLight(0xfff3dd, 20, 10, 1.3); l2.position.set(0, 4.5, -7.5); scene.add(l2);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.2), new THREE.MeshStandardMaterial({ color: 0xbcd4e6, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.3 }));
  glass.position.set(0, 3.4, -2.95); scene.add(glass);
  const pai = CAST2.pai(); scene.add(pai.root); pai.root.position.set(0, 0, -0.4); pai.root.rotation.y = Math.PI;
  const refl = CAST2.pai(); scene.add(refl.root); refl.root.position.set(0, 0, -5.5);
  refl.root.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; } });
  refl.setOpacity = (a) => refl.root.traverse(o => { if (o.material) o.material.opacity = a; });
  return { scene, pai, refl };
}

function buildFesta() {
  const S = buildClassroom();
  const banner = textPlane('FELIZ DIA DOS PAIS', 7, 1.0, { bg: '#1565c0', fg: '#ffeb3b', size: 0.72 }); banner.position.set(0, 5.6, -7.85); S.scene.add(banner);
  for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6), M([0xe53935, 0xfdd835, 0x43a047, 0x1e88e5][i % 4], { side: THREE.DoubleSide })); c.position.set(-7 + i * 1.25, 6.6 - (i % 2) * 0.2, -7.8); S.scene.add(c); }
  const dads = [CAST2.tiagoDad(), CAST2.biaDad(), CAST.adult(1), CAST.adult(3)];
  const spots = [[-4, -1.2], [4, -1.2], [-4, 2.4], [4, 2.4]];
  dads.forEach((d, i) => { d.root.position.set(spots[i][0] + 1.1, 0, spots[i][1] + 1.8); d.root.rotation.y = Math.PI; S.scene.add(d.root); });
  const pai = CAST2.pai(); pai.root.position.set(1.1, 0, 2.3); pai.root.rotation.y = Math.PI; S.scene.add(pai.root);
  return { ...S, dads, pai };
}

function buildBedroomPai() {
  const S = buildBedroom(false);
  const pai = CAST2.pai(); S.scene.add(pai.root);
  let lamp = null; S.scene.traverse(o => { if (o.isPointLight && o.color.getHex() === 0xffb060) lamp = o; });
  return { ...S, pai, lamp };
}

function headstone(text, lines) {
  const g = new THREE.Group();
  const stone = M(0x8d8d96, { roughness: 0.95 });
  box(1.4, 1.8, 0.35, stone, 0, 0.9, 0, g);
  const top = cyl(0.7, 0.7, 0.35, stone, 0, 1.8, 0, g, 24); top.rotation.x = Math.PI / 2;
  if (lines) { const t = textPlane('', 1.2, 1.4, { bg: null, fg: '#2a2a2a', size: 0.75, lines }); t.position.set(0, 1.3, 0.18); g.add(t); }
  else { box(0.12, 0.7, 0.05, 0x5d5d66, 0, 1.4, 0.19, g); box(0.45, 0.12, 0.05, 0x5d5d66, 0, 1.55, 0.19, g); }
  return g;
}

function buildCemetery(dawn = false) {
  const scene = new THREE.Scene();
  if (dawn) {
    scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b2f6b'); gr.addColorStop(0.55, '#c86b8a'); gr.addColorStop(1, '#ffc18a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    scene.fog = new THREE.Fog(0xd88a96, 15, 70);
    scene.add(new THREE.HemisphereLight(0xffd0c0, 0x40304a, 1.3));
    const s = new THREE.DirectionalLight(0xffb48a, 1.6); s.position.set(20, 8, -20); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); const sc = s.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -20; scene.add(s);
  } else {
    lightNight(scene); addMoon(scene, [-20, 30, -60], 4); scene.fog = new THREE.Fog(0x1a2040, 8, 45);
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M(dawn ? 0x4f6b3a : 0x223322)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 80), M(dawn ? 0x9a8a78 : 0x4a4640)); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -20); scene.add(path);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) for (const side of [-1, 1]) {
    if (r === 1 && c === 0 && side === 1) continue;
    const h = headstone(); h.position.set(side * (2.8 + c * 2.6), 0, -2 - r * 4 + (c % 2) * 0.5); h.rotation.y = (Math.random() - 0.5) * 0.3; h.rotation.z = (Math.random() - 0.5) * 0.12; scene.add(h);
  }
  // father's grave
  const tomb = headstone('', ['PAULO', 'ALVES', '', '✝ 14/07/2016']); tomb.position.set(2.8, 0, -6); scene.add(tomb);
  const dirt = box(1.6, 0.06, 2.6, 0x4a3320, 2.8, 0.03, -4.4, scene);
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.3), new THREE.MeshBasicMaterial({ map: canvasTex(128, 256, (g) => { g.strokeStyle = '#ffcf6b'; g.lineWidth = 5; g.shadowColor = '#ff9a2b'; g.shadowBlur = 12; g.beginPath(); g.moveTo(64, 10); for (let y = 10; y < 250; y += 20) g.lineTo(40 + Math.random() * 48, y); g.stroke(); g.beginPath(); g.moveTo(64, 120); g.lineTo(20, 160); g.moveTo(70, 80); g.lineTo(110, 110); g.stroke(); }), transparent: true, opacity: 0 }));
  crack.rotation.x = -Math.PI / 2; crack.position.set(2.8, 0.07, -4.4); scene.add(crack);
  const glow = new THREE.PointLight(0xff9a2b, 0, 6, 1.5); glow.position.set(2.8, 0.6, -4.4); scene.add(glow);
  // gate
  const gm = M(0x1c1c1c, { metalness: 0.6, roughness: 0.4 });
  for (let x = -3; x <= 3; x += 0.4) if (Math.abs(x) > 1.4) cyl(0.04, 0.04, 3, gm, x, 1.5, 6, scene, 8);
  box(1.0, 4, 1.0, 0x6d6d70, -3.4, 2, 6, scene); box(1.0, 4, 1.0, 0x6d6d70, 3.4, 2, 6, scene);
  const arch = textPlane('CEMITÉRIO', 5.6, 0.8, { bg: '#2a2a2a', fg: '#d8d0b8', size: 0.7 }); arch.position.set(0, 4.3, 6.05); scene.add(arch);
  // dead trees
  for (const [x, z] of [[-7, -10], [8, -16], [-9, -22]]) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); cyl(0.25, 0.4, 5, 0x2b2118, 0, 2.5, 0, g); for (let i = 0; i < 5; i++) { const b = cyl(0.06, 0.12, 2.2, 0x2b2118, 0, 0, 0, g); b.position.set(Math.cos(i) * 0.6, 3.5 + i * 0.35, Math.sin(i) * 0.6); b.rotation.set(Math.sin(i * 2) * 0.9, 0, Math.cos(i * 3) * 0.9); } }
  // fog layers
  if (!dawn) for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.2), new THREE.MeshBasicMaterial({ color: 0x9aa6c8, transparent: true, opacity: 0.12, depthWrite: false })); f.position.set((i % 3 - 1) * 6, 0.4, -i * 3); scene.add(f); }
  const pai = CAST2.pai(); const narrator = CAST.narrator(); scene.add(pai.root, narrator.root);
  return { scene, pai, narrator, tomb, crack, glow, dirt };
}

function buildHospital() {
  const S = buildStreet(true);
  S.houses.forEach(h => { if (Math.abs(h.position.x) < 12 && h.position.z < 0) h.visible = false; });
  S.trees.forEach(t => { if (Math.abs(t.position.x) < 14 && t.position.z < 0) t.visible = false; });
  const hp = new THREE.Group(); hp.position.set(0, 0, -16); S.scene.add(hp);
  box(16, 9, 6, 0xeef2f5, 0, 4.5, 0, hp);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) box(1.4, 1.2, 0.1, new THREE.MeshStandardMaterial({ color: 0xfff2c4, emissive: 0xffd27a, emissiveIntensity: (r + c) % 3 ? 1.4 : 0.1 }), -5.5 + c * 2.2, 2 + r * 2.4, 3.02, hp);
  const sign = textPlane('HOSPITAL', 6, 1.1, { bg: '#ffffff', fg: '#d32f2f', size: 0.8, emissive: true }); sign.position.set(0, 9.8, 3.05); hp.add(sign);
  const crs = new THREE.MeshStandardMaterial({ color: 0xe53935, emissive: 0xe53935, emissiveIntensity: 1.5 });
  box(0.5, 1.6, 0.2, crs, 4.5, 9.8, 3.1, hp); box(1.6, 0.5, 0.2, crs, 4.5, 9.8, 3.1, hp);
  // car
  const car = new THREE.Group(); S.scene.add(car);
  box(3.6, 1.0, 1.8, 0x1e88e5, 0, 0.8, 0, car); box(2.0, 0.8, 1.6, 0x1565c0, -0.2, 1.65, 0, car);
  box(1.9, 0.7, 1.62, M(0x9fd3ef, { roughness: 0.1 }), -0.2, 1.65, 0, car);
  for (const [x, z] of [[-1.2, 0.95], [1.2, 0.95], [-1.2, -0.95], [1.2, -0.95]]) { const w = cyl(0.42, 0.42, 0.3, 0x111111, x, 0.42, z, car); w.rotation.x = Math.PI / 2; }
  const hl = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3c0, emissiveIntensity: 3 });
  box(0.1, 0.3, 0.4, hl, 1.82, 0.9, 0.6, car); box(0.1, 0.3, 0.4, hl, 1.82, 0.9, -0.6, car);
  const beam = new THREE.SpotLight(0xfff3c0, 120, 30, 0.5, 0.5, 1); beam.position.set(1.9, 1, 0); beam.target.position.set(10, 0, 0); car.add(beam, beam.target);
  // nursery (separate spot far away)
  const nur = new THREE.Group(); nur.position.set(200, 0, 0); S.scene.add(nur);
  box(10, 0.2, 10, 0xf3e5f5, 0, -0.1, 0, nur); box(10, 6, 0.2, 0xfce4ec, 0, 3, -3, nur);
  const nl = new THREE.PointLight(0xfff0d8, 25, 10, 1.2); nl.position.set(200, 4, 1); S.scene.add(nl);
  const crib = new THREE.Group(); crib.position.set(0, 0, 0); nur.add(crib);
  box(2.4, 0.15, 1.4, 0xffffff, 0, 1.0, 0, crib); for (let x = -1.1; x <= 1.1; x += 0.25) { box(0.06, 0.9, 0.06, 0xffffff, x, 1.5, 0.68, crib); box(0.06, 0.9, 0.06, 0xffffff, x, 1.5, -0.68, crib); }
  for (const [x, z] of [[-1.15, -0.65], [1.15, -0.65], [-1.15, 0.65], [1.15, 0.65]]) box(0.1, 2.0, 0.1, 0xffffff, x, 1.0, z, crib);
  box(1.6, 0.2, 1.0, 0x90caf9, 0.2, 1.2, 0, crib);
  const baby = makeChar({ shirt: 0x90caf9, pants: 0x90caf9, hair: 0x2a1a10, hairStyle: 'short', face: 'asleep', scale: 0.35 });
  baby.root.rotation.x = -Math.PI / 2; baby.root.position.set(0.7, 1.32, 0); baby.root.rotation.z = -Math.PI / 2; crib.add(baby.root);
  return { ...S, car, hospital: hp, nursery: nur, baby };
}

export const BUILDERS = {
  living: buildLiving, dads: buildDads, kitchenFam: buildKitchenFam, dawnStreet: buildDawnStreet, mirror: buildMirror,
  festa: buildFesta, bedroomPai: buildBedroomPai, cemetery: () => buildCemetery(false), cemDawn: () => buildCemetery(true), hospital: buildHospital,
};
