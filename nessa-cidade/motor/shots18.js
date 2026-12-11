// "Nessa cidade" — esconde-esconde (o Procurador). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, ease, show } from './shots.js';

const clamp = (x) => Math.max(0, Math.min(1, x));
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const wp = (o) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new THREE.Vector3()); };
const ry = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// geometria fixa
const BAR = [3.2, 3.0]; const D = [-0.73, -0.68]; // direção tambor -> poste
const HOLE = [BAR[0] + D[0] * 0.55, 0.88, BAR[1] + D[1] * 0.55];
const POV = [BAR[0] + D[0] * 0.3, 0.9, BAR[1] + D[1] * 0.3];
const MC = [0.55, 0.51]; // onde o Procurador conta (encostado no poste)

function base(S, t, { dark = 0, lid = 0 } = {}) {
  S.hidePeople(); S.dark(dark);
  S.lamp.intensity = dark > 0.3 ? 22 : 4; S.bulbM.emissiveIntensity = dark > 0.3 ? 2.2 : 0.4;
  S.tambor.userData.lid.position.set(0, 1.3, 0); S.tambor.userData.lid.rotation.set(0, 0, 0);
  const p = S.proc; p.glow.intensity = 0; p.open(1); p.arms(1, t); p.head.rotation.set(0, 0, 0); p.body.rotation.set(0, 0, 0);
  S.cida.apito.visible = true;
  if (S._hl) S._hl.intensity = 0;
  if (S._mh) S._mh.visible = false;
}
function holeLight(S, k) { if (!S._hl) { S._hl = new THREE.PointLight(0xffd070, 0, 2.5, 1.5); S.scene.add(S._hl); } S._hl.position.set(HOLE[0] - D[0] * 0.15, HOLE[1], HOLE[2] - D[1] * 0.15); S._hl.intensity = k; }
// narrador dentro do tambor (ajoelhado, olho na altura do buraco)
function noTambor(S, t, face = 'neutral', y = -0.3) {
  const n = S.narrator; show(n); n.pose('kneel', t); n.head.rotation.x = 0; n.root.position.set(BAR[0], y, BAR[1]); n.root.rotation.set(0, Math.atan2(D[0], D[1]), 0); n.setFace(face);
  return n;
}
// Procurador contando: de costas pra câmera, testa no poste, mãos na cara
function contando(S, t) {
  const p = S.proc; show(p); p.pose('idle', t); p.place(MC[0], MC[1], ry(MC[0], MC[1], 0, 0)); p.arms(0, t); p.open(0.05); p.body.rotation.x = 0.12; p.head.rotation.x = 0.15;
  return p;
}
function deFrente(S, t, x, z, k = 1) {
  const p = S.proc; show(p); p.pose('idle', t); p.place(x, z, ry(x, z, BAR[0], BAR[1])); p.arms(k, t); p.body.rotation.x = 0.06;
  return p;
}
function correndo(c, t, x, z, tx, tz, face) { show(c); c.pose('run', t); c.root.position.set(x, 0, z); c.root.rotation.set(0, ry(x, z, tx, tz), 0); if (face) c.setFace(face); }

export const SHOTS = [
  // 0 L0 "Nessa cidade, é proibido" — GANCHO: close na mão comprida; o olho da palma abre e mexe
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t, { dark: 1 }); const p = deFrente(S, t, 1.2, 1.1, 1); p.open(0.05 + 0.95 * ease(clamp(u * 2.2)));
    p.glow.intensity = 2;
    const h = wp(p.armL.userData.hand.children[0]);
    const f = new THREE.Vector3(Math.sin(p.root.rotation.y), 0, Math.cos(p.root.rotation.y));
    dolly(cam, [h.x + f.x * 2.6 - 0.5, h.y + 0.2, h.z + f.z * 2.6], [h.x + f.x * 1.6 - 0.3, h.y + 0.05, h.z + f.z * 1.6], [h.x, h.y, h.z], [h.x, h.y, h.z], u, 46);
    shake(cam, t, 0.008);
  } },
  // 1 L0 "ganhar no esconde-esconde." — fim de tarde: a Lia conta na árvore e a criançada corre pra se esconder
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t);
    const l = S.lia; show(l); l.pose('idle', t); l.root.position.set(-4.2, 0, -1.1); l.root.rotation.set(0, Math.PI, 0); l.armL.rotation.x = -2.6; l.armR.rotation.x = -2.6;
    correndo(S.narrator, t, 1.2 + 1.6 * u, 3.6 - 0.2 * u, 3.2, 3.0, 'smile');
    correndo(S.kidA, t, -0.6 - 1.0 * u, 3.0 - 0.6 * u, -1.8, 2.2, 'laugh');
    correndo(S.caio, t, 0.9 - 0.7 * u, 1.6 - 1.0 * u, 0, -0.5, 'smile');
    dolly(cam, [-1.0, 3.4, 9.5], [-0.2, 3.0, 8.6], [0.0, 1.2, 0.5], [0.6, 1.1, 1.0], u, 52);
  } },
  // 2 L1 "Todo mundo se esconde mal:" — atrás de um arbusto minúsculo, aparecendo inteiro
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t);
    const k = S.kidA; show(k); k.pose('kneel', t); k.root.position.set(-1.8, 0.2, 1.75); k.root.rotation.set(0, 0.2, 0); k.setFace('smile'); k.armL.rotation.x = -0.4; k.armR.rotation.x = -0.4;
    dolly(cam, [-1.0, 1.5, 6.4], [-1.4, 1.3, 5.6], [-1.8, 0.9, 1.9], [-1.8, 0.9, 1.9], u, 48);
  } },
  // 3 L1 "o Caio fica atrás do poste" — o Caio atrás do poste fininho, a barriga sobrando dos dois lados
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t);
    const c = S.caio; show(c); c.pose('idle', t); c.root.position.set(0, 0, -0.45); c.root.rotation.set(0, 0, 0); c.setFace('smile'); c.armL.rotation.z = 0.3; c.armR.rotation.z = -0.3;
    dolly(cam, [0.5, 2.0, 6.0], [0.2, 1.8, 4.9], [0, 1.45, 0], [0, 1.4, 0], u, 48);
  } },
  // 4 L1 "com a barriga de fora." — close de lado: a barriga balançando pra fora do poste
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t);
    const c = S.caio; show(c); c.pose('idle', t); c.root.position.set(0, 0, -0.45); c.root.rotation.set(0, 0, 0); c.setFace(u < 0.5 ? 'smile' : 'laugh');
    c.belly.scale.set(1.35 + Math.sin(t * 9) * 0.06, 0.75, 1.0);
    dolly(cam, [1.9, 1.3, 1.6], [1.5, 1.25, 1.3], [0.2, 1.0, -0.3], [0.1, 1.05, -0.3], u, 46);
  } },
  // 5 L2 "Às seis, a dona Cida apita da janela" — a dona Cida na janela, bochecha cheia, apito
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t, { dark: 0.3 });
    const c = S.cida; show(c); c.pose('idle', t); c.setFace('grandma'); c.armR.rotation.x = -2.0; c.armR.rotation.z = 0.4;
    c.apito.rotation.z = Math.sin(t * 20) * 0.08;
    dolly(cam, [-1.6, 2.6, -3.0], [-1.85, 2.75, -4.4], [-2, 2.8, -7.4], [-2, 2.85, -7.4], u, 44);
  } },
  // 6 L2 "e todo mundo corre pra casa." — a criançada correndo pra fora do terreno
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t, { dark: 0.3 });
    correndo(S.caio, t, 0.5 - 2.5 * u, 2.0 + 1.0 * u, -6, 7, 'scared');
    correndo(S.kidA, t, -0.8 - 2.5 * u, 3.0 + 0.8 * u, -6, 7, 'smile');
    correndo(S.lia, t, -2.6 - 2.3 * u, 1.6 + 1.4 * u, -6, 7, 'neutral');
    dolly(cam, [-5.5, 2.0, 8.6], [-6.0, 2.2, 8.9], [-1.0, 1.0, 2.5], [-3.5, 1.0, 3.5], u, 50);
  } },
  // 7 L3 "Ontem eu me escondi" — eu entrando no tambor azul, tampa na cabeça, sorriso esperto
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t);
    const k = ease(u); const n = noTambor(S, t, 'smile', 0.45 - 0.4 * k); n.armR.rotation.set(-3.0, 0, -0.3);
    const lid = S.tambor.userData.lid; lid.position.set(0.35, 2.25 - 0.85 * k, 0.1); lid.rotation.z = 0.3 * (1 - k);
    dolly(cam, [BAR[0] + D[0] * 3.3 + 0.7, 1.8, BAR[1] + D[1] * 3.3 - 0.4], [BAR[0] + D[0] * 2.8 + 0.6, 1.65, BAR[1] + D[1] * 2.8 - 0.3], [BAR[0], 1.35, BAR[1]], [BAR[0], 1.2, BAR[1]], u, 50);
  } },
  // 8 L3 "no tambor azul do terreno baldio." — plano aberto alto: o tambor fechado sozinho no terreno
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t);
    dolly(cam, [7.5, 6.0, 9.0], [6.6, 5.0, 8.0], [2.4, 0.6, 2.0], [2.6, 0.6, 2.4], u, 46);
  } },
  // 9 L4 "Ninguém me achou." — pelo buraquinho: o Caio passa procurando e não vê
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t);
    const c = S.caio; show(c); c.pose('walk', t); c.root.position.set(-1.3 + 2.4 * u, 0, 1.2 - 0.6 * u); c.root.rotation.set(0, Math.PI / 2, 0); c.setFace('neutral'); c.head.rotation.y = -0.6;
    cam.position.set(...POV); cam.lookAt(0, 1.4, 0); cam.fov = 52; cam.updateProjectionMatrix();
  } },
  // 10 L4 "O apito tocou... e eu fiquei." — o meu olho no buraquinho; o céu escurece, o poste acende
  { set: 'terreno', run(S, t, u, cam) {
    const k = ease(clamp((u - 0.2) / 0.6)); base(S, t, { dark: k > 0.5 ? 1 : 0.3 });
    noTambor(S, t, u < 0.45 ? 'smile' : 'sad');
    holeLight(S, 0.6);
    dolly(cam, [HOLE[0] + D[0] * 1.4, 1.0, HOLE[2] + D[1] * 1.4], [HOLE[0] + D[0] * 0.7, 0.92, HOLE[2] + D[1] * 0.7], HOLE, HOLE, u, 40);
  } },
  // 11 L5 "Aí, lá no poste, alguém começou a contar:" — pelo buraquinho, no escuro: uma coisa comprida contando no poste
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t, { dark: 1 }); contando(S, t);
    const tg = lerp3([0.3, 1.5, 0.3], [0.4, 2.4, 0.35], ease(u));
    cam.position.set(...POV); cam.lookAt(...tg); cam.fov = 52 - 8 * u; cam.updateProjectionMatrix();
  } },
  // 12 L5 "noventa e nove... cem." — de baixo, atrás dele: altíssimo, testa no poste, a lâmpada piscando
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t, { dark: 1 }); const p = contando(S, t); p.head.rotation.y = u > 0.75 ? 0.35 * ease((u - 0.75) / 0.25) : 0;
    const fl = (Math.sin(t * 37) > 0.6 && u > 0.4) ? 4 : 22; S.lamp.intensity = fl;
    dolly(cam, [2.6, 0.5, 2.9], [2.1, 0.6, 2.4], [0.4, 3.0, 0.3], [0.4, 3.6, 0.3], u, 52);
  } },
  // 13 L6 "Ele tirou as mãos da cara..." — virado pra mim, as mãos descolando da cara lisa
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t, { dark: 1 }); const p = deFrente(S, t, MC[0], MC[1], 0.45 * ease(u)); p.open(0.05);
    p.glow.intensity = 1.5;
    const h = wp(p.head);
    dolly(cam, [HOLE[0] + D[0] * 0.2 + 0.5, 1.2, HOLE[2] + D[1] * 0.2 - 0.2], [HOLE[0] + D[0] * 0.8 + 0.4, 1.4, HOLE[2] + D[1] * 0.8 - 0.2], [h.x, h.y - 0.6, h.z], [h.x, h.y, h.z], u, 48);
  } },
  // 14 L6 "e os olhos estavam nas mãos." — REVELAÇÃO: as mãos abrem, os olhos das palmas abrem, grande na câmera
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t, { dark: 1 }); const k = ease(clamp(u * 1.8));
    const z = lerp3([MC[0], 0, MC[1]], [MC[0] - D[0] * 1.0, 0, MC[1] - D[1] * 1.0], ease(u));
    const p = deFrente(S, t, z[0], z[2], 0.45 + 0.55 * k); p.open(0.05 + 0.95 * ease(clamp((u - 0.25) / 0.3)));
    p.glow.intensity = 3 + 2 * u;
    const h = wp(p.head);
    dolly(cam, [HOLE[0] - D[0] * 0.3, 1.3, HOLE[2] - D[1] * 0.3], [HOLE[0] - D[0] * 0.3, 1.5, HOLE[2] - D[1] * 0.3], [h.x, h.y - 0.3, h.z], [h.x, h.y + 0.1, h.z], u, 60);
    shake(cam, t, 0.006 + 0.014 * u);
  } },
  // 15 L7 "Depois das seis," — pelo buraquinho: uma mão com olho chega até o buraco e o olho enche a tela
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t, { dark: 1 }); const k = ease(u);
    const pos = [BAR[0] + D[0] * 3.2, 0, BAR[1] + D[1] * 3.2];
    const p = deFrente(S, t, pos[0], pos[2], 1); p.glow.intensity = 3; p.body.rotation.x = 0.3;
    if (!S._mh) { S._mh = S.proc.armR.userData.hand.clone(); S.scene.add(S._mh); }
    const mh = S._mh; mh.visible = true;
    const dd = 2.2 - 1.85 * k; mh.position.set(HOLE[0] + D[0] * dd, HOLE[1] + 0.3 + 0.3 * (1 - k), HOLE[2] + D[1] * dd);
    mh.rotation.set(0, Math.atan2(D[0], D[1]), 0); mh.scale.setScalar(1);
    mh.children.filter((c) => c.geometry && c.geometry.type === 'PlaneGeometry').forEach((e) => e.scale.y = 0.15 + 0.85 * ease(clamp((u - 0.2) / 0.4)));
    holeLight(S, 0); cam.position.set(...POV); cam.lookAt(HOLE[0] + D[0] * 2, 1.05, HOLE[2] + D[1] * 2); cam.fov = 52; cam.updateProjectionMatrix();
    shake(cam, t, 0.004);
  } },
  // 16 L7 "quem procura é ele." — dentro do tambor: eu apavorado, a luz amarela do olho entrando pelo buraco
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t, { dark: 1 }); const n = noTambor(S, t, 'scared'); n.armL.rotation.x = -2.2; n.armR.rotation.x = -2.2; n.armL.rotation.z = -0.4; n.armR.rotation.z = 0.4;
    n.root.rotation.z = Math.sin(t * 40) * 0.01;
    holeLight(S, 2.5);
    const f = wp(n.facePlane);
    dolly(cam, [f.x + D[0] * 0.33, f.y + 0.2, f.z + D[1] * 0.33], [f.x + D[0] * 0.3, f.y + 0.12, f.z + D[1] * 0.3], [f.x, f.y, f.z], [f.x, f.y, f.z], u, 75);
  } },
  // 17 L8 "E é por isso que..." — o tambor sozinho no escuro; a coisa comprida curvada em cima dele, mão na tampa (emenda no gancho)
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t, { dark: 1 });
    const px = BAR[0] + D[0] * 1.6, pz = BAR[1] + D[1] * 1.6;
    const p = deFrente(S, t, px, pz, 1); p.body.rotation.x = 0.35; p.glow.intensity = 2.5;
    p.armL.rotation.set(-1.2, 0, 0.2); p.armL.userData.fore.rotation.set(0.2, 0, 0);
    const lid = S.tambor.userData.lid; lid.position.y = 1.3 + 0.15 * ease(u); lid.rotation.z = 0.25 * ease(u);
    dolly(cam, [BAR[0] + 3.4, 1.4, BAR[1] + 3.2], [BAR[0] + 2.6, 1.6, BAR[1] + 2.4], [BAR[0] - 0.4, 2.0, BAR[1] - 0.4], [BAR[0] - 0.5, 2.4, BAR[1] - 0.5], u, 50);
  } },
  // 18 (só capa) — o Procurador de frente, mãos abertas com os olhos, e eu saindo do tambor apavorado
  { set: 'terreno', run(S, t, u, cam) {
    base(S, t, { dark: 1 });
    const P = [D[1], -D[0]]; // perpendicular
    const C = [BAR[0] - D[0] * 2.6 - P[0] * 1.3, 1.25, BAR[1] - D[1] * 2.6 - P[1] * 1.3];
    const px = BAR[0] + D[0] * 2.2 + P[0] * 1.0, pz = BAR[1] + D[1] * 2.2 + P[1] * 1.0;
    const p = S.proc; show(p); p.pose('idle', t); p.place(px, pz, ry(px, pz, C[0], C[2])); p.arms(1, t); p.body.rotation.x = 0.1; p.glow.intensity = 5; p.open(1);
    const n = noTambor(S, t, 'scared', 0.3); n.root.rotation.y = ry(BAR[0], BAR[1], C[0], C[2]) + 0.35; n.armL.rotation.set(-2.6, 0, -0.3); n.armR.rotation.set(-2.6, 0, 0.3);
    S.tambor.userData.lid.position.set(0.7, 0.05, 0.3); S.tambor.userData.lid.rotation.set(0, 0, 1.4);
    holeLight(S, 0);
    const h = wp(p.head);
    cam.position.set(...C); cam.lookAt(h.x + P[0] * 0.5, h.y - 0.15, h.z + P[1] * 0.5); cam.fov = 60; cam.updateProjectionMatrix();
  } },
];
