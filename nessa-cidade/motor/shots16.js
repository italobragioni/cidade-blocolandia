// "Nessa cidade" — A voz da janela. Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
const R = Math.PI;
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
function place(c, x, y, z, ry, pose, t, face) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }

function base(S, t, { door = 0, hall = 0, win = 0 } = {}) {
  S.setDoor(door); S.hall.intensity = hall; S.winLight.intensity = win;
  show(S.narrator, false); show(S.mom, false); show(S.falsa, false);
  const f = S.falsa; f.root.scale.setScalar(1); f.stretch(0); f.glow.intensity = 0; f.setFace('doce'); f.body.rotation.set(0, 0, 0);
  S.radio.tick(t);
}
// mãe da janela (do lado de fora, atrás da grade)
function maeJanela(S, t, face = 'smile', bars = 0) {
  const m = S.mom; place(m, 1.8, 0.75, -5.75, 0, 'idle', t, face);
  m.armL.rotation.set(-1.45 + Math.sin(t * 9) * 0.08 * bars, 0, -0.15); m.armR.rotation.set(-1.45 + Math.sin(t * 9 + 1.5) * 0.08 * bars, 0, 0.15);
  m.head.rotation.z = Math.sin(t * 1.3) * 0.08;
  return m;
}
function deitado(S, t, face) { const n = S.narrator; show(n); n.pose('idle', t); n.root.position.set(-1.8, 1.15, -0.45); n.root.rotation.set(-Math.PI / 2, 0, 0); n.setFace(face); n.head.rotation.y = 0; return n; }
function sentado(S, t, face, ry = 0, maos = 0) {
  const n = S.narrator; place(n, -1.8, 1.0, -2.35, ry, 'sit', t, face);
  if (maos) { n.armL.rotation.set(-2.7, 0, -0.32); n.armR.rotation.set(-2.7, 0, 0.32); n.body.rotation.z = Math.sin(t * 40) * 0.012; }
  return n;
}
function falsaPorta(S, t, face = 'doce', x = 4.25) { const f = S.falsa; place(f, x, 0, 1.2, -R / 2, 'idle', t, face); return f; }

export const SHOTS = [
  // 0 L0 "Nessa cidade, ninguém responde" — GANCHO: rosto da mãe colado na grade da janela, de noite, sorrindo
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { win: 9 }); maeJanela(S, t, 'smile', 1);
    dolly(cam, [0.9, 2.7, -1.9], [1.4, 3.0, -3.0], [1.8, 3.0, -5.2], [1.8, 3.05, -5.2], u, 46);
  } },
  // 1 L0 "quando chamam o seu nome de noite." — o narrador sentado na cama, tapando a boca
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { win: 6 }); maeJanela(S, t, 'smile'); const n = sentado(S, t, 'scared', 0.25, 1);
    orbit(cam, F(n), { d0: 2.2, d1: 1.5, yaw: -15, yaw1: -5, pitch: 6, fov: 48, up: -0.05 }, u);
  } },
  // 2 L1 "A minha vó dorme de protetor de ouvido," — a vó dormindo com abafador amarelo de obra
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t);
    dolly(cam, [39.2, 4.2, -0.6], [38.8, 3.6, -1.4], [38.0, 1.5, -3.1], [38.0, 1.5, -3.1], u, 46);
  } },
  // 3 L1 "e o meu pai, com o rádio no último volume." — o pai dormindo na poltrona, rádio tremendo
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t); S.pai.pose('sleepchair', t);
    dolly(cam, [41.2, 2.6, 1.8], [41.5, 2.3, 0.6], [41.9, 1.7, -2.1], [41.8, 1.6, -2.1], u, 50);
  } },
  // 4 L2 "Ontem, às três da manhã," — relógio 3:00 de perto
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { win: 3 }); deitado(S, t, 'asleep');
    dolly(cam, [-3.2, 1.6, -2.1], [-3.45, 1.45, -2.6], [-4.0, 1.2, -3.55], [-4.0, 1.18, -3.55], u, 44);
  } },
  // 5 L2 "a voz da minha mãe me chamou da janela." — da cama: a silhueta na janela
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { win: 7 }); deitado(S, t, 'scared'); maeJanela(S, t, 'smile');
    dolly(cam, [-1.2, 2.5, 1.0], [-0.4, 2.7, -0.4], [1.6, 2.8, -5], [1.8, 3.0, -5], u, 50);
  } },
  // 6 L3 "Filho, abre, eu esqueci a chave." — a mãe na janela, voz doce, batendo na grade
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { win: 9 }); maeJanela(S, t, 'smile', 1);
    dolly(cam, [2.7, 2.8, -1.4], [2.3, 2.95, -2.4], [1.8, 2.95, -5.3], [1.8, 3.0, -5.3], u, 44);
  } },
  // 6b L3 "eu esqueci a chave." — de baixo: a mão dela tamborilando na grade, o sorriso lá em cima
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { win: 9 }); const m = maeJanela(S, t, 'smile', 1.5); m.head.rotation.x = 0.15;
    dolly(cam, [0.6, 1.9, -3.4], [0.9, 2.05, -3.75], [1.8, 3.05, -5.3], [1.8, 3.1, -5.3], u, 52);
  } },
  // 7 L4 "Eu não respondi." — de cima: ele deitado, olho arregalado
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { win: 6 }); const n = deitado(S, t, 'scared'); n.head.rotation.y = Math.sin(t * 25) * 0.02;
    dolly(cam, [-1.8, 3.6, -1.6], [-1.8, 2.85, -2.05], [-1.8, 1.5, -2.35], [-1.8, 1.5, -2.35], u, 48);
  } },
  // 7b L4 "Aí a minha mãe" — a maçaneta: a porta começa a abrir, luz do corredor vazando
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { door: 0.22 * ease(u), hall: 6, win: 3 });
    dolly(cam, [1.9, 2.5, 4.8], [2.4, 2.4, 4.2], [4.8, 2.0, 1.3], [4.8, 2.0, 1.2], u, 48);
  } },
  // 8 L4 "Aí a minha mãe apareceu na porta do quarto" — a porta abrindo, a mãe no corredor escuro
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { door: 0.22 + 0.78 * ease(clamp(u * 1.6)), hall: 6, win: 4 }); sentado(S, t, 'scared', R / 2 - 0.3);
    falsaPorta(S, t, 'doce', 5.3 - 0.9 * ease(clamp(u * 1.3)));
    dolly(cam, [-3.4, 2.6, 2.4], [-2.4, 2.7, 2.0], [4.6, 2.2, 1.2], [4.4, 2.3, 1.2], u, 48);
  } },
  // 9 L4 "e fez shhh." — close: a mãe da porta com o dedo na boca
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { door: 1, hall: 6, win: 2 }); const f = falsaPorta(S, t, 'shh', 4.3);
    orbit(cam, F(f), { d0: 2.2, d1: 1.6, yaw: 12, yaw1: 4, pitch: 2, fov: 48, up: -0.05 }, u);
  } },
  // 10 L5 "Só que a mãe da janela começou a chorar:" — a mãe da janela chorando
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { door: 1, hall: 4, win: 9 }); maeJanela(S, t, 'cry', 1);
    dolly(cam, [0.9, 2.9, -1.8], [1.3, 3.0, -2.8], [1.8, 3.0, -5.3], [1.8, 3.05, -5.3], u, 46);
  } },
  // 11 L5 "Corre, filho!" — ela grita sacudindo a grade
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { door: 1, hall: 4, win: 10 }); const m = maeJanela(S, t, 'shout', 3.5);
    dolly(cam, [1.8, 3.0, -2.0], [1.8, 3.05, -3.2], [1.8, 3.0, -5.3], [1.8, 3.05, -5.3], u, 46);
    shake(cam, t, 0.03);
  } },
  // 12 L5 "Essa aí não sou eu!" — ele vira devagar pra porta; a mãe da porta parada lá no fundo
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { door: 1, hall: 6, win: 4 }); const n = sentado(S, t, 'scared', 0.4 + 0.7 * ease(u)); falsaPorta(S, t, 'doce', 4.3);
    dolly(cam, [-3.5, 2.7, -1.3], [-3.2, 2.6, -1.5], [4.3, 2.2, 1.2], [4.3, 2.3, 1.2], u, 50);
  } },
  // 13 L6 "E a mãe da porta sorriu..." — devagar, a cabeça dela inclina
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { door: 1, hall: 5, win: 1 }); const f = falsaPorta(S, t, 'doce', 4.3);
    f.head.rotation.z = 0.35 * ease(u); f.head.rotation.y = 0;
    orbit(cam, F(f), { d0: 2.6, d1: 1.9, yaw: -6, yaw1: 0, pitch: 0, fov: 46, up: -0.1 }, u);
  } },
  // 14 L6 "com dente demais pra caber na boca." — REVELAÇÃO: o sorriso de monstro, ela cresce e vem pra perto
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { door: 1, hall: 7, win: 0 }); const k = ease(clamp(u * 1.4));
    const f = falsaPorta(S, t, 'monstro', 4.2 - 1.6 * k); f.root.scale.setScalar(1.2 + 0.35 * k); f.stretch(0.6 * k);
    f.armL.rotation.x = -1.2 * k; f.armR.rotation.x = -1.3 * k; f.armL.rotation.z = 0.3 * k; f.armR.rotation.z = -0.3 * k;
    f.head.rotation.z = 0.3; f.glow.intensity = 3; f.body.rotation.z = 0.08;
    f.root.updateWorldMatrix(true, true); const h = new THREE.Vector3(); f.mon.getWorldPosition(h);
    dolly(cam, [h.x - 3.0, h.y - 0.5, h.z + 0.5], [h.x - 2.0, h.y - 0.45, h.z + 0.25], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.05, h.z], u, 52);
    shake(cam, t, 0.008 + 0.012 * u);
  } },
  // 15 L7 "E é por isso que..." — ele tapando a boca no escuro (emenda no gancho)
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { door: 1, hall: 3, win: 5 }); const n = sentado(S, t, 'scared', 0.1, 1);
    orbit(cam, F(n), { d0: 1.3, d1: 1.9, yaw: 5, yaw1: 12, pitch: 4, fov: 48, up: -0.1 }, u);
  } },
  // 16 (só capa) — a mãe-monstro grande atrás do narrador apavorado
  { set: 'quartoVoz', run(S, t, u, cam) {
    base(S, t, { door: 1, hall: 7, win: 2 });
    const f = falsaPorta(S, 1.0, 'monstro', 1.6); f.root.position.z = 0.6; f.root.scale.setScalar(1.45); f.stretch(0.25); f.glow.intensity = 3;
    f.armL.rotation.x = -0.7; f.armR.rotation.x = -0.7; f.armL.rotation.z = -0.9; f.armR.rotation.z = 0.9; f.head.rotation.z = 0.15;
    const n = S.narrator; place(n, -0.5, 0, 1.25, -R / 2 - 0.15, 'shake', 1.0, 'scared');
    f.root.updateWorldMatrix(true, true); const h = new THREE.Vector3(); f.mon.getWorldPosition(h);
    cam.position.set(-4.6, 2.0, 1.6); cam.lookAt(0.8, 3.0, 1.1); cam.fov = 56; cam.updateProjectionMatrix();
  } },
];
