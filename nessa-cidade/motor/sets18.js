import * as THREE from 'three';
import { M, box, cyl, canvasTex, makeChar, textPlane } from './world.js';
import { CAST } from './sets.js';

// "Nessa cidade" — ninguém pisa no sétimo degrau. Corredor no andar de cima e escada que desce pro porão escuro.
// O sétimo degrau é a língua do Porão (a escada inteira é a boca): ele respira, é macio, quente e molhado;
// os degraus de cima viram dente e fecham a saída; lá embaixo, dois olhos amarelos enormes se abrem.
const RISE = 0.35, RUN = 0.6, NSTEP = 12, HW = 1.3; // meia largura do vão
export const stepY = (i) => -RISE * i; // topo do degrau i (1..12); corredor = 0
export const stepZ = (i) => -RUN * (i - 0.5); // centro do degrau i

function woodTex(base = '#9a6a3c', line = '#7a4e28', rep = [1, 1]) {
  const t = canvasTex(256, 64, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 64); g.strokeStyle = line; g.lineWidth = 2; for (let y = 6; y < 64; y += 9) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 2); g.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
}

function makeVo() {
  const v = makeChar({ shirt: 0xb57edc, pants: 0x5d4a6e, skin: 0xf5c518, hair: 0xeeeeee, hairStyle: 'bun', face: 'grandma', scale: 0.92 });
  // óculos já no rosto 'grandma'; colar de pérola e bengala
  for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M(0xffffff, { roughness: 0.3 })); p.position.set(-0.3 + i * 0.1, 1.95 - Math.sin(i / 6 * Math.PI) * 0.18, 0.27); v.body.add(p); }
  const cane = new THREE.Group(); cyl(0.05, 0.05, 1.5, M(0x5a3a1a), 0, -0.7, 0, cane); const h = cyl(0.05, 0.05, 0.35, M(0x5a3a1a), 0.12, 0.05, 0, cane); h.rotation.z = Math.PI / 2;
  cane.position.set(0, -1.05, 0.2); v.armR.add(cane); v.cane = cane;
  return v;
}

function makePai() {
  const p = makeChar({ shirt: 0x1565c0, pants: 0x37474f, hair: 0x2a1a10, hairStyle: 'short', face: 'determined' });
  box(0.6, 0.12, 0.05, M(0x2a1a10), 0, 0.18, 0.47, p.head); // bigode
  const bag = () => {
    const g = new THREE.Group(); box(0.62, 0.72, 0.42, M(0xc8a46a, { roughness: 1 }), 0, -0.36, 0, g);
    const bread = cyl(0.09, 0.09, 0.7, M(0xd9a050), 0.12, 0.1, 0, g); bread.rotation.z = 0.35;
    const o1 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), M(0xff8c1a)); o1.position.set(-0.14, 0.04, 0.05); g.add(o1);
    const l = box(0.2, 0.35, 0.2, M(0xffffff), -0.05, 0.1, -0.08, g); box(0.2, 0.08, 0.2, M(0x1e88e5), -0.05, 0.3, -0.08, g);
    return g;
  };
  const bL = bag(), bR = bag(); bL.position.set(0, -1.15, 0.05); bR.position.set(0, -1.15, 0.05); p.armL.add(bL); p.armR.add(bR); p.bags = [bL, bR];
  return p;
}

// olho do Porão: esclera amarela com pupila de fenda, pálpebra = escala vertical
function makeEye(r) {
  const g = new THREE.Group();
  const tex = canvasTex(256, 256, (c) => {
    const gr = c.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, '#fff9a8'); gr.addColorStop(0.55, '#ffd21a'); gr.addColorStop(0.9, '#e88a00'); gr.addColorStop(1, '#7a2a00');
    c.fillStyle = gr; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill();
    c.strokeStyle = 'rgba(200,40,0,0.7)'; c.lineWidth = 3; for (let i = 0; i < 10; i++) { const a = i * 0.63; c.beginPath(); c.moveTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124); c.lineTo(128 + Math.cos(a + 0.2) * 80, 128 + Math.sin(a + 0.2) * 80); c.stroke(); }
    c.fillStyle = '#000'; c.beginPath(); c.ellipse(128, 128, 16, 92, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(150, 92, 12, 0, 7); c.fill();
  });
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ map: tex }));
  g.add(m); g.ball = m; return g;
}

function buildEscada() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000);
  const hemi = new THREE.HemisphereLight(0xffe6c8, 0x3a2a20, 1.1); scene.add(hemi);
  const wallT = canvasTex(256, 256, (g) => { g.fillStyle = '#d8e2c4'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c3cfa8'; for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { g.beginPath(); g.arc(x + ((y / 64) % 2) * 32 + 16, y + 32, 9, 0, 7); g.fill(); } });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(4, 3);
  const wm = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.95 });
  const wood = new THREE.MeshStandardMaterial({ map: woodTex('#6e4424', '#55331a', [2, 1]), roughness: 0.85 });
  // corredor de cima (z 0 .. 6)
  box(2 * HW, 0.2, 6, new THREE.MeshStandardMaterial({ map: woodTex('#a8763f', '#86592b', [1, 6]), roughness: 0.8 }), 0, -0.1, 3, scene);
  box(0.2, 3.6, 6, wm, -HW - 0.1, 1.8, 3, scene); box(0.2, 3.6, 6, wm, HW + 0.1, 1.8, 3, scene);
  box(2 * HW + 0.4, 3.6, 0.2, wm, 0, 1.8, 6.0, scene);
  { const c = box(2 * HW + 0.4, 0.2, 6, M(0xf2efe6), 0, 3.6, 3, scene); }
  // quadro de família na parede e tapetinho
  const quadro = textPlane('', 0.9, 0.7, { bg: '#ffffff' }); quadro.material.map = canvasTex(128, 100, (g) => { g.fillStyle = '#8fc6ff'; g.fillRect(0, 0, 128, 100); g.fillStyle = '#6dbb4f'; g.fillRect(0, 70, 128, 30); for (const [x, c, h] of [[30, '#b57edc', 46], [62, '#1565c0', 56], [92, '#2e7dd7', 36]]) { g.fillStyle = c; g.fillRect(x - 9, 70 - h, 18, h); g.fillStyle = '#f5c518'; g.fillRect(x - 8, 70 - h - 16, 16, 16); } });
  quadro.position.set(-HW + 0.01, 1.9, 2.4); quadro.rotation.y = Math.PI / 2; scene.add(quadro);
  box(0.06, 0.82, 1.02, M(0x5a3a1a), -HW + 0.0, 1.9, 2.4, scene);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), M(0xb03a3a)); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.01, 2.6); scene.add(rug);
  // ESCADA
  const steps = [], treads = [];
  const treadM = () => new THREE.MeshStandardMaterial({ map: woodTex('#a8763f', '#86592b', [1, 1]), roughness: 0.75, color: 0xffffff });
  for (let i = 1; i <= NSTEP; i++) {
    const y = stepY(i), z = stepZ(i);
    const h = y + 5.0;
    const blk = box(2 * HW, h, RUN, wood, 0, y - 0.08 - h / 2, z, scene);
    // pisada: grupo com pivô na borda de trás (pra poder levantar a frente)
    const piv = new THREE.Group(); piv.position.set(0, y - 0.08, z - RUN / 2); scene.add(piv);
    const tm = treadM();
    const tr = box(2 * HW - 0.04, 0.12, RUN + 0.06, tm, 0, 0.06, RUN / 2 + 0.03, piv);
    piv.userData = { tr, tm, i };
    steps.push(blk); treads.push(piv);
  }
  // porão: chão escuro e paredes que somem no preto
  box(10, 0.2, 10, M(0x1a1612), 0, stepY(NSTEP) - 0.1, -12, scene);
  // paredes do vão da escada
  const L = Math.hypot(RUN * NSTEP, RISE * NSTEP);
  box(0.2, 9, RUN * NSTEP + 0.4, wm, -HW - 0.1, -0.8, -RUN * NSTEP / 2, scene);
  box(0.2, 9, RUN * NSTEP + 0.4, wm, HW + 0.1, -0.8, -RUN * NSTEP / 2, scene);
  // teto inclinado (paralelo à escada, 3.4 acima)
  const ang = Math.atan2(RISE, RUN);
  const ceil = box(2 * HW + 0.4, 0.2, L + 1.0, M(0xe8e4da), 0, -RISE * NSTEP / 2 + 3.5, -RUN * NSTEP / 2, scene); ceil.rotation.x = -ang;
  // corrimão
  const rail = cyl(0.06, 0.06, L + 0.6, M(0x5a3a1a), HW - 0.18, -RISE * NSTEP / 2 + 1.1, -RUN * NSTEP / 2, scene); rail.rotation.x = Math.PI / 2 - ang;
  for (let i = 1; i <= NSTEP; i += 2) cyl(0.04, 0.04, 1.1, M(0x5a3a1a), HW - 0.18, stepY(i) + 0.55, stepZ(i), scene);
  // lâmpada do corredor e lâmpada da escada
  const lampA = new THREE.PointLight(0xffd8a0, 9, 10, 1.5); lampA.position.set(0, 3.1, 1.8); scene.add(lampA);
  const bulbA = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffe0a0, emissiveIntensity: 1.5 })); bulbA.position.set(0, 3.35, 1.8); scene.add(bulbA);
  const lampB = new THREE.PointLight(0xffd8a0, 6, 7, 1.5); lampB.position.set(0, 0.3, -3.6); scene.add(lampB);
  const bulbB = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), bulbA.material.clone()); bulbB.position.set(0, 1.25, -3.4); scene.add(bulbB);
  // DENTES: nas paredes e no teto (crescem com k)
  const toothM = M(0xf4efdc, { roughness: 0.4 });
  const teeth = [];
  for (let i = 1; i <= NSTEP; i++) {
    for (const s of [-1, 1]) {
      const t = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 6), toothM); t.castShadow = true;
      t.position.set(s * (HW - 0.02), stepY(i) + 1.4 + (i % 2) * 0.5, stepZ(i)); t.rotation.z = s * Math.PI / 2; scene.add(t); teeth.push(t);
    }
    const tc = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.1, 6), toothM); tc.rotation.x = Math.PI;
    tc.position.set(((i % 3) - 1) * 0.7, stepY(i) + 3.35, stepZ(i)); scene.add(tc); teeth.push(tc);
  }
  // mandíbula de cima na boca da escada (fecha a saída)
  const jaw = new THREE.Group(); scene.add(jaw);
  for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.6, 6), toothM); t.rotation.x = Math.PI; t.position.set(-1.0 + k * 0.5, -0.8, 0); t.castShadow = true; jaw.add(t); }
  box(2 * HW, 0.3, 0.4, M(0x7a1f3a), 0, 0.0, 0, jaw);
  jaw.position.set(0, 3.6, -0.3);
  // gengiva (aparece com os dentes)
  const gumM = new THREE.MeshStandardMaterial({ color: 0x9a2a4a, roughness: 0.5, transparent: true, opacity: 0 });
  for (const s of [-1, 1]) { const gm = box(0.05, 9, RUN * NSTEP + 0.4, gumM, s * (HW - 0.0), -0.8, -RUN * NSTEP / 2, scene); gm.castShadow = false; }
  // PORÃO: os olhos
  const eyes = new THREE.Group(); eyes.position.set(0, stepY(NSTEP) + 2.2, -10.0); scene.add(eyes);
  const head = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 18), M(0x3a1440, { roughness: 0.6 })); head.scale.set(1.3, 0.8, 0.5); head.position.set(0, 0.2, -1.2); eyes.add(head);
  const eyeL = makeEye(0.6), eyeR = makeEye(0.6); eyeL.position.set(-0.85, 0, 0.05); eyeR.position.set(0.85, 0, 0.05); eyeL.rotation.z = -0.15; eyeR.rotation.z = 0.15; eyes.add(eyeL, eyeR);
  // sobrancelhas grossas
  for (const s of [-1, 1]) { const b = box(1.2, 0.22, 0.3, M(0x14060f), s * 0.85, 0.7, 0.15, eyes); b.rotation.z = s * -0.3; }
  const eyeGlow = new THREE.PointLight(0xffc020, 0, 9, 1.4); eyeGlow.position.set(0, 0.2, 1.6); eyes.add(eyeGlow);
  // gota de baba
  const drool = new THREE.Group(); scene.add(drool);
  const dm = new THREE.MeshStandardMaterial({ color: 0xd8f0ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85 });
  const strand = cyl(0.025, 0.025, 1, dm, 0, 0, 0, drool); const drop = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), dm); drool.add(drop);
  drool.visible = false;
  // vapor (quentinho)
  const steam = new THREE.Group(); scene.add(steam);
  const stm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 1 });
  for (let i = 0; i < 16; i++) steam.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), stm));
  steam.visible = false;
  steam.tick = (t, k) => { steam.visible = k > 0; steam.children.forEach((m, i) => { const p = (t * 0.5 + i / 16) % 1; m.position.set(-1.0 + (i * 0.37) % 2.0, stepY(7) + 0.05 + p * 0.5, stepZ(7) - 0.2 - ((i * 0.53) % 0.3)); m.scale.setScalar(0.3 + p * 0.8); }); stm.opacity = 0.28 * k * 1; };
  // elenco
  const narrator = CAST.narrator(); const vo = makeVo(); const pai = makePai();
  scene.add(narrator.root, vo.root, pai.root);
  const S = { steam, scene, hemi, lampA, lampB, bulbA, bulbB, steps, treads, teeth, jaw, gumM, eyes, eyeL, eyeR, eyeGlow, drool, strand, drop, narrator, vo, pai, stepY, stepZ };
  S.hidePeople = () => { for (const c of [narrator, vo, pai]) c.root.visible = false; };
  S.dark = (k) => {
    hemi.intensity = 1.1 - 0.95 * k; hemi.color.set(k > 0.5 ? 0x6a5a9a : 0xffe6c8);
    lampA.intensity = 9 * (1 - k); lampB.intensity = 6 * (1 - k);
    bulbA.material.emissiveIntensity = 1.5 * (1 - k); bulbB.material.emissiveIntensity = 1.5 * (1 - k);
  };
  const wood7 = new THREE.Color(0xffffff), pink = new THREE.Color(0xff7aa0), ivory = new THREE.Color(0xfff8e8);
  // sétimo degrau: breath = inchaço 0..1, pinkK = quanto virou língua, lift = levanta a ponta (rad)
  S.seventh = ({ breath = 0, pinkK = 0, lift = 0, squash = 0, wet = 0 } = {}) => {
    const p = treads[6], { tr, tm } = p.userData;
    tr.scale.set(1 + 0.03 * breath + 0.06 * squash, 1 + 1.6 * breath - 0.5 * squash, 1 + 0.04 * breath);
    tr.position.y = 0.06 * tr.scale.y;
    tm.color.copy(wood7).lerp(pink, pinkK); tm.roughness = 0.75 - 0.6 * Math.max(wet, pinkK);
    if (pinkK > 0.5) { tm.map = null; } else if (!tm.map) tm.map = p.userData.map;
    tm.needsUpdate = true;
    p.rotation.x = -lift;
  };
  treads[6].userData.map = treads[6].userData.tm.map;
  // fecha: degraus de cima (1..4) levantam e viram dente, dentes crescem, mandíbula desce
  S.close = (k, t = 0) => {
    for (let i = 0; i < NSTEP; i++) {
      const p = treads[i]; if (i === 6) continue;
      const { tm } = p.userData;
      if (i < 4) { const kk = Math.max(0, Math.min(1, k * 1.6 - i * 0.15)); p.rotation.x = -1.25 * kk; tm.color.copy(wood7).lerp(ivory, kk); if (kk > 0.3) { tm.map = null; } else if (!tm.map) tm.map = p.userData.map0; tm.needsUpdate = true; }
      else { p.rotation.x = 0; tm.color.copy(wood7); if (!tm.map) { tm.map = p.userData.map0; tm.needsUpdate = true; } }
    }
    teeth.forEach((tt, j) => { const s = Math.max(0.001, Math.min(1, k * 1.3 - (j % 5) * 0.05)); tt.scale.setScalar(s); tt.visible = k > 0.01; });
    jaw.position.y = 3.6 - 2.2 * k; jaw.visible = k > 0.01;
    gumM.opacity = 0.55 * k;
  };
  treads.forEach((p) => p.userData.map0 = p.userData.tm.map);
  S.openEyes = (k, t = 0) => {
    eyes.visible = k > 0.001;
    const b = Math.max(0.02, k); eyeL.ball.scale.y = b; eyeR.ball.scale.y = b;
    eyeGlow.intensity = 6 * k;
    eyeL.ball.position.x = eyeR.ball.position.x = Math.sin(t * 0.8) * 0.05 * k;
  };
  S.reset = (t) => {
    S.hidePeople(); S.dark(0); S.seventh({}); S.close(0, t); S.openEyes(0, t); drool.visible = false; steam.visible = false;
  };
  return S;
}

export const BUILDERS = { escada: buildEscada };
