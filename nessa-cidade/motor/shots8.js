// "Nessa cidade" — O número 31 (Bento, o aluno que ninguém responde). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
const NARR_STAND = [0, 0, 2.7];

// estado base da sala: todos sentados olhando pro quadro, Bento escondido, cadeira no lugar
function base(S, t, { down = 0, stare = false, narr = 'sit', narrFace = 'neutral', kidFace } = {}) {
  S.kids.forEach((k, i) => {
    if (i === 4) return;
    k.pose('sitdesk', t + i * 0.4);
    k.setFace(kidFace || ['neutral', 'smile', 'sleepy', 'neutral'][i % 4]);
    k.head.rotation.x = down;
    if (stare) {
      const p = k.root.position; const want = Math.atan2(NARR_STAND[0] - p.x, NARR_STAND[2] - p.z);
      let d = want - Math.PI; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      const c = Math.max(-1.5, Math.min(1.5, d));
      k.root.rotation.y = Math.PI + c * 0.6; k.head.rotation.y = c * 0.4;
    } else k.root.rotation.y = Math.PI;
  });
  const n = S.narrator;
  if (narr === 'sit') { n.root.position.set(0, 0.9, 1.9); n.root.rotation.set(0, Math.PI, 0); n.pose('sitdesk', t); }
  n.setFace(narrFace);
  S.teacher.root.position.set(-2, 0, -6.2); S.teacher.root.rotation.set(0, 0, 0); S.teacher.pose('idle', t); S.teacher.setFace('neutral');
  S.chair.position.copy(S.CHAIR0); S.chair.rotation.set(0, 0, 0);
  show(S.bento, false);
}
function standNarr(S, t, ry = Math.PI, pose = 'idle', face = 'scared') {
  const n = S.narrator; n.root.position.set(...NARR_STAND); n.root.rotation.set(0, ry, 0); n.pose(pose, t); n.setFace(face);
}
function bentoSeat(S, t, opts = {}, slide = 0) {
  const b = S.bento; show(b);
  S.chair.position.set(S.CHAIR0.x, 0, S.CHAIR0.z + slide);
  b.root.position.set(S.CHAIR0.x, 0, S.CHAIR0.z - 0.1 + slide); b.root.rotation.set(0, Math.PI, 0);
  b.pose(t, opts);
}

export const SHOTS = [
  // 0 L0 "Nessa cidade, na chamada da escola," — GANCHO: a carteira do fundo vazia, a cadeira balançando sozinha
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t);
    S.chair.rotation.set(Math.sin(t * 6) * 0.05, Math.sin(t * 3) * 0.08, 0); S.chair.position.z = S.CHAIR0.z + Math.sin(t * 6) * 0.05;
    dolly(cam, [4.6, 3.2, 1.6], [5.4, 2.8, 2.8], [6.6, 1.6, 5.6], [6.6, 1.7, 6.2], u, 48);
  } },
  // 1 L0 "ninguém responde o número" — a sala inteira de cabeça baixa
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t, { down: 0.55 });
    dolly(cam, [1.4, 6.2, -7.4], [1.0, 5.6, -6.6], [0.4, 1.2, 2.5], [0.2, 1.3, 2.5], u, 55);
  } },
  // 2 L0 "trinta e um." — o diário de chamada: 31. BENTO circulado
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t);
    dolly(cam, [2.75, 3.1, -4.2], [2.85, 2.65, -4.75], [2.85, 1.68, -5.45], [2.95, 1.68, -5.45], u, 45);
  } },
  // 3 L1 "A professora chama Bento..." — a professora chamando
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t); S.teacher.setFace('sadsmile'); S.teacher.pose('look', t); S.teacher.head.rotation.y = 0.25;
    orbit(cam, F(S.teacher), { d0: 2.6, d1: 2.0, yaw: 25, yaw1: 15, pitch: 4, fov: 45 }, u);
  } },
  // 4 L1 "e a sala inteira olha pro chão." — crianças de frente, todas olhando pro chão
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t, { down: 0.6, kidFace: 'sad' });
    dolly(cam, [-3.8, 2.7, -5.0], [-1.8, 2.6, -5.1], [-0.5, 1.5, 1.5], [0.5, 1.5, 1.5], u, 50);
  } },
  // 5 L2 "Mas na minha turma só tem trinta alunos." — o narrador de perto, desconfiado
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t, { down: 0.5, narrFace: 'determined' });
    orbit(cam, F(S.narrator), { d0: 1.8, d1: 1.35, yaw: 20, yaw1: 10, pitch: 4, fov: 45 }, u);
  } },
  // 6 L2 "Eu contei." — a sala de cima: as carteiras, e a do fundo vazia
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t, { down: 0.5 });
    dolly(cam, [1.5, 13.5, 1.0], [1.5, 12.0, 1.4], [1.6, 0, 1.6], [1.8, 0, 2.0], u, 55);
  } },
  // 7 L3 "Hoje eu fiquei com pena..." — narrador triste olhando pra carteira vazia
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t, { down: 0.5, narrFace: 'sad' }); S.narrator.head.rotation.y = -0.6 * ease(u);
    orbit(cam, F(S.narrator), { d0: 1.6, d1: 1.4, yaw: -15, yaw1: -30, pitch: 2, fov: 45 }, u);
  } },
  // 8 L3 "e gritei: presente!" — narrador de pé, mão pra cima; a sala inteira se vira apavorada
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t, { stare: u > 0.25, kidFace: u > 0.25 ? 'scared' : 'neutral', narr: 'stand' });
    standNarr(S, t, Math.PI, 'idle', 'shout'); const n = S.narrator; n.armR.rotation.x = -2.9; n.armR.rotation.z = 0.15;
    dolly(cam, [-3.6, 4.6, -3.8], [-2.8, 4.0, -2.8], [0.3, 1.7, 3.2], [0.2, 1.8, 3.0], u, 50);
  } },
  // 9 L4 "A professora sorriu pela primeira vez na vida." — sorriso estranho, câmera entrando
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t); S.teacher.setFace('smile'); S.teacher.head.rotation.z = 0.18 * ease(u);
    orbit(cam, F(S.teacher), { d0: 2.2, d1: 1.3, yaw: 5, yaw1: 0, pitch: 2, fov: 42 }, u);
  } },
  // 9b L4 "pela primeira vez na vida." — o narrador, ainda de pé, percebe que tem algo errado
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t, { narr: 'stand', stare: true, kidFace: 'scared' }); standNarr(S, t, Math.PI, 'idle', 'scared');
    S.narrator.armR.rotation.x = -1.6 * (1 - ease(u));
    orbit(cam, F(S.narrator), { d0: 2.4, d1: 1.5, yaw: -20, yaw1: -10, pitch: 6, fov: 45 }, u);
  } },
  // 10 L5 "Aí uma cadeira arrastou," — no fundo, a cadeira do Bento arrasta sozinha pra trás
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t);
    const k = ease(clamp((u - 0.1) / 0.55));
    S.chair.position.z = S.CHAIR0.z + 0.4 * k; S.chair.rotation.y = 0.35 * k; S.chair.position.x = S.CHAIR0.x + Math.sin(t * 40) * 0.015 * (k > 0 && k < 1);
    dolly(cam, [5.0, 2.0, 3.0], [5.3, 1.9, 3.6], [6.6, 1.4, 6.8], [6.6, 1.4, 7.2], u, 50);
  } },
  // 11 L5 "lá no fundo da sala." — narrador de pé se vira pro fundo, apavorado
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t, { narr: 'stand' }); standNarr(S, t, 0.55, 'idle', 'scared');
    bentoSeat(S, t, { rise: 0, look: 0 }, 0.4);
    orbit(cam, F(S.narrator), { d0: 2.0, d1: 1.5, yaw: 10, yaw1: 0, pitch: 4, fov: 45 }, u);
  } },
  // 12 L6 "Ninguém respondia pra não deixar ele voltar..." — REVELAÇÃO: Bento levanta a cabeça e fica de pé, enorme
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t);
    const r = ease(clamp((u - 0.25) / 0.6));
    bentoSeat(S, t, { rise: r, look: ease(clamp(u / 0.35)), twitch: 1 }, 0.4 + 0.1 * r);
    dolly(cam, [5.4, 2.2, 2.4], [5.9, 2.6, 3.4], [6.6, 4.2, 7.0], [6.6, 5.8, 7.0], u, 55);
  } },
  // 13 L6 "e eu deixei." — Bento se inclina na câmera e a boca abre
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t);
    bentoSeat(S, t, { rise: 1, look: 1, lean: 0.35 * ease(u), open: u > 0.35, twitch: 1 }, 0.5);
    orbit(cam, S.bento.face, { d0: 3.4, d1: 2.2, yaw: 12, yaw1: 4, pitch: -12, pitch1: -8, fov: 50 }, u);
  } },
  // 14 L7 "E é por isso que..." — a mão comprida desce no ombro do narrador, Bento atrás dele
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t, { narr: 'stand' }); standNarr(S, t, Math.PI, 'idle', 'cry');
    const b = S.bento; show(b); b.root.position.set(0.55, 0, 4.3); b.root.rotation.set(0, Math.PI, 0);
    b.pose(t, { rise: 1, look: 1, lean: 0.35, reach: 0.4 + 0.25 * ease(u), open: true, twitch: 1 });
    dolly(cam, [0.2, 3.0, -3.0], [0.2, 3.1, -2.0], [0.4, 4.0, 3.4], [0.4, 4.2, 3.4], u, 58);
  } },
  // 16 (só capa) — narrador apavorado na frente, Bento enorme logo atrás com a boca aberta
  { set: 'salaChamada', run(S, t, u, cam) {
    base(S, t, { narr: 'stand' }); standNarr(S, t, Math.PI, 'idle', 'scared');
    const b = S.bento; show(b); b.root.position.set(0.6, 0, 5.4); b.root.rotation.set(0, Math.PI, 0);
    b.pose(t, { rise: 1, look: 1, lean: 1.2, reach: 0.6, open: true }); b.head.rotation.x = -0.75;
    S.desks[4].visible = false; S.kids[1].root.visible = false;
    dolly(cam, [0.3, 2.0, -0.4], [0.3, 2.0, -0.4], [0.4, 3.7, 3.5], [0.4, 3.7, 3.5], u, 66);
  } },
];
