import * as THREE from 'three';
import { M, box, cyl, canvasTex, makeChar } from './world.js';
import { CAST } from './sets.js';

// ---------- rostos do reflexo ----------
// grin: o reflexo sorrindo (olhos normais, sorriso largo demais). mon: olhos pretos enormes + boca de orelha a orelha
export function reflFace(kind) {
  return canvasTex(256, 256, (g) => {
    g.lineCap = 'round';
    if (kind === 'stare') {
      for (const x of [88, 168]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 105, 24, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(x, 105, 11, 0, 7); g.fill(); }
      g.strokeStyle = '#111'; g.lineWidth = 8; g.beginPath(); g.moveTo(104, 186); g.lineTo(152, 186); g.stroke();
      return;
    }
    const mon = kind === 'mon';
    for (const x of [88, 168]) {
      g.fillStyle = '#050505'; g.beginPath(); g.ellipse(x, 100, mon ? 30 : 16, mon ? 38 : 20, 0, 0, 7); g.fill();
      g.fillStyle = mon ? '#ff2a2a' : '#fff'; g.beginPath(); g.arc(x + 3, 96, mon ? 5 : 5, 0, 7); g.fill();
    }
    // sorriso enorme com dentes
    g.fillStyle = '#2a0306'; g.beginPath(); g.moveTo(18, 150); g.quadraticCurveTo(128, mon ? 270 : 240, 238, 150); g.quadraticCurveTo(128, 196, 18, 150); g.fill();
    g.fillStyle = '#f6f1dc';
    for (let i = 0; i < 16; i++) { const x = 30 + i * 12.8, y = 160 + Math.sin((i / 15) * Math.PI) * 24; g.beginPath(); g.moveTo(x - 5, y - 2); g.lineTo(x + 5, y - 2); g.lineTo(x, y + 12); g.fill(); }
    if (mon) for (let i = 0; i < 12; i++) { const x = 50 + i * 14, y = 200 + Math.sin((i / 11) * Math.PI) * 28; g.beginPath(); g.moveTo(x - 5, y + 4); g.lineTo(x + 5, y + 4); g.lineTo(x, y - 10); g.fill(); }
    // rachaduras nos cantos da boca
    g.strokeStyle = '#2a0306'; g.lineWidth = 4; g.beginPath(); g.moveTo(18, 150); g.lineTo(4, 132); g.moveTo(238, 150); g.lineTo(252, 132); g.stroke();
  });
}

// ---------- pano de florzinha ----------
function flowerTex() {
  return canvasTex(512, 420, (g, w, h) => {
    g.fillStyle = '#f6d6df'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const x = (i * 97) % w + ((i * 13) % 30), y = ((i * 61) % h) + ((i * 7) % 20);
      const c = ['#e0457b', '#f5b31c', '#6c8ee8', '#ffffff'][i % 4];
      g.fillStyle = c; for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * 11, y + Math.sin(a) * 11, 8, 0, 7); g.fill(); }
      g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
      g.fillStyle = '#4aa35a'; g.beginPath(); g.ellipse(x + 16, y + 16, 9, 4, 0.7, 0, 7); g.fill();
    }
    g.strokeStyle = '#c24f72'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  });
}

function makeCloth() {
  const grp = new THREE.Group();
  const W = 2.7, H = 2.25;
  const geo = new THREE.PlaneGeometry(W, H, 36, 30);
  const base = geo.attributes.position.array.slice();
  const mat = new THREE.MeshStandardMaterial({ map: flowerTex(), roughness: 0.95, side: THREE.DoubleSide });
  const cloth = new THREE.Mesh(geo, mat); cloth.position.y = -H / 2; cloth.castShadow = true; cloth.receiveShadow = true; grp.add(cloth);
  // dois nós no alto
  const knotM = M(0xc24f72, { roughness: 0.9 });
  for (const sx of [-1, 1]) {
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), knotM); k.position.set(sx * 1.25, -0.05, 0.08); grp.add(k);
    const t1 = box(0.07, 0.4, 0.04, knotM, sx * 1.2, -0.28, 0.1, grp); t1.rotation.z = sx * 0.3;
    const t2 = box(0.07, 0.36, 0.04, knotM, sx * 1.32, -0.26, 0.1, grp); t2.rotation.z = -sx * 0.25;
  }
  // bumps: [{x,y,a,s}] em coords do pano (x -W/2..W/2, y -H/2..H/2), a = profundidade pra frente
  grp.userData.bulge = (bumps = [], wave = 0, t = 0) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = base[i], y = base[i + 1];
      let z = wave ? Math.sin(x * 3 + t * 4) * 0.02 * wave + Math.sin(y * 4 + t * 3) * 0.015 * wave : 0;
      for (const b of bumps) z += b.a * Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / (b.s * b.s));
      p[i + 2] = z;
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  grp.userData.bulge();
  return grp;
}

// ---------- banheiro com o espelho coberto ----------
// Espelho: buraco na parede z=-3, x [-1.2,1.2], y [1.1,2.9]. O "reflexo" é um quarto espelhado atrás (z' = -6 - z).
function buildBanheiro() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d0f18);
  scene.add(new THREE.HemisphereLight(0xe8f0ff, 0x3a3440, 0.85));
  const tile = (rep) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(256, 256, (g) => { g.fillStyle = '#bfe0dc'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#8fb2ad'; g.lineWidth = 5; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }) }); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(...rep); return m; };
  const floorM = new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(128, 128, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e9e4d8' : '#4b5560'; g.fillRect(i * 32, j * 32, 32, 32); } }) }); floorM.map.wrapS = floorM.map.wrapT = THREE.RepeatWrapping; floorM.map.repeat.set(4, 4);
  const room = (z0, z1, mirrored) => {
    const zc = (z0 + z1) / 2, d = Math.abs(z1 - z0);
    box(7, 0.2, d, floorM, 0, -0.1, zc, scene);
    box(0.2, 5, d, tile([3, 2]), -3.5, 2.5, zc, scene); box(0.2, 5, d, tile([3, 2]), 3.5, 2.5, zc, scene);
    box(7, 0.2, d, M(0xf2f2f2), 0, 5, zc, scene);
  };
  room(-3, 4.5, false); room(-10.5, -3, true);
  // parede do espelho (frente), com buraco
  const wt = tile([2, 2]);
  box(2.3, 5, 0.2, wt, -2.35, 2.5, -3, scene); box(2.3, 5, 0.2, wt, 2.35, 2.5, -3, scene);
  box(2.4, 1.1, 0.2, wt, 0, 0.55, -3, scene); box(2.4, 2.1, 0.2, wt, 0, 3.95, -3, scene);
  // parede do fundo (atrás da câmera) e sua imagem no espelho: porta + toalha
  for (const [z, s] of [[4.5, -1], [-10.5, 1]]) {
    box(7, 5, 0.2, tile([3, 2]), 0, 2.5, z, scene);
    box(1.4, 3.2, 0.1, M(0x8a5a35), 1.6, 1.6, z + s * 0.12, scene);
    cyl(0.06, 0.06, 0.1, 0xd4af37, 1.1, 1.6, z + s * 0.2, scene).rotation.x = Math.PI / 2;
    box(1.0, 1.3, 0.06, M(0x2f8fd8), -1.6, 2.6, z + s * 0.14, scene);
  }
  // moldura + vidro
  const fr = M(0xa8743f);
  box(2.7, 0.15, 0.2, fr, 0, 2.95, -2.88, scene); box(2.7, 0.15, 0.2, fr, 0, 1.05, -2.88, scene); box(0.15, 2.0, 0.2, fr, -1.28, 2.0, -2.88, scene); box(0.15, 2.0, 0.2, fr, 1.28, 2.0, -2.88, scene);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshStandardMaterial({ color: 0xcfe2ee, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.3 }));
  glass.position.set(0, 2.0, -2.95); scene.add(glass);
  // pia (real e refletida, a refletida quase toda escondida)
  for (const [z, s] of [[-2.45, 1], [-3.55, -1]]) {
    box(1.9, 0.18, 0.95, 0xffffff, 0, 0.9, z, scene); box(1.2, 0.85, 0.7, 0xeeeeee, 0, 0.42, z - s * 0.05, scene);
    cyl(0.05, 0.05, 0.35, M(0xc0c0c0, { metalness: 0.8, roughness: 0.2 }), 0, 1.15, z - s * 0.3, scene);
    const cup = cyl(0.12, 0.1, 0.3, 0xffcf3a, 0.65, 1.14, z, scene);
  }
  // espelhinho redondo na parede lateral, coberto com pano azul
  const rm = cyl(0.5, 0.5, 0.06, M(0xa8743f), -3.38, 2.6, 0.8, scene, 24); rm.rotation.z = Math.PI / 2;
  const rc = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4d7fd6, { roughness: 1 })); rc.scale.set(1, 0.35, 1); rc.rotation.z = -Math.PI / 2; rc.position.set(-3.34, 2.6, 0.8); scene.add(rc);
  // espelho de mão numa prateleira, enfiado numa meia
  box(1.2, 0.08, 0.5, M(0xa8743f), 3.15, 1.6, 0.6, scene);
  const sock = new THREE.Group(); sock.position.set(3.05, 1.64, 0.6); sock.rotation.set(0, -0.6, 0.15); scene.add(sock);
  box(0.36, 0.62, 0.12, M(0xf2f2f2), 0, 0.31, 0, sock); box(0.36, 0.12, 0.13, M(0xe53935), 0, 0.5, 0, sock); box(0.36, 0.12, 0.13, M(0xe53935), 0, 0.3, 0, sock);
  cyl(0.05, 0.05, 0.3, 0x8b5a2b, 0, -0.0, 0, sock);
  // luzes: lâmpada no teto (e o reflexo dela)
  for (const z of [0.5, -6.5]) { const l = new THREE.PointLight(0xfff0d8, 18, 11, 1.3); l.position.set(0, 4.6, z); l.castShadow = z > 0; scene.add(l); }
  const lamp = cyl(0.25, 0.25, 0.1, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d8, emissiveIntensity: 1.5 }), 0, 4.88, 0.5, scene);
  cyl(0.25, 0.25, 0.1, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d8, emissiveIntensity: 1.5 }), 0, 4.88, -6.5, scene);
  // luz vermelha pro susto (perto do espelho)
  const red = new THREE.PointLight(0xff2030, 0, 6, 1.3); red.position.set(0, 2.2, -3.6); scene.add(red);
  // pano do espelho
  const cloth = makeCloth(); cloth.position.set(0, 3.08, -2.74); scene.add(cloth);
  cyl(0.05, 0.05, 0.12, 0x888888, -1.25, 3.08, -2.8, scene).rotation.x = Math.PI / 2; cyl(0.05, 0.05, 0.12, 0x888888, 1.25, 3.08, -2.8, scene).rotation.x = Math.PI / 2;
  // elenco
  const narrator = CAST.narrator(); const mom = CAST.mom();
  const tuft = box(0.14, 0.5, 0.14, M(0x2a1a10), 0.35, 1.2, 0.1, narrator.head); tuft.rotation.z = -0.9; tuft.visible = false;
  const comb = new THREE.Group(); comb.position.set(0, -1.15, 0.25); mom.armR.add(comb);
  box(0.12, 0.08, 0.6, M(0xff4fa0), 0, 0, 0, comb); for (let i = 0; i < 8; i++) box(0.03, 0.14, 0.03, M(0xff4fa0), 0, -0.1, -0.25 + i * 0.07, comb);
  comb.visible = false;
  const refl = CAST.narrator();
  const rtuft = box(0.14, 0.5, 0.14, M(0x2a1a10), -0.35, 1.2, 0.1, refl.head); rtuft.rotation.z = 0.9; rtuft.visible = false;
  const mon = makeChar({ shirt: 0x17345e, pants: 0x15151f, skin: 0xb9c1c6, hair: 0x0a0a0a, hairStyle: 'spiky', face: 'neutral', scale: 0.78 });
  const faces = { stare: reflFace('stare'), grin: reflFace('grin'), mon: reflFace('mon') };
  const useFace = (ch, k) => { ch.facePlane.material.map = faces[k]; ch.facePlane.material.needsUpdate = true; };
  useFace(mon, 'mon'); mon.facePlane.material.emissive = new THREE.Color(0xffffff); mon.facePlane.material.emissiveMap = faces.mon; mon.facePlane.material.emissiveIntensity = 0.35;
  // braços compridos do monstro
  for (const a of [mon.armL, mon.armR]) a.scale.set(0.8, 2.1, 0.8);
  scene.add(narrator.root, mom.root, refl.root, mon.root);
  return { scene, narrator, mom, refl, mon, cloth, glass, comb, tuft, rtuft, red, useFace };
}

export const BUILDERS = { banheiro: buildBanheiro };
