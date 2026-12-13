import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane } from './world.js';
import { buildClassroom } from './sets.js';

// ---------- rostos extras ----------
export const stareTex = canvasTex(256, 256, (g) => {
  // olhos arregalados, sem piscar, pupila pequena
  g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 6;
  for (const x of [88, 168]) { g.beginPath(); g.ellipse(x, 104, 30, 34, 0, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#111'; g.beginPath(); g.arc(88, 106, 8, 0, 7); g.arc(168, 106, 8, 0, 7); g.fill();
  g.strokeStyle = '#111'; g.lineWidth = 7; g.beginPath(); g.moveTo(54, 62); g.lineTo(112, 58); g.moveTo(202, 62); g.lineTo(144, 58); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(104, 186); g.lineTo(152, 186); g.stroke();
});
export const stareEyesTex = canvasTex(256, 256, (g) => { // close extremo dos olhos: veias vermelhas
  g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 6;
  for (const x of [88, 168]) { g.beginPath(); g.ellipse(x, 104, 32, 36, 0, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(200,0,0,0.7)'; g.lineWidth = 2;
  for (const x of [88, 168]) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; g.beginPath(); g.moveTo(x + Math.cos(a) * 30, 104 + Math.sin(a) * 33); g.lineTo(x + Math.cos(a + 0.3) * 16, 104 + Math.sin(a + 0.3) * 18); g.stroke(); }
  g.strokeStyle = '#111'; g.lineWidth = 6; for (const x of [88, 168]) { g.beginPath(); g.ellipse(x, 104, 32, 36, 0, 0, 7); g.stroke(); }
  g.fillStyle = '#111'; g.beginPath(); g.arc(88, 106, 7, 0, 7); g.arc(168, 106, 7, 0, 7); g.fill();
  g.lineWidth = 7; g.beginPath(); g.moveTo(54, 62); g.lineTo(112, 58); g.moveTo(202, 62); g.lineTo(144, 58); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(104, 186); g.lineTo(152, 186); g.stroke();
});
const monsterTex = canvasTex(256, 256, (g) => {
  // olhos pretos enormes com pupila vermelha, sobrancelha de raiva (a boca é 3D)
  g.fillStyle = '#050505'; for (const x of [84, 172]) { g.beginPath(); g.ellipse(x, 92, 38, 42, 0, 0, 7); g.fill(); }
  g.fillStyle = '#ff2020'; for (const x of [84, 172]) { g.beginPath(); g.arc(x, 96, 11, 0, 7); g.fill(); }
  g.fillStyle = '#ffd0d0'; for (const x of [84, 172]) { g.beginPath(); g.arc(x + 3, 92, 4, 0, 7); g.fill(); }
  g.strokeStyle = '#050505'; g.lineWidth = 10; g.beginPath(); g.moveTo(40, 36); g.lineTo(118, 62); g.moveTo(216, 36); g.lineTo(138, 62); g.stroke();
});

// boca 3D de monstro presa na cabeça (open 0..1)
function addMouth(ch) {
  const g = new THREE.Group(); g.position.set(0, 0.2, 0.5); ch.head.add(g); g.visible = false;
  const gum = M(0x7a0d16, { roughness: 0.6 }), dark = new THREE.MeshBasicMaterial({ color: 0x120204 }), tooth = M(0xf6f1dc, { roughness: 0.4 });
  const upper = new THREE.Group(); g.add(upper);
  box(1.02, 0.12, 0.16, gum, 0, 0.02, 0, upper);
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), tooth); c.rotation.x = Math.PI; c.position.set(-0.44 + i * 0.11, -0.11, 0.03); upper.add(c); }
  const inner = box(0.96, 1, 0.08, dark, 0, 0, -0.04, g);
  const jaw = new THREE.Group(); g.add(jaw);
  box(1.02, 0.14, 0.18, gum, 0, -0.02, 0, jaw);
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), tooth); c.position.set(-0.385 + i * 0.11, 0.1, 0.03); jaw.add(c); }
  const tongue = box(0.4, 0.06, 0.3, M(0xc23048), 0, 0.06, -0.08, jaw);
  ch.setMonster = (k, open = 0) => {
    const on = k > 0;
    g.visible = on;
    const fm = ch.facePlane.material;
    if (on) { fm.map = monsterTex; fm.emissive = new THREE.Color(0xff3030); fm.emissiveMap = monsterTex; fm.emissiveIntensity = 0.5 * k; fm.needsUpdate = true; }
    else if (fm.emissiveMap) { fm.emissiveMap = null; fm.emissive = new THREE.Color(0); fm.needsUpdate = true; }
    const o = Math.max(0, Math.min(1, open));
    jaw.position.y = -0.04 - o * 0.55;
    inner.scale.y = 0.05 + o * 0.55; inner.position.y = -0.04 - o * 0.27;
    ch.head.scale.setScalar(1 + 0.3 * k);
  };
}

function buildSalaProf() {
  const S = buildClassroom();
  const { scene, kids, teacher } = S;
  scene.background = new THREE.Color(0x9fc4e0);
  const lights = []; scene.traverse(o => { if (o.isLight) lights.push([o, o.intensity, o.color.clone()]); });
  // quadro novo
  const board = new THREE.Mesh(new THREE.PlaneGeometry(7, 3), new THREE.MeshStandardMaterial({ map: canvasTex(700, 300, (g) => {
    g.fillStyle = '#21473a'; g.fillRect(0, 0, 700, 300); g.strokeStyle = '#8b5a2b'; g.lineWidth = 20; g.strokeRect(0, 0, 700, 300);
    g.fillStyle = '#f0f0f0'; g.font = '56px "Lilita One"'; g.fillText('PROVA HOJE', 200, 95);
    g.font = '38px "Lilita One"'; g.fillText('1) 7 x 8 = ?     2) 9 + 6 = ?', 90, 180);
    g.fillStyle = '#ffd34d'; g.font = '30px "Lilita One"'; g.fillText('NÃO VIRE DE COSTAS', 230, 250);
  }) }));
  board.position.set(0, 3.6, -7.86); scene.add(board);
  // provas nas carteiras
  const paperTex = canvasTex(200, 260, (g) => { g.fillStyle = '#fbfbf5'; g.fillRect(0, 0, 200, 260); g.fillStyle = '#334'; g.font = '26px "Lilita One"'; g.fillText('PROVA', 55, 36); g.strokeStyle = '#9ab'; g.lineWidth = 2; for (let y = 60; y < 250; y += 22) { g.beginPath(); g.moveTo(12, y); g.lineTo(188, y); g.stroke(); } });
  S.desks.forEach((d) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95), new THREE.MeshStandardMaterial({ map: paperTex, roughness: 1 })); p.rotation.set(-Math.PI / 2, 0, 0.1); p.position.set(0.1, 1.52, 0.1); d.add(p); });
  // giz e caneca na mão da professora
  const chalk = box(0.08, 0.26, 0.08, M(0xffffff, { emissive: 0x666666 }), 0, -1.2, 0.18, teacher.armR); chalk.visible = false;
  const mug = new THREE.Group(); cyl(0.17, 0.15, 0.34, 0xd9433b, 0, 0, 0, mug); cyl(0.14, 0.14, 0.02, 0x4a2a12, 0, 0.16, 0, mug);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 8, 16), M(0xd9433b)); handle.position.set(0.17, 0, 0); mug.add(handle);
  mug.position.set(0, -1.2, 0.22); teacher.armR.add(mug); mug.visible = false;
  // vapor do café
  const steam = []; const sm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), sm); mug.add(s); steam.push(s); }
  // giz solto (caindo)
  const freeChalk = box(0.08, 0.26, 0.08, M(0xffffff, { emissive: 0x888888 }), 0, 0, 0, scene); freeChalk.visible = false;
  const crumbs = []; for (let i = 0; i < 6; i++) { const c = box(0.05, 0.05, 0.05, M(0xffffff, { emissive: 0x888888 }), 0, 0, 0, scene); c.visible = false; crumbs.push(c); }
  kids.forEach(addMouth);
  const red = new THREE.PointLight(0xff2a2a, 0, 14, 1.3); red.position.set(0, 5, 1); scene.add(red);
  const S2 = { ...S, board, chalk, mug, steam, freeChalk, crumbs, red };
  S2.reset = (t) => {
    lights.forEach(([l, i, c]) => { l.intensity = i; l.color.copy(c); });
    red.intensity = 0; scene.background.set(0x9fc4e0);
    chalk.visible = false; mug.visible = false; freeChalk.visible = false; crumbs.forEach(c => c.visible = false);
    kids.forEach((k, i) => { if (k.setMonster) k.setMonster(0); k.head.scale.setScalar(1); k.root.visible = true; });
    teacher.root.visible = true; teacher.root.scale.setScalar(1); teacher.facePlane.material.emissiveMap = null;
    steam.forEach((s, i) => { const ph = (t * 0.6 + i / 4) % 1; s.position.set(Math.sin(t * 2 + i) * 0.05, 0.2 + ph * 0.6, 0); s.scale.setScalar(0.6 + ph); });
  };
  S2.dark = (k) => {
    lights.forEach(([l, i]) => { l.intensity = i * (1 - 0.75 * k); });
    red.intensity = 30 * k; scene.background.set(new THREE.Color(0x9fc4e0).lerp(new THREE.Color(0x200508), k));
  };
  return S2;
}

export const BUILDERS = { salaProf: buildSalaProf };
