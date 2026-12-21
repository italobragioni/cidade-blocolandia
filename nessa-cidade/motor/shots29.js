// "Nessa cidade" — todo mundo pula a poça da rua. Cortes a cada ~1–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, ease } from './shots.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x) => Math.max(0, Math.min(1, x));
const step = (u, a, b) => ease(cl((u - a) / (b - a)));
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const R = (run) => ({ set: 'ruaPoca', run });
const noite = (S, k = 1) => { S.tarde(1); S.key.position.set(2.5, 5, 9); S.key.intensity = 7 * k; S.rim.position.set(-5, 6, -5); S.rim.intensity = 10; };
// Asfaltão fora da rua
const sai = (S, t, o) => { S.rosto.visible = false; S.duck.visible = false; S.buraco.visible = true; S.mon.root.visible = true; S.mon.pose(t, o); };
const hook = (S, t, u, cam, fim) => {
  S.reset(t);
  const L = [S.kids[0], S.kids[2], S.kids[1]];
  if (!fim) {
    L.forEach((c, i) => S.pulo(c, [-2.0, -2.5, -1.4][i], u * 0.95 + 0.3 - i * 0.3, t, 1.5, 'laugh')); S.splash(cl(u * 1.3), V(-2, 0, 0.2), 0.5);
    dolly(cam, [-1.3, 0.7, 6.7], [-1.6, 0.75, 6.0], [-1.95, 1.5, 0], [-1.95, 1.55, 0], u, 56); return;
  }
  // a mesma fila pulando... e a poça olhando; a bota amarela boiando
  L.forEach((c, i) => S.pulo(c, [-2.0, -2.5, -1.4][i], u * 0.9 + 0.12 - i * 0.28, t, 1.6, 'scared'));
  S.A.draw(t, { eye: 1, open: 0.62 + 0.3 * step(u, 0, 0.3), look: [0.5 * Math.sin(t * 3), -0.1], rings: 0 }); S.A.mat.emissiveIntensity = 0.5; S.duck.position.set(-3.1, 0, 0.75);
  S.solta.visible = true; S.solta.position.set(-1.0, 0.72 + 0.04 * Math.sin(t * 5), 0.95); S.solta.rotation.set(0.15, -0.5, 0.22 + 0.08 * Math.sin(t * 4)); S.solta.scale.setScalar(0.8);
  dolly(cam, [-1.4, 2.5, 7.0], [-1.6, 2.2, 6.3], [-1.95, 1.15, 0], [-1.95, 1.25, 0], u, 54);
};

export const SHOTS = [
  // 0 "Nessa cidade," — GANCHO: criançada voando por cima da poça, câmera no chão
  R((S, t, u, cam) => hook(S, t, u, cam, false)),
  // 1 "todo mundo pula a poça da rua." — a fila inteira, um pulo atrás do outro
  R((S, t, u, cam) => {
    S.reset(t); const Q = [S.kids[1], S.tio, S.kids[0], S.vovo, S.kids[2]]; Q.forEach((c, i) => { const p = u * 1.45 + 0.4 - i * 0.42; if (p > 0) S.pulo(c, -2, p, t, 1.6, 'laugh'); else S.put(c, -2 - 0.25 * (i % 2), -2.9 + p * 3.4, 0, 'smile', ['walk', t + i]); if (p > 1) { c.root.position.z = 2.3 + (p - 1) * 5; c.root.position.x = -2 - (p - 1) * 6; c.pose('run', t); } });
    dolly(cam, [2.6, 2.6, 8.6], [1.9, 2.3, 8.0], [-1.3, 1.3, -0.2], [-1.4, 1.35, -0.2], u, 54);
  }),
  // 2 "O carteiro pula," — cartas voando
  R((S, t, u, cam) => {
    S.reset(t); const p = 0.25 + 0.5 * u; const c = S.pulo(S.carteiro, -2, p, t, 1.5, 'shout'); const o = c.root.position; S.cartas.forEach((k, i) => { k.visible = true; const a = i * 2.1; k.position.set(o.x + 0.7 + Math.cos(a) * (0.4 + u * 1.3), o.y + 1.5 + (i % 4) * 0.45 + u * 0.8, o.z - 0.4 + Math.sin(a) * 0.7 * u); k.rotation.set(t * 3 + i, t * 2 + i, i); });
    dolly(cam, [-1.2, 0.7, 5.6], [-1.3, 0.8, 5.2], [-1.9, 2.2, 0], [-1.9, 2.3, 0], u, 58);
  }),
  // 3 "a minha vó pula..." — de bengala
  R((S, t, u, cam) => {
    S.reset(t); const p = 0.15 + 0.6 * u; const c = S.pulo(S.vovo, -2, p, t, 1.4, 'grandma'); c.legL.rotation.x = -1.4; c.legR.rotation.x = -1.4; c.armR.rotation.set(-0.5, 0, 1.1 + 0.3 * Math.sin(t * 8)); c.armL.rotation.set(-0.5, 0, -1.9); c.body.rotation.z = 0.1 * Math.sin(t * 5);
    dolly(cam, [-2.9, 0.8, 5.4], [-2.8, 0.9, 5.0], [-1.95, 1.9, 0], [-1.95, 2.0, 0], u, 58);
  }),
  // 4 "até o cachorro, que já usa boia."
  R((S, t, u, cam) => {
    S.reset(t); const p = step(u, 0.02, 0.98) * 0.72 + 0.12; const d = S.dog; d.root.visible = true; d.root.position.set(-2, 1.25 * 4 * p * (1 - p), -2.6 + 4.6 * p); d.root.rotation.set(-0.35 + 0.6 * p, 0.35, 0); d.legs.forEach((l, i) => { l.rotation.x = (i < 2 ? -1.0 : 1.0) * Math.sin(p * Math.PI) + 0.25 * Math.sin(t * 16 + i); }); S.put(S.n, -3.9, 0.3, 0.75, 'laugh', ['idle', t]).armR.rotation.x = -1.3 + 0.2 * Math.sin(t * 9);
    dolly(cam, [-1.0, 1.2, 6.9], [-1.2, 1.3, 6.3], [-2.2, 1.65, 0], [-2.2, 1.75, 0], u, 54);
  }),
  // 5 "Faz um ano que não chove..." — calorão, 43°C
  R((S, t, u, cam) => {
    S.reset(t); S.relo.visible = true; S.relo.position.set(-2.1, 0, 0.2); S.duck.visible = false; S.rosto.visible = false; const n = S.put(S.n, -1.35, 2.0, 0.05, 'tired', ['idle', t]); n.armR.rotation.set(-2.3, 0, 0.25 + 0.25 * Math.sin(t * 13)); n.head.rotation.x = -0.12; n.body.rotation.z = 0.05 * Math.sin(t * 2.5); S.sun.intensity = 3.4; S.hemi.color.set(0xfff0c8);
    dolly(cam, [-1.3, 1.6, 7.6], [-1.5, 2.0, 6.7], [-1.65, 2.5, 0], [-1.7, 2.7, 0], u, 50);
  }),
  // 6 "e a poça nunca seca." — close na poça com o patinho
  R((S, t, u, cam) => {
    S.reset(t); S.duck.position.set(-2.1 + 0.25 * Math.sin(t * 1.5), 0.03 * Math.sin(t * 5), 0.15); S.duck.scale.setScalar(1.25);
    dolly(cam, [-1.0, 2.5, 3.6], [-1.4, 1.9, 2.8], [-2.0, 0.1, 0], [-2.05, 0.2, 0.05], u, 52);
  }),
  // 7 "A minha mãe diz que é pra" — mãe de dedo em pé na frente da poça
  R((S, t, u, cam) => {
    S.reset(t); const m = S.put(S.mom, -1.35, -0.1, -0.15, Math.sin(t * 16) > 0 ? 'shout' : 'angry', ['idle', t]); m.root.position.set(-0.2, 0, 1.5); m.armR.rotation.set(-2.5, 0, 0.18 * Math.sin(t * 12)); const n = S.put(S.n, -1.75, 2.0, 0.55, 'neutral', ['idle', t]); n.head.rotation.x = -0.25; n.head.rotation.y = 0.35;
    dolly(cam, [-0.7, 1.9, 8.2], [-0.65, 2.0, 7.4], [-0.75, 1.65, 1.5], [-0.7, 1.75, 1.5], u, 50);
  }),
  // 8 "não sujar o tênis." — eu olho pra baixo; atrás de mim a poça mexe
  R((S, t, u, cam) => {
    S.reset(t); const n = S.put(S.n, -0.55, 1.3, -0.15, 'neutral', ['idle', t]); n.head.rotation.x = 0.3 * step(u, 0, 0.3); n.legR.rotation.x = -0.7 * step(u, 0.15, 0.45); const k = 0.4 * step(u, 0.6, 0.8); S.A.draw(t, { eye: k, look: [0.55, 0.45], rings: 1 - k }); S.duck.position.set(-3.1, 0, -0.5);
    dolly(cam, [-1.7, 3.4, 7.2], [-1.6, 3.2, 6.5], [-1.35, 0.8, 0.6], [-1.35, 0.8, 0.6], u, 48);
  }),
  // 9 "Aí ontem eu calcei a bota..." — bota amarela batendo no chão
  R((S, t, u, cam) => {
    S.reset(t); noite(S); const n = S.put(S.n, -2, -1.6, 0, 'determined', ['idle', t]); S.boots.forEach((b) => { b.visible = true; }); const w = Math.sin(t * 9); n.legL.rotation.x = -0.6 * Math.max(0, w); n.legR.rotation.x = -0.6 * Math.max(0, -w); n.armL.rotation.set(0.2, 0, -0.75); n.armR.rotation.set(0.2, 0, 0.75);
    dolly(cam, [-1.4, 0.5, 2.3], [-1.6, 1.0, 3.1], [-2, 0.5, -1.6], [-2, 1.15, -1.6], u, 52);
  }),
  // 10 "e pulei bem no meio." — TCHIBUM
  R((S, t, u, cam) => {
    S.reset(t); noite(S); const p = cl(u / 0.5); const n = S.pulo(S.n, -2, p * 0.5, t, 1.9, 'laugh'); S.boots.forEach((b) => { b.visible = true; }); const q = p < 1 ? p : 1; n.root.position.set(-2, q < 1 ? 2.1 * 4 * (0.25 + 0.75 * q) * (1 - (0.25 + 0.75 * q)) : -0.12, -1.8 + 1.8 * q); if (p >= 1) { n.pose('idle', t); n.armL.rotation.z = -1.6; n.armR.rotation.z = 1.6; } else { n.legL.rotation.x = -1.0; n.legR.rotation.x = -1.0; } S.splash(cl((u - 0.48) / 0.6), V(-2, 0, 0), 1.25); S.duck.position.set(-3.0, 0.8 * Math.sin(Math.PI * cl((u - 0.48) / 0.4)), 0.5);
    dolly(cam, [-1.2, 0.9, 5.6], [-1.4, 1.1, 4.9], [-2, 1.4, 0], [-2, 1.05, 0], u, 56); if (u > 0.48) shake(cam, t, 0.03 * (1 - u));
  }),
  // 11 "A água tava quente..." — vapor subindo, bota na água
  R((S, t, u, cam) => {
    S.reset(t); noite(S); const n = S.put(S.n, -2, -0.1, 0.1, u > 0.45 ? 'scared' : 'neutral', ['idle', t], -0.1); S.boots.forEach((b) => { b.visible = true; }); n.head.rotation.x = 0.4 * step(u, 0.1, 0.4); n.armL.rotation.z = -0.6; n.armR.rotation.z = 0.6; S.vapor(t); S.duck.position.set(-3.0, 0, 0.45); S.low.position.set(-2, 0.5, 1.4); S.low.intensity = 2;
    dolly(cam, [-1.4, 1.9, 4.6], [-1.6, 1.8, 3.9], [-2, 1.0, 0], [-2, 1.05, 0], u, 50);
  }),
  // 12 "e a poça... piscou." — de cima: fecha, abre, e é um olho
  R((S, t, u, cam) => {
    S.reset(t); noite(S); const c = step(u, 0.22, 0.4), o = step(u, 0.55, 0.72); S.A.draw(t, { eye: u > 0.45 ? 1 : 0, open: 1 - c + o, look: [0.25 * Math.sin(t * 2), -0.35 * o], rings: u < 0.4 ? 1 : 0 }); S.A.mat.emissiveIntensity = 0.45; const n = S.put(S.n, -2 , -1.75 - 0.15 * o, 0, 'scared', [u > 0.5 ? 'scared' : 'idle', t]); S.boots.forEach((b) => { b.visible = true; }); n.head.rotation.x = 0.3; S.duck.position.set(-3.45, 0, 1.2);
    dolly(cam, [-1.8, 4.6, 3.9], [-1.95, 4.0, 3.3], [-2, 0.1, -0.35], [-2, 0.2, -0.4], u, 52); if (u > 0.55) shake(cam, t, 0.012);
  }),
  // 13 "Nunca foi uma poça..." — o olho me segue enquanto eu ando de ré
  R((S, t, u, cam) => {
    S.reset(t); noite(S); const x = -3.3 + 2.4 * ease(u); S.A.draw(t, { eye: 1, open: 0.92, look: [-0.75 + 1.5 * ease(u), -0.45], rings: 0 }); S.A.mat.emissiveIntensity = 0.5; const n = S.put(S.n, x, -2.0, 0.0, 'scared', ['walk', t]); S.boots.forEach((b) => { b.visible = true; }); n.armL.rotation.set(-1.3, 0, 0.3); n.armR.rotation.set(-1.3, 0, -0.3); n.head.rotation.x = 0.25; S.duck.position.set(-3.3, 0, 1.35); S.low.position.set(-2, 1.2, 0); S.low.intensity = 3;
    dolly(cam, [-2.0, 2.9, 4.6], [-1.9, 2.6, 4.1], [-2.0, 0.6, -0.8], [-1.9, 0.6, -0.8], u, 54);
  }),
  // 14 "é o olho dele." — do alto: abre o OUTRO olho
  R((S, t, u, cam) => {
    S.reset(t); noite(S); const o = step(u, 0.12, 0.4); const lk = [-0.1, 0.55]; S.A.draw(t, { eye: 1, look: lk, open: 0.95, rings: 0 }); S.B.m.visible = true; S.B.draw(t, { eye: 1, look: lk, open: Math.max(0.02, o * 0.95), rings: 0 }); S.A.mat.emissiveIntensity = S.B.mat.emissiveIntensity = 0.5; const n = S.put(S.n, 0.1, 3.4, Math.PI, 'scared', ['scared', t]); S.boots.forEach((b) => { b.visible = true; }); S.duck.position.set(-3.6, 0, 1.4);
    dolly(cam, [0, 7.2, 8.0], [0, 8.8, 8.4], [0, 0, 0.9], [0, 0, 1.4], u, 52); shake(cam, t, 0.012);
  }),
  // 15 "E a faixa de pedestre..." — eu em cima da faixa, ela treme e abre uma fresta
  R((S, t, u, cam) => {
    S.reset(t); noite(S); S.setBoca(0.35 * step(u, 0.5, 0.95)); S.B.m.visible = true; for (const e of [S.A, S.B]) { e.draw(t, { eye: 1, look: [0, 0.7], open: 0.7, rings: 0 }); e.mat.emissiveIntensity = 0.5; } const n = S.put(S.n, 0, 5.2, 0, 'scared', ['idle', t]); S.boots.forEach((b) => { b.visible = true; }); n.head.rotation.x = 0.45 * step(u, 0.05, 0.35); n.armL.rotation.z = -0.8; n.armR.rotation.z = 0.8; n.body.rotation.z = 0.05 * Math.sin(t * 30) * step(u, 0.4, 0.6); S.duck.visible = false;
    dolly(cam, [0.7, 3.2, 10.6], [0.3, 3.6, 10.2], [0, 0.9, 4.6], [0, 0.6, 4.2], u, 52); if (u > 0.45) shake(cam, t, 0.02);
  }),
  // 16 "são os dentes." — do alto: a boca abre inteira na rua
  R((S, t, u, cam) => {
    S.reset(t); noite(S, 1.3); const o = step(u, 0.0, 0.45); S.setBoca(0.35 + 2.3 * o); S.B.m.visible = true; for (const [e, s] of [[S.A, 1], [S.B, -1]]) { e.draw(t, { eye: 1, look: [0.15 * s, 0.6], open: 0.95, rings: 0 }); e.mat.emissiveIntensity = 0.55; } const n = S.put(S.n, 0.1, 9.0 + 0.6 * o, Math.PI, 'scared', ['scared', t]); S.boots.forEach((b) => { b.visible = true; }); S.duck.position.set(-3.6, 0, 1.4);
    dolly(cam, [0, 11.5, 11.8], [0, 12.6, 12.2], [0, 0, 3.4], [0, 0, 3.5], u, 52); shake(cam, t, 0.025);
  }),
  // 17 "E eu acabei de" — REVELAÇÃO: a rua se levanta
  R((S, t, u, cam) => {
    S.reset(t); noite(S, 1.3); const k = ease(cl(u * 1.05 + 0.1)); sai(S, t, { p: V(0, -0.6 + 3.9 * k, 2.2), look: V(0.2, 2.2, 13), s: 1.9, open: 0.15 + 0.3 * k, gaze: [0.25, 0], tilt: 0.05 * Math.sin(t * 5), hL: V(-3.4, 0.35 , 4.2), hR: V(3.4, 0.35, 4.2) }); S.put(S.n, 1.7, 7.0, Math.PI - 0.2, 'scared', ['scared', t]); S.boots.forEach((b) => { b.visible = true; });
    dolly(cam, [0.4, 1.6, 15.2], [0.3, 1.5, 15.8], [0.1, 1.9, 2], [0.1, 2.6, 2], u, 56); shake(cam, t, 0.03);
  }),
  // 18 "acordar ele." — close: bocejo cheio de faixa de pedestre
  R((S, t, u, cam) => {
    S.reset(t); noite(S, 1.2); const o = step(u, 0.05, 0.5); sai(S, t, { p: V(-0.1, 3.0, 3.0), look: V(0.2, 2.5, 13), s: 1.95, open: 0.3 + 0.7 * o, lid: 0.55 + 0.45 * o, gaze: [0.22, 0.05], tilt: 0.05 * Math.sin(t * 3), hL: V(-3.0, 4.6, 5.0), hR: V(3.0, 4.6, 5.0) }); S.put(S.n, 1.0, 7.0, -0.1, 'scared', ['scared', t]); S.boots.forEach((b) => { b.visible = true; });
    dolly(cam, [0.3, 2.0, 14.6], [0.25, 2.0, 13.2], [0.05, 2.7, 3], [0.05, 2.7, 3], u, 52); shake(cam, t, 0.012);
  }),
  // 19 "E é por" — ele cai de boca na câmera
  R((S, t, u, cam) => {
    S.reset(t); noite(S); const k = u * u; S.key.position.set(1, 4, 11); sai(S, t, { p: V(0, 3.0 - 0.7 * k, 3.4 + 4.6 * k), look: V(0, 1.9, 14), s: 1.95, open: 0.5 + 0.5 * u, gaze: [0.1, 0], tilt: -0.08, hL: V(-1.9, 1.5, 5.8 + 3.4 * k), hR: V(1.9, 1.5, 5.8 + 3.4 * k) });
    dolly(cam, [0, 2.1, 13.5], [0, 2.1, 13.5], [0, 2.4, 4], [0, 2.2, 4], u, 54); shake(cam, t, 0.025);
  }),
  // 20 "isso que..." — mesma fila pulando; a poça agora olha (emenda no gancho)
  R((S, t, u, cam) => hook(S, t, u, cam, true)),
  // 21 (só capa)
  R((S, t, u, cam) => {
    S.reset(0.3); noite(S, 1.1); sai(S, 0.3, { p: V(-0.1, 2.75, 5.3), look: V(0.1, 2.1, 14), s: 1.7, open: 0.85, gaze: [0.12, 0.05], tilt: 0.05, hL: V(-1.75, 0.95, 8.0), hR: V(5, 0.3, 5) }); S.put(S.n, 0.66, 8.9, -0.15, 'scared', ['idle', 0.3], -0.75);
    dolly(cam, [0.1, 1.9, 13.4], [0.1, 1.9, 13.4], [0, 2.95, 5], [0, 2.95, 5], u, 52);
  }),
];
