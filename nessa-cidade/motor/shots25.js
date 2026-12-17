// "Nessa cidade" — ninguém pega pipa caída. Cortes a cada ~1–2,4s, final em loop.
import * as THREE from 'three';
import { dolly, ease } from './shots.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x) => Math.max(0, Math.min(1, x));
function shake(cam, t, a) { cam.position.x += Math.sin(t * 53) * a; cam.position.y += Math.sin(t * 61 + 1) * a; }
const E = (run) => ({ set: 'ruaPipa', run });
const tug = (t) => Math.pow(Math.max(0, Math.sin(t * 7)), 3); // puxõezinhos
const hook = (S, t, u, cam, shoe) => {
  S.reset(t); const k = tug(t); S.lay(S.pA, 0, 1.0, t, k, 0.35); if (shoe) S.string(V(0, 0.14 + 0.45 * k, 0.87), V(0.5, 14, -3), 0.012); // a linha só aparece no final
  if (shoe) { S.tenis.visible = true; S.tenis.position.set(-0.22, 0.02, 1.85); S.tenis.rotation.set(0, 0.6, 0); S.tenis.scale.setScalar(0.8); }
  dolly(cam, [0.9, 1.5, 4.7], [0.45, 1.25, 3.7], [0.05, 0.3, 1.2], [0.05, 0.25, 1.1], u, 52);
};

export const SHOTS = [
  // 0 "Nessa cidade," — GANCHO: a pipa caída no asfalto se mexendo sozinha
  E((S, t, u, cam) => hook(S, t, u, cam, false)),
  // 1 "ninguém pega pipa caída." — a criançada em volta, todo mundo de mão pra trás dando um passo pra trás
  E((S, t, u, cam) => {
    S.reset(t); S.lay(S.pA, 0, 1.3, t, tug(t) * 0.6);
    const P = [[-1.2, 0.1], [-0.5, -1.1], [0.5, -1.1], [1.2, 0.1]]; const b = ease(cl(u / 0.8)) * 0.5;
    P.forEach(([x, z], i) => { const c = S.put(S.kids[i], x * (1 + b * 0.35), z - b, -x * 0.35, 'scared', ['walk', t]); c.armL.rotation.set(-0.5, 0, 0.5); c.armR.rotation.set(-0.5, 0, -0.5); c.head.rotation.x = 0.3; });
    dolly(cam, [0, 2.6, 7.9], [0, 2.3, 7.0], [0, 1.15, 0], [0, 1.15, 0], u, 50);
  }),
  // 2 "Ela fica lá no meio da rua," — do alto: a pipa no meio do asfalto e o povo passando longe pela calçada
  E((S, t, u, cam) => {
    S.reset(t); S.lay(S.pA, 0, 1.0, t, tug(t) * 0.4); S.pA.root.scale.setScalar(1.25);
    S.put(S.kids[0], -2.6 + 1.6 * u, -3.2, Math.PI / 2, 'neutral', ['walk', t]); S.put(S.kids[1], 2.4 - 1.6 * u, -3.0, -Math.PI / 2, 'neutral', ['walk', t + 0.3]); for (const k of [0, 1]) S.kids[k].head.rotation.y = k ? -0.7 : 0.7;
    dolly(cam, [1.4, 6.8, 6.6], [0.6, 5.6, 5.8], [0, 0.2, 0.2], [0, 0.2, 0.2], u, 50);
  }),
  // 3 "novinha, com rabiola e tudo." — close correndo pela rabiola até a pipa
  E((S, t, u, cam) => {
    S.reset(t); S.lay(S.pA, 0, 0.6, t, tug(t) * 0.3, 0);
    dolly(cam, [0.7, 0.85, 4.6], [0.5, 1.15, 2.7], [0, 0.05, 2.9], [0, 0.1, 0.8], u, 50);
  }),
  // 4 "O carteiro desvia," — o carteiro de bicicleta desviando em cima da hora
  E((S, t, u, cam) => {
    S.reset(t); S.lay(S.pA, 0.3, 2.2, t, tug(t) * 0.4); const z = -1.2 + 6.4 * u * 0.75, x = 0.3 - 1.35 * Math.sin(cl(u * 1.15) * Math.PI); S.bike.visible = true; S.post.root.visible = true; S.post.setFace('scared');
    S.bike.position.set(x, 0, z); S.bike.rotation.set(0, -0.75 * Math.cos(cl(u * 1.15) * Math.PI), 0); S.bike.rotation.z = 0.28 * Math.sin(cl(u * 1.15) * Math.PI);
    S.wheels.forEach((w) => { w.rotation.x = t * 10; }); S.post.pose('idle', t); S.post.armL.rotation.x = S.post.armR.rotation.x = -1.15; S.post.legL.rotation.x = -0.95 + Math.sin(t * 9) * 0.4; S.post.legR.rotation.x = -0.95 - Math.sin(t * 9) * 0.4;
    dolly(cam, [0.5, 1.9, 8.2], [0.2, 1.9, 8.4], [-0.25, 1.3, 1.5], [-0.35, 1.45, 2.0], u, 52);
  }),
  // 5 "e a minha vó" — a vó puxando o cachorro, que quer ir na pipa
  E((S, t, u, cam) => {
    S.reset(t); S.lay(S.pA, -0.3, 3.0, t, 0.2); S.put(S.vovo, 0.65, 0.2, -0.15, 'grandma', ['idle', t]); S.vovo.armL.rotation.x = -0.9; S.vovo.armL.rotation.z = -0.3; S.vovo.body.rotation.x = -0.06;
    S.dog.root.visible = true; S.dog.root.position.set(-0.55, Math.abs(Math.sin(t * 10)) * 0.1, 0.3); S.dog.root.rotation.y = 0.05;
    dolly(cam, [0.3, 2.0, 5.9], [0.15, 1.9, 5.2], [0, 1.25, 0.4], [0, 1.25, 0.4], u, 48);
  }),
  // 6 "tapa até o olho do cachorro." — close: a mão da vó no olho do cachorro
  E((S, t, u, cam) => {
    S.reset(t); S.put(S.vovo, 0.72, 0.1, -0.3, 'grandma', ['idle', t]); S.vovo.head.rotation.y = -0.25; S.vovo.head.rotation.x = 0.1; S.vovo.armL.visible = false;
    S.dog.root.visible = true; S.dog.root.position.set(-0.35, 0, 0.3); S.dog.root.rotation.y = 0.05; const w = Math.sin(t * 9) * 0.05; S.dog.root.rotation.z = w * 0.6;
    S.hand.visible = S.sleeve.visible = true; const k = ease(cl(u / 0.22)); const h = V(-0.33 + w * 0.6, 1.5 - (1 - k) * 0.1 - 0.28 + 0.02, 1.3 + (1 - k) * 0.25); S.hand.position.copy(h); S.hand.rotation.set(0, 0, 0.12);
    S.sleeve.userData.to(V(0.12, 1.72, 0.2), h.clone().add(V(0.12, 0.05, -0.02)));
    dolly(cam, [0.2, 1.8, 5.2], [0.15, 1.75, 4.6], [0.2, 1.55, 0.6], [0.2, 1.55, 0.6], u, 48);
  }),
  // 7 "Ontem caiu uma vermelha," — a pipa vermelha caindo do céu, balançando
  E((S, t, u, cam) => {
    S.reset(t); const p = S.pB; p.root.visible = true; const y = 8.2 - 3.4 * u, x = Math.sin(t * 3.2) * 0.5; p.root.position.set(x, y, -1.5); p.root.rotation.set(0.15, Math.sin(t * 2) * 0.3, Math.cos(t * 3.2) * 0.35); p.wag(t, 0.2, 0.25, 6); S.string(V(x, y + 0.1, -1.4), V(0.6, 40, -16), 0.016);
    dolly(cam, [0.4, 1.6, 4.0], [0.3, 1.7, 3.8], [0, 7.2, -1.5], [0, 4.7, -1.5], u, 54);
  }),
  // 8 "linda, bem no meu portão." — ela pousa no portão; eu chego de boca aberta
  E((S, t, u, cam) => {
    S.reset(t); const k = ease(cl(u / 0.35)); S.gate.rotation.y = 0.0; const p = S.pB; p.root.visible = true; p.root.position.set(-0.1, 2.9 - 1.75 * k, -3.95); p.root.rotation.set(-0.12, 0, 0.18 + Math.sin(t * 4) * 0.05 * (1 - k)); p.wag(t, 0.12, 0.05, 3); p.root.scale.setScalar(0.85); S.string(V(-0.1, 3.0 - 1.75 * k, -3.9), V(0.6, 30, -8), 0.014);
    const n = S.put(S.narrator, 0.35, -5.25 + 0.15 * k, -0.05, 'laugh', ['idle', t]); n.root.position.y = 0.5 + 0.12 * Math.abs(Math.sin(t * 8)); n.armL.rotation.x = n.armR.rotation.x = -2.6;
    dolly(cam, [0.7, 1.8, 1.0], [0.35, 1.75, -0.1], [0.05, 1.5, -4.3], [0.05, 1.5, -4.3], u, 50);
  }),
  // 9 "Eu peguei..." — eu com a pipa na mão, feliz da vida
  E((S, t, u, cam) => {
    S.reset(t); const n = S.put(S.narrator, 0, -2.0, 0, 'smile', ['idle', t]); n.armL.rotation.set(-1.5, 0, -0.1); n.armR.rotation.set(-1.5, 0, 0.1); n.head.rotation.x = 0.1; const p = S.pB; p.root.visible = true; const y = 1.0 + 0.08 * Math.sin(t * 6); p.root.position.set(0, y, -1.05); p.root.rotation.set(-0.3, 0, 0.1 * Math.sin(t * 5)); p.root.scale.setScalar(0.8); p.wag(t, 0.15, 0.1, 5); S.string(V(0, y + 0.15, -1.0), V(0.9, 22, -8), 0.012);
    dolly(cam, [0.5, 2.1, 2.5], [0.3, 2.0, 1.8], [0, 1.35, -1.8], [0, 1.4, -1.8], u, 50);
  }),
  // 10 "e a linha ainda tava esticada," — close: a linha subindo na frente da minha cara, meu sorriso some
  E((S, t, u, cam) => {
    S.reset(t); const n = S.put(S.narrator, -0.3, -2.0, 0.15, u < 0.4 ? 'smile' : 'scared', ['idle', t]); n.armL.rotation.set(-1.5, 0, -0.1); n.armR.rotation.set(-1.5, 0, 0.1); n.head.rotation.x = 0.25 - 0.75 * ease(cl((u - 0.3) / 0.6)); n.head.rotation.y = 0.25; const p = S.pB; p.root.visible = true; p.root.position.set(0.05, 0.85, -0.95); p.root.rotation.set(-0.9, 0, 0); p.root.scale.setScalar(0.8); p.wag(t, 0.15, 0.1, 5);
    const w = Math.sin(t * 45) * 0.012; S.string(V(0.05 + w, 0.95, -0.9), V(0.45, 22, -3), 0.016);
    dolly(cam, [0.25, 1.75, 1.2], [0.2, 1.75, 0.7], [0, 1.7, -1.8], [0.0, 1.85, -1.8], u, 50);
  }),
  // 11 "subindo até a nuvem." — a câmera sobe pela linha até uma nuvem escura
  E((S, t, u, cam) => {
    S.reset(t); S.near.visible = true; S.near.position.set(0, 24, -20); S.near.scale.setScalar(1); S.cL.position.set(-2.5, 0, 0); S.cR.position.set(2.5, 0.5, 0); S.cB.position.set(0, -2.5, 0.5); S.cm.color.set(0xb9b4dc); S.cm.emissive.set(0x8f88c8);
    S.string(V(0.1, 1.2, 0.2), V(0, 23, -20), 0.035); const n = S.put(S.narrator, 0, 0.8, Math.PI, 'neutral', ['idle', t]); n.armL.rotation.x = n.armR.rotation.x = -2.2; n.head.rotation.x = -0.6; 
    dolly(cam, [0.9, 1.5, 4.8], [0.6, 1.2, 4.4], [0, 4.0, -3], [0, 13.5, -10], cl(u * 1.15), 58);
  }),
  // 12 "Aí a linha" — a pipa dando tranco na minha mão
  E((S, t, u, cam) => {
    S.reset(t); S.hemi.intensity = 1.0; S.sun.intensity = 1.5; const j = Math.abs(Math.sin(t * 13)) * 0.25; const n = S.put(S.narrator, 0, -0.5, 0, 'scared', ['shake', t]); n.armL.rotation.set(-1.7 - j * 1.5, 0, -0.1); n.armR.rotation.set(-1.7 - j * 1.5, 0, 0.1); n.body.rotation.x = -0.15; n.head.rotation.x = -0.1; const p = S.pB; p.root.visible = true; p.root.position.set(0, 1.35 + j, 0.45); p.root.rotation.set(0.2 - j, 0, 0.12 * Math.sin(t * 20)); p.root.scale.setScalar(0.7); p.wag(t, 0.25, 0.2, 12); S.string(V(0, 1.45 + j, 0.5), V(0.3, 24, -6), 0.016);
    S.narrator.root.position.x = -0.45; p.root.position.x = 0.15; S.line.position.x += 0.1;
    dolly(cam, [0.4, 1.7, 4.4], [0.3, 1.7, 3.6], [0, 1.6, 0], [0, 1.65, 0], u, 50); shake(cam, t, 0.015);
  }),
  // 13 "puxou de volta." — eu saio do chão
  E((S, t, u, cam) => {
    S.reset(t); S.hemi.intensity = 0.9; S.sun.intensity = 1.2; const k = cl((u - 0.1) / 0.9), y = 2.6 * k * k + 0.05; S.hang(0, y, 0, 0.1, t, 'shout'); const p = S.pB; p.root.visible = true; p.root.position.set(0, y + 2.95, -0.75); p.root.rotation.set(-0.2, 0, 0.1 * Math.sin(t * 9)); p.root.scale.setScalar(0.8); p.wag(t, 0.3, 0.35, 10); S.string(V(0, y + 3.1, -0.7), V(0.2, 40, -14), 0.02);
    dolly(cam, [0.7, 1.4, 6.2], [0.6, 1.1, 5.9], [0, 2.0, 0], [0, 3.4, 0], u, 54); shake(cam, t, 0.015);
  }),
  // 14 "Eu olhei pra cima..." — de cima: eu pendurado, a rua lá embaixo, olhando pra cima
  E((S, t, u, cam) => {
    S.reset(t); S.storm(); const y = 5.5 + 0.5 * u; S.hang(0, y, 0.6, 0, t, 'scared'); S.narrator.head.rotation.x = 0.1 - 0.85 * ease(cl(u / 0.5)); S.narrator.armL.rotation.set(-2.6, 0, -0.75); S.narrator.armR.rotation.set(-2.6, 0, 0.75); S.string(V(0.95, y + 2.2, 1.0), V(0.6, y + 14, 0), 0.02); S.lightPos = 0; S.face.position.set(0.6, y + 4, 2.6); S.face.intensity = 12;
    dolly(cam, [0.25, y + 4.6, 3.0], [0.15, y + 3.9, 2.5], [0, y + 1.6, 0.6], [0, y + 1.75, 0.6], u, 54);
  }),
  // 15 "e tinha um rosto na nuvem," — REVELAÇÃO: as nuvens abrem e o Pescador aparece, gigante
  E((S, t, u, cam) => {
    S.reset(t); S.storm(); const k = ease(cl(u / 0.5)); S.giant(t, 0, 15, -15 + 2 * u, 5, { look: V(0, 4, 8), tilt: 0.08 }, k);
    S.hang(-1.3, 3.4, 0.2, Math.PI, t, 'scared'); S.string(V(-1.3, 5.6, 0.1), S.reelW(), 0.03); S.big.position.set(3, 12, 2); S.big.intensity = 60; S.face.position.set(1, 3, 4); S.face.intensity = 10;
    dolly(cam, [0.5, 2.0, 9.0], [0.3, 2.2, 7.6], [0, 9.2, -8], [0, 10.0, -8], u, 64); shake(cam, t, 0.01);
  }),
  // 16 "enrolando o carretel." — close: as mãos girando o carretel e o sorriso em cima
  E((S, t, u, cam) => {
    S.reset(t); S.storm(); S.giant(t, 0, 15, -15, 5, { tilt: -0.08 }, 1); S.cB.position.y = -12.5; S.string(V(0.4, 2, 2), S.reelW(), 0.05); S.big.position.set(4, 14, 2); S.big.intensity = 50;
    dolly(cam, [1.5, 8.2, 6.8], [0.6, 9.2, 4.8], [0, 11.6, -10], [0, 11.9, -10], u, 60);
  }),
  // 17 "A pipa nunca tinha caído..." — eu subindo de frente, apavorado, e ele enorme atrás
  E((S, t, u, cam) => {
    S.reset(t); S.storm(); S.giant(t, 1.2, 14.2, -12, 4.4, { look: V(-0.5, 10, 8), tilt: 0.06 }, 1); const y = 5.6 + 1.6 * u; S.hang(-1.0, y, 0.5, 0.1, t, 'scared'); S.cB.position.y = -13;
    S.string(V(-1.0, y + 2.3, 0.6), S.reelW(), 0.03); S.big.position.set(4, 13, 1); S.big.intensity = 55; S.face.position.set(0, y + 1.5, 4.5); S.face.intensity = 14;
    dolly(cam, [0.1, 7.0, 8.4], [0.1, 8.4, 7.2], [0, 9.6, -4], [0, 10.6, -4], u, 60);
  }),
  // 18 "era a isca." — a bocarra abrindo e vindo pra câmera
  E((S, t, u, cam) => {
    S.reset(t); S.storm(); const k = ease(u); S.giant(t, 0, 14, -12 + 4.5 * k, 4.8, { look: V(0, 11, 14), open: u > 0.18, tilt: 0.05 * Math.sin(t * 9), reelY: -1.7 }, 1.15); S.cB.position.y = -13; S.big.position.set(3, 14, 4); S.big.intensity = 55;
    dolly(cam, [0, 11.6, 7], [0, 12.0, 5.2], [0, 13.4, -6], [0, 13.4, -4], u, 62); shake(cam, t, 0.02 + 0.05 * u);
  }),
  // 19 "E é por isso que..." — a mesma pipa amarela caída de novo, agora com o meu tênis do lado (emenda no gancho)
  E((S, t, u, cam) => hook(S, t, u, cam, true)),
  // 20 (só capa)
  E((S, t, u, cam) => {
    S.reset(t); S.storm(); S.giant(0.3, 0.9, 11.2, -9, 4.3, { look: V(0.3, 9.5, 12), tilt: 0.1 }, 1.1); S.cB.position.y = -12; S.hang(-0.8, 5.6, 4.9, 0.25, 0.2, 'scared');
    S.string(V(-1.0, 7.8, 5.0), V(-3.4, 20, 4), 0.02); S.big.position.set(4, 12, 4); S.big.intensity = 50; S.face.position.set(0, 8, 8.5); S.face.intensity = 8;
    dolly(cam, [0, 8.0, 9.6], [0, 8.0, 9.6], [0, 10.1, -2], [0, 10.1, -2], u, 58);
  }),
];
