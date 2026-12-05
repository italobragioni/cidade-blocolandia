import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
function place(c, x, y, z, ry = 0, pose = 'idle', t = 0, face) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }
function dog(d, x, y, z, ry, pose, t) { d.root.visible = true; d.root.position.set(x, y, z); d.root.rotation.set(0, ry, 0); d.pose(pose, t); }
const hide = (...cs) => cs.forEach(c => c && show(c, false));

// standard staging of the dog street
function street(S, t, { trovao = 'lie', bark = false, people = [], eel = false } = {}) {
  hide(S.narr, S.juca, S.cida, ...S.neighbors); S.steam.visible = false; S.eel.root.visible = eel;
  const bp = bark ? 'bark' : 'stand';
  dog(S.jucaDog, -11, 0.2, -5.0, 0.3, bp, t); dog(S.poodle, 11, 0.2, -5.0, -0.3, bark ? 'barkFwd' : 'stand', t + 1);
  dog(S.extra[0], -6, 0.2, 5.0, Math.PI - 0.2, bp, t + 2); dog(S.extra[1], 5, 0.2, 5.2, Math.PI + 0.3, bp, t + 3); dog(S.extra[2], 14, 0.2, 5.0, Math.PI, bp, t + 4);
  if (trovao === 'none') S.trovao.root.visible = false; else dog(S.trovao, 0, 0.2, -5.4, 0, trovao, t);
  S.trovao.root.userData.blood.forEach(b => b.visible = false);
  if (people.includes('juca')) place(S.juca, -12.5, 0.2, -4.6, 0.3, 'idle', t, 'old');
  if (people.includes('cida')) place(S.cida, 12.4, 0.2, -4.6, -0.3, 'idle', t, 'angry');
}
const eelAt = (S) => { S.eel.root.position.set(-2, 0, -1.5); S.eel.root.rotation.set(0, 2.69, 0); };

export const SHOTS = [
  { set: 'dogN', lines: [1, 1], run(S, t, u, cam) { street(S, t, { bark: true }); dolly(cam, [0, 22, 14], [0, 6, 9], [0, 0, -4], [0, 1.5, -5], u, 55); } },
  { set: 'dogN', lines: [2, 2], run(S, t, u, cam) { street(S, t, { bark: true }); orbit(cam, S.trovao.head, { d0: 5.0, d1: 3.6, yaw: 15, pitch: 10, fov: 45 }, u); } },
  { set: 'dogN', lines: [3, 3], run(S, t, u, cam) { street(S, t, { bark: true, people: ['juca'] }); dolly(cam, [-9.0, 0.6, -2.0], [-9.4, 0.5, -2.6], [-11, 2.4, -5], [-11.2, 3.2, -5.4], u, 50); } },
  { set: 'dogN', lines: [4, 4], run(S, t, u, cam) { street(S, t, { bark: true, people: ['cida'] }); orbit(cam, S.poodle.head, { d0: 2.6, d1: 1.9, yaw: 20, pitch: 5, fov: 48 }, u); } },
  { set: 'dogN', lines: [5, 5], run(S, t, u, cam) { street(S, t, { bark: true }); dolly(cam, [-14, 4, 3], [-6, 4, 3], [-14, 3, -13], [-6, 3, -13], u, 55); } },
  { set: 'dogN', lines: [6, 6], run(S, t, u, cam) { street(S, t, { bark: true, people: ['juca'] }); S.juca.setFace('smile'); orbit(cam, F(S.juca), { d0: 3.2, d1: 2.6, yaw: 25, pitch: 5, up: -0.5, fov: 50 }, u); } },
  { set: 'dogN', lines: [7, 7], run(S, t, u, cam) { street(S, t, { bark: true }); orbit(cam, S.extra[1].head, { d0: 2.0, d1: 1.5, yaw: -15, pitch: 0, fov: 45 }, u); } },
  // 8-12 Trovão
  { set: 'dogD', lines: [8, 8], run(S, t, u, cam) { street(S, t, { trovao: 'stand' }); place(S.narr, 1.6, 0.2, -5.0, -0.3, 'idle', t, 'smile'); dolly(cam, [3.5, 0.8, 1.0], [2.5, 0.7, -0.5], [0.6, 2.2, -5.4], [0.6, 2.4, -5.4], u, 52); } },
  { set: 'dogD', lines: [9, 9], run(S, t, u, cam) { street(S, t, { trovao: 'stand' }); place(S.narr, 1.6, 0.2, -5.0, -0.3, 'idle', t, 'smile'); dolly(cam, [5.5, 2.0, 0.0], [5.0, 2.0, -0.8], [0.8, 1.6, -5.2], [0.8, 1.6, -5.2], u, 50); } },
  { set: 'dogD', lines: [10, 10], run(S, t, u, cam) { street(S, t, { trovao: 'stand' }); orbit(cam, S.trovao.head, { d0: 3.4, d1: 2.6, yaw: 35, yaw1: 20, pitch: 5, fov: 45 }, u); } },
  { set: 'dogN', lines: [11, 11], run(S, t, u, cam) { street(S, t, { trovao: 'stand', bark: true }); orbit(cam, S.trovao.head, { d0: 3.0, d1: 2.4, yaw: -10, pitch: 0, fov: 45 }, u); } },
  { set: 'dogN', lines: [12, 12], run(S, t, u, cam) { street(S, t, { trovao: 'lie', bark: true }); dolly(cam, [-4.5, 1.2, 1.5], [-3.5, 1.2, 0.5], [-6, 1.5, 5], [0, 1.2, -5.4], u, 55); } },
  // 13-17 the gate
  { set: 'dogN', lines: [13, 13], run(S, t, u, cam) { street(S, t, { trovao: 'lie' }); dolly(cam, [-3.5, 3.2, 1.8], [-2.4, 2.6, 0.6], [0, 1.0, -6], [0, 1.0, -6], u, 50); } },
  { set: 'dogN', lines: [14, 14], run(S, t, u, cam) { street(S, t, { trovao: 'lie' }); dolly(cam, [0.4, 0.9, -0.4], [0.3, 0.8, -1.2], [0, 1.0, -5], [0, 1.0, -5], u, 50); } },
  { set: 'dogD', lines: [15, 15], run(S, t, u, cam) { street(S, t, { trovao: 'eat' }); place(S.narr, 0.0, 0.2, -2.9, Math.PI, 'reach', t, 'smile'); dolly(cam, [2.4, 3.8, -0.8], [2.0, 3.4, -1.4], [0, 1.0, -4.0], [0, 1.0, -4.0], u, 50); } },
  { set: 'dogD', lines: [16, 16], run(S, t, u, cam) { street(S, t, { trovao: 'none' }); dolly(cam, [-2.2, 1.1, -5.4], [-2.2, 1.05, -6.0], [-2.2, 1.0, -7.4], [-2.2, 1.0, -7.4], u, 45); } },
  { set: 'dogD', lines: [17, 17], run(S, t, u, cam) { street(S, t, { trovao: 'none' }); dolly(cam, [-1.8, 1.2, -5.8], [-0.5, 1.8, -2.5], [-2.2, 1.0, -7.4], [-0.5, 1.0, -7.4], u, 50); } },
  // 18-22 neighbors
  { set: 'dogD', lines: [18, 18], run(S, t, u, cam) { street(S, t, { trovao: 'lie' }); S.neighbors.forEach((n, i) => place(n, -3 + i * 1.5, 0.02, 2.5 + (i % 2) * 0.6, Math.PI + 0.3 - i * 0.3, 'idle', t + i, 'angry')); dolly(cam, [-1.5, 5.0, 7.5], [-1.2, 4.6, 7.0], [-1.0, 1.6, 1.0], [-1.0, 1.6, 1.0], u, 55); } },
  { set: 'dogD', lines: [19, 19], run(S, t, u, cam) { street(S, t, { trovao: 'lie' }); S.neighbors.forEach((n, i) => place(n, -3 + i * 1.5, 0.02, 2.5 + (i % 2) * 0.6, Math.PI + 0.3 - i * 0.3, 'idle', t + i, 'angry')); orbit(cam, F(S.neighbors[1]), { d0: 1.6, d1: 1.2, yaw: 10, pitch: 0, fov: 45 }, u); } },
  { set: 'dogD', lines: [20, 20], run(S, t, u, cam) { street(S, t, { trovao: 'lie' }); S.neighbors.forEach((n, i) => place(n, -3 + i * 1.5, 0.02, 2.5 + (i % 2) * 0.6, Math.PI + 0.3 - i * 0.3, 'idle', t + i, 'angry')); S.neighbors[0].armR.rotation.x = -1.6; dolly(cam, [-2.4, 3.4, 4.0], [-2.2, 3.2, 3.4], [0, 1.0, -5.4], [0, 1.0, -5.4], u, 48); } },
  { set: 'dogD', lines: [21, 21], run(S, t, u, cam) { street(S, t, { trovao: 'lie' }); place(S.cida, 1.4, 0.2, -3.3, -2.4, 'idle', t, 'angry'); S.cida.armR.rotation.x = -1.4 - 0.6 * ease(u); S.steam.visible = u > 0.3; S.steam.children.forEach((s, i) => { const k = (s.userData.o + t * 0.7) % 1; s.position.set(0.9 - 0.9 * k + Math.sin(i) * 0.15, 2.2 - 1.6 * k, -4.0 - 1.2 * k); }); dolly(cam, [-2.6, 2.4, -1.4], [-2.2, 2.2, -1.8], [0.8, 1.3, -4.4], [0.8, 1.3, -4.4], u, 50); } },
  { set: 'dogD', lines: [22, 22], run(S, t, u, cam) { street(S, t, { trovao: 'lie' }); S.steam.visible = true; S.steam.children.forEach((s, i) => { const k = (s.userData.o + t * 0.5) % 1; s.position.set(Math.sin(i) * 0.6, 1.0 + 1.5 * k, -4.6 + Math.cos(i) * 0.4); }); orbit(cam, S.trovao.head, { d0: 3.0, d1: 2.4, yaw: 10, pitch: 5, fov: 45 }, u); } },
  // 23-26 kids vanish
  { set: 'posters4', lines: [23, 23], run(S, t, u, cam) { dolly(cam, [-3.6, 2.3, 3.2], [-3.6, 2.2, 1.6], [-3.6, 2.2, -0.7], [-3.6, 2.2, -0.7], u, 45); } },
  { set: 'posters4', lines: [24, 24], run(S, t, u, cam) { dolly(cam, [1.0, 2.3, 3.0], [1.0, 2.2, 1.6], [1.0, 2.2, -0.7], [1.0, 2.2, -0.7], u, 45); } },
  { set: 'dogN', lines: [25, 25], run(S, t, u, cam) { street(S, t, { bark: true }); dolly(cam, [12, 9, 12], [6, 6, 9], [0, 1, -3], [0, 1, -4], u, 55); } },
  { set: 'dogN', lines: [26, 26], run(S, t, u, cam) { street(S, t, { bark: true }); orbit(cam, S.trovao.head, { d0: 3.2, d1: 2.6, yaw: -20, pitch: 5, fov: 45 }, u); } },
  // 27-30 petition
  { set: 'petition', lines: [27, 27], run(S, t, u, cam) { S.narr.root.visible = false; S.adults.forEach((a, i) => a.pose('idle', t + i)); S.sig.scale.x = 0.001; S.pen.visible = false; dolly(cam, [0, 4.2, 2.6], [0, 3.4, 1.6], [0, 1.5, -0.2], [0, 1.6, -0.2], u, 50); } },
  { set: 'dogD', lines: [28, 28], run(S, t, u, cam) { street(S, t, { trovao: 'cower' }); place(S.neighbors[0], 1.8, 0.2, -3.4, -2.3, 'idle', t, 'angry'); S.neighbors[0].armR.rotation.x = -1.4; orbit(cam, S.trovao.head, { d0: 3.6, d1: 3.0, yaw: -40, pitch: 15, fov: 50 }, u); } },
  { set: 'petition', lines: [29, 29], run(S, t, u, cam) { S.narr.root.visible = true; S.narr.pose('idle', t); S.narr.setFace('sad'); S.adults.forEach((a, i) => a.pose('idle', t + i)); S.pen.visible = false; orbit(cam, F(S.narr), { d0: 1.6, d1: 1.2, yaw: 10, pitch: 5, fov: 45 }, u); } },
  { set: 'petition', lines: [30, 30], run(S, t, u, cam) { S.narr.root.visible = true; S.narr.pose('reach', t); S.narr.setFace('sad'); S.sig.scale.x = Math.max(0.001, clamp((u - 0.15) / 0.6)); S.pen.visible = true; S.pen.position.set(-0.37 + 0.5 * clamp((u - 0.15) / 0.6), 1.75, 0.47); dolly(cam, [0.3, 2.6, 1.0], [0.2, 2.3, 0.8], [-0.1, 1.57, 0.3], [-0.1, 1.57, 0.35], u, 45); } },
  // 31-32 carrocinha
  { set: 'pound', lines: [31, 31], run(S, t, u, cam) { S.van.position.set(-10 + 8 * ease(u), 0, 4); dog(S.trovao, -1.5, 0.2, -5.2, 0, 'sitSad', t); S.trovao.root.visible = false; dolly(cam, [3, 3.0, 15], [2, 3.0, 14], [-6, 1.8, 3], [-2, 1.8, 3], u, 52); } },
  { set: 'pound', lines: [32, 32], run(S, t, u, cam) { dog(S.trovao, -3.0, 0.1, -5.0, 0, 'sitSad', t); S.van.position.set(-2, 0, 4); orbit(cam, S.trovao.head, { d0: 3.4, d1: 2.8, yaw: 0, pitch: 5, fov: 45 }, u); } },
  // 33-36 the barking calls it
  { set: 'dogN', lines: [33, 33], run(S, t, u, cam) { street(S, t, { trovao: 'none', bark: true }); dolly(cam, [0, 2.2, 8], [0, 2.8, 4], [0, 1.2, -6], [0, 1.2, -6], u, 55); } },
  { set: 'dogN', lines: [34, 34], run(S, t, u, cam) { street(S, t, { trovao: 'none', bark: true }); orbit(cam, S.jucaDog.head, { d0: 2.0, d1: 1.6, yaw: 25, pitch: 0, fov: 45 }, u); } },
  { set: 'dogN', lines: [35, 35], run(S, t, u, cam) { street(S, t, { trovao: 'none', bark: true }); dolly(cam, [0, 30, 0.1], [0, 24, 0.1], [0, 0, 0], [0, 0, 0], u, 55); } },
  { set: 'dogN', lines: [36, 36], run(S, t, u, cam) { street(S, t, { trovao: 'none', bark: true, eel: true }); eelAt(S); S.eel.pose(t, 0.12, 0.2); S.cover.position.set(Math.sin(t * 30) * 0.03, 0.03 + Math.abs(Math.sin(t * 20)) * 0.06, 0); dolly(cam, [-3.6, 1.6, 1.2], [-3.0, 1.3, 0.6], [-2, 0.0, -1.5], [-2, 0.1, -1.5], u, 45); } },
  { set: 'dogN', lines: [37, 37], run(S, t, u, cam) { street(S, t, { trovao: 'none', bark: true, eel: true }); eelAt(S); S.cover.position.set(1.2, 0.03, 0.4); S.eel.pose(t, 0.65 + 0.25 * ease(u), 0.7); dolly(cam, [-6.5, 0.8, 1.5], [-6.0, 0.6, 0.8], [-2, 1.5, -1.5], [-1.5, 3, -2.5], u, 55); } },
  { set: 'dogN', lines: [38, 38], run(S, t, u, cam) { street(S, t, { trovao: 'none', eel: true }); eelAt(S); S.cover.position.set(1.2, 0.03, 0.4); S.eel.pose(t, 0.85 + 0.15 * ease(u), 0.8); place(S.narr, 0.3, 0, -8.4, 0, 'scared', t, 'scared'); dolly(cam, [0.6, 2.9, -9.3], [0.5, 2.8, -9.1], [-1, 1.8, -2], [-1, 1.8, -3], u, 52); } },
  { set: 'dogN', lines: [39, 39], run(S, t, u, cam) { street(S, t, { trovao: 'none', eel: true }); eelAt(S); S.cover.position.set(1.2, 0.03, 0.4); S.eel.pose(t, 1, 0.8); place(S.narr, 0.3, 0, -8.4, 0, 'scared', t, 'scared'); dolly(cam, [1.6, 0.8, -3.4], [1.2, 0.7, -3.9], [0, 0.4, -5.6], [0, 0.4, -5.6], u, 50); } },
  // 40-42 the chain
  { set: 'dogN', lines: [40, 40], run(S, t, u, cam) { street(S, t, { trovao: 'none', eel: true }); eelAt(S); S.eel.pose(t, 1, 0.6); dolly(cam, [-2, 2.0, 1.5], [-2, 2.0, 1.5], [-60, 2, 1], [-80, 3, 1], u, 30); } },
  { set: 'pound', lines: [41, 41], run(S, t, u, cam) { S.trovao.root.visible = false; S.chain.children.forEach((l, i) => { if (i > 3 && i < 8) { l.position.y = 0.05 + (u > 0.4 ? (i - 3) * 0.12 * ease((u - 0.4) / 0.6) : 0); l.position.x = i * 0.2 + (u > 0.4 ? (i - 3) * 0.2 * ease((u - 0.4) / 0.6) : 0); } }); dolly(cam, [2.4, 1.0, 2.2], [2.2, 0.8, 1.8], [2.2, 0.1, 0.5], [2.2, 0.1, 0.5], u, 45); } },
  { set: 'pound', lines: [42, 42], run(S, t, u, cam) { const z = 1.5 - 6 * u, y = 0.1 + 3.6 * Math.sin(clamp(u) * Math.PI); dog(S.trovao, 0, y, z, Math.PI, u < 0.15 || u > 0.85 ? 'run' : 'leap', t); dolly(cam, [5, 1.4, 1.5], [5, 1.8, -1.0], [0, 2, 0], [0, 2.4, -2.5], u, 55); } },
  // 43-44 fight
  { set: 'dogN', lines: [43, 43], run(S, t, u, cam) { street(S, t, { trovao: 'none', eel: true }); eelAt(S); S.eel.pose(t, 1, 0.9); const hp = S.eel.head.getWorldPosition(new THREE.Vector3()); const e = ease(u); dog(S.trovao, 4 + (hp.x - 4) * e, 0.2 + (hp.y - 1.2) * e + 1.5 * Math.sin(e * Math.PI), 2 + (hp.z - 2) * e, -2.2, 'leap', t); dolly(cam, [5.5, 1.6, 6], [4.5, 2.2, 5], [1, 2.5, -2], [0, 3.2, -3], u, 55); } },
  { set: 'dogN', lines: [44, 44], run(S, t, u, cam) { street(S, t, { trovao: 'none', eel: true }); eelAt(S); S.eel.pose(t * 3, 1 - 0.95 * ease(u), 1, 2); dog(S.trovao, -0.6, 0.2, -2.6, -2.4, 'barkFwd', t); S.trovao.jaw.rotation.x = 0; dolly(cam, [-5.5, 2.0, 3.5], [-5.0, 2.0, 2.8], [-2, 1.8, -1.5], [-2, 0.3, -1.5], u, 55); } },
  // 45-50 por isso
  { set: 'dogN', lines: [45, 45], run(S, t, u, cam) { street(S, t, { trovao: 'none', bark: true }); dolly(cam, [8, 3, 8], [4, 3, 7], [0, 1, -3], [0, 1, -4], u, 55); } },
  { set: 'dogN', lines: [46, 46], run(S, t, u, cam) { street(S, t, { trovao: 'none', bark: true, eel: true }); eelAt(S); S.cover.position.set(1.2, 0.03, 0.4); S.eel.pose(t, 0.5, 0.5); dolly(cam, [-3.8, 2.6, 2.4], [-3.4, 2.4, 1.8], [-2, 1.4, -1.5], [-2, 1.6, -1.5], u, 50); } },
  { set: 'dogN', lines: [47, 47], run(S, t, u, cam) { street(S, t, { trovao: 'none', bark: true }); orbit(cam, S.extra[0].head, { d0: 3.0, d1: 2.4, yaw: 20, pitch: 0, fov: 45 }, u); } },
  { set: 'dogN', lines: [48, 48], run(S, t, u, cam) { street(S, t, { trovao: 'stand' }); orbit(cam, S.trovao.head, { d0: 2.8, d1: 2.3, yaw: 30, pitch: 0, fov: 45 }, u); } },
  { set: 'dogN', lines: [49, 49], run(S, t, u, cam) { street(S, t, { trovao: 'stand', eel: true }); eelAt(S); S.cover.position.set(1.2, 0.03, 0.4); S.eel.pose(t, 0.7, 0.8); dolly(cam, [3.5, 1.4, -2.0], [3.0, 1.6, -2.4], [-1, 1.8, -3], [-1, 1.8, -3], u, 55); } },
  { set: 'dogN', lines: [50, 50], run(S, t, u, cam) { street(S, t, { trovao: 'none' }); dolly(cam, [-2.2, 1.1, -5.4], [-2.2, 1.05, -6.0], [-2.2, 1.0, -7.4], [-2.2, 1.0, -7.4], u, 45); } },
  // 51-56 ending
  { set: 'dogN', lines: [51, 51], run(S, t, u, cam) { street(S, t, { trovao: 'lieHurt' }); S.trovao.root.userData.blood.forEach(b => b.visible = true); dolly(cam, [3.0, 2.6, -1.0], [2.4, 2.2, -2.0], [0, 0.8, -5.4], [0, 0.8, -5.4], u, 50); } },
  { set: 'dogN', lines: [52, 52], run(S, t, u, cam) { street(S, t, { trovao: 'lieHurt' }); S.trovao.root.userData.blood.forEach(b => b.visible = true); place(S.narr, 1.5, 0.45, -5.3, -0.4, 'sit', t, 'sad'); S.narr.armR.rotation.x = -0.8; S.narr.armR.rotation.z = 0.5; dolly(cam, [3.2, 2.0, 0.2], [2.8, 1.8, -0.6], [0.8, 1.0, -5.3], [0.8, 1.0, -5.3], u, 50); } },
  { set: 'dogN', lines: [53, 53], run(S, t, u, cam) { street(S, t, { trovao: 'lieHurt' }); S.trovao.root.userData.blood.forEach(b => b.visible = true); S.trovao.head.rotation.y = -0.6 * ease(u); place(S.narr, 1.5, 0.45, -5.3, -0.4, 'sit', t, 'sad'); orbit(cam, S.trovao.head, { d0: 3.0, d1: 2.5, yaw: -20, pitch: 5, fov: 45 }, u); } },
  { set: 'dogN', lines: [54, 54], run(S, t, u, cam) { street(S, t, { trovao: 'lieHurt' }); S.trovao.root.userData.blood.forEach(b => b.visible = true); S.trovao.head.rotation.y = -0.6; S.trovao.head.rotation.x = -0.1; S.trovao.jaw.rotation.x = u > 0.15 && u < 0.6 ? 0.7 : 0; place(S.narr, 1.5, 0.45, -5.3, -0.4, 'sit', t, 'scared'); orbit(cam, S.trovao.head, { d0: 2.6, d1: 2.4, yaw: -20, pitch: 3, fov: 45 }, u); } },
  { set: 'dogN', lines: [55, 55], run(S, t, u, cam) { street(S, t, { trovao: 'lieHurt' }); S.trovao.root.userData.blood.forEach(b => b.visible = true); place(S.narr, 1.5, 0.45, -5.3, -0.4, 'sit', t, 'cry'); orbit(cam, F(S.narr), { d0: 1.2, d1: 1.0, yaw: 10, pitch: 0, fov: 45 }, u); } },
  { set: 'dogN', lines: [56, 56], run(S, t, u, cam) { street(S, t, { trovao: 'lieHurt' }); S.trovao.root.userData.blood.forEach(b => b.visible = true); S.trovao.tail.rotation.y = Math.sin(t * 6) * 0.4; place(S.narr, 1.5, 0.45, -5.3, -0.4, 'sit', t, 'smile'); S.narr.armR.rotation.x = -0.8; S.narr.armR.rotation.z = 0.5; dolly(cam, [1.8, 1.6, -2.4], [1.0, 5.0, 4.0], [0.6, 1.0, -5.3], [0.4, 1.0, -5.6], u, 50); } },
];
