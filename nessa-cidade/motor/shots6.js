// "Nessa cidade" — Os cachorros e o bueiro (v2: cortes a cada ~1,8s, final em loop)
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
  // L0 "Nessa cidade, nenhum cachorro" — gancho: cachorro latindo na cara da câmera
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t); orbit(cam, S.jucaDog.head, { d0: 2.8, d1: 2.2, yaw: 30, pitch: 6, fov: 50 }, u); } },
  // L0 "dorme à noite" — rua inteira, todos latindo
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t); dolly(cam, [4, 16, 12], [2, 10, 9], [-2, 0, -1.5], [-2, 0.5, -1.5], u, 50); } },
  // L1 "Todos ficam virados pro mesmo bueiro"
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t); dolly(cam, [-1.6, 4.2, 4.6], [-1.8, 3.2, 3.0], [-2, 0, -1.5], [-2, 0.4, -2.6], u, 62); } },
  // L1 "latindo" — poodle latindo de perto
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t); orbit(cam, S.poodle.head, { d0: 2.2, d1: 1.8, yaw: -30, pitch: 6, fov: 48 }, u); } },
  // L2 "Uma noite, os latidos pararam"
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t, { pose: u < 0.35 ? 'bark' : 'stand' }); orbit(cam, S.jucaDog.head, { d0: 2.4, d1: 1.7, yaw: 25, pitch: 5, fov: 45 }, u); } },
  // L3 "Eu olhei pela janela"
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t, { pose: 'stand' }); place(S.narr, HOME[0], 0, HOME[1], 0, 'idle', t, 'neutral'); orbit(cam, F(S.narr), { d0: 2.2, d1: 1.7, yaw: 0, pitch: 3, fov: 45 }, u); } },
  // L3 "e todos estavam me encarando" — POV
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t, { pose: 'stand', look: HOME }); dolly(cam, [0.0, 2.7, -8.0], [0.0, 2.6, -7.8], [0, 0.4, -3.6], [0, 0.5, -3.8], u, 72); } },
  // L4 "Foi aí que eu entendi"
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t, { pose: 'stand', look: HOME, gate: false }); place(S.narr, HOME[0], 0, HOME[1], 0, 'scared', t, 'scared'); orbit(cam, F(S.narr), { d0: 1.5, d1: 1.0, yaw: -10, pitch: 0, fov: 45 }, u); } },
  // L5 "Eles nunca latiram pro bueiro"
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t, { pose: 'stand', look: HOME }); dolly(cam, [-3.8, 1.8, 1.4], [-3.0, 1.2, 0.4], [-2, 0, -1.5], [-2, 0.1, -1.6], u, 45); } },
  // L6 "Latiam pra coisa" — cachorros latindo pra casa, narrador no portão
  { set: 'dogN', run(S, t, u, cam) { dogs(S, t, { look: HOME }); place(S.narr, HOME[0], 0, HOME[1] + 0.4, 0, 'scared', t, 'scared'); dolly(cam, [0.8, 3.0, 0.4], [0.5, 2.8, -0.8], [0, 1.2, -8.4], [0, 1.5, -8.4], u, 45); } },
  // L6 "que mora debaixo da minha casa" — monstro sobe atrás do narrador
  { set: 'dogN', run(S, t, u, cam) {
    dogs(S, t, { look: HOME });
    place(S.narr, HOME[0], 0, HOME[1] + 0.4, 0, 'scared', t, 'scared');
    const e = S.eel; e.root.visible = true; e.root.position.set(1.3, 1.0, -9.2); e.root.rotation.set(0, 0, 0);
    e.pose(t, 0.1 + 0.6 * ease(clamp(u / 0.6)), 0.2 + 0.7 * clamp((u - 0.5) / 0.3), 0.4);
    dolly(cam, [2.6, 3.4, -1.2], [2.0, 3.3, -2.6], [0.4, 1.7, -8.6], [0.8, 2.2, -8.2], u, 50);
  } },
  // L7 "E é por isso que..." — boca do monstro na câmera (volta pro começo em loop)
  { set: 'dogN', run(S, t, u, cam) {
    dogs(S, t, { look: HOME });
    place(S.narr, HOME[0], 0, HOME[1] + 0.4, 0, 'scared', t, 'scared');
    const e = S.eel; e.root.visible = true; e.root.position.set(1.3, 1.0, -9.2); e.root.rotation.set(0, 0, 0);
    e.pose(t, 0.7, 0.9, 0.4);
    orbit(cam, e.head, { d0: 4.8, d1: 3.8, yaw: -15, pitch: 12, fov: 50 }, u);
  } },
];
