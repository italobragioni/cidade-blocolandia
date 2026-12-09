// "Nessa cidade" — A árvore do quintal. Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
const TX = 2.2, TZ = 0.5; // árvore no quintal

function baseQ(S, t, { day = false, rain = false } = {}) {
  for (const c of [S.narrator, S.mom, S.dad]) { show(c, false); c.root.rotation.set(0, 0, 0); c.root.position.set(0, 0, 0); c.pose('idle', t); }
  S.setDay(day); S.rain.visible = rain; if (rain) S.rain.update(t);
  const A = S.arvore; show(A.root); A.root.position.set(TX, 0, TZ); A.root.rotation.set(0, 0, 0); A.pose(t); A.glow.intensity = 0;
  S.chain.visible = true; S.loose.visible = false; S.cookies.visible = true; S.crumbs.visible = false;
  return A;
}
function baseS(S, t, { tree = 0.9 } = {}) {
  const n = S.narrator; show(n, false); n.root.rotation.set(0, 0, 0); n.root.position.set(0, 0, 0); n.pose('idle', t);
  const A = S.arvore; A.root.position.set(-1.2, 0.55, -2.4); A.root.rotation.set(0, tree, 0); A.pose(t); A.glow.intensity = 0;
  S.treeLight.intensity = 0; S.blanket.visible = true;
  return A;
}
function place(c, x, y, z, ry, pose, t, face) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }
// narrador sentado no sofá (enrolado na coberta), de frente pra -x
function sofaN(S, t, face, pose = 'sit') { place(S.narrator, 4.15, 0.92, -0.9, -Math.PI / 2, pose, t, face); }
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const V = (a) => new THREE.Vector3(...a);

export const SHOTS = [
  // 0 L0 "Nessa cidade, a árvore de Natal" — GANCHO: close na árvore acorrentada, uma bolinha começa a virar
  { set: 'quintal', run(S, t, u, cam) {
    const A = baseQ(S, t); A.pose(t, { eyes: 1.0 * ease(u), lights: 0.3, breathe: 1 });
    dolly(cam, [TX - 1.1, 1.7, TZ + 4.2], [TX - 0.55, 2.05, TZ + 3.0], [TX, 1.7, TZ], [TX + 0.1, 2.1, TZ], u, 50);
  } },
  // 1 L0 "tem que ficar do lado de fora da casa." — a casa quentinha, e a árvore sozinha lá fora
  { set: 'quintal', run(S, t, u, cam) {
    const A = baseQ(S, t); A.pose(t, { lights: 0.2 });
    dolly(cam, [6.0, 2.2, 7.5], [5.2, 2.6, 6.6], [0.5, 2.4, -2.5], [0.8, 2.5, -2.5], u, 55);
  } },
  // 2 L1 "A nossa fica no quintal," — o narrador pequenininho do lado da árvore enorme
  { set: 'quintal', run(S, t, u, cam) {
    const A = baseQ(S, t);
    place(S.narrator, -1.6, 0, 2.0, 2.17, 'idle', t, 'neutral'); S.narrator.head.rotation.x = -0.35;
    dolly(cam, [-3.6, 1.0, 4.1], [-3.2, 1.0, 3.8], [TX - 0.8, 2.4, TZ], [TX - 0.6, 2.7, TZ], u, 55);
  } },
  // 3 L1 "presa numa corrente," — close na corrente esticada até a estaca
  { set: 'quintal', run(S, t, u, cam) {
    const A = baseQ(S, t); A.pose(t, { breathe: 1.5 });
    S.chain.position.x = Math.sin(t * 9) * 0.01;
    dolly(cam, [3.0, 0.75, 3.7], [3.2, 0.6, 3.25], [3.5, 0.45, 1.7], [3.5, 0.45, 1.7], u, 48);
  } },
  // 4 L1 "e o pai só enfeita ela de luva." — o pai, morrendo de medo, pendurando bolinha com luvas
  { set: 'quintal', run(S, t, u, cam) {
    const A = baseQ(S, t);
    const d = S.dad; place(d, TX - 1.2, 0, TZ + 2.0, 0.55, 'idle', t, 'scared'); d.armR.rotation.x = -1.7 + Math.sin(t * 30) * 0.05; d.armR.rotation.z = -0.2; d.body.rotation.x = -0.08;
    orbit(cam, F(d), { d0: 3.2, d1: 2.8, yaw: -40, yaw1: -30, pitch: 4, fov: 50, up: -0.4 }, u);
  } },
  // 5 L2 "Toda noite a mãe deixa biscoito pra ela..." — a mãe agachada, pondo o prato
  { set: 'quintal', run(S, t, u, cam) {
    const A = baseQ(S, t);
    const m = S.mom; place(m, 1.9, 0, 3.7, 2.14, 'kneel', t, 'tired'); m.armL.rotation.x = -1.1; m.armR.rotation.x = -1.1;
    S.plate.position.set(3.0, 0, 2.9 + 0.5 * (1 - ease(clamp(u * 1.5))));
    dolly(cam, [4.9, 1.9, 1.4], [4.6, 1.7, 1.7], [2.6, 0.75, 3.3], [2.6, 0.7, 3.3], u, 52);
  } },
  // 5b L2 "biscoito pra ela..." — close nos biscoitos de noite, a árvore escura atrás
  { set: 'quintal', run(S, t, u, cam) {
    const A = baseQ(S, t); A.pose(t, { lights: 0.4, breathe: 1.5 });
    dolly(cam, [3.3, 0.75, 4.3], [3.15, 0.6, 3.85], [2.9, 0.15, 2.85], [2.75, 0.5, 2.5], u, 46);
  } },
  // 6 L2 "e de manhã só sobra farelo." — de dia, o prato vazio, só farelo
  { set: 'quintal', run(S, t, u, cam) {
    const A = baseQ(S, t, { day: true }); S.cookies.visible = false; S.crumbs.visible = true;
    dolly(cam, [3.2, 1.45, 4.1], [3.1, 1.15, 3.7], [3.0, 0.05, 2.9], [3.0, 0.05, 2.85], u, 45);
  } },
  // 7 L3 "Ontem choveu, eu fiquei com dó..." — chuva, o narrador triste olhando a árvore molhada
  { set: 'quintal', run(S, t, u, cam) {
    const A = baseQ(S, t, { rain: true });
    const n = S.narrator; place(n, -1.5, 0, 3.5, 2.25, 'idle', t, 'sad'); n.head.rotation.x = -0.25;
    dolly(cam, [0.1, 2.0, 2.2], [-0.2, 1.95, 2.45], [-1.5, 1.85, 3.5], [-1.5, 1.85, 3.5], u, 50);
  } },
  // 8 L3 "e arrastei ela pra sala." — na sala, ele puxando o balde da árvore, de costas
  { set: 'salaNatal', run(S, t, u, cam) {
    const A = baseS(S, t, { tree: 0 }); const k = ease(u);
    A.root.position.set(-3.2 + 2.0 * k, 0.55, -0.4 - 2.0 * k); S.bucket.position.set(A.root.position.x, 0.4, A.root.position.z);
    const n = S.narrator; place(n, A.root.position.x + 1.25, 0, A.root.position.z + 0.6, -2.2, 'walk', t * 0.6, 'determined'); n.armL.rotation.x = -1.4; n.armR.rotation.x = -1.4; n.body.rotation.x = -0.25;
    dolly(cam, [3.2, 2.6, 4.6], [2.8, 2.5, 3.6], [-2.0, 1.6, -1.0], [-0.8, 1.7, -2.0], u, 52);
  } },
  // 9 L4 "De madrugada, o pisca-pisca" — sala escura, ele dormindo no sofá, a árvore no canto
  { set: 'salaNatal', run(S, t, u, cam) {
    const A = baseS(S, t); S.bucket.position.set(-1.2, 0.4, -2.4);
    sofaN(S, t, 'asleep'); S.narrator.head.rotation.z = 0.3;
    dolly(cam, [-2.0, 3.2, 3.4], [-1.5, 3.0, 2.8], [2.8, 1.4, -1.2], [3.2, 1.4, -1.0], u, 55);
  } },
  // 10 L4 "acendeu sozinho." — o pisca-pisca acende colorido
  { set: 'salaNatal', run(S, t, u, cam) {
    const A = baseS(S, t); S.bucket.position.set(-1.2, 0.4, -2.4); A.pose(t, { lights: u > 0.15 ? 1 : 0 }); S.treeLight.intensity = u > 0.15 ? 6 : 0;
    orbit(cam, A.root, { d0: 5.6, d1: 4.7, yaw: 0, yaw1: 8, pitch: 4, fov: 52, up: 2.3 }, u);
  } },
  // 11 L5 "E as bolinhas viraram pra mim..." — close: as bolinhas giram e mostram olhos
  { set: 'salaNatal', run(S, t, u, cam) {
    const A = baseS(S, t); S.bucket.position.set(-1.2, 0.4, -2.4); A.pose(t, { lights: 1, eyes: ease(clamp(u * 1.3)) }); S.treeLight.intensity = 6;
    orbit(cam, A.root, { d0: 5.0, d1: 4.3, yaw: -5, yaw1: 5, pitch: 0, fov: 48, up: 1.9 }, u);
  } },
  // 12 L5 "e piscaram." — todos os olhos piscam juntos
  { set: 'salaNatal', run(S, t, u, cam) {
    const A = baseS(S, t); S.bucket.position.set(-1.2, 0.4, -2.4); const b = Math.max(0, Math.sin(clamp((u - 0.25) / 0.45) * Math.PI)); A.pose(t, { lights: 1, eyes: 1, blink: b }); S.treeLight.intensity = 6;
    orbit(cam, A.root, { d0: 4.0, d1: 3.6, yaw: 0, pitch: 0, fov: 45, up: 1.95 }, u);
  } },
  // 13 L6 "Ela nunca foi uma árvore." — REVELAÇÃO: boca de dentes abre, galhos avançam, enorme na câmera
  { set: 'salaNatal', run(S, t, u, cam) {
    const A = baseS(S, t); S.bucket.position.set(-1.2, 0.4, -2.4); const k = ease(u);
    A.pose(t, { lights: 1, eyes: 1, mouth: 0.3 + 0.7 * k, reach: 0.3 + 0.6 * k, lean: 0.15 + 0.25 * k, shiver: 1 }); A.glow.intensity = 5; S.treeLight.intensity = 4;
    orbit(cam, A.root, { d0: 4.6, d1: 3.0, yaw: 0, pitch: -6, pitch1: -2, fov: 60, up: 2.0 }, u);
    shake(cam, t, 0.006 + 0.01 * u);
  } },
  // 14 L6 "A corrente era pra ela não entrar." — o narrador no sofá apavorado, a árvore por cima dele
  { set: 'salaNatal', run(S, t, u, cam) {
    const A = baseS(S, t, { tree: 1.4 }); S.bucket.position.set(-1.2, 0.4, -2.4);
    A.root.position.set(-0.4 + 1.2 * ease(u), 0.55, -1.2); S.bucket.position.set(A.root.position.x, 0.4, A.root.position.z);
    A.pose(t, { lights: 1, eyes: 1, mouth: 1, reach: 0.8, lean: 0.3 }); A.glow.intensity = 5; S.treeLight.intensity = 4;
    sofaN(S, t, 'scared', 'sit'); S.narrator.root.rotation.y = -Math.PI / 2 + 0.7; S.narrator.armL.rotation.x = -2.4; S.narrator.armR.rotation.x = -2.4; S.blanket.visible = false;
    dolly(cam, [1.5, 2.6, 6.8], [1.7, 2.5, 6.4], [1.5, 2.3, -1.2], [1.7, 2.3, -1.2], u, 62);
  } },
  // 15 L7 "E é por isso que..." — de volta ao quintal: estaca vazia, corrente arrebentada; a câmera entra (emenda no gancho)
  { set: 'quintal', run(S, t, u, cam) {
    const A = baseQ(S, t); show(A.root, false); S.chain.visible = false; S.loose.visible = true; S.cookies.visible = false;
    dolly(cam, [TX - 1.4, 1.6, TZ + 4.8], [TX - 0.6, 1.4, TZ + 3.0], [TX + 1.3, 0.5, TZ + 1.6], [TX + 1.6, 0.45, TZ + 1.8], u, 50);
  } },
  // 16 (só capa) — a árvore-monstro de frente, boca aberta, e o narrador apavorado na frente
  { set: 'salaNatal', run(S, t, u, cam) {
    const A = baseS(S, t, { tree: 0 }); S.bucket.position.set(-1.2, 0.4, -2.4);
    A.pose(1.0, { lights: 1, eyes: 1, mouth: 1, reach: 0.7, lean: 0.25 }); A.glow.intensity = 5; S.treeLight.intensity = 5;
    S.blanket.visible = true;
    // narrador fica fora: a árvore sozinha rende mais na capa
    dolly(cam, [-0.7, 2.9, 7.0], [-0.7, 2.9, 7.0], [-0.9, 2.3, -1.5], [-0.9, 2.3, -1.5], u, 55);
  } },
];
