// "Nessa cidade" — ninguém anda sozinho no elevador. Cortes a cada ~1–2,3s, final em loop.
import * as THREE from 'three';
import { dolly, ease } from './shots.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x) => Math.max(0, Math.min(1, x));
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const E = (run) => ({ set: 'elevador', run });
// dedos na borda da porta esquerda
function grip(S, t, x, k) { S.grip.visible = true; S.grip.position.set(x - 0.5 * k, 2.6, 1.82); S.gf.forEach((f, i) => { f.rotation.z = Math.sin(t * 7 + i * 0.9) * 0.1; }); S.grip.rotation.set(0, 0, 0); }

export const SHOTS = [
  // 0 "Nessa cidade," — GANCHO: a porta fechando e uma mão verde de unhas pretas segurando ela por dentro
  E((S, t, u, cam) => {
    S.reset(t); S.hemi.intensity = 0.4; S.key.intensity = 0.5; S.cabL.intensity = 0.8; S.red.intensity = 5; S.lightFace(V(0.6, 2.8, 3.2), 5); S.doors(0.45 - 0.22 * ease(u)); grip(S, t, -1.08 * (0.45 - 0.22 * ease(u)) - 0.22, 1 - ease(cl(u / 0.35)));
    dolly(cam, [0.7, 2.3, 4.3], [0.4, 2.35, 3.6], [-0.1, 2.3, 1.8], [-0.05, 2.3, 1.8], u, 45);
  }),
  // 1 "ninguém anda sozinho no elevador." — o elevador entupido de gente
  E((S, t, u, cam) => {
    S.reset(t); S.doors(1);
    S.put(S.marta, -0.5, 0.75, 0.1); S.hold(); S.put(S.ext[0], 0.75, 0.2, -0.1, 'neutral'); S.put(S.ext[1], -0.3, -0.7, 0, 'sleepy'); S.put(S.ext[2], 0.55, 1.15, -0.1, 'smile'); S.put(S.ext[3], -0.95, -0.1, 0.1, 'neutral');
    S.ext.forEach((e, i) => { e.body.rotation.z = Math.sin(t * 5 + i) * 0.04; });
    dolly(cam, [0.3, 2.5, 8.2], [0.1, 2.3, 6.4], [0.1, 2.0, 1], [0, 1.95, 1], u, 48);
  }),
  // 2 "A dona Marta leva até o peixinho dela," — dona Marta abraçada no aquário
  E((S, t, u, cam) => {
    S.reset(t); S.doors(1); S.put(S.marta, 0, 0.2, 0.05); S.hold(); S.marta.head.rotation.x = 0.12 + Math.sin(t * 3) * 0.06; S.marta.body.rotation.z = Math.sin(t * 2.5) * 0.04;
    dolly(cam, [0.5, 2.3, 4.6], [0.25, 2.2, 3.8], [0, 1.95, 0.4], [0, 1.9, 0.4], u, 46);
  }),
  // 3 "só pra ter companhia." — close do peixinho olhando pra câmera
  E((S, t, u, cam) => {
    S.reset(t); S.doors(1); S.put(S.marta, 0, 0.2, 0); S.hold(); S.bowl.fish.scale.setScalar(1.25); S.bowl.fish.rotation.y = -0.45 + Math.sin(t * 3) * 0.35;
    dolly(cam, [0.25, 1.65, 2.5], [0.12, 1.62, 2.15], [0, 1.5, 0.93], [0, 1.5, 0.93], u, 50);
  }),
  // 4 "E o porteiro conta todo mundo" — o porteiro sério, apontando
  E((S, t, u, cam) => {
    S.reset(t); S.doors(1); const p = S.put(S.porter, 1.0, 3.0, -0.35, 'determined'); S.finger.visible = true; p.armR.rotation.x = -2.1 + Math.sin(t * 8) * 0.25; p.armR.rotation.z = 0.1; p.head.rotation.x = Math.sin(t * 8) * 0.06;
    dolly(cam, [0.3, 2.3, 8.2], [0.5, 2.4, 7.5], [1.3, 2.3, 3.0], [1.3, 2.4, 3.0], u, 46);
  }),
  // 5 "em voz alta:" — close do porteiro gritando
  E((S, t, u, cam) => {
    S.reset(t); S.doors(1); const p = S.put(S.porter, 1.0, 3.0, -0.2, 'shout'); p.head.rotation.x = -0.08 + Math.sin(t * 14) * 0.05;
    dolly(cam, [0.4, 2.4, 5.2], [0.6, 2.45, 4.7], [1.0, 2.45, 3.2], [1.0, 2.45, 3.2], u, 48);
  }),
  // 6 "um, dois..." — por cima do ombro do porteiro: eu e a dona Marta dentro do elevador, um pulinho cada
  E((S, t, u, cam) => {
    S.reset(t); S.doors(1); S.put(S.marta, -0.55, 0.6, 0.1); S.hold(); const n = S.put(S.narrator, 0.6, 0.8, -0.1, 'smile');
    S.marta.root.position.y = 0.22 * Math.max(0, Math.sin(cl(u / 0.4) * Math.PI)); n.root.position.y = 0.3 * Math.max(0, Math.sin(cl((u - 0.5) / 0.4) * Math.PI)); n.armR.rotation.x = u > 0.5 ? -2.8 : 0;
    dolly(cam, [0.2, 2.2, 5.9], [0.1, 2.1, 5.2], [0, 1.75, 0.8], [0, 1.75, 0.8], u, 48);
  }),
  // 7 "pode subir!" — a porta fechando na cara dos dois
  E((S, t, u, cam) => {
    S.reset(t); S.doors(1 - ease(cl(u / 0.9))); S.led('1', '#5dff5d'); S.put(S.marta, -0.5, 0.6, 0.1); S.hold(); const n = S.put(S.narrator, 0.5, 0.9, -0.1, 'smile'); n.armR.rotation.x = -2.7; n.armR.rotation.z = Math.sin(t * 14) * 0.3;
    dolly(cam, [0.0, 2.5, 6.6], [0.0, 2.5, 6.2], [0, 2.4, 1.6], [0, 2.4, 1.6], u, 50);
  }),
  // 8 "Ontem, eu tava atrasado" — eu correndo de mochila pelo saguão vazio
  E((S, t, u, cam) => {
    S.reset(t); S.doors(1); S.hemi.intensity = 1.1; const n = S.put(S.narrator, 0.1, 8.2 - 3.0 * u, Math.PI, 'scared', ['run', t]);
    n.root.rotation.y = Math.PI; const z = n.root.position.z;
    dolly(cam, [0.9, 1.5, z - 3.2], [0.6, 1.6, z - 2.6], [0.1, 1.6, z], [0.1, 1.65, z], 1 * u, 52);
  }),
  // 9 "e entrei sozinho." — do saguão: eu pequeno no elevador vazio, viro de frente
  E((S, t, u, cam) => {
    S.reset(t); S.doors(1 - 0.35 * ease(cl((u - 0.3) / 0.7))); S.hemi.intensity = 0.9; S.put(S.narrator, 0, 0.2, 0, 'neutral'); S.narrator.head.rotation.y = Math.sin(u * 6) * 0.5;
    dolly(cam, [0.4, 2.7, 7.4], [0.2, 2.3, 5.4], [0, 2.1, 0], [0, 1.95, 0], u, 46);
  }),
  // 10 "A porta fechou..." — de dentro, atrás de mim: a porta fecha e a luz do saguão some
  E((S, t, u, cam) => {
    S.reset(t); S.wall.B.visible = false; S.wall.C.visible = false; const k = 1 - ease(cl(u / 0.6)); S.doors(k * 0.8); S.hemi.intensity = 0.6 + 0.7 * k; S.key.intensity = 0; S.cabL.intensity = 6; S.put(S.narrator, 0, 0.3, Math.PI, 'neutral', ['idle', t]);
    S.narrator.root.rotation.y = 0; 
    dolly(cam, [-0.5, 2.7, -4.0], [-0.3, 2.6, -3.3], [0, 1.9, 1.5], [0, 1.95, 1.5], u, 52); if (u > 0.58 && u < 0.75) shake(cam, t, 0.02);
  }),
  // 11 "e o elevador apitou:" — eu olhando pro painel, luz vermelha
  E((S, t, u, cam) => {
    S.reset(t); S.wall.L.visible = false; S.scary(t, 1.2); const on = Math.sin(t * 16) > 0; S.led(on ? 'LOTADO' : ' ', '#ff2a18'); if (!on) S.red.intensity = 1;
    S.put(S.narrator, -0.3, 0, 0.1, 'scared'); S.narrator.head.rotation.y = 0.65 * ease(cl(u / 0.4)); S.lightFace(V(0.2, 2.2, 2.6), 3);
    S.wall.F.visible = false; S.hall.visible = false;
    dolly(cam, [0.7, 2.15, 3.4], [0.6, 2.1, 2.7], [-0.2, 1.9, 0], [-0.2, 1.9, 0], u, 48);
  }),
  // 12 "lotado." — close do visor LOTADO piscando
  E((S, t, u, cam) => {
    S.reset(t); S.scary(t, 1); S.wall.L.visible = false; S.led('LOTADO', Math.sin(t * 22) > -0.75 ? '#ff2a18' : '#8a1810', 'MÁX. 6 PESSOAS');
    dolly(cam, [-0.75, 2.5, 1.0], [-0.35, 2.65, 0.98], [1.6, 2.62, 0.95], [1.6, 2.7, 0.95], u, 48); shake(cam, t, 0.008);
  }),
  // 13 "Aí pingou uma baba" — a gota verde caindo em cima de mim
  E((S, t, u, cam) => {
    S.reset(t); S.scary(t, 0.6); S.wall.F.visible = false; S.hall.visible = false; S.put(S.narrator, -0.2, 0.2, 0, 'neutral'); S.narrator.head.rotation.y = 0.15; S.lightFace(V(0, 2.4, 2.6), 4);
    const k = cl(u / 0.8); S.drop.visible = k < 1; S.drop.position.set(0.38, 3.6 - 1.85 * k * k, 0.3); S.drop.scale.set(1, 1.5, 1); S.splat.visible = k >= 1;
    dolly(cam, [0.3, 2.3, 3.4], [0.25, 2.2, 3.0], [0.05, 2.3, 0.2], [0.05, 2.1, 0.2], u, 52);
  }),
  // 14 "no meu ombro." — close: eu vejo a baba no ombro
  E((S, t, u, cam) => {
    S.reset(t); S.scary(t, 0.6); S.wall.F.visible = false; S.hall.visible = false; S.splat.visible = true; S.put(S.narrator, -0.2, 0.2, 0, 'scared'); S.narrator.head.rotation.y = 0.55 * ease(cl(u / 0.4)); S.narrator.head.rotation.x = 0.15; S.lightFace(V(0.6, 2.3, 2.2), 4);
    dolly(cam, [0.5, 2.1, 2.5], [0.4, 2.05, 2.1], [0.05, 1.85, 0.2], [0.08, 1.85, 0.2], u, 48);
  }),
  // 15 "Eu olhei pra cima..." — de cima: eu levantando a cara devagar
  E((S, t, u, cam) => {
    S.reset(t); S.scary(t, 0.5); S.wall.C.visible = false; S.wall.F.visible = false; S.hall.visible = false; S.splat.visible = true; S.put(S.narrator, 0, 0, 0, 'scared'); S.narrator.head.rotation.x = 0.2 - 1.0 * ease(cl(u / 0.6)); S.lightFace(V(0, 3.8, 1.6), 6);
    dolly(cam, [0.1, 4.1, 1.9], [0.05, 3.7, 1.55], [0, 1.6, 0], [0, 1.75, 0], u, 52);
  }),
  // 16 "e ele tava grudado no teto," — REVELAÇÃO: câmera no chão olhando pro teto, a cabeça desce girando
  E((S, t, u, cam) => {
    S.reset(t); S.scary(t, 0.5); S.mon.root.visible = true; S.wall.F.visible = false; S.hall.visible = false; const k = ease(cl(u / 0.75));
    dolly(cam, [0.15, 0.9, 1.9], [0.1, 1.15, 1.75], [0, 3.7, -0.1], [0, 3.35, 0], u, 62);
    S.mon.pose(t, V(0, 3.75 - 0.6 * k, 0.1 + 0.25 * k), cam.position, Math.PI * (1 - k) + 0.12); S.mon.drool(k > 0.75); S.lightFace(V(0.5, 1.8, 1.8), 9); shake(cam, t, 0.004 + 0.006 * u);
  }),
  // 17 "sorrindo." — close do sorriso
  E((S, t, u, cam) => {
    S.reset(t); S.scary(t, 0.4); S.mon.root.visible = true; S.wall.F.visible = false; S.hall.visible = false;
    dolly(cam, [0.15, 2.5, 3.75], [0.05, 2.6, 3.1], [0, 3.0, 0.3], [0, 2.95, 0.3], u, 50);
    S.mon.pose(t, V(0, 3.0, 0.3), cam.position, 0.15 + 0.2 * u); S.lightFace(V(0.6, 2.4, 2.4), 8); shake(cam, t, 0.008);
  }),
  // 18 "Não é proibido andar sozinho..." — eu de frente, apavorado, e ele descendo atrás de mim
  E((S, t, u, cam) => {
    S.reset(t); S.scary(t, 0.5); S.mon.root.visible = true; S.wall.F.visible = false; S.hall.visible = false; S.splat.visible = true; const k = ease(cl(u / 0.9));
    S.put(S.narrator, -0.45, 0.75, 0.1, 'scared'); S.narrator.body.rotation.z = Math.sin(t * 40) * 0.012;
    dolly(cam, [0.15, 2.2, 5.6], [0.1, 2.25, 4.6], [0, 2.5, 0.4], [0, 2.4, 0.4], u, 52);
    S.mon.pose(t, V(0.4, 3.6 - 0.85 * k, 0.35), cam.position, 0.5 - 0.35 * k); S.lightFace(V(0.8, 2.4, 3.0), 8);
  }),
  // 19 "é impossível." — ele vem pra cima da câmera
  E((S, t, u, cam) => {
    S.reset(t); S.scary(t, 0.4); S.mon.root.visible = true; S.wall.F.visible = false; S.hall.visible = false; const k = ease(u);
    dolly(cam, [0, 2.1, 4.6], [0, 2.1, 4.1], [0, 2.6, 0.4], [0, 2.3, 0.8], u, 56);
    S.mon.pose(t, V(0, 2.9 - 0.65 * k, 0.4 + 1.15 * k), cam.position, 0.15 * Math.sin(t * 6)); S.lightFace(V(0.5, 2.2, 3.2), 8); shake(cam, t, 0.008 + 0.014 * u);
  }),
  // 20 "E é por isso que..." — do saguão: a porta fechando, dois olhos no escuro e a mão na porta (emenda no gancho)
  E((S, t, u, cam) => {
    const d = 0.8 - 0.35 * ease(u); S.reset(t); S.hemi.intensity = 0.9; S.cabL.intensity = 3; S.doors(d); grip(S, t, -1.08 * d - 0.22, 0); S.mon.root.visible = true;
    dolly(cam, [0.9, 2.4, 5.4], [0.7, 2.3, 4.3], [0, 2.4, 1.6], [0.1, 2.4, 1.6], u, 48);
    S.mon.pose(t, V(0.05, 2.75, 0.3), cam.position, 0.1);
  }),
  // 21 (só capa) — o Passageiro gigante em cima de mim, eu apavorado
  E((S, t, u, cam) => {
    S.reset(t); S.scary(t, 0.4); S.cabL.intensity = 2.5; S.mon.root.visible = true; S.wall.F.visible = false; S.hall.visible = false; S.splat.visible = true;
    S.put(S.narrator, -0.6, 1.75, 0.2, 'scared', ['idle', 0]);
    dolly(cam, [0, 2.0, 5.1], [0, 2.0, 5.1], [0, 2.78, 0.5], [0, 2.78, 0.5], u, 54);
    S.mon.pose(0.6, V(0.27, 2.72, 1.1), cam.position, 0.14); S.lightFace(V(0.8, 2.2, 3.2), 7);
  }),
];
