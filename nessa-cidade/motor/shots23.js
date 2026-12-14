// "Nessa cidade" — toda geladeira tem cadeado (o pai de madrugada). Cortes a cada ~1–2,2s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease } from './shots.js';

const clamp = (x) => Math.max(0, Math.min(1, x));
const wp = (o) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new THREE.Vector3()); };
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const X0 = 30;
function darkRoom(S) { S.hemi.intensity = 0.3; S.hemi.color.set(0x4a5aa0); S.key.intensity = 0; S.qLamp.intensity = 0; S.qMoon.intensity = 10; S.scene.background.set(0x03040a); }
// pai-monstro em pé de frente pra geladeira (olhando -z)
function monsterAt(S, t, x, z, k, lean = 0.15) {
  S.monster(k, t); const d = S.dad; d.root.position.set(x, 0, z); d.root.rotation.set(0, Math.PI, 0);
  d.pose('idle', t); d.body.rotation.x = lean; d.head.rotation.x = -0.1; d.armL.rotation.x = -0.5; d.armR.rotation.x = -0.5; d.armL.rotation.z = -0.85; d.armR.rotation.z = 0.85;
  S.eyeGlow(1);
}

export const SHOTS = [
  // 0 L0 "Nessa cidade," — GANCHO: close do cadeado balançando na porta da geladeira
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.lock.g.rotation.z = Math.sin(t * 4) * 0.28;
    dolly(cam, [3.05, 2.35, -1.75], [2.75, 2.1, -2.2], [2.45, 1.95, -3.05], [2.45, 1.95, -3.05], u, 45);
  } },
  // 1 L0 "toda geladeira tem cadeado." — a geladeira inteira, trancada
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t);
    dolly(cam, [-0.8, 2.6, 3.4], [0.2, 2.4, 1.6], [1.6, 2.0, -3.5], [1.7, 2.0, -3.5], u, 50);
  } },
  // 2 L1 "A minha mãe dorme" — a mãe dormindo
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.momInBed(t); S.qLamp.intensity = 3;
    dolly(cam, [X0 + 2.6, 3.6, 1.6], [X0 + 2.0, 3.2, 0.7], [X0, 1.3, -0.6], [X0, 1.35, -0.7], u, 50);
  } },
  // 3 L1 "com a chave pendurada no pescoço." — close: a chave subindo e descendo com a respiração
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.momInBed(t); S.qLamp.intensity = 3;
    S.mkey.g.position.z = 0.32 + Math.sin(t * 2.2) * 0.03;
    dolly(cam, [X0 + 0.9, 2.5, 0.6], [X0 + 0.55, 2.15, 0.2], [X0, 1.5, -0.3], [X0, 1.5, -0.35], u, 45);
  } },
  // 4 L2 "Eu achava que era" — eu, com cara de esperto, olhando pra geladeira
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t);
    const n = S.narrator; n.root.visible = true; n.root.position.set(-0.6, 0, -1.0); n.root.rotation.set(0, 0.5, 0); n.pose('idle', t); n.head.rotation.y = 0.35; n.setFace('smile');
    orbit(cam, n.facePlane, { d0: 2.8, d1: 2.2, yaw: -20, yaw1: -8, pitch: 6, up: -0.2, fov: 48 }, u);
  } },
  // 5 L2 "pro meu pai não roubar o pudim." — o pai tentando abrir o cadeado com a colher, a mãe brava
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t);
    const d = S.dad; d.root.visible = true; d.root.position.set(3.35, 0, -2.75); d.root.rotation.set(0, -Math.PI / 2, 0); d.pose('reach', t); d.setFace('sad'); S.spoon.visible = true;
    d.armR.rotation.x = -1.45 + Math.sin(t * 14) * 0.12; d.armL.rotation.x = -1.2;
    S.lock.g.rotation.z = Math.sin(t * 14) * 0.15;
    const m = S.mom; m.root.visible = true; m.root.position.set(4.6, 0, -1.3); m.root.rotation.set(0, -2.2, 0); m.pose('idle', t); m.setFace('angry'); m.armL.rotation.set(-1.3, 0, 0.9); m.armR.rotation.set(-1.3, 0, -0.9);
    dolly(cam, [0.4, 2.9, 2.6], [0.8, 2.8, 2.0], [3.4, 2.1, -2.0], [3.5, 2.1, -2.0], u, 55);
  } },
  // 6 L3 "Ontem, de madrugada," — no escuro, eu chegando de fininho na cama da mãe
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.momInBed(t); darkRoom(S);
    const n = S.narrator; n.root.visible = true; n.root.position.set(X0 + 2.3 - 0.6 * u, 0, -0.45); n.root.rotation.set(0, -Math.PI / 2, 0); n.pose('walk', t * 0.45); n.setFace('determined');
    dolly(cam, [X0 - 0.6, 3.3, 3.4], [X0 - 0.2, 3.1, 2.7], [X0 + 1.4, 1.5, -0.6], [X0 + 1.2, 1.5, -0.6], u, 52);
  } },
  // 7 L3 "eu peguei a chave" — close: a chave saindo do pescoço da mãe
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.momInBed(t); darkRoom(S);
    const n = S.narrator; n.root.visible = true; n.root.position.set(X0 + 1.55, 0, -0.35); n.root.rotation.set(0, -Math.PI / 2, 0); n.pose('reach', t); n.armL.rotation.x = -1.9; n.armR.rotation.x = -1.9; n.setFace('determined');
    const k = ease(clamp((u - 0.2) / 0.6));
    S.mkey.g.position.z = 0.32 + 0.55 * k; S.mkey.g.position.y = 1.72 + 0.1 * k; S.mkey.g.rotation.x = -0.8 * k;
    dolly(cam, [X0 - 1.0, 2.5, 0.7], [X0 - 0.8, 2.4, 0.45], [X0 + 0.2, 1.65, -0.4], [X0 + 0.25, 1.8, -0.4], u, 48);
  } },
  // 8 L3 "e abri a geladeira." — por cima do meu ombro: a porta abre e a luz sai
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.dark(t); S.floorLock.g.visible = true;
    const n = S.narrator; n.root.visible = true; n.root.position.set(1.9, 0, -1.3); n.root.rotation.set(0, Math.PI, 0); n.pose('reach', t); n.setFace('neutral');
    S.open(ease(clamp((u - 0.1) / 0.7)), t);
    dolly(cam, [3.5, 2.7, 0.7], [3.25, 2.55, 0.1], [1.5, 1.9, -3.5], [1.5, 2.0, -3.5], u, 52);
  } },
  // 9 L4 "A luzinha acendeu..." — de dentro da geladeira: o pudim e a minha cara na luz
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.dark(t); S.open(1, t); S.floorLock.g.visible = true;
    const n = S.narrator; n.root.visible = true; n.root.position.set(1.75, 0, -1.6); n.root.rotation.set(0, Math.PI, 0); n.pose('reach', t); n.armL.rotation.x = -1.2; n.armR.rotation.x = -1.2; n.setFace('smile');
    dolly(cam, [2.08, 2.25, -4.1], [2.05, 2.2, -3.85], [1.75, 1.9, -1.6], [1.75, 1.95, -1.6], u, 50);
  } },
  // 10 L4 "e alguém respirou atrás de mim." — eu congelado... e dois olhos vermelhos atrás de mim
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.dark(t); S.open(1, t);
    const n = S.narrator; n.root.visible = true; n.root.position.set(1.75, 0, -1.6); n.root.rotation.set(0, Math.PI, 0); n.pose('idle', t); n.setFace('scared');
    monsterAt(S, t, 1.55, 0.6, 0, 0.2 + 0.1 * u); S.mouth.visible = false; S.red.intensity = 2 + 2 * u;
    dolly(cam, [1.85, 2.05, -3.2], [1.85, 2.05, -2.85], [1.7, 2.5, -0.5], [1.7, 2.55, -0.5], u, 52);
    shake(cam, t, 0.003);
  } },
  // 11 L5 "Era o meu pai," — REVELAÇÃO: eu viro, câmera baixa: o pai gigante na luz da geladeira
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.dark(t); S.open(1, t);
    const n = S.narrator; n.root.visible = true; n.root.position.set(2.75, 0, -1.1); n.root.rotation.set(0, -0.4, 0); n.pose('scared', t); n.setFace('scared');
    monsterAt(S, t, 1.55, 0.3, 0.3 + 0.2 * u, 0.25);
    const f = wp(S.dad.facePlane);
    dolly(cam, [1.2, 1.1, -2.9], [1.3, 1.35, -2.5], [f.x, f.y - 0.7, f.z], [f.x, f.y - 0.4, f.z], u, 58);
    shake(cam, t, 0.004 + 0.006 * u);
  } },
  // 12 L5 "de olho vermelho," — close dos olhos vermelhos
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.dark(t); S.open(1, t);
    monsterAt(S, t, 1.55, 0.3, 0.5, 0.25);
    const f = wp(S.dad.facePlane); f.y += 0.12;
    dolly(cam, [f.x + 0.1, f.y - 0.05, f.z - 1.5], [f.x, f.y, f.z - 1.05], [f.x, f.y, f.z], [f.x, f.y, f.z], u, 48);
    shake(cam, t, 0.005);
  } },
  // 13 L5 "com a boca aberta até a barriga." — a boca abrindo do queixo até a barriga
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.dark(t); S.open(1, t);
    monsterAt(S, t, 1.55, 0.3, 0.35 + 0.65 * ease(clamp(u / 0.7)), 0.2);
    dolly(cam, [1.6, 2.5, -3.0], [1.6, 2.55, -2.5], [1.55, 2.55, 0.3], [1.55, 2.6, 0.3], u, 60);
    shake(cam, t, 0.006 + 0.008 * u);
  } },
  // 14 L6 "O cadeado nunca foi pelo pudim..." — o cadeado aberto no chão, na luz da geladeira
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.dark(t); S.open(1, t); S.floorLock.g.visible = true;
    dolly(cam, [0.0, 1.2, 0.2], [0.3, 0.95, -0.3], [1.1, 0.12, -1.4], [1.1, 0.14, -1.45], u, 48);
  } },
  // 15 L6 "era pra ele esquecer que tem fome." — de lado: o pai se curvando por cima de mim
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.dark(t); S.open(1, t);
    const n = S.narrator; n.root.visible = true; n.root.position.set(2.3, 0, -1.2); n.root.rotation.set(0, 0.6, 0); n.pose('scared', t); n.setFace('cry');
    monsterAt(S, t, 1.4, 0.3, 0.7, 0.1 + 0.1 * ease(u));
    dolly(cam, [1.2, 2.2, -3.05], [1.3, 2.3, -2.75], [1.8, 2.4, 0.1], [1.8, 2.5, 0.1], u, 62);
  } },
  // 16 L7 "E agora ele lembrou." — o meu ponto de vista: ele desce a boca em cima de mim
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.dark(t); S.open(1, t);
    monsterAt(S, t, 1.75, 0.1, 0.7 + 0.3 * u, 0.3 + 0.35 * ease(u));
    const f = wp(S.dad.facePlane);
    dolly(cam, [1.85, 1.9, -3.0], [1.85, 1.85, -2.6], [f.x, f.y - 0.25, f.z], [f.x, f.y - 0.35, f.z], u, 62);
    shake(cam, t, 0.006 + 0.014 * u);
  } },
  // 17 L8 "E é por isso que..." — de dia: o cadeado fechando de novo (emenda no começo)
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.lock.shackle.position.y = 0.18 * (1 - ease(clamp(u / 0.5))); S.lock.g.rotation.z = Math.sin(t * 6) * 0.15 * u;
    dolly(cam, [3.2, 2.5, -1.5], [2.9, 2.25, -1.95], [2.45, 2.0, -3.05], [2.45, 1.97, -3.05], u, 45);
  } },
  // 18 (só capa) — o pai-monstro gigante de boca aberta atrás de mim, eu apavorado
  { set: 'cozinhaCadeado', run(S, t, u, cam) {
    S.reset(t); S.dark(t); S.open(1, t);
    const n = S.narrator; n.root.visible = true; n.root.position.set(2.2, 0, -1.25); n.root.rotation.set(0, Math.PI + 0.25, 0); n.pose('idle', t); n.setFace('scared');
    monsterAt(S, t, 1.3, 0.7, 1, 0.3);
    dolly(cam, [1.75, 2.45, -3.4], [1.75, 2.45, -3.4], [1.6, 2.85, 0], [1.6, 2.85, 0], u, 64);
  } },
];
