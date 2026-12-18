// "Nessa cidade" — ninguém compra do carro do ovo. Cortes a cada ~1–2,4s, final em loop.
import * as THREE from 'three';
import { dolly, ease } from './shots.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x) => Math.max(0, Math.min(1, x));
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const R = (run) => ({ set: 'ruaOvo', run }), Q = (run) => ({ set: 'quartoOvo', run });
const blink = (u, a = 0.15, b = 0.4) => ease(cl((u - a) / (b - a)));
const hook = (S, t, u, cam, eu) => {
  S.reset(t); const z = -14 + 2.5 * u; S.van.position.set(0, 0, z); S.van.top.visible = S.van.topB.visible = false;
  const h = S.hero; h.crack.visible = true; h.eye.open(eu ? 1 : blink(u, 0.12, 0.38)); h.eye.look.rotation.y = eu ? Math.sin(t * 3) * 0.3 : Math.sin(u * 7) * 0.45;
  if (eu) { const n = S.put(S.narrator, 0.1, z - 0.55, 0, 'cry', ['idle', t]); n.root.position.y = 1.76; n.armL.rotation.x = n.armR.rotation.x = -2.0; }
  dolly(cam, [0.35, 3.85, z + 3.5], [0.15, 3.65, z + 2.95], [0.05, 3.2, z + 1.4], [0.02, 3.2, z + 1.4], u, 50);
};

export const SHOTS = [
  // 0 "Nessa cidade," — GANCHO: em cima do carro, um ovo abre o olho
  R((S, t, u, cam) => hook(S, t, u, cam, false)),
  // 1 "ninguém compra do carro do ovo." — o carro vindo e a criançada correndo pra longe
  R((S, t, u, cam) => {
    S.reset(t); S.van.position.set(0, 0, -4.5 + 3.2 * u); [[-1.05, 2.5], [0.15, 1.6], [1.3, 2.4]].forEach(([x, z], i) => { S.put(S.kids[i], x, z + 2.2 * u, 0, ['scared', 'shout', 'scared'][i], ['run', t + i * 0.2]); S.kids[i].armL.rotation.x = S.kids[i].armR.rotation.x = -2.7; });
    dolly(cam, [0.5, 3.5, 9.6], [0.3, 3.7, 10.2], [0, 1.9, 0], [0, 1.9, 0], u, 52);
  }),
  // 2 "Ele passa todo dia às seis," — de lado, no pôr do sol, com a placa de preço
  R((S, t, u, cam) => {
    S.reset(t); S.van.position.set(0, 0, -5.5 + 4.5 * u); S.van.rotation.y = 0.15; const z = S.van.position.z;
    dolly(cam, [4.9, 1.3, z + 5.6], [4.6, 1.4, z + 5.0], [0.3, 1.85, z + 0.2], [0.3, 1.85, z + 0.2], u, 52);
  }),
  // 3 "e todo mundo fecha a janela." — o prédio inteiro batendo a janela, uma por uma
  R((S, t, u, cam) => {
    S.reset(t); S.wins.forEach(({ w, ch }, i) => { const k = ease(cl((u - 0.08 - [0, 2, 1, 4, 3, 5][i] * 0.11) / 0.14)); w.shut(k); ch.setFace('scared'); ch.pose('reach', t); ch.head.rotation.y = Math.sin(t * 2 + i) * 0.3; });
    dolly(cam, [60.6, 4.2, 12.5], [60.2, 4.6, 11.4], [60, 4.6, 0], [60, 4.6, 0], u, 46);
  }),
  // 4 "A minha vó até desliga a luz" — a vó puxando a cordinha: clic
  R((S, t, u, cam) => {
    S.reset(t); const off = u > 0.62; const n = S.vovo; n.root.position.set(-0.1, 0, -0.8); n.root.rotation.y = 0.15; n.pose('idle', t); n.setFace('scared'); const k = ease(cl(u / 0.35)); n.armR.rotation.set(-2.9 * k + (u > 0.5 && u < 0.75 ? 0.25 : 0), 0, 0.15);
    S.bulbM.emissiveIntensity = off ? 0 : 2.2; S.pt.position.set(90.4, 2.5, 0.6); S.pt.intensity = off ? 0 : 5; if (off) { S.hemi.intensity = 0.28; S.sun.intensity = 0.22; S.hemi.color.set(0x8090ff); S.sun.color.set(0x90a0ff); }
    dolly(cam, [90.4, 2.2, 5.2], [90.15, 2.1, 4.5], [90, 2.0, 0], [90, 2.0, 0], u, 46);
  }),
  // 5 "e finge que viajou." — placa VIAJEI! na janela e a vó se abaixando atrás dela
  R((S, t, u, cam) => {
    S.reset(t); S.hemi.intensity = 0.8; S.sun.intensity = 1.0; S.hemi.color.set(0xa8a8ff); S.sun.color.set(0xffc8e0); S.bulbM.emissiveIntensity = 0; const n = S.vovo; n.root.position.set(0.05, -0.15 - 0.5 * ease(cl((u - 0.3) / 0.5)), -0.5); n.root.rotation.y = 0; n.pose('idle', t); n.setFace('grandma'); n.head.rotation.y = Math.sin(t * 5) * 0.5 * (u < 0.6 ? 1 : 0.3);
    S.viajei.visible = true; S.viajei.position.set(0, 0.62, 0.45); S.viajei.rotation.z = Math.sin(t * 5) * 0.08 - 0.05; S.pt.position.set(90.5, 2.6, 2.2); S.pt.intensity = 5;
    dolly(cam, [89.8, 1.75, 4.6], [89.9, 1.65, 3.9], [90, 1.5, 0], [90, 1.45, 0], u, 48);
  }),
  // 6 "Mas trinta ovos por um real?" — eu de moeda na mão, olho brilhando, do lado da placa
  R((S, t, u, cam) => {
    S.reset(t); S.van.drive(t, 0.4); const n = S.put(S.narrator, 2.75, 1.0, 0.35, u < 0.5 ? 'neutral' : 'laugh', ['idle', t]); n.head.rotation.y = u < 0.45 ? -0.7 : -0.15; n.armR.rotation.set(-2.3, 0, -0.25); S.coin.visible = true; S.coin.position.set(3.45, 2.2 + 0.05 * Math.sin(t * 8), 1.95); S.coin.rotation.z = t * 5; 
    dolly(cam, [3.9, 1.75, 5.6], [3.6, 1.75, 4.7], [2.1, 1.55, 0.6], [2.2, 1.6, 0.6], u, 50);
  }),
  // 7 "Eu comprei." — do buraco preto do carro sai um braço de penas com garras entregando a cartela
  R((S, t, u, cam) => {
    S.reset(t); S.van.drive(t, 0.3); const k = ease(cl(u / 0.45)); const n = S.put(S.narrator, 3.2, -0.6, -0.45, 'scared', ['idle', t]); n.armL.rotation.set(-1.4, 0, 0.1); n.armR.rotation.set(-1.4, 0, -0.1); n.head.rotation.y = -0.2;
    const x = 1.25 + 1.0 * k; S.hand.root.visible = S.arm.visible = S.claw.visible = true; S.hand.root.position.set(x + 0.6, 1.35, 0.5); S.hand.root.rotation.y = Math.PI / 2; S.claw.position.set(x - 0.1, 1.72, 0.5); S.arm.userData.to(V(0.4, 2.2, 0.3), V(x - 0.1, 1.74, 0.5));
    dolly(cam, [3.2, 2.6, 5.4], [3.0, 2.6, 4.8], [2.45, 1.7, 0.4], [2.45, 1.75, 0.4], u, 50);
  }),
  // 8 "De madrugada, a caixa tava quente..." — a cartela soltando fumaça do lado da minha cama
  Q((S, t, u, cam) => {
    S.reset(t); S.box(t, -0.75, -1.2); S.breathe(t, 0.03); const n = S.put(S.narrator, -2.6, -2.5, 0.55, u < 0.45 ? 'sleepy' : 'scared', ['sit', t]); n.root.position.y = 1.0; n.head.rotation.y = 0.35; S.key.position.set(-1.5, 3.5, 2.5); S.key.intensity = 4;
    dolly(cam, [0.5, 2.9, 3.6], [0.2, 2.7, 2.7], [-1.5, 1.45, -1.7], [-1.45, 1.5, -1.7], u, 50);
  }),
  // 9 "e os ovos tavam respirando." — close: eles incham, racham e abrem os olhos
  Q((S, t, u, cam) => {
    S.reset(t); S.box(t, 0, 0.5); S.breathe(t, 0.1); [12, 16, 18, 22, 8, 20, 24].forEach((i, j) => { const e = S.tray.eggs[i]; const k = cl((u - 0.3 - j * 0.07) / 0.15); e.crack.visible = u > 0.15 + j * 0.05; e.eye.open(ease(k)); e.eye.look.rotation.y = Math.sin(t * 4 + j) * 0.3; e.rotation.x = -0.35; });
    S.key.position.set(0.6, 2.8, 2.2); S.key.intensity = 3; dolly(cam, [0.35, 2.3, 2.2], [0.1, 2.0, 1.85], [0, 1.28, 0.55], [0, 1.28, 0.65], u, 46);
  }),
  // 10 "Aí o carro parou" — de noite, os faróis vindo pra cima e freando
  R((S, t, u, cam) => {
    S.reset(t); S.night(); const k = ease(cl(u / 0.7)); S.van.position.set(0, 0, -9 + 8 * k); S.van.drive(t * (1 - k * 0.5), 1 - k * 0.8); S.van.b.rotation.x = 0.06 * Math.sin(cl((u - 0.55) / 0.45) * Math.PI); S.beam.position.set(0, 1.3, S.van.position.z + 4.2); S.beam.intensity = 14;
    dolly(cam, [0.9, 1.0, 5.6], [0.6, 1.1, 5.4], [0, 1.9, 0], [0, 1.85, 0], u, 52); shake(cam, t, 0.01);
  }),
  // 11 "na minha porta." — eu na cama, luz do farol varrendo a cara
  Q((S, t, u, cam) => {
    S.reset(t); const n = S.put(S.narrator, -2.5, -2.2, 0.3, 'scared', ['sit', t]); n.root.position.y = 1.0; n.head.rotation.y = 0.7 * ease(cl(u / 0.5)); n.armL.rotation.x = n.armR.rotation.x = -2.2; S.box(t, -0.75, -2.2, 0.6); S.breathe(t, 0.08); S.key.position.set(2.5 - 2.5 * u, 2.5, -1.2); S.key.color.set(0xfff0b0); S.key.intensity = 12;
    dolly(cam, [-1.5, 2.2, 2.2], [-1.6, 2.2, 1.3], [-2.2, 1.95, -2.2], [-2.2, 2.0, -2.2], u, 48);
  }),
  // 12 "Eu olhei pela janela..." — de fora: minha cara na janela
  Q((S, t, u, cam) => {
    S.reset(t); S.van.visible = false; const n = S.put(S.narrator, 1.8, -3.35, Math.PI, 'scared', ['idle', t]); n.root.position.y = 0.6; n.armL.rotation.x = n.armR.rotation.x = -2.3; n.head.rotation.y = Math.sin(t * 2.5) * 0.35; S.key.position.set(1.0, 3.2, -6.2); S.key.color.set(0xfff0d0); S.key.intensity = 8;
    dolly(cam, [2.6, 2.7, -8.2], [2.1, 2.6, -6.6], [1.8, 2.5, -4], [1.8, 2.5, -4], u, 46);
  }),
  // 13 "e quem dirigia" — o para-brisa preto: dois olhos enormes se abrem
  R((S, t, u, cam) => {
    S.reset(t); S.night(); S.van.position.set(0, 0, 0); S.van.drive(t, 0.15); S.beam.position.set(0, 1.2, 4); S.beam.intensity = 5; S.pt.position.set(0.5, 3.4, 4); S.pt.intensity = 3; S.eyes.forEach((e, i) => { e.open(blink(u, 0.15 + i * 0.12, 0.35 + i * 0.12)); e.look.rotation.y = Math.sin(t * 2) * 0.25; e.look.rotation.x = -0.2 * u; });
    dolly(cam, [0.4, 2.0, 6.0], [0.15, 2.1, 4.9], [0, 2.0, 2], [0, 2.1, 2], u, 46); shake(cam, t, 0.008);
  }),
  // 14 "era a mãe deles." — REVELAÇÃO: a Dona Choca sobe na frente da janela, gigante
  Q((S, t, u, cam) => {
    S.reset(t); const k = ease(cl(u / 0.4)); S.choca(t, { h: V(2.0, -0.4 + 3.2 * k, -6.0 + 0.9 * u), s: 1.5, look: V(1.5, 2.0, 3), open: ease(cl((u - 0.45) / 0.3)) * 0.8, tilt: 0.12 });
    const n = S.put(S.narrator, 0.95, -2.3, Math.PI - 0.15, 'scared', ['shake', t]); n.root.position.x -= 0.15; S.key.position.set(2.6, 3.8, -2.4); S.key.color.set(0xfff0e0); S.key.intensity = 14;
    dolly(cam, [1.9, 1.9, 2.6], [1.8, 2.0, 1.7], [1.8, 2.45, -4], [1.8, 2.5, -4], u, 54); shake(cam, t, 0.012);
  }),
  // 15 "Ela nunca vendeu ovo..." — ela enfia a cabeça pela janela, eu na frente morrendo de medo
  Q((S, t, u, cam) => {
    S.reset(t); S.choca(t, { h: V(1.95, 3.0, -3.9 + 1.2 * ease(u)), s: 1.35, look: V(1.1, 1.8, 3), open: 0.35 + 0.35 * Math.abs(Math.sin(t * 6)), tilt: -0.1 }); S.put(S.narrator, 0.85, 0.1, 0.15, 'scared', ['shake', t]); S.key.position.set(2.6, 3.2, 2.4); S.key.color.set(0xfff0e0); S.key.intensity = 12;
    dolly(cam, [1.7, 1.9, 5.6], [1.7, 1.95, 4.7], [1.7, 2.15, -1], [1.7, 2.2, -1], u, 50); S.back.visible = false;
  }),
  // 16 "ela procurava uma babá." — eu de mamadeira, pintinho-monstro em cima de mim, e a mãe sorrindo atrás
  Q((S, t, u, cam) => {
    S.reset(t); S.back.visible = false; S.choca(t, { h: V(2.35, 3.35, -3.1), s: 1.35, look: V(1.5, 1.9, 4), open: 0.12, tilt: 0.1 }); const n = S.put(S.narrator, 1.25, 0.6, 0, 'cry', ['idle', t]); n.armR.rotation.set(-1.7, 0, -0.1); n.armL.rotation.set(-0.5, 0, -0.5); S.mama.visible = true; S.mama.position.set(1.8, 1.75, 1.6); S.mama.rotation.set(0.5, 0, 0.5 + Math.sin(t * 8) * 0.2);
    S.pinto(0, 1.25, 2.42, 0.6, 0, t); S.pinto(1, 0.5, 1.55, 0.65, 0.3, t).scale.setScalar(0.8); S.pinto(2, 2.65, 0, 1.6, -0.3, t); S.pinto(3, 0.75, 0, 1.7, 0.3, t); S.pinto(4, 1.75, 0, 2.2, 0, t); S.pinto(5, 2.95, 0.0, 0.4, -0.2, t); S.pinto(6, 0.2, 0, 0.6, 0.2, t);
    S.key.position.set(2.6, 3.4, 3.8); S.key.color.set(0xfff0e0); S.key.intensity = 14; dolly(cam, [1.7, 2.0, 6.3], [1.7, 2.0, 5.5], [1.7, 1.95, 0], [1.7, 2.0, 0], u, 50);
  }),
  // 17 "E é por isso que..." — os mesmos ovos no teto do carro, agora comigo sentado junto (emenda no gancho)
  R((S, t, u, cam) => hook(S, t, u, cam, true)),
  // 18 (só capa)
  Q((S, t, u, cam) => {
    S.reset(t); S.back.visible = false; S.choca(0.3, { h: V(1.95, 2.3, -2.6), s: 1.5, look: V(1.6, 1.9, 4), open: 0.6, tilt: 0.1 }); const n = S.put(S.narrator, 1.12, 1.5, 0.15, 'scared', ['idle', 0]); n.root.position.y = -0.95; n.armL.rotation.set(-2.5, 0, 0.1); n.armR.rotation.set(-2.5, 0, -0.1); S.key.position.set(2.8, 3.2, 3.2); S.key.color.set(0xfff0e0); S.key.intensity = 12;
    S.pinto(0, 2.35, 0.15, 2.0, -0.2, 0).scale.setScalar(1.1);
    dolly(cam, [1.7, 1.9, 5.4], [1.7, 1.9, 5.4], [1.7, 2.35, -1], [1.7, 2.35, -1], u, 50);
  }),
];
