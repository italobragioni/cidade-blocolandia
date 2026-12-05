import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar, makeTree } from './world.js';
import { CAST, buildStreet, buildPosterWall } from './sets.js';

// ---------- dogs ----------
export function makeDog({ color = 0x8d6e63, dark = 0x5d4037, scale = 1, poodle = false, trovao = false } = {}) {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const fur = poodle ? M(0xfafafa, { roughness: 1 }) : M(color, { roughness: 0.9 });
  const furD = M(dark, { roughness: 0.9 });
  const legs = [];
  const torso = box(0.9, 0.8, 1.9, fur, 0, 1.2, 0, body);
  if (poodle) { for (const z of [-0.5, 0.5]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 12), fur); s.position.set(0, 1.25, z); s.castShadow = true; body.add(s); } torso.scale.set(0.8, 0.8, 0.8); }
  for (const [x, z] of [[-0.3, 0.7], [0.3, 0.7], [-0.3, -0.7], [0.3, -0.7]]) {
    const l = new THREE.Group(); l.position.set(x, 0.85, z); body.add(l);
    box(0.25, 0.85, 0.25, fur, 0, -0.42, 0, l); box(0.28, 0.12, 0.34, furD, 0, -0.82, 0.04, l);
    if (poodle) { const pom = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), fur); pom.position.y = -0.7; l.add(pom); }
    legs.push(l);
  }
  const tail = new THREE.Group(); tail.position.set(0, 1.5, -0.95); body.add(tail);
  box(0.14, 0.14, 0.7, fur, 0, 0.15, -0.3, tail).rotation.x = -0.6;
  if (poodle) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), fur); p.position.set(0, 0.45, -0.55); tail.add(p); }
  const head = new THREE.Group(); head.position.set(0, 1.75, 1.0); body.add(head);
  box(0.75, 0.7, 0.7, fur, 0, 0.1, 0.1, head);
  if (poodle) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), fur); t.position.set(0, 0.5, 0.05); head.add(t); }
  box(0.45, 0.3, 0.45, fur, 0, -0.05, 0.6, head); // snout top
  box(0.18, 0.13, 0.1, 0x111111, 0, 0.08, 0.85, head); // nose
  const jaw = new THREE.Group(); jaw.position.set(0, -0.2, 0.4); head.add(jaw);
  box(0.42, 0.12, 0.45, fur, 0, 0, 0.2, jaw);
  const mouthIn = box(0.36, 0.06, 0.4, 0x7a1f25, 0, 0.07, 0.2, jaw);
  // eyes
  const eyeM = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3 });
  const eL = box(0.12, 0.12, 0.04, eyeM, -0.2, 0.25, 0.46, head); const eR = box(0.12, 0.12, 0.04, eyeM, 0.2, 0.25, 0.46, head);
  for (const e of [eL, eR]) { const hl = box(0.04, 0.04, 0.02, 0xffffff, 0.03, 0.03, 0.02, e); }
  // ears
  const earL = new THREE.Group(), earR = new THREE.Group(); earL.position.set(-0.32, 0.4, 0.05); earR.position.set(0.32, 0.4, 0.05); head.add(earL, earR);
  box(0.16, 0.42, 0.3, furD, 0, -0.15, 0, earL); box(0.16, 0.42, 0.3, furD, 0, -0.15, 0, earR);
  earL.rotation.z = 0.35; earR.rotation.z = -0.35;
  if (trovao) {
    eR.material = new THREE.MeshStandardMaterial({ color: 0xe8eef0, emissive: 0x99a5b0, emissiveIntensity: 0.3 });
    eR.scale.set(1.3, 1.3, 1); eR.children.forEach(c => c.visible = false);
    earR.children[0].scale.y = 0.55; earR.children[0].position.y = -0.05;
    const scarM = M(0xb5655a);
    for (const [x, y, z, r] of [[0.46, 1.3, 0.2, 0.5], [0.46, 1.05, -0.4, -0.3], [-0.46, 1.2, 0.5, 0.2]]) { const s = box(0.02, 0.06, 0.5, scarM, x, y, z, body); s.rotation.x = r; }
    box(0.04, 0.3, 0.06, scarM, -0.22, 0.25, 0.47, head).rotation.z = 0.3;
    const collar = box(0.8, 0.14, 0.2, 0xb71c1c, 0, -0.18, -0.05, head);
    const blood = []; for (const [x, y, z] of [[0.47, 1.2, 0.1], [0.47, 1.4, -0.5], [-0.47, 1.1, 0.0], [0, 1.62, 0.3]]) { const b = box(0.02, 0.25, 0.3, M(0xa01010, { roughness: 0.3 }), x, y, z, body); if (y > 1.6) { b.scale.set(15, 0.1, 1); } b.visible = false; blood.push(b); }
    root.userData.blood = blood;
  }
  root.scale.setScalar(scale);
  const d = { root, body, head, jaw, legs, tail, earL, earR };
  d.pose = (name, t = 0) => {
    body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); jaw.rotation.set(0, 0, 0);
    legs.forEach(l => l.rotation.set(0, 0, 0)); tail.rotation.set(0, 0, 0);
    const br = Math.sin(t * 2.5) * 0.015;
    if (name === 'stand') { tail.rotation.y = Math.sin(t * 3) * 0.2; head.rotation.y = Math.sin(t * 0.6) * 0.15; body.position.y = br; }
    if (name === 'bark') { const b = Math.max(0, Math.sin(t * 9)); head.rotation.x = -0.45 - b * 0.15; jaw.rotation.x = b * 0.6; body.position.y = b * 0.04; tail.rotation.x = 0.3; }
    if (name === 'barkFwd') { const b = Math.max(0, Math.sin(t * 9)); head.rotation.x = -0.1 - b * 0.1; jaw.rotation.x = b * 0.6; body.position.y = b * 0.04; }
    if (name === 'lie') { body.position.y = -0.62 + br; legs[0].rotation.x = -1.4; legs[1].rotation.x = -1.4; legs[2].rotation.x = 1.4; legs[3].rotation.x = 1.4; head.rotation.x = 0.1; head.rotation.y = Math.sin(t * 0.4) * 0.1; }
    if (name === 'lieHurt') { body.position.y = -0.62; body.rotation.z = 0.25; legs[0].rotation.x = -1.4; legs[1].rotation.x = -1.4; legs[2].rotation.x = 1.4; legs[3].rotation.x = 1.4; head.rotation.x = 0.35; head.rotation.z = -0.2; body.position.y += Math.sin(t * 3) * 0.02; }
    if (name === 'eat') { head.rotation.x = 0.35; jaw.rotation.x = Math.max(0, Math.sin(t * 6)) * 0.3; tail.rotation.y = Math.sin(t * 6) * 0.4; }
    if (name === 'run') { const s = Math.sin(t * 14); legs[0].rotation.x = s * 0.8; legs[1].rotation.x = s * 0.8; legs[2].rotation.x = -s * 0.8; legs[3].rotation.x = -s * 0.8; body.position.y = Math.abs(Math.cos(t * 14)) * 0.15; head.rotation.x = 0.1; }
    if (name === 'leap') { legs[0].rotation.x = -1.2; legs[1].rotation.x = -1.2; legs[2].rotation.x = 1.0; legs[3].rotation.x = 1.0; body.rotation.x = -0.35; jaw.rotation.x = 0.7; head.rotation.x = -0.1; }
    if (name === 'cower') { body.position.y = -0.2; head.rotation.x = 0.5; earL.rotation.z = 0.9; earR.rotation.z = -0.9; tail.rotation.x = -0.6; }
    if (name === 'sitSad') { body.rotation.x = -0.5; body.position.y = -0.25; body.position.z = -0.2; legs[2].rotation.x = 1.0; legs[3].rotation.x = 1.0; head.rotation.x = 0.55; }
  };
  d.pose('stand');
  return d;
}

// ---------- sewer creature ----------
export function makeEel() {
  const root = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0x1d2b24, roughness: 0.15, metalness: 0.25 });
  const segs = [];
  for (let i = 0; i < 14; i++) { const r = 0.55 - i * 0.012; const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), skin); s.scale.set(1, 1, 1.5); s.castShadow = true; root.add(s); segs.push(s); }
  const head = new THREE.Group(); root.add(head);
  const hs = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 1.4), skin); hs.castShadow = true; head.add(hs);
  const jawU = new THREE.Group(); jawU.position.set(0, 0.05, 0.6); head.add(jawU);
  const jawL = new THREE.Group(); jawL.position.set(0, -0.15, 0.6); head.add(jawL);
  box(1.0, 0.25, 1.1, skin, 0, 0.1, 0.5, jawU); box(0.95, 0.22, 1.05, skin, 0, -0.1, 0.5, jawL);
  box(0.85, 0.05, 0.95, 0x5a0d14, 0, -0.04, 0.5, jawU); box(0.82, 0.05, 0.9, 0x5a0d14, 0, 0.03, 0.5, jawL);
  const tooth = M(0xf3ecd8, { roughness: 0.4 });
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const tU = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), tooth); tU.rotation.x = Math.PI; tU.position.set(s * 0.4, -0.12, 0.1 + i * 0.13); jawU.add(tU); const tL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), tooth); tL.position.set(s * 0.38, 0.12, 0.12 + i * 0.13); jawL.add(tL); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xd6ff5a })); e.position.set(s * 0.42, 0.32, 0.35); head.add(e); }
  const eel = { root, segs, head, jawU, jawL };
  // path: rises from manhole (origin) up and forward toward +z
  eel.pose = (t, reach = 1, open = 0.5, wobble = 1) => {
    const n = segs.length;
    for (let i = 0; i <= n; i++) {
      const k = i / n; // 0 bottom .. 1 head
      const y = -2 + 4.2 * Math.sin(Math.min(1, k * reach * 1.25) * Math.PI / 2) * reach;
      const z = Math.max(0, (k * reach - 0.45)) * 7 * reach;
      const x = Math.sin(t * 2.2 + k * 5) * 0.35 * wobble;
      if (i < n) segs[i].position.set(x, y, z); else { head.position.set(x, y + 0.2, z + 0.4); head.rotation.set(0.25, Math.sin(t * 1.3) * 0.2, Math.sin(t * 2) * 0.1); }
    }
    jawU.rotation.x = -open * 0.6; jawL.rotation.x = open * 0.6;
  };
  eel.pose(0);
  return eel;
}

function brickWall(w, h) {
  const tex = canvasTex(512, 256, (g) => {
    g.fillStyle = '#a65a3c'; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#d9c8b0';
    for (let r = 0; r < 8; r++) { g.fillRect(0, r * 32, 512, 4); for (let c = 0; c < 9; c++) g.fillRect(((c * 64) + (r % 2) * 32) % 512, r * 32, 4, 32); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(w / 4, h / 2);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 });
}
function scratches() {
  return new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshStandardMaterial({ transparent: true, map: canvasTex(256, 160, (g) => {
    g.strokeStyle = 'rgba(30,15,10,0.85)'; g.lineCap = 'round';
    for (const [x0, y0] of [[40, 20], [120, 40], [180, 10]]) for (let i = 0; i < 4; i++) { g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + i * 12, y0); g.quadraticCurveTo(x0 + i * 12 + 18, y0 + 60, x0 + i * 12 + 6, y0 + 120); g.stroke(); }
  }) }));
}

function buildDogStreet(night) {
  const S = buildStreet(night);
  const { scene } = S;
  // narrator's house: house i=0 side -1 (front z=-9.5). Replace its fence by a brick wall with iron gate at z=-7.6
  scene.children.forEach(o => { if (o.isGroup && Math.abs(o.position.x) < 0.1 && Math.abs(o.position.z + 8.6) < 0.1) o.visible = false; });
  const wm = brickWall(4, 1.8);
  box(3.2, 1.8, 0.4, wm, -2.4, 0.9, -7.6, scene); box(3.2, 1.8, 0.4, wm, 2.4, 0.9, -7.6, scene);
  box(0.5, 2.2, 0.5, 0x8d6e63, -0.85, 1.1, -7.6, scene); box(0.5, 2.2, 0.5, 0x8d6e63, 0.85, 1.1, -7.6, scene);
  const gate = new THREE.Group(); gate.position.set(0, 0, -7.6); scene.add(gate);
  const gm = M(0x222222, { metalness: 0.6, roughness: 0.4 });
  for (let x = -0.5; x <= 0.5; x += 0.2) cyl(0.03, 0.03, 1.8, gm, x, 0.95, 0, gate, 6);
  box(1.2, 0.08, 0.08, gm, 0, 1.6, 0, gate); box(1.2, 0.08, 0.08, gm, 0, 0.4, 0, gate);
  const sc = scratches(); sc.position.set(-2.2, 1.0, -7.38); scene.add(sc);
  const sc2 = scratches(); sc2.position.set(2.5, 0.9, -7.38); sc2.rotation.z = 0.2; scene.add(sc2);
  // manhole on the road
  const mh = new THREE.Group(); mh.position.set(-2, 0.03, -1.5); scene.add(mh);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), new THREE.MeshBasicMaterial({ color: 0x050505 })); hole.rotation.x = -Math.PI / 2; mh.add(hole);
  const cover = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 24), M(0x3a3a3a, { metalness: 0.5 })); cover.position.set(0, 0.03, 0); mh.add(cover);
  const eel = makeEel(); eel.root.position.set(-5, 0, 0.8); eel.root.visible = false; scene.add(eel.root);
  const trovao = makeDog({ color: 0x45454f, dark: 0x2a2a30, scale: 1.25, trovao: true }); scene.add(trovao.root);
  const jucaDog = makeDog({ color: 0xa1683a, dark: 0x6d4423, scale: 0.8 }); scene.add(jucaDog.root);
  const poodle = makeDog({ poodle: true, scale: 0.55 }); scene.add(poodle.root);
  const extra = [makeDog({ color: 0xd7b98e, dark: 0x8d6e4c, scale: 0.7 }), makeDog({ color: 0x5d5d5d, dark: 0x333333, scale: 0.75 }), makeDog({ color: 0xf2e1c2, dark: 0xb0906a, scale: 0.6 })];
  extra.forEach(d => scene.add(d.root));
  const narr = CAST.narrator(); const juca = CAST.juca(); juca.setFace('old');
  const cida = makeChar({ shirt: 0xd81b60, pants: 0x4a148c, hair: 0xb0bec5, hairStyle: 'bun', face: 'angry' });
  const kettle = new THREE.Group(); cyl(0.22, 0.28, 0.4, M(0xc0c0c0, { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, kettle); const sp = cyl(0.04, 0.06, 0.35, 0xc0c0c0, 0.25, 0.1, 0, kettle); sp.rotation.z = -1.0;
  kettle.position.set(0.05, -1.1, 0.35); cida.armR.add(kettle);
  const steam = new THREE.Group(); scene.add(steam); steam.visible = false;
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.1 + Math.random() * 0.08, 8, 8), new THREE.MeshStandardMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.6 })); s.userData.o = Math.random(); steam.add(s); }
  const neighbors = [CAST.adult(0), CAST.adult(2), CAST.adult(4)];
  [narr, juca, cida, ...neighbors].forEach(c => scene.add(c.root));
  // petition paper held by neighbor 0
  const paper = textPlane('', 0.9, 1.2, { bg: '#fffdf3', fg: '#222', size: 0.55, lines: ['ABAIXO-', 'ASSINADO', 'FORA', 'TROVÃO', '~~~~', '~~~~'] });
  paper.position.set(0, -1.15, 0.45); paper.rotation.x = -0.4; neighbors[0].armR.add(paper);
  return { ...S, gate, eel, mh, cover, trovao, jucaDog, poodle, extra, narr, juca, cida, steam, neighbors, paper };
}

function buildPound() {
  const scene = new THREE.Scene();
  scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05061a'); gr.addColorStop(1, '#232858'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0x0b1030, 15, 60);
  scene.add(new THREE.HemisphereLight(0x5a6aaa, 0x1a1a28, 1.2));
  const moon = new THREE.DirectionalLight(0x9fb4ff, 1.0); moon.position.set(-10, 20, 10); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); scene.add(moon);
  const lamp = new THREE.PointLight(0xffc06a, 30, 14, 1.4); lamp.position.set(2, 5, 2); scene.add(lamp);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M(0x3a3d44)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const wm = M(0x9e9e9e); box(16, 3.2, 0.5, wm, 0, 1.6, -2, scene);
  const sign = textPlane('CENTRO DE ZOONOSES', 7, 0.8, { bg: '#1b5e20', fg: '#fff', size: 0.7 }); sign.position.set(0, 2.6, -1.74); scene.add(sign);
  // cages
  for (let i = 0; i < 4; i++) { const c = new THREE.Group(); c.position.set(-6 + i * 3, 0, -5); scene.add(c); box(2.4, 0.1, 2, 0x555555, 0, 0.05, 0, c); for (let x = -1.1; x <= 1.1; x += 0.22) cyl(0.03, 0.03, 2, M(0x888888, { metalness: 0.6 }), x, 1, 1, c, 6); box(2.4, 0.1, 2, 0x555555, 0, 2, 0, c); }
  // broken chain
  const chain = new THREE.Group(); chain.position.set(1.5, 0, 0.5); scene.add(chain);
  for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 8, 16), M(0x9e9e9e, { metalness: 0.8, roughness: 0.3 })); l.position.set(i * 0.2, 0.05, Math.sin(i) * 0.05); l.rotation.set(Math.PI / 2, 0, i % 2 ? Math.PI / 2 : 0); l.castShadow = true; chain.add(l); }
  cyl(0.15, 0.15, 1.2, 0x5d4037, 0, 0.6, 0, chain);
  const trovao = makeDog({ color: 0x45454f, dark: 0x2a2a30, scale: 1.25, trovao: true }); scene.add(trovao.root);
  const van = new THREE.Group(); van.position.set(-4, 0, 4); scene.add(van);
  box(4.2, 2.4, 2.2, 0xffffff, 0, 1.6, 0, van); box(1.4, 1.6, 2.1, 0xffffff, 2.6, 1.2, 0, van);
  const vt = textPlane('CARROCINHA', 3.6, 0.7, { bg: null, fg: '#1b5e20', size: 0.8 }); vt.position.set(0, 2.0, 1.12); van.add(vt);
  for (const [x, z] of [[-1.4, 1.1], [1.6, 1.1], [-1.4, -1.1], [1.6, -1.1]]) { const w = cyl(0.45, 0.45, 0.3, 0x111111, x, 0.45, z, van); w.rotation.x = Math.PI / 2; }
  return { scene, trovao, chain, van };
}

function buildPetition() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfe3ff);
  scene.add(new THREE.HemisphereLight(0xfff6e6, 0x8a7a6a, 1.3));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.6); sun.position.set(4, 9, 6); sun.castShadow = true; scene.add(sun);
  box(10, 0.2, 10, 0xb0a28a, 0, -0.1, 0, scene);
  box(3, 0.12, 1.6, 0x8d6e63, 0, 1.5, 0, scene); for (const [x, z] of [[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]]) box(0.1, 1.5, 0.1, 0x5d4037, x, 0.75, z, scene);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), new THREE.MeshStandardMaterial({ map: canvasTex(300, 400, (g) => {
    g.fillStyle = '#fffdf3'; g.fillRect(0, 0, 300, 400); g.fillStyle = '#222'; g.textAlign = 'center'; g.font = '40px "Lilita One"'; g.fillText('ABAIXO-ASSINADO', 150, 55); g.font = '28px "Lilita One"'; g.fillStyle = '#b71c1c'; g.fillText('FORA O CACHORRO', 150, 95); g.fillText('DO PORTÃO!', 150, 125);
    g.strokeStyle = '#1a237e'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(40, 170 + i * 30); for (let x = 40; x < 220; x += 12) g.lineTo(x, 170 + i * 30 + Math.sin(x * 0.3 + i) * 6); g.stroke(); }
    g.strokeStyle = '#999'; g.lineWidth = 1; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(30, 180 + i * 30); g.lineTo(270, 180 + i * 30); g.stroke(); }
  }) }));
  paper.rotation.x = -Math.PI / 2; paper.position.set(0, 1.57, 0); scene.add(paper);
  const sig = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.06), new THREE.MeshBasicMaterial({ color: 0x0d47a1 })); sig.rotation.x = -Math.PI / 2; sig.position.set(-0.12, 1.58, 0.47); sig.scale.x = 0.001; scene.add(sig);
  const pen = cyl(0.03, 0.03, 0.5, 0x1565c0, 0, 0, 0, scene); pen.rotation.z = 0.5;
  const narr = CAST.narrator(); narr.root.position.set(0, 0, 1.4); narr.root.rotation.y = Math.PI; scene.add(narr.root);
  const adults = [CAST.adult(0), CAST.adult(2)]; adults[0].root.position.set(-1.6, 0, -1.4); adults[1].root.position.set(1.6, 0, -1.4); adults.forEach(a => { a.setFace('angry'); scene.add(a.root); });
  return { scene, sig, pen, narr, adults };
}

export const BUILDERS = { dogN: () => buildDogStreet(true), dogD: () => buildDogStreet(false), pound: buildPound, petition: buildPetition, posters4: buildPosterWall };
