import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
function place(c, x, y, z, ry = 0, pose = 'idle', t = 0, face) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }
const hide = (...cs) => cs.forEach(c => c && show(c, false));
const animAngels = (list, t) => list.forEach((k, i) => k.angel && k.angel.anim(t + i * 0.7));

function street(S, t, { kids = true, narr = false, lili = false, juca = false, moms = false, toddler = false } = {}) {
  hide(...S.kids, S.toddler, S.juca, ...S.moms, S.narr, S.lili); S.bike.visible = false;
  if (kids) S.kids.forEach((k, i) => place(k, -6 + i * 3, 0.2, -4.2 + (i % 2) * 0.5, 0.1 * (i - 2), 'idle', t + i, 'smile'));
  animAngels(S.kids, t); S.juca.angel.anim(t); S.toddler.angel.anim(t);
  if (narr) S.narr.setWings(0);
}
function scrape(ch, a) {
  if (!ch._scrape) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.3), new THREE.MeshStandardMaterial({ color: 0xd32f2f, transparent: true })); m.position.set(0, -0.55, 0.26); ch.legR.add(m); ch._scrape = m; }
  ch._scrape.material.opacity = a;
}
function bridgePair(S, t, { narrX = -0.5, liliX = 0.4, z = -1.2, nf = 'neutral', lf = 'smile', npose = 'idle', lpose = 'idle' } = {}) {
  place(S.narr, narrX, 0.25, z, Math.PI / 2, npose, t, nf); place(S.lili, liliX, 0.25, z, -Math.PI / 2, lpose, t, lf);
}
function crowd(S, t) { S.crowd.forEach((c, i) => { c.pose('idle', t + i); c.angel.anim(t + i); }); S.wtex.offset.x = t * 0.03; }

export const SHOTS = [
  // 1-7 the world
  { set: 'angelStreet', lines: [1, 1], run(S, t, u, cam) { street(S, t); dolly(cam, [0, 14, 12], [0, 3.6, 5], [0, 0, -6], [0, 2.4, -4.4], u, 55); } },
  { set: 'angelStreet', lines: [2, 2], run(S, t, u, cam) { street(S, t); orbit(cam, F(S.kids[2]), { d0: 3.0, d1: 2.4, yaw: -30, yaw1: -20, pitch: 8, up: 0.2, fov: 48 }, u); } },
  { set: 'angelStreet', lines: [3, 3], run(S, t, u, cam) { street(S, t, { kids: false }); S.kids.forEach((k, i) => { if (i < 3) place(k, -8 + 10 * u + i * 1.6, 0.2, 1.5 + i * 0.8, Math.PI / 2, 'run', t + i, 'laugh'); }); animAngels(S.kids, t); dolly(cam, [-1, 1.6, 7.0], [1.0, 1.6, 6.8], [-3, 1.2, 2], [1, 1.3, 2], u, 55); } },
  { set: 'angelStreet', lines: [4, 4], run(S, t, u, cam) { street(S, t, { kids: false }); const k = S.kids[3]; const y = Math.abs(Math.sin(t * 3)) * 1.4; place(k, 0, 0.2 + y, 2, 0.3, y > 0.3 ? 'scared' : 'idle', t, 'laugh'); k.angel.anim(t); orbit(cam, k.torso, { d0: 4.2, d1: 3.6, yaw: 25, pitch: 5, fov: 50 }, u); } },
  { set: 'angelStreet', lines: [5, 5], run(S, t, u, cam) { street(S, t, { kids: false }); const x = -6 + 9 * u; S.bike.visible = true; S.bike.position.set(x, 0, 2); place(S.toddler, x - 0.1, 0.25, 2, Math.PI / 2, 'sit', t, 'laugh'); S.toddler.legL.rotation.x = -1.2 + Math.sin(t * 8) * 0.4; S.toddler.legR.rotation.x = -1.2 - Math.sin(t * 8) * 0.4; dolly(cam, [x - 1, 1.2, 5.2], [x - 1.5, 1.2, 4.8], [x, 0.8, 2], [x, 0.8, 2], u, 50); } },
  { set: 'angelStreet', lines: [6, 6], run(S, t, u, cam) { street(S, t, { kids: false }); place(S.juca, -1.5, 5.3, -10.6, 0, 'idle', t, 'old'); dolly(cam, [2.5, 1.5, -2], [1.8, 1.6, -3.5], [-1.5, 6.5, -10.6], [-1.5, 6.6, -10.6], u, 55); } },
  { set: 'angelStreet', lines: [7, 7], run(S, t, u, cam) { street(S, t, { kids: false }); let y; if (u < 0.35) y = 5.3 - 5.1 * (u / 0.35) ** 2; else { const v = (u - 0.35) / 0.65; y = 0.2 + Math.abs(Math.sin(v * Math.PI * 2.2)) * 2.2 * (1 - v); } place(S.juca, -1.5, y, u < 0.35 ? -10.6 + 4.8 * (u / 0.35) : -5.8, 0, u < 0.35 ? 'scared' : 'idle', t, u < 0.35 ? 'scared' : 'old'); dolly(cam, [4, 2.5, 4], [3.5, 2.5, 3.5], [-1.5, 3, -7], [-1.5, 1.6, -6], u, 55); } },
  // 8-9 hospital -> sorveteria
  { set: 'sorveteria', lines: [8, 8], run(S, t, u, cam) { S.kids.forEach((k, i) => { k.pose('idle', t + i); k.angel.anim(t + i); }); dolly(cam, [0, 3, 10], [0, 4.5, 6], [0, 5, -14], [0, 6, -14], u, 55); } },
  { set: 'sorveteria', lines: [9, 9], run(S, t, u, cam) { S.kids.forEach((k, i) => { k.pose('idle', t + i); k.angel.anim(t + i); }); dolly(cam, [2.0, 6.0, -4.5], [3.0, 7.5, -5.5], [0.5, 5.6, -11], [4.5, 9, -13], u, 55); } },
  // 10-14 menos eu
  { set: 'angelStreet', lines: [10, 10], run(S, t, u, cam) { street(S, t, { kids: false }); place(S.narr, 0, 0.2, -4.2, 0, 'idle', t, 'sad'); S.narr.setWings(0); S.kids.forEach((k, i) => { if (i === 0 || i === 4) place(k, i === 0 ? -4 : 4, 0.2, -4.6, 0, 'idle', t + i, 'smile'); }); animAngels(S.kids, t); dolly(cam, [0, 2.4, 6], [0, 2.0, 2.4], [0, 1.6, -4.2], [0, 1.8, -4.2], u, 50); } },
  { set: 'angelStreet', lines: [11, 11], run(S, t, u, cam) { street(S, t, { kids: false }); place(S.narr, 0, 0.2, -4.0, Math.PI, 'idle', t, 'sad'); S.narr.setWings(0); S.kids.forEach((k, i) => { if (i === 1 || i === 3) place(k, i === 1 ? -3 : 3, 0.2, 1.5, Math.PI, 'idle', t + i, 'smile'); }); animAngels(S.kids, t); dolly(cam, [1.0, 2.4, -6.4], [0.7, 2.1, -5.8], [0, 1.6, -2], [0, 1.6, -2], u, 50); } },
  { set: 'angelStreet', lines: [12, 12], run(S, t, u, cam) { street(S, t, { kids: false }); place(S.narr, -2 + 2.5 * u, 0.2, -3.9, Math.PI / 2, 'walk', t, 'neutral'); place(S.lili, -2 + 2.5 * u, 0.2, -3.3, Math.PI / 2, 'walk', t, 'smile'); S.narr.armR.rotation.x = -0.3; S.lili.armL.rotation.x = -0.4; dolly(cam, [2, 1.4, 1.5], [2.6, 1.4, 1.0], [-1, 1.2, -3.6], [0.5, 1.2, -3.6], u, 50); } },
  { set: 'angelStreet', lines: [13, 13], run(S, t, u, cam) { street(S, t, { kids: false }); S.kids.forEach((k, i) => { if (i < 4) place(k, -2.5 + i * 1.6, 0.2, 1.6 + (i % 2) * 0.6, Math.PI - 0.2 + i * 0.12, 'idle', t + i, i % 2 ? 'angry' : 'neutral'); }); animAngels(S.kids, t); place(S.narr, 0.3, 0.2, -4.0, 0, 'idle', t, 'sad'); place(S.lili, 1.3, 0.2, -3.8, 0, 'idle', t, 'sad'); dolly(cam, [0.4, 2.2, -3.0], [0.4, 2.1, -2.2], [0, 1.8, 2], [0, 1.8, 2], u, 55); } },
  { set: 'angelStreet', lines: [14, 14], run(S, t, u, cam) { street(S, t, { kids: false }); const m = S.moms[0], k = S.kids[1]; place(m, 1 + 3 * u, 0.2, -4.0, Math.PI / 2, 'walk', t, 'angry'); place(k, 0.4 + 3 * u, 0.2, -4.0, Math.PI / 2, 'walk', t, 'scared'); k.angel.anim(t); m.armL.rotation.x = -1.0; place(S.narr, -2.5, 0.2, -4.0, 0.6, 'idle', t, 'sad'); place(S.lili, -3.4, 0.2, -3.8, 0.6, 'idle', t, 'sad'); dolly(cam, [-4, 2.0, 1.8], [-3.5, 2.0, 1.4], [0, 1.5, -4], [2, 1.5, -4], u, 52); } },
  // 15-16 nunca fico doente
  { set: 'angelStreet', lines: [15, 15], run(S, t, u, cam) { street(S, t, { kids: false }); place(S.narr, 0, 0.2, -4.2, 0, 'idle', t, 'smile'); orbit(cam, F(S.narr), { d0: 1.6, d1: 1.2, yaw: 15, pitch: 5, fov: 45 }, u); } },
  { set: 'angelStreet', lines: [16, 16], run(S, t, u, cam) { street(S, t, { kids: false }); place(S.narr, 0, 0.55, -4.0, 0, 'sit', t, u > 0.6 ? 'smile' : 'neutral'); scrape(S.narr, 1 - clamp((u - 0.2) / 0.6)); dolly(cam, [0.6, 1.9, -2.4], [0.4, 1.6, -2.8], [0.2, 0.6, -3.6], [0.2, 0.6, -3.6], u, 40); } },
  // 17-18 noite
  { set: 'homeBed', lines: [17, 17], run(S, t, u, cam) { place(S.lili, -1.8, 1.15, -0.9, 0, 'idle', t, 'asleep'); S.lili.root.rotation.set(-Math.PI / 2, 0, 0); hide(S.narr); dolly(cam, [0.4, 3.4, 1.8], [-0.4, 3.0, 0.6], [-1.8, 1.2, -2.0], [-1.8, 1.2, -2.0], u, 50); } },
  { set: 'homeBed', lines: [18, 18], run(S, t, u, cam) { place(S.lili, -1.8, 1.15, -0.9, 0, 'idle', t, 'asleep'); S.lili.root.rotation.set(-Math.PI / 2, 0, 0); place(S.narr, 0.4, 0, -1.6, -1.2, 'idle', t, 'scared'); S.narr.setWings(0); orbit(cam, F(S.narr), { d0: 1.6, d1: 1.2, yaw: 20, pitch: 3, fov: 45 }, u); } },
  // 19-20 dor nas costas
  { set: 'angelStreet', lines: [19, 19], run(S, t, u, cam) { street(S, t, { kids: false }); place(S.lili, 1.5, 0.2, -3.6, -0.3, 'idle', t, 'scared'); S.lili.body.rotation.x = 0.6 * ease(u * 1.5); place(S.narr, -1.0, 0.2, -4.2, 0.4, 'idle', t, 'scared'); S.narr.armR.rotation.x = 0.6; S.narr.armR.rotation.z = -0.4; S.narr.body.rotation.x = -0.15; dolly(cam, [-0.5, 2.0, 2.8], [-0.2, 1.9, 2.0], [0.2, 1.3, -3.8], [0.2, 1.3, -3.8], u, 50); } },
  { set: 'homeBed', lines: [20, 20], run(S, t, u, cam) { hide(S.lili); place(S.narr, 0.4, 0, 0.2, Math.PI, 'idle', t, 'neutral'); S.narr.patch.visible = true; S.narr.setWings(0); orbit(cam, S.narr.torso, { d0: 2.0, d1: 1.4, yaw: 180, pitch: 5, fov: 45 }, u); } },
  // 21-22 camisa / piscina
  { set: 'pool', lines: [21, 21], run(S, t, u, cam) { S.kids.forEach((k, i) => { k.pose('idle', t + i); k.angel.anim(t + i); }); place(S.narr, 1.0, 0.3, 3.2, 0.5, 'idle', t, 'sad'); place(S.mom, 2.4, 0.3, 3.9, -2.2, 'idle', t, 'angry'); S.mom.armR.rotation.x = -1.6 + Math.sin(t * 8) * 0.15; S.narr.setWings(0); orbit(cam, F(S.mom), { d0: 3.4, d1: 2.8, yaw: -40, pitch: 6, up: -0.4, fov: 50 }, u); } },
  { set: 'pool', lines: [22, 22], run(S, t, u, cam) { S.kids.forEach((k, i) => { k.pose('idle', t + i); k.angel.anim(t + i); }); place(S.narr, 1.0, 0.3, 2.6, Math.PI, 'sit', t, 'sad'); hide(S.mom); dolly(cam, [-2, 6.5, -8], [-1, 5.5, -7], [0.5, 0.5, 1.5], [0.8, 0.6, 2.2], u, 52); } },
  // 23-26 a Lili tinha tudo
  { set: 'liliStuff', lines: [23, 23], run(S, t, u, cam) { hide(S.mom); place(S.lili, 2.2, 0, 1.8, 0.3, 'idle', t, 'laugh'); place(S.narr, -1.2, 0, 3.2, 2.2, 'idle', t, 'angry'); orbit(cam, F(S.lili), { d0: 2.8, d1: 2.0, yaw: 0, pitch: 12, fov: 50 }, u); } },
  { set: 'homeBed', lines: [24, 24], run(S, t, u, cam) { place(S.lili, -1.6, 1.05, -0.6, 0.6, 'sit', t, 'laugh'); place(S.narr, 3.8, 0, 2.6, -2.4, 'idle', t, 'angry'); S.narr.setWings(0); dolly(cam, [4.6, 4.2, 5.0], [4.2, 3.8, 4.4], [-0.5, 1.4, -1.2], [-0.5, 1.4, -1.2], u, 55); } },
  { set: 'liliStuff', lines: [25, 25], run(S, t, u, cam) { place(S.mom, 0.8, 0, 2.0, Math.PI + 0.4, 'hug', t, 'smile'); place(S.lili, 0.8 - 0.35, 1.25, 2.0 - 0.6, Math.PI + 0.4, 'sit', t, 'laugh'); place(S.narr, -2.2, 0, 3.4, 2.4, 'idle', t, 'sad'); orbit(cam, F(S.mom), { d0: 3.2, d1: 2.6, yaw: 30, pitch: 4, up: -0.6, fov: 50 }, u); } },
  { set: 'liliStuff', lines: [26, 26], run(S, t, u, cam) { hide(S.mom, S.narr); place(S.lili, 0.0, 0, 1.0, Math.PI, 'reach', t, 'laugh'); dolly(cam, [0.9, 2.6, -1.2], [0.6, 2.4, -0.9], [0, 1.85, 0], [0, 1.85, 0], u, 45); } },
  // 27-31 festa do rio
  { set: 'river', lines: [27, 27], run(S, t, u, cam) { crowd(S, t); bridgePair(S, t); dolly(cam, [-14, 10, 22], [-6, 5, 14], [0, 0, 0], [0, 1, -1], u, 55); } },
  { set: 'river', lines: [28, 28], run(S, t, u, cam) { crowd(S, t); bridgePair(S, t, { npose: 'reach', lpose: 'reach' }); dolly(cam, [1.8, 3.4, 1.4], [1.6, 3.2, 0.9], [0, 1.0, -1.2], [0, 1.0, -1.2], u, 52); } },
  { set: 'river', lines: [29, 29], run(S, t, u, cam) { crowd(S, t); bridgePair(S, t, { narrX: -0.5 - 0.6 * ease(u), npose: u < 0.4 ? 'reach' : 'idle', lpose: 'reach', lf: 'sad' }); dolly(cam, [0.2, 1.9, 1.0], [0.2, 1.8, 0.7], [-0.1, 1.0, -1.2], [-0.2, 1.0, -1.2], u, 45); } },
  { set: 'river', lines: [30, 30], run(S, t, u, cam) { crowd(S, t); bridgePair(S, t, { narrX: -1.1, nf: 'shout', lf: 'sad', npose: 'shoutpose' }); orbit(cam, F(S.narr), { d0: 1.6, d1: 1.2, yaw: 15, pitch: 3, fov: 45 }, u); } },
  { set: 'river', lines: [31, 31], run(S, t, u, cam) { crowd(S, t); place(S.narr, -0.4, 0.25, -1.2 + 5 * u, 0, 'walk', t, 'angry'); place(S.lili, 0.4, 0.25, -1.2, Math.PI, 'idle', t, 'sad'); dolly(cam, [0.6, 1.6, -4.5], [0.6, 1.7, -4.0], [0, 1.2, 1], [0, 1.2, 2], u, 50); } },
  // 32-35 queda
  { set: 'river', lines: [32, 32], run(S, t, u, cam) { crowd(S, t); place(S.narr, -0.4, 0.25, 4.2, Math.PI, 'idle', t, 'scared'); S.narr.armR.rotation.x = 0.6; S.narr.armR.rotation.z = -0.4; S.narr.body.rotation.z = Math.sin(t * 30) * 0.02; hide(S.lili); orbit(cam, F(S.narr), { d0: 1.9, d1: 1.4, yaw: 25, pitch: 5, fov: 45 }, u); } },
  { set: 'river', lines: [33, 33], run(S, t, u, cam) { crowd(S, t); hide(S.narr); const e = ease(u); place(S.lili, 0.8 + 0.9 * e, 0.25 - 1.6 * e * e, -1.2, -Math.PI / 2, 'scared', t, 'scared'); S.lili.root.rotation.z = -1.2 * e; dolly(cam, [5.0, 0.4, -3.5], [4.6, 0.2, -3.0], [1.2, 0.0, -1.2], [1.4, -0.8, -1.2], u, 50); } },
  { set: 'river', lines: [34, 34], run(S, t, u, cam) { crowd(S, t); hide(S.narr); place(S.lili, 1.8, -1.5, -1.2, -Math.PI / 2, 'scared', t, 'scared'); S.lili.root.rotation.z = -1.2; dolly(cam, [-4, 6, 9], [-3.5, 5.5, 8.5], [0, 1.0, 2], [1, -0.5, -1], u, 52); } },
  { set: 'river', lines: [35, 35], run(S, t, u, cam) { crowd(S, t); hide(S.narr, S.lili); orbit(cam, S.crowd[2].angel.face, { d0: 1.4, d1: 1.0, yaw: 10, pitch: 0, fov: 42 }, u); } },
  // 36-42 asas
  { set: 'river', lines: [36, 36], run(S, t, u, cam) { crowd(S, t); hide(S.lili); place(S.narr, -0.3, 0.25, 4.6 - 3.0 * u, Math.PI, 'run', t, 'shout'); S.narr.setWings(0); dolly(cam, [1.4, 1.2, -1.5], [1.2, 1.2, -1.0], [-0.3, 1.2, 4], [-0.3, 1.2, 2], u, 50); } },
  { set: 'river', lines: [37, 37], run(S, t, u, cam) { crowd(S, t); hide(S.lili); place(S.narr, -0.3, 0.25, 0.8, Math.PI, 'run', t * 0.5, 'shout'); S.narr.patch.visible = u > 0.3; S.narr.setWings(0); orbit(cam, S.narr.torso, { d0: 1.8, d1: 1.3, yaw: 180, pitch: 10, fov: 45 }, u); } },
  { set: 'river', lines: [38, 38], run(S, t, u, cam) { crowd(S, t); hide(S.lili); place(S.narr, -0.3, 0.25, 0.8, Math.PI, 'idle', t, 'shout'); S.narr.patch.visible = true; S.narr.setWings(clamp((u - 0.35) / 0.5) * 1.0, t, 0.1); orbit(cam, S.narr.torso, { d0: 2.0, d1: 2.6, yaw: 170, pitch: 12, fov: 48 }, u); } },
  { set: 'river', lines: [39, 39], run(S, t, u, cam) { crowd(S, t); hide(S.lili); place(S.narr, -0.3, 0.25, 0.8, Math.PI, 'idle', t, 'scared'); S.narr.patch.visible = true; S.narr.setWings(1, t, 0.15); orbit(cam, S.narr.wings, { d0: 2.6, d1: 2.2, yaw: 200, pitch: 15, fov: 48 }, u); } },
  { set: 'river', lines: [40, 40], run(S, t, u, cam) { crowd(S, t); hide(S.lili); place(S.narr, -0.3, 0.25, 0.8, Math.PI, 'idle', t, 'scared'); S.narr.patch.visible = true; S.narr.setWings(1, t, 0.15); orbit(cam, S.narr.wings, { d0: 2.4, d1: 2.0, yaw: 115, pitch: 10, fov: 48 }, u); } },
  { set: 'river', lines: [41, 41], run(S, t, u, cam) { crowd(S, t); hide(S.lili); place(S.narr, -0.3, 0.25, 0.8, Math.PI, 'idle', t, 'determined'); S.narr.patch.visible = true; S.narr.setWings(1, t, 0.2); orbit(cam, S.narr.wings, { d0: 1.3, d1: 1.1, yaw: 180, pitch: 5, fov: 45 }, u); } },
  { set: 'river', lines: [42, 42], run(S, t, u, cam) { crowd(S, t); hide(S.lili); const e = ease(u); const px = -0.3 + 1.6 * e, py = 0.25 + 1.6 * Math.sin(u * Math.PI) - 1.2 * e, pz = 0.8 - 1.6 * e; place(S.narr, px, py, pz, Math.PI + 0.6, 'reach', t, 'determined'); S.narr.patch.visible = true; S.narr.setWings(1, t, 0.6); S.narr.body.rotation.x = 0.5; cam.position.set(px - 3.2, py + 0.2, pz + 3.4); cam.lookAt(px, py + 1.3, pz); if (cam.fov !== 55) { cam.fov = 55; cam.updateProjectionMatrix(); } } },
  // 43-44 pegou a Lili
  { set: 'river', lines: [43, 43], run(S, t, u, cam) { crowd(S, t); const y = -1.5 - 0.6 * ease(u); place(S.lili, 1.8, y, -1.2, -Math.PI / 2, 'scared', t, 'scared'); S.lili.root.rotation.z = -1.2 * (1 - ease(u)); place(S.narr, 1.5, y - 0.6 + 0.2, -1.6, Math.PI / 2, 'hug', t, 'determined'); S.narr.patch.visible = true; S.narr.setWings(1, t, 0.6); dolly(cam, [5.0, -2.2, 1.6], [4.6, -2.3, 1.2], [1.6, -1.8, -1.3], [1.6, -2.0, -1.3], u, 50); } },
  { set: 'river', lines: [44, 44], run(S, t, u, cam) { crowd(S, t); const y = -1.0 + 0.8 * ease(u); place(S.narr, 1.5, y, -1.6, 0, 'hug', t, 'determined'); place(S.lili, 1.5, y + 0.9, -1.15, 0, 'sit', t, 'sad'); S.narr.patch.visible = true; S.narr.setWings(1, t, 0.6); dolly(cam, [4, 3, -9], [3.5, 2.5, -7.5], [1.5, 0.6, -1.4], [1.5, 0.9, -1.4], u, 55); } },
  // 45-46 flashback
  { set: 'nursery2', lines: [45, 45], run(S, t, u, cam) { S.baby.pose('idle', t); S.baby.setWings(0.9, t, 0.15); S.mom.pose('idle', t); dolly(cam, [0.6, 3.4, 2.4], [0.3, 3.0, 1.6], [0, 1.6, 0], [0, 1.6, 0], u, 48); } },
  { set: 'nursery2', lines: [46, 46], run(S, t, u, cam) { S.baby.pose('idle', t); S.baby.setWings(0.9, t, 0.1); S.mom.pose('idle', t); dolly(cam, [-2.5, 3.2, 4.5], [-2.0, 3.0, 4.0], [0.5, 1.5, 0], [0.5, 1.5, 0], u, 52); } },
  // 47-52 por isso
  { set: 'river', lines: [47, 47], run(S, t, u, cam) { crowd(S, t); place(S.narr, 0.6, 0.25, 4.3, Math.PI, 'idle', t, 'neutral'); S.narr.patch.visible = true; S.narr.setWings(1, t, 0.05); place(S.lili, 1.4, 0.25, 4.4, Math.PI, 'idle', t, 'sad'); orbit(cam, F(S.narr), { d0: 1.5, d1: 1.2, yaw: 15, pitch: 3, fov: 45 }, u); } },
  { set: 'river', lines: [48, 48], run(S, t, u, cam) { crowd(S, t); place(S.narr, 0.6, 0.25, 4.3, Math.PI, 'idle', t, 'neutral'); S.narr.patch.visible = true; S.narr.setWings(1, t, 0.05); place(S.lili, 1.4, 0.25, 4.4, Math.PI, 'idle', t, 'sad'); orbit(cam, S.narr.torso, { d0: 2.6, d1: 2.2, yaw: 160, pitch: 12, up: 0.4, fov: 48 }, u); } },
  { set: 'angelStreet', lines: [49, 49], run(S, t, u, cam) { street(S, t, { kids: false }); place(S.narr, 0, 0.55, -4.0, 0, 'sit', t, 'smile'); scrape(S.narr, 0.9 * (1 - clamp(u * 2))); dolly(cam, [0.6, 1.9, -2.4], [0.4, 1.6, -2.8], [0.2, 0.6, -3.6], [0.2, 0.6, -3.6], u, 40); } },
  { set: 'homeBed', lines: [50, 50], run(S, t, u, cam) { place(S.lili, -1.8, 1.15, -0.9, 0, 'idle', t, 'asleep'); S.lili.root.rotation.set(-Math.PI / 2, 0, 0); place(S.narr, 0.4, 0, -1.6, -1.2, 'idle', t, 'neutral'); S.narr.patch.visible = false; S.narr.setWings(0); dolly(cam, [2.8, 3.6, 2.4], [2.2, 3.3, 1.6], [-0.8, 1.4, -1.6], [-0.8, 1.4, -1.6], u, 50); } },
  { set: 'homeBed', lines: [51, 51], run(S, t, u, cam) { hide(S.lili); place(S.narr, 0.4, 0, 0.2, Math.PI, 'idle', t, 'neutral'); S.narr.patch.visible = true; S.narr.setWings(0); orbit(cam, S.narr.torso, { d0: 1.3, d1: 1.0, yaw: 175, pitch: 0, fov: 45 }, u); } },
  { set: 'pool', lines: [52, 52], run(S, t, u, cam) { S.kids.forEach((k, i) => { k.pose('idle', t + i); k.angel.anim(t + i); }); place(S.narr, 1.0, 0.3, 3.2, 0.5, 'idle', t, 'sad'); place(S.mom, 2.4, 0.3, 3.9, -2.2, 'hug', t, 'sad'); S.narr.setWings(0); orbit(cam, F(S.narr), { d0: 3.0, d1: 2.4, yaw: -30, pitch: 8, up: -0.3, fov: 50 }, u); } },
  // 53-55 a cidade olhando, Lili
  { set: 'river', lines: [53, 53], run(S, t, u, cam) { crowd(S, t); S.crowd.forEach(c => c.setFace('scared')); place(S.narr, 0.6, 0.25, 3.0, 0, 'idle', t, 'neutral'); S.narr.patch.visible = true; S.narr.setWings(1, t, 0.05); place(S.lili, 1.4, 0.25, 3.1, 0, 'idle', t, 'sad'); dolly(cam, [1.0, 1.6, -1.0], [1.0, 2.2, -2.2], [0.8, 1.6, 6], [0.8, 1.8, 6], u, 55); } },
  { set: 'river', lines: [54, 54], run(S, t, u, cam) { crowd(S, t); place(S.narr, 0.6, 0.25, 3.0, 0.6, 'idle', t, 'neutral'); S.narr.setWings(1, t, 0.05); place(S.lili, 1.4, 0.25, 3.1, -0.9, 'idle', t, u < 0.5 ? 'cry' : 'sad'); S.lili.armR.rotation.x = -2.4 * Math.abs(Math.sin(t * 3)); orbit(cam, F(S.lili), { d0: 1.3, d1: 1.0, yaw: 10, pitch: 8, fov: 45 }, u); } },
  { set: 'river', lines: [55, 55], run(S, t, u, cam) { crowd(S, t); place(S.narr, 0.6, 0.25, 3.0, 0.6, 'idle', t, 'smile'); S.narr.setWings(1, t, 0.05); place(S.lili, 1.4, 0.25, 3.1, -0.9, 'idle', t, 'smile'); orbit(cam, F(S.lili), { d0: 0.9, d1: 0.75, yaw: -8, pitch: 6, fov: 45 }, u); } },
  // 56-57 costura
  { set: 'sewing', lines: [56, 56], run(S, t, u, cam) { S.mom.pose('sit', t); S.mom.armL.rotation.x = -1.2; S.mom.armR.rotation.x = -1.2 + Math.sin(t * 6) * 0.15; S.narr.pose('idle', t); S.narr.setWings(0); S.lili.pose('idle', t); dolly(cam, [0.4, 3.0, 2.0], [0.0, 2.8, 1.2], [-1.2, 1.9, -0.8], [-1.2, 1.9, -0.8], u, 48); } },
  { set: 'sewing', lines: [57, 57], run(S, t, u, cam) { S.mom.pose('sit', t); S.narr.pose('idle', t); S.narr.setWings(1, t, 0.12); S.narr.setFace('smile'); S.lili.pose('idle', t); dolly(cam, [1.4, 2.0, 1.4], [3.4, 3.6, 6.0], [0.8, 1.9, -0.6], [0.2, 1.8, -1.0], u, 50); return clamp((u - 0.88) / 0.12) * 0; } },
];
