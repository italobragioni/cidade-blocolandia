// "Nessa cidade" — todo mundo usa meia trocada. Cortes a cada ~1–2,4s, final em loop.
import * as THREE from 'three';
import { dolly, ease } from './shots.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x) => Math.max(0, Math.min(1, x));
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const step = (u, a, b) => ease(cl((u - a) / (b - a)));
const RUA = (run) => ({ set: 'ruaMeia', run }), LAV = (run) => ({ set: 'lavanderia', run });
// batidinha de pé
const tap = (c, t, k = 1, ph = 0) => { c.legL.rotation.x = -0.45 * k * Math.max(0, Math.sin(t * 11 + ph)); c.legR.rotation.x = -0.45 * k * Math.max(0, -Math.sin(t * 11 + ph)); };
const fila = (S, t, f = 'smile') => { [[S.K[0], -1.25], [S.n, 0], [S.K[2], 1.25], [S.K[1], -2.5], [S.vo, 2.6], [S.tio, 4.0], [S.dad, -4.0]].forEach(([c, x], i) => { S.put(c, x, [-0.12, 0, -0.16, -0.3, -0.28, -0.2, -0.2][i], 0, f, ['idle', t + i]); tap(c, t, 1, i * 0.0); c.root.position.y = 0.07 * Math.abs(Math.sin(t * 11)); }); };
const hook = (S, t, u, cam, fim) => {
  S.reset(t); S.sunAt(0);
  if (!fim) { fila(S, t); dolly(cam, [0.5, 0.9, 2.9], [0.1, 0.8, 2.3], [0.1, 0.4, 0], [0.02, 0.36, 0], u, 58); return; }
  // mesma fileira de pés... com o Cem-Pés agachado no meio, olhando pros pés
  [[S.K[0], -1.12], [S.n, 1.12], [S.K[2], 2.4], [S.K[1], -2.4]].forEach(([c, x], i) => { S.put(c, x, 0, 0, 'cry', ['idle', t + i]); tap(c, t, 0.4, i); });
  S.mon.root.visible = true; S.mon.pose(t, { pts: [V(-3, 1.2, -8), V(-1.2, 1.3, -6), V(0.3, 1.3, -4), V(0.1, 1.0, -1.5), V(0.0, 0.66, 0.45)], look: V(0.9 + 0.3 * Math.sin(t * 3), 0.5, 4), s: 0.5, open: 0.35 + 0.15 * Math.sin(t * 9), tilt: 0.12, bare: true, gaze: [0.2, 0.35] });
  dolly(cam, [0.6, 1.0, 4.2], [0.1, 0.85, 3.6], [0.05, 0.5, 0], [0.02, 0.46, 0], u, 58);
};
const pai = (S, t, u, cam, lado) => {
  S.reset(t); S.sunAt(0); const d = S.put(S.dad, 0, 0, 0, 'laugh', ['idle', t]); const k = step(u, 0.0, 0.35), L = lado ? d.legR : d.legL; L.rotation.x = -1.25 * k; L.rotation.z = Math.sin(t * 12) * 0.12 * k; d.body.rotation.x = -0.1 * k; (lado ? d.armR : d.armL).rotation.z = (lado ? 1 : -1) * 0.9 * k;
  const x = lado ? 0.25 : -0.25; dolly(cam, [x * 3, 0.75, 3.3], [x * 2, 0.85, 2.7], [x, 1.3, 0], [x, 1.35, 0], u, 52);
};
// a centopeia de pé na lavanderia, saindo da máquina; h = ponto da cabeça
const ergue = (S, t, h, o = {}) => { S.mon.root.visible = true; S.mon.pose(t, { pts: [V(0, 1.7, -2.3), V(0, 1.7, -0.6), V(-0.1, 1.5, 1.0), V(-0.7, 2.4, 1.7), V(-0.6, 4.2, 1.35), V(h.x * 0.6 - 0.1, h.y + 0.55, h.z - 1.0), h], minZ: -1.2, ...o }); };
const escuro = (S, k = 1) => { S.night(); S.clothes.visible = false; S.inn.intensity = 3 * k; S.door.rotation.y = -2.2; S.rim.position.set(-3, 5, 2); S.rim.intensity = 5; };

export const SHOTS = [
  // 0 "Nessa cidade," — GANCHO: fileira de pés batendo, cada um com uma meia
  RUA((S, t, u, cam) => hook(S, t, u, cam, false)),
  // 1 "todo mundo usa meia trocada." — a rua inteira mostrando os pés
  RUA((S, t, u, cam) => {
    S.reset(t); S.sunAt(0); fila(S, t, 'laugh'); const j = Math.abs(Math.sin(t * 6)) * 0.35; [S.n, ...S.K].forEach((c, i) => { c.root.position.y = Math.abs(Math.sin(t * 6 + i)) * 0.35; c.armL.rotation.z = -2.2; c.armR.rotation.z = 2.2; });
    dolly(cam, [0.5, 0.7, 4.4], [0.1, 1.0, 5.6], [0, 0.9, 0], [0, 1.15, 0], u, 52);
  }),
  // 2 "O meu pai usa uma de bolinha" / 3 "e uma de abacaxi..."
  RUA((S, t, u, cam) => pai(S, t, u, cam, 0)),
  RUA((S, t, u, cam) => pai(S, t, u, cam, 1)),
  // 4 "até em casamento." — no altar, de terno, com a noiva também de meia trocada
  RUA((S, t, u, cam) => {
    S.reset(t); S.sunAt(40); const a = S.put(S.noivo, 39.2, 0, 0.2, 'smile', ['idle', t]), b = S.put(S.noiva, 40.9, 0, -0.2, 'laugh', ['idle', t]); tap(a, t, 0.8); tap(b, t, 0.8, 1); b.armL.rotation.set(-1.1, 0, 0.45); b.armR.rotation.set(-1.1, 0, -0.45); a.armL.rotation.z = -0.5;
    dolly(cam, [40.4, 0.7, 5.0], [40.2, 1.4, 7.0], [40.1, 0.8, 0], [40.05, 1.75, 0], u, 52);
  }),
  // 5 "É que a máquina de lavar" — a máquina sacudindo, meias girando
  LAV((S, t, u, cam) => {
    S.reset(t); S.spin(t); S.inn.intensity = 4; S.inn.color.set(0xffffff); S.cesto.position.set(-2.6, 0, 1.0);
    dolly(cam, [0.9, 2.1, 5.6], [0.3, 1.8, 3.2], [0, 2.1, 0], [0, 1.8, 0], u, 52); shake(cam, t, 0.008);
  }),
  // 6 "sempre some com um pé." — eu com um pé só na mão e o cesto de meia sem par
  LAV((S, t, u, cam) => {
    S.reset(t); S.spin(t, 0.4); S.cesto.position.set(-0.8, 0, 2.8); const n = S.put(S.n, 0.55, 2.3, -0.1, 'sad', ['idle', t]); n.armR.rotation.set(-2.0, 0, -0.15 + 0.1 * Math.sin(t * 5)); n.armL.rotation.set(-0.9, 0, 0.9); n.head.rotation.y = 0.25; S.meia.visible = true; S.meia.position.copy(S.hand(n)); S.meia.position.y += 0.15; S.meia.rotation.z = Math.sin(t * 6) * 0.2; S.meia.scale.setScalar(1.15);
    dolly(cam, [0.8, 1.9, 7.6], [0.8, 1.95, 6.7], [0.6, 1.55, 2.3], [0.65, 1.65, 2.3], u, 50);
  }),
  // 7 "A minha mãe diz:" — a mãe encostada na máquina, dedo em pé
  LAV((S, t, u, cam) => {
    S.reset(t); S.spin(t, 0.3); const m = S.put(S.mom, 0.75, 1.6, -0.25, Math.sin(t * 16) > 0 ? 'shout' : 'tired', ['idle', t]); m.armR.rotation.set(-2.5, 0, 0.15 * Math.sin(t * 12)); const n = S.put(S.n, -0.95, 2.1, 0.9, 'neutral', ['idle', t]); n.head.rotation.x = -0.25;
    dolly(cam, [0.3, 2.1, 7.6], [0.35, 2.2, 6.8], [0.05, 1.9, 1.6], [0.1, 2.0, 1.6], u, 52);
  }),
  // 8 "deixa, não procura." — ela bate a porta; dois olhos acendem lá dentro
  LAV((S, t, u, cam) => {
    S.reset(t); S.clothes.visible = false; const k = step(u, 0.05, 0.28); S.door.rotation.y = -1.5 * (1 - k); const m = S.put(S.mom, 1.75, 0.95, -0.35, 'scared', ['idle', t]); m.armR.rotation.set(0, 0, 0.2); m.armL.rotation.set(-0.35, 0, -0.42 - 0.8 * (1 - k)); m.head.rotation.y = -0.35;
    const o = step(u, 0.45, 0.55); if (o > 0) { S.mon.root.visible = true; S.mon.soOlhos(true); S.foam.visible = false; S.mon.pose(t, { pts: [V(0, 1.6, -5), V(0, 1.6, -4), V(0, 1.6, -3), V(0, 1.75, -1.25)], look: V(0.3, 1.9, 5), s: 0.8, open: 0.12, minZ: 99, gaze: [0, 0.5 * Math.sin(u * 9)] }); S.inn.position.set(0, 1.9, -0.2); S.inn.intensity = 1.2; } S.hemi.intensity = 1.0; S.key.intensity = 1.2;
    dolly(cam, [0.9, 2.0, 6.2], [0.75, 1.9, 5.2], [0.7, 2.0, 0], [0.6, 1.9, 0], u, 50); if (u > 0.26 && u < 0.4) shake(cam, t, 0.03);
  }),
  // 9 "Mas era a minha meia preferida..." — de noite, eu abraçado no pé que sobrou
  LAV((S, t, u, cam) => {
    S.reset(t); escuro(S, 0.6); const n = S.put(S.n, 0.2, 3.0, 0.15, u > 0.55 ? 'determined' : 'cry', ['idle', t]); n.armL.rotation.set(-1.35, 0, 0.55); n.armR.rotation.set(-1.35, 0, -0.55); n.head.rotation.x = 0.12 * (1 - u); S.meia.visible = true; S.meia.position.set(0.28, 1.5, 3.72); S.meia.rotation.set(0, 0.3, Math.sin(t * 4) * 0.12); S.meia.scale.setScalar(1.15); S.spot.position.set(1.2, 2.9, 5.4); S.spot.intensity = 5;
    dolly(cam, [0.7, 1.75, 6.2], [0.45, 1.75, 5.5], [0.2, 1.6, 3], [0.2, 1.6, 3], u, 46);
  }),
  // 10 "aí eu enfiei a mão lá dentro." — de dentro do tambor: meu braço vindo na câmera
  LAV((S, t, u, cam) => {
    S.reset(t); escuro(S, 0); S.foam.visible = false; const k = step(u, 0.05, 0.5); const n = S.put(S.n, 0.1, 2.0 - 0.95 * k, Math.PI, 'scared', ['idle', t]); n.body.rotation.x = 0.12 * k; n.armR.rotation.set(-1.75 + 0.12 * Math.sin(t * 8), 0.0, -0.25 + 0.25 * Math.sin(t * 5)); n.armL.rotation.set(-1.2, 0, -0.5); S.spot.position.set(0.4, 2.1, -0.4); S.spot.intensity = 3.5; S.rim.position.set(0, 4, 5); S.rim.intensity = 8;
    dolly(cam, [0.15, 1.75, -2.2], [0.1, 1.8, -1.9], [0, 1.75, 1], [0, 1.8, 1], u, 66);
  }),
  // 11 "Achei a minha meia..." — puxo e vem a meia
  LAV((S, t, u, cam) => {
    S.reset(t); escuro(S, 1); const k = step(u, 0.15, 0.6); const n = S.put(S.n, 1.25, 1.35 + 0.25 * k, -0.95, 'laugh', ['idle', t]); n.armR.rotation.set(-0.6, 0, 0.2); n.armL.rotation.set(-1.2, 0, 0.1); n.head.rotation.y = 0.5; const b = V(0.1, 1.95 - 0.1 * k, -0.9 + 1.5 * k); S.foot(V(-0.1, 1.5, -2.2), V(-0.1, 1.8, -1.2 + 0.4 * k), b, 0.3, -0.5); S.leg.children.slice(0, 3).forEach((m) => { m.visible = false; }); S.spot.position.set(0.6, 2.8, 2.8); S.spot.intensity = 5;
    dolly(cam, [-0.3, 2.1, 6.0], [-0.1, 2.0, 5.3], [0.55, 1.75, 0.6], [0.5, 1.75, 0.6], u, 50);
  }),
  // 12 "só que tinha um pé dentro dela." — a meia mexe: tem perna!
  LAV((S, t, u, cam) => {
    S.reset(t); escuro(S, 1); const k = step(u, 0.1, 0.4); const n = S.put(S.n, 1.15 + 0.15 * k, 1.5 + 0.3 * k, -0.9, 'scared', ['scared', t]); n.head.rotation.y = 0.1; const w = Math.sin(t * 16) * 0.3 * k; S.leg.children.forEach((m) => { m.visible = true; }); S.foot(V(-0.2, 1.4, -2.2), V(-0.25, 2.0 + 0.2 * k, -0.2 + 0.6 * k), V(-0.2 + w * 0.3, 2.0, 0.6 + 0.9 * k), 0.15, -0.7, w); S.spot.position.set(0.4, 2.7, 3.4); S.spot.intensity = 5;
    dolly(cam, [0.0, 1.9, 6.3], [0.1, 1.85, 5.6], [0.5, 1.7, 0.8], [0.5, 1.7, 0.8], u, 50); shake(cam, t, 0.01 * k);
  }),
  // 13 "A máquina nunca comeu meia nenhuma..." — dois olhos acendem no tambor e os pés vão saindo pela borda
  LAV((S, t, u, cam) => {
    S.reset(t); escuro(S, 1); S.foam.visible = false; const k = ease(u); S.mon.root.visible = true; S.mon.soOlhos(u < 0.35); S.mon.pose(t, { pts: [V(0, 1.6, -6), V(0, 1.6, -4.4), V(0, 1.65, -3), V(0, 1.75, -1.7 + 0.9 * k)], look: V(0.1, 1.9, 6), s: 0.86, open: 0.1 + 0.25 * k, minZ: 99, tilt: 0.15 * Math.sin(t * 2) }); S.inn.position.set(0.3, 2.3, 0.6); S.inn.intensity = 0.6 + 3 * k; S.inn.color.set(0xffc0a0);
    const st = step(u, 0.3, 0.45); S.foot(V(-0.4, 1.2, -1.5), V(-0.6, 1.15, 0.1 * st - 0.4 * (1 - st)), V(-0.65, 1.05, -0.8 + 1.15 * st), -0.3, -0.2, 0.15 * Math.sin(t * 9)); S.leg.children.forEach((m) => { m.visible = true; });
    dolly(cam, [0.5, 1.9, 4.6], [0.15, 1.85, 2.9], [0, 1.75, 0], [0, 1.75, 0], u, 50);
  }),
  // 14 "é ele," — a cabeça pula pra fora
  LAV((S, t, u, cam) => {
    S.reset(t); escuro(S, 1); const k = ease(cl(u / 0.5)); S.mon.root.visible = true; S.mon.pose(t, { pts: [V(0, 1.6, -5), V(0, 1.6, -3), V(0, 1.6, -1), V(0, 1.75, -0.6 + 2.2 * k), V(0, 1.9, 0.2 + 2.4 * k)], look: V(0.1, 2.0, 7), s: 0.9 + 0.1 * k, open: 0.3 + 0.65 * k, minZ: -0.2, tilt: 0.1 }); S.spot.position.set(0.8, 3.2, 5.2); S.spot.intensity = 6;
    dolly(cam, [0.2, 1.9, 7.2], [0.2, 1.9, 6.7], [0, 1.95, 1], [0, 1.95, 1], u, 50); shake(cam, t, 0.02);
  }),
  // 15 "que tem cem pés." — REVELAÇÃO: ele se ergue até o teto, cheio de meia
  LAV((S, t, u, cam) => {
    S.reset(t); escuro(S, 1); const k = ease(cl((u + 0.1) / 0.5)); ergue(S, t, V(0.15, 2.6 + 2.3 * k, 2.5), { look: V(0.4, 2.2, 8.5), s: 1.1, open: 0.35 + 0.5 * step(u, 0.35, 0.55), tilt: 0.1 * Math.sin(t * 3), wig: 1.5, splay: 1.3 }); S.put(S.n, 1.2, 3.6, Math.PI - 0.3, 'scared', ['scared', t]); S.spot.position.set(0.6, 4.6, 6.4); S.spot.intensity = 10;
    dolly(cam, [0.5, 1.7, 8.4], [0.35, 1.5, 9.0], [0.0, 2.6, 2], [0.0, 3.1, 2], u, 60); shake(cam, t, 0.012);
  }),
  // 16 "E agora," — eu com a meia na mão, ele chegando por trás
  LAV((S, t, u, cam) => {
    S.reset(t); escuro(S, 1); const n = S.put(S.n, 0.4, 4.6, -0.1, 'scared', ['shake', t]); n.armR.rotation.set(-1.9, 0, -0.1); n.armL.rotation.set(-0.3, 0, -0.1); S.meia.visible = true; S.meia.position.copy(S.hand(n)); S.meia.position.y += 0.1; S.meia.scale.setScalar(1.1); ergue(S, t, V(-0.3, 3.75 - 0.45 * u, 3.0 + 0.3 * u), { look: V(0.9, 1.5, 7), s: 0.95, open: 0.15, bare: true, gaze: [0.2, 0.2] }); S.spot.position.set(0.6, 3.2, 7.2); S.spot.intensity = 6;
    dolly(cam, [0.35, 1.9, 9.3], [0.35, 1.95, 8.9], [0.35, 2.15, 4], [0.35, 2.25, 4], u, 54);
  }),
  // 17 "um pé dele tá descalço." — close no pé pelado mexendo os dedos no meio das meias
  LAV((S, t, u, cam) => {
    S.reset(t); escuro(S, 1); S.mon.root.visible = true; S.mon.pose(t, { pts: [V(0, 1.7, -2.2), V(0, 1.6, -0.3), V(-0.1, 1.2, 1.4), V(-0.2, 1.15, 3.0), V(-0.1, 1.3, 4.6), V(-0.9, 2.6, 5.3)], look: V(1.2, 0.5, 6.4), s: 0.8, open: 0.3, bare: true, splay: 0.75, wig: 0.5, minZ: -1 }); const p = new THREE.Vector3(); S.mon.root.updateWorldMatrix(true, true); S.mon.fav.foot.getWorldPosition(p); S.spot.position.set(p.x + 1.6, 2.6, p.z + 1.4); S.spot.intensity = 6;
    dolly(cam, [p.x + 2.0, 1.1, p.z + 3.6], [p.x + 1.4, 0.9, p.z + 2.6], [p.x - 0.1, p.y - 0.1, p.z], [p.x + 0.05, p.y - 0.35, p.z], u, 46);
  }),
  // 18 "E é por" — ele avança na câmera
  LAV((S, t, u, cam) => {
    S.reset(t); escuro(S, 1); ergue(S, t, V(0.1, 3.0 - 0.6 * u, 4.2 + 1.9 * u * u), { look: V(0.2, 1.9, 9.5), s: 1.1, open: 0.45 + 0.55 * u, bare: true, tilt: -0.12, wig: 1.8 }); S.spot.position.set(0.8, 3.6, 8.6); S.spot.intensity = 7;
    dolly(cam, [0.2, 2.1, 9.2], [0.2, 2.1, 9.2], [0.05, 2.4, 4], [0.05, 2.3, 4], u, 54); shake(cam, t, 0.02);
  }),
  // 19 "isso que..." — a mesma fileira de pés, com ele no meio (emenda no gancho)
  RUA((S, t, u, cam) => hook(S, t, u, cam, true)),
  // 20 (só capa)
  LAV((S, t, u, cam) => {
    S.reset(0.3); escuro(S, 1); const n = S.put(S.n, 0.62, 5.7, -0.1, 'scared', ['idle', 0]); n.root.position.y = -0.55; S.cesto.visible = false; n.armL.rotation.set(-1.9, 0, -0.75); S.meia.visible = true; S.meia.position.copy(S.hand(n, 'L')); S.meia.position.add(V(0.16, 0.52, 0)); S.meia.rotation.set(0, 0.5, -0.12); ergue(S, 0.3, V(-0.15, 2.75, 4.4), { look: V(0.1, 2.1, 9), s: 1.15, open: 0.8, tilt: 0.08, wig: 1.5, splay: 1.3 }); S.spot.position.set(0.8, 3.4, 8.2); S.spot.intensity = 6;
    dolly(cam, [0.15, 1.9, 9.1], [0.15, 1.9, 9.1], [0, 2.85, 4], [0, 2.85, 4], u, 56);
  }),
];
