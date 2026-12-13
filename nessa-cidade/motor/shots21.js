// "Nessa cidade" — a professora que nunca vira de costas (a turma é de monstros). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';
import { stareTex, stareEyesTex } from './sets19.js';

const clamp = (x) => Math.max(0, Math.min(1, x));
const wp = (o) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new THREE.Vector3()); };
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const NARR = [0, 1.9];
function setTex(ch, tex) { const m = ch.facePlane.material; m.map = tex; m.needsUpdate = true; }

// sala base: todos sentados olhando pro quadro, professora de frente pra turma
function base(S, t, { narrFace = 'neutral', kidFace } = {}) {
  S.reset(t);
  S.kids.forEach((k, i) => {
    k.pose('sitdesk', t + i * 0.4); k.root.rotation.set(0, Math.PI, 0);
    k.setFace(i === 4 ? narrFace : (kidFace || ['neutral', 'smile', 'sleepy', 'neutral'][i % 4]));
  });
  const p = S.teacher; p.root.position.set(-2, 0, -6.2); p.root.rotation.set(0, 0, 0); p.pose('idle', t); setTex(p, stareTex);
}
// colegas virando pro narrador (k 0..1)
function turnKids(S, t, k, { monster = 0, open = 0 } = {}) {
  S.kids.forEach((c, i) => {
    if (i === 4) return;
    const p = c.root.position; const want = Math.atan2(NARR[0] - p.x, NARR[1] - p.z);
    let d = want - Math.PI; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    c.root.rotation.y = Math.PI + d * k;
    if (monster) c.setMonster(monster, open * (0.8 + 0.2 * Math.sin(t * 3 + i)));
  });
}
// professora escrevendo no quadro de lado, braço direito esticado pro quadro
function writeSide(S, t, face = stareTex) {
  const p = S.teacher; p.root.position.set(0.5, 0, -5.95); p.root.rotation.set(0, 1.2, 0); p.pose('idle', t);
  p.head.rotation.y = -0.95; setTex(p, face);
  p.armR.rotation.set(0.15 + Math.sin(t * 9) * 0.08, 0, 1.45 + Math.sin(t * 6) * 0.06); S.chalk.visible = true;
}
// professora escrevendo SEM olhar: de frente pra turma, braço pra trás no quadro
function writeBack(S, t) {
  const p = S.teacher; p.root.position.set(-1.2, 0, -6.9); p.root.rotation.set(0, 0, 0); p.pose('idle', t);
  p.armR.rotation.set(1.95 + Math.sin(t * 8) * 0.07, 0, -0.15 + Math.sin(t * 5) * 0.08); S.chalk.visible = true;
  p.head.rotation.z = Math.sin(t * 0.8) * 0.06;
}

export const SHOTS = [
  // 0 L0 "Nessa cidade, a professora nunca vira" — GANCHO: ela escreve no quadro com o braço pra trás, encarando a câmera sem piscar
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t); writeBack(S, t);
    const f = wp(S.teacher.facePlane);
    dolly(cam, [f.x + 1.1, f.y - 0.35, f.z + 3.2], [f.x + 0.6, f.y - 0.15, f.z + 2.0], [f.x + 0.35, f.y - 0.55, f.z - 0.2], [f.x + 0.2, f.y - 0.35, f.z], u, 50);
  } },
  // 1 L0 "de costas pra turma." — do fundo da sala: a turma de costas, ela de frente encarando
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t); writeBack(S, t);
    dolly(cam, [3.0, 4.4, 9.0], [2.0, 4.0, 7.6], [-0.8, 2.0, -6], [-1.0, 2.2, -6.5], u, 50);
  } },
  // 2 L1 "Ela escreve no quadro de lado," — de lado pro quadro, o braço esticado e a cara virada pra turma
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t); writeSide(S, t);
    dolly(cam, [3.8, 2.9, -2.6], [3.2, 2.8, -3.3], [0.9, 2.5, -6.6], [0.9, 2.55, -6.6], u, 50);
  } },
  // 3 L1 "e anda pela sala de ré." — ela anda de ré entre as carteiras, sempre de frente pra turma
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t);
    const p = S.teacher; p.pose('walk', -t); p.root.rotation.set(0, 0, 0); p.root.position.set(-2, 0, -3.6 + 3.2 * u);
    dolly(cam, [-2.4, 2.4, 7.0], [-2.3, 2.3, 6.0], [-2, 2.2, 0], [-2, 2.3, 0.5], u, 52);
  } },
  // 4 L2 "Ela toma até café olhando pra gente," — a caneca de café e o olhar fixo
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t);
    const p = S.teacher; S.mug.visible = true; p.armR.rotation.set(-1.75 - 0.25 * Math.sin(Math.PI * u), 0, 0.35);
    orbit(cam, p.facePlane, { d0: 2.4, d1: 1.8, yaw: 22, yaw1: 12, pitch: -4, up: -0.15, fov: 45 }, u);
  } },
  // 5 L2 "sem piscar." — close extremo dos olhos, sem piscar
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t);
    const p = S.teacher; S.mug.visible = true; p.armR.rotation.set(-1.75, 0, 0.35); setTex(p, stareEyesTex);
    orbit(cam, p.facePlane, { d0: 1.05, d1: 0.78, yaw: 0, pitch: 0, up: 0.08, fov: 40 }, u);
  } },
  // 6 L3 "Eu achava que era pra" — eu na carteira, achando graça
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t, { narrFace: 'smile' }); S.narrator.head.rotation.z = 0.15;
    orbit(cam, S.narrator.facePlane, { d0: 1.9, d1: 1.45, yaw: 18, yaw1: 8, pitch: 4, fov: 45 }, u);
  } },
  // 7 L3 "ninguém colar na prova." — de cima: as provas nas carteiras, um colega espiando a do lado
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t);
    const k = S.kids[3]; k.head.rotation.y = -0.7 * ease(clamp(u * 1.5)); k.root.rotation.y = Math.PI - 0.3;
    dolly(cam, [-1.5, 9.5, 2.8], [-1.5, 8.2, 2.6], [-1.5, 0, 0.6], [-1.6, 0, 0.8], u, 55);
  } },
  // 8 L4 "Hoje o giz caiu..." — o giz escorrega da mão e quebra no chão
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t); writeSide(S, t);
    const h = wp(S.chalk); S.chalk.visible = false; h.z = Math.max(h.z, -7.55);
    const c = S.freeChalk; c.visible = true;
    const k = clamp(u / 0.45); const y = h.y - (h.y - 0.08) * k * k;
    c.position.set(h.x, Math.max(0.08, y), h.z); c.rotation.set(k * 4, 0, k * 2);
    if (k >= 1) { const v = clamp((u - 0.45) / 0.4); c.rotation.set(Math.PI / 2, 0, 0.4); S.crumbs.forEach((cr, i) => { cr.visible = true; const a = i * 1.1; cr.position.set(h.x + Math.cos(a) * 0.5 * ease(v), 0.04 + Math.sin(Math.PI * v) * 0.15, h.z + Math.sin(a) * 0.5 * ease(v)); }); }
    dolly(cam, [h.x + 1.5, 1.7, h.z + 3.4], [h.x + 1.2, 1.1, h.z + 2.7], [h.x - 0.2, h.y - 0.3, h.z], [h.x - 0.2, 0.6, h.z], u, 52);
  } },
  // 9 L4 "e ela virou pra pegar." — pela primeira vez, ela vira de costas e se abaixa
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t);
    const p = S.teacher; p.root.position.set(0.5, 0, -6.25); const k = ease(clamp(u / 0.5)); p.root.rotation.set(0, Math.PI * k, 0);
    const b = ease(clamp((u - 0.45) / 0.45)); p.body.rotation.x = 0.9 * b; p.armR.rotation.x = -1.2 * b; p.armL.rotation.x = -0.8 * b;
    S.freeChalk.visible = true; S.freeChalk.position.set(1.3, 0.08, -7.0); S.freeChalk.rotation.set(Math.PI / 2, 0, 0.4);
    dolly(cam, [1.9, 2.6, 2.4], [1.8, 2.5, 1.6], [0.5, 1.8, -6], [0.5, 1.6, -6], u, 46);
  } },
  // 10 L5 "Na hora, os meus colegas" — silêncio: a luz cai e eu percebo
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t, { narrFace: 'neutral' }); S.dark(0.35 * ease(u));
    const p = S.teacher; p.root.position.set(0.5, 0, -6.25); p.root.rotation.set(0, Math.PI, 0); p.body.rotation.x = 0.9;
    S.kids.forEach((k, i) => { if (i !== 4) k.head.rotation.x = -0.1; });
    const n = S.narrator; n.head.rotation.y = 0.4 * Math.sin(u * 3); if (u > 0.5) n.setFace('scared');
    orbit(cam, n.facePlane, { d0: 1.6, d1: 1.3, yaw: 32, yaw1: 22, pitch: 3, fov: 46 }, u);
  } },
  // 11 L5 "viraram pra mim," — todos os colegas giram na carteira, olhando pra mim
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t); S.dark(0.35 + 0.3 * u);
    const p = S.teacher; p.root.position.set(0.5, 0, -6.25); p.root.rotation.set(0, Math.PI, 0); p.body.rotation.x = 0.9;
    turnKids(S, t, ease(u), { monster: 0.6 * ease(u), open: 0 });
    dolly(cam, [1.3, 3.1, 1.7], [1.1, 3.0, 1.3], [-0.5, 1.9, -2.5], [-0.5, 2.0, -2.5], u, 58);
  } },
  // 12 L5 "com uma boca cheia de dentes." — REVELAÇÃO: o colega da frente abre uma boca enorme na minha cara
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t); S.dark(0.8);
    turnKids(S, t, 1, { monster: 1, open: 0.6 });
    const k = S.kids[1]; k.setMonster(1, ease(clamp((u - 0.05) / 0.5))); k.body.rotation.x = -0.25 * ease(u);
    const f = wp(k.facePlane);
    dolly(cam, [f.x + 0.25, f.y + 0.1, f.z + 3.0], [f.x + 0.1, f.y - 0.05, f.z + 1.55], [f.x, f.y - 0.25, f.z], [f.x, f.y - 0.2, f.z], u, 52);
    shake(cam, t, 0.004 + 0.01 * u);
  } },
  // 13 L6 "Ela nunca vigiou a prova..." — ela se vira de volta na hora, e os monstrinhos congelam
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t); S.dark(0.65);
    const p = S.teacher; p.root.position.set(0.5, 0, -6.25); p.root.rotation.set(0, Math.PI * (1 - ease(clamp(u * 3))), 0); p.pose('shoutpose', t); p.setFace('angry');
    turnKids(S, t, 1 - 0.4 * ease(clamp(u * 2)), { monster: 1, open: 0.6 * (1 - ease(clamp(u * 2))) });
    dolly(cam, [1.6, 2.9, 0.6], [1.3, 2.8, -0.2], [0.5, 2.2, -6.2], [0.5, 2.4, -6.2], u, 46);
  } },
  // 14 L6 "ela vigiava eles." — de cima: eu no meio da turma de monstros, ela encarando todos
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t, { narrFace: 'cry' }); S.dark(0.6);
    const p = S.teacher; p.root.position.set(0.5, 0, -6.25); setTex(p, stareTex);
    turnKids(S, t, 0.7, { monster: 1, open: 0.25 });
    dolly(cam, [4.5, 8.5, 8.0], [3.6, 7.6, 6.6], [0, 1.0, 0.5], [0, 1.2, 0.2], u, 52);
  } },
  // 15 L7 "E é por isso que..." — volta pro começo: ela escrevendo sem tirar os olhos da turma
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t); writeBack(S, t);
    const f = wp(S.teacher.facePlane);
    dolly(cam, [f.x + 1.6, f.y - 0.4, f.z + 4.6], [f.x + 1.1, f.y - 0.35, f.z + 3.2], [f.x + 0.4, f.y - 0.7, f.z - 0.2], [f.x + 0.35, f.y - 0.55, f.z - 0.2], u, 50);
  } },
  // 16 (só capa) — colega monstro gigante na frente, eu apavorado atrás
  { set: 'salaProf', run(S, t, u, cam) {
    base(S, t, { narrFace: 'scared' }); S.dark(0.6);
    S.kids.forEach((c, i) => { if (i !== 4) c.setMonster(1, 0.5); });
    const k = S.kids[1]; k.setMonster(1, 1); k.root.rotation.y = Math.PI + 0.35;
    S.narrator.pose('scared', t);
    const f = wp(k.facePlane);
    dolly(cam, [f.x - 1.3, f.y + 0.1, f.z - 2.4], [f.x - 1.3, f.y + 0.1, f.z - 2.4], [f.x + 0.45, f.y - 0.2, f.z + 1], [f.x + 0.45, f.y - 0.2, f.z + 1], u, 55);
  } },
];
