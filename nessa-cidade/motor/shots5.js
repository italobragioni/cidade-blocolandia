// "Nessa cidade" — curta de 25s: os cachorros e o bueiro
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
const MH = [-2, -1.5];          // bueiro
const HOME = [0.0, -8.4];       // narrador no quintal
function place(c, x, y, z, ry = 0, pose = 'idle', t = 0, face) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }
const hide = (...cs) => cs.forEach(c => c && show(c, false));

// cachorros em roda no meio da rua, olhando para um alvo
const RING = [[-6.2, -4.6], [2.4, -4.4], [-6.0, 2.2], [1.8, 2.4], [-2.0, 3.6], [-4.6, -2.8]];
const GATE = [[-3.4, -5.0], [3.4, -4.8], [-1.8, -3.8], [2.0, -3.6], [0.2, -2.6], [-4.8, -3.2]];
function dogs(S, t, { pose = 'bark', look = MH, gate = true } = {}) {
  S.gate.visible = gate;
  hide(S.narr, S.juca, S.cida, ...S.neighbors); S.steam.visible = false; S.eel.root.visible = false;
  const all = [S.jucaDog, S.poodle, ...S.extra, S.trovao];
  S.trovao.root.userData.blood.forEach(b => b.visible = false);
  const R = look === MH ? RING : GATE;
  all.forEach((d, i) => {
    const [x, z] = R[i]; d.root.visible = true; d.root.position.set(x, 0.2, z);
    d.root.rotation.set(0, Math.atan2(look[0] - x, look[1] - z), 0);
    d.pose(pose === 'bark' && d === S.poodle ? 'barkFwd' : pose, t + i * 0.7);
  });
}

export const SHOTS = [
  // 0 Nessa cidade, nenhum cachorro dorme à noite.
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t); dolly(cam, [4, 20, 14], [1, 8, 8], [-2, 0, -1.5], [-2, 0.5, -1.5], u, 50); } },
  // 1 Todos ficam virados pro mesmo bueiro... latindo.
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t); dolly(cam, [-1.6, 4.2, 4.6], [-1.8, 3.2, 3.0], [-2, 0, -1.5], [-2, 0.4, -2.6], u, 62); } },
  // 2 Uma noite, os latidos pararam de uma vez.
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t, { pose: u < 0.25 ? 'bark' : 'stand' }); orbit(cam, S.jucaDog.head, { d0: 2.4, d1: 1.7, yaw: 25, pitch: 5, fov: 45 }, u); } },
  // 3 Eu olhei pela janela...
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t, { pose: 'stand' }); place(S.narr, HOME[0], 0, HOME[1], 0, 'idle', t, 'neutral'); orbit(cam, F(S.narr), { d0: 2.2, d1: 1.7, yaw: 0, pitch: 3, fov: 45 }, u); } },
  // 4 ...e todos estavam me encarando.
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t, { pose: 'stand', look: HOME }); dolly(cam, [0.0, 2.7, -8.0], [0.0, 2.6, -7.8], [0, 0.4, -3.6], [0, 0.5, -3.8], u, 72); } },
  // 5 Foi aí que eu entendi.
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t, { pose: 'stand', look: HOME, gate: false }); place(S.narr, HOME[0], 0, HOME[1], 0, 'scared', t, 'scared'); orbit(cam, F(S.narr), { d0: 1.5, d1: 1.0, yaw: -10, pitch: 0, fov: 45 }, u); } },
  // 6 Eles nunca latiram pro bueiro.
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t, { pose: 'stand', look: HOME }); dolly(cam, [-3.8, 1.8, 1.4], [-3.0, 1.2, 0.4], [-2, 0, -1.5], [-2, 0.1, -1.6], u, 45); } },
  // 7 Latiam pra coisa que mora debaixo da minha casa.
  { set: 'dogN', run(S, t, u, cam) {
    dogs(S, t, { pose: u > 0.3 ? 'bark' : 'stand', look: HOME });
    place(S.narr, HOME[0], 0, HOME[1] + 0.4, 0, u > 0.3 ? 'scared' : 'idle', t, u > 0.3 ? 'scared' : 'neutral');
    const e = S.eel; e.root.visible = true; e.root.position.set(1.3, 1.0, -9.2); e.root.rotation.set(0, 0, 0);
    e.pose(t, 0.05 + 0.7 * ease(clamp((u - 0.12) / 0.33)), 0.2 + 0.7 * clamp((u - 0.35) / 0.15), 0.4);
    dolly(cam, [2.6, 3.4, -1.2], [2.0, 3.3, -2.6], [0.4, 1.7, -8.6], [0.8, 2.2, -8.2], u, 50);
    return clamp((u - 0.92) / 0.08);
  } },
];
