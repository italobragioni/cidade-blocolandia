// "Nessa cidade" — A merendeira de quatro braços. Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
const R = Math.PI;
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
function place(c, x, y, z, ry, pose, t, face) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }

function base(S, t, { mood = 0, door = 1, entr = 0, steam = 1 } = {}) {
  S.mood(mood); S.setDoor(door); S.setEntr(entr); S.steamUpd(t, steam);
  for (const c of [S.narrator, ...S.kids]) { show(c, false); c.root.rotation.set(0, 0, 0); c.pose('idle', t); }
  show(S.creature, false); S.creature.body.rotation.set(0, 0, 0); S.rim.intensity = 0; S.front.visible = true;
  const m = S.mer; m.head.visible = true; place(m, 0, 0, -4.4, 0, 'idle', t, 'smile'); m.setLadles(true); m.glow.intensity = 0; m.root.scale.setScalar(1.18);
  return m;
}
// fila na frente do fogão (de frente pra merendeira)
function fila(S, t, faceN = 'neutral') {
  const Z = [-1.9, -0.7, 0.5, 1.7, 2.9];
  const who = [S.kids[0], S.kids[1], S.narrator, S.kids[2], S.kids[3]];
  who.forEach((c, i) => place(c, 0.4 + Math.sin(i * 2.1) * 0.15, 0, Z[i], R, 'idle', t + i, c === S.narrator ? faceN : ['smile', 'neutral', null, 'smile', 'sleepy'][i]));
}
// monstro inclinado (lean em rad), virado pra ry
function bicho(S, t, x, z, ry, lean = 0, pose = 'idle', sink = 0) {
  const c = S.creature; show(c); c.root.position.set(x, -sink, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t);
  c.body.rotation.x += lean; c.head.rotation.x = 0.25 - lean * 0.6;
  return c;
}
// dentro da despensa: ela ajoelhada abraçando 4 crianças com os 4 braços
function abraco(S, t, faceM = 'shh', faceN = 'scared') {
  S.front.visible = false;
  const m = S.mer; place(m, 7.05, 0, -4.4, 0, 'idle', t, faceM); m.setLadles(false); m.head.rotation.x = 0.2;
  m.arms.forEach((a, i) => { const low = i >= 2, side = i % 2 === 0 ? -1 : 1; a.rotation.set(low ? -0.75 : -0.95, 0, side * (low ? 0.75 : 0.35)); });
  const X = [5.95, 6.7, 7.45, 8.2];
  [S.kids[0], S.narrator, S.kids[1], S.kids[2]].forEach((c, i) => {
    place(c, X[i], 0, -3.1 + (i === 1 || i === 2 ? 0.15 : 0), (1.5 - i) * 0.12, 'scared', t + i * 0.7, c === S.narrator ? faceN : ['scared', null, 'cry', 'scared'][i]);
    c.armL.rotation.x = -1.1; c.armR.rotation.x = -1.1; c.armL.rotation.z = -0.4; c.armR.rotation.z = 0.4;
  });
}

export const SHOTS = [
  // 0 L0 "Nessa cidade, a merendeira da escola" — GANCHO: close nas 4 mãos mexendo 4 panelões ao mesmo tempo
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t); m.stir(t); m.setFace('smile'); m.head.visible = true;
    dolly(cam, [-4.0, 3.5, -1.2], [-3.4, 3.3, -1.0], [0.2, 2.2, -3.3], [0.4, 2.3, -3.4], u, 46);
  } },
  // 1 L0 "tem quatro braços." — ela levanta os 4 braços com as 4 conchas
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t); m.setFace('grin'); const k = ease(clamp(u * 1.6));
    m.arms.forEach((a, i) => { const low = i >= 2, side = i % 2 === 0 ? -1 : 1; a.rotation.set((low ? -1.3 : -2.5) * k + Math.sin(t * 7 + i) * 0.08, 0, side * (low ? 0.9 : 0.45) * k); });
    orbit(cam, F(m), { d0: 6.2, d1: 5.4, yaw: -10, yaw1: 8, pitch: 4, fov: 50, up: -0.3 }, u);
  } },
  // 2 L1 "Ela mexe quatro panelas de uma vez," — aberto: fogão, 4 panelas, ela mexendo tudo; fila chegando
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t); m.stir(t); fila(S, t);
    dolly(cam, [-4.6, 4.6, 1.0], [-3.6, 4.4, 0.4], [0, 2.2, -3.6], [0.2, 2.3, -3.6], u, 50);
  } },
  // 3 L1 "e sabe o nome de todo mundo." — sorrindo pra criança da frente, servindo
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t); m.stir(t * 0.5, 0.8); fila(S, t);
    m.stir(t); m.head.rotation.x = 0.15;
    orbit(cam, F(m), { d0: 3.8, d1: 3.3, yaw: 28, yaw1: 20, pitch: 14, pitch1: 12, fov: 50, up: -0.45 }, u);
  } },
  // 4 L2 "Na fila, ela conta a gente..." — por cima do ombro dela: o dedo comprido contando a fila
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t); m.setLadles(false); fila(S, t);
    m.arms.forEach((a, i) => a.rotation.set(-0.15, 0, 0));
    m.armR.rotation.set(-1.55, 0, -0.25 + 0.35 * ease(u)); m.head.rotation.y = -0.15 + 0.3 * u;
    dolly(cam, [2.1, 4.3, -6.0 + 0.3], [1.7, 4.1, -5.6], [0.3, 1.8, 0.0], [0.4, 1.6, 1.0], u, 48);
  } },
  // 5 L2 "todo santo dia." — o narrador na fila, engolindo seco
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t); m.stir(t); fila(S, t, 'sad'); S.narrator.head.rotation.x = -0.1; show(S.kids[1], false);
    orbit(cam, F(S.narrator), { d0: 1.8, d1: 1.35, yaw: 15, yaw1: 5, pitch: 4, fov: 48, up: 0.0 }, u);
  } },
  // 6 L3 "Ontem, ela agarrou o meu braço" — ela sai de trás do fogão e agarra ele
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t, { steam: 0 }); const k = ease(clamp(u * 1.5));
    place(m, 3.5, 0, -2.9, 0, 'idle', t, 'grin'); m.setLadles(false);
    m.arms.forEach((a, i) => { const low = i >= 2, side = i % 2 === 0 ? -1 : 1; a.rotation.set((low ? -1.25 : -1.05) * k, 0, side * (low ? -0.25 : -0.2) * k); });
    place(S.narrator, 3.5, 0, -1.45, R, 'idle', t, 'scared');
    dolly(cam, [6.2, 2.3, 1.2], [5.6, 2.4, 0.6], [3.5, 2.1, -2.2], [3.5, 2.0, -2.1], u, 52);
  } },
  // 7 L3 "com as quatro mãos," — close: as 4 mãos segurando, a cara dele apavorada
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t, { steam: 0 });
    place(m, 3.5, 0, -2.9, 0, 'idle', t, 'grin'); m.setLadles(false);
    m.arms.forEach((a, i) => { const low = i >= 2, side = i % 2 === 0 ? -1 : 1; a.rotation.set((low ? -1.25 : -1.05) + Math.sin(t * 20 + i) * 0.02, 0, side * (low ? -0.25 : -0.2)); });
    place(S.narrator, 3.5, 0, -1.45, R, 'shake', t, 'scared'); S.narrator.armL.rotation.x = -0.3; S.narrator.armR.rotation.x = -0.3;
    m.head.visible = false; // ponto de vista dela
    dolly(cam, [3.5, 2.8, -2.8], [3.5, 2.6, -2.55], [3.5, 1.7, -1.6], [3.5, 1.75, -1.6], u, 58);
  } },
  // 8 L3 "e me puxou pra despensa." — ela arrasta ele pra porta da despensa
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t, { steam: 0, mood: 0.2 }); const k = ease(u);
    place(m, 2.6 + 2.5 * k, 0, -2.6 + 0.4 * k, R / 2 + 0.2, 'walk', t, 'grin'); m.setLadles(false);
    m.armR2.rotation.set(-0.6, 0, 0); m.armL2.rotation.set(0.6, 0, 0);
    place(S.narrator, 1.6 + 2.5 * k, 0.15, -1.9 + 0.4 * k, R / 2 + 0.2, 'run', t, 'scared'); S.narrator.armR.rotation.x = -1.4;
    dolly(cam, [0.2, 2.9, 3.2], [1.4, 2.8, 2.6], [2.8, 2.0, -2.2], [5.0, 2.0, -2.0], u, 52);
  } },
  // 9 L4 "Ela fechou a porta," — de dentro da despensa: a porta fechando, a luz sumindo
  { set: 'cantina', run(S, t, u, cam) {
    const k = ease(clamp(u * 1.3)); const m = base(S, t, { steam: 0, mood: 0.6, door: 1 - 0.92 * k }); S.front.visible = false;
    place(m, 6.1, 0, -3.3, -R / 2 + 0.7, 'idle', t, 'shh'); m.setLadles(false); m.armR.rotation.set(-1.5, 0, -0.1 * k); m.armL.rotation.set(-0.2, 0, 0);
    place(S.narrator, 7.4, 0, -3.6, -R / 2 + 0.3, 'scared', t, 'scared');
    dolly(cam, [9.2, 3.1, 1.6], [9.0, 3.0, 1.1], [6.0, 2.2, -2.4], [6.1, 2.2, -2.5], u, 56);
  } },
  // 10 L4 "e botou o dedo na boca." — no escuro, ela abaixa e faz "shhh", olhos brilhando
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t, { steam: 0, mood: 1, door: 0.25 }); S.front.visible = false;
    place(m, 6.5, 0, -2.4, R / 2 - 0.5, 'kneel', t, 'shh'); m.setLadles(false); m.glow.intensity = 1.5; m.head.rotation.x = 0;
    m.armR.rotation.set(-0.9, 0, 0); m.armL.rotation.set(-0.9, 0, 0); m.armL2.rotation.set(-0.5, 0, 0); m.armR2.rotation.set(-0.5, 0, 0);
    orbit(cam, F(m), { d0: 2.4, d1: 1.7, yaw: 10, yaw1: 4, pitch: 2, fov: 50, up: -0.1 }, u);
    shake(cam, t, 0.002);
  } },
  // 11 L5 "Pela fresta," — pela frestinha da porta: o refeitório escuro
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t, { steam: 0, mood: 1, door: 0.25, entr: 0.6 }); show(m, false);
    dolly(cam, [6.05, 2.3, -1.58], [5.9, 2.3, -1.56], [-8, 2.6, -0.2], [-8, 2.4, -0.5], u, 50);
  } },
  // 12 L5 "uma coisa comprida entrou no refeitório," — o bicho comprido entrando pela porta dupla
  { set: 'cantina', run(S, t, u, cam) {
    show(base(S, t, { steam: 0, mood: 1, door: 0.25, entr: 1 }), false);
    const c = bicho(S, t, -11.2 + 3.6 * ease(u), 3.4, R / 2, 0.12, 'walk');
    S.rim.intensity = 25; S.rim.position.set(c.root.position.x + 2.5, 5, 5.5);
    dolly(cam, [2.8, 1.4, 6.5], [2.2, 1.5, 6.0], [-8, 3.8, 3.4], [-6.5, 3.9, 3.4], u, 50);
  } },
  // 13 L5 "cheirando as cadeiras." — REVELAÇÃO: o bicho curvado cheirando os banquinhos, a cara bem perto
  { set: 'cantina', run(S, t, u, cam) {
    show(base(S, t, { steam: 0, mood: 1, door: 0.25, entr: 1 }), false);
    const c = bicho(S, t, -3.2, 3.0, R / 2 - 0.25, 0.85, 'reach'); c.head.rotation.z = Math.sin(t * 5) * 0.2; c.head.rotation.y = Math.sin(t * 3) * 0.3;
    S.rim.intensity = 30; S.rim.position.set(0.5, 4.5, 4.5);
    c.root.updateWorldMatrix(true, true); const h = new THREE.Vector3(); c.head.getWorldPosition(h);
    dolly(cam, [h.x + 3.2, h.y + 0.2, h.z + 1.6], [h.x + 2.0, h.y + 0.3, h.z + 0.9], [h.x, h.y + 0.5, h.z], [h.x, h.y + 0.5, h.z], u, 50);
    shake(cam, t, 0.004 + 0.006 * u);
  } },
  // 14 L6 "Os quatro braços nunca foram pra cozinhar..." — na despensa: os 4 braços abraçando 4 crianças
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t, { steam: 0, mood: 1, door: 0.25 }); abraco(S, t); m.glow.intensity = 1.2;
    dolly(cam, [7.1, 3.4, 2.0], [7.1, 3.2, 1.2], [7.1, 2.2, -3.8], [7.1, 2.3, -3.8], u, 52);
  } },
  // 15 L7 "Eram pra esconder" — o bicho curvado farejando a porta da despensa, de perto
  { set: 'cantina', run(S, t, u, cam) {
    show(base(S, t, { steam: 0, mood: 1, door: 0.25, entr: 1 }), false);
    const c = bicho(S, t, -0.6, -1.4, R / 2 - 0.6, 0.85, 'reach'); c.head.rotation.z = Math.sin(t * 6) * 0.15; c.head.rotation.y = Math.sin(t * 4) * 0.25;
    S.rim.intensity = 30; S.rim.position.set(4.0, 4.0, 1.5);
    c.root.updateWorldMatrix(true, true); const h = new THREE.Vector3(); c.head.getWorldPosition(h);
    dolly(cam, [h.x + 1.0, h.y + 0.4, h.z + 3.2], [h.x + 0.9, h.y + 0.5, h.z + 2.2], [h.x, h.y + 0.5, h.z], [h.x, h.y + 0.5, h.z], u, 52);
    shake(cam, t, 0.005);
  } },
  // 16 L7 "quatro de nós de uma vez." — de dentro: close no narrador, abrindo pra ela + as 4 crianças escondidas
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t, { steam: 0, mood: 1, door: 0.25 }); abraco(S, t, 'scared'); m.glow.intensity = 1.2;
    const n = S.narrator; n.root.updateWorldMatrix(true, true); const f = new THREE.Vector3(); F(n).getWorldPosition(f);
    dolly(cam, [f.x + 0.1, f.y + 0.1, f.z + 1.1], [7.1, 3.3, 1.6], [f.x, f.y, f.z], [7.1, 2.3, -3.8], u, 52);
  } },
  // 17 L8 "E é por isso que..." — de volta ao dia: as 4 panelas mexendo (emenda no gancho)
  { set: 'cantina', run(S, t, u, cam) {
    const m = base(S, t); m.stir(t); m.setFace('grin');
    dolly(cam, [0.4, 3.6, 0.2], [-1.4, 3.1, -0.9], [0.2, 2.6, -3.6], [-0.4, 2.3, -3.4], u, 50);
  } },
  // 18 (só capa) — o bicho curvado de frente, boca aberta, perto; narrador apavorado embaixo
  { set: 'cantina', run(S, t, u, cam) {
    show(base(S, t, { steam: 0, mood: 1, door: 0.25, entr: 1 }), false);
    const c = bicho(S, 1.0, -3.2, 3.0, R / 2 + 0.25, 0.85, 'reach'); c.head.rotation.z = 0.1;
    S.rim.intensity = 35; S.rim.position.set(0.5, 4.5, 5.5);
    c.root.updateWorldMatrix(true, true); const h = new THREE.Vector3(); c.head.getWorldPosition(h);
    const P = new THREE.Vector3(h.x + 3.0, h.y - 0.5, h.z + 0.6);
    cam.position.copy(P); cam.lookAt(h.x, h.y - 0.45, h.z); cam.fov = 58; cam.updateProjectionMatrix();
  } },
];
