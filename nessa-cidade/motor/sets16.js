import * as THREE from 'three';
import { M, box, cyl, canvasTex, makeChar, makeTree } from './world.js';
import { CAST } from './sets.js';

// "Nessa cidade" — esconde-esconde. Terreno baldio no fim de tarde: poste (0,0,0), tambor azul com buraquinho,
// árvore da contagem, janela da dona Cida. O Procurador: altíssimo, cara lisa sem olhos, os olhos estão nas mãos.

function duskSky(dark) {
  return canvasTex(64, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (!dark) { gr.addColorStop(0, '#2a1a5e'); gr.addColorStop(0.45, '#9c3f78'); gr.addColorStop(0.75, '#ff7a45'); gr.addColorStop(1, '#ffc27a'); }
    else { gr.addColorStop(0, '#05030f'); gr.addColorStop(0.5, '#1c1036'); gr.addColorStop(0.8, '#4a1c3c'); gr.addColorStop(1, '#7a2f3a'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

// olho da palma: branco com veias, íris amarela, pupila de fenda
function palmEyeTex() {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = '#2c2f36'; g.beginPath(); g.ellipse(128, 128, 124, 96, 0, 0, 7); g.fill();
    g.fillStyle = '#f4efe0'; g.beginPath(); g.ellipse(128, 128, 110, 80, 0, 0, 7); g.fill();
    g.strokeStyle = '#c0202a'; g.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 105, 128 + Math.sin(a) * 74); g.quadraticCurveTo(128 + Math.cos(a + 0.3) * 80, 128 + Math.sin(a + 0.3) * 60, 128 + Math.cos(a) * 58, 128 + Math.sin(a) * 50); g.stroke(); }
    const ir = g.createRadialGradient(128, 128, 8, 128, 128, 54); ir.addColorStop(0, '#fff36a'); ir.addColorStop(0.7, '#e0a800'); ir.addColorStop(1, '#6a3a00');
    g.fillStyle = ir; g.beginPath(); g.arc(128, 128, 54, 0, 7); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(128, 128, 11, 46, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(146, 106, 9, 0, 7); g.fill();
  });
}
// cara lisa, sem olhos: só um sorriso fino comprido
function procFaceTex() {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = 'rgba(0,0,0,0.18)'; for (const x of [88, 168]) { g.beginPath(); g.ellipse(x, 104, 26, 16, 0, 0, 7); g.fill(); }
    g.fillStyle = '#1a0204'; g.beginPath(); g.moveTo(26, 168); g.quadraticCurveTo(128, 236, 230, 168); g.quadraticCurveTo(128, 196, 26, 168); g.fill();
    g.fillStyle = '#efe8d0';
    for (let i = 0; i < 16; i++) { const x = 34 + i * 12, y0 = 172 + Math.sin(i / 15 * Math.PI) * 18; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 6, y0 + 13); g.lineTo(x + 12, y0); g.fill(); }
  });
}

export function makeProcurador() {
  const skin = 0x7a8290, cloth = 0x26262e;
  const c = makeChar({ shirt: cloth, pants: cloth, skin, hair: 0x000000, hairStyle: 'none', face: 'neutral', scale: 1.0 });
  const fm = c.facePlane.material; const ft = procFaceTex(); fm.map = ft; fm.needsUpdate = true;
  c.setFace = () => {};
  c.torso.scale.set(0.8, 1.25, 0.8); c.torso.position.y = 1.62;
  for (const l of [c.legL, c.legR]) l.scale.set(0.7, 1.9, 0.7);
  c.head.position.y = 2.25; c.head.scale.set(0.95, 1.25, 0.95);
  const eyeT = palmEyeTex();
  c.eyes = [];
  // braços próprios: ombro -> cotovelo -> antebraço com mão grande e chata (olho na palma)
  for (const a of [c.armL, c.armR]) {
    a.children.forEach((ch) => ch.visible = false);
    a.position.y = 2.1;
    box(0.3, 1.5, 0.3, M(cloth), 0, -0.75, 0, a);
    const fore = new THREE.Group(); fore.position.y = -1.5; a.add(fore); a.userData.fore = fore;
    box(0.26, 1.4, 0.26, M(skin), 0, -0.7, 0, fore);
    const hand = new THREE.Group(); hand.position.y = -1.5; fore.add(hand); a.userData.hand = hand;
    box(0.72, 0.8, 0.16, M(skin), 0, -0.3, 0, hand);
    for (let i = 0; i < 4; i++) { const f = box(0.1, 0.75, 0.1, M(skin), -0.27 + i * 0.18, -1.05, 0, hand); const n = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.25, 5), M(0x0c0c0c)); n.position.y = -0.48; n.rotation.x = Math.PI; f.add(n); }
    for (const side of [1, -1]) {
      const e = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: eyeT, transparent: true, emissive: 0xffffff, emissiveMap: eyeT, emissiveIntensity: 0.35, roughness: 0.4 }));
      e.position.set(0, -0.3, side * 0.085); if (side < 0) e.rotation.y = Math.PI; hand.add(e); c.eyes.push(e);
    }
  }
  c.open = (k) => c.eyes.forEach((e) => e.scale.y = Math.max(0.03, k));
  c.root.userData.lift = 0.9 * 1.0; // pernas compridas: sobe a raiz
  const glow = new THREE.PointLight(0xffd040, 0, 4, 1.5); c.head.add(glow); glow.position.set(0, 0, 2.2); c.glow = glow;
  // poses de braço: k=0 mãos na cara, k=1 mãos abertas do lado da cabeça (olhos pra frente)
  // IK simples por busca: acha (ombro x, ombro z, cotovelo x) que leva o centro da mão até um alvo (coords do corpo)
  const solve = (arm, target) => {
    const saveP = c.root.position.clone(), saveR = c.root.rotation.clone(), saveS = c.root.scale.clone();
    c.root.position.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.root.scale.setScalar(1);
    for (const p of [c.body, c.head]) p.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0);
    const tg = new THREE.Vector3(...target), v = new THREE.Vector3(); const eye = arm.userData.hand.children.find((m) => m.geometry && m.geometry.type === 'BoxGeometry');
    let best = null, bd = 1e9;
    for (let rx = -3.2; rx <= 0.6; rx += 0.08) for (let rz = -1.6; rz <= 1.6; rz += 0.08) for (let ex = -2.9; ex <= 0.01; ex += 0.08) {
      arm.rotation.set(rx, 0, rz); arm.userData.fore.rotation.set(ex, 0, 0); c.root.updateMatrixWorld(true); eye.getWorldPosition(v);
      const d = v.distanceToSquared(tg) + 0.02 * (rz * rz); if (d < bd) { bd = d; best = [rx, rz, ex]; }
    }
    c.root.position.copy(saveP); c.root.rotation.copy(saveR); c.root.scale.copy(saveS);
    return best;
  };
  const cover = { L: solve(c.armL, [-0.22, 2.85, 0.75]), R: solve(c.armR, [0.22, 2.85, 0.75]) };
  c.cover = cover;
  // poses de braço: k=0 mãos na cara, k=1 mãos abertas do lado da cabeça (olhos pra frente)
  c.arms = (k, t = 0) => {
    const L = c.armL, R = c.armR;
    const lerp = (a, b) => a + (b - a) * k;
    L.rotation.set(lerp(cover.L[0], -0.35), 0, lerp(cover.L[1], 0.55)); R.rotation.set(lerp(cover.R[0], -0.35), 0, lerp(cover.R[1], -0.55));
    L.userData.fore.rotation.set(lerp(cover.L[2], -2.5), 0, 0); R.userData.fore.rotation.set(lerp(cover.R[2], -2.5), 0, 0);
    L.userData.hand.rotation.set(0, 0, 0); R.userData.hand.rotation.set(0, 0, 0);
    const w = Math.sin(t * 5) * 0.05 * k; L.rotation.z += w; R.rotation.z -= w;
  };
  c.place = (x, z, ry) => { c.root.position.set(x, c.root.userData.lift, z); c.root.rotation.set(0, ry, 0); };
  return c;
}

// tambor azul (aberto, com buraquinho virado pra +z local)
function makeTambor() {
  const g = new THREE.Group();
  const R = 0.55, Hh = 1.3;
  const tex = canvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1f5fd6'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#184aa8'; for (const y of [0.12, 0.5, 0.88]) ctx.fillRect(0, y * h - 10, w, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(w * 0.1, 0, 40, h);
    ctx.fillStyle = 'rgba(120,60,20,0.5)'; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.arc((i * 337) % w, h * 0.7 + (i * 53) % (h * 0.3), 6 + (i % 4) * 4, 0, 7); ctx.fill(); }
    // buraquinho
    ctx.globalCompositeOperation = 'destination-out';
    const px = w / (2 * Math.PI * R), py = h / Hh;
    ctx.beginPath(); ctx.ellipse(w * 0.5, (1 - 0.88 / Hh) * h, 0.1 * px, 0.1 * py, 0, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  });
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(R, R, Hh, 40, 1, true, Math.PI, Math.PI * 2), new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 0.6 }));
  outer.position.y = Hh / 2; outer.castShadow = true; g.add(outer);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.02, R - 0.02, Hh, 40, 1, true, Math.PI, Math.PI * 2), new THREE.MeshStandardMaterial({ color: 0x0a1a3a, alphaMap: tex, alphaTest: 0.5, side: THREE.BackSide, roughness: 1 }));
  inner.position.y = Hh / 2; g.add(inner);
  // alphaMap usa o verde: faz um mapa só de alfa
  const am = canvasTex(1024, 512, (ctx, w, h) => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#000'; const px = w / (2 * Math.PI * R), py = h / Hh; ctx.beginPath(); ctx.ellipse(w * 0.5, (1 - 0.88 / Hh) * h, 0.1 * px, 0.1 * py, 0, 0, 7); ctx.fill(); });
  inner.material.alphaMap = am; inner.material.needsUpdate = true;
  cyl(R, R, 0.04, M(0x0a1a3a), 0, 0.02, 0, g, 40);
  for (const y of [0.15, 0.65, 1.15]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 0.01, 0.025, 6, 40), M(0x174a9c)); ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring); }
  const lid = new THREE.Group(); g.add(lid); lid.position.y = Hh;
  cyl(R + 0.04, R + 0.04, 0.07, M(0x1a54c0), 0, 0.035, 0, lid, 40); cyl(0.1, 0.1, 0.05, M(0x1a54c0), 0.25, 0.09, 0, lid, 12);
  g.userData.lid = lid; g.userData.hole = [0, 0.88, R];
  return g;
}

function buildTerreno() {
  const scene = new THREE.Scene();
  const skyA = duskSky(false), skyB = duskSky(true);
  scene.background = skyA; scene.fog = new THREE.Fog(0x9c4a6a, 25, 80);
  const hemi = new THREE.HemisphereLight(0xffb48a, 0x3a2a40, 1.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xff9a5a, 2.0); sun.position.set(20, 8, -25); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -20; sc.far = 80;
  scene.add(sun, sun.target);
  // chão de terra + tufos
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), M(0x8a6a48, { roughness: 1 })); dirt.rotation.x = -Math.PI / 2; dirt.receiveShadow = true; scene.add(dirt);
  for (let i = 0; i < 220; i++) { const x = ((i * 7.31) % 24) - 12, z = ((i * 3.77) % 20) - 10; const b = box(0.06, 0.16 + (i % 3) * 0.08, 0.06, M(0x4f7a32), x, 0.1, z, scene); b.castShadow = false; }
  for (let i = 0; i < 14; i++) { const r = box(0.35, 0.15, 0.25, M(0x9a4a32), ((i * 5.3) % 14) - 7, 0.07, ((i * 2.9) % 8) + 2, scene); r.rotation.y = i; }
  // muro do fundo (casa da dona Cida) com janela aberta
  const wallM = M(0xe7cfa8);
  const WZ = -7, wx = -2, wy = 2.7, ww = 1.8, wh = 1.5;
  box(8, 6, 0.3, wallM, wx - ww / 2 - 4, 3, WZ, scene); box(8, 6, 0.3, wallM, wx + ww / 2 + 4, 3, WZ, scene);
  box(ww, wy - wh / 2, 0.3, wallM, wx, (wy - wh / 2) / 2, WZ, scene); box(ww, 6 - (wy + wh / 2), 0.3, wallM, wx, (6 + wy + wh / 2) / 2, WZ, scene);
  box(18, 0.5, 1.6, M(0xa63a2a), wx, 6.1, WZ + 0.3, scene);
  const inside = box(ww + 0.4, wh + 0.4, 0.1, new THREE.MeshStandardMaterial({ color: 0x3a2a1a, emissive: 0xffa040, emissiveIntensity: 0.5 }), wx, wy, WZ - 1.0, scene);
  for (const [dx, dy, w2, h2] of [[0, wh / 2, ww + 0.3, 0.14], [0, -wh / 2, ww + 0.5, 0.18], [-ww / 2, 0, 0.14, wh], [ww / 2, 0, 0.14, wh]]) box(w2, h2, 0.35, M(0xffffff), wx + dx, wy + dy, WZ + 0.05, scene);
  const winL = new THREE.PointLight(0xffb060, 6, 5, 1.5); winL.position.set(wx, wy, WZ - 0.3); scene.add(winL);
  // muro baixo de tijolo do lado
  for (let z = -6.5; z < 6; z += 0.6) box(0.4, 1.1, 0.58, M(0xa8553a), 7.5, 0.55, z, scene);
  for (let x = -9; x < 7.5; x += 0.6) box(0.58, 1.1, 0.4, M(0xa8553a), x, 0.55, 8, scene);
  // casas ao longe
  for (let i = 0; i < 6; i++) { box(5, 4 + (i % 3), 4, M([0xf2d6b3, 0xd8e6f2, 0xf2c6c6][i % 3]), -16 + i * 7, 2.5, -14, scene); }
  // poste
  const post = new THREE.Group(); scene.add(post);
  const pm = M(0x3a3a40, { roughness: 0.5, metalness: 0.4 });
  cyl(0.13, 0.17, 5.6, pm, 0, 2.8, 0, post); box(1.2, 0.1, 0.1, pm, 0.55, 5.5, 0, post);
  const bulbM = new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffd27a, emissiveIntensity: 2.2 });
  box(0.45, 0.25, 0.35, bulbM, 1.1, 5.38, 0, post);
  const lamp = new THREE.PointLight(0xffc06a, 22, 14, 1.4); lamp.position.set(1.1, 5.1, 0); scene.add(lamp);
  // árvore da contagem
  const tree = makeTree(1.1); tree.position.set(-4.2, 0, -1.8); scene.add(tree);
  // arbusto pequenininho (esconderijo ruim)
  const bush = new THREE.Group(); bush.position.set(-1.8, 0, 2.2); scene.add(bush);
  for (const [x, y, r] of [[0, 0.3, 0.35], [0.3, 0.22, 0.25], [-0.28, 0.2, 0.25]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), M(0x3f8a36)); m.position.set(x, y, 0); m.castShadow = true; bush.add(m); }
  // tambor
  const tambor = makeTambor(); tambor.position.set(3.2, 0, 3.0); tambor.rotation.y = Math.atan2(-3.2, -3.0); scene.add(tambor);
  // elenco
  const narrator = CAST.narrator();
  const caio = makeChar({ shirt: 0xf39c12, pants: 0x1a237e, hair: 0x111111, hairStyle: 'short', face: 'smile', scale: 0.8 });
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), M(0xf5c518)); belly.scale.set(1.35, 0.75, 1.0); belly.position.set(0, 1.25, 0.12); caio.body.add(belly); caio.belly = belly;
  caio.torso.scale.set(1.4, 0.6, 1.3); caio.torso.position.y = 1.72;
  const kidA = CAST.kid(3), kidB = CAST.kid(1), lia = CAST.kid(4);
  const cida = makeChar({ shirt: 0xb05fc0, pants: 0x4a3b5c, hair: 0xdedede, hairStyle: 'bun', face: 'grandma' });
  const apito = new THREE.Group(); cyl(0.06, 0.06, 0.3, M(0xffd21a, { metalness: 0.5, roughness: 0.3 }), 0, 0, 0.15, apito).rotation.x = Math.PI / 2; cyl(0.11, 0.11, 0.14, M(0xffd21a, { metalness: 0.5, roughness: 0.3 }), 0, 0, 0.32, apito);
  apito.position.set(0, 0.25, 0.5); cida.head.add(apito); cida.apito = apito;
  cida.root.position.set(wx, 0.4, WZ - 0.55); cida.root.scale.setScalar(1.0);
  const proc = makeProcurador();
  scene.add(narrator.root, caio.root, kidA.root, kidB.root, lia.root, cida.root, proc.root);
  const S = { scene, hemi, sun, lamp, bulbM, post, tree, bush, tambor, narrator, caio, kidA, kidB, lia, cida, proc, winL, inside };
  S.dark = (k) => {
    scene.background = k > 0.5 ? skyB : skyA;
    hemi.intensity = 1.5 - 1.0 * k; hemi.color.set(k > 0.5 ? 0x7a6aa8 : 0xffb48a);
    sun.intensity = 2.0 * (1 - k) + 0.25 * k; scene.fog.color.set(k > 0.5 ? 0x1a1030 : 0x9c4a6a);
  };
  S.hidePeople = () => { for (const c of [narrator, caio, kidA, kidB, lia, proc]) c.root.visible = false; };
  return S;
}

export const BUILDERS = { terreno: buildTerreno };
