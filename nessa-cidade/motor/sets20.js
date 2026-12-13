import * as THREE from 'three';
import { M, box, cyl, canvasTex, makeChar } from './world.js';
import { CAST } from './sets.js';
import { CAST2 } from './sets2.js';

// ---------- rostos extras ----------
export const shhhTex = canvasTex(256, 256, (g) => { // vó de óculos fazendo "shhh"
  g.strokeStyle = '#555'; g.lineWidth = 6; for (const x of [88, 168]) { g.beginPath(); g.arc(x, 108, 26, 0, 7); g.stroke(); }
  g.fillStyle = '#111'; for (const x of [88, 168]) { g.beginPath(); g.ellipse(x, 108, 8, 10, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#ddd'; g.lineWidth = 9; g.beginPath(); g.moveTo(58, 72); g.lineTo(110, 80); g.moveTo(198, 72); g.lineTo(146, 80); g.stroke();
  g.fillStyle = '#3a0508'; g.beginPath(); g.ellipse(128, 188, 12, 14, 0, 0, 7); g.fill();
});
export const photoSmileTex = canvasTex(256, 256, (g) => { // sorriso de foto, olhos fechadinhos
  g.lineCap = 'round'; g.strokeStyle = '#111'; g.lineWidth = 9;
  g.beginPath(); g.moveTo(66, 112); g.quadraticCurveTo(88, 92, 110, 112); g.stroke();
  g.beginPath(); g.moveTo(146, 112); g.quadraticCurveTo(168, 92, 190, 112); g.stroke();
  g.fillStyle = '#5a0f12'; g.beginPath(); g.moveTo(76, 158); g.quadraticCurveTo(128, 236, 180, 158); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.fillRect(88, 158, 80, 14);
  g.fillStyle = 'rgba(255,90,90,0.35)'; for (const x of [60, 196]) { g.beginPath(); g.ellipse(x, 150, 18, 11, 0, 0, 7); g.fill(); }
});
const altoTex = canvasTex(256, 320, (g) => { // olhos brancos sem pupila + boca fina comprida
  g.fillStyle = '#fbfbff'; g.shadowColor = '#ffffff'; g.shadowBlur = 18;
  for (const x of [78, 178]) { g.beginPath(); g.ellipse(x, 120, 36, 46, 0, 0, 7); g.fill(); }
  g.shadowBlur = 0; g.strokeStyle = '#141018'; g.lineWidth = 7;
  for (const x of [78, 178]) { g.beginPath(); g.ellipse(x, 120, 36, 46, 0, 0, 7); g.stroke(); }
  g.fillStyle = '#141018'; g.beginPath(); g.moveTo(40, 230); g.quadraticCurveTo(128, 290, 216, 230); g.quadraticCurveTo(128, 262, 40, 230); g.fill();
  g.fillStyle = '#efe9d6'; for (let i = 0; i < 11; i++) { const x = 58 + i * 14; const y = 238 + Math.sin((i / 10) * Math.PI) * 18; g.fillRect(x, y, 7, 9); }
});

// ---------- o Alto: coisa alta e cinza, braços compridos ----------
function makeAlto() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const skin = M(0x6e717d, { roughness: 0.75 }), dark = M(0x4d4f5a, { roughness: 0.8 });
  const legs = [];
  for (const sx of [-0.28, 0.28]) { const l = new THREE.Group(); l.position.set(sx, 2.5, 0); cyl(0.15, 0.11, 2.5, dark, 0, -1.25, 0, l, 10); body.add(l); legs.push(l); }
  const torso = box(0.95, 1.7, 0.45, skin, 0, 3.3, 0, body);
  for (let i = 0; i < 4; i++) box(0.7, 0.05, 0.04, dark, 0, 3.1 + i * 0.28, 0.24, body);
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sx * 0.6, 4.05, 0);
    cyl(0.1, 0.08, 2.5, skin, 0, -1.25, 0, a, 10);
    const hand = new THREE.Group(); hand.position.set(0, -2.55, 0); a.add(hand);
    box(0.24, 0.26, 0.14, skin, 0, 0, 0, hand);
    for (let f = 0; f < 4; f++) { const fi = cyl(0.03, 0.018, 0.55, skin, (f - 1.5) * 0.065, -0.38, 0.02, hand, 6); fi.rotation.z = (f - 1.5) * 0.08; }
    body.add(a); arms.push(a);
  }
  cyl(0.13, 0.15, 0.5, skin, 0, 4.35, 0, body, 10);
  const head = new THREE.Group(); head.position.set(0, 4.55, 0); body.add(head);
  const skull = box(0.82, 1.05, 0.72, skin, 0, 0.5, 0, head);
  const fm = new THREE.MeshStandardMaterial({ map: altoTex, transparent: true, emissive: 0xffffff, emissiveMap: altoTex, emissiveIntensity: 0.7, roughness: 0.9 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), fm); face.position.set(0, 0.5, 0.365); head.add(face);
  const a = { root, body, head, arms, legs, face, skull };
  a.pose = (t = 0) => {
    body.rotation.set(0, 0, Math.sin(t * 0.8) * 0.02); head.rotation.set(0.12, 0, Math.sin(t * 0.6 + 1) * 0.15);
    arms[0].rotation.set(0, 0, -0.08); arms[1].rotation.set(0, 0, 0.08);
  };
  a.pose(0);
  return a;
}

// ---------- celular com esparadrapo no flash ----------
// tela no +z (pra quem segura), costas no -z (lente, flash e esparadrapo)
function makePhone() {
  const g = new THREE.Group();
  box(0.36, 0.68, 0.05, M(0x1d1f2a, { roughness: 0.4 }), 0, 0, 0, g);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.6), new THREE.MeshStandardMaterial({ color: 0x223355, emissive: 0x6a8cff, emissiveIntensity: 0.6 }));
  screen.position.set(0, 0, 0.027); g.add(screen);
  const lens = cyl(0.045, 0.045, 0.02, M(0x050505, { roughness: 0.1 }), -0.09, 0.24, -0.03, g, 16); lens.rotation.x = Math.PI / 2;
  const flashM = new THREE.MeshStandardMaterial({ color: 0xfff6d0, emissive: 0xfff2b0, emissiveIntensity: 0.2 });
  const flash = box(0.07, 0.05, 0.02, flashM, 0.02, 0.24, -0.03, g);
  const tape = new THREE.Group(); tape.position.set(-0.04, 0.24, -0.045); g.add(tape);
  const tm = M(0xf1e6cc, { roughness: 1 });
  const t1 = box(0.26, 0.085, 0.012, tm, 0.06, 0, 0, tape); t1.rotation.z = 0.5;
  const t2 = box(0.26, 0.085, 0.012, tm, 0.06, 0, -0.004, tape); t2.rotation.z = -0.5;
  return { g, tape, flash, flashM, screen };
}

// ---------- sala ----------
// Sofá encostado na parede do fundo (z=-4.5), de frente pra +z. Família sentada em x = -1.45 (mãe), 0 (vó), 1.45 (pai).
// Os Altos ficam em pé atrás de cada um (z=-3.75), invisíveis sem flash.
function buildSalaFlash() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x10121c);
  const hemi = new THREE.HemisphereLight(0xfff0dd, 0x3a2e2a, 1.6); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe6c0, 1.2); key.position.set(3, 7, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera; sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -9; scene.add(key);
  box(14, 0.2, 14, M(0x9a6a44), 0, -0.1, 0, scene);
  for (let x = -6.5; x < 7; x += 0.9) box(0.03, 0.01, 14, M(0x7a4e30), x, 0.005, 0, scene);
  const wallT = canvasTex(256, 256, (g) => { g.fillStyle = '#e9c98f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ddb877'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 256); });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(4, 2);
  const wm = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.95 });
  box(14, 6.2, 0.2, wm, 0, 3.1, -4.6, scene); box(0.2, 6.2, 14, wm, -5.6, 3.1, 0, scene); box(0.2, 6.2, 14, wm, 5.6, 3.1, 0, scene);
  { const c = box(14, 0.2, 14, new THREE.MeshBasicMaterial({ color: 0x1a1a22 }), 0, 6.25, 0, scene); c.castShadow = false; }
  box(14, 0.3, 0.1, M(0xffffff), 0, 0.15, -4.48, scene);
  // placa PROIBIDO FLASH
  const signT = canvasTex(400, 520, (g) => {
    g.fillStyle = '#fffdf3'; g.fillRect(0, 0, 400, 520); g.strokeStyle = '#c40000'; g.lineWidth = 16; g.strokeRect(8, 8, 384, 504);
    g.fillStyle = '#222'; g.fillRect(120, 130, 160, 110); g.fillRect(150, 110, 50, 30); g.fillStyle = '#fff'; g.beginPath(); g.arc(200, 185, 36, 0, 7); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(200, 185, 22, 0, 7); g.fill();
    g.fillStyle = '#ffe14a'; g.beginPath(); g.moveTo(262, 92); g.lineTo(240, 128); g.lineTo(256, 128); g.lineTo(238, 160); g.lineTo(280, 116); g.lineTo(262, 116); g.lineTo(278, 92); g.fill();
    g.strokeStyle = '#d00000'; g.lineWidth = 22; g.beginPath(); g.arc(200, 180, 110, 0, 7); g.stroke(); g.beginPath(); g.moveTo(122, 102); g.lineTo(278, 258); g.stroke();
    g.fillStyle = '#d00000'; g.font = '64px "Lilita One"'; g.textAlign = 'center'; g.fillText('PROIBIDO', 200, 380); g.fillText('FLASH', 200, 455);
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.56), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.8, emissive: 0xffffff, emissiveMap: signT, emissiveIntensity: 0.15 }));
  sign.position.set(3.7, 3.4, -4.48); scene.add(sign);
  // quadros na parede
  [[-2.9, 4.2, 0x5c8fd6], [-4.6, 4.4, 0xd67b5c]].forEach(([x, y, c]) => { box(0.9, 0.7, 0.06, M(0x6b4423), x, y, -4.47, scene); box(0.74, 0.54, 0.02, M(c), x, y, -4.43, scene); });
  // sofá
  const sofa = new THREE.Group(); sofa.position.set(0, 0, -2.5); scene.add(sofa);
  const sm = M(0x2f7d6b); box(4.9, 0.7, 1.35, sm, 0, 0.55, 0, sofa); box(4.9, 1.5, 0.38, sm, 0, 1.25, -0.6, sofa);
  box(0.4, 1.05, 1.35, sm, -2.55, 0.85, 0, sofa); box(0.4, 1.05, 1.35, sm, 2.55, 0.85, 0, sofa);
  box(0.9, 0.55, 0.22, M(0xf2c94c), -2.0, 1.2, -0.3, sofa); box(0.9, 0.55, 0.22, M(0xe06a8a), 2.0, 1.2, -0.3, sofa);
  // abajur
  cyl(0.05, 0.05, 3.0, M(0x333333), -3.6, 1.5, -3.3, scene, 8); cyl(0.4, 0.4, 0.06, M(0x333333), -3.6, 0.03, -3.3, scene, 16);
  const shadeM = new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd27a, emissiveIntensity: 0.9 });
  cyl(0.35, 0.6, 0.7, shadeM, -3.6, 3.1, -3.3, scene, 16);
  const lamp = new THREE.PointLight(0xffc87a, 14, 10, 1.3); lamp.position.set(-3.6, 3.0, -2.9); scene.add(lamp);
  // mesinha e bolo
  box(2.2, 0.12, 1.0, M(0x6b4423), 0, 0.9, -0.3, scene); for (const [x, z] of [[-1, -0.7], [1, -0.7], [-1, 0.1], [1, 0.1]]) box(0.1, 0.85, 0.1, M(0x6b4423), x, 0.43, z, scene);
  const cake = new THREE.Group(); cake.position.set(0, 0.96, -0.3); scene.add(cake);
  cyl(0.5, 0.5, 0.04, M(0xffffff), 0, 0.02, 0, cake, 24); cyl(0.42, 0.42, 0.42, M(0x7a3f1c), 0, 0.25, 0, cake, 24); cyl(0.43, 0.43, 0.08, M(0xffb6d0), 0, 0.46, 0, cake, 24);
  const flames = [];
  for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; const x = Math.cos(a) * 0.22, z = Math.sin(a) * 0.22; cyl(0.025, 0.025, 0.22, M([0x4fc3f7, 0xffd54f, 0xe57373][k % 3]), x, 0.6, z, cake, 6);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffc040 })); f.scale.y = 1.6; f.position.set(x, 0.75, z); cake.add(f); flames.push(f); }
  const cakeLight = new THREE.PointLight(0xffb050, 0, 4, 1.5); cakeLight.position.set(0, 1.9, -0.3); scene.add(cakeLight);
  // TV (do lado da câmera)
  box(2.6, 0.7, 0.6, M(0x3b2a1e), 0, 0.35, 5.2, scene); box(2.4, 1.4, 0.1, M(0x111111), 0, 1.45, 5.3, scene);
  const tv = new THREE.PointLight(0x7aa0ff, 0, 12, 1.2); tv.position.set(0, 1.6, 4.4); scene.add(tv);
  // flash (segue a câmera)
  const flashL = new THREE.PointLight(0xf4f8ff, 0, 30, 1.0); scene.add(flashL);
  // elenco
  const narrator = CAST.narrator(); const mom = CAST.mom(); const vo = CAST2.vovo();
  const dad = makeChar({ shirt: 0xd35400, pants: 0x2c3e50, hair: 0x2a1a10, hairStyle: 'short', face: 'neutral' });
  scene.add(narrator.root, mom.root, vo.root, dad.root);
  const hat = new THREE.Group(); const hc = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.75, 16), M(0x8e44ad)); hc.position.y = 0.38; hat.add(hc);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), M(0xffd21a)); pom.position.y = 0.78; hat.add(pom); hat.position.set(0, 0.95, 0); narrator.head.add(hat);
  const phone = makePhone(); scene.add(phone.g);
  const family = [mom, vo, dad];
  const FX = [-1.45, 0, 1.45];
  const altos = FX.map((x) => { const a = makeAlto(); a.root.position.set(x, 0, -3.75); scene.add(a.root); return a; });
  const S = { scene, hemi, key, lamp, shadeM, tv, flashL, cake, flames, cakeLight, narrator, mom, vo, dad, family, FX, altos, phone, hat, sign, sofa };
  S.reset = (t) => {
    scene.background.set(0x10121c);
    hemi.intensity = 1.6; hemi.color.set(0xfff0dd); key.intensity = 1.2; lamp.intensity = 14; shadeM.emissiveIntensity = 0.9;
    tv.intensity = 0; flashL.intensity = 0; cakeLight.intensity = 0; cake.visible = false; hat.visible = false;
    phone.flashM.emissiveIntensity = 0.2; phone.tape.visible = true; phone.tape.rotation.set(0, 0, 0); phone.tape.position.set(-0.04, 0.24, -0.045); phone.tape.scale.setScalar(1);
    phone.screen.material.emissiveIntensity = 0.6;
    flames.forEach((f, i) => { f.scale.set(1, 1.6 + Math.sin(t * 17 + i) * 0.3, 1); });
    // família sentada no sofá
    family.forEach((c, i) => { c.root.visible = true; c.root.position.set(FX[i], 0.86, -2.35); c.root.rotation.set(0, 0, 0); c.pose('sit', t + i); });
    mom.setFace('smile'); vo.setFace('grandma'); dad.setFace('neutral');
    narrator.root.visible = false; narrator.root.position.set(0.5, 0, 2.2); narrator.root.rotation.set(0, Math.PI, 0); narrator.pose('idle', t); narrator.setFace('neutral');
    altos.forEach((a, i) => { a.root.visible = false; a.root.position.set(FX[i], 0, -3.75); a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1); a.pose(t + i * 1.7); a.face.material.emissiveIntensity = 0.7; });
    phone.g.visible = false;
  };
  // sala no escuro, só a luz da TV
  S.dark = (t) => {
    scene.background.set(0x05060c);
    hemi.intensity = 0.35; hemi.color.set(0x5a6aaa); key.intensity = 0.15; lamp.intensity = 0; shadeM.emissiveIntensity = 0.05;
    tv.intensity = 9 + Math.sin(t * 7) * 1.5 + Math.sin(t * 23) * 1.0;
  };
  // flash do celular (k 0..1), luz saindo de pos
  S.flash = (k, pos) => {
    flashL.position.copy(pos); flashL.intensity = 40 * k;
    hemi.intensity = Math.max(hemi.intensity, 0.35 + 1.2 * k); hemi.color.lerp(new THREE.Color(0xf0f4ff), k);
    scene.background.lerpColors(new THREE.Color(0x05060c), new THREE.Color(0x2a2c36), k);
    phone.flashM.emissiveIntensity = 0.2 + 3 * k;
  };
  // Alto i com a mão no ombro do familiar i
  S.handOnShoulder = (i, k = 1) => {
    const a = altos[i]; a.arms[1].rotation.set(-0.62 * k, 0, 0.08); a.arms[0].rotation.set(-0.62 * k, 0, -0.08);
  };
  S.showAltos = (v = true) => altos.forEach(a => a.root.visible = v);
  return S;
}

export const BUILDERS = { salaFlash: buildSalaFlash };
