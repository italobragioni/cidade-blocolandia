import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
function place(c, x, y, z, ry = 0, pose = 'idle', t = 0, face) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }
const hide = (...cs) => cs.forEach(c => c && show(c, false));

// ---- staging per set ----
function dads(S, t, which) {
  hide(S.tiagoDad, S.biaDad, S.juca, S.pai);
  if (which.includes('t')) place(S.tiagoDad, -3, 0.2, -4.4, 0.15, 'idle', t, 'old');
  if (which.includes('b')) place(S.biaDad, 0, 0.2, -4.4, 0, 'idle', t + 1, 'glasses');
  if (which.includes('j')) place(S.juca, 3, 0.2, -4.4, -0.15, 'idle', t + 2, 'old');
  if (which.includes('p')) place(S.pai, 9, 0.2, -4.4, -0.1, 'idle', t, 'smile');
}
function cemStage(S, t, { pai = 'stand', narr = 'hide', sink = 0, face = 'sadsmile', nface = 'scared', paiFace = 'tomb' } = {}) {
  hide(S.pai, S.narrator);
  const ry = paiFace === 'tomb' ? Math.PI : -Math.PI / 2;
  if (pai === 'stand') place(S.pai, 2.8, -sink, -4.2, ry, 'idle', t, face);
  if (pai === 'kneel') place(S.pai, 2.8, 0, -4.3, Math.PI, 'kneel', t, face);
  if (pai === 'walk') place(S.pai, 0, 0, 9 - 9 * 0, Math.PI, 'walk', t, face);
  if (narr === 'hide') place(S.narrator, 2.3, 0, -0.9, Math.PI + 0.25, 'idle', t, nface);
  if (narr === 'reach') place(S.narrator, 1.6, 0, -4.2, Math.PI / 2, 'reach', t, nface);
  if (narr === 'shout') place(S.narrator, 1.6, 0, -4.2, Math.PI / 2, 'shoutpose', t, 'shout');
  if (narr === 'stand') place(S.narrator, 1.6, 0, -4.2, Math.PI / 2, 'idle', t, nface);
}

export const SHOTS = [
  // 1 Nessa cidade, todo pai envelhece.
  { set: 'dads', lines: [1, 1], run(S, t, u, cam) { dads(S, t, 'tbj'); dolly(cam, [-2, 6, 14], [0, 3.5, 6], [0, 2, -4.4], [0, 2.2, -4.4], u, 55); } },
  // 2 Menos o meu.
  { set: 'dads', lines: [2, 2], run(S, t, u, cam) { dads(S, t, 'p'); orbit(cam, F(S.pai), { d0: 3.2, d1: 1.8, yaw: 10, pitch: 4, fov: 45 }, u); } },
  { set: 'dads', lines: [3, 3], run(S, t, u, cam) { dads(S, t, 'tbj'); orbit(cam, F(S.tiagoDad), { d0: 2.0, d1: 1.5, yaw: 15, pitch: 20, up: 0.2, fov: 45 }, u); } },
  { set: 'dads', lines: [4, 4], run(S, t, u, cam) { dads(S, t, 'tbj'); orbit(cam, F(S.biaDad), { d0: 1.8, d1: 1.3, yaw: -10, pitch: 3, fov: 45 }, u); } },
  { set: 'dads', lines: [5, 5], run(S, t, u, cam) { hide(S.tiagoDad, S.biaDad, S.pai); place(S.juca, 5 - 3 * u, 0.2, -4.0, -Math.PI / 2, 'walk', t * 0.45, 'old'); dolly(cam, [-1, 2.2, 1.5], [-1.5, 2.0, 1.0], [4, 1.6, -4], [2, 1.6, -4], u, 50); } },
  // 6 mesma cara da foto do casamento
  { set: 'living', lines: [6, 6], run(S, t, u, cam) { hide(S.narrator); place(S.pai, -1.2, 0, -3.6, 0, 'idle', t, 'smile'); dolly(cam, [0.4, 3.1, 2.2], [-0.4, 3.0, 0.9], [-1.9, 3.1, -4.2], [-1.9, 3.1, -4.2], u, 50); } },
  { set: 'living', lines: [7, 8], run(S, t, u, cam) { hide(S.narrator); place(S.pai, -1.2, 0, -3.6, 0, 'idle', t, 'smile'); orbit(cam, F(S.pai), { d0: 1.0, d1: 0.7, yaw: 20, yaw1: -10, pitch: 8, fov: 42 }, u); } },
  // 9 não aparece em foto
  { set: 'living', lines: [9, 9], run(S, t, u, cam) { hide(S.narrator, S.pai); dolly(cam, [-0.6, 3.6, -1.0], [-0.6, 3.6, -2.6], [-0.6, 3.6, -4.9], [-0.6, 3.6, -4.9], u, 45); } },
  { set: 'living', lines: [10, 10], run(S, t, u, cam) { hide(S.narrator, S.pai); dolly(cam, [0.6, 3.4, -2.2], [2.8, 3.6, -2.2], [1.1, 3.3, -4.9], [2.8, 3.6, -4.9], u, 48); } },
  // 11 cheira a terra molhada
  { set: 'living', lines: [11, 11], run(S, t, u, cam) { hide(S.narrator); place(S.pai, -4.0 + 2.5 * u, 0, 2.2, Math.PI / 2, 'walk', t, 'smile'); dolly(cam, [0.5, 1.0, 5], [0.2, 1.2, 4.2], [-3, 0.4, 2.4], [-1.5, 0.8, 2.4], u, 50); } },
  // 12 vovó chora
  { set: 'kitchenFam', lines: [12, 12], run(S, t, u, cam) { place(S.vovo, -1.9, 0, 0.6, Math.PI / 2 - 0.3, 'idle', t, 'grandma'); place(S.pai, 5 - 2.2 * ease(u), 0, 0.9, -Math.PI / 2, u < 0.9 ? 'walk' : 'idle', t, 'smile'); orbit(cam, F(S.vovo), { d0: 4.0, d1: 2.6, yaw: 25, pitch: 6, fov: 50 }, u); } },
  // 13 sai de madrugada
  { set: 'dawnStreet', lines: [13, 13], run(S, t, u, cam) { place(S.pai, 2 - 7 * u, 0, 2.2, -Math.PI / 2, 'walk', t, 'neutral'); dolly(cam, [8, 3.5, 6], [6, 3.0, 5], [0, 1.6, 2.2], [-4, 1.8, 2.2], u, 50); } },
  // 14 sapato cheio de barro
  { set: 'living', lines: [14, 14], run(S, t, u, cam) { hide(S.narrator, S.pai); dolly(cam, [-2.6, 2.2, 4.8], [-3.2, 1.8, 4.2], [-4.6, 0.3, 2.7], [-4.6, 0.3, 2.7], u, 50); } },
  // 15 mãos geladas
  { set: 'living', lines: [15, 15], run(S, t, u, cam) { hide(S.narrator); place(S.pai, 0.2, 0, 0.4, 0.3, 'reach', t, 'sadsmile'); orbit(cam, F(S.pai), { d0: 2.6, d1: 2.1, yaw: 20, pitch: 0, up: -0.6, fov: 50 }, u); } },
  // 16 esse ano mais geladas
  { set: 'living', lines: [16, 16], run(S, t, u, cam) { place(S.pai, 0.2, 0, 0.4, -0.6, 'idle', t, 'sadsmile'); hide(S.narrator); orbit(cam, F(S.pai), { d0: 1.2, d1: 0.9, yaw: 10, pitch: 0, fov: 45 }, u); } },
  // 17 espelho
  { set: 'mirror', lines: [17, 17], run(S, t, u, cam) { S.pai.pose('idle', t); S.refl.pose('idle', t); S.refl.setFace('neutral'); S.refl.setOpacity(clamp((u - 0.4) / 0.4)); dolly(cam, [1.6, 3.2, 0.8], [1.4, 3.1, 0.4], [0, 2.9, -4], [0, 2.9, -4], u, 50); } },
  // 18 festa
  { set: 'festa', lines: [18, 18], run(S, t, u, cam) { S.kids.forEach((k, i) => { k.pose('sitdesk', t); k.setFace(i === 4 ? 'sad' : 'laugh'); }); S.dads.forEach((d, i) => d.pose('idle', t + i)); place(S.pai, 1.4, 0, 3.4, Math.PI, 'idle', t, 'smile'); S.teacher.pose('idle', t); dolly(cam, [-1, 6.5, -6], [-0.5, 5.2, -5.2], [0, 1.6, 1.6], [0.4, 1.6, 2.2], u, 58); } },
  { set: 'festa', lines: [19, 19], run(S, t, u, cam) { S.kids.forEach((k, i) => { k.pose('sitdesk', t); k.setFace(i === 4 ? 'sad' : 'laugh'); }); place(S.pai, 1.4, 0, 3.4, Math.PI, 'idle', t, 'smile'); orbit(cam, F(S.pai), { d0: 1.6, d1: 1.1, yaw: 15, pitch: 5, fov: 45 }, u); } },
  // 20 naquela noite
  { set: 'bedroomPai', lines: [20, 20], run(S, t, u, cam) { hide(S.mom, S.creature, S.broom); place(S.narrator, -1.3, 1.05, -0.6, 0.6, 'sit', t, 'angry'); place(S.pai, 2.4, 0, 1.6, -2.2, 'idle', t, 'neutral'); dolly(cam, [3.5, 3.6, 3.8], [3.0, 3.3, 3.0], [-0.4, 1.6, -0.3], [-0.4, 1.6, -0.3], u, 52); } },
  { set: 'bedroomPai', lines: [21, 21], run(S, t, u, cam) { hide(S.mom, S.creature, S.broom); place(S.narrator, -1.3, 1.05, -0.6, 0.6, 'sit', t, 'shout'); place(S.pai, 2.4, 0, 1.6, -2.2, 'idle', t, 'neutral'); orbit(cam, F(S.narrator), { d0: 1.6, d1: 1.2, yaw: 20, pitch: 3, fov: 45 }, u); } },
  { set: 'bedroomPai', lines: [22, 22], run(S, t, u, cam) { hide(S.mom, S.creature, S.broom); place(S.narrator, -1.3, 1.05, -0.6, 0.6, 'sit', t, 'shout'); place(S.pai, 2.4, 0, 1.6, -2.2, 'idle', t, 'neutral'); orbit(cam, F(S.narrator), { d0: 1.0, d1: 0.8, yaw: -15, pitch: 0, fov: 45 }, u); } },
  { set: 'bedroomPai', lines: [23, 23], run(S, t, u, cam) { hide(S.mom, S.creature, S.broom); place(S.narrator, -1.3, 1.05, -0.6, 0.6, 'sit', t, 'shout'); place(S.pai, 2.4, 0, 1.6, -2.2, 'idle', t, 'sad'); orbit(cam, F(S.pai), { d0: 1.3, d1: 1.0, yaw: 10, pitch: 0, fov: 45 }, u); } },
  { set: 'bedroomPai', lines: [24, 24], run(S, t, u, cam) { hide(S.mom, S.creature, S.broom); place(S.narrator, -1.3, 1.05, -0.6, 0.6, 'sit', t, 'angry'); place(S.pai, 2.4, 0, 1.6, -2.2, 'idle', t, 'neutral'); orbit(cam, F(S.pai), { d0: 3.4, d1: 3.0, yaw: -40, pitch: 8, up: -0.6, fov: 50 }, u); } },
  { set: 'bedroomPai', lines: [25, 25], run(S, t, u, cam) { hide(S.mom, S.creature, S.broom); place(S.pai, 2.4, 0, 1.6, -2.2, 'idle', t, 'sadsmile'); orbit(cam, F(S.pai), { d0: 0.95, d1: 0.75, yaw: 5, pitch: 0, fov: 42 }, u); } },
  { set: 'bedroomPai', lines: [26, 26], run(S, t, u, cam) { hide(S.mom, S.creature, S.broom); place(S.narrator, -1.3, 1.05, -0.6, 0.6, 'sit', t, 'sad'); place(S.pai, 2.4, 0, 1.6, -2.2, 'idle', t, 'sadsmile'); if (S.lamp) S.lamp.intensity = u > 0.45 ? 0 : 22; dolly(cam, [-3.8, 3.8, 3.8], [-3.6, 3.7, 3.5], [0.5, 1.8, 0], [0.5, 1.8, 0], u, 52); return u > 0.45 ? 0.82 : 0; } },
  // 27 eu segui ele
  { set: 'dawnStreet', lines: [27, 27], run(S, t, u, cam) { if (S.lamp) S.lamp.intensity = 22; place(S.pai, -6 - 5 * u, 0, 2.2, -Math.PI / 2, 'walk', t, 'neutral'); dolly(cam, [4, 1.6, 4.8], [2, 1.6, 4.2], [-8, 1.6, 2.2], [-10, 1.6, 2.2], u, 45); } },
  // 28 até o cemitério
  { set: 'cemetery', lines: [28, 28], run(S, t, u, cam) { hide(S.narrator); place(S.pai, 0, 0, 10 - 8 * u, Math.PI, 'walk', t, 'neutral'); S.crack.material.opacity = 0; S.glow.intensity = 0; dolly(cam, [1.5, 2.4, -3], [1.0, 2.0, -1.5], [0, 2.5, 6], [0, 2.2, 4], u, 55); } },
  // 29 parou num túmulo
  { set: 'cemetery', lines: [29, 29], run(S, t, u, cam) { cemStage(S, t, { narr: 'hide' }); dolly(cam, [1.0, 2.8, 2.4], [1.3, 2.6, 1.6], [2.8, 1.6, -5], [2.8, 1.6, -5], u, 50); } },
  { set: 'cemetery', lines: [30, 30], run(S, t, u, cam) { hide(S.pai, S.narrator); dolly(cam, [3.4, 1.9, -3.4], [3.0, 1.75, -4.4], [2.8, 1.55, -6], [2.8, 1.6, -6], u, 45); } },
  { set: 'cemetery', lines: [31, 31], run(S, t, u, cam) { hide(S.pai, S.narrator); dolly(cam, [2.4, 1.2, -4.8], [2.7, 1.1, -5.1], [2.8, 0.9, -6], [2.8, 0.9, -6], u, 45); } },
  // 32 morreu indo pro hospital
  { set: 'hospital', lines: [32, 32], run(S, t, u, cam) { const cx = -22 + 20 * u; S.car.position.set(cx, 0, 1.6); dolly(cam, [cx - 3, 2.4, 9], [cx - 3, 2.4, 9], [cx + 4, 2.5, -6], [cx + 4, 2.5, -6], u, 58); } },
  { set: 'hospital', lines: [33, 33], run(S, t, u, cam) { S.baby.root.rotation.set(0, 0, 0); S.baby.root.position.set(0, 1.3, 0); S.baby.setFace('smile'); dolly(cam, [200.3, 2.4, 2.4], [200.2, 2.25, 1.5], [200, 2.05, 0], [200, 2.05, 0], u, 45); } },
  // 34-37 por isso
  { set: 'cemetery', lines: [34, 34], run(S, t, u, cam) { cemStage(S, t, { face: 'sadsmile' }); hide(S.narrator); orbit(cam, F(S.pai), { d0: 1.2, d1: 0.9, yaw: 20, pitch: 5, fov: 45 }, u); } },
  { set: 'living', lines: [35, 35], run(S, t, u, cam) { hide(S.narrator, S.pai); dolly(cam, [2.8, 3.6, -2.4], [2.8, 3.6, -3.4], [2.8, 3.6, -4.9], [2.8, 3.6, -4.9], u, 45); } },
  { set: 'cemetery', lines: [36, 36], run(S, t, u, cam) { cemStage(S, t, { pai: 'kneel' }); hide(S.narrator); dolly(cam, [4.6, 2.6, -2.0], [4.0, 2.2, -2.8], [2.8, 0.3, -4.4], [2.8, 0.3, -4.4], u, 50); } },
  { set: 'kitchenFam', lines: [37, 37], run(S, t, u, cam) { hide(S.pai); place(S.vovo, -1.9, 0, 0.6, Math.PI / 2 - 0.3, 'idle', t, 'cry'); orbit(cam, F(S.vovo), { d0: 1.3, d1: 1.0, yaw: 10, pitch: 0, fov: 45 }, u); } },
  // 38-39 voltava aqui, mais um ano
  { set: 'cemetery', lines: [38, 38], run(S, t, u, cam) { cemStage(S, t, { pai: 'kneel', face: 'sadsmile' }); hide(S.narrator); dolly(cam, [0.0, 3.4, 0.5], [0.6, 3.0, -0.6], [2.8, 1.2, -5.2], [2.8, 1.2, -5.2], u, 55); } },
  { set: 'cemetery', lines: [39, 39], run(S, t, u, cam) { cemStage(S, t, { pai: 'kneel', face: 'sadsmile' }); hide(S.narrator); S.pai.root.rotation.y = Math.PI - 0.5; orbit(cam, F(S.pai), { d0: 1.3, d1: 1.0, yaw: 0, pitch: 0, fov: 45 }, u); } },
  // 40 voz debaixo da terra
  { set: 'cemetery', lines: [40, 40], run(S, t, u, cam) { cemStage(S, t, { pai: 'kneel', face: 'scared' }); hide(S.narrator); S.crack.material.opacity = ease(u); S.glow.intensity = 15 * ease(u); dolly(cam, [2.8, 4.5, -1.6], [2.8, 3.8, -2.2], [2.8, 0.1, -4.0], [2.8, 0.1, -4.0], u, 50); } },
  { set: 'cemetery', lines: [41, 41], run(S, t, u, cam) { cemStage(S, t, { pai: 'kneel', face: 'sad' }); hide(S.narrator); S.crack.material.opacity = 0.8 + 0.2 * Math.sin(t * 9); S.glow.intensity = 15 + 4 * Math.sin(t * 9); dolly(cam, [4.8, 1.8, -2.4], [4.4, 1.6, -2.8], [2.8, 0.6, -4.6], [2.8, 0.6, -4.6], u, 50); } },
  { set: 'cemetery', lines: [42, 42], run(S, t, u, cam) { cemStage(S, t, { pai: 'kneel', narr: 'hide', nface: 'sad' }); S.crack.material.opacity = 1; S.glow.intensity = 16; orbit(cam, F(S.narrator), { d0: 1.4, d1: 1.0, yaw: 15, pitch: 0, fov: 45 }, u); } },
  // 43-46 afundar
  { set: 'cemetery', lines: [43, 43], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'none', paiFace: 'side', face: 'scared', sink: 0.25 * u }); S.crack.material.opacity = 1; S.glow.intensity = 18; dolly(cam, [0.6, 2.6, -3.0], [1.0, 2.4, -3.4], [2.8, 1.5, -4.2], [2.8, 1.4, -4.2], u, 52); } },
  { set: 'cemetery', lines: [44, 44], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'none', paiFace: 'side', face: 'scared', sink: 0.25 + 0.15 * u }); S.crack.material.opacity = 1; S.glow.intensity = 18; dolly(cam, [0.2, 1.6, -2.4], [0.4, 1.4, -2.8], [2.8, 0.6, -4.2], [2.8, 0.6, -4.2], u, 50); } },
  { set: 'cemetery', lines: [45, 45], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'none', paiFace: 'side', face: 'scared', sink: 0.4 + 0.3 * u }); S.crack.material.opacity = 1; S.glow.intensity = 18; dolly(cam, [0.2, 1.2, -5.8], [0.5, 1.1, -5.5], [2.8, 0.5, -4.2], [2.8, 0.5, -4.2], u, 50); } },
  { set: 'cemetery', lines: [46, 46], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'none', paiFace: 'side', face: 'sadsmile', sink: 0.7 + 0.4 * u }); S.crack.material.opacity = 1; S.glow.intensity = 18; dolly(cam, [0.4, 2.2, -2.6], [0.8, 2.0, -3.0], [2.8, 0.9, -4.3], [2.8, 0.8, -4.3], u, 50); } },
  // 47 eu corri
  { set: 'cemetery', lines: [47, 47], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'none', sink: 1.1 }); place(S.narrator, 2.3 - 0.7 * u, 0, -0.9 - 3.0 * u, Math.PI + 0.2, 'run', t, 'scared'); S.crack.material.opacity = 1; S.glow.intensity = 18; dolly(cam, [0.4, 1.6, -6.5], [0.6, 1.5, -6.2], [2.0, 1.2, -1.5], [1.7, 1.2, -3.6], u, 52); } },
  { set: 'cemetery', lines: [48, 48], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'reach', paiFace: 'side', sink: 1.15, face: 'sad', nface: 'scared' }); S.pai.pose('reach', t); S.pai.root.position.y = -1.15; S.crack.material.opacity = 1; S.glow.intensity = 18; dolly(cam, [0.4, 2.8, -1.8], [0.6, 2.6, -2.2], [2.2, 1.2, -4.2], [2.2, 1.2, -4.2], u, 50); } },
  // 49-53 gritos
  { set: 'cemetery', lines: [49, 49], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'shout', paiFace: 'side', sink: 1.15 }); S.crack.material.opacity = 1; S.glow.intensity = 18; orbit(cam, F(S.narrator), { d0: 2.2, d1: 1.6, yaw: 25, pitch: 5, fov: 48 }, u); } },
  { set: 'cemetery', lines: [50, 51], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'shout', paiFace: 'side', sink: 1.15 }); S.crack.material.opacity = 1; S.glow.intensity = 18; orbit(cam, F(S.narrator), { d0: 1.1, d1: 0.8, yaw: -10 + Math.sin(t * 40) * 1.5, pitch: 0, fov: 45 }, u); } },
  { set: 'cemetery', lines: [52, 52], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'shout', paiFace: 'side', sink: 1.15 }); S.crack.material.opacity = 1; S.glow.intensity = 18; orbit(cam, F(S.narrator), { d0: 0.75, d1: 0.65, yaw: 20 + Math.sin(t * 40) * 2, pitch: 5, fov: 45 }, u); } },
  { set: 'cemetery', lines: [53, 53], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'shout', paiFace: 'side', sink: 1.15 }); S.crack.material.opacity = 1; S.glow.intensity = 18; dolly(cam, [-0.5, 5.5, -1.0], [-0.2, 4.6, -1.6], [2.1, 0.8, -4.2], [2.1, 0.8, -4.2], u, 50); } },
  // 54 a terra parou
  { set: 'cemetery', lines: [54, 54], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'stand', paiFace: 'side', sink: 1.15, face: 'neutral', nface: 'sad' }); S.crack.material.opacity = 1 - ease(u); S.glow.intensity = 18 * (1 - ease(u)); dolly(cam, [2.2, 5.6, -1.6], [2.2, 5.0, -2.0], [2.2, 0.6, -4.2], [2.2, 0.6, -4.2], u, 52); } },
  // 55 olhou pra mim
  { set: 'cemetery', lines: [55, 55], run(S, t, u, cam) { cemStage(S, t, { pai: 'stand', narr: 'stand', paiFace: 'side', sink: 1.15, face: 'sadsmile', nface: 'sad' }); S.narrator.root.position.x = 1.0; S.crack.material.opacity = 0; S.glow.intensity = 0; orbit(cam, F(S.pai), { d0: 1.7, d1: 1.4, yaw: 40, pitch: 6, fov: 45 }, u); } },
  // 56 pela primeira vez (amanhecer)
  { set: 'cemDawn', lines: [56, 56], run(S, t, u, cam) { place(S.pai, 0.5, 0, -3.4, 0.0, 'idle', t, 'smile'); place(S.narrator, -0.7, 0, -3.0, 0.0, 'idle', t, 'sad'); S.narrator.armR.rotation.x = -0.4; S.pai.armL.rotation.x = -0.3; dolly(cam, [-0.5, 2.0, 4.5], [-0.2, 2.2, 2.6], [0, 1.8, -3.2], [0, 1.9, -3.2], u, 50); } },
  { set: 'cemDawn', lines: [57, 57], run(S, t, u, cam) { place(S.pai, 0.5, 0, -3.4, 0.0, 'idle', t, 'smile'); hide(S.narrator); S.pai.whiteHair.visible = u > 0.35; S.pai.whiteHair2.visible = u > 0.35; orbit(cam, F(S.pai), { d0: 1.6, d1: 1.2, yaw: 25, pitch: 22, up: 0.35, fov: 45 }, u); } },
  { set: 'cemDawn', lines: [58, 58], run(S, t, u, cam) { place(S.pai, 0.5, 0, -3.4, 0.0, 'idle', t, 'smile'); S.pai.whiteHair.visible = true; S.pai.whiteHair2.visible = true; place(S.narrator, -0.7, 0, -3.0, 0.0, 'idle', t, 'determined'); orbit(cam, F(S.narrator), { d0: 0.9, d1: 3.6, yaw: 15, yaw1: 25, pitch: 0, pitch1: 10, fov: 45 }, u); } },
];
