// "Nessa cidade" — O último pão (Homem de Farinha). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease, show } from './shots.js';

const F = (c) => c.facePlane;
const clamp = (x) => Math.max(0, Math.min(1, x));
function place(c, x, y, z, ry = 0, pose = 'idle', t = 0, face) { show(c); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.pose(pose, t); if (face) c.setFace(face); }
const hide = (...cs) => cs.forEach(c => c && show(c, false));

// padaria: fila, padeiro, pão no lugar
function shop(S, t, { look = 'register', face = 'neutral', baker = 'sadsmile', narr = false } = {}) {
  S.line.forEach((a, i) => {
    const x = -6.8 + i * 1.4, z = 1.0;
    let ry = Math.PI / 2;
    if (look === 'narr') ry = Math.atan2(0.5 - x, -0.45 - z);
    place(a, x, 0, z, ry, 'idle', t + i * 0.6, face);
    if (look === 'away') a.head.rotation.y = -0.9;
  });
  place(S.baker, 0.3, 0, -3.0, 0, 'idle', t, baker);
  if (!narr) hide(S.narr);
  S.bread.position.copy(S.BREAD0); S.bread.rotation.set(0, 0, 0);
}
function handPos(ch) { ch.root.updateMatrixWorld(true); return ch.armR.localToWorld(new THREE.Vector3(0, -1.05, 0.25)); }

// quarto: narrador sentado na cama
function bedKid(S, t, face = 'scared') { S.chair.visible = true; const n = S.narrator; place(n, -1.3, 1.05, -0.6, 0.5, 'sit', t, face); }
function flour(S, t, { x = 1.8, y = -2.85, z = -6.0, lean = 0.12, jaw = 0.05, knock = 0 } = {}) {
  const m = S.fm; m.root.visible = true; m.root.position.set(x, y, z); m.root.rotation.set(0, 0, 0); m.pose(t, { lean, jaw, knock });
}

export const SHOTS = [
  // 0 L0 "Nessa cidade, ninguém compra o" — gancho: o último pão sozinho na vitrine, câmera entrando
  { set: 'padaria', run(S, t, u, cam) { shop(S, t); dolly(cam, [1.6, 2.5, 1.2], [1.0, 2.15, 0.2], [0.3, 1.75, -1.6], [0.5, 1.74, -1.6], u, 45); } },
  // 1 L0 "último pão da padaria" — padaria inteira, fila e o pão iluminado
  { set: 'padaria', run(S, t, u, cam) { shop(S, t); dolly(cam, [4.8, 4.6, 6.6], [3.6, 4.0, 5.4], [-1.2, 1.6, -1.4], [-0.8, 1.7, -1.6], u, 52); } },
  // 2 L1 "Todo dia sobra um" — padeiro com sorriso estranho
  { set: 'padaria', run(S, t, u, cam) { shop(S, t); orbit(cam, F(S.baker), { d0: 2.9, d1: 2.3, yaw: 18, yaw1: 8, pitch: 8, fov: 45 }, u); } },
  // 3 L1 "pãozinho na vitrine..." — o pão de perto pela lateral, padeiro ao fundo
  { set: 'padaria', run(S, t, u, cam) { shop(S, t); dolly(cam, [1.9, 2.05, -0.9], [1.5, 1.95, -1.15], [0.5, 1.75, -1.6], [0.5, 1.75, -1.65], u, 45); } },
  // 4 L1 "e a fila inteira finge que não vê" — fila olhando pro outro lado
  { set: 'padaria', run(S, t, u, cam) { shop(S, t, { look: 'away' }); dolly(cam, [-6.6, 3.0, 8.0], [-3.4, 2.9, 7.6], [-5.0, 1.9, 0.6], [-2.4, 1.9, 0.0], u, 50); } },
  // 5 L2 "Ontem eu tava com fome, e peguei ele." — narrador pega o pão
  { set: 'padaria', run(S, t, u, cam) {
    shop(S, t, { narr: true });
    const reach = u > 0.45;
    place(S.narr, 0.5, 0, -0.45, Math.PI, reach ? 'reach' : 'idle', t, reach ? 'determined' : 'neutral');
    if (u > 0.6) { const h = new THREE.Vector3(0.45, 1.6, -0.8); S.bread.position.lerp(h, ease(clamp((u - 0.6) / 0.25))); }
    hide(S.baker); dolly(cam, [0.7, 2.05, -3.6], [0.55, 1.98, -3.0], [0.5, 1.85, -0.5], [0.5, 1.85, -0.5], u, 50);
  } },
  // 6 L3 "A padaria inteira ficou em silêncio." — todo mundo encarando
  { set: 'padaria', run(S, t, u, cam) {
    shop(S, t, { look: 'narr', face: 'angry', baker: 'scared', narr: true });
    place(S.narr, 0.5, 0, -0.45, 0, 'hug', t, 'scared');
    S.bread.position.set(0.5, 1.45, 0.05); S.bread.rotation.set(0, 0, 0);
    dolly(cam, [0.9, 2.7, 4.6], [0.8, 2.4, 3.4], [-0.6, 1.9, -0.8], [-0.2, 1.8, -0.6], u, 52);
  } },
  // 7 L4 "De noite, alguém bateu na minha janela." — mão de farinha batendo na janela
  { set: 'quartoF', run(S, t, u, cam) {
    bedKid(S, t, 'scared');
    flour(S, t, { x: 0.5, y: -0.3, z: -9.5, lean: 0, knock: 1 });
    dolly(cam, [-2.4, 2.9, 2.4], [-1.8, 2.9, 1.4], [1.6, 2.8, -5], [1.6, 2.8, -5], u, 50);
  } },
  // 8 L5 "Ninguém deixava aquele pão por educação." — rosto do narrador, olhos na janela atrás
  { set: 'quartoF', run(S, t, u, cam) {
    bedKid(S, t, 'cry');
    flour(S, t, { y: -3.3, z: -7.5, lean: 0 });
    orbit(cam, F(S.narrator), { d0: 1.6, d1: 1.2, yaw: -40, yaw1: -35, pitch: 2, fov: 45 }, u);
  } },
  // 9 L6 "Era o jantar dele... e eu comi." — REVELAÇÃO: o Homem de Farinha na janela, perto
  { set: 'quartoF', run(S, t, u, cam) {
    bedKid(S, t, 'scared');
    flour(S, t, { z: -6.3, jaw: 0.05 + 0.25 * ease(clamp((u - 0.5) / 0.4)) });
    dolly(cam, [1.8, 3.2, 1.5], [1.8, 3.2, -0.6], [1.8, 3.3, -6.0], [1.8, 3.35, -6.0], u, 50);
  } },
  // 10 L7 "E é por isso que..." — cabeça entra pela janela e a boca abre na câmera (volta pro começo)
  { set: 'quartoF', run(S, t, u, cam) {
    bedKid(S, t, 'scared');
    const e = ease(u);
    flour(S, t, { z: -6.3 + 0.9 * e, lean: 0.12 + 0.1 * e, jaw: 0.1 + 0.75 * e });
    dolly(cam, [1.8, 3.2, -0.6], [1.8, 3.15, -1.3], [1.8, 3.2, -6.0], [1.8, 3.0, -6.0], u, 52);
  } },
  // 11 (só capa) — narrador apavorado na frente, Homem de Farinha na janela atrás
  { set: 'quartoF', run(S, t, u, cam) {
    S.chair.visible = false; place(S.narrator, 0.95, 0, -1.1, 0.15, 'idle', t, 'scared');
    flour(S, t, { z: -6.0, jaw: 0.45 });
    dolly(cam, [1.2, 2.3, 1.3], [1.2, 2.3, 1.3], [1.6, 3.0, -4.0], [1.6, 3.0, -4.0], u, 50);
  } },
];
