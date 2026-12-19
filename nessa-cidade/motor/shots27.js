// "Nessa cidade" — o semáforo de quatro cores. Cortes a cada ~1–2,4s, final em loop.
import * as THREE from 'three';
import { dolly, ease } from './shots.js';
import { cover } from './sets25.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x) => Math.max(0, Math.min(1, x));
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const R = (run) => ({ set: 'cruzamento', run });
const step = (u, a, b) => ease(cl((u - a) / (b - a)));
// fileira da calçada; k = quanto as mãos tapam os olhos
const row = (S, t, k, eu = true) => {
  const P = [[S.vovo, -2.5, -5.4], [S.mom, -0.55, -5.1], [S.kids[0], -1.55, -4.6], [S.tio, 1.5, -5.7], [S.kids[1], 1.35, -4.55]]; if (eu) P.push([S.narrator, 0.4, -4.55]);
  P.forEach(([c, x, z], i) => { const q = ease(cl(k * 1.6 - i * 0.1)); S.put(c, x, z, 0, q > 0.5 ? 'asleep' : 'smile', ['idle', t + i]); cover(c, q); });
};
const hook = (S, t, u, cam, fim) => {
  S.reset(t); S.sem.rotation.z = Math.sin(t * 5) * 0.05;
  if (fim) { S.roxo(1); S.put(S.narrator, 2.1, -4.45, 0, 'cry', ['sit', t]); S.narrator.root.position.y = 6.75; cover(S.narrator, 0.55 + 0.45 * Math.sin(t * 5)); S.zebra(t, { hip: V(2.1, 6, -9.3), feet: [V(3, 0, -9.3), V(1, 0, -9.3)], h: V(2.2, 10.0 + 0.1 * Math.sin(t * 4), -6.6), s: 1.3, look: V(1.8, 6.6, 6), open: 0.5, dir: 0, hands: [V(3.05, 6.2, -4.6), V(1.15, 6.2, -4.6)], gaze: [0.1, 0.1] }); S.key.position.set(1.5, 7.5, 0.5); S.key.intensity = 12; }
  else { const k = u < 0.2 ? 'r' : u < 0.38 ? 'y' : u < 0.56 ? 'g' : 'p'; S.sem.set(k); if (k === 'p') S.roxo(1); }
  if (fim) dolly(cam, [1.4, 4.9, 3.6], [1.45, 4.8, 2.9], [2.0, 6.9, -4.5], [2.05, 6.75, -4.5], u, 54); else dolly(cam, [1.3, 4.3, 1.4], [1.5, 4.6, 0.7], [2.0, 5.75, -4.5], [2.05, 5.85, -4.5], u, 54);
};
// andando na ponta do pé, de +z pra -z
const walk = (S, t, z, ph, o = {}) => {
  const a = Math.sin(ph), f = (s) => V(s * 0.95, Math.max(0, Math.cos(ph) * s) * 1.6, z + -a * s * 1.7); const hip = V(0, 7.6 + Math.abs(a) * -0.3, z);
  S.zebra(t, { hip, feet: [f(-1), f(1)].reverse(), h: V(Math.sin(t * 2) * 0.15, 11.0, z - 1.9), look: V(0, 8.5, z - 12), open: 0.12, eye: 0.6, dir: Math.PI, ...o });
};

export const SHOTS = [
  // 0 "Nessa cidade," — GANCHO: close no semáforo trocando de cor até acender o ROXO
  R((S, t, u, cam) => hook(S, t, u, cam, false)),
  // 1 "o semáforo tem quatro cores." — eu apontando pra cima, semáforo roxo em cima de mim
  R((S, t, u, cam) => {
    S.reset(t); S.sem.set(['r', 'y', 'g', 'p'][Math.floor(t * 5) % 4]); const n = S.put(S.narrator, 1.0, -3.9, 0.25, 'smile', ['idle', t]); n.armR.rotation.set(-2.7 + Math.sin(t * 9) * 0.1, 0, -0.1); n.head.rotation.x = -0.12;
    dolly(cam, [0.9, 1.0, 2.6], [1.1, 1.1, 1.9], [1.5, 3.7, -4.5], [1.5, 3.7, -4.5], u, 58);
  }),
  // 2 "No vermelho para," — o carro freando na cara da câmera
  R((S, t, u, cam) => {
    S.reset(t); const k = ease(cl(u / 0.6)); S.car(S.carA, -9 + 5.2 * k, -2, 1).drive(t, 1 - k); S.carA.b.rotation.x = 0.1 * Math.sin(cl((u - 0.45) / 0.4) * Math.PI); S.carA.who.setFace('shout');
    dolly(cam, [2.2, 1.5, -0.6], [1.7, 1.5, -0.9], [-4, 1.5, -2], [-4, 1.5, -2], u, 46); shake(cam, t, 0.006);
  }),
  // 3 "no verde anda..." — a moto arranca pra cima da câmera
  R((S, t, u, cam) => {
    S.reset(t); S.sem.set('g'); S.moto.visible = true; S.moto.position.set(-5.5 + 5.2 * u * u, 0, -1.6); S.moto.rotation.set(0, Math.PI / 2, 0); S.moto.rotation.z = Math.sin(t * 9) * 0.03; S.mw.forEach((w) => { w.rotation.x = t * 14; }); S.boy.pose('sitdesk', t); S.boy.setFace('laugh'); S.car(S.carB, -8.5 + 3 * u, -2.6, 1).drive(t, 1);
    dolly(cam, [2.6, 1.2, 0.8], [2.9, 1.3, 1.0], [-3.4, 1.9, -1.7], [-0.6, 1.9, -1.6], u, 48);
  }),
  // 4 "e no roxo," — a lente roxa acende e a rua inteira fica roxa
  R((S, t, u, cam) => {
    S.reset(t); S.sem.set('g'); if (u > 0.22) S.roxo(1); S.rim.position.set(2.1, 4, -2.8); S.rim.intensity = u > 0.22 ? 10 : 0;
    dolly(cam, [1.9, 3.3, -0.6], [2.05, 3.6, -1.9], [2.1, 4.3, -4.5], [2.1, 4.05, -4.5], u, 48); shake(cam, t, u > 0.22 && u < 0.5 ? 0.02 : 0);
  }),
  // 5 "todo mundo fecha o olho." — a calçada inteira tapando os olhos
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); row(S, t, cl((u - 0.05) / 0.5)); S.key.position.set(0, 3.5, 0); S.key.intensity = 6;
    dolly(cam, [-0.5, 1.9, 4.0], [-0.4, 1.9, 2.8], [-0.35, 2.1, -5], [-0.35, 2.1, -5], u, 50);
  }),
  // 6 "O guarda fecha," — apito na boca, mão de PARE e tapa o olho
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); const k = step(u, 0.3, 0.6); const g = S.put(S.guarda, -0.3, -1.2, 0.1, k > 0.4 ? 'asleep' : 'determined', ['idle', t]); g.root.position.y = 0; g.armR.rotation.set(-1.5, 0, 0); cover(g, k, k); S.car(S.carA, -4.9, -2.2, 1); S.carA.who.setFace('asleep'); cover(S.carA.who, 1); S.key.position.set(0.8, 3.2, 2); S.key.intensity = 5;
    dolly(cam, [0.4, 2.0, 2.6], [0.1, 2.1, 1.9], [-0.3, 2.0, -1.2], [-0.3, 2.05, -1.2], u, 50);
  }),
  // 7 "o motoboy fecha..." — na moto, as duas mãos na cara
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); const k = step(u, 0.2, 0.5); S.moto.visible = true; S.moto.position.set(-2.6, 0, -1.6); S.moto.rotation.set(0, Math.PI / 2 - 0.5, 0.0); S.boy.pose('sitdesk', t); S.boy.setFace(k > 0.5 ? 'asleep' : 'scared'); cover(S.boy, k); S.moto.rotation.z = 0.06 * Math.sin(t * 5) * k; S.key.position.set(0.6, 3.2, 1.6); S.key.intensity = 5;
    dolly(cam, [0.9, 1.9, 2.4], [0.5, 2.0, 1.7], [-2.4, 1.85, -1.4], [-2.4, 1.9, -1.4], u, 48);
  }),
  // 8 "até o cachorro fecha." — o cachorro tapa o olho com as patas
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); const k = step(u, 0.25, 0.5); const d = S.dog; d.root.visible = true; d.root.position.set(0, 0.35, -5.2); d.root.rotation.y = 0.25; d.pose('stand', t); d.body.rotation.x = -0.5; d.legs[2].rotation.x = d.legs[3].rotation.x = 1.0; d.head.rotation.set(0.5, 0, 0.12 * Math.sin(t * 4)); d.legs[0].rotation.set(-2.35 * k, 0, -0.02 * k); d.legs[1].rotation.set(-2.35 * k, 0, 0.02 * k); d.legs[0].scale.y = d.legs[1].scale.y = 1 + 0.55 * k; d.tail.rotation.y = Math.sin(t * 12) * 0.5; S.dogEyes(k); S.key.position.set(0.8, 2.6, -1.5); S.key.intensity = 5;
    dolly(cam, [0.9, 1.5, -0.8], [0.7, 1.6, -1.4], [0, 1.6, -5], [0, 1.65, -5], u, 46);
  }),
  // 9 "A minha mãe diz" — a mãe de mão no olho, falando, e eu olhando pra ela
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); S.put(S.mom, -0.5, -5.0, 0.15, Math.sin(t * 16) > 0 ? 'asleep' : 'sleepy', ['idle', t]); cover(S.mom, 0, 1); S.mom.head.rotation.x = 0.1; S.put(S.narrator, 0.75, -4.7, -0.55, 'neutral', ['idle', t]); S.narrator.head.rotation.set(-0.3, -0.35, 0); S.key.position.set(0.8, 3.2, -1.2); S.key.intensity = 6;
    dolly(cam, [0.6, 1.9, 0.5], [0.5, 2.0, -0.1], [0.15, 2.0, -5], [0.15, 2.05, -5], u, 50);
  }),
  // 10 "que é pra descansar a vista." — a mão dela desce e tapa a minha cara
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); S.put(S.mom, -0.95, -4.9, 0, 'asleep', ['idle', t]); const k = step(u, 0.15, 0.4); S.mom.armR.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), V(0.55, 0.04, 0.6).normalize()), k); S.put(S.narrator, 0.35, -5.0, 0, k > 0.6 ? 'angry' : 'neutral', ['idle', t]); S.narrator.head.rotation.z = Math.sin(t * 8) * 0.08 * k; S.key.position.set(0.8, 2.8, -1.6); S.key.intensity = 5;
    dolly(cam, [0.5, 1.6, 0.2], [0.2, 1.8, -0.3], [-0.2, 1.95, -5], [-0.15, 2.05, -5], u, 46);
  }),
  // 11 "Ontem, no roxo," — eu de mãos na cara no meio de todo mundo
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); row(S, t, 1); S.key.position.set(0.8, 2.8, -1.4); S.key.intensity = 5;
    dolly(cam, [0.7, 1.75, 0.0], [0.5, 1.8, -1.5], [0.2, 1.8, -5], [0.4, 1.8, -5], u, 46);
  }),
  // 12 "eu abri um olho só." — a mão abaixa e aparece um olhão arregalado
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); row(S, t, 1); const n = S.narrator; n.setFace('scared'); n.pose('idle', t); n.head.rotation.set(0, 0, 0); cover(n, 1 - 0.62 * step(u, 0.25, 0.55), 1); S.key.position.set(0.2, 2.4, -2.2); S.key.intensity = 4;
    dolly(cam, [0.45, 1.85, -2.4], [0.3, 1.9, -3.0], [0.4, 1.95, -4.6], [0.36, 1.95, -4.6], u, 44);
  }),
  // 13 "Tinha uma perna na minha frente..." — o pezão listrado pousa na ponta do dedo
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); row(S, t, 1); const n = S.narrator; n.root.position.x = 0.6; S.kids[1].root.position.x = 2.0; n.setFace('scared'); n.pose('idle', t); cover(n, 0.25, 1); n.head.rotation.y = -0.25; const k = ease(cl(u / 0.45));
    S.zebra(t, { hip: V(-1.2, 8.5, 0), feet: [V(-1.5, 0, 5), V(-0.35, 3.2 * (1 - k), -2.4)], h: V(0, 11.5, -2), look: V(0, 9, -12), dir: Math.PI - 0.3, tip: 1 }); S.key.position.set(1.2, 2.6, 0.4); S.key.intensity = 7;
    dolly(cam, [0.9, 0.9, 1.6], [0.7, 0.95, 0.9], [0.0, 1.5, -4], [0.0, 1.6, -4], u, 50); if (u > 0.42 && u < 0.65) shake(cam, t, 0.03);
  }),
  // 14 "da altura do poste." — a câmera sobe pela perna
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); const n = S.put(S.narrator, 0.95, -5.2, 0, 'scared', ['idle', t]); n.head.rotation.x = -0.4 * u; 
    walk(S, t, -0.6, 0.5 + 0.2 * u, { h: V(0.2, 11.2, -1.6), look: V(-5, 9, -8) }); S.key.position.set(0.5, 4.5, -5); S.key.intensity = 10;
    dolly(cam, [0.9, 1.5, -8.4], [0.8, 1.2, -8.6], [0.2, 1.6, -1], [0.1, 6.9, -1], u, 56);
  }),
  // 15 "O roxo nunca foi pra descansar..." — de lado: ele passa por cima dos carros, todo mundo de olho tapado
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); S.sleepers(t); S.carB.visible = false; row(S, t, 1, false); walk(S, t, 2.6 - 2.6 * u, t * 3.2 + 0.4); S.key.position.set(7, 7, 2); S.key.intensity = 10;
    dolly(cam, [12.5, 3.4, 3.2], [11.5, 3.6, 2.6], [0, 6.3, 0.2], [0, 6.3, -0.8], u, 54);
  }),
  // 16 "é a vez dele atravessar." — de frente, vindo na ponta do pé
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); S.sleepers(t); walk(S, t, 2.4 - 2.2 * u, t * 3.2 + 1.5, { look: V(0.3, 4.5, -14), eye: 0.75, open: 0.25, tilt: Math.sin(t * 3) * 0.12 }); S.key.position.set(0.5, 8, -4.5); S.key.intensity = 14;
    dolly(cam, [0.8, 1.6, -9.0], [0.6, 1.6, -8.6], [0, 6.3, 0], [0, 6.5, 0], u, 64);
  }),
  // 17 "E ele viu que" — ele para e os olhos viram pra mim
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); const k = step(u, 0.35, 0.55); S.zebra(t, { hip: V(0.4, 7.4, 1.5), feet: [V(1.2, 0, 1), V(-0.6, 0, 2.4)], h: V(0, 8.6, -1.6), s: 1.1, look: V(-6 * (1 - k) + 0.5 * k, 8.6 - 4.2 * k, -9), open: 0.1, eye: 0.6 + 0.45 * k, gaze: [0.1 * k, 0] }); S.key.position.set(0.8, 8.2, -5.5); S.key.intensity = 11;
    dolly(cam, [0.9, 6.0, -7.2], [0.6, 6.4, -6.0], [0, 8.3, -1.6], [0, 8.4, -1.6], u, 46);
  }),
  // 18 "eu tava olhando." — REVELAÇÃO: a cabeça desce até a minha cara e abre o sorrisão
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); S.sleepers(t); const k = ease(cl((u + 0.12) / 0.4)), o = step(u, 0.22, 0.42); const n = S.put(S.narrator, 0.72, -5.4, Math.PI * step(u, 0.12, 0.34), 'scared', ['shake', t]); if (u > 0.23) { n.armL.rotation.set(-2.5, 0, 0.1); n.armR.rotation.set(-0.3, 0, 0.12); }
    S.zebra(t, { hip: V(-0.6, 7.2, 2.5), feet: [V(0.9, 0, 2.5), V(-2.0, 0, 3)], h: V(-0.2, 8.5 - 5.5 * k, -2.6 - 0.7 * u), s: 1.45, look: V(0.2, 1.9, -9.5), open: o * (0.85 + 0.12 * Math.sin(t * 14)), tilt: 0.14 * Math.sin(t * 2), hands: [V(1.9, 0.9, -3.4), V(-2.4, 0.9, -3.4)], tip: 0.2 }); S.key.position.set(0.8, 3.6, -6.8); S.key.intensity = 12;
    dolly(cam, [0.35, 1.7, -10.0], [0.3, 1.75, -9.2], [0.1, 2.6, -3], [0.1, 2.55, -3], u, 50); shake(cam, t, 0.012);
  }),
  // 19 "E é por" — ele avança de bocona aberta em cima da câmera
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); S.sleepers(t); S.zebra(t, { hip: V(-0.6, 7.2, 2.5), feet: [V(0.9, 0, 2.5), V(-2.0, 0, 3)], h: V(0, 2.7 - 0.2 * u, -3.6 - 1.3 * u * u), s: 1.5, look: V(0.2, 2.2, -10), open: 0.6 + 0.4 * u, tilt: -0.12, hands: [V(1.9, 2.2 + u, -4.4 - u), V(-1.9, 2.2 + u, -4.4 - u)], tip: 0.2 }); S.key.position.set(0.8, 3.6, -8.2); S.key.intensity = 12;
    dolly(cam, [0.2, 2.2, -9.6], [0.2, 2.2, -9.6], [0.05, 2.6, -3], [0.05, 2.5, -3], u, 50); shake(cam, t, 0.02);
  }),
  // 20 "isso que..." — o mesmo semáforo, roxo, comigo em cima e ele atrás (emenda no gancho)
  R((S, t, u, cam) => hook(S, t, u, cam, true)),
  // 21 (só capa)
  R((S, t, u, cam) => {
    S.reset(t); S.roxo(1); S.sleepers(0); const n = S.put(S.narrator, 0.72, -6.2, Math.PI + 0.12, 'scared', ['idle', 0]); n.root.position.y = -0.6; n.armL.rotation.set(-2.5, 0, 0.1); n.armR.rotation.set(-0.3, 0, 0.12);
    S.zebra(0.3, { hip: V(-0.6, 7.2, 2.5), feet: [V(0.9, 0, 2.5), V(-2.0, 0, 3)], h: V(-0.1, 2.5, -2.3), s: 1.45, look: V(0.1, 2.0, -10), open: 0.85, tilt: 0.1, hands: [V(1.9, 0.9, -3.4), V(-2.4, 0.9, -3.4)], tip: 0.2 }); S.key.position.set(0.8, 3.4, -7.8); S.key.intensity = 6;
    dolly(cam, [0.3, 1.8, -9.8], [0.3, 1.8, -9.8], [0.05, 2.75, -3], [0.05, 2.75, -3], u, 50);
  }),
];
