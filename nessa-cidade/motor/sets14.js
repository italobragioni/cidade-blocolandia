import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar } from './world.js';
import { CAST, buildBedroom } from './sets.js';

// ---------- a mãe da porta (Falsa Mãe): mesma roupa da mãe, sorriso com dente demais ----------
function maeFace(kind) {
  return canvasTex(256, 256, (g) => {
    g.lineCap = 'round';
    if (kind === 'doce') {
      // sorriso doce... olhos um pouco fixos demais
      for (const x of [88, 168]) { g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, 104, 13, 17, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, 98, 4, 0, 7); g.fill(); }
      g.strokeStyle = '#111'; g.lineWidth = 8; g.beginPath(); g.moveTo(74, 160); g.quadraticCurveTo(128, 214, 182, 160); g.stroke();
    } else if (kind === 'shh') {
      for (const x of [88, 168]) { g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, 100, 14, 18, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, 94, 4, 0, 7); g.fill(); }
      g.fillStyle = '#3a0508'; g.beginPath(); g.ellipse(128, 190, 15, 11, 0, 0, 7); g.fill();
      g.fillStyle = '#f5c518'; g.strokeStyle = '#8a6a00'; g.lineWidth = 4; g.beginPath(); g.roundRect(114, 148, 28, 108, 14); g.fill(); g.stroke();
      g.fillStyle = '#fff2c0'; g.beginPath(); g.roundRect(119, 152, 18, 16, 6); g.fill();
    }
  });
}
// cara de monstro: plano maior que a cabeça (o sorriso passa das bochechas)
function monstroTex() {
  return canvasTex(512, 384, (g) => {
    g.lineCap = 'round';
    // olhos pretos enormes com pupila branca minúscula
    for (const x of [170, 342]) {
      g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, 110, 46, 58, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 6, 104, 7, 0, 7); g.fill();
    }
    // boca de orelha a orelha (e além)
    g.fillStyle = '#2a0204'; g.beginPath(); g.moveTo(8, 200); g.quadraticCurveTo(256, 400, 504, 200); g.quadraticCurveTo(256, 250, 8, 200); g.fill();
    // gengiva
    g.strokeStyle = '#a3192a'; g.lineWidth = 10; g.beginPath(); g.moveTo(12, 203); g.quadraticCurveTo(256, 252, 500, 203); g.stroke();
    // dentes de cima e de baixo, muitos
    g.fillStyle = '#f6f1dc';
    for (let i = 0; i < 22; i++) { const x = 18 + i * 21.5, y0 = 205 + Math.sin(i / 21 * Math.PI) * 44; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 10.5, y0 + 34); g.lineTo(x + 21, y0); g.fill(); }
    for (let i = 0; i < 18; i++) { const x = 50 + i * 23, y0 = 238 + Math.sin(i / 17 * Math.PI) * 96; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 11.5, y0 - 34); g.lineTo(x + 23, y0); g.fill(); }
  });
}
export function makeFalsaMae() {
  const c = makeChar({ shirt: 0x9b59b6, pants: 0x4a3b5c, hair: 0x6b2e12, hairStyle: 'bun', face: 'tired' });
  const faces = { doce: maeFace('doce'), shh: maeFace('shh') };
  const baseSet = c.setFace;
  const mt = monstroTex();
  const mon = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.125), new THREE.MeshStandardMaterial({ map: mt, transparent: true, emissive: 0xffffff, emissiveMap: mt, emissiveIntensity: 0.35, roughness: 0.9 }));
  mon.position.set(0, 0.38, 0.5); mon.visible = false; c.head.add(mon); c.mon = mon;
  c.setFace = (k) => {
    mon.visible = k === 'monstro'; c.facePlane.visible = k !== 'monstro';
    if (faces[k]) { c.facePlane.material.map = faces[k]; c.facePlane.material.needsUpdate = true; } else if (k !== 'monstro') baseSet(k);
  };
  const glow = new THREE.PointLight(0xff3020, 0, 3.5, 1.5); glow.position.set(0, 0.4, 1.0); c.head.add(glow); c.glow = glow;
  // braços que esticam (k = 0..1)
  c.stretch = (k) => { for (const a of [c.armL, c.armR]) a.scale.set(1, 1 + 1.3 * k, 1); c.head.position.y = 2.0 + 0.5 * k; };
  return c;
}

// ---------- o rádio do pai ----------
function makeRadio() {
  const g = new THREE.Group();
  box(0.95, 0.6, 0.38, M(0xb83a2a, { roughness: 0.5 }), 0, 0.3, 0, g);
  const sp = cyl(0.2, 0.2, 0.04, M(0x222222), -0.2, 0.3, 0.2, g, 20); sp.rotation.x = Math.PI / 2;
  const dial = box(0.3, 0.16, 0.03, new THREE.MeshStandardMaterial({ color: 0xffe28a, emissive: 0xffb020, emissiveIntensity: 1.2 }), 0.24, 0.36, 0.2, g);
  const ant = cyl(0.015, 0.015, 1.0, M(0xcccccc, { metalness: 0.8, roughness: 0.3 }), 0.35, 0.95, -0.05, g, 6); ant.rotation.z = -0.4;
  const rings = [];
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 28), new THREE.MeshBasicMaterial({ color: 0xffe28a, transparent: true, opacity: 0.8 })); r.position.set(-0.2, 0.3, 0.25); g.add(r); rings.push(r); }
  g.tick = (t) => {
    g.children[0].position.y = 0.3 + Math.abs(Math.sin(t * 22)) * 0.025;
    rings.forEach((r, i) => { const p = ((t * 1.4 + i / 3) % 1); r.scale.setScalar(0.6 + p * 2.6); r.position.z = 0.25 + p * 0.6; r.material.opacity = 0.85 * (1 - p); });
  };
  return g;
}

function buildQuartoVoz() {
  const S = buildBedroom(false);
  S.broom.visible = false; S.creature.root.visible = false;
  const scene = S.scene;
  // relógio digital 3:00 no criado-mudo
  const clk = box(0.62, 0.36, 0.26, M(0x151515), -4.0, 1.18, -3.55, scene); clk.rotation.y = 0.35;
  const digits = textPlane('3:00', 0.54, 0.28, { bg: '#100000', fg: '#ff2a1a', size: 0.95, emissive: true }); digits.material.emissiveIntensity = 1.4;
  digits.position.set(0, 0, 0.135); clk.add(digits);
  // porta na parede da direita (x=5), centro z=1.2
  const black = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.8), new THREE.MeshBasicMaterial({ color: 0x030304 }));
  black.position.set(4.89, 1.9, 1.2); black.rotation.y = -Math.PI / 2; scene.add(black);
  const fr = M(0xf2efe6);
  box(0.16, 4.0, 0.16, fr, 4.85, 2.0, 0.22, scene); box(0.16, 4.0, 0.16, fr, 4.85, 2.0, 2.18, scene); box(0.16, 0.16, 2.12, fr, 4.85, 3.95, 1.2, scene);
  const doorPivot = new THREE.Group(); doorPivot.position.set(4.82, 0, 0.32); scene.add(doorPivot);
  box(0.1, 3.78, 1.76, M(0x8b5a2b), 0, 1.9, 0.88, doorPivot);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), M(0xd4af37, { metalness: 0.8, roughness: 0.3 })); knob.position.set(-0.1, 1.8, 1.55); doorPivot.add(knob);
  const hall = new THREE.PointLight(0xff9a50, 0, 4, 1.5); hall.position.set(5.6, 3.6, 1.2); scene.add(hall);
  S.setDoor = (open) => { doorPivot.rotation.y = -open * 1.55; };
  S.setDoor(0);
  // a Falsa Mãe (porta) e a mãe da janela (S.mom)
  const falsa = makeFalsaMae(); scene.add(falsa.root); falsa.root.visible = false;
  const winLight = new THREE.PointLight(0xb8c8ff, 0, 3.2, 1.2); winLight.position.set(1.8, 3.4, -4.3); scene.add(winLight);
  // quarto da vó e do pai (longe, em x=40)
  const room = new THREE.Group(); room.position.set(40, 0, 0); scene.add(room);
  box(10, 0.2, 10, M(0x6b4a30), 0, -0.1, 0, room);
  box(10, 6, 0.2, M(0x7a5c8a), 0, 3, -5, room); box(0.2, 6, 10, M(0x7a5c8a), -5, 3, 0, room); box(0.2, 6, 10, M(0x7a5c8a), 5, 3, 0, room);
  const pic = textPlane('', 1.4, 1.0, { bg: '#f4e7c0' }); pic.position.set(1.4, 3.8, -4.88); room.add(pic);
  // cama da vó
  const bed = new THREE.Group(); bed.position.set(-2.0, 0, -1.6); room.add(bed);
  box(2.6, 0.7, 4.4, 0x5c3a22, 0, 0.35, 0, bed); box(2.5, 0.35, 4.2, 0xf0ece0, 0, 0.85, 0, bed);
  box(2.55, 0.25, 2.8, 0xc0504d, 0, 1.05, 0.7, bed); box(1.6, 0.3, 0.9, 0xffffff, 0, 1.15, -1.55, bed); box(2.6, 1.8, 0.2, 0x5c3a22, 0, 0.9, -2.2, bed);
  const vo = makeChar({ shirt: 0x7fa37a, pants: 0x5a5a5a, skin: 0xf5c518, hair: 0xe8e8e8, hairStyle: 'bun', face: 'asleep' });
  vo.root.position.set(-2.0, 1.27, -0.73); vo.root.rotation.set(-Math.PI / 2, 0, 0); room.add(vo.root);
  const ym = M(0xe8322a, { roughness: 0.4 }), bk = M(0x222222);
  for (const sx of [-1, 1]) { box(0.26, 0.6, 0.6, ym, sx * 0.6, 0.42, 0.12, vo.head); box(0.08, 0.34, 0.34, bk, sx * 0.75, 0.42, 0.12, vo.head); }
  box(1.28, 0.1, 0.16, bk, 0, 0.98, 0, vo.head); box(0.1, 0.5, 0.16, bk, -0.62, 0.75, 0, vo.head); box(0.1, 0.5, 0.16, bk, 0.62, 0.75, 0, vo.head);
  // poltrona do pai + rádio
  const ch = new THREE.Group(); ch.position.set(2.4, 0, -2.4); ch.rotation.y = -0.35; room.add(ch);
  box(1.8, 0.9, 1.5, 0x3d6b4a, 0, 0.45, 0, ch); box(1.8, 1.8, 0.35, 0x3d6b4a, 0, 1.3, -0.65, ch); box(0.3, 1.3, 1.5, 0x335c3f, -0.9, 0.75, 0, ch); box(0.3, 1.3, 1.5, 0x335c3f, 0.9, 0.75, 0, ch);
  const pai = makeChar({ shirt: 0x2f8f5f, pants: 0x333344, hair: 0x1a1a1a, hairStyle: 'short', face: 'asleep' });
  pai.root.position.set(0, 0.9, 0.05); ch.add(pai.root); pai.pose('sleepchair');
  const tb = box(0.8, 1.2, 0.8, 0x6b4423, 1.45, 0.6, -1.9, room);
  const radio = makeRadio(); radio.position.set(1.4, 1.2, -1.9); radio.rotation.y = -0.4; room.add(radio);
  const lamp = new THREE.PointLight(0xffb060, 14, 12, 1.2); lamp.position.set(0.5, 3.5, 0); room.add(lamp);
  return { ...S, falsa, winLight, hall, clk, vo, pai, radio, room, doorPivot };
}

export const BUILDERS = { quartoVoz: buildQuartoVoz };
