// "Nessa cidade" — é proibido tirar foto com flash (os Altos só aparecem no flash). Cortes a cada ~1,5–2,5s, final em loop.
import * as THREE from 'three';
import { dolly, orbit, ease } from './shots.js';
import { shhhTex, photoSmileTex } from './sets20.js';

const clamp = (x) => Math.max(0, Math.min(1, x));
const wp = (o) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new THREE.Vector3()); };
const V = (a) => new THREE.Vector3(...a);
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
function setTex(ch, tex) { const m = ch.facePlane.material; m.map = tex; m.needsUpdate = true; }

// narrador em pé de costas pra câmera (de frente pro sofá), celular nas mãos
function narrWithPhone(S, t, x = 0.6, z = 1.9, face = 'neutral') {
  const n = S.narrator; n.root.visible = true; n.root.position.set(x, 0, z); n.root.rotation.set(0, Math.PI, 0); n.pose('reach', t); n.setFace(face);
  const p = S.phone; p.g.visible = true; p.g.position.set(x - 0.05, 1.42, z - 0.85); p.g.rotation.set(0.12, 0, 0);
  return p;
}
// família vendo TV no escuro
function tvFamily(S, t) { S.family.forEach((c, i) => c.setFace(['neutral', 'sleepy', 'neutral'][i])); }
// Altos visíveis com a mão no ombro
function altosOn(S, look = 0) { S.showAltos(true); S.altos.forEach((a, i) => { S.handOnShoulder(i, 1); a.head.rotation.x = 0.25 + 0.1 * look; }); }

export const SHOTS = [
  // 0 L0 "Nessa cidade," — GANCHO: close nas costas do celular com o flash tapado de esparadrapo em X, o narrador atrás
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t); const p = narrWithPhone(S, t, 0.5, 1.2, 'neutral');
    p.g.rotation.set(0.1, Math.sin(t * 2) * 0.15, Math.sin(t * 1.5) * 0.06);
    const f = wp(p.flash);
    dolly(cam, [f.x + 0.4, f.y + 0.05, f.z - 1.7], [f.x + 0.2, f.y + 0.02, f.z - 1.15], [f.x, f.y + 0.05, f.z], [f.x - 0.02, f.y + 0.08, f.z], u, 45);
  } },
  // 1 L0 "é proibido tirar foto com flash." — a placa na parede da sala
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t);
    dolly(cam, [2.6, 3.0, -1.2], [3.3, 3.25, -2.4], [3.7, 3.35, -4.5], [3.7, 3.4, -4.5], u, 45);
  } },
  // 2 L1 "A minha mãe tapa o flash do celular com esparadrapo," — a mãe passando o esparadrapo
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t);
    const m = S.mom; m.root.position.set(-1.0, 0, 0.9); m.root.rotation.set(0, 0, 0); m.pose('reach', t); m.armL.rotation.x = -1.2; m.armR.rotation.x = -1.35; m.head.rotation.x = 0.45; m.setFace('determined');
    const p = S.phone; p.g.visible = true; p.g.position.set(-1.0, 1.45, 1.95); p.g.rotation.set(Math.PI / 2, 0, 0.3);
    p.tape.scale.set(0.15 + 0.85 * ease(clamp(u * 1.3)), 1, 1);
    const f = wp(p.flash);
    dolly(cam, [f.x + 1.0, f.y + 1.3, f.z + 1.4], [f.x + 0.7, f.y + 1.0, f.z + 1.0], [f.x - 0.1, f.y + 0.25, f.z - 0.35], [f.x - 0.1, f.y + 0.2, f.z - 0.3], u, 48);
  } },
  // 2b L1 "com esparadrapo," — close: o dedo da mãe apertando o esparadrapo no flash
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t);
    const m = S.mom; m.root.position.set(-1.0, 0, 0.9); m.root.rotation.set(0, 0, 0); m.pose('reach', t); m.armL.rotation.x = -1.2; m.armR.rotation.x = -1.35 + 0.08 * Math.sin(t * 12); m.head.rotation.x = 0.45; m.setFace('determined');
    const p = S.phone; p.g.visible = true; p.g.position.set(-1.0, 1.45, 1.95); p.g.rotation.set(Math.PI / 2, 0, 0.3);
    const f = wp(p.flash);
    dolly(cam, [f.x + 0.3, f.y + 0.95, f.z + 0.45], [f.x + 0.15, f.y + 0.6, f.z + 0.25], [f.x, f.y, f.z], [f.x, f.y, f.z], u, 45);
  } },
  // 3 L1 "até no aniversário." — o bolo, as velas, e a mãe tirando foto com o flash tapado
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t); S.cake.visible = true; S.cakeLight.intensity = 6;
    const n = S.narrator; n.root.visible = true; n.root.position.set(-0.2, 0, -1.3); n.root.rotation.set(0, 0, 0); n.pose('idle', t); n.setFace('laugh'); S.hat.visible = true;
    S.dad.setFace('laugh'); S.vo.setFace('smile');
    const m = S.mom; m.root.position.set(0.9, 0, 1.0); m.root.rotation.set(0, Math.PI, 0); m.pose('reach', t); m.armL.rotation.x = -1.7; m.armR.rotation.x = -1.7; m.setFace('smile');
    const p = S.phone; p.g.visible = true; p.g.position.set(0.9, 2.05, 0.05); p.g.rotation.set(-0.05, 0, 0);
    dolly(cam, [-2.6, 2.3, 1.2], [-2.0, 2.1, 0.7], [0.2, 1.6, -0.7], [0.2, 1.7, -0.6], u, 46);
  } },
  // 4 L2 "A vó diz que é" — a vó fazendo "shhh"
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t);
    const v = S.vo; setTex(v, shhhTex); v.armR.rotation.set(-2.55, 0, 0.55); v.head.rotation.y = 0;
    orbit(cam, v.facePlane, { d0: 2.0, d1: 1.45, yaw: -14, yaw1: -6, pitch: 2, up: -0.1, fov: 45 }, u);
  } },
  // 5 L2 "pra não acordar ninguém." — o vão escuro atrás do sofá (vazio)
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t); S.hemi.intensity = 0.9; S.lamp.intensity = 7;
    dolly(cam, [3.6, 2.8, -2.6], [2.6, 2.6, -3.5], [-3, 2.3, -3.9], [-3, 2.4, -3.9], u, 48);
  } },
  // 6 L3 "Ontem, no escuro da sala," — no escuro, só a luz da TV; eu atrás, com o celular
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t); S.dark(t); tvFamily(S, t); narrWithPhone(S, t, 0.6, 1.9);
    dolly(cam, [1.7, 2.3, 4.0], [1.4, 2.1, 3.4], [0.1, 1.8, -2.2], [0.2, 1.9, -2.2], u, 50);
  } },
  // 7 L3 "eu arranquei o esparadrapo" — close: o esparadrapo saindo do flash
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t); S.dark(t); tvFamily(S, t); const p = narrWithPhone(S, t, 0.6, 1.9, 'determined');
    const k = ease(clamp((u - 0.15) / 0.6));
    p.tape.rotation.set(-1.4 * k, 0.6 * k, 0); p.tape.position.set(-0.04 - 0.25 * k, 0.24 + 0.2 * k, -0.045 - 0.25 * k);
    if (u > 0.85) p.tape.visible = false;
    S.tv.intensity += 4;
    const f = wp(p.flash);
    dolly(cam, [f.x + 0.45, f.y + 0.1, f.z - 0.95], [f.x + 0.3, f.y + 0.05, f.z - 0.7], [f.x, f.y - 0.1, f.z], [f.x, f.y - 0.05, f.z], u, 45);
  } },
  // 8 L3 "e tirei uma foto." — por cima do meu ombro: FLASH (e por um instante dá pra ver eles)
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t); S.dark(t); tvFamily(S, t); const p = narrWithPhone(S, t, 0.6, 1.9); p.tape.visible = false;
    p.g.position.y = 1.55; p.g.rotation.x = 0;
    dolly(cam, [1.5, 2.9, 3.7], [1.35, 2.8, 3.3], [0.2, 2.4, -2.6], [0.2, 2.5, -2.6], u, 52);
    const fk = u < 0.5 ? 0 : Math.max(0, 1 - (u - 0.5) / 0.35);
    if (fk > 0) { S.flash(fk, wp(p.flash)); if (fk > 0.35) altosOn(S); }
  } },
  // 9 L4 "Na foto, a minha família tá sorrindo no sofá..." — A FOTO: todo mundo sorrindo, e umas mãos cinzas nos ombros
  { set: 'salaFlash', run(S, t, u, cam) {
    const T = 3.0; S.reset(T); S.dark(T);
    S.family.forEach((c) => setTex(c, photoSmileTex)); altosOn(S);
    dolly(cam, [-0.5, 2.3, 1.5], [-0.4, 2.3, 1.0], [-0.5, 2.2, -2.3], [-0.45, 2.25, -2.3], u, 44);
    S.flash(0.55, cam.position.clone().add(V([0, 0.2, 0])));
  } },
  // 9b L4 "sorrindo no sofá..." — A FOTO: o pai sorrindo, e uma mão cinza no ombro dele
  { set: 'salaFlash', run(S, t, u, cam) {
    const T = 3.0; S.reset(T); S.dark(T);
    S.family.forEach((c) => setTex(c, photoSmileTex)); altosOn(S);
    dolly(cam, [2.0, 2.5, 0.2], [1.75, 2.45, -0.4], [1.3, 2.25, -2.0], [1.3, 2.3, -2.0], u, 46);
    S.flash(0.55, cam.position.clone().add(V([0, 0.2, 0])));
  } },
  // 10 L5 "e atrás de cada um," — a câmera sobe: atrás de cada um, uma coisa em pé
  { set: 'salaFlash', run(S, t, u, cam) {
    const T = 3.0; S.reset(T); S.dark(T);
    S.family.forEach((c) => setTex(c, photoSmileTex)); altosOn(S);
    dolly(cam, [0, 2.3, 2.6], [0, 2.7, 3.4], [0, 2.3, -2.4], [0, 4.0, -3.4], u, 56);
    S.flash(0.6, cam.position.clone().add(V([0, 0.2, 0])));
  } },
  // 11 L5 "uma coisa alta e cinza, de olhos brancos." — REVELAÇÃO: o rosto do Alto de perto
  { set: 'salaFlash', run(S, t, u, cam) {
    const T = 3.0; S.reset(T); S.dark(T); altosOn(S);
    const a = S.altos[1]; a.body.rotation.x = 0.12 + 0.12 * ease(u); a.head.rotation.set(0.15, 0, Math.sin(t * 2) * 0.05 + 0.12 * ease(u));
    const f = wp(a.face);
    dolly(cam, [f.x + 0.35, f.y - 0.35, f.z + 3.2], [f.x + 0.08, f.y - 0.12, f.z + 1.45], [f.x, f.y - 0.1, f.z], [f.x, f.y - 0.05, f.z], u, 50);
    S.flash(0.5, cam.position.clone().add(V([0, 0.3, 0.2])));
    shake(cam, t, 0.004 + 0.01 * u);
  } },
  // 11b L5 "de olhos brancos." — close extremo dos olhos brancos
  { set: 'salaFlash', run(S, t, u, cam) {
    const T = 3.0; S.reset(T); S.dark(T); altosOn(S);
    const a = S.altos[1]; a.body.rotation.x = 0.24; a.head.rotation.set(0.15, 0, 0.12);
    const f = wp(a.face); f.y += 0.08;
    dolly(cam, [f.x + 0.05, f.y, f.z + 1.0], [f.x, f.y, f.z + 0.72], [f.x, f.y, f.z], [f.x, f.y, f.z], u, 50);
    S.flash(0.5, cam.position.clone().add(V([0, 0.3, 0.2])));
    shake(cam, t, 0.006);
  } },
  // 12 L6 "Eles sempre estiveram aqui..." — de volta ao escuro: atrás do sofá, nada... aparentemente
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t); S.dark(t); tvFamily(S, t);
    dolly(cam, [-2.4, 3.2, 1.6], [-1.8, 3.4, 0.8], [0.3, 3.2, -4.0], [0.4, 3.4, -4.0], u, 52);
  } },
  // 13 L6 "o flash só deixa a gente ver." — o flash pisca: eles estão ali, virando a cabeça pra mim
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t); S.dark(t); tvFamily(S, t);
    dolly(cam, [-1.8, 3.4, 0.8], [-1.5, 3.5, 0.4], [0.4, 3.5, -4.0], [0.4, 3.7, -4.0], u, 52);
    const on = (u > 0.12 && u < 0.24) || (u > 0.38 && u < 0.5) || u > 0.62;
    if (on) {
      altosOn(S); S.flash(0.7, cam.position.clone().add(V([0.4, -1.0, 1.5])));
      const k = ease(clamp((u - 0.4) / 0.5));
      S.altos.forEach((a, i) => { a.head.rotation.y = (-0.5 + i * 0.25) * k; a.head.rotation.x = 0.35; });
    }
  } },
  // 14 L7 "E agora eles sabem que eu vi." — eu apavorado... e um deles se abaixando atrás de mim
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t); S.dark(t);
    const n = S.narrator; n.root.visible = true; n.root.position.set(0.6, 0, 1.0); n.root.rotation.set(0, 0, 0); n.pose('scared', t); n.setFace('scared');
    const a = S.altos[2]; a.root.visible = true; a.root.position.set(0.8, 0, -0.9); a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(0.8);
    a.body.rotation.x = 0.4 + 0.15 * ease(u); a.head.rotation.set(0.55, 0, 0.25); a.arms[0].rotation.set(-0.9, 0, -0.2); a.arms[1].rotation.set(-0.9, 0, 0.2);
    const nf = wp(n.facePlane);
    dolly(cam, [nf.x - 0.4, nf.y + 0.3, nf.z + 3.4], [nf.x - 0.25, nf.y + 0.4, nf.z + 2.7], [nf.x, nf.y + 0.75, nf.z], [nf.x, nf.y + 0.85, nf.z], u, 55);
    const fl = 0.5 + 0.25 * Math.sin(t * 31) * Math.sin(t * 7);
    S.flash(fl, cam.position.clone().add(V([0.5, 0.3, 0])));
    shake(cam, t, 0.004);
  } },
  // 15 L8 "E é por isso que..." — o esparadrapo voltando pro flash (emenda no começo)
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t); const p = narrWithPhone(S, t, 0.5, 1.2, 'scared');
    p.g.rotation.set(0.1, Math.sin(t * 9) * 0.06, 0);
    const k = ease(clamp(u / 0.7)); p.tape.position.set(-0.04 + 0.3 * (1 - k), 0.24 + 0.25 * (1 - k), -0.045 - 0.3 * (1 - k)); p.tape.rotation.set(-1.2 * (1 - k), 0, 0);
    const f = wp(p.flash);
    dolly(cam, [f.x + 0.5, f.y + 0.1, f.z - 1.4], [f.x + 0.35, f.y + 0.05, f.z - 1.05], [f.x, f.y - 0.15, f.z], [f.x, f.y - 0.12, f.z], u, 45);
  } },
  // 16 (só capa) — o Alto gigante de frente, se abaixando sobre mim, eu apavorado
  { set: 'salaFlash', run(S, t, u, cam) {
    S.reset(t); S.dark(t);
    const n = S.narrator; n.root.visible = true; n.root.position.set(0.6, 0, 1.0); n.root.rotation.set(0, 0, 0); n.pose('scared', t); n.setFace('scared');
    const a = S.altos[2]; a.root.visible = true; a.root.position.set(0.8, 0, -0.9); a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(0.8);
    a.body.rotation.x = 0.55; a.head.rotation.set(0.55, 0, 0.2); a.arms[0].rotation.set(-1.0, 0, -0.25); a.arms[1].rotation.set(-1.0, 0, 0.25);
    const nf = wp(n.facePlane);
    dolly(cam, [nf.x - 0.3, nf.y + 0.35, nf.z + 2.9], [nf.x - 0.3, nf.y + 0.35, nf.z + 2.9], [nf.x, nf.y + 0.8, nf.z], [nf.x, nf.y + 0.81, nf.z], u, 55);
    S.flash(0.75, cam.position.clone().add(V([0.5, 0.3, 0])));
  } },
];
