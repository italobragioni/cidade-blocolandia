// "Nessa cidade" — Dona Unha conta os pés. Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const wp = (o) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new THREE.Vector3()); };

function base(S, t, { eyes = 0, talco = false } = {}) {
  show(S.mom, false); S.talco.visible = false; S.puff.tick(t, 0); S.talcoPe.visible = talco;
  S.unha.visible = false; S.eyesU.visible = eyes > 0; S.eyeLight.intensity = eyes * 2; S.eyesU.blink(t);
  const o = S.outro; show(o, false); o.root.scale.setScalar(0.78); o.glow.intensity = 0; o.setFace('monstro');
  S.blanketR.rotation.set(0, 0, 0); S.blanketR.visible = true;
}
// narrador deitado, pés pra fora (pés em z≈0.95)
function deitado(S, t, face = 'asleep') {
  const n = S.narrator; show(n); n.pose('idle', t); n.root.position.set(-2.65, 1.25, 0.95); n.root.rotation.set(-Math.PI / 2, 0, 0); n.setFace(face); n.head.rotation.y = 0;
  n.legL.rotation.z = -0.12; n.legR.rotation.z = 0.12;
  return n;
}
// o Outro deitado do lado, só os pés pra fora
function outroDeitado(S, t) {
  const o = S.outro; show(o); o.pose('idle', t); o.root.position.set(-0.95, 1.25, 0.95); o.root.rotation.set(-Math.PI / 2, 0, 0); o.root.scale.setScalar(0.78); o.legL.rotation.z = -0.12; o.legR.rotation.z = 0.12;
  return o;
}
const toe = (ch, leg, i) => wp(ch[leg].userData.toes[i]);
const UB = (x) => [x, 0.32, 0.85]; // de onde sai o braço (vão debaixo da cama)
function unha(S, x, target, k, t, wig = 1) { const g = target.clone ? target.clone() : new THREE.Vector3(...target); g.y += 0.08; g.z += 0.3; S.unha.reach(UB(x), g.toArray(), k, wig, t); }

export const SHOTS = [
  // 0 L0 "Nessa cidade, toda criança" — GANCHO: close nos pés descalços pra fora da coberta; a unha preta sobe do escuro
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { eyes: 1 }); const n = deitado(S, t);
    const tg = toe(n, 'legR', 0); tg.y += 0.12; tg.z += 0.08;
    unha(S, -2.3, tg, 0.35 + 0.6 * ease(u), t);
    dolly(cam, [-0.9, 2.1, 2.9], [-1.25, 1.95, 2.45], [-2.6, 1.15, 0.9], [-2.6, 1.2, 0.9], u, 50);
  } },
  // 1 L0 "dorme com os pés pra fora da coberta." — de cima: ele dormindo, coberta de estrelinha, pés de fora
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t); deitado(S, t, 'asleep');
    dolly(cam, [-2.3, 4.7, 3.6], [-2.45, 4.2, 3.1], [-2.6, 1.0, -0.1], [-2.6, 1.0, 0.0], u, 50);
  } },
  // 2 L1 "É pra Dona Unha contar." — a unha comprida balançando, tique-taque, perto dos dedos
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { eyes: 1 }); const n = deitado(S, t);
    const tg = toe(n, 'legL', 0); tg.y += 0.35; tg.z += 0.25;
    unha(S, -2.9, tg, 0.95, t, 2.5);
    dolly(cam, [-4.3, 0.9, 2.9], [-4.0, 1.0, 2.5], [-2.8, 1.0, 1.0], [-2.8, 1.05, 1.0], u, 50);
  } },
  // 3 L1 "Ela mora debaixo da cama." — câmera rasteira: dois olhos amarelos no vão escuro
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { eyes: 1 }); deitado(S, t);
    dolly(cam, [-1.2, 0.35, 3.6], [-1.6, 0.33, 2.4], [-1.8, 0.3, 0.7], [-1.8, 0.3, 0.7], u, 46);
  } },
  // 4 L2 "A minha mãe até passa talco no meu pé," — a mãe ajoelhada, chacoalhando o talco
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { talco: u > 0.35 }); const n = deitado(S, t, 'sleepy');
    const m = S.mom; show(m); m.root.position.set(-2.55, 0, 2.15); m.root.rotation.set(0, Math.PI, 0); m.pose('kneel', t); m.setFace('smile');
    m.armR.rotation.x = -1.5 + Math.sin(t * 14) * 0.25; m.armL.rotation.x = -0.6; m.head.rotation.x = 0.1;
    S.talco.visible = true; S.puff.position.set(-2.65, 1.15, 1.1); S.puff.tick(t, 1);
    dolly(cam, [0.2, 2.1, 0.3], [-0.2, 2.0, 0.55], [-2.4, 1.6, 1.7], [-2.4, 1.6, 1.7], u, 52);
  } },
  // 5 L2 "pra ela não reclamar do chulé." — os pés brancos de talco; lá embaixo os olhos da Dona Unha espiando
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { eyes: 1, talco: true }); deitado(S, t, 'sleepy');
    S.puff.position.set(-2.65, 1.25, 1.1); S.puff.tick(t, 0.5);
    dolly(cam, [-0.8, 1.8, 2.8], [-1.1, 1.7, 2.4], [-2.6, 0.95, 0.9], [-2.6, 1.0, 0.9], u, 50);
  } },
  // 6 L3 "Toda noite," — relógio 3:00 e ele dormindo de olho fechado
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t); deitado(S, t, 'asleep');
    dolly(cam, [-3.2, 1.6, -2.1], [-3.45, 1.45, -2.55], [-4.0, 1.2, -3.45], [-4.0, 1.18, -3.45], u, 44);
  } },
  // 7 L3 "uma unha gelada encosta no meu dedão:" — a unha chegando devagar no dedão
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { eyes: 1 }); const n = deitado(S, t);
    const tg = toe(n, 'legR', 0); tg.y += 0.06; tg.z += 0.02;
    unha(S, -2.0, tg, 0.45 + 0.55 * ease(u), t, 0.3);
    dolly(cam, [-1.0, 2.0, 2.7], [-1.4, 1.85, 2.3], [-2.5, 1.15, 0.95], [-2.5, 1.2, 0.95], u, 46);
  } },
  // 8 L3 "um... dois..." — tec, tec: ela encosta em um pé, depois no outro (e o rosto dele treme)
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { eyes: 1 }); const n = deitado(S, t, u < 0.5 ? 'asleep' : 'sleepy');
    const a = toe(n, 'legR', 0), b = toe(n, 'legL', 0); a.y += 0.06; b.y += 0.06;
    const tg = u < 0.5 ? a : b; const k = 0.85 + 0.15 * Math.abs(Math.sin(u * Math.PI * 2));
    unha(S, -2.65, tg, k, t, 0.2);
    dolly(cam, [-3.6, 2.5, 3.1], [-3.4, 2.35, 2.8], [-2.65, 1.15, 0.9], [-2.65, 1.15, 0.9], u, 46);
  } },
  // 9 L3 "e vai embora." — o braço volta pro escuro debaixo da cama
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { eyes: 1 - 0.8 * u }); const n = deitado(S, t);
    const tg = toe(n, 'legL', 0); unha(S, -2.65, tg, 0.9 * (1 - ease(u)), t, 0.2);
    dolly(cam, [-3.6, 1.1, 2.8], [-3.4, 0.9, 2.6], [-2.5, 0.75, 0.9], [-2.4, 0.6, 0.9], u, 50);
  } },
  // 10 L4 "Ontem, ela contou:" — plano aberto da cama no escuro: a unha subindo de novo
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { eyes: 1 }); const n = deitado(S, t, 'asleep'); outroDeitado(S, t);
    const tg = toe(n, 'legR', 0); unha(S, -2.65, tg, 0.3 + 0.55 * ease(u), t, 0.4);
    dolly(cam, [0.8, 3.2, 4.2], [0.4, 2.9, 3.6], [-1.8, 1.0, 0.4], [-1.8, 1.0, 0.4], u, 50);
  } },
  // 11 L4 "um... dois..." — encosta nos dois pés dele
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { eyes: 1 }); const n = deitado(S, t, 'asleep'); outroDeitado(S, t);
    const a = toe(n, 'legR', 0), b = toe(n, 'legL', 0); a.y += 0.06; b.y += 0.06;
    unha(S, -2.65, u < 0.5 ? a : b, 0.85 + 0.15 * Math.abs(Math.sin(u * Math.PI * 2)), t, 0.2);
    dolly(cam, [-1.9, 2.6, 3.2], [-2.1, 2.45, 2.9], [-2.65, 1.1, 0.9], [-2.6, 1.1, 0.9], u, 46);
  } },
  // 12 L4 "três... quatro." — a câmera corre pro lado: mais dois pés cinzentos, de unha preta
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { eyes: 1 }); deitado(S, t, 'asleep'); const o = outroDeitado(S, t);
    const a = toe(o, 'legR', 0), b = toe(o, 'legL', 0); a.y += 0.06; b.y += 0.06;
    unha(S, -0.95, u < 0.5 ? a : b, 0.85 + 0.15 * Math.abs(Math.sin(u * Math.PI * 2)), t, 0.2);
    dolly(cam, [-2.6, 2.6, 3.4], [-0.8, 2.4, 3.4], [-2.4, 1.0, 0.9], [-0.95, 1.3, 0.9], u, 46);
  } },
  // 13 L5 "Só que eu durmo sozinho." — close: ele abre o olho, apavorado
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t); const n = deitado(S, t, u < 0.25 ? 'sleepy' : 'scared'); outroDeitado(S, t);
    n.head.rotation.y = Math.sin(t * 30) * 0.015;
    dolly(cam, [-2.65, 3.0, -0.35], [-2.65, 2.55, -0.55], [-2.65, 1.5, -0.95], [-2.65, 1.5, -0.95], u, 50);
  } },
  // 14 L6 "E debaixo da coberta, do meu lado," — o volume do lado dele respirando; ele vira o olho
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t); const n = deitado(S, t, 'scared'); n.head.rotation.y = -0.35 * ease(u); outroDeitado(S, t);
    S.blanketR.scale.y = 1 + Math.sin(t * 3.2) * 0.06;
    dolly(cam, [0.9, 3.5, -1.4], [0.6, 3.3, -1.2], [-2.4, 1.5, -0.95], [-2.3, 1.5, -0.95], u, 50);
  } },
  // 15 L6 "dois olhos abriram." — REVELAÇÃO: a coberta levanta, dois olhos acesos e o Outro senta grande na cara da câmera
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t); deitado(S, t, 'scared'); S.blanketR.scale.y = 1;
    const k1 = ease(clamp(u * 2.5)), k2 = ease(clamp((u - 0.35) / 0.5));
    const o = S.outro; show(o); o.pose('idle', t);
    o.root.position.set(-0.95, 1.05, -0.2 + 0.4 * k2); o.root.rotation.set(-Math.PI / 2 * (1 - k2), 0, 0);
    o.root.scale.setScalar(0.78 + 0.5 * k2); o.setFace(k2 > 0.05 ? 'monstro' : 'olhos'); o.glow.intensity = 2 + 2 * k2;
    o.armL.rotation.set(-1.3 * k2, 0, -0.3 * k2); o.armR.rotation.set(-1.4 * k2, 0, 0.3 * k2); o.head.rotation.z = 0.18 * k2;
    S.blanketR.rotation.x = 0.9 * k1; S.blanketR.visible = k2 < 0.25;
    const h = wp(F(o));
    dolly(cam, [-0.95, 1.9, 1.9], [h.x - 0.1, h.y + 0.05, h.z + 2.0], [-0.95, 1.4, -0.6], [h.x, h.y, h.z], u, 52);
    shake(cam, t, 0.006 + 0.012 * u);
  } },
  // 16 L7 "E é por isso que..." — de cima: ele de olho arregalado e, no travesseiro do lado, a cara do Outro sorrindo pra ele (emenda no gancho)
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t); const n = deitado(S, t, 'scared'); n.head.rotation.y = Math.sin(t * 30) * 0.02;
    const o = S.outro; show(o); o.pose('idle', t); o.root.position.set(-1.35, 1.25, 0.95); o.root.rotation.set(-Math.PI / 2, 0, 0); o.root.scale.setScalar(0.78);
    o.head.rotation.y = -0.6; o.head.rotation.z = 0; S.blanketR.visible = false; o.glow.intensity = 1.5;
    dolly(cam, [-2.0, 3.6, -0.55], [-2.0, 4.1, -0.45], [-2.0, 1.5, -1.0], [-2.0, 1.5, -1.0], u, 52);
  } },
  // 17 (só capa) — o Outro sentado, grande e de frente, atrás do narrador apavorado
  { set: 'quartoPes', run(S, t, u, cam) {
    base(S, t, { eyes: 1 }); S.blanketR.visible = false;
    const n = S.narrator; show(n); n.root.position.set(-2.5, 1.05, 0.2); n.root.rotation.set(0, 0.45, 0); n.pose('sit', 1); n.setFace('scared');
    n.armL.rotation.set(-0.3, 0, -0.2); n.armR.rotation.set(-0.3, 0, 0.2);
    const o = S.outro; show(o); o.pose('sit', 1); o.root.position.set(-1.1, 1.05, -1.0); o.root.rotation.set(0, -0.2, 0); o.root.scale.setScalar(1.3); o.glow.intensity = 4;
    o.armL.rotation.set(-1.3, 0, -0.3); o.armR.rotation.set(-1.4, 0, 0.3);
    cam.position.set(-2.0, 2.4, 2.9); cam.lookAt(-1.75, 3.15, -0.6); cam.fov = 56; cam.updateProjectionMatrix();
  } },
];
