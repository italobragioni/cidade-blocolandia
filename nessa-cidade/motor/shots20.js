// "Nessa cidade" — o sétimo degrau (a escada é a boca do Porão). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, ease, show } from './shots.js';
import { stepY, stepZ } from './sets18.js';

const clamp = (x) => Math.max(0, Math.min(1, x));
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const wp = (o) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new THREE.Vector3()); };
const Y7 = stepY(7), Z7 = stepZ(7);
// personagem num degrau (frente = descendo, -z)
function onStep(c, i, down = true, dy = 0) { c.root.position.set(0, stepY(i) + dy, stepZ(i)); c.root.rotation.set(0, down ? Math.PI : 0, 0); }
// pulo de um degrau a outro (k 0..1), com as pernas encolhidas no ar
function jump(c, a, b, k, t, x = 0) {
  const e = ease(k);
  const y = stepY(a) + (stepY(b) - stepY(a)) * e + Math.sin(Math.PI * clamp(k)) * 0.9;
  const z = stepZ(a) + (stepZ(b) - stepZ(a)) * e;
  c.root.position.set(x, y, z);
  const air = Math.sin(Math.PI * clamp(k));
  c.legL.rotation.x = -0.9 * air; c.legR.rotation.x = -0.5 * air;
  c.armL.rotation.x = -1.2 * air;
}
const breath = (t) => 0.5 + 0.5 * Math.sin(t * 2.6);

export const SHOTS = [
  // 0 L0 "Nessa cidade, ninguém pisa no" — GANCHO: close baixo no sétimo degrau, que RESPIRA e pinga baba
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.seventh({ breath: 1.8 * breath(t * 1.4), pinkK: 0.7, wet: 0.9 });
    const d = S.drool; d.visible = true; const ph = (t * 0.9) % 1; S.strand.scale.y = 0.05 + ph * 0.5; S.strand.position.y = -S.strand.scale.y / 2; S.drop.position.y = -S.strand.scale.y;
    d.position.set(0.3, Y7 - 0.02, Z7 - 0.34);
    dolly(cam, [0.8, Y7 + 1.5, Z7 - 2.6], [0.45, Y7 + 1.0, Z7 - 1.6], [0.0, Y7 - 0.1, Z7 + 0.2], [0.1, Y7, Z7], u, 50);
  } },
  // 1 L0 "sétimo degrau da escada." — do alto do corredor: a escada descendo pro porão escuro
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.seventh({ breath: 0.5 * breath(t), pinkK: 0.35 });
    dolly(cam, [0.4, 3.0, 3.6], [0.1, 2.6, 1.6], [0, -1.6, -4.5], [0, -2.4, -5.5], u, 50);
  } },
  // 2 L1 "Minha vó pula ele de bengala," — a vó pulando o degrau 7 de bengala (de lado)
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t);
    const v = S.vo; show(v); v.pose('idle', t); onStep(v, 6); v.setFace('determined');
    const k = clamp((u - 0.2) / 0.55); jump(v, 6, 8, k, t, -0.3); v.armR.rotation.x = -0.6 - 0.6 * Math.sin(Math.PI * k);
    dolly(cam, [0.7, Y7 + 0.5, Z7 - 5.0], [0.6, Y7 + 0.45, Z7 - 4.5], [-0.3, Y7 + 1.7, Z7], [-0.3, Y7 + 1.4, Z7 - 0.4], u, 58);
  } },
  // 3 L1 "e o meu pai pula carregando as compras." — o pai subindo, pulando o 7 com as sacolas
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t);
    const p = S.pai; show(p); p.pose('idle', t); p.root.rotation.set(0, 0, 0); p.setFace('determined');
    const k = clamp((u - 0.15) / 0.6); jump(p, 8, 6, k, t, 0.2); p.armL.rotation.x = -0.3; p.armR.rotation.x = -0.3;
    p.bags.forEach((b, i) => b.rotation.x = Math.sin(Math.PI * k) * 0.5);
    dolly(cam, [0.4, 2.6, 2.0], [0.35, 2.3, 1.2], [0.2, Y7 + 1.0, Z7 - 0.5], [0.2, Y7 + 1.4, Z7], u, 52);
  } },
  // 4 L2 "Eu achava frescura..." — eu no topo da escada, revirando os olhos (close)
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t);
    const n = S.narrator; show(n); n.pose('idle', t); n.root.position.set(0, 0, 0.6); n.root.rotation.set(0, Math.PI, 0); n.setFace('smile');
    n.armL.rotation.set(0, 0, 0.9); n.armR.rotation.set(0, 0, -0.9); // braços abertos "afe"
    const f = wp(n.facePlane);
    dolly(cam, [f.x + 0.4, f.y - 0.1, f.z - 2.8], [f.x + 0.25, f.y - 0.15, f.z - 2.3], [f.x, f.y - 0.5, f.z], [f.x, f.y - 0.4, f.z], u, 46);
  } },
  // 5 L2 "então ontem eu" — meu pé parado em cima do sétimo degrau
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.seventh({ breath: 0.25 * breath(t) });
    const n = S.narrator; show(n); n.pose('idle', t); onStep(n, 6); n.setFace('smile');
    n.legR.rotation.x = -0.55 - 0.1 * Math.sin(t * 3); n.root.position.z -= 0.05;
    dolly(cam, [0.9, Y7 + 0.9, Z7 - 5.2], [0.8, Y7 + 0.8, Z7 - 4.6], [0, Y7 + 1.2, Z7 + 0.4], [0, Y7 + 1.1, Z7 + 0.3], u, 52);
  } },
  // 6 L2 "pisei bem no meio dele." — pisei: o degrau afunda (squash), câmera treme
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t);
    const k = clamp(u * 2.2); const sq = Math.sin(Math.PI * clamp(u * 1.6)) * 0.9;
    S.seventh({ squash: sq, wet: 0.3 });
    const n = S.narrator; show(n); n.pose('idle', t); n.root.position.set(0, Y7 + 0.0 - 0.06 * sq + (1 - k) * 0.25, Z7 + 0.15 * (1 - k)); n.root.rotation.set(0, Math.PI, 0); n.setFace('neutral');
    dolly(cam, [0.9, Y7 + 0.7, Z7 - 4.8], [0.8, Y7 + 0.6, Z7 - 4.2], [0, Y7 + 1.1, Z7], [0, Y7 + 0.9, Z7], u, 50);
    shake(cam, t, 0.008 * sq);
  } },
  // 7 L3 "O degrau era macio." — close no meu rosto, estranhando
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.seventh({ breath: 0.6 * breath(t), wet: 0.5 });
    const n = S.narrator; show(n); n.pose('idle', t); onStep(n, 7, true, -0.05); n.setFace('neutral'); n.head.rotation.x = 0.35 + 0.1 * ease(u);
    const f = wp(n.facePlane);
    dolly(cam, [f.x - 0.4, f.y - 0.35, f.z - 2.0], [f.x - 0.25, f.y - 0.3, f.z - 1.6], [f.x, f.y - 0.15, f.z], [f.x, f.y - 0.1, f.z], u, 46);
  } },
  // 8 L3 "E quentinho." — o pé afundando; o degrau fica rosado e brilhante
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.seventh({ breath: 0.8 * breath(t * 1.3), pinkK: 0.35 * ease(u), wet: 0.8, squash: 0.4 });
    S.steam.tick(t, 1);
    const n = S.narrator; show(n); n.pose('idle', t); onStep(n, 7, true, -0.1 * ease(u)); n.setFace('sadsmile'); n.head.rotation.x = 0.3;
    dolly(cam, [-0.7, Y7 + 0.8, Z7 - 4.0], [-0.6, Y7 + 0.75, Z7 - 3.5], [0, Y7 + 0.9, Z7], [0, Y7 + 0.8, Z7], u, 46);
  } },
  // 9 L3 "E molhado." — tiro o pé e sobe um fio de baba
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.seventh({ breath: 0.6 * breath(t), pinkK: 0.45, wet: 1 });
    const n = S.narrator; show(n); n.pose('idle', t); onStep(n, 7, true, -0.05); n.root.position.x = -0.2; n.setFace('scared'); S.steam.tick(t, 0.6);
    const lift = 0.15 + 0.45 * ease(u); n.legR.rotation.x = -0.25 - lift;
    const foot = wp(n.legR); // pivô da perna; sola fica ~0.95*0.78 abaixo
    const sole = new THREE.Vector3(foot.x, Y7 + lift * 0.5, foot.z + 0.2);
    const d = S.drool; d.visible = true; const len = Math.max(0.05, sole.y - Y7); S.strand.scale.y = len; S.strand.position.y = len / 2; S.drop.position.y = len * 0.4; d.position.set(sole.x, Y7, sole.z);
    dolly(cam, [0.7, Y7 + 0.8, Z7 - 3.9], [0.6, Y7 + 0.75, Z7 - 3.5], [foot.x - 0.1, Y7 + 0.9, foot.z], [foot.x - 0.1, Y7 + 0.85, foot.z], u, 46);
  } },
  // 10 L4 "Aí os degraus de cima" — olho pra trás: os degraus de cima se levantam, brancos
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.dark(0.4); S.close(0.45 * ease(u), t); S.seventh({ pinkK: 0.5, wet: 1 });
    const n = S.narrator; show(n); n.pose('idle', t); onStep(n, 7, false); n.root.position.x = 0.35; n.setFace('scared');
    dolly(cam, [-0.7, Y7 + 1.8, Z7 - 2.8], [-0.6, Y7 + 1.7, Z7 - 2.4], [0, -0.6, -1.2], [0, -0.2, -0.9], u, 54);
  } },
  // 11 L4 "começaram a se fechar, igual dente." — POV: dentes saem das paredes e a mandíbula desce
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.dark(0.4 + 0.4 * u); S.close(0.45 + 0.55 * ease(u), t); S.seventh({ pinkK: 0.6, wet: 1 });
    dolly(cam, [0, Y7 + 1.7, Z7 - 0.2], [0, Y7 + 1.6, Z7 + 0.3], [0, 0.4, -0.6], [0, 0.8, -0.3], u, 60);
    shake(cam, t, 0.006 + 0.01 * u);
  } },
  // 12 L5 "Lá embaixo, no escuro do porão," — meu rosto apavorado, virando pro porão
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.dark(0.9); S.close(1, t); S.seventh({ pinkK: 0.7, wet: 1 }); S.openEyes(0.02 + 0.08 * u, t);
    const n = S.narrator; show(n); n.pose('scared', t); onStep(n, 7, false); n.root.rotation.y = 0.6 * ease(u); n.setFace('scared');
    S.lampB.intensity = 2.5; S.lampB.position.set(0.5, Y7 + 1.2, Z7 + 1.4);
    const f = wp(n.facePlane);
    dolly(cam, [f.x + 0.5, f.y + 0.2, f.z + 2.1], [f.x + 0.35, f.y + 0.15, f.z + 1.7], [f.x, f.y - 0.1, f.z], [f.x, f.y - 0.1, f.z], u, 48);
  } },
  // 13 L5 "dois olhos amarelos se abriram." — REVELAÇÃO: os olhos enormes do Porão se abrem, câmera vai pra cima deles
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.dark(1); S.close(1, t); S.seventh({ pinkK: 0.8, wet: 1 });
    S.openEyes(ease(clamp((u - 0.1) / 0.45)), t);
    const e = S.eyes.position;
    dolly(cam, [0, e.y + 0.9, e.z + 6.0], [0, e.y + 0.3, e.z + 4.4], [0, e.y + 0.1, e.z], [0, e.y + 0.1, e.z], u, 60);
    shake(cam, t, 0.004 + 0.008 * u);
  } },
  // 14 L6 "O sétimo degrau nunca foi degrau..." — do fundo do porão: a escada é uma boca, eu pequeno em cima da língua
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.dark(0.85); S.close(1, t); S.seventh({ pinkK: 1, wet: 1, breath: 0.5 * breath(t * 2) }); S.openEyes(1, t);
    S.lampB.intensity = 3; S.lampB.position.set(0, Y7 + 1.8, Z7 - 1.5);
    const n = S.narrator; show(n); n.pose('scared', t); onStep(n, 7, true); n.setFace('scared');
    dolly(cam, [0.3, stepY(12) + 0.9, stepZ(12) - 1.2], [0.2, stepY(12) + 1.0, stepZ(12) - 0.4], [0, Y7 + 0.6, Z7], [0, Y7 + 0.9, Z7], u, 56);
  } },
  // 15 L6 "era a língua." — a língua levanta a ponta e me joga pro escuro, rumo aos olhos
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.dark(0.9); S.close(1, t); S.openEyes(1, t);
    const k = ease(u); S.seventh({ pinkK: 1, wet: 1, lift: 0.9 * k });
    S.lampB.intensity = 3; S.lampB.position.set(0.6, Y7 + 1.2, Z7 - 1.8);
    const n = S.narrator; show(n); n.pose('scared', t); n.setFace('scared');
    const a = 0.9 * k; n.root.position.set(0, Y7 - 0.08 + Math.sin(a) * 0.33 + 0.1, Z7 - 0.3 + Math.cos(a) * 0.33 - 0.25 * k); n.root.rotation.set(-a * 0.6, Math.PI, 0);
    const e = S.eyes.position;
    dolly(cam, [0.8, Y7 + 0.2, Z7 - 4.6], [0.6, Y7 + 0.3, Z7 - 4.0], [0, Y7 + 1.0, Z7], [0, Y7 + 1.1, Z7], u, 56);
    shake(cam, t, 0.006);
  } },
  // 16 L7 "E é por isso que..." — de volta pro começo: a escada quieta e acesa; o sétimo degrau respira uma vez
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.seventh({ breath: 1.5 * Math.sin(Math.PI * clamp(u * 1.2)), pinkK: 0.45 });
    dolly(cam, [0.3, 2.6, 1.6], [0.2, 1.6, -0.4], [0, Y7 - 0.6, Z7 - 1], [0.05, Y7, Z7], u, 50);
  } },
  // 17 (só capa) — olhos do Porão enormes no fundo, dentes nas paredes, eu apavorado na frente
  { set: 'escada', run(S, t, u, cam) {
    S.reset(t); S.dark(0.85); S.close(1, t); S.seventh({ pinkK: 1, wet: 1 }); S.openEyes(1, t);
    S.lampB.intensity = 3; S.lampB.position.set(0.2, stepY(9) + 1.6, stepZ(9) + 1.3);
    const n = S.narrator; show(n); n.pose('idle', t); onStep(n, 10, false); n.root.position.x = 0.7; n.root.rotation.y = -0.35; n.setFace('scared');
    n.armL.rotation.set(-0.5, 0, -0.4); n.armR.rotation.set(-0.5, 0, 0.4);
    const e = S.eyes.position;
    dolly(cam, [0.35, -0.2, -3.0], [0.35, -0.2, -3.0], [0.1, e.y - 0.3, e.z], [0.1, e.y - 0.3, e.z], u, 58);
  } },
];
