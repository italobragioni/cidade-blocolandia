// "Nessa cidade" — O amigo imaginário (o Tonho). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';
import { ghost } from './sets10.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));

function base(S, t, { dark = 0 } = {}) {
  for (const c of [S.narrator, S.mom]) { show(c, false); c.root.rotation.set(0, 0, 0); c.root.position.set(0, 0, 0); c.pose('idle', t); }
  ghost(S.narrator, 1); for (const k of ['head', 'torso', 'armL', 'armR', 'legL', 'legR']) S.narrator[k].visible = true;
  const T = S.tonho; show(T, false); T.root.rotation.set(0, 0, 0); T.root.position.set(0, 0, 0); T.root.scale.setScalar(1); T.pose(t); T.glow.intensity = 0;
  S.pT.position.set(0, S.TOP, -0.55); S.chairM.visible = true; S.pN.visible = true;
  S.sun.intensity = 2.2 * (1 - dark); S.lamp.intensity = 14 * (1 - 0.7 * dark); S.scare.intensity = 9 * dark; S.skyM.emissiveIntensity = 1.1 * (1 - 0.8 * dark);
}
function place(c, x, y, z, ry, pose, t, face) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }
function tonho(S, t, x, z, ry, opts = {}) { const T = S.tonho; show(T); T.root.position.set(x, 0, z); T.root.rotation.set(0, ry, 0); T.pose(t, opts); return T; }
const sitN = (S, t, face) => place(S.narrator, 2.55, 1.06, 0.1, -Math.PI / 2, 'sit', t, face);
const sitT = (S, t, opts = {}) => tonho(S, t, 0, -2.3, 0, { sit: 1, ...opts });
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }

export const SHOTS = [
  // 0 L0 "Nessa cidade, toda criança" — GANCHO: close no Tonho acenando, sorriso de tubarão
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    const T = tonho(S, t, 0, 2.4, 0, { wave: 1, talk: u > 0.4 ? 1 : 0 });
    orbit(cam, T.face, { d0: 2.2, d1: 3.0, yaw: -18, yaw1: 8, pitch: -6, pitch1: 0, fov: 48, up: 0.1 }, u);
  } },
  // 1 L0 "tem um amigo imaginário." — o narrador e o Tonho lado a lado, de mão dada
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    place(S.narrator, 1.15, 0, 2.6, -0.15, 'idle', t, 'smile'); S.narrator.armL.rotation.z = -0.5;
    const T = tonho(S, t, -0.55, 2.2, 0.2); T.arms[1].rotation.z = 0.5; T.arms[1].rotation.x = -0.2;
    dolly(cam, [1.6, 1.4, 9.6], [0.9, 1.9, 8.4], [0.3, 2.4, 2.4], [0.3, 2.5, 2.4], u, 52);
  } },
  // 2 L1 "O meu é o Tonho:" — o narrador apontando pra cima, o Tonho enorme atrás
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    const n = S.narrator; place(n, 1.2, 0, 2.6, -0.25, 'idle', t, 'smile'); n.armR.rotation.x = -2.6; n.armR.rotation.z = 0.25; n.head.rotation.y = -0.2;
    tonho(S, t, -0.35, 0.9, 0.15, { talk: 0 });
    dolly(cam, [1.7, 1.0, 6.2], [1.5, 1.1, 5.4], [0.9, 2.6, 1.8], [0.7, 3.0, 1.4], u, 55);
  } },
  // 3 L1 "roxo, mais alto que a porta," — o Tonho do lado da porta, a cabeça passa do batente
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    tonho(S, t, -1.5, -4.7, -0.1); S.chairM.visible = false;
    dolly(cam, [-3.3, 1.6, 2.4], [-3.4, 2.2, 1.2], [-2.4, 1.6, -5], [-2.3, 3.4, -5], u, 55);
  } },
  // 4 L1 "e com dente de tubarão." — close nos dentes abrindo
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    const T = tonho(S, t, 0, -2.6, 0, { talk: 1 });
    orbit(cam, T.face, { d0: 1.25, d1: 0.85, yaw: 12, yaw1: -6, pitch: -4, fov: 42, up: -0.28 }, u);
  } },
  // 5 L2 "Minha mãe põe prato pra ele no jantar," — a mãe servindo o pratão do Tonho
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    sitN(S, t, 'neutral');
    sitT(S, t, { talk: 1 });
    const m = S.mom; place(m, -1.9, 0, -1.75, Math.PI / 2 - 0.35, 'reach', t, 'smile');
    S.pT.position.set(-0.9 + 0.9 * ease(clamp(u * 1.4)), S.TOP, -0.55);
    dolly(cam, [3.6, 3.3, 4.6], [3.0, 3.1, 3.9], [-0.5, 2.3, -1.4], [-0.6, 2.4, -1.4], u, 52);
  } },
  // 6 L2 "e o dele vem sempre mais cheio que o meu." — pratão x pratinho, e a cara emburrada do narrador
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    sitN(S, t, 'angry'); S.narrator.head.rotation.x = 0.15;
    sitT(S, t, { lean: 0.2 });
    dolly(cam, [-0.4, 3.5, 1.4], [0.3, 3.1, 1.9], [0.0, 1.7, -0.5], [2.2, 2.05, 0.1], u, 50);
  } },
  // 7 L3 "Ontem o Tonho disse que tava" — o Tonho falando de cima, visto do ombro do narrador
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    place(S.narrator, 1.7, 0, 2.3, -Math.PI / 2, 'idle', t, 'neutral'); S.narrator.head.rotation.x = -0.35;
    const T = tonho(S, t, -0.6, 2.3, Math.PI / 2, { talk: 1, lean: 0.3 });
    dolly(cam, [3.5, 1.3, 3.5], [3.2, 1.4, 3.2], [-0.3, 3.7, 2.3], [-0.3, 3.6, 2.3], u, 55);
  } },
  // 8 L3 "grande demais pra brincar comigo." — close do narrador triste
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    const n = S.narrator; place(n, 1.7, 0, 2.3, -Math.PI / 2, 'idle', t, 'sad'); n.head.rotation.x = -0.2;
    tonho(S, t, -2.2, 1.6, Math.PI / 2 + 0.6 * ease(u));
    orbit(cam, F(n), { d0: 1.6, d1: 1.2, yaw: 28, yaw1: 18, pitch: 6, fov: 45 }, u);
  } },
  // 9 L4 "Hoje, minha mãe passou direto por mim..." — a mãe passa reto, ele acenando
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    sitT(S, t);
    const n = S.narrator; place(n, 1.3, 0, 3.6, 0.6 - 0.8 * u, 'idle', t, u > 0.55 ? 'sad' : 'smile'); n.armR.rotation.z = -(2.6 + Math.sin(t * 9) * 0.3); n.armL.rotation.z = 2.6 + Math.sin(t * 9) * 0.3;
    const m = S.mom; place(m, 4.2 - 5.4 * u, 0, 2.0, -Math.PI / 2, 'walk', t, 'smile');
    dolly(cam, [1.9, 2.2, 8.4], [1.4, 2.3, 7.4], [1.2, 2.2, 2.4], [0.7, 2.2, 2.4], u, 52);
  } },
  // 10 L4 "e deu bom dia pra ele." — a mãe abraça o Tonho
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    const T = sitT(S, t, { talk: 1 }); T.head.rotation.y = -0.5;
    const m = S.mom; place(m, -1.45, 0, -1.8, Math.PI / 2 - 0.2, 'hug', t, 'smile'); m.head.rotation.x = -0.2;
    dolly(cam, [1.4, 3.1, 3.7], [0.9, 3.0, 3.0], [-0.6, 2.8, -2.0], [-0.6, 2.9, -2.0], u, 50);
  } },
  // 11 L5 "Eu olhei pra minha mão..." — ele olha pra mão, apavorado, já meio apagado
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    const n = S.narrator; place(n, 1.6, 0, 2.2, 0.2, 'idle', t, 'scared'); n.armR.rotation.x = -1.1; n.armR.rotation.z = 0.5; n.head.rotation.x = 0.3;
    ghost(n, 0.85 - 0.1 * u);
    orbit(cam, F(n), { d0: 2.0, d1: 1.6, yaw: -38, yaw1: -28, pitch: 8, fov: 45 }, u);
  } },
  // 12 L5 "e dava pra ver a mesa através dela." — a mão transparente com a mesa atrás
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    sitT(S, t);
    const n = S.narrator; place(n, 1.4, 0, 2.3, Math.PI, 'idle', t, 'scared'); n.armR.rotation.x = -1.35 - 0.15 * u; n.armR.rotation.z = -0.25;
    for (const k of ['head', 'torso', 'armL', 'legL', 'legR']) n[k].visible = false;
    ghost(n, 0.65 - 0.4 * ease(u));
    dolly(cam, [1.45, 2.05, 2.75], [1.4, 2.0, 2.55], [0.85, 1.45, 1.2], [0.8, 1.5, 1.1], u, 55);
  } },
  // 13 L6 "O Tonho nunca foi o meu amigo imaginário." — REVELAÇÃO: o Tonho se inclina, a cara enorme na câmera
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t, { dark: 0.75 });
    const T = tonho(S, t, 0, 0, 2.2, { lean: 0.15 + 0.3 * ease(u), reach: 0.4 * ease(u) }); T.root.position.set(0, 0, 2.2); T.glow.intensity = 3;
    orbit(cam, T.face, { d0: 2.6, d1: 1.35, yaw: 4, yaw1: -4, pitch: -14, pitch1: -6, fov: 52, up: -0.05 }, u);
    shake(cam, t, 0.004 + 0.008 * u);
  } },
  // 14 L6 "Eu é que sou o dele." — o narrador sumindo, chorando, o Tonho por cima dele
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t, { dark: 0.75 });
    const n = S.narrator; place(n, 0.55, 0, 3.4, 0, 'idle', t, 'cry');
    ghost(n, 0.5 - 0.3 * u);
    const T = tonho(S, t, -0.25, 1.9, 0, { lean: 0.4, reach: 0.5 }); T.glow.intensity = 3;
    dolly(cam, [0.8, 1.7, 7.6], [0.75, 1.9, 6.9], [0.35, 2.9, 2.8], [0.3, 3.1, 2.6], u, 58);
  } },
  // 15 L7 "E é por isso que..." — o Tonho sozinho na mesa, a cadeira vazia; a câmera entra no rosto dele (emenda no gancho)
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t);
    const T = sitT(S, t, { talk: u > 0.6 ? 1 : 0 });
    dolly(cam, [2.6, 3.5, 4.6], [0.35, 3.55, 0.1], [0.4, 2.2, -0.8], [0, 3.2, -2.0], u, 50);
  } },
  // 16 (só capa) — o Tonho enorme atrás e o narrador apavorado na frente
  { set: 'salaJantar', run(S, t, u, cam) {
    base(S, t, { dark: 0.6 });
    const n = S.narrator; place(n, 0.85, 0, 3.4, -0.15, 'idle', t, 'scared'); ghost(n, 0.85);
    const T = tonho(S, t, -0.3, 1.7, 0.1, { lean: 0.35, reach: 0.45 }); T.glow.intensity = 3; T.mouth(true);
    dolly(cam, [0.7, 2.2, 8.4], [0.7, 2.2, 8.4], [0.25, 4.1, 2.2], [0.25, 4.1, 2.2], u, 58);
  } },
];
