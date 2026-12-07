// "Nessa cidade" — Boa noite, seu Armário (o monstro do guarda-roupa). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
const MON_IN = [4.5, 0, -1.6];

// estado base: armário fechado, monstro agachado lá dentro, família escondida
function base(S, t, { doorL = 0, doorR = 0, glow = 0 } = {}) {
  S.wardrobe.userData.open(doorL, doorR);
  const m = S.mon; show(m, glow > 0); m.root.position.set(...MON_IN); m.root.rotation.set(0, -Math.PI / 2, 0); m.pose(t, { rise: 0 });
  S.wlight.intensity = glow;
  for (const c of [S.mom, S.dad, S.narrator]) { show(c, false); c.root.rotation.set(0, 0, 0); }
}
function place(c, x, z, ry, pose, t, face, y = 0) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }
function wave(c, t, k = 1) { c.armR.rotation.x = -2.5; c.armR.rotation.z = 0.25 + Math.sin(t * 9) * 0.3 * k; }
function family(S, t, { faces = ['smile', 'smile', 'angry'], waving = true } = {}) {
  place(S.mom, 1.9, -2.5, Math.PI / 2, 'idle', t, faces[0]);
  place(S.narrator, 1.9, -1.55, Math.PI / 2, 'idle', t + 1, faces[1]);
  place(S.dad, 1.9, -0.55, Math.PI / 2, 'idle', t + 2, faces[2]);
  if (waving) { wave(S.mom, t); wave(S.narrator, t + 0.4); S.dad.armR.rotation.x = -1.4; S.dad.armR.rotation.z = 0.1 + Math.sin(t * 5) * 0.1; }
}
function inBed(S, t, face = 'asleep') { const n = S.narrator; show(n); n.pose('idle', t); n.root.rotation.set(-Math.PI / 2, 0, 0); n.root.position.set(-1.8, 1.15, -0.45); n.setFace(face); n.head.rotation.y = 0; }
function sitBed(S, t, face = 'scared', turn = 1) {
  const n = S.narrator; show(n); n.root.position.set(-1.8, 1.12, -2.35); n.root.rotation.set(0, 0, 0); n.pose('sit', t); n.setFace(face);
  n.head.rotation.y = 1.15 * turn;
}
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }

export const SHOTS = [
  // 0 L0 "Nessa cidade, todo mundo dá" — GANCHO: a fresta do armário, olhos amarelos lá dentro, porta tremendo
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t, { doorR: 0.55 + Math.sin(t * 9) * 0.03, glow: 1.5 });
    S.mon.pose(t, { rise: 0, twitch: 1 });
    dolly(cam, [1.2, 3.4, -3.0], [2.0, 3.35, -2.5], [4.2, 3.2, -1.2], [4.2, 3.25, -1.25], u, 40);
  } },
  // 1 L0 "boa noite pro guarda-roupa." — a família inteira de pijama acenando pro armário
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t); family(S, t);
    dolly(cam, [-1.4, 3.4, 3.2], [-0.9, 3.2, 2.6], [2.8, 2.0, -1.6], [2.9, 2.1, -1.6], u, 50);
  } },
  // 2 L1 "A minha mãe fala: boa noite, seu Armário..." — a mãe sorrindo de perto, falando com o armário
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t); family(S, t, { waving: false }); S.mom.setFace('smile'); wave(S.mom, t, 0.5);
    dolly(cam, [3.25, 2.7, -4.0], [3.2, 2.6, -3.6], [2.3, 2.35, -2.5], [2.3, 2.4, -2.5], u, 45);
  } },
  // 2b L1 "seu Armário..." — a plaquinha escrita à mão na porta
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t); family(S, t, { waving: false });
    dolly(cam, [1.5, 3.5, -1.5], [1.9, 3.4, -1.8], [3.4, 3.2, -2.26], [3.4, 3.25, -2.26], u, 48);
  } },
  // 3 L1 "e bate três vezes na porta." — a mão da mãe batendo na porta, a plaquinha SEU ARMÁRIO
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t); place(S.mom, 2.55, -1.95, Math.PI / 2, 'idle', t, 'smile');
    const k = Math.floor(u * 3.2), ph = (u * 3.2) % 1;
    S.mom.armR.rotation.x = -1.45 + (k < 3 ? Math.max(0, Math.sin(ph * Math.PI)) * 0.35 : 0);
    dolly(cam, [1.3, 3.7, -4.5], [1.6, 3.5, -4.2], [3.2, 2.5, -2.3], [3.2, 2.5, -2.3], u, 50);
  } },
  // 4 L2 "Até o meu pai fala," — o pai bravo de bigode, falando de má vontade
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t); family(S, t, { waving: false, faces: ['smile', 'smile', 'angry'] });
    S.dad.armR.rotation.x = -1.2; S.dad.armR.rotation.z = Math.sin(t * 6) * 0.12;
    orbit(cam, F(S.dad), { d0: 2.2, d1: 1.7, yaw: 65, yaw1: 55, pitch: 2, fov: 45 }, u);
  } },
  // 5 L2 "e ele não dá boa noite nem pro vizinho." — o narrador rindo do pai
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t); family(S, t, { waving: false, faces: ['smile', 'laugh', 'angry'] });
    show(S.mom, false); S.narrator.head.rotation.y = 0.35; S.narrator.body.rotation.z = Math.sin(t * 14) * 0.03;
    S.dad.armR.rotation.x = -1.2; S.dad.armR.rotation.z = Math.sin(t * 6) * 0.12;
    dolly(cam, [3.2, 2.2, -3.0], [3.1, 2.1, -2.6], [2.2, 1.9, -1.5], [2.2, 1.9, -1.5], u, 45);
  } },
  // 6 L3 "Ontem eu achei bobeira..." — o narrador na cama, braços cruzados, de costas pro armário
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t); sitBed(S, t, 'determined', -0.5);
    const n = S.narrator; n.armL.rotation.set(-1.3, 0, -0.6); n.armR.rotation.set(-1.3, 0, 0.6);
    orbit(cam, F(n), { d0: 2.1, d1: 1.5, yaw: -15, yaw1: -5, pitch: 6, fov: 45 }, u);
  } },
  // 7 L3 "e dormi sem falar nada." — quarto escuro: ele dormindo, o armário no fundo
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t); inBed(S, t, 'asleep');
    dolly(cam, [-4.3, 5.2, 1.8], [-4.0, 4.9, 1.2], [0.6, 1.4, -1.8], [1.2, 1.6, -1.8], u, 55);
  } },
  // 8 L4 "Às três da manhã," — o relógio: 03:00
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t); inBed(S, t, 'asleep');
    dolly(cam, [-3.1, 1.6, -2.1], [-3.35, 1.4, -2.55], [-3.95, 1.17, -3.45], [-3.95, 1.17, -3.45], u, 40);
  } },
  // 9 L4 "alguém bateu três vezes..." — as portas do armário pulando com as batidas
  { set: 'quartoArm', run(S, t, u, cam) {
    const k = Math.floor(u * 3.3), ph = (u * 3.3) % 1, hit = k < 3 ? Math.max(0, 1 - ph * 4) : 0;
    base(S, t, { doorL: 0.06 * hit, doorR: 0.09 * hit }); inBed(S, t, 'asleep');
    dolly(cam, [0.2, 2.8, 1.4], [0.9, 2.9, 0.6], [3.5, 2.5, -1.6], [3.5, 2.6, -1.6], u, 48);
    shake(cam, t, 0.03 * hit);
  } },
  // 10 L4 "de dentro do armário." — ele acorda sentado, apavorado, olhando pro armário
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t); sitBed(S, t, 'scared', ease(clamp(u * 2)));
    orbit(cam, F(S.narrator), { d0: 1.9, d1: 1.3, yaw: 70, yaw1: 60, pitch: 4, fov: 45 }, u);
  } },
  // 11 L5 "A porta abriu devagar." — por cima do ombro dele: a porta abre e os olhos acendem
  { set: 'quartoArm', run(S, t, u, cam) {
    const o = ease(clamp(u * 1.1));
    base(S, t, { doorR: 1.3 * o, doorL: 0.2 * o, glow: 4 * o }); sitBed(S, t, 'scared', 1);
    S.mon.pose(t, { rise: 0, twitch: 1 });
    dolly(cam, [-2.6, 3.2, -3.4], [-2.3, 3.2, -3.1], [3.6, 3.0, -1.4], [3.6, 3.1, -1.5], u, 44);
  } },
  // 12 L6 "Boa noite nunca foi educação..." — REVELAÇÃO: o Seu Armário sai e se desdobra, enorme
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t, { doorL: 1.6, doorR: 1.6, glow: 4 }); sitBed(S, t, 'scared', 1);
    const m = S.mon, k = ease(clamp(u / 0.75));
    m.root.position.set(4.5 - 1.9 * k, 0, -1.6);
    m.pose(t, { rise: k, lean: 0.25 * ease(clamp((u - 0.6) / 0.4)), twitch: 1, open: u > 0.7, reach: 0.3 * k });
    dolly(cam, [-0.4, 1.8, 0.2], [0.0, 1.7, -0.4], [3.2, 3.0, -1.6], [2.6, 4.4, -1.6], u, 62);
  } },
  // 13 L6 "é pra ele saber" — o rosto de muitos olhos se inclina na câmera
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t, { doorL: 1.6, doorR: 1.6, glow: 4 });
    const m = S.mon; m.root.position.set(2.4, 0, -1.6);
    m.pose(t, { rise: 1, lean: 0.35 + 0.25 * ease(u), tilt: 0.25 * ease(u), open: true, twitch: 1 });
    orbit(cam, m.face, { d0: 3.2, d1: 2.1, yaw: -20, yaw1: -10, pitch: -14, pitch1: -10, fov: 50 }, u);
  } },
  // 14 L6 "que a gente ainda tá acordado." — o narrador chorando; a mão comprida chega perto
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t, { doorL: 1.6, doorR: 1.6, glow: 4 }); sitBed(S, t, 'cry', 0.3);
    const m = S.mon; m.root.position.set(0.7, 0, -2.6); m.root.rotation.set(0, -Math.PI / 2 - 0.3, 0);
    m.pose(t, { rise: 1, lean: 0.55, reach: 0.55 + 0.3 * ease(u), open: true });
    dolly(cam, [-2.9, 2.3, 0.5], [-2.7, 2.2, 0.1], [-0.9, 3.1, -2.4], [-1.0, 3.0, -2.4], u, 58);
  } },
  // 15 L7 "E é por isso que..." — na noite seguinte: ele de frente pro armário, acenando com medo; a fresta e os olhos
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t, { doorR: 0.3, glow: 1.5 }); S.mon.pose(t, { rise: 0, twitch: 1 });
    place(S.narrator, 1.7, -1.95, Math.PI / 2, 'idle', t, 'scared'); S.narrator.armL.rotation.x = -2.5; S.narrator.armL.rotation.z = -0.25 - Math.sin(t * 9) * 0.18; S.narrator.head.rotation.y = 1.4 * (1 - ease(clamp((u - 0.5) / 0.4)));
    dolly(cam, [0.4, 2.6, -4.2], [1.2, 3.0, -3.6], [2.0, 2.2, -1.9], [4.0, 3.2, -1.3], u, 48);
  } },
  // 16 (só capa) — narrador apavorado na frente, Seu Armário enorme logo atrás
  { set: 'quartoArm', run(S, t, u, cam) {
    base(S, t, { doorL: 1.6, doorR: 1.6, glow: 4 });
    place(S.narrator, 0.3, -0.9, -Math.PI / 2 + 0.6, 'scared', t, 'scared');
    const m = S.mon; m.root.position.set(2.5, 0, -1.6);
    m.pose(t, { rise: 1, lean: 0.55, reach: 0.2, reachL: 0.7, open: true });
    dolly(cam, [-3.2, 2.8, 1.8], [-3.2, 2.8, 1.8], [1.2, 4.0, -1.3], [1.2, 4.0, -1.3], u, 66);
  } },
];
