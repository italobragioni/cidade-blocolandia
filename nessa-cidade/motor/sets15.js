import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar } from './world.js';
import { buildBedroom } from './sets.js';

// "Nessa cidade" — Dona Unha conta os pés. Cama de casal-solteiro com pés pra fora, Dona Unha debaixo da cama,
// e o Outro (cópia cinzenta do narrador) escondido debaixo da coberta.
const SKIN = 0xf5c518;

// pé descalço com dedinhos (substitui o sapato)
function bareFeet(ch, skin, nail = null) {
  const sm = M(skin);
  for (const leg of [ch.legL, ch.legR]) {
    leg.children[1].visible = false; // sapato
    const f = new THREE.Group(); f.position.set(0, -0.92, 0.05); leg.add(f);
    box(0.5, 0.22, 0.62, sm, 0, 0, 0.06, f);
    const sole = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.56), M(nail ? 0x6d7884 : 0xffdc8a)); sole.rotation.x = Math.PI / 2; sole.position.set(0, -0.115, 0.06); f.add(sole);
    const toes = [];
    for (let i = 0; i < 5; i++) {
      const s = i === 0 ? 0.085 : 0.06;
      const tx = (leg === ch.legL ? 1 : -1) * (0.17 - i * 0.085);
      const tb = new THREE.Mesh(new THREE.SphereGeometry(s, 10, 8), sm); tb.position.set(tx, 0.02, 0.4); f.add(tb); toes.push(tb);
      if (nail) { const n = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.16, 5), M(nail, { roughness: 0.3 })); n.rotation.x = Math.PI / 2; n.position.set(0, 0.02, 0.1); tb.add(n); }
    }
    leg.userData.toes = toes; leg.userData.foot = f;
  }
}

function outroFace(kind) {
  return canvasTex(256, 256, (g) => {
    g.lineCap = 'round';
    if (kind === 'olhos') { // só olhos brilhando no escuro
      for (const x of [88, 168]) { g.fillStyle = '#fff6d0'; g.beginPath(); g.ellipse(x, 108, 26, 30, 0, 0, 7); g.fill(); g.fillStyle = '#d00'; g.beginPath(); g.arc(x, 110, 7, 0, 7); g.fill(); }
      return;
    }
    // monstro: olhos brancos enormes com pupila vermelha + sorriso de dentes finos
    for (const x of [84, 172]) { g.fillStyle = '#fff6d0'; g.beginPath(); g.ellipse(x, 98, 34, 40, 0, 0, 7); g.fill(); g.fillStyle = '#c00'; g.beginPath(); g.arc(x, 102, 9, 0, 7); g.fill(); }
    g.strokeStyle = '#111'; g.lineWidth = 8; g.beginPath(); g.moveTo(48, 52); g.lineTo(112, 72); g.moveTo(208, 52); g.lineTo(144, 72); g.stroke();
    g.fillStyle = '#1a0003'; g.beginPath(); g.moveTo(22, 160); g.quadraticCurveTo(128, 262, 234, 160); g.quadraticCurveTo(128, 186, 22, 160); g.fill();
    g.fillStyle = '#f6f1dc';
    for (let i = 0; i < 14; i++) { const x = 30 + i * 14.5, y0 = 163 + Math.sin(i / 13 * Math.PI) * 18; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 7, y0 + 24); g.lineTo(x + 14.5, y0); g.fill(); }
    for (let i = 0; i < 11; i++) { const x = 46 + i * 15, y0 = 182 + Math.sin(i / 10 * Math.PI) * 52; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 7.5, y0 - 22); g.lineTo(x + 15, y0); g.fill(); }
  });
}
function makeOutro() {
  const c = makeChar({ shirt: 0x1f3c66, pants: 0x1d1d26, skin: 0x8e9ba8, hair: 0x0c0c0c, hairStyle: 'spiky', face: 'neutral', scale: 0.78 });
  bareFeet(c, 0x8e9ba8, 0x151515);
  const faces = { olhos: outroFace('olhos'), monstro: outroFace('monstro') };
  for (const f of Object.values(faces)) f.needsUpdate = true;
  c.facePlane.material.emissive = new THREE.Color(0xffffff); c.facePlane.material.emissiveIntensity = 0.45;
  c.setFace = (k) => { c.facePlane.material.map = faces[k] || faces.monstro; c.facePlane.material.emissiveMap = c.facePlane.material.map; c.facePlane.material.needsUpdate = true; };
  c.setFace('monstro');
  // dedos compridos com unha
  for (const a of [c.armL, c.armR]) for (let i = 0; i < 3; i++) { const d = box(0.09, 0.5, 0.09, 0x8e9ba8, -0.15 + i * 0.15, -1.3, 0.12, a); const n = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 5), M(0x151515)); n.position.y = -0.33; n.rotation.x = Math.PI; d.add(n); }
  const glow = new THREE.PointLight(0xff2a20, 0, 3.2, 1.5); glow.position.set(0, 0.45, 1.0); c.head.add(glow); c.glow = glow;
  return c;
}

// braço da Dona Unha: sai de debaixo da cama e vai até um alvo
function makeUnha(scene) {
  const g = new THREE.Group(); scene.add(g);
  const arm = new THREE.Group(); g.add(arm);
  const skinM = M(0x6f7f5a, { roughness: 0.9 });
  const bone = box(0.2, 0.2, 1, skinM, 0, 0, 0.5, arm);
  const hand = new THREE.Group(); arm.add(hand);
  box(0.34, 0.14, 0.34, skinM, 0, 0, 0.12, hand);
  const fingers = [];
  for (let i = 0; i < 3; i++) { const f = box(0.07, 0.07, 0.3, skinM, -0.1 + i * 0.1, 0, 0.42, hand); fingers.push(f); }
  // a UNHA: comprida, preta, curva (indicador)
  const nailG = new THREE.Group(); nailG.position.set(0, 0.02, 0.56); hand.add(nailG);
  const nm = M(0x1a1a1a, { roughness: 0.25, metalness: 0.3 });
  const n1 = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.7, 6), nm); n1.rotation.x = Math.PI / 2; n1.position.z = 0.33; nailG.add(n1);
  g.visible = false;
  const _a = new THREE.Vector3(), _b = new THREE.Vector3();
  // base e alvo em coordenadas do mundo; k=0..1 = quanto chegou
  g.reach = (base, target, k, wiggle = 0, t = 0) => {
    g.visible = k > 0.01;
    _a.set(...base); _b.set(...target);
    const L = _a.distanceTo(_b) - 0.9; const len = Math.max(0.05, L * k);
    g.position.copy(_a); g.updateMatrixWorld(true); arm.lookAt(_b);
    bone.scale.z = len; bone.position.z = len / 2; hand.position.z = len;
    nailG.rotation.x = -0.35 + Math.sin(t * 9) * 0.25 * wiggle;
    fingers.forEach((f, i) => f.rotation.x = 0.4 + Math.sin(t * 6 + i) * 0.2 * wiggle);
  };
  return g;
}

function buildQuartoPes() {
  const S = buildBedroom(false);
  const scene = S.scene;
  S.bed.visible = false; S.broom.visible = false; S.creature.root.visible = false; S.chair.visible = false;
  // cama larga, alta, com vão escuro embaixo. Cabeceira em z=-1.9, pé em z=0.8. x de -3.6 a 0.
  const bed = new THREE.Group(); scene.add(bed);
  const wood = M(0x7a4a24);
  for (const [x, z] of [[-3.5, -1.8], [-0.1, -1.8], [-3.5, 0.7], [-0.1, 0.7]]) box(0.16, 0.6, 0.16, wood, x, 0.3, z, bed);
  box(3.6, 0.2, 2.7, wood, -1.8, 0.65, -0.55, bed);
  box(3.5, 0.3, 2.6, 0xf2efe4, -1.8, 0.9, -0.55, bed);
  box(3.6, 1.8, 0.2, wood, -1.8, 1.0, -1.95, bed);
  // vão escuro embaixo
  const dark = box(3.3, 0.52, 2.5, new THREE.MeshBasicMaterial({ color: 0x020203 }), -1.8, 0.27, -0.6, bed); dark.castShadow = false;
  // travesseiros
  box(1.3, 0.28, 0.6, 0xffffff, -2.6, 1.18, -1.5, bed); box(1.3, 0.28, 0.6, 0xffffff, -0.95, 1.18, -1.5, bed);
  // coberta: metade do narrador (até o peito) e metade do Outro (cobre a cabeça)
  const blanketM = M(0x3b6fd1, { roughness: 0.95 });
  const bl = box(1.85, 0.5, 1.15, blanketM, -2.65, 1.3, -0.08, bed);
  const blR = new THREE.Group(); blR.position.set(-0.95, 1.05, 0.5); scene.add(blR); // pivô no pé (z=0.5)
  const blRm = box(1.75, 0.62, 2.35, blanketM, 0, 0.31, -1.175, blR);
  // estrelinhas na coberta
  const starT = canvasTex(256, 256, (g) => { g.fillStyle = '#3b6fd1'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffe28a'; for (let i = 0; i < 14; i++) { const x = (i * 73) % 256, y = (i * 131) % 256; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 14, a = k * Math.PI / 5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } });
  bl.material = new THREE.MeshStandardMaterial({ map: starT, roughness: 0.95 }); blRm.material = bl.material;
  // narrador deitado, pés pra fora
  const n = S.narrator; bareFeet(n, SKIN);
  // talco nos pés (aparece quando a mãe passa)
  const talcoPe = new THREE.Group(); scene.add(talcoPe);
  for (let i = 0; i < 18; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.02, 6, 5), M(0xffffff)); p.position.set(-2.95 + (i % 6) * 0.13, 1.1 + ((i * 7) % 5) * 0.1, 0.95 + ((i * 3) % 4) * 0.05); talcoPe.add(p); }
  talcoPe.visible = false;
  // nuvem de talco (puff)
  const puff = new THREE.Group(); scene.add(puff);
  const pm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, roughness: 1 });
  for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), pm); s.userData.seed = i; puff.add(s); }
  puff.tick = (t, k) => { puff.visible = k > 0; puff.children.forEach((s, i) => { const p = ((t * 0.9 + i / 26) % 1); const a = i * 2.4; s.position.set(Math.cos(a) * p * 0.7, p * 0.9 + Math.sin(i) * 0.1, Math.sin(a) * p * 0.5); s.scale.setScalar(0.3 + p * 1.0); }); pm.opacity = 0.75 * k; };
  // frasco de talco na mão da mãe
  const talco = new THREE.Group();
  cyl(0.17, 0.17, 0.55, M(0xf4f4f4), 0, 0, 0, talco); cyl(0.12, 0.17, 0.15, M(0x9fd3ff), 0, 0.35, 0, talco);
  const lab = textPlane('TALCO', 0.34, 0.22, { bg: '#ff8fb8', fg: '#fff', size: 0.75 }); lab.position.set(0, 0, 0.175); talco.add(lab);
  talco.position.set(0, -1.25, 0.3); talco.rotation.x = -1.1; S.mom.armR.add(talco); talco.visible = false;
  // Dona Unha: olhos amarelos no vão debaixo da cama + braço
  const eyesU = new THREE.Group(); eyesU.position.set(-1.8, 0.3, 0.72); scene.add(eyesU);
  const em = new THREE.MeshBasicMaterial({ color: 0xffd21a });
  for (const x of [-0.28, 0.28]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), em); e.scale.y = 0.6; e.position.x = x; eyesU.add(e); const pu = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.11), new THREE.MeshBasicMaterial({ color: 0x000000 })); pu.position.set(x, 0, 0.003); eyesU.add(pu); }
  eyesU.blink = (t) => { const b = (t % 2.6) < 0.12 ? 0.08 : 1; eyesU.children.forEach((c) => c.scale.y = (c.geometry.type === 'CircleGeometry' ? 0.6 : 1) * b); };
  const eyeLight = new THREE.PointLight(0xffc020, 0, 1.6, 1.5); eyeLight.position.set(-1.8, 0.3, 1.1); scene.add(eyeLight);
  const unha = makeUnha(scene);
  // o Outro
  const outro = makeOutro(); scene.add(outro.root); outro.root.visible = false;
  // relógio 3:00
  const clk = box(0.62, 0.36, 0.26, M(0x151515), -4.0, 1.18, -3.45, scene); clk.rotation.y = 0.35;
  const digits = textPlane('3:00', 0.54, 0.28, { bg: '#100000', fg: '#ff2a1a', size: 0.95, emissive: true }); digits.material.emissiveIntensity = 1.4; digits.position.set(0, 0, 0.135); clk.add(digits);
  return { ...S, bedP: bed, blanketL: bl, blanketR: blR, talcoPe, puff, talco, eyesU, eyeLight, unha, outro, clk };
}

export const BUILDERS = { quartoPes: buildQuartoPes };
