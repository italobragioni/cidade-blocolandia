// "Nessa cidade" — O pano do espelho (o reflexo que não pisca). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
const CY = 3.08; // altura do topo do pano

function base(S, t, { lift = 0, bumps = [], wave = 0.4, red = 0 } = {}) {
  for (const c of [S.narrator, S.mom, S.refl, S.mon]) { show(c, false); c.root.rotation.set(0, 0, 0); c.root.position.set(0, 0, 0); }
  S.mon.root.scale.setScalar(0.78);
  S.tuft.visible = false; S.rtuft.visible = false; S.comb.visible = false;
  S.cloth.position.set(0, CY + lift, -2.74 + lift * 0.12); S.cloth.rotation.set(-0.22 * clamp(lift), 0, 0);
  S.cloth.userData.bulge(bumps, wave, t);
  S.red.intensity = red;
  S.narrator.setFace('neutral'); S.useFace(S.refl, 'stare');
}
function place(c, x, z, ry, pose, t, face) { show(c); c.root.position.set(x, 0, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }
// narrador de frente pro espelho; o reflexo copia (a menos que freeze)
function atMirror(S, t, { face = 'neutral', armsUp = 0, armR = 0, armL = 0, freeze = false } = {}) {
  const n = S.narrator; place(n, 0, -1.55, Math.PI, 'idle', t, face);
  n.head.rotation.y = 0;
  if (armsUp) { n.armL.rotation.x = n.armR.rotation.x = -2.7 * armsUp; }
  if (armR) n.armR.rotation.x = -2.8 * armR;
  if (armL) n.armL.rotation.x = -2.8 * armL;
  const r = S.refl; place(r, 0, -4.45, 0, 'idle', t);
  r.head.rotation.y = 0;
  if (!freeze) { if (armsUp) { r.armL.rotation.x = r.armR.rotation.x = -2.7 * armsUp; } if (armR) r.armL.rotation.x = -2.8 * armR; if (armL) r.armR.rotation.x = -2.8 * armL; }
  else { r.body.position.y = 0; r.head.rotation.set(0, 0, 0); }
}
function monster(S, t, k, { z0 = -4.45, z1 = -3.15, s1 = 1.15, lean = 0.32, reach = 1 } = {}) {
  const m = S.mon; show(m); const e = ease(k);
  m.pose('idle', t);
  m.root.position.set(0, -0.25 * e, z0 + (z1 - z0) * e); m.root.scale.setScalar(0.78 + (s1 - 0.78) * e);
  m.body.rotation.x = lean * e; m.head.rotation.set(-0.25 * e, 0, Math.sin(t * 21) * 0.05);
  m.armL.rotation.x = m.armR.rotation.x = (-1.25 - 0.15 * Math.sin(t * 6)) * reach * e;
  m.armL.rotation.z = -0.15; m.armR.rotation.z = 0.15;
}
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }

export const SHOTS = [
  // 0 L0 "Nessa cidade, todo espelho" — GANCHO: o pano de florzinha estufando com um rosto e duas mãos por trás
  { set: 'banheiro', run(S, t, u, cam) {
    const k = 0.5 + 0.5 * Math.sin(t * 2.2);
    base(S, t, { bumps: [{ x: 0, y: -0.05, a: 0.4 + 0.15 * k, s: 0.34 }, { x: -0.75, y: -0.35, a: 0.28 * k, s: 0.17 }, { x: 0.75, y: -0.3, a: 0.28 * (1 - k * 0.5), s: 0.17 }], wave: 0.6 });
    dolly(cam, [1.0, 2.3, -1.0], [0.65, 2.1, -1.5], [0, 2.0, -2.75], [0, 1.95, -2.75], u, 52);
  } },
  // 1 L0 "fica coberto com um pano." — o banheiro: espelho redondo coberto, espelhinho na meia, o espelho grande coberto
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t);
    dolly(cam, [1.6, 2.7, 3.6], [-0.4, 2.6, 3.4], [-3.2, 2.3, 0.6], [0.6, 1.9, -2.8], u, 58);
  } },
  // 2 L1 "O do meu banheiro tem florzinha," — close nas flores e no nó
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t, { wave: 0.8 });
    dolly(cam, [-0.9, 2.55, -1.75], [0.5, 2.6, -1.85], [-0.8, 2.55, -2.75], [0.9, 2.7, -2.75], u, 45);
  } },
  // 3 L1 "e a minha mãe amarra com dois nós." — a mãe de olhos fechados apertando os nós
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t);
    const m = S.mom; place(m, 0.6, -1.75, Math.PI, 'idle', t, 'sleepy');
    m.armL.rotation.x = m.armR.rotation.x = -2.55; m.armL.rotation.z = -0.35 + Math.sin(t * 10) * 0.12; m.armR.rotation.z = 0.35 - Math.sin(t * 10) * 0.12;
    dolly(cam, [2.9, 3.5, 0.9], [2.5, 3.4, 0.5], [0.6, 2.6, -2.4], [0.6, 2.65, -2.5], u, 55);
  } },
  // 4 L2 "Ela penteia o meu cabelo sem olhar," — mãe de olhos fechados penteando, o pano atrás
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t);
    place(S.narrator, 0, -0.5, 0, 'idle', t, 'neutral');
    const m = S.mom; place(m, 0.15, -1.45, 0, 'idle', t, 'sleepy'); S.comb.visible = true;
    m.armR.rotation.x = -2.2 + Math.sin(t * 7) * 0.25; m.armR.rotation.z = 0.55;
    S.narrator.head.rotation.z = Math.sin(t * 7) * 0.08;
    dolly(cam, [1.3, 2.6, 3.2], [0.9, 2.5, 2.4], [0, 2.0, -1.0], [0, 2.05, -1.0], u, 50);
  } },
  // 5 L2 "e sempre fica torto." — close no narrador com o topete torto
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t);
    place(S.narrator, 0, -0.5, 0, 'idle', t, 'sadsmile'); S.tuft.visible = true; S.narrator.head.rotation.z = 0.12;
    orbit(cam, F(S.narrator), { d0: 1.6, d1: 1.15, yaw: 18, yaw1: 8, pitch: 10, fov: 45, up: 0.15 }, u);
  } },
  // 6 L3 "Ontem era dia de foto na escola," — ele arrumadinho, decidido, olhando pro espelho coberto
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t);
    place(S.narrator, 0.6, -1.1, -0.35, 'idle', t, 'determined'); S.tuft.visible = true;
    S.narrator.head.rotation.y = 0.9 * ease(clamp((u - 0.3) / 0.6));
    orbit(cam, F(S.narrator), { d0: 2.0, d1: 1.5, yaw: 15, yaw1: 25, pitch: 6, fov: 45 }, u);
  } },
  // 7 L3 "e eu levantei o pano só um pouquinho." — ele levanta a barra do pano; aparece o vidro
  { set: 'banheiro', run(S, t, u, cam) {
    const l = 1.25 * ease(clamp(u * 1.3));
    base(S, t, { lift: l, wave: 0.2 }); atMirror(S, t, { armL: 0.6 + 0.35 * ease(clamp(u * 1.3)) }); S.tuft.visible = true; S.rtuft.visible = true;
    dolly(cam, [-1.4, 2.05, -0.7], [-1.2, 2.0, -0.95], [0.15, 1.85, -4.2], [0.1, 1.9, -4.3], u, 50);
  } },
  // 8 L4 "O meu reflexo tava lá..." — por cima do ombro: ele e o reflexo
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t, { lift: 1.25, wave: 0.15 }); atMirror(S, t, { face: 'smile' }); S.tuft.visible = true; S.rtuft.visible = true;
    dolly(cam, [-1.2, 2.45, 0.4], [-1.0, 2.35, 0.0], [0.2, 1.95, -4.2], [0.15, 1.95, -4.2], u, 46);
  } },
  // 9 L4 "mas ele não piscava." — close no reflexo, olho arregalado, parado
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t, { lift: 1.25, wave: 0.1 }); atMirror(S, t, {}); S.rtuft.visible = true;
    show(S.narrator, false);
    dolly(cam, [0.12, 2.0, -2.0], [0.05, 1.98, -2.45], [0, 1.95, -4.1], [0, 1.95, -4.1], u, 42);
  } },
  // 10 L5 "Eu levantei a mão." — ele levanta a mão; o reflexo não
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t, { lift: 1.25, wave: 0.1 }); atMirror(S, t, { armL: ease(clamp(u * 1.6)), freeze: true, face: 'scared' }); S.tuft.visible = true; S.rtuft.visible = true;
    dolly(cam, [2.2, 2.0, 0.6], [2.0, 2.0, 0.3], [-0.3, 1.95, -4.0], [-0.3, 1.95, -4.0], u, 45);
  } },
  // 11 L5 "Ele não levantou... ele sorriu." — o reflexo parado... e o sorriso enorme
  { set: 'banheiro', run(S, t, u, cam) {
    const g = u > 0.62;
    base(S, t, { lift: 1.25, wave: 0.1, red: g ? 3 : 0 }); atMirror(S, t, { freeze: true }); S.rtuft.visible = true; show(S.narrator, false);
    if (g) S.useFace(S.refl, 'grin');
    dolly(cam, [0.3, 1.98, -2.0], [0.04, 1.96, -2.6], [0, 1.94, -4.1], [0, 1.94, -4.1], u, 40);
    if (g) shake(cam, t, 0.008);
  } },
  // 12 L6 "O pano nunca foi pra gente não se ver." — REVELAÇÃO: o reflexo vira monstro e sai do espelho, enorme
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t, { lift: 1.8, wave: 0.5, red: 4 });
    monster(S, t, clamp(u / 0.8));
    dolly(cam, [0.45, 1.5, -0.35], [0.3, 1.4, -0.5], [0, 2.2, -3.2], [0, 2.35, -3.0], u, 66);
    shake(cam, t, 0.02);
  } },
  // 13 L6 "É pra ele não ver a gente." — ele apavorado, as mãos compridas chegando por trás
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t, { lift: 1.8, wave: 0.5, red: 4 });
    place(S.narrator, 0.6, -0.7, -0.25, 'scared', t, 'cry'); S.tuft.visible = true;
    monster(S, t, 1, { z1: -2.85 + 0.25 * ease(u), lean: 0.42, s1: 1.25 });
    dolly(cam, [-0.2, 2.0, 1.9], [-0.1, 2.0, 1.3], [0.2, 2.15, -1.8], [0.2, 2.2, -1.9], u, 58);
  } },
  // 14 L7 "E é por isso que..." — ele amarra o pano de volta com força... e o pano estufa
  { set: 'banheiro', run(S, t, u, cam) {
    const k = ease(clamp((u - 0.35) / 0.6));
    base(S, t, { bumps: [{ x: 0, y: -0.05, a: 0.45 * k, s: 0.34 }], wave: 0.5 });
    const n = S.narrator; place(n, 0.35, -1.75, Math.PI, 'idle', t, 'scared'); S.tuft.visible = true;
    n.armL.rotation.x = n.armR.rotation.x = -2.3; n.armL.rotation.z = -0.3 + Math.sin(t * 12) * 0.15; n.armR.rotation.z = 0.3 - Math.sin(t * 12) * 0.15;
    n.root.position.z = -1.75 + 0.2 * k;
    dolly(cam, [-2.6, 2.6, 0.6], [-2.2, 2.4, 0.1], [0.2, 2.0, -2.7], [0.1, 1.98, -2.75], u, 50);
  } },
  // 15 (só capa) — o monstro saindo do espelho, o narrador apavorado na frente
  { set: 'banheiro', run(S, t, u, cam) {
    base(S, t, { lift: 1.8, wave: 0.5, red: 4 });
    place(S.narrator, -0.5, -0.3, 0.55, 'shake', t, 'scared'); S.tuft.visible = true;
    monster(S, t, 1, { lean: 0.42, z1: -2.8, s1: 1.3 });
    dolly(cam, [0.15, 2.0, 1.9], [0.15, 2.0, 1.9], [-0.1, 2.2, -1.5], [-0.1, 2.2, -1.5], u, 60);
  } },
];
