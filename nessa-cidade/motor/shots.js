import * as THREE from 'three';
import { box, cyl, makeBroom } from './world.js';

const V = (a) => new THREE.Vector3(...a);
const ease = (u) => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
function dolly(cam, p0, p1, l0, l1, u, fov = 50) {
  const e = ease(u);
  cam.position.copy(V(p0).lerp(V(p1), e));
  cam.lookAt(V(l0).lerp(V(l1), e));
  if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
}

const _v = new THREE.Vector3(), _q = new THREE.Quaternion();
function anchor(obj) { obj.updateWorldMatrix(true, false); return obj.getWorldPosition(new THREE.Vector3()); }
function fwd(obj) { obj.getWorldQuaternion(_q); return new THREE.Vector3(0, 0, 1).applyQuaternion(_q); }
// camera orbiting a target object: dist lerps d0->d1, yaw/pitch in degrees relative to the object's facing
function orbit(cam, obj, { d0 = 2, d1 = 1.6, yaw = 0, yaw1, pitch = 5, pitch1, up = 0, fov = 45 } = {}, u = 0) {
  const e = ease(u);
  const target = anchor(obj); target.y += up;
  const f = fwd(obj); f.y = 0; f.normalize();
  const yw = THREE.MathUtils.degToRad(yaw + ((yaw1 ?? yaw) - yaw) * e), pt = THREE.MathUtils.degToRad(pitch + ((pitch1 ?? pitch) - pitch) * e);
  const d = d0 + (d1 - d0) * e;
  const dir = f.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), yw);
  cam.position.copy(target).addScaledVector(dir, d * Math.cos(pt)); cam.position.y += d * Math.sin(pt);
  cam.lookAt(target);
  if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
}
const FACE = (ch) => ch.facePlane;
function hideAll(S) { for (const k of ['narrator', 'mom', 'creature', 'broom']) if (S[k]) S[k].root ? (S[k].root.visible = false) : (S[k].visible = false); }
function show(o, v = true) { (o.root || o).visible = v; }

// Bedroom staging helpers
function narratorInBed(S, t, face = 'neutral') {
  const n = S.narrator; show(n); n.pose('idle', t); n.root.rotation.set(-Math.PI / 2, 0, 0); n.root.position.set(-1.8, 1.15, -0.45); n.setFace(face);
}
function narratorSitBed(S, t, face = 'neutral') {
  const n = S.narrator; show(n); n.root.rotation.set(0, 0.5, 0); n.root.position.set(-1.3, 1.05, -0.6); n.pose('sit', t); n.setFace(face);
}
function momOnBed(S, t, pose = 'sing', face = 'tired') {
  const m = S.mom; show(m); m.root.rotation.set(0, -0.7, 0); m.root.position.set(-0.3, 1.02, -1.3); m.pose(pose, t); m.setFace(face);
}
function momAtWindow(S, t, pose = 'sitbroom', face = 'tired') {
  const m = S.mom; show(m); m.root.rotation.set(0, Math.PI, 0); m.root.position.set(1.9, 1.06, -3.25); m.pose(pose, t); m.setFace(face);
  const b = S.broom; show(b); b.position.set(1.35, 0.0, -3.75); b.rotation.set(0.15, 0, 0.18);
}
function creatureAtWindow(S, t, pose = 'idle') {
  const c = S.creature; show(c); c.root.position.set(2.05, -4.65, -6.3); c.root.rotation.set(0, 0, 0); c.pose(pose, t);
}
function ensureMug(S) {
  if (S._mug) return S._mug;
  const g = new THREE.Group(); cyl(0.16, 0.14, 0.32, 0xffffff, 0, 0, 0, g); cyl(0.14, 0.14, 0.02, 0xd8c25a, 0, 0.15, 0, g);
  g.position.set(0, -1.15, 0.35); S.mom.armR.add(g); S._mug = g; return g;
}
function ensureBrokenBroom(S) {
  if (S._broken) return S._broken;
  const g = new THREE.Group();
  const a = cyl(0.05, 0.05, 1.2, 0x8b5a2b, 0, 0.06, 0, g); a.rotation.z = Math.PI / 2; a.position.set(-0.4, 0.06, 0);
  const b = new THREE.Group(); const s = cyl(0.05, 0.05, 1.2, 0x8b5a2b, 0, 0, 0, b); s.rotation.z = Math.PI / 2; s.position.x = 0.6; const br = box(0.45, 0.2, 0.6, 0xd9b56a, 1.3, 0.1, 0, b); b.position.set(0.5, 0.06, 0.2); b.rotation.y = 0.7; g.add(b);
  g.position.set(1.6, 0.02, -2.6); S.scene.add(g); S._broken = g; return g;
}

// Each shot: set, lines (script line numbers, 1-based, inclusive range), run(S, t, u, cam)
export const SHOTS = [
  { set: 'streetN', lines: [1, 1], run(S, t, u, cam) { dolly(cam, [0, 24, 8], [0, 7, 6], [0, 0, -8], [0, 3, -12], u, 55); } },
  { set: 'bedroom', lines: [2, 2], run(S, t, u, cam) { hideAll(S); dolly(cam, [1.2, 3.8, 1.8], [0.6, 3.2, 0.8], [-1.8, 1.0, -1.8], [-1.8, 1.0, -2.2], u, 50); } },
  { set: 'bedroomDay', lines: [3, 3], run(S, t, u, cam) { hideAll(S); dolly(cam, [0.3, 2.6, -0.4], [-0.4, 2.2, -1.2], [-1.8, 1.2, -2.95], [-1.8, 1.2, -2.95], u, 45); } },
  { set: 'bedroom', lines: [4, 4], run(S, t, u, cam) { hideAll(S); narratorSitBed(S, t, 'sleepy'); dolly(cam, [1.0, 2.2, 3.0], [0.4, 2.0, 2.0], [-1.3, 1.6, -0.6], [-1.3, 1.7, -0.6], u, 50); } },
  { set: 'bakery', lines: [5, 5], run(S, t, u, cam) { S.line.forEach((a, i) => a.pose('idle', t + i)); dolly(cam, [-6, 3, 8], [-2, 3.2, 5], [0, 3, -9], [0, 3, -9], u, 55); } },
  { set: 'bakery', lines: [6, 6], run(S, t, u, cam) { S.line.forEach((a, i) => a.pose('idle', t + i)); dolly(cam, [1.8, 3.9, -4.2], [2.5, 3.7, -5.4], [3.6, 3.0, -9.15], [3.6, 3.2, -9.15], u, 55); } },
  { set: 'class', lines: [7, 7], run(S, t, u, cam) { S.kids.forEach((k, i) => k.pose(i === 4 ? 'sitdesk' : 'sitdesk', t)); S.teacher.pose('idle', t); dolly(cam, [0, 7, 9], [0, 5.5, 7], [0, 1.5, -2], [0, 2, -3], u, 55); } },
  { set: 'streetN', lines: [8, 8], run(S, t, u, cam) { S.posts.forEach(p => p.userData.bell.rotation.z = 0); dolly(cam, [5.5, 1.2, -2.5], [5.0, 1.0, -3.2], [3.8, 6.5, -6.3], [4.2, 6.3, -6.3], u, 50); } },
  { set: 'streetN', lines: [9, 9], run(S, t, u, cam) { S.posts.forEach(p => p.userData.bell.rotation.z = Math.sin(t * 6) * 0.45); dolly(cam, [4.6, 5.6, -3.4], [4.5, 5.9, -3.9], [4.4, 5.8, -6.3], [4.4, 5.8, -6.3], u, 45); } },
  { set: 'porch', lines: [10, 10], run(S, t, u, cam) { S.juca.pose('sit', t); S.juca.setFace('oldsad'); dolly(cam, [3, 2.6, 7], [1.5, 2.4, 5], [0, 1.8, -1], [0, 1.8, -1], u, 50); } },
  { set: 'porch', lines: [11, 11], run(S, t, u, cam) { S.juca.pose('sit', t); dolly(cam, [1.4, 2.0, 1.6], [1.1, 1.9, 1.0], [1.0, 1.5, -1.3], [1.0, 1.5, -1.3], u, 45); } },
  { set: 'porch', lines: [12, 12], run(S, t, u, cam) { S.juca.pose('sit', t); S.juca.head.rotation.y = 0.5; dolly(cam, [-0.6, 2.9, 1.5], [-0.8, 2.8, 0.8], [-1.0, 2.6, -1.0], [-1.0, 2.65, -1.0], u, 45); } },
  { set: 'streetN', lines: [13, 13], run(S, t, u, cam) { S.posts.forEach(p => p.userData.bell.rotation.z = 0); dolly(cam, [0, 2, 6], [0, 3, 0], [0, 3, -13], [0, 3.2, -13], u, 50); } },
  { set: 'bedroom', lines: [14, 14], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, 'sleepy'); momOnBed(S, t, 'sit'); orbit(cam, FACE(S.mom), { d0: 3.6, d1: 3.0, yaw: 25, pitch: 15, up: -0.6, fov: 50 }, u); } },
  { set: 'bedroom', lines: [15, 15], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, 'sleepy'); momOnBed(S, t, 'sing'); orbit(cam, FACE(S.mom), { d0: 1.7, d1: 1.3, yaw: 10, pitch: 5, fov: 45 }, u); } },
  { set: 'bedroom', lines: [16, 16], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, 'sleepy'); momOnBed(S, t, 'sit', u > 0.5 ? 'neutral' : 'tired'); orbit(cam, FACE(S.mom), { d0: 1.0, d1: 0.8, yaw: -10, pitch: 0, fov: 45 }, u); } },
  { set: 'bedroom', lines: [17, 17], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, u > 0.5 ? 'asleep' : 'sleepy'); momOnBed(S, t, 'sit'); dolly(cam, [-1.8, 3.4, -2.0], [-1.8, 3.0, -2.2], [-1.8, 1.3, -2.3], [-1.8, 1.3, -2.3], u, 40); } },
  { set: 'bedroom', lines: [18, 18], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, 'scared'); momOnBed(S, t, 'shake', 'angry'); orbit(cam, FACE(S.mom), { d0: 3.2, d1: 2.7, yaw: 55, pitch: 20, up: -0.5, fov: 50 }, u); } },
  { set: 'bedroom', lines: [19, 19], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t); momOnBed(S, t, 'sit', 'tired'); orbit(cam, FACE(S.mom), { d0: 0.9, d1: 0.72, yaw: 5, pitch: 0, fov: 45 }, u); } },
  { set: 'bedroom', lines: [20, 20], run(S, t, u, cam) { hideAll(S); momAtWindow(S, t); dolly(cam, [-1.5, 3.0, 2.5], [-0.5, 2.8, 1.0], [1.8, 2.5, -4], [1.8, 2.6, -4], u, 50); } },
  { set: 'bedroom', lines: [21, 22], run(S, t, u, cam) { hideAll(S); dolly(cam, [1.8, 3.2, -2.2], [1.8, 3.2, -3.2], [1.8, 3.2, -5], [1.8, 3.2, -5], u, 50); } },
  { set: 'class', lines: [23, 23], run(S, t, u, cam) { S.kids.forEach((k, i) => k.pose(i === 4 ? 'sleepdesk' : 'sitdesk', t)); S.narrator.setFace('asleep'); S.teacher.pose('idle', t); dolly(cam, [2.0, 4.4, 4.6], [1.6, 3.9, 3.8], [0, 1.4, 1.4], [0, 1.4, 1.4], u, 50); } },
  { set: 'class', lines: [24, 24], run(S, t, u, cam) { S.kids.forEach((k, i) => k.pose(i === 4 ? 'sleepdesk' : 'sitdesk', t)); S.teacher.pose('look', t); S.teacher.root.rotation.y = 0.9; dolly(cam, [-4, 4.5, 6], [-3.5, 4.2, 4.5], [0, 2.2, -3], [0, 2.2, -3], u, 55); } },
  { set: 'bedroom', lines: [25, 25], run(S, t, u, cam) { hideAll(S); narratorSitBed(S, t, 'angry'); orbit(cam, FACE(S.narrator), { d0: 1.4, d1: 1.1, yaw: 15, pitch: 3, fov: 45 }, u); } },
  { set: 'posters', lines: [26, 26], run(S, t, u, cam) { dolly(cam, [-3.6, 2.3, 3.2], [-3.6, 2.2, 1.6], [-3.6, 2.2, -0.7], [-3.6, 2.2, -0.7], u, 45); } },
  { set: 'posters', lines: [27, 27], run(S, t, u, cam) { dolly(cam, [-1.2, 2.2, 2.6], [0.6, 2.2, 2.6], [-0.9, 2.2, -0.7], [1.0, 2.2, -0.7], u, 50); } },
  { set: 'bedroom', lines: [28, 28], run(S, t, u, cam) { hideAll(S); momAtWindow(S, t); orbit(cam, FACE(S.mom), { d0: 1.0, d1: 0.85, yaw: 25, pitch: 0, fov: 45 }, u); } },
  { set: 'bedroom', lines: [29, 29], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, 'sleepy'); momOnBed(S, t * 0.5, 'sing', 'sad'); orbit(cam, FACE(S.mom), { d0: 2.4, d1: 2.0, yaw: -15, pitch: 10, fov: 45 }, u); } },
  { set: 'kitchen', lines: [30, 30], run(S, t, u, cam) { S.narrator.pose('idle', t); S.narrator.setFace('sad'); orbit(cam, FACE(S.narrator), { d0: 4.2, d1: 3.6, yaw: 35, pitch: 32, up: -0.3, fov: 50 }, u); } },
  { set: 'kitchen', lines: [31, 31], run(S, t, u, cam) { S.narrator.pose('hug', t); S.narrator.setFace('neutral'); const e = ease(u * 1.4); S.cafe.position.x = -0.6 + 1.2 * e; S.cam.position.x = 0.6 - 1.2 * e; dolly(cam, [1.6, 2.9, 1.4], [1.3, 2.8, 1.1], [0, 1.95, -0.3], [0, 1.95, -0.3], u, 50); } },
  { set: 'kitchen', lines: [32, 32], run(S, t, u, cam) { S.narrator.pose('idle', t); S.narrator.setFace('sleepy'); orbit(cam, FACE(S.narrator), { d0: 1.5, d1: 1.25, yaw: 40, pitch: 22, fov: 45 }, u); } },
  { set: 'bedroom', lines: [33, 33], run(S, t, u, cam) { hideAll(S); const m = S.mom; show(m); ensureMug(S).visible = true; m.root.rotation.set(0, 0.4, 0); m.root.position.set(1.6, 0, -2.4); m.pose('drink', t); m.setFace('tired'); orbit(cam, FACE(m), { d0: 2.0, d1: 1.6, yaw: 20, pitch: 5, fov: 45 }, u); } },
  { set: 'bedroom', lines: [34, 34], run(S, t, u, cam) { hideAll(S); if (S._mug) S._mug.visible = false; momAtWindow(S, t, 'sleepchair', 'sleepy'); dolly(cam, [3.6, 3.4, -0.6], [3.2, 3.2, -1.2], [1.9, 2.5, -3.6], [1.9, 2.5, -3.6], u, 50); } },
  { set: 'bedroom', lines: [35, 35], run(S, t, u, cam) { hideAll(S); momAtWindow(S, t, 'sleepchair', 'asleep'); orbit(cam, FACE(S.mom), { d0: 0.9, d1: 0.75, yaw: 40, pitch: 0, fov: 45 }, u); } },
  { set: 'bedroomDay', lines: [36, 36], run(S, t, u, cam) { hideAll(S); dolly(cam, [-1.0, 3.0, 2.0], [0.0, 2.8, 0.6], [1.9, 1.3, -3.3], [1.9, 1.3, -3.3], u, 50); } },
  { set: 'bedroomDay', lines: [37, 38], run(S, t, u, cam) { hideAll(S); ensureBrokenBroom(S).position.set(0.0, 0.02, -1.0); dolly(cam, [0.6, 3.6, 1.8], [0.6, 3.1, 1.2], [0.6, 0.1, -0.9], [0.6, 0.1, -0.9], u, 62); } },
  { set: 'bedroom', lines: [39, 39], run(S, t, u, cam) { hideAll(S); narratorSitBed(S, t, 'scared'); dolly(cam, [2.0, 2.8, 2.8], [1.4, 2.6, 2.0], [-1.3, 1.8, -0.6], [-1.3, 1.8, -0.6], u, 50); } },
  { set: 'streetN', lines: [40, 40], run(S, t, u, cam) { S.posts.forEach(p => p.userData.bell.rotation.z = Math.sin(t * 5) * 0.5); dolly(cam, [4.4, 4.6, -4.4], [4.4, 4.9, -4.8], [4.4, 6.1, -6.3], [4.4, 6.0, -6.3], u, 45); } },
  { set: 'bedroom', lines: [41, 41], run(S, t, u, cam) { hideAll(S); creatureAtWindow(S, t, 'knock'); dolly(cam, [0.0, 2.8, 1.2], [0.6, 3.0, 0.0], [1.8, 3.2, -5], [1.8, 3.2, -5], u, 50); } },
  { set: 'streetC', lines: [42, 42], run(S, t, u, cam) { const c = S.creature; c.root.position.set(0, 0.2, -7.4); c.root.rotation.y = 0; c.pose('idle', t); dolly(cam, [-2.5, 0.8, 6], [-1.5, 0.6, 4], [0, 6, -8], [0, 7.5, -8], u, 60); } },
  { set: 'streetC', lines: [43, 44], run(S, t, u, cam) { const c = S.creature; c.root.position.set(0, 0.2, -7.4); c.root.rotation.y = 0; c.pose('idle', t); orbit(cam, c.face, { d0: 3.0, d1: 2.3, yaw: 12, pitch: -8, fov: 45 }, u); } },
  { set: 'bedroom', lines: [45, 45], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, 'asleep'); momOnBed(S, t, 'sing', 'smile'); orbit(cam, FACE(S.mom), { d0: 2.6, d1: 2.1, yaw: 25, pitch: 12, fov: 50 }, u); } },
  { set: 'streetC', lines: [46, 46], run(S, t, u, cam) { const c = S.creature; c.root.position.set(-6 + 8 * u, 0.2, 1.5); c.root.rotation.y = Math.PI / 2; c.pose('walk', t); dolly(cam, [-5, 3, 8], [1, 3, 8], [-5, 5, 1.5], [1, 5, 1.5], u, 68); } },
  { set: 'bedroom', lines: [47, 47], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, 'scared'); momOnBed(S, t, 'shake', 'tired'); orbit(cam, FACE(S.mom), { d0: 3.0, d1: 2.6, yaw: 60, pitch: 18, up: -0.5, fov: 50 }, u); } },
  { set: 'bedroom', lines: [48, 48], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t); momOnBed(S, t, 'sit', 'tired'); orbit(cam, FACE(S.mom), { d0: 0.75, d1: 0.65, yaw: -5, pitch: 0, fov: 45 }, u); } },
  { set: 'bedroom', lines: [49, 49], run(S, t, u, cam) { hideAll(S); momAtWindow(S, t, 'sitbroom'); orbit(cam, FACE(S.mom), { d0: 2.6, d1: 2.2, yaw: 65, pitch: 0, up: -0.6, fov: 50 }, u); } },
  { set: 'bedroom', lines: [50, 50], run(S, t, u, cam) { hideAll(S); momAtWindow(S, t, 'broom'); S.mom.root.position.set(1.6, 0, -3.6); const b = S.broom; b.position.set(2.1, 0.9, -3.9); b.rotation.set(-0.3 + Math.sin(t * 3) * 0.3, 0, 0.3); creatureAtWindow(S, t, 'reach'); S.creature.root.position.z = -7.2; dolly(cam, [-1.0, 3.2, 2.2], [-0.4, 3.1, 1.2], [1.8, 3.0, -5], [1.8, 3.0, -5], u, 50); } },
  { set: 'bedroom', lines: [51, 52], run(S, t, u, cam) { hideAll(S); creatureAtWindow(S, t, 'knock'); dolly(cam, [2.2, 3.4, -2.2], [1.9, 3.2, -2.8], [1.8, 3.1, -5], [1.8, 3.1, -5], u, 50); } },
  { set: 'class', lines: [53, 54], run(S, t, u, cam) { S.kids.forEach((k, i) => k.pose(i === 4 ? 'sleepdesk' : 'sitdesk', t)); S.narrator.setFace('asleep'); S.teacher.pose('look', t); S.teacher.root.rotation.y = 0.9; dolly(cam, [-2.0, 4.6, 4.8], [-1.6, 4.0, 3.8], [0, 1.4, 1.2], [0, 1.4, 1.2], u, 52); } },
  { set: 'bedroom', lines: [55, 55], run(S, t, u, cam) { hideAll(S); creatureAtWindow(S, t, 'sing'); dolly(cam, [-0.5, 2.6, 2.5], [0.2, 2.8, 1.2], [1.8, 3.2, -5], [1.8, 3.2, -5], u, 50); } },
  { set: 'bedroom', lines: [56, 57], run(S, t, u, cam) { hideAll(S); creatureAtWindow(S, t, 'sing'); dolly(cam, [2.05, 3.25, -2.4], [2.05, 3.2, -3.0], [2.05, 3.05, -6.0], [2.05, 3.05, -6.0], u, 32); } },
  { set: 'bedroom', lines: [58, 58], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, 'sleepy'); creatureAtWindow(S, t, 'sing'); dolly(cam, [-1.8, 3.2, -1.6], [-1.8, 2.9, -1.9], [-1.8, 1.3, -2.3], [-1.8, 1.3, -2.3], u, 40); } },
  { set: 'bedroom', lines: [59, 59], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, 'sleepy'); creatureAtWindow(S, t, 'sing'); dolly(cam, [-3.8, 3.6, 3.2], [-3.2, 3.4, 2.0], [0.5, 2.2, -3.5], [0.8, 2.4, -4], u, 50); } },
  { set: 'bedroom', lines: [60, 60], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, 'asleep'); creatureAtWindow(S, t, 'sing'); dolly(cam, [-1.8, 3.0, -2.0], [-1.8, 2.7, -2.2], [-1.8, 1.3, -2.3], [-1.8, 1.3, -2.3], u, 40); } },
  { set: 'bedroom', lines: [61, 62], run(S, t, u, cam) { hideAll(S); narratorInBed(S, t, 'asleep'); creatureAtWindow(S, t, 'idle'); dolly(cam, [2.05, 3.0, -2.6], [2.05, 2.95, -3.4], [2.05, 2.8, -6.0], [2.05, 2.75, -6.0], u, 30); } },
];

export { dolly, orbit, ease, anchor, fwd, show, V };
