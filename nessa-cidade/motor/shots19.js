// "Nessa cidade" — chaminé tampada (o Fuligem). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, ease, show } from './shots.js';

const clamp = (x) => Math.max(0, Math.min(1, x));
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const wp = (o) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new THREE.Vector3()); };
const ry = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const DZ = 1.6;

function base(S, t, { dark = 0, bricks = 20, gap = false } = {}) {
  S.hidePeople(); S.dark(dark); S.bricksLeft(bricks); S.soot(false, t);
  S.pile.visible = bricks < 20; S.peek.visible = false; S.peek.scale.setScalar(1);
  S.fireL.intensity = 0; S.leaf.rotation.y = 0;
  S.embers.forEach((e, i) => e.material.emissiveIntensity = 0.5 + 0.3 * Math.sin(t * 3 + i));
  const f = S.ful; f.root.rotation.set(0, 0, 0); f.root.scale.setScalar(1); f.head.rotation.set(0, 0, 0); f.gorro.rotation.set(0, 0, 0); f.gorro.scale.setScalar(1); f.flip(false); f.glow.intensity = 3;
  if (!S._gap) { S._gap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.02), new THREE.MeshBasicMaterial({ color: 0x000000 })); S._gap.position.set(-0.15, 0.92, S.FZ - 0.06); S.scene.add(S._gap); }
  S._gap.visible = gap;
  if (gap) S.bricks.forEach((b) => { if (Math.abs(b.position.y - 0.92) < 0.02 && Math.abs(b.position.x + 0.15) < 0.02) b.visible = false; });
}
function baseT(S, t) { S.hidePeople(); S.wet.scale.y = 0.01; S.wet.visible = false; }
// Fuligem de cabeça pra baixo saindo da boca da lareira; topY = altura do topo da cabeça
function deCabeca(S, t, topY, x = 0) {
  const f = S.ful; show(f); f.pose('idle', t); f.arms(0, t);
  f.root.rotation.set(0, 0, Math.PI); f.root.position.set(x, topY + 3.0, -4.68);
  f.gorro.scale.setScalar(0.75); f.gorro.rotation.set(0, 0, 1.0 + Math.sin(t * 2) * 0.1); f.flip(true);
  f.head.rotation.z = Math.sin(t * 1.3) * 0.08;
  return f;
}

export const SHOTS = [
  // 0 L0 "Nessa cidade, toda chaminé é" — GANCHO: close na boca da lareira tampada; numa fresta, dois olhos em brasa piscam
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 0.85, gap: true });
    S.peek.visible = true; S.peek.position.set(-0.15, 0.92, S.FZ - 0.04);
    const bl = (u > 0.55 && u < 0.65) ? 0.1 : 1; S.peek.scale.set(1, bl, 1);
    S.fireL.position.set(-0.15, 0.95, S.FZ + 0.4); S.fireL.intensity = 1.6;
    dolly(cam, [0.35, 1.05, -2.3], [0.05, 0.95, -3.2], [-0.1, 0.85, S.FZ], [-0.15, 0.92, S.FZ], u, 44);
    shake(cam, t, 0.004);
  } },
  // 1 L0 "tampada com tijolo." — telhados à noite: todas as chaminés tampadas com cimento
  { set: 'telhado', run(S, t, u, cam) {
    baseT(S, t);
    dolly(cam, [-9, 17, 19], [-4, 16.5, 18], [-2, 6, -5], [3, 6, -5], u, 50);
  } },
  // 2 L1 "Todo dezembro, meu pai sobe no telhado" — o pai no telhado com a colher de pedreiro, do lado da chaminé
  { set: 'telhado', run(S, t, u, cam) {
    baseT(S, t);
    const p = S.pai; show(p); p.pose('idle', t); p.root.position.set(0.7, 6.55, -0.35); p.root.rotation.set(0, Math.PI / 2, 0);
    p.armR.rotation.set(-1.9 + Math.sin(t * 6) * 0.2, 0, 0); p.setFace('determined');
    dolly(cam, [-5.0, 8.8, 8.0], [-4.2, 8.6, 7.0], [1.0, 7.5, -0.6], [1.1, 7.6, -0.7], u, 46);
  } },
  // 3 L1 "e passa mais cimento." — close: a colher bate o cimento em cima da tampa
  { set: 'telhado', run(S, t, u, cam) {
    baseT(S, t);
    const p = S.pai; show(p); p.pose('idle', t); p.root.position.set(0.7, 6.55, -0.35); p.root.rotation.set(0, Math.PI / 2, 0);
    p.armR.rotation.set(-1.9 + Math.sin(t * 9) * 0.25, 0, -0.15); p.setFace('determined');
    S.wet.visible = true; S.wet.scale.y = 0.2 + 2.2 * ease(u);
    dolly(cam, [4.4, 9.0, 2.0], [4.0, 8.8, 1.4], [1.6, 7.9, -0.9], [1.6, 7.9, -0.9], u, 46);
  } },
  // 4 L2 "O Papai Noel entra pela porta," — a porta abre e o Papai Noel entra com o presente (meia na maçaneta)
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t);
    S.leaf.rotation.y = 1.3 * ease(clamp(u * 2));
    const n = S.noel; show(n); n.pose('walk', t); n.armR.rotation.x = -0.9; n.root.position.set(-6.1 + 1.0 * ease(u), 0, DZ + 0.15); n.root.rotation.set(0, Math.PI / 2, 0); n.setFace('smile');
    dolly(cam, [-0.9, 2.4, 5.2], [-1.4, 2.3, 4.6], [-5.8, 1.5, 1.5], [-5.4, 1.6, 1.6], u, 48);
  } },
  // 5 L2 "e a minha mãe faz ele" — a mãe brava apontando pro tapete
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t); S.leaf.rotation.y = 1.3;
    const n = S.noel; show(n); n.pose('idle', t); n.armR.rotation.x = -0.9; n.root.position.set(-5.2, 0, DZ + 0.15); n.root.rotation.set(0, ry(-5.2, DZ, -3.6, 0.2), 0); n.setFace('sadsmile');
    const m = S.mom; show(m); m.pose('idle', t); m.root.position.set(-3.6, 0, 0.2); m.root.rotation.set(0, ry(-3.6, 0.2, -5.2, DZ), 0); m.setFace('angry');
    m.armR.rotation.set(-1.0 + Math.sin(t * 8) * 0.08, 0, 0);
    const f = wp(m.facePlane);
    dolly(cam, [-6.0, 2.6, -0.3], [-5.7, 2.5, -0.1], [-3.8, 1.9, 0.4], [-3.8, 2.0, 0.4], u, 46);
  } },
  // 6 L2 "limpar o pé no tapete." — o Papai Noel esfregando a bota no tapete "LIMPE OS PÉS"
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t); S.leaf.rotation.y = 1.3;
    const n = S.noel; show(n); n.pose('idle', t); n.armR.rotation.x = -0.9; n.root.position.set(-5.5, 0, DZ); n.root.rotation.set(0, Math.PI / 2, 0); n.setFace('sadsmile');
    const s = Math.sin(t * 14); n.legL.rotation.x = s * 0.35; n.legR.rotation.x = -s * 0.35;
    dolly(cam, [-2.5, 1.3, 4.8], [-2.7, 1.5, 4.4], [-5.5, 0.3, DZ], [-5.5, 0.9, DZ], u, 50);
  } },
  // 7 L3 "Esse ano eu quis ver ele" — eu na frente da lareira, sorriso esperto
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 0.3 });
    const n = S.narrator; show(n); n.pose('idle', t); n.root.position.set(0.3, 0, -2.4); n.root.rotation.set(0, Math.PI + 0.3, 0); n.setFace('smile');
    n.head.rotation.y = 0.5;
    const f = wp(n.facePlane);
    dolly(cam, [f.x - 1.4, f.y + 0.1, f.z - 1.3], [f.x - 1.1, f.y, f.z - 1.0], [f.x, f.y - 0.1, f.z], [f.x, f.y, f.z], u, 44);
  } },
  // 8 L3 "descer pela chaminé..." — a câmera sobe pela lareira de tijolo até o teto
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 0.3 });
    const n = S.narrator; show(n); n.pose('idle', t); n.root.position.set(0.6, 0, -2.0); n.root.rotation.set(0, Math.PI, 0); n.head.rotation.x = -0.4;
    dolly(cam, [1.4, 1.0, 0.2], [1.2, 1.4, -0.4], [0, 1.2, -4.2], [0, 5.2, -4.4], u, 52);
  } },
  // 9 L3 "e tirei os tijolos." — eu ajoelhado arrancando os tijolos, a pilha crescendo
  { set: 'salaLareira', run(S, t, u, cam) {
    const k = ease(u); base(S, t, { dark: 0.3, bricks: Math.round(20 - 18 * k) });
    const n = S.narrator; show(n); n.pose('kneel', t); n.root.position.set(0.1, 0, -3.25); n.root.rotation.set(0, Math.PI, 0); n.setFace('determined');
    n.armL.rotation.x = -1.6 + Math.sin(t * 10) * 0.3; n.armR.rotation.x = -1.6 - Math.sin(t * 10) * 0.3;
    dolly(cam, [3.4, 2.0, -1.0], [3.0, 1.8, -1.5], [0, 0.6, -4.0], [0, 0.6, -4.0], u, 50);
  } },
  // 10 L4 "De madrugada, caiu" — eu espiando por cima do sofá, com medo
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 1, bricks: 0 });
    const n = S.narrator; show(n); n.pose('idle', t); n.root.position.set(1.0, -0.1 + 0.1 * ease(u), 1.6); n.root.rotation.set(0, Math.PI, 0); n.setFace('scared');
    n.armL.rotation.x = -2.0; n.armR.rotation.x = -2.0;
    S.fireL.position.set(0.5, 1.4, -0.5); S.fireL.intensity = 1.5;
    const f = wp(n.facePlane);
    dolly(cam, [f.x + 0.3, f.y + 0.05, f.z - 1.6], [f.x + 0.2, f.y, f.z - 1.25], [f.x, f.y - 0.15, f.z], [f.x, f.y - 0.1, f.z], u, 48);
  } },
  // 11 L4 "fuligem na lareira... e depois," — escuro: fuligem caindo na boca aberta, brasas
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 1, bricks: 0 }); S.soot(true, t);
    S.fireL.position.set(0, 0.5, -3.7); S.fireL.intensity = 1.2;
    dolly(cam, [0.6, 0.8, -2.2], [0.3, 0.75, -2.8], [0, 0.6, -4.6], [0, 0.7, -4.6], u, 46);
  } },
  // 12 L4 "uma mão preta de carvão." — a mão comprida desce pela boca da lareira, garras em brasa
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 1, bricks: 0 }); S.soot(true, t);
    const m = S.mao; m.visible = true; m.position.set(0.15, 2.6 - 1.15 * ease(u), -4.45); m.rotation.set(0, 0, 0.05);
    m.fingers.forEach((f, i) => f.rotation.x = -0.25 + Math.sin(t * 6 + i) * 0.25);
    S.fireL.position.set(0.1, 0.9, -3.6); S.fireL.intensity = 1.8;
    dolly(cam, [0.9, 0.7, -2.6], [0.6, 0.75, -3.1], [0.1, 0.8, -4.4], [0.1, 0.7, -4.4], u, 48);
    shake(cam, t, 0.004);
  } },
  // 13 L5 "Desceu de cabeça pra baixo, de gorro," — a cabeça de cabeça pra baixo descendo na boca da lareira
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 1, bricks: 0 });
    deCabeca(S, t, 0.8 - 0.4 * ease(u));
    S.fireL.position.set(0, 0.6, -3.4); S.fireL.intensity = 1.2;
    dolly(cam, [1.6, 1.1, -1.5], [1.2, 1.0, -2.0], [0, 0.85, -4.3], [0, 0.75, -4.3], u, 48);
  } },
  // 14 L5 "sorrindo com dente em brasa." — REVELAÇÃO: o rosto de cabeça pra baixo, sorriso em brasa, grande na câmera
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 1, bricks: 0 });
    const f = deCabeca(S, t, 0.4); f.glow.intensity = 4 + 3 * u;
    const h = wp(f.facePlane);
    dolly(cam, [h.x + 0.25, h.y - 0.05, h.z + 2.0], [h.x + 0.05, h.y, h.z + 1.05], [h.x, h.y, h.z], [h.x, h.y, h.z], u, 50);
    shake(cam, t, 0.004 + 0.01 * u);
  } },
  // 15 L6 "O tijolo nunca foi" — eu apavorado, rosto iluminado de laranja
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 1, bricks: 0 });
    const n = S.narrator; show(n); n.pose('scared', t); n.root.position.set(1.0, 0.25, 1.6); n.root.rotation.set(0, Math.PI, 0); n.setFace('scared');
    S.fireL.position.set(1.0, 1.9, 0.4); S.fireL.intensity = 3;
    const f = wp(n.facePlane);
    dolly(cam, [f.x - 0.15, f.y + 0.05, f.z - 1.0], [f.x - 0.1, f.y, f.z - 0.8], [f.x, f.y, f.z], [f.x, f.y, f.z], u, 48);
  } },
  // 16 L6 "pro Papai Noel." — o Fuligem já de pé na sala, altíssimo, garras abertas, do meu ponto de vista
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 1, bricks: 0 });
    const f = S.ful; show(f); f.pose('idle', t); f.arms(0.4 + 0.6 * ease(u), t); f.root.scale.setScalar(1.15);
    f.root.position.set(0.2, 0.5 * 1.15, -2.6 + 0.6 * ease(u)); f.root.rotation.set(0.1, 0, 0); f.glow.intensity = 5; f.gorro.rotation.z = 0.2; S.fireL.position.set(1.6, 2.6, -0.6); S.fireL.intensity = 3;
    const h = wp(f.head);
    dolly(cam, [3.0, 1.0, 0.4], [2.8, 1.0, 0.1], [h.x, h.y - 0.9, h.z], [h.x, h.y - 0.5, h.z], u, 58);
    shake(cam, t, 0.006);
  } },
  // 17 L7 "E é por isso que..." — a boca da lareira aberta no escuro, a pilha de tijolos; dois olhos em brasa lá dentro (emenda no gancho)
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 1, bricks: 0 });
    S.peek.visible = true; S.peek.position.set(0, 0.8, -4.7); S.peek.scale.setScalar(1.6);
    S.fireL.position.set(0.6, 0.6, -3.4); S.fireL.intensity = 1.0;
    dolly(cam, [1.8, 1.2, -1.4], [0.5, 0.95, -2.6], [0.4, 0.6, -4.2], [0, 0.8, -4.5], u, 46);
  } },
  // 18 (só capa) — o Fuligem de cabeça pra baixo na lareira, grande, e eu apavorado na frente
  { set: 'salaLareira', run(S, t, u, cam) {
    base(S, t, { dark: 1, bricks: 0 });
    const f = deCabeca(S, t, 0.35); f.glow.intensity = 6; f.arms(0, t);
    const n = S.narrator; show(n); n.pose('scared', t); n.root.position.set(1.25, 0, -3.1); n.root.rotation.set(0, -0.35, 0); n.setFace('scared');
    S.fireL.position.set(0.2, 1.8, -0.6); S.fireL.intensity = 3;
    dolly(cam, [0.5, 1.5, 0.9], [0.5, 1.5, 0.9], [-0.15, 1.0, -4.2], [-0.15, 1.0, -4.2], u, 46);
  } },
];
