// "Nessa cidade" — Os sapatinhos na porta (o Homem do Saco descalço). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
const SHOE0 = [0, 0.29, 0.8];

function base(S, t, { door = 0, scare = 0, porch = 9 } = {}) {
  for (const c of [S.narrator, S.mom, S.dad]) { show(c, false); c.root.rotation.set(0, 0, 0); c.root.position.set(0, 0, 0); c.pose('idle', t); }
  show(S.sack, false); S.sack.root.rotation.set(0, 0, 0); S.sack.root.scale.setScalar(1); S.sack.glow.intensity = 0;
  show(S.shoes); S.shoes.position.set(...SHOE0); S.shoes.rotation.set(0, 0, 0);
  S.shoes.userData.shoes.forEach((s, k) => { s.rotation.set(0, 0, 0); s.position.y = 0; s.userData.bow.rotation.z = 0; });
  S.door.rotation.y = door; S.scare.intensity = scare; S.porch.intensity = porch;
  S.blanket.position.y = 1.06;
}
function place(c, x, y, z, ry, pose, t, face) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }
// coloca o Homem do Saco de modo que o rosto fique no ponto alvo
function sackFaceAt(S, t, target, opts = {}, ry = Math.PI, sc = 1) {
  const m = S.sack; show(m); m.root.rotation.set(0, ry, 0); m.root.scale.setScalar(sc); m.root.position.set(0, 0, 0); m.pose(t, opts);
  m.root.updateMatrixWorld(true); const p = m.face.getWorldPosition(new THREE.Vector3());
  m.root.position.set(target[0] - p.x, target[1] - p.y, target[2] - p.z);
}
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }

export const SHOTS = [
  // 0 L0 "Nessa cidade, toda casa deixa" — GANCHO: close nos sapatinhos tremendo... e dedos enormes chegando
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t);
    S.shoes.userData.shoes.forEach((s, k) => { s.rotation.z = Math.sin(t * 30 + k) * 0.04 * (0.4 + u); s.userData.bow.rotation.z = Math.sin(t * 9 + k) * 0.3; });
    const m = S.sack; show(m); m.pose(t); m.root.rotation.set(0, -Math.PI / 2, 0); m.root.position.set(2.9 - 1.15 * ease(clamp((u - 0.35) / 0.6)), 0.25, 0.75);
    dolly(cam, [0.7, 0.75, 2.3], [0.45, 0.6, 1.85], [0.1, 0.35, 0.8], [0.25, 0.33, 0.75], u, 50);
  } },
  // 1 L0 "um par de sapatinhos na porta." — a rua: toda casa com sapatinhos na porta
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t);
    dolly(cam, [-9, 5.5, 17], [-3, 3.6, 12], [-6, 0.8, 0], [0, 0.8, 0.5], u, 55);
  } },
  // 2 L1 "Lá em casa são vermelhinhos, com laço," — close girando nos sapatos e no laço
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t);
    dolly(cam, [1.0, 0.85, 1.9], [-0.8, 0.8, 1.8], [0.05, 0.38, 0.8], [-0.05, 0.38, 0.8], u, 42);
  } },
  // 3 L1 "e ninguém nunca usou." — o narrador agachado olhando os sapatinhos, desconfiado
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t);
    const n = S.narrator; place(n, 1.0, 0.25, 0.9, -Math.PI / 2, 'kneel', t, 'neutral'); n.head.rotation.z = 0.25 * ease(u); n.head.rotation.x = 0.3;
    dolly(cam, [-1.5, 1.5, 4.8], [-1.2, 1.4, 4.2], [0.5, 0.75, 0.9], [0.5, 0.75, 0.9], u, 40);
  } },
  // 4 L2 "Meu pai engraxa eles todo domingo," — o pai sentado na varanda engraxando
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t);
    S.shoes.userData.shoes[0].visible = false;
    const d = S.dad; place(d, -0.2, 0.25, 1.6, 0, 'sit', t, 'smile');
    d.armL.rotation.x = -1.3; d.armL.rotation.z = -0.25; d.armR.rotation.x = -1.15 + Math.sin(t * 14) * 0.18; d.armR.rotation.z = 0.35;
    dolly(cam, [2.2, 2.0, 5.6], [1.7, 1.9, 4.9], [-0.2, 1.15, 1.6], [-0.2, 1.15, 1.6], u, 48);
    S.shoes.userData.shoes[0].visible = true;
  } },
  // 5 L2 "e ainda conversa com eles." — close do pai falando com o sapato
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t);
    const d = S.dad; place(d, -0.2, 0.25, 1.6, 0, 'sit', t, Math.sin(t * 9) > 0 ? 'laugh' : 'smile');
    d.armL.rotation.x = -1.6; d.armL.rotation.z = -0.5; d.head.rotation.y = -0.35; d.head.rotation.x = Math.sin(t * 9) * 0.05;
    orbit(cam, F(d), { d0: 2.4, d1: 1.9, yaw: -10, yaw1: -20, pitch: 4, fov: 45, up: 0.05 }, u);
  } },
  // 6 L3 "Ontem eu achei bobo," — narrador dentro de casa, revirando os olhos
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t);
    const n = S.narrator; place(n, 0.6, 0, -1.6, 0.2, 'idle', t, 'angry'); n.armL.rotation.x = n.armR.rotation.x = -1.1; n.armL.rotation.z = 0.7; n.armR.rotation.z = -0.7; n.head.rotation.z = 0.15 * Math.sin(t * 3);
    orbit(cam, F(n), { d0: 1.7, d1: 1.25, yaw: 20, yaw1: 8, pitch: 6, fov: 45 }, u);
  } },
  // 7 L3 "e escondi eles debaixo da minha cama." — empurrando os sapatinhos pra debaixo da cama
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t);
    const n = S.narrator; place(n, -2.75, 0, -2.6, -Math.PI / 2, 'kneel', t, 'determined'); n.armL.rotation.x = n.armR.rotation.x = -1.5 + 0.1 * ease(u);
    const e = ease(clamp(u * 1.3)); S.shoes.position.set(-3.15 - 0.95 * e, 0.02, -2.6); S.shoes.rotation.y = Math.PI / 2;
    dolly(cam, [-3.0, 3.0, -1.0], [-3.2, 2.7, -1.4], [-3.6, 0.1, -2.6], [-3.8, 0.1, -2.6], u, 55);
  } },
  // 8 L4 "De noite," — ele na cama, os olhos abrem
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t, { porch: 6 });
    S.shoes.visible = false;
    const n = S.narrator; show(n); n.pose('idle', t); n.root.rotation.set(-Math.PI / 2, 0, 0); n.root.position.set(-4.8, 1.28, -2.7); n.setFace(u > 0.45 ? 'scared' : 'asleep');
    S.blanket.position.y = 1.45;
    dolly(cam, [-4.8, 3.3, -3.7], [-4.8, 2.95, -4.0], [-4.8, 1.3, -4.6], [-4.8, 1.3, -4.6], u, 42);
  } },
  // 9 L4 "alguém bateu na porta..." — a porta tremendo com as batidas, vista de dentro
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t);
    const k = Math.max(0, Math.sin(t * 9)) ** 6; S.door.rotation.y = k * 0.03;
    dolly(cam, [0.9, 1.9, -4.6], [0.5, 1.7, -3.3], [0, 1.6, 0], [0, 1.55, 0], u, 50);
    shake(cam, t, 0.01 * k);
  } },
  // 10 L4 "três vezes." — o narrador espiando do quarto, apavorado
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t);
    const n = S.narrator; place(n, -2.1, 0, -1.3, Math.PI / 2 + 0.3, 'scared', t, 'scared');
    orbit(cam, F(n), { d0: 1.5, d1: 1.15, yaw: 25, yaw1: 15, pitch: 3, fov: 45 }, u);
  } },
  // 11 L5 "Pela janelinha," — o rosto dele na janelinha, visto de fora
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t);
    const n = S.narrator; place(n, 2.0, 0.05 * ease(u), -0.55, 0, 'idle', t, 'scared'); n.armL.rotation.x = n.armR.rotation.x = -1.6;
    dolly(cam, [2.4, 1.75, 2.2], [2.1, 1.8, 1.4], [2.0, 1.85, -0.5], [2.0, 1.88, -0.5], u, 45);
  } },
  // 12 L5 "eu vi uns pés enormes," — pela janelinha: os pés gigantes na varanda
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t, { scare: 1.5 });
    S.shoes.visible = false;
    const m = S.sack; show(m); m.pose(t); m.root.rotation.set(0, Math.PI, 0); m.root.position.set(0.2, 0.25, 2.3);
    dolly(cam, [3.8, 1.5, 1.6], [3.4, 1.3, 1.6], [0.5, 0.5, 1.6], [0.5, 0.45, 1.6], u, 50);
  } },
  // 13 L5 "descalços..." — close nos dedos compridos mexendo
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t, { scare: 1.5 });
    S.shoes.visible = false;
    const m = S.sack; show(m); m.pose(t); m.root.rotation.set(0, Math.PI, 0); m.root.position.set(0.2, 0.25, 2.3);
    m.legs.forEach((l, k) => { l.children[1].rotation.x = Math.sin(t * 6 + k) * 0.05; });
    dolly(cam, [1.9, 0.6, 0.5], [1.6, 0.55, 0.8], [0.4, 0.35, 1.3], [0.3, 0.35, 1.3], u, 48);
  } },
  // 14 L5 "e uma mão procurando no tapete." — ele curvado, a mão comprida tateando o tapete vazio
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t, { scare: 1.5 });
    S.shoes.visible = false;
    const m = S.sack; show(m); m.root.rotation.set(0, Math.PI, 0); m.root.position.set(0.1, 0.25, 2.3); m.pose(t, { bend: 0.9 + 0.1 * Math.sin(t * 2), pat: 1 });
    dolly(cam, [6.8, 3.4, 6.2], [6.2, 3.2, 5.6], [0.1, 2.4, 1.8], [0.1, 2.3, 1.8], u, 60);
  } },
  // 15 L6 "Os sapatinhos nunca foram de ninguém." — REVELAÇÃO: o rosto dele enorme na janelinha
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t, { scare: 4 });
    S.shoes.visible = false;
    sackFaceAt(S, t, [2.0, 1.8 + 0.05 * Math.sin(t * 2), 0.75 - 0.25 * ease(u)], { bend: 0.6 }, Math.PI, 1);
    S.sack.glow.intensity = 3;
    dolly(cam, [2.0, 1.75, -2.3], [2.0, 1.8, -1.2], [2.0, 1.8, 0.5], [2.0, 1.8, 0.5], u, 48);
    shake(cam, t, 0.006 + 0.01 * u);
  } },
  // 16 L6 "São pra ele achar que já levou a criança daqui." — ele chorando de costas pra janela, o monstro olhando
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t, { scare: 4 });
    S.shoes.visible = false;
    sackFaceAt(S, t, [2.0, 1.8, 0.7], { bend: 0.6 }, Math.PI, 1.4); S.sack.glow.intensity = 4;
    const n = S.narrator; place(n, 0.85, 0, -1.7, Math.PI + 0.25, 'shake', t, 'cry');
    dolly(cam, [1.1, 1.75, -3.6], [1.05, 1.75, -3.2], [1.35, 1.72, 0], [1.35, 1.72, 0], u, 60);
  } },
  // 17 L7 "E é por isso que..." — ele devolve os sapatinhos no tapete pela fresta da porta
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t, { door: 0.55 });
    const n = S.narrator; place(n, 0.1, 0, -0.35, 0, 'kneel', t, 'scared'); n.armL.rotation.x = n.armR.rotation.x = -1.4;
    const e = ease(clamp(u * 1.6)); S.shoes.position.set(0, 0.29, 0.25 + 0.55 * e);
    dolly(cam, [1.3, 1.6, 3.4], [0.5, 0.75, 2.2], [0.1, 0.8, 0.3], [0.1, 0.4, 0.8], u, 50);
  } },
  // 18 (só capa) — o rosto do monstro na janelinha e o narrador apavorado na frente
  { set: 'entrada', run(S, t, u, cam) {
    base(S, t, { scare: 4 });
    S.shoes.visible = false;
    sackFaceAt(S, t, [2.0, 1.8, 0.65], { bend: 0.6 }, Math.PI, 1.4); S.sack.glow.intensity = 4;
    const n = S.narrator; place(n, 0.95, 0, -2.3, Math.PI + 0.12, 'idle', t, 'scared'); n.armL.rotation.x = n.armR.rotation.x = -0.15;
    dolly(cam, [1.2, 1.85, -4.3], [1.2, 1.85, -4.3], [1.25, 1.7, 0], [1.25, 1.7, 0], u, 60);
  } },
];
