import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane } from './world.js';
import { CAST, buildClassroom } from './sets.js';

// ---------- o aluno número 31 (Bento) ----------
function bentoFace(open) {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = '#8f9aa3'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 500; i++) { const c = 120 + Math.random() * 40; g.fillStyle = `rgba(${c - 10},${c},${c + 10},0.35)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 4, 2 + Math.random() * 4); }
    // olheiras e olhos ocos
    g.fillStyle = 'rgba(40,30,50,0.55)'; g.beginPath(); g.ellipse(78, 98, 44, 40, 0, 0, 7); g.ellipse(178, 98, 44, 40, 0, 0, 7); g.fill();
    g.fillStyle = '#050505'; g.beginPath(); g.ellipse(78, 92, 30, open ? 38 : 34, 0, 0, 7); g.ellipse(178, 92, 30, open ? 38 : 34, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(80, 92, open ? 5 : 6, 0, 7); g.arc(176, 92, open ? 5 : 6, 0, 7); g.fill();
    if (!open) {
      // sorriso de orelha a orelha
      g.fillStyle = '#1a0306'; g.beginPath(); g.moveTo(14, 150); g.quadraticCurveTo(128, 250, 242, 150); g.quadraticCurveTo(128, 205, 14, 150); g.fill();
      g.fillStyle = '#f4efd8'; for (let i = 0; i < 16; i++) { const x = 30 + i * 12.5; const y = 160 + Math.sin((i / 15) * Math.PI) * 26; g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.lineTo(x, y + 13); g.fill(); }
    } else {
      g.fillStyle = '#1a0306'; g.beginPath(); g.ellipse(128, 190, 70, 58, 0, 0, 7); g.fill();
      g.fillStyle = '#5a0b12'; g.beginPath(); g.ellipse(128, 215, 40, 22, 0, 0, 7); g.fill();
      g.fillStyle = '#f4efd8'; for (let i = 0; i < 10; i++) { const a = Math.PI + (i + 0.5) / 10 * Math.PI; const x = 128 + Math.cos(a) * 62, y = 190 + Math.sin(a) * 50; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x + 7, y); g.lineTo(x, y + 18); g.fill(); }
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI; const x = 128 + Math.cos(a) * 58, y = 190 + Math.sin(a) * 48; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x + 7, y); g.lineTo(x, y - 16); g.fill(); }
    }
    // rachaduras
    g.strokeStyle = 'rgba(40,40,50,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 20); g.lineTo(40, 50); g.lineTo(34, 70); g.moveTo(230, 30); g.lineTo(215, 55); g.stroke();
  });
}

export function makeBento() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const skin = M(0x8f9aa3, { roughness: 1 });
  const shirt = M(0xe8e4d8), shorts = M(0x1f3a6b), shoe = M(0x1a1a1a);
  // pernas (coxa + canela)
  const legs = [];
  for (const sx of [-0.4, 0.4]) {
    const thigh = new THREE.Group(); thigh.position.set(sx, 2.6, 0); body.add(thigh);
    box(0.62, 1.35, 0.62, shorts, 0, -0.62, 0, thigh);
    const shin = new THREE.Group(); shin.position.set(0, -1.3, 0); thigh.add(shin);
    box(0.4, 1.2, 0.4, skin, 0, -0.6, 0, shin); box(0.5, 0.2, 0.75, shoe, 0, -1.2, 0.12, shin);
    legs.push({ thigh, shin });
  }
  // tronco: camisa de uniforme apertada
  const torso = new THREE.Group(); torso.position.set(0, 2.6, 0); body.add(torso);
  box(1.4, 2.0, 0.72, shirt, 0, 1.0, 0, torso);
  box(1.42, 0.22, 0.74, M(0x1f3a6b), 0, 1.92, 0, torso); // gola
  const tag = textPlane('31', 0.42, 0.32, { bg: '#ffffff', fg: '#b00000', size: 0.8 }); tag.position.set(0.38, 1.45, 0.37); torso.add(tag);
  for (let i = 0; i < 6; i++) box(0.05, 0.3 + Math.random() * 0.4, 0.02, 0x6b6250, -0.6 + Math.random() * 1.2, 0.4 + Math.random() * 1.2, 0.37, torso); // manchas
  // pescoço comprido
  const neck = new THREE.Group(); neck.position.set(0, 2.0, 0); torso.add(neck);
  box(0.34, 1.0, 0.34, skin, 0, 0.5, 0, neck);
  const head = new THREE.Group(); head.position.set(0, 0.95, 0); neck.add(head);
  box(1.35, 1.45, 1.2, skin, 0, 0.72, 0, head);
  const faceSmile = bentoFace(false), faceOpen = bentoFace(true);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceSmile, roughness: 1, emissive: 0xffffff, emissiveMap: faceSmile, emissiveIntensity: 0.22 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.33, 1.43), faceMat); face.position.set(0, 0.72, 0.605); head.add(face);
  const hm = M(0x0d0d0d);
  for (let i = 0; i < 9; i++) { const s = box(0.08, 0.5 + Math.random() * 0.5, 0.08, hm, -0.55 + i * 0.14, 1.45 + Math.random() * 0.1, -0.2 + Math.random() * 0.5, head); s.rotation.z = (Math.random() - 0.5) * 0.9; }
  // braços compridos
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sx * 0.92, 1.8, 0); torso.add(a);
    box(0.42, 0.7, 0.5, shirt, 0, -0.3, 0, a);
    box(0.3, 1.1, 0.3, skin, 0, -1.15, 0, a);
    const fore = new THREE.Group(); fore.position.set(0, -1.7, 0); a.add(fore);
    box(0.28, 1.5, 0.28, skin, 0, -0.75, 0, fore);
    const hand = new THREE.Group(); hand.position.set(0, -1.5, 0); fore.add(hand);
    box(0.5, 0.35, 0.22, skin, 0, -0.1, 0, hand);
    for (let f = 0; f < 4; f++) box(0.08, 0.75, 0.08, skin, (f - 1.5) * 0.13, -0.6, 0.03, hand);
    a.userData.fore = fore; arms.push(a);
  }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const b = { root, body, torso, head, neck, face, arms, legs };
  b.setOpen = (o) => { faceMat.map = faceMat.emissiveMap = o ? faceOpen : faceSmile; faceMat.needsUpdate = true; };
  // rise: 0 sentado curvado (cabeça baixa) -> 1 em pé; look: cabeça levantada 0..1; lean: inclina pra frente; reach: braço direito estica
  b.pose = (t = 0, { rise = 0, look = 1, lean = 0, reach = 0, open = false, twitch = 0 } = {}) => {
    const r = Math.max(0, Math.min(1, rise));
    body.position.set(0, -1.15 * (1 - r), 0);
    legs.forEach(({ thigh, shin }) => { thigh.rotation.set(-Math.PI / 2 * (1 - r), 0, 0); shin.rotation.set(Math.PI / 2 * (1 - r), 0, 0); });
    torso.rotation.set(0.25 * (1 - look) + lean, 0, Math.sin(t * 0.9) * 0.03);
    neck.rotation.set(0.9 * (1 - look) + lean * 0.6, 0, 0);
    head.rotation.set(0, Math.sin(t * 0.5) * 0.05, -0.22 * look + Math.sin(t * 23) * 0.04 * twitch);
    arms.forEach((a, k) => { a.rotation.set(0, 0, (k ? -1 : 1) * 0.06); a.userData.fore.rotation.set(-0.15 * (1 - r), 0, 0); });
    if (reach) { const a = arms[1]; a.rotation.x = -1.2 * reach; a.rotation.z = 0.35 * reach; a.userData.fore.rotation.x = -0.3 * reach; }
    b.setOpen(open);
  };
  b.pose(0);
  return b;
}

// ---------- sala de aula da chamada ----------
function buildSalaChamada() {
  const S = buildClassroom();
  const { scene } = S;
  scene.background = new THREE.Color(0x7d8c99);
  scene.traverse(o => { if (o.isLight) o.intensity *= 0.6; if (o.isDirectionalLight) o.color.set(0xd8e4ff); });
  scene.add(new THREE.HemisphereLight(0xb8c8e0, 0x3a3440, 0.35));
  // quadro: chamada do dia
  const quadro = textPlane('PRESENTES: 30', 6.4, 1.1, { bg: '#21473a', fg: '#f0f0f0', size: 0.6 }); quadro.position.set(0, 3.6, -7.86); scene.add(quadro);
  // mesa da professora com o diário de chamada
  const td = new THREE.Group(); td.position.set(3.0, 0, -5.6); scene.add(td);
  box(3.2, 0.14, 1.6, 0x8a5a3a, 0, 1.6, 0, td); box(3.0, 1.55, 0.1, 0x6b4428, 0, 0.78, -0.7, td);
  const book = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(600, 440, (g) => {
    g.fillStyle = '#f7f1df'; g.fillRect(0, 0, 600, 440); g.fillStyle = '#c9bfa5'; g.fillRect(296, 0, 8, 440);
    g.strokeStyle = '#9ab8d8'; g.lineWidth = 2; for (let y = 50; y < 440; y += 40) { g.beginPath(); g.moveTo(10, y); g.lineTo(590, y); g.stroke(); }
    g.font = '30px "Lilita One"'; g.fillStyle = '#223';
    const names = ['26. Pedro', '27. Ana', '28. Rafa', '29. Luna', '30. Theo'];
    names.forEach((n, i) => { g.fillText(n, 20, 85 + i * 40); g.fillText('P', 240, 85 + i * 40); });
    g.font = '40px "Lilita One"'; g.fillStyle = '#b00000'; g.fillText('31. BENTO', 320, 125);
    g.strokeStyle = '#b00000'; g.lineWidth = 4; g.beginPath(); g.ellipse(410, 112, 110, 36, 0, 0, 7); g.stroke();
    g.font = '28px "Lilita One"'; g.fillText('(não responder)', 330, 205);
  }) }));
  book.rotation.x = -Math.PI / 2; book.position.set(-0.3, 1.68, 0.1); td.add(book);
  const bookSpot = new THREE.SpotLight(0xfff0d0, 12, 5, 0.5, 0.6, 1.2); bookSpot.position.set(2.7, 4.2, -5.0); bookSpot.target.position.set(2.7, 1.68, -5.5); scene.add(bookSpot, bookSpot.target);
  // carteira do fundo (do Bento): velha, com teia e plaquinha
  const bd = new THREE.Group(); bd.position.set(6.6, 0, 4.8); scene.add(bd);
  const old = M(0x9c8a5a, { roughness: 1 });
  box(1.8, 0.12, 1.2, old, 0, 1.45, 0, bd); box(1.6, 1.4, 0.1, 0x2f3a3f, 0, 0.7, 0.5, bd);
  for (const [a, c] of [[-0.8, -0.5], [0.8, -0.5]]) box(0.08, 1.4, 0.08, 0x333333, a, 0.7, c, bd);
  const nameTag = textPlane('BENTO', 1.2, 0.35, { bg: '#efe6c8', fg: '#7a0000', size: 0.75 }); nameTag.rotation.set(-Math.PI / 2, 0, Math.PI); nameTag.position.set(0, 1.52, 0.1); bd.add(nameTag);
  const webM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.9), webM); w.position.set(0.75, 1.75, -0.45); w.rotation.set(0.4, 0, -0.3 + i * 0.25); bd.add(w); }
  for (let i = 0; i < 25; i++) box(0.04, 0.01, 0.04, 0x6b5f45, -0.8 + Math.random() * 1.6, 1.52, -0.5 + Math.random() * 1.0, bd);
  // cadeira dele (maior)
  const chair = new THREE.Group(); scene.add(chair);
  const CHAIR0 = new THREE.Vector3(6.6, 0, 7.0); chair.position.copy(CHAIR0);
  box(1.4, 0.12, 1.2, 0x2e5f9f, 0, 1.25, 0, chair); box(1.4, 1.3, 0.12, 0x2e5f9f, 0, 1.95, 0.6, chair);
  for (const [a, c] of [[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.5], [0.6, 0.5]]) box(0.08, 1.25, 0.08, 0x333333, a, 0.62, c, chair);
  // luz fria vinda do fundo
  const backL = new THREE.PointLight(0x9fb8ff, 8, 9, 1.4); backL.position.set(5.0, 5.0, 3.6); scene.add(backL);
  const bento = makeBento(); scene.add(bento.root); bento.root.visible = false;
  return { ...S, bento, chair, CHAIR0, bookDesk: td, bentoDesk: bd };
}

export const BUILDERS = { salaChamada: buildSalaChamada };
