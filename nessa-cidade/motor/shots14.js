// "Nessa cidade" — A passagem do ônibus (dente de leite). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';
import { makeTooth } from './sets12.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
const BX = 2.4; // ônibus em x=2.4 (local -> mundo: x+2.4)
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
function place(c, x, y, z, ry, pose, t, face) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }

function base(S, t, { mood = 0, busZ = 0, door = 1 } = {}) {
  S.bus.root.position.set(BX, 0, busZ); S.bus.door(door); S.mood(mood);
  for (const c of [S.narrator, ...S.kids]) { show(c, false); c.root.rotation.set(0, 0, 0); c.pose('idle', t); }
  S.held.visible = false; S.kidTooth.visible = true; S.falling.visible = false;
  const d = S.driver; d.root.position.set(-1.3, 1.98, 4.3); d.root.rotation.set(0, 0, 0); d.pose(t, { wheel: 1 }); d.glow.intensity = 0;
  S.bus.trayTeeth.forEach((x, i) => x.position.set(-0.15 + i * 0.075, 0.03, 0));
  if (S._tub) S._tub.visible = false;
  const B = S.bus; B.jar.rotation.set(0, 0, 0); B.jar.position.set(-0.2, 2.3, 3.8); B.tray.position.set(-0.2, 2.3, 4.28); B.ped.position.set(-0.2, 1.55, 4.0); B.ped.rotation.y = 0; B.seatBack.visible = true;
  return d;
}
// braço direito do motorista esticado pro corredor; a caixinha (pote + bandeja + pedestal) vai pra baixo da ponta da unha
function caixa(S, t, mode) {
  const d = S.driver; d.arms[1].rotation.set(0.15 + Math.sin(t * 9) * 0.04, 0, 1.1);
  d.root.updateWorldMatrix(true, true); const w = new THREE.Vector3(); d.tip.getWorldPosition(w); const l = S.bus.root.worldToLocal(w.clone());
  const B = S.bus;
  if (mode === 'tray') { B.tray.position.set(l.x, l.y - 0.07, l.z); B.jar.position.set(l.x - 0.55, l.y - 0.07, l.z); }
  else { B.jar.position.set(l.x, l.y - 0.78, l.z); B.tray.position.set(l.x - 0.55, l.y - 0.78, l.z); }
  B.ped.position.set((B.jar.position.x + B.tray.position.x) / 2, B.jar.position.y - 0.75, l.z); B.ped.rotation.y = Math.PI / 2; B.jar.rotation.y = Math.PI / 2;

  return { w, l };
}
// narrador sentado no banco (lado direito, fileira z=0.75)
function seatN(S, t, face, pose = 'sit') { place(S.narrator, BX + 1.3, 1.78, 0.75, 0, pose, t, face); }
function headW(S) { const v = new THREE.Vector3(); S.driver.head.getWorldPosition(v); return v; }

function baseK(S, t) {
  const n = S.narrator; show(n); n.root.position.set(0, 0.45, 1.5); n.root.rotation.set(0, Math.PI, 0); n.pose('idle', t); n.setFace('smile');
  show(S.mom, false); S.tubTeeth.visible = true; S.mug.visible = false; S.mark.scale.setScalar(1);
}

export const SHOTS = [
  // 0 L0 "Nessa cidade," — GANCHO: close no pote de vidro cheio de dentes; a unha comprida solta mais um dentinho lá dentro
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t); d.pose(t, { wheel: 0 }); const { l, w } = caixa(S, t, 'jar');
    const f = S.falling; f.visible = true; const k = clamp(u * 1.5); f.position.set(l.x, l.y - 0.08 - 0.75 * k * k, l.z); f.rotation.set(t * 3, t * 2, 0);
    const J = new THREE.Vector3(w.x, w.y - 0.6, w.z);
    dolly(cam, [J.x - 0.5, J.y + 0.75, J.z - 1.5], [J.x - 0.35, J.y + 0.6, J.z - 1.1], [J.x, J.y - 0.05, J.z], [J.x, J.y, J.z], u, 45);
  } },
  // 1 L0 "a passagem do ônibus da escola" — fila no ponto, cada criança com um dentinho levantado
  { set: 'onibus', run(S, t, u, cam) {
    base(S, t);
    S.kids.forEach((k, i) => { place(k, 5.7, 0.26, 5.2 + i * 1.35 + (i > 0 ? 1.3 : 0), -Math.PI / 2 - 0.4, 'idle', t + i, ['smile', 'neutral', 'smile', 'sleepy'][i]); k.armR.rotation.x = -2.5; });
    place(S.narrator, 5.7, 0.26, 6.55, -Math.PI / 2 - 0.4, 'idle', t, 'smile'); S.narrator.armR.rotation.x = -2.5; S.held.visible = true;
    dolly(cam, [5.0, 2.6, 0.6], [5.0, 2.5, 1.5], [5.8, 1.9, 7.0], [5.8, 1.9, 7.2], u, 50);
  } },
  // 2 L0 "é um dente de leite." — o narrador na fila, mostrando o dentinho dele
  { set: 'onibus', run(S, t, u, cam) {
    base(S, t);
    S.kids.forEach((k, i) => { place(k, 5.7, 0.26, 5.2 + i * 1.35 + (i > 0 ? 1.3 : 0), -Math.PI / 2 - 0.4, 'idle', t + i, ['smile', 'neutral', 'smile', 'sleepy'][i]); k.armR.rotation.x = -2.5; });
    const n = S.narrator; place(n, 5.7, 0.26, 6.55, -Math.PI / 2 - 0.4, 'idle', t, 'smile'); n.armR.rotation.x = -2.2 - 0.25 * ease(u); n.armR.rotation.z = 0.35; S.held.visible = true;
    orbit(cam, F(n), { d0: 2.7, d1: 2.2, yaw: 38, yaw1: 30, pitch: 8, fov: 50, up: 0.35 }, u);
  } },
  // 3 L1 "Eu junto os meus num potinho de margarina," — close no potinho cheio de dentes, o narrador sorrindo atrás
  { set: 'cozinhaDente', run(S, t, u, cam) {
    baseK(S, t);
    dolly(cam, [0.15, 2.7, -1.0], [0.1, 2.5, -0.7], [0, 2.0, 0.8], [0, 2.1, 1.2], u, 48);
  } },
  // 4 L1 "e a mãe marca no calendário quando cai um." — a mãe marcando o calendário
  { set: 'cozinhaDente', run(S, t, u, cam) {
    baseK(S, t); show(S.narrator, false);
    const m = S.mom; place(m, 5.2, 0, -4.85, Math.PI + 0.45, 'idle', t, 'smile'); m.armR.rotation.x = -2.25 + Math.sin(t * 9) * 0.05; m.armR.rotation.z = 0.1;
    S.mark.scale.setScalar(clamp((u - 0.3) * 2.5) + 0.001);
    dolly(cam, [2.6, 3.2, -1.8], [3.0, 3.25, -2.5], [4.7, 3.0, -5.6], [4.7, 3.1, -5.7], u, 52);
  } },
  // 5 L2 "O motorista nunca tira o boné," — o motorista de perto, os olhos escondidos na sombra do boné
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t);
    orbit(cam, d.head, { d0: 2.7, d1: 2.2, yaw: 22, yaw1: 16, pitch: -10, pitch1: -7, fov: 48, up: 0.45 }, u);
  } },
  // 6 L2 "e conta os dentes com a unha comprida." — a unha empurrando os dentinhos na bandeja, um por um
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t); d.pose(t, { wheel: 0 }); const { w } = caixa(S, t, 'tray');
    const n = Math.floor(u * 5); S.bus.trayTeeth.forEach((x, i) => { if (i < n) x.position.z = 0.09; });
    S.bus.tray.position.x += 0.15 - 0.3 * u;
    dolly(cam, [w.x - 0.35, w.y + 0.6, w.z - 1.2], [w.x - 0.25, w.y + 0.45, w.z - 0.9], [w.x, w.y - 0.1, w.z], [w.x, w.y - 0.1, w.z], u, 44);
  } },
  // 7 L3 "Ontem o meu potinho tava vazio..." — o potinho vazio e a cara triste
  { set: 'cozinhaDente', run(S, t, u, cam) {
    baseK(S, t); S.tubTeeth.visible = false; S.narrator.setFace('sad'); S.narrator.head.rotation.x = 0.25;
    dolly(cam, [0.05, 3.3, -0.1], [0.05, 2.65, -0.8], [0, 1.7, 0.4], [0, 2.1, 1.3], u, 48);
  } },
  // 8 L3 "e eu entrei mesmo assim." — ele entra sem pagar; a cabeça do motorista vai virando atrás dele
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t); const k = ease(u);
    place(S.narrator, 4.6 - 1.9 * k, 0.26 + 0.55 * clamp(k * 3), 4.6 - 0.6 * k, -Math.PI / 2 + 0.9 * k, 'walk', t, 'determined');
    d.pose(t, { wheel: 1, turn: 0.2 + 0.7 * k });
    dolly(cam, [BX + 0.0, 2.95, 1.0], [BX + 0.1, 2.9, 1.4], [BX + 1.6, 2.2, 4.5], [BX + 0.8, 2.4, 4.3], u, 54);
  } },
  // 9 L4 "Ele fechou a porta," — a porta sanfonada fechando
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t, { door: 1 - ease(clamp(u * 1.4)) }); d.pose(t, { wheel: 1, turn: 0.6 });
    dolly(cam, [BX + 0.4, 2.9, 2.8], [BX + 0.6, 2.8, 3.1], [4.6, 2.6, 4.6], [4.6, 2.5, 4.6], u, 50);
  } },
  // 10 L4 "e o ônibus passou direto pela escola." — o ônibus passa reto na frente da escola
  { set: 'onibus', run(S, t, u, cam) {
    base(S, t, { busZ: -68 + 34 * u, door: 0, mood: 0.15 });
    dolly(cam, [-7.5, 2.8, -42], [-7.5, 2.9, -41], [8, 3.2, -50], [8, 3.0, -44], u, 55);
  } },
  // 11 L5 "Aí ele tirou o boné..." — de trás: ele tira o boné devagar
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t, { door: 0, mood: 0.6 }); d.pose(t, { capOff: ease(u), wheel: 0 });
    shake(cam, t, 0.004);
    dolly(cam, [BX + 0.9, 4.1, 1.5], [BX + 0.6, 4.1, 1.9], [BX - 1.3, 4.3, 4.3], [BX - 1.3, 4.5, 4.3], u, 50);
  } },
  // 12 L5 "e sorriu pra mim." — o narrador no banco, apavorado
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t, { door: 0, mood: 0.75 }); d.pose(t, { capOff: 1, turn: Math.PI, grinOn: 1 });
    seatN(S, t, 'scared'); S.narrator.armL.rotation.x = -1.1; S.narrator.armR.rotation.x = -1.1; S.narrator.body.rotation.z = Math.sin(t * 40) * 0.02;
    orbit(cam, F(S.narrator), { d0: 0.78, d1: 0.68, yaw: -15, yaw1: -8, pitch: 10, fov: 62, up: -0.1 }, u);
  } },
  // 13 L6 "A boca dele era" — REVELAÇÃO: a cabeça virada pra trás, o sorriso enorme, perto da câmera
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t, { door: 0, mood: 0.85 }); const k = ease(u);
    d.pose(t, { capOff: 1, turn: Math.PI, grinOn: 1, stretch: 0.4 + 0.4 * k }); d.glow.intensity = 6; S.bus.seatBack.visible = false;
    orbit(cam, d.head, { d0: 3.0, d1: 1.75, yaw: 8, yaw1: 0, pitch: -6, pitch1: -3, fov: 55, up: 0.45 }, u);
    shake(cam, t, 0.005 + 0.01 * u);
  } },
  // 14 L6 "cheia de dentinhos de criança." — bem perto: fileiras de dentinhos
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t, { door: 0, mood: 0.85 });
    d.pose(t, { capOff: 1, turn: Math.PI, grinOn: 1, stretch: 0.8 }); d.glow.intensity = 6; S.bus.seatBack.visible = false;
    orbit(cam, d.head, { d0: 1.25, d1: 1.0, yaw: -10, yaw1: 10, pitch: -2, fov: 45, up: 0.32 }, u);
    shake(cam, t, 0.004);
  } },
  // 15 L7 "O dente nunca foi a passagem..." — o pote de dentes tremendo na luz vermelha
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t, { door: 0, mood: 0.85 }); d.pose(t, { capOff: 1, turn: Math.PI, grinOn: 1, stretch: 0.8 }); d.glow.intensity = 5; S.bus.seatBack.visible = false;
    const { w } = caixa(S, t, 'jar'); S.bus.jar.rotation.z = Math.sin(t * 40) * 0.04; S.bus.jar.position.y += Math.abs(Math.sin(t * 23)) * 0.02;
    const J = new THREE.Vector3(w.x, w.y - 0.5, w.z);
    dolly(cam, [J.x - 0.7, J.y + 0.35, J.z - 1.3], [J.x - 0.45, J.y + 0.25, J.z - 0.95], [J.x, J.y - 0.05, J.z], [J.x, J.y, J.z], u, 48);
    shake(cam, t, 0.004);
  } },
  // 16 L8 "Era pra ele não levar o resto." — ele se levanta no corredor, enorme, as unhas vindo na câmera
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t, { door: 0, mood: 0.85 }); const k = ease(u);
    d.root.position.set(0, 0.8, 3.0 - 1.2 * k); d.root.rotation.set(0, Math.PI, 0);
    d.pose(t, { capOff: 1, grinOn: 1, rise: 1, stretch: 0.25 + 0.2 * k, reach: 0.6 + 0.4 * k, lean: 0.3 * k }); d.glow.intensity = 7;
    seatN(S, t, 'scared'); S.narrator.armL.rotation.x = -2.6; S.narrator.armR.rotation.x = -2.6;
    S.bus.seatBack.visible = false;
    dolly(cam, [BX + 0.15, 2.3, -0.7], [BX + 0.1, 2.2, -0.35], [BX, 3.9, 2.6], [BX, 4.1, 1.8], u, 62);
    shake(cam, t, 0.006 + 0.008 * u);
  } },
  // 17 L9 "E é por isso que..." — de volta ao ponto: vazio, o potinho no chão, a porta aberta esperando (emenda no gancho)
  { set: 'onibus', run(S, t, u, cam) {
    base(S, t, { door: 1, mood: 0.2 }); tub(S).visible = true;
    dolly(cam, [8.2, 1.3, 9.0], [7.0, 1.4, 6.8], [5.4, 0.4, 5.6], [3.6, 2.2, 4.6], u, 50);
  } },
  // 18 (só capa) — o motorista de pé no corredor, sorriso de dentinhos, unhas pra frente; narrador apavorado embaixo
  { set: 'onibus', run(S, t, u, cam) {
    const d = base(S, t, { door: 0, mood: 0.8 });
    d.root.position.set(0, 0.8, 2.2); d.root.rotation.set(0, Math.PI, 0);
    d.pose(1.0, { capOff: 1, grinOn: 1, rise: 1, stretch: 0.35, reach: 0.9, lean: 0.2 }); d.glow.intensity = 7;
    seatN(S, 1.0, 'scared'); S.narrator.root.rotation.y = Math.PI - 0.5; S.narrator.armL.rotation.x = -2.6; S.narrator.armR.rotation.x = -2.6;
    dolly(cam, [BX + 0.3, 3.0, -2.6], [BX + 0.3, 3.0, -2.6], [BX + 0.2, 3.6, 2.0], [BX + 0.2, 3.6, 2.0], u, 55);
  } },
];
function tub(S) {
  if (S._tub) return S._tub;
  const g = new THREE.Group(); g.position.set(5.9, 0.26, 6.0); g.rotation.z = Math.PI / 2 - 0.1;
  const m = new THREE.MeshStandardMaterial({ color: 0xffd54a, roughness: 0.4 });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.32, 24), m); c.position.y = 0.0; g.add(c); g.position.y = 0.6;
  S.scene.add(g); S._tub = g; return g;
}
