import * as THREE from 'three';
import { M, box, cyl, canvasTex, textPlane, makeChar, makeCreature, makeHouse, makeFence, makeTree, makeBellPost, makeBroom, lightDay, lightNight, addMoon, addClouds } from './world.js';

const HOUSE_COLORS = [
  { wall: 0xf4f1ea, door: 0x2f6fb5 }, { wall: 0xfde9c9, door: 0xc0392b }, { wall: 0xe3f1e6, door: 0x7d3c98 },
  { wall: 0xf7e1e6, door: 0x1e8449 }, { wall: 0xe8eef7, door: 0xd68910 }, { wall: 0xfff6d6, door: 0x2e86c1 },
];

// Cast, reused across sets
export const CAST = {
  narrator: () => makeChar({ shirt: 0x2e7dd7, pants: 0x2b2b3a, hair: 0x2a1a10, hairStyle: 'spiky', face: 'neutral', scale: 0.78 }),
  mom: () => makeChar({ shirt: 0x9b59b6, pants: 0x4a3b5c, hair: 0x6b2e12, hairStyle: 'bun', face: 'tired' }),
  juca: () => makeChar({ shirt: 0x8d6e63, pants: 0x3e2723, hair: 0xdddddd, hairStyle: 'bald', face: 'oldsad' }),
  teacher: () => makeChar({ shirt: 0x16a085, pants: 0x2c3e50, hair: 0x111111, hairStyle: 'long', face: 'neutral' }),
  kid: (i) => makeChar({ shirt: [0xe74c3c, 0xf39c12, 0x27ae60, 0xe91e63, 0x00acc1, 0x8e44ad][i % 6], pants: [0x34495e, 0x1a237e, 0x4e342e][i % 3], hair: [0x2a1a10, 0xc0882d, 0x111111, 0x8b3a1a][i % 4], hairStyle: ['short', 'long', 'cap', 'spiky'][i % 4], face: ['neutral', 'smile', 'sleepy', 'neutral'][i % 4], scale: 0.78 }),
  adult: (i) => makeChar({ shirt: [0x546e7a, 0xc0392b, 0x2980b9, 0x6d4c41, 0x7cb342][i % 5], pants: [0x263238, 0x3e2723, 0x1a237e][i % 3], hair: [0x111111, 0x5d4037, 0x9e9e9e][i % 3], hairStyle: ['short', 'long', 'bald', 'cap'][i % 4], face: ['sleepy', 'tired', 'neutral'][i % 3] }),
};

export function buildStreet(night) {
  const scene = new THREE.Scene();
  night ? lightNight(scene) : lightDay(scene);
  if (night) addMoon(scene); else addClouds(scene);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M(night ? 0x2a4a2a : 0x6dbb4f)); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(300, 7), M(night ? 0x2d2f36 : 0x4d5058, { roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.y = 0.02; road.receiveShadow = true; scene.add(road);
  for (let x = -150; x < 150; x += 6) box(3, 0.02, 0.25, 0xffffff, x, 0.04, 0, scene);
  for (const z of [-4.75, 4.75]) { const sw = box(300, 0.2, 2.5, night ? 0x8a8a92 : 0xd6d3cc, 0, 0.1, z, scene); }
  const houses = [], trees = [];
  for (let i = -8; i <= 8; i++) {
    const c = HOUSE_COLORS[(i + 16) % HOUSE_COLORS.length];
    for (const side of [-1, 1]) {
      const h = makeHouse({ ...c, night: night && ((i * 7 + side * 3) % 3 !== 0), roof: [0xb8432f, 0xa93226, 0xc0563f][(i + 9) % 3] });
      h.position.set(i * 11, 0, side * 13); if (side > 0) h.rotation.y = Math.PI; scene.add(h); houses.push(h);
      const f = makeFence(8); f.position.set(i * 11, 0, side * 8.6); scene.add(f);
      if ((i + 20) % 2 === 0) { const t = makeTree(0.9 + ((i + 20) % 3) * 0.15); t.position.set(i * 11 + 5.5, 0, side * 9.5); scene.add(t); trees.push(t); }
    }
  }
  const posts = [];
  for (let i = -6; i <= 6; i++) { const p = makeBellPost(night); p.position.set(i * 14 + 3, 0.2, -6.3); scene.add(p); posts.push(p); }
  if (night) for (let i = -3; i <= 3; i++) { const l = new THREE.PointLight(0xffc06a, 30, 16, 1.6); l.position.set(i * 14 + 3, 6.2, -6.3); scene.add(l); }
  return { scene, houses, posts, trees };
}

export function buildBedroom(morning = false) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(morning ? 0xbfe3ff : 0x05060f);
  scene.add(new THREE.HemisphereLight(morning ? 0xfff4e0 : 0x6a78c0, morning ? 0x8a7a6a : 0x2a2030, morning ? 1.2 : 1.25));
  const wall = M(morning ? 0x9fb3e6 : 0x5a6aa6), floor = M(0x7a4d2b, { roughness: 0.7 });
  box(10, 0.2, 10, floor, 0, -0.1, 0, scene);
  // back wall with window hole (window center x=1.8,y=3.2, 2.5x2.5)
  box(5.55, 6, 0.2, wall, -2.225, 3, -5, scene); box(1.95, 6, 0.2, wall, 4.025, 3, -5, scene);
  box(2.5, 1.95, 0.2, wall, 1.8, 0.975, -5, scene); box(2.5, 1.55, 0.2, wall, 1.8, 5.225, -5, scene);
  box(0.2, 6, 10, wall, -5, 3, 0, scene); box(0.2, 6, 10, wall, 5, 3, 0, scene);
  // outside backdrop
  const back = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); if (morning) { gr.addColorStop(0, '#5aa9ec'); gr.addColorStop(1, '#d8efff'); } else { gr.addColorStop(0, '#04061c'); gr.addColorStop(1, '#1c2560'); } g.fillStyle = gr; g.fillRect(0, 0, 256, 128); if (!morning) { g.fillStyle = '#fff'; for (let i = 0; i < 120; i++) g.fillRect(Math.random() * 256, Math.random() * 100, 1, 1); g.fillStyle = '#f6f2dc'; g.beginPath(); g.arc(150, 38, 9, 0, 7); g.fill(); } }) }));
  back.position.set(0, 10, -40); scene.add(back);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), M(morning ? 0x6dbb4f : 0x101a14)); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.3, -35); scene.add(ground);
  const frame = M(0xeeeeee);
  const winG = new THREE.Group(); winG.position.set(1.8, 3.2, -4.95); scene.add(winG);
  box(2.7, 0.18, 0.3, frame, 0, 1.25, 0, winG); box(2.7, 0.18, 0.3, frame, 0, -1.25, 0, winG); box(0.18, 2.7, 0.3, frame, -1.25, 0, 0, winG); box(0.18, 2.7, 0.3, frame, 1.25, 0, 0, winG);
  const barM = M(0x2a2a2a, { metalness: 0.6, roughness: 0.4 });
  for (let i = -2; i <= 2; i++) cyl(0.05, 0.05, 2.5, barM, i * 0.5, 0, 0.18, winG);
  box(2.6, 0.08, 0.08, barM, 0, 0.6, 0.18, winG); box(2.6, 0.08, 0.08, barM, 0, -0.6, 0.18, winG);
  for (const [x, y] of [[-1.2, 1.2], [1.2, 1.2], [-1.2, -1.2], [1.2, -1.2], [0, 1.2], [0, -1.2]]) box(0.12, 0.12, 0.12, 0x888888, x, y, 0.26, winG);
  const ml = new THREE.SpotLight(morning ? 0xfff1d0 : 0x9fb4ff, morning ? 150 : 60, 22, 0.5, 0.6, 1.2); ml.position.set(1.8, 4.8, -7); ml.target.position.set(0, 0, 1); ml.castShadow = true; ml.shadow.mapSize.set(1024, 1024); scene.add(ml, ml.target);
  const bed = new THREE.Group(); bed.position.set(-1.8, 0, -1.4); scene.add(bed);
  box(2.6, 0.7, 4.4, 0x8b5a2b, 0, 0.35, 0, bed); box(2.5, 0.35, 4.2, 0xf0f0f0, 0, 0.85, 0, bed);
  const blanket = box(2.55, 0.25, 2.8, 0x3b6fd1, 0, 1.05, 0.7, bed);
  const pillow = box(1.6, 0.3, 0.9, 0xffffff, 0, 1.15, -1.55, bed);
  box(2.6, 1.6, 0.2, 0x8b5a2b, 0, 0.8, -2.2, bed);
  box(0.9, 1.0, 0.9, 0x6b4423, -4.2, 0.5, -3.9, scene);
  box(0.35, 0.4, 0.35, new THREE.MeshStandardMaterial({ color: 0xffe3a0, emissive: 0xffb347, emissiveIntensity: morning ? 0.2 : 1.5 }), -4.2, 1.25, -3.9, scene);
  if (!morning) { const lamp = new THREE.PointLight(0xffb060, 22, 12, 1.2); lamp.position.set(-4.0, 1.7, -3.5); lamp.castShadow = true; scene.add(lamp); }
  const chair = new THREE.Group(); chair.position.set(1.9, 0, -3.3); chair.rotation.y = Math.PI; scene.add(chair);
  box(1.0, 0.12, 1.0, 0x6b4423, 0, 1.0, 0, chair); for (const [x, z] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) box(0.1, 1.0, 0.1, 0x6b4423, x, 0.5, z, chair);
  box(1.0, 1.2, 0.1, 0x6b4423, 0, 1.6, -0.45, chair);
  const pic = textPlane('', 1.2, 0.9, { bg: '#fff8e0' }); pic.position.set(-3.0, 3.6, -4.88); scene.add(pic);
  const narrator = CAST.narrator(); const mom = CAST.mom(); const broom = makeBroom();
  const creature = makeCreature(); creature.root.visible = false;
  scene.add(narrator.root, mom.root, broom, creature.root);
  const cl = new THREE.PointLight(0x8090ff, 6, 8, 1.2); cl.position.set(1.8, 3.6, -5.6); scene.add(cl);
  return { scene, narrator, mom, broom, bed, chair, window: winG, creature, pillow, blanket };
}

export function buildClassroom() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfe3ff);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a6a, 1.3));
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.2); sun.position.set(12, 10, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; scene.add(sun);
  box(16, 0.2, 16, 0xe8e0cf, 0, -0.1, 0, scene);
  const wm = M(0xa8dbc5);
  box(16, 7, 0.2, wm, 0, 3.5, -8, scene); box(0.2, 7, 16, wm, -8, 3.5, 0, scene);
  box(16, 1.2, 0.25, 0x7a5a3a, 0, 0.6, -7.9, scene);
  // windows on right wall (x=8) — open side for light: use frame only
  for (let z = -6; z <= 4; z += 4) { box(0.2, 3, 0.2, 0xffffff, 8, 3.5, z - 1.5, scene); box(0.2, 0.2, 3, 0xffffff, 8, 5, z, scene); box(0.2, 0.2, 3, 0xffffff, 8, 2, z, scene); }
  // blackboard
  const bb = new THREE.Mesh(new THREE.PlaneGeometry(7, 3), new THREE.MeshStandardMaterial({ map: canvasTex(700, 300, (g) => { g.fillStyle = '#21473a'; g.fillRect(0, 0, 700, 300); g.strokeStyle = '#8b5a2b'; g.lineWidth = 20; g.strokeRect(0, 0, 700, 300); g.fillStyle = '#f0f0f0'; g.font = '48px "Lilita One"'; g.fillText('NÃO DURMA!', 210, 110); g.font = '36px "Lilita One"'; g.fillText('2 + 2 = 4      5 x 3 = 15', 150, 200); }) }));
  bb.position.set(0, 3.6, -7.88); scene.add(bb);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.6, 32), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 22); g.moveTo(64, 64); g.lineTo(92, 64); g.stroke(); }) }));
  clock.position.set(5.5, 5.6, -7.88); scene.add(clock);
  const desks = [], kids = [];
  let k = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = -4 + c * 4, z = -3 + r * 3.5;
    const d = new THREE.Group(); d.position.set(x, 0, z); scene.add(d);
    box(1.8, 0.12, 1.2, 0xe0b24a, 0, 1.45, 0, d); box(1.6, 1.4, 0.1, 0x37474f, 0, 0.7, 0.5, d);
    box(1.2, 0.1, 1.0, 0x2e6fd1, 0, 0.9, 1.4, d); for (const [a, b] of [[-0.5, 1.0], [0.5, 1.0], [-0.5, 1.8], [0.5, 1.8]]) box(0.08, 0.9, 0.08, 0x333333, a, 0.45, b, d);
    desks.push(d);
    const isNarr = r === 1 && c === 1;
    const ch = isNarr ? CAST.narrator() : CAST.kid(k++);
    ch.root.position.set(x, 0.9, z + 1.4); ch.root.rotation.y = Math.PI; ch.pose('sitdesk');
    scene.add(ch.root); kids.push(ch);
  }
  const teacher = CAST.teacher(); teacher.root.position.set(-2, 0, -6.2); scene.add(teacher.root);
  return { scene, kids, narrator: kids[4], teacher, desks };
}

export function buildBakery() {
  const S = buildStreet(true);
  const { scene } = S;
  // bakery facade replaces a house in front of camera area x=0 side -1
  S.trees.forEach(t => { if (Math.abs(t.position.x) < 12 && t.position.z < 0) t.visible = false; });
  S.houses.forEach(h => { if (Math.abs(h.position.x) < 1 && h.position.z < 0) h.visible = false; });
  const bk = new THREE.Group(); bk.position.set(0, 0, -9.2); scene.add(bk);
  box(10, 5, 0.4, 0xf7e7c6, 0, 2.5, -0.3, bk);
  box(10.4, 0.5, 1.6, 0xc0392b, 0, 4.0, 0.5, bk);
  for (let i = 0; i < 8; i++) box(1.3, 0.12, 1.6, i % 2 ? 0xffffff : 0xc0392b, -4.55 + i * 1.3, 3.72, 0.5, bk);
  const sign = textPlane('PADARIA 24 HORAS', 7, 1.2, { bg: '#7b3f1d', fg: '#ffe08a', size: 0.75, emissive: true }); sign.position.set(0, 4.75, 0.02); bk.add(sign);
  const glass = box(6, 2.6, 0.1, new THREE.MeshStandardMaterial({ color: 0xffd99a, emissive: 0xffb760, emissiveIntensity: 1.4 }), -1, 1.6, -0.08, bk);
  for (let i = 0; i < 6; i++) { const b = box(0.7, 0.35, 0.35, 0xd49a4a, -3.2 + i * 0.85, 1.1, 0.05, bk); }
  box(1.6, 2.8, 0.12, 0x6b3a1e, 3.6, 1.4, -0.05, bk);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.6, 32), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 6; g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(64, 64); g.lineTo(96, 64); g.moveTo(64, 64); g.lineTo(64, 18); g.stroke(); }) }));
  clock.position.set(3.6, 3.3, 0.05); bk.add(clock);
  const l = new THREE.PointLight(0xffb760, 40, 14, 1.4); l.position.set(-1, 2.5, -6.5); scene.add(l);
  const line = [];
  for (let i = 0; i < 6; i++) { const a = CAST.adult(i); a.root.position.set(-1 + i * 1.6, 0.2, -5.2); a.root.rotation.y = -Math.PI / 2 + 0.2; scene.add(a.root); line.push(a); }
  return { ...S, line, bakery: bk };
}

export function buildKitchen() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0c1c);
  scene.add(new THREE.HemisphereLight(0x6070b0, 0x2a2018, 1.0));
  const lamp = new THREE.PointLight(0xffc27a, 25, 12, 1.3); lamp.position.set(0, 4.2, 0); lamp.castShadow = true; scene.add(lamp);
  box(12, 0.2, 12, 0xd9d0c0, 0, -0.1, 0, scene);
  for (let x = -6; x < 6; x += 1.5) for (let z = -6; z < 6; z += 1.5) if (((x + z) / 1.5) % 2 === 0) box(1.5, 0.01, 1.5, 0xb03a2e, x + 0.75, 0.01, z + 0.75, scene);
  box(12, 6, 0.2, 0xe6d9b8, 0, 3, -6, scene);
  box(8, 1.4, 1.2, 0x6aa89a, 0, 0.7, -5.2, scene); box(8.2, 0.12, 1.3, 0xf0f0f0, 0, 1.45, -5.2, scene);
  const shade = cyl(0.3, 0.8, 0.6, new THREE.MeshStandardMaterial({ color: 0xc0392b, emissive: 0xff8040, emissiveIntensity: 0.5 }), 0, 4.6, 0, scene);
  const table = new THREE.Group(); scene.add(table);
  box(3.4, 0.15, 2.2, 0xffffff, 0, 1.55, 0, table); for (const [x, z] of [[-1.5, -0.9], [1.5, -0.9], [-1.5, 0.9], [1.5, 0.9]]) box(0.12, 1.5, 0.12, 0x6b4423, x, 0.75, z, table);
  // checker cloth
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2), new THREE.MeshStandardMaterial({ map: canvasTex(256, 160, (g) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) { g.fillStyle = (i + j) % 2 ? '#c0392b' : '#fff'; g.fillRect(i * 16, j * 16, 16, 16); } }) }));
  cloth.rotation.x = -Math.PI / 2; cloth.position.y = 1.635; table.add(cloth);
  const jar = (label, color, x) => {
    const g = new THREE.Group(); g.position.set(x, 1.64, -0.3); table.add(g);
    cyl(0.32, 0.32, 0.8, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.1 }), 0, 0.4, 0, g);
    cyl(0.3, 0.3, 0.55, color, 0, 0.3, 0, g); cyl(0.34, 0.34, 0.12, 0xb0b0b0, 0, 0.86, 0, g);
    const lb = textPlane(label, 0.62, 0.28, { bg: '#fffbe6', fg: '#3b2a1a', size: 0.7 }); lb.position.set(0, 0.45, 0.33); g.add(lb);
    return g;
  };
  const cafe = jar('CAFÉ', 0x3b2414, -0.6), cam = jar('CAMOMILA', 0xd8c25a, 0.6);
  const mug = new THREE.Group(); mug.position.set(0, 1.64, 0.55); table.add(mug);
  cyl(0.18, 0.16, 0.35, 0xffffff, 0, 0.175, 0, mug); const liquid = cyl(0.16, 0.16, 0.02, 0xd8c25a, 0, 0.33, 0, mug);
  const narrator = CAST.narrator(); narrator.root.position.set(0, 0, 1.6); narrator.root.rotation.y = Math.PI; scene.add(narrator.root);
  return { scene, cafe, cam, mug, liquid, narrator, table };
}

export function buildPorch() {
  const scene = new THREE.Scene(); lightDay(scene); addClouds(scene);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M(0x6dbb4f)); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
  const h = makeHouse({ wall: 0xfde9c9, door: 0x8e5a2b }); h.position.set(0, 0, -6); scene.add(h);
  box(9, 0.3, 3, 0xa07850, 0, 0.15, -1.2, scene);
  const rock = (x) => { const g = new THREE.Group(); g.position.set(x, 0.3, -1.2); scene.add(g); box(1.1, 0.12, 1.0, 0x8b5a2b, 0, 1.0, 0, g); box(1.1, 1.3, 0.12, 0x8b5a2b, 0, 1.6, -0.45, g); for (const [a, b] of [[-0.45, -0.4], [0.45, -0.4], [-0.45, 0.4], [0.45, 0.4]]) box(0.1, 1.0, 0.1, 0x8b5a2b, a, 0.5, b, g); const c = cyl(0.6, 0.6, 0.08, 0x8b5a2b, 0, 0.0, 0, g); c.rotation.z = Math.PI / 2; c.scale.set(1, 1, 1); return g; };
  const c1 = rock(-1.0), c2 = rock(1.0);
  const pillow = box(0.8, 0.22, 0.6, 0xffffff, 0, 1.2, 0.05, c2);
  const juca = CAST.juca(); juca.root.position.set(-1.0, 1.25, -1.0); juca.pose('sit'); scene.add(juca.root);
  const f = makeFence(12); f.position.set(0, 0, 2.5); scene.add(f);
  const t = makeTree(1.1); t.position.set(-7, 0, -2); scene.add(t);
  return { scene, juca, chair: c2, pillow };
}

export function buildPosterWall() {
  const scene = new THREE.Scene(); lightDay(scene);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M(0x6dbb4f)); grass.rotation.x = -Math.PI / 2; scene.add(grass);
  box(12, 4, 0.5, 0xe8dcc6, 0, 2, -1, scene);
  const poster = (name, x, rot) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.1), new THREE.MeshStandardMaterial({ map: canvasTex(320, 420, (g) => {
      g.fillStyle = '#fffdf3'; g.fillRect(0, 0, 320, 420); g.fillStyle = '#c0392b'; g.fillRect(0, 0, 320, 80);
      g.fillStyle = '#fff'; g.font = '44px "Lilita One"'; g.textAlign = 'center'; g.fillText('SUMIU', 160, 58);
      g.fillStyle = '#f5c518'; g.fillRect(85, 110, 150, 150); g.fillStyle = '#111'; g.beginPath(); g.arc(130, 170, 10, 0, 7); g.arc(190, 170, 10, 0, 7); g.fill(); g.fillRect(135, 215, 50, 7);
      g.fillStyle = '#222'; g.font = '40px "Lilita One"'; g.fillText(name, 160, 315); g.font = '24px "Lilita One"'; g.fillText('DORMIU E NÃO VOLTOU', 160, 370);
    }) }));
    p.position.set(x, 2.2, -0.74); p.rotation.z = rot; scene.add(p); return p;
  };
  const posters = [poster('TIAGO', -3.6, 0.04), poster('ANA', -0.9, -0.05), poster('BIA', 1.0, 0.03)];
  return { scene, posters };
}

export function buildStreetCreature() {
  const S = buildStreet(true);
  S.trees.forEach(t => { if (Math.abs(t.position.x) < 8 && t.position.z < 0) t.visible = false; });
  const c = makeCreature(); S.scene.add(c.root);
  const l = new THREE.PointLight(0x9fb4ff, 25, 14, 1.2); l.position.set(3, 8, -3); S.scene.add(l);
  return { ...S, creature: c };
}
