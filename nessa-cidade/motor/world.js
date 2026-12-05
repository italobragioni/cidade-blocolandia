import * as THREE from 'three';

// ---------- helpers ----------
export const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, metalness: 0, ...o });
export function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'number' ? M(mat) : mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
export function cyl(rt, rb, h, mat, x = 0, y = 0, z = 0, parent, seg = 16) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof mat === 'number' ? M(mat) : mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function textPlane(text, w, h, { bg = '#fff', fg = '#c00', font = 'Lilita One', size = 0.6, emissive = false, lines } = {}) {
  const pw = 512, ph = Math.round(512 * h / w);
  const tex = canvasTex(pw, ph, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, pw, ph); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const L = lines || [text];
    const fs = ph * size / L.length;
    g.font = `${fs}px "${font}"`;
    L.forEach((t, i) => g.fillText(t, pw / 2, ph / 2 + (i - (L.length - 1) / 2) * fs * 1.1));
  });
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: !bg, roughness: 0.9 });
  if (emissive) { mat.emissive = new THREE.Color(0xffffff); mat.emissiveMap = tex; mat.emissiveIntensity = 0.6; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  return m;
}

// ---------- faces ----------
const faceCache = {};
export function faceTex(kind) {
  if (faceCache[kind]) return faceCache[kind];
  const t = canvasTex(256, 256, (g) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    const eye = (x, y, r = 16) => { g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, y, r * 0.75, r, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, y - 6, r * 0.28, 0, 7); g.fill(); };
    const line = (pts, w = 9, c = '#111') => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
    const curve = (x1, y1, cx, cy, x2, y2, w = 9, c = '#111') => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); g.stroke(); };
    switch (kind) {
      case 'smile': eye(88, 105); eye(168, 105); curve(80, 165, 128, 215, 176, 165); break;
      case 'neutral': eye(88, 105); eye(168, 105); line([[100, 180], [156, 180]]); break;
      case 'scared':
        g.fillStyle = '#fff'; g.beginPath(); g.arc(88, 105, 30, 0, 7); g.arc(168, 105, 30, 0, 7); g.fill();
        g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.arc(88, 105, 30, 0, 7); g.stroke(); g.beginPath(); g.arc(168, 105, 30, 0, 7); g.stroke();
        g.fillStyle = '#111'; g.beginPath(); g.arc(88, 108, 9, 0, 7); g.arc(168, 108, 9, 0, 7); g.fill();
        g.beginPath(); g.ellipse(128, 190, 18, 24, 0, 0, 7); g.fill();
        line([[55, 60], [105, 72]], 7); line([[201, 60], [151, 72]], 7); break;
      case 'sad': eye(88, 110, 14); eye(168, 110, 14); curve(92, 195, 128, 165, 164, 195); line([[62, 78], [108, 92]], 7); line([[194, 78], [148, 92]], 7);
        g.fillStyle = '#6cf'; g.beginPath(); g.ellipse(80, 145, 7, 12, 0, 0, 7); g.fill(); break;
      case 'tired': // mom with dark circles
        g.fillStyle = 'rgba(90,40,90,0.55)'; g.beginPath(); g.ellipse(88, 128, 34, 18, 0, 0, 7); g.ellipse(168, 128, 34, 18, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(90,40,90,0.35)'; g.beginPath(); g.ellipse(88, 140, 30, 16, 0, 0, 7); g.ellipse(168, 140, 30, 16, 0, 0, 7); g.fill();
        eye(88, 105, 15); eye(168, 105, 15); line([[64, 92], [112, 98]], 6); line([[192, 92], [144, 98]], 6); line([[104, 185], [152, 185]], 8); break;
      case 'sleepy': curve(66, 108, 88, 124, 110, 108); curve(146, 108, 168, 124, 190, 108); line([[108, 182], [148, 182]]); break;
      case 'asleep': curve(66, 112, 88, 124, 110, 112); curve(146, 112, 168, 124, 190, 112); g.fillStyle = '#111'; g.beginPath(); g.ellipse(128, 185, 10, 12, 0, 0, 7); g.fill(); break;
      case 'old': eye(88, 105, 12); eye(168, 105, 12); line([[60, 82], [112, 86]], 10, '#ddd'); line([[196, 82], [144, 86]], 10, '#ddd');
        g.fillStyle = '#e6e6e6'; g.beginPath(); g.ellipse(100, 160, 34, 14, 0.25, 0, 7); g.ellipse(156, 160, 34, 14, -0.25, 0, 7); g.fill(); line([[110, 195], [146, 195]], 7); break;
      case 'oldsad': eye(88, 110, 11); eye(168, 110, 11); line([[60, 92], [110, 82]], 10, '#ddd'); line([[196, 92], [146, 82]], 10, '#ddd');
        g.fillStyle = '#e6e6e6'; g.beginPath(); g.ellipse(100, 160, 34, 14, 0.25, 0, 7); g.ellipse(156, 160, 34, 14, -0.25, 0, 7); g.fill(); curve(110, 200, 128, 188, 146, 200, 7); break;
      case 'glasses': g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 10; for (const x of [84, 172]) { g.beginPath(); g.arc(x, 105, 34, 0, 7); g.fill(); g.stroke(); }
        g.beginPath(); g.moveTo(118, 105); g.lineTo(138, 105); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(84, 108, 7, 0, 7); g.arc(172, 108, 7, 0, 7); g.fill(); curve(96, 180, 128, 200, 160, 180); break;
      case 'laugh': curve(66, 108, 88, 90, 110, 108); curve(146, 108, 168, 90, 190, 108); g.fillStyle = '#5a0f12'; g.beginPath(); g.moveTo(78, 160); g.quadraticCurveTo(128, 240, 178, 160); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(90, 160, 76, 12); break;
      case 'sadsmile': eye(88, 110, 13); eye(168, 110, 13); line([[62, 92], [108, 84]], 7); line([[194, 92], [148, 84]], 7); curve(98, 178, 128, 196, 158, 178, 7); break;
      case 'shout': line([[60, 72], [110, 92]], 9); line([[196, 72], [146, 92]], 9); eye(88, 112, 14); eye(168, 112, 14); g.fillStyle = '#3a0508'; g.beginPath(); g.ellipse(128, 190, 40, 36, 0, 0, 7); g.fill(); g.fillStyle = '#e44'; g.beginPath(); g.ellipse(128, 208, 22, 12, 0, 0, 7); g.fill(); break;
      case 'determined': eye(88, 110, 14); eye(168, 110, 14); line([[62, 86], [110, 96]], 8); line([[194, 86], [146, 96]], 8); line([[104, 186], [152, 186]], 8); break;
      case 'cry': curve(66, 112, 88, 100, 110, 112); curve(146, 112, 168, 100, 190, 112); curve(96, 196, 128, 168, 160, 196); g.fillStyle = '#6cf'; for (const x of [80, 176]) { g.beginPath(); g.ellipse(x, 140, 8, 14, 0, 0, 7); g.ellipse(x + 2, 172, 7, 12, 0, 0, 7); g.fill(); } break;
      case 'grandma': g.strokeStyle = '#555'; g.lineWidth = 6; for (const x of [88, 168]) { g.beginPath(); g.arc(x, 108, 26, 0, 7); g.stroke(); } eye(88, 108, 10); eye(168, 108, 10); curve(102, 192, 128, 176, 154, 192, 7); g.fillStyle = '#6cf'; g.beginPath(); g.ellipse(80, 150, 6, 11, 0, 0, 7); g.fill(); break;
      case 'angry': eye(88, 112, 14); eye(168, 112, 14); line([[60, 76], [112, 96]], 9); line([[196, 76], [144, 96]], 9); curve(96, 196, 128, 176, 160, 196); break;
    }
  });
  faceCache[kind] = t; return t;
}

// ---------- characters ----------
// Original blocky characters. Facing +z. Origin at feet.
export function makeChar({ shirt = 0xd33, pants = 0x223, skin = 0xf5c518, hair = 0x3a2412, hairStyle = 'short', face = 'neutral', scale = 1, extra } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const legL = new THREE.Group(), legR = new THREE.Group();
  legL.position.set(-0.25, 1.0, 0); legR.position.set(0.25, 1.0, 0);
  box(0.48, 1.0, 0.5, pants, 0, -0.5, 0, legL); box(0.48, 1.0, 0.5, pants, 0, -0.5, 0, legR);
  box(0.5, 0.12, 0.55, 0x222222, 0, -0.95, 0.02, legL); box(0.5, 0.12, 0.55, 0x222222, 0, -0.95, 0.02, legR);
  body.add(legL, legR);
  const torso = box(1.0, 1.0, 0.5, shirt, 0, 1.5, 0, body);
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.75, 1.95, 0); armR.position.set(0.75, 1.95, 0);
  box(0.48, 1.0, 0.5, shirt, 0, -0.35, 0, armL); box(0.48, 1.0, 0.5, shirt, 0, -0.35, 0, armR);
  box(0.46, 0.25, 0.48, skin, 0, -0.95, 0, armL); box(0.46, 0.25, 0.48, skin, 0, -0.95, 0, armR);
  body.add(armL, armR);
  const head = new THREE.Group(); head.position.set(0, 2.0, 0); body.add(head);
  const skull = cyl(0.42, 0.42, 0.78, skin, 0, 0.42, 0, head, 24); skull.scale.set(1.12, 1, 1);
  box(0.36, 0.1, 0.36, skin, 0, 0.02, 0, head);
  const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.MeshStandardMaterial({ map: faceTex(face), transparent: true, roughness: 0.9 }));
  facePlane.position.set(0, 0.42, 0.475); head.add(facePlane);
  const hm = M(hair);
  if (hairStyle === 'short') { box(0.98, 0.25, 0.98, hm, 0, 0.88, -0.02, head); box(0.98, 0.45, 0.25, hm, 0, 0.7, -0.38, head); }
  if (hairStyle === 'spiky') { box(0.98, 0.25, 0.98, hm, 0, 0.88, -0.02, head); for (let i = 0; i < 5; i++) { const s = box(0.22, 0.4, 0.22, hm, -0.4 + i * 0.2, 1.05, 0.1 - (i % 2) * 0.25, head); s.rotation.z = (i - 2) * 0.25; } }
  if (hairStyle === 'long') { box(1.02, 0.28, 1.0, hm, 0, 0.9, -0.02, head); box(1.02, 1.1, 0.3, hm, 0, 0.45, -0.38, head); box(0.18, 0.9, 0.7, hm, -0.5, 0.5, -0.1, head); box(0.18, 0.9, 0.7, hm, 0.5, 0.5, -0.1, head); }
  if (hairStyle === 'bun') { box(1.0, 0.26, 1.0, hm, 0, 0.88, -0.02, head); const b = cyl(0.25, 0.25, 0.3, hm, 0, 1.12, -0.25, head); }
  if (hairStyle === 'bald') { box(0.18, 0.3, 0.7, hm, -0.5, 0.5, -0.1, head); box(0.18, 0.3, 0.7, hm, 0.5, 0.5, -0.1, head); box(1.0, 0.3, 0.2, hm, 0, 0.5, -0.45, head); }
  if (hairStyle === 'cap') { box(0.98, 0.3, 0.98, hm, 0, 0.92, 0, head); box(0.98, 0.06, 0.45, hm, 0, 0.8, 0.6, head); }
  root.scale.setScalar(scale);
  const ch = { root, body, head, armL, armR, legL, legR, facePlane, torso };
  ch.setFace = (k) => { facePlane.material.map = faceTex(k); facePlane.material.needsUpdate = true; };
  ch.pose = (name, t = 0) => {
    // reset
    for (const p of [armL, armR, legL, legR, head, body]) p.rotation.set(0, 0, 0);
    body.position.set(0, 0, 0);
    const s = Math.sin(t * 7);
    if (name === 'idle') { body.position.y = Math.sin(t * 2) * 0.02; armL.rotation.z = 0.05; armR.rotation.z = -0.05; head.rotation.y = Math.sin(t * 0.7) * 0.08; }
    if (name === 'walk') { legL.rotation.x = s * 0.6; legR.rotation.x = -s * 0.6; armL.rotation.x = -s * 0.6; armR.rotation.x = s * 0.6; body.position.y = Math.abs(Math.cos(t * 7)) * 0.06; }
    if (name === 'sit') { legL.rotation.x = -Math.PI / 2; legR.rotation.x = -Math.PI / 2; body.position.y = -0.95; body.position.z = 0; armL.rotation.x = -0.5; armR.rotation.x = -0.5; head.rotation.y = Math.sin(t * 0.7) * 0.06; }
    if (name === 'sitdesk') { legL.rotation.x = -Math.PI / 2; legR.rotation.x = -Math.PI / 2; body.position.y = -0.95; armL.rotation.x = -1.3; armR.rotation.x = -1.3; }
    if (name === 'sleepdesk') { legL.rotation.x = -Math.PI / 2; legR.rotation.x = -Math.PI / 2; body.position.y = -0.95; armL.rotation.x = -1.5; armR.rotation.x = -1.5; armL.rotation.z = -0.5; armR.rotation.z = 0.5; head.rotation.x = 0.9 + Math.sin(t * 1.5) * 0.03; }
    if (name === 'lying') { root.rotation.x = -Math.PI / 2; }
    if (name === 'shake') { armL.rotation.x = -1.4; armR.rotation.x = -1.4; body.rotation.z = Math.sin(t * 30) * 0.03; }
    if (name === 'broom') { armR.rotation.x = -0.9; armL.rotation.x = -0.6; armL.rotation.z = 0.2; body.position.y = Math.sin(t * 2) * 0.02; }
    if (name === 'sitbroom') { legL.rotation.x = -Math.PI / 2; legR.rotation.x = -Math.PI / 2; body.position.y = -0.95; armR.rotation.x = -0.9; armL.rotation.x = -0.7; armL.rotation.z = 0.2; head.rotation.y = Math.sin(t * 0.5) * 0.1; }
    if (name === 'sleepchair') { legL.rotation.x = -Math.PI / 2; legR.rotation.x = -Math.PI / 2; body.position.y = -0.95; armL.rotation.x = -0.4; armR.rotation.x = -0.4; head.rotation.z = 0.45; head.rotation.x = 0.2; }
    if (name === 'drink') { armR.rotation.x = -2.2; armR.rotation.z = 0.35; head.rotation.x = -0.15; }
    if (name === 'hug') { armL.rotation.x = -1.4; armR.rotation.x = -1.4; armL.rotation.z = 0.5; armR.rotation.z = -0.5; }
    if (name === 'look') { head.rotation.y = 0.6; }
    if (name === 'scared') { armL.rotation.x = -2.6; armR.rotation.x = -2.6; armL.rotation.z = -0.3; armR.rotation.z = 0.3; body.rotation.z = Math.sin(t * 40) * 0.01; }
    if (name === 'kneel') { legL.rotation.x = Math.PI / 2; legR.rotation.x = Math.PI / 2; body.position.y = -0.95; armL.rotation.x = -0.3; armR.rotation.x = -0.3; head.rotation.x = 0.25; }
    if (name === 'reach') { armL.rotation.x = -1.5; armR.rotation.x = -1.5; body.rotation.x = 0.1; }
    if (name === 'run') { const r = Math.sin(t * 13); legL.rotation.x = r * 0.9; legR.rotation.x = -r * 0.9; armL.rotation.x = -r * 0.9; armR.rotation.x = r * 0.9; body.position.y = Math.abs(Math.cos(t * 13)) * 0.12; body.rotation.x = 0.15; }
    if (name === 'shoutpose') { armL.rotation.x = -0.3; armR.rotation.x = -0.3; armL.rotation.z = 0.5; armR.rotation.z = -0.5; body.rotation.x = -0.1; head.rotation.x = -0.15; body.rotation.z = Math.sin(t * 35) * 0.015; }
    if (name === 'sing') { legL.rotation.x = -Math.PI / 2; legR.rotation.x = -Math.PI / 2; body.position.y = -0.95; armL.rotation.x = -0.6; armR.rotation.x = -0.6; head.rotation.z = Math.sin(t * 1.6) * 0.12; body.rotation.z = Math.sin(t * 1.6) * 0.04; }
  };
  ch.pose('idle');
  if (extra) extra(ch);
  return ch;
}

export function makeBroom() {
  const g = new THREE.Group();
  cyl(0.05, 0.05, 2.4, 0x8b5a2b, 0, 1.2, 0, g);
  const b = box(0.6, 0.45, 0.2, 0xd9b56a, 0, 0.12, 0, g);
  return g;
}

// The creature: very tall, thin, no face — only a mouth and closed eyes.
export function makeCreature() {
  const root = new THREE.Group();
  const dark = M(0x15121a, { roughness: 0.6 });
  const body = new THREE.Group(); root.add(body);
  const legs = [];
  for (const sx of [-0.35, 0.35]) {
    const l = new THREE.Group(); l.position.set(sx, 4.2, 0);
    const a = cyl(0.12, 0.09, 2.2, dark, 0, -1.1, 0, l); const k = cyl(0.09, 0.07, 2.1, dark, 0, -3.1, 0.05, l);
    body.add(l); legs.push(l);
  }
  const torso = cyl(0.5, 0.28, 2.6, dark, 0, 5.5, 0, body);
  torso.scale.z = 0.6;
  // ribs
  for (let i = 0; i < 4; i++) box(0.7 - i * 0.08, 0.05, 0.05, M(0x3a3340), 0, 5.6 + i * 0.3, 0.3, body);
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sx * 0.55, 6.6, 0);
    cyl(0.08, 0.06, 2.6, dark, 0, -1.3, 0, a); cyl(0.06, 0.05, 2.4, dark, 0, -3.7, 0.1, a);
    for (let f = 0; f < 4; f++) { const fi = cyl(0.025, 0.01, 0.9, dark, (f - 1.5) * 0.06, -5.3, 0.1, a); fi.rotation.z = (f - 1.5) * 0.12; }
    a.rotation.z = sx * 0.12; body.add(a); arms.push(a);
  }
  cyl(0.16, 0.2, 0.9, dark, 0, 6.95, 0, body);
  const head = new THREE.Group(); head.position.set(0, 7.2, 0); body.add(head);
  cyl(0.14, 0.16, 0.5, dark, 0, -0.05, 0, head);
  const skull = cyl(0.5, 0.42, 1.4, dark, 0, 0.6, 0, head, 20); skull.scale.z = 0.85;
  const tex = canvasTex(256, 512, (g) => {
    g.lineCap = 'round';
    // closed eyes
    g.strokeStyle = '#e8e0d0'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(52, 130); g.quadraticCurveTo(85, 152, 116, 130); g.stroke();
    g.beginPath(); g.moveTo(140, 130); g.quadraticCurveTo(171, 152, 204, 130); g.stroke();
    // lashes
    for (const cx of [84, 172]) for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(cx + i * 12, 142); g.lineTo(cx + i * 15, 158); g.stroke(); }
    // mouth
    g.fillStyle = '#3a0508'; g.beginPath(); g.ellipse(128, 330, 95, 70, 0, 0, 7); g.fill();
    g.fillStyle = '#f3ecd8';
    for (let i = 0; i < 9; i++) { const x = 45 + i * 20.5; g.beginPath(); g.moveTo(x, 275 + Math.abs(i - 4) * 4); g.lineTo(x + 10, 312); g.lineTo(x + 20, 275 + Math.abs(i - 4) * 4); g.fill(); }
    for (let i = 0; i < 8; i++) { const x = 55 + i * 20; g.beginPath(); g.moveTo(x, 390 - Math.abs(i - 3.5) * 4); g.lineTo(x + 10, 352); g.lineTo(x + 20, 390 - Math.abs(i - 3.5) * 4); g.fill(); }
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.6), new THREE.MeshStandardMaterial({ map: tex, transparent: true, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.25 }));
  face.position.set(0, 0.6, 0.37); head.add(face);
  const cr = { root, body, head, arms, legs, face };
  cr.pose = (name, t = 0) => {
    body.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0);
    arms[0].rotation.set(0, 0, -0.12); arms[1].rotation.set(0, 0, 0.12);
    legs[0].rotation.set(0, 0, 0); legs[1].rotation.set(0, 0, 0);
    body.rotation.z = Math.sin(t * 0.9) * 0.03; head.rotation.z = Math.sin(t * 0.7 + 1) * 0.12; head.rotation.x = 0.25;
    if (name === 'reach') { arms[1].rotation.x = -1.1 - Math.sin(t) * 0.1; arms[0].rotation.x = -0.6; body.rotation.x = 0.15; }
    if (name === 'knock') { arms[1].rotation.x = -1.3 + Math.max(0, Math.sin(t * 9)) * 0.25; body.rotation.x = 0.2; }
    if (name === 'walk') { const s = Math.sin(t * 3); legs[0].rotation.x = s * 0.3; legs[1].rotation.x = -s * 0.3; arms[0].rotation.x = -s * 0.2; arms[1].rotation.x = s * 0.2; }
    if (name === 'sing') { head.rotation.z = Math.sin(t * 1.6) * 0.25; body.rotation.z = Math.sin(t * 1.6) * 0.06; head.rotation.x = 0.4; }
  };
  cr.pose('idle');
  return cr;
}

// ---------- props ----------
export function makeHouse({ wall = 0xf4f1ea, roof = 0xb8432f, door = 0x2f6fb5, trim = 0xffffff, night = false, w = 8, d = 7 } = {}) {
  const g = new THREE.Group();
  box(w, 4.2, d, wall, 0, 2.1, 0, g);
  // roof
  const rm = M(roof, { roughness: 0.7 });
  const slope = Math.hypot(d / 2 + 0.6, 2.4);
  const ang = Math.atan2(2.4, d / 2 + 0.6);
  const r1 = box(w + 0.8, 0.3, slope, rm, 0, 5.4, d / 4 + 0.15, g); r1.rotation.x = ang;
  const r2 = box(w + 0.8, 0.3, slope, rm, 0, 5.4, -d / 4 - 0.15, g); r2.rotation.x = -ang;
  // gable
  const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, 2.3); sh.lineTo(-d / 2, 0);
  for (const sx of [-w / 2 + 0.01, w / 2 - 0.01]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(sh), M(wall, { side: THREE.DoubleSide })); gm.rotation.y = Math.PI / 2; gm.position.set(sx, 4.2, 0); g.add(gm); }
  box(0.7, 1.6, 0.7, 0x9a3b2b, w / 4, 6.2, -d / 6, g); // chimney
  // door + windows on front (+z)
  box(1.3, 2.4, 0.15, door, 0, 1.2, d / 2 + 0.05, g);
  box(0.12, 0.12, 0.1, 0xd4af37, 0.4, 1.2, d / 2 + 0.15, g);
  box(1.7, 0.12, 0.6, trim, 0, 2.5, d / 2 + 0.25, g);
  const winMat = night ? new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 1.6 }) : M(0x9fd3ef, { roughness: 0.2, metalness: 0.1 });
  for (const sx of [-w / 3.2, w / 3.2]) {
    box(1.5, 1.4, 0.1, winMat, sx, 2.4, d / 2 + 0.05, g);
    box(1.8, 0.15, 0.25, trim, sx, 1.62, d / 2 + 0.1, g); box(1.8, 0.15, 0.2, trim, sx, 3.18, d / 2 + 0.1, g);
    box(0.08, 1.4, 0.15, trim, sx, 2.4, d / 2 + 0.12, g); box(1.5, 0.08, 0.15, trim, sx, 2.4, d / 2 + 0.12, g);
    box(0.35, 1.5, 0.08, door, sx - 1.0, 2.4, d / 2 + 0.08, g); box(0.35, 1.5, 0.08, door, sx + 1.0, 2.4, d / 2 + 0.08, g);
  }
  // porch steps
  box(2.2, 0.25, 1.0, 0x9a9a9a, 0, 0.12, d / 2 + 0.6, g);
  return g;
}

export function makeFence(len, color = 0xffffff) {
  const g = new THREE.Group();
  for (let x = 0; x <= len; x += 0.6) box(0.14, 1.0, 0.1, color, x - len / 2, 0.5, 0, g);
  box(len, 0.12, 0.08, color, 0, 0.75, -0.06, g); box(len, 0.12, 0.08, color, 0, 0.35, -0.06, g);
  return g;
}

export function makeTree(s = 1) {
  const g = new THREE.Group();
  cyl(0.25, 0.35, 2.5, 0x6b4423, 0, 1.25, 0, g);
  const lm = M(0x3f9b3a, { roughness: 0.9 });
  const sp = (r, x, y, z) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), lm); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
  sp(1.6, 0, 3.4, 0); sp(1.1, 0.9, 3.0, 0.3); sp(1.1, -0.8, 3.1, -0.2); sp(1.0, 0.1, 4.4, 0.1);
  g.scale.setScalar(s);
  return g;
}

export function makeBellPost(night) {
  const g = new THREE.Group();
  const pm = M(0x2b2b2b, { roughness: 0.5, metalness: 0.4 });
  cyl(0.12, 0.16, 6.5, pm, 0, 3.25, 0, g);
  box(1.8, 0.12, 0.12, pm, 0.8, 6.2, 0, g);
  // bell
  const bell = new THREE.Group(); bell.position.set(1.4, 6.1, 0); g.add(bell);
  const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.12 + 0.38 * Math.pow(t, 1.8), -t * 0.8)); }
  const bm = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), new THREE.MeshStandardMaterial({ color: 0xd9a930, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }));
  bm.castShadow = true; bell.add(bm);
  const clap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), pm); clap.position.y = -0.75; bell.add(clap);
  // lamp
  const lamp = box(0.5, 0.35, 0.5, night ? new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffd27a, emissiveIntensity: 2.5 }) : M(0xeeeeee), 0, 6.65, 0, g);
  g.userData.bell = bell;
  return g;
}

// ---------- lighting ----------
export function lightDay(scene) {
  scene.background = skyTex(false);
  scene.fog = new THREE.Fog(0xbfe3ff, 40, 140);
  const hemi = new THREE.HemisphereLight(0xdff1ff, 0x6b8f4e, 1.4); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.6); sun.position.set(18, 30, 14); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.far = 120; sun.shadow.bias = -0.0005; sun.shadow.radius = 4;
  scene.add(sun, sun.target);
}
export function lightNight(scene, { moon = true } = {}) {
  scene.background = skyTex(true);
  scene.fog = new THREE.Fog(0x0b1030, 18, 90);
  scene.add(new THREE.HemisphereLight(0x5a6aaa, 0x1a1a28, 1.3));
  const m = new THREE.DirectionalLight(0x9fb4ff, 0.9); m.position.set(-15, 30, 10); m.castShadow = true;
  m.shadow.mapSize.set(2048, 2048); const sc = m.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.far = 120; m.shadow.radius = 4;
  scene.add(m);
}
const skyCache = {};
export function skyTex(night) {
  const k = night ? 'n' : 'd'; if (skyCache[k]) return skyCache[k];
  const t = canvasTex(64, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (night) { gr.addColorStop(0, '#05061a'); gr.addColorStop(0.6, '#141a45'); gr.addColorStop(1, '#2a2d5e'); }
    else { gr.addColorStop(0, '#3d9be9'); gr.addColorStop(0.6, '#8cc9f5'); gr.addColorStop(1, '#d8efff'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  skyCache[k] = t; return t;
}
export function addMoon(scene, pos = [-30, 38, -60], r = 4) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 32), new THREE.MeshBasicMaterial({ color: 0xf6f2dc, fog: false }));
  m.position.set(...pos); scene.add(m);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.6, 32, 32), new THREE.MeshBasicMaterial({ color: 0x8090ff, transparent: true, opacity: 0.12, fog: false }));
  halo.position.copy(m.position); scene.add(halo);
  // stars
  const geo = new THREE.BufferGeometry(); const pts = [];
  for (let i = 0; i < 400; i++) { const a = Math.random() * Math.PI * 2, e = 0.15 + Math.random() * 1.2; pts.push(Math.cos(a) * 150 * Math.cos(e), 150 * Math.sin(e), Math.sin(a) * 150 * Math.cos(e)); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, fog: false })));
  return m;
}
export function addClouds(scene) {
  const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.35, fog: false });
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group(); const x = -80 + i * 22, y = 35 + (i % 3) * 6, z = -70 - (i % 2) * 20;
    for (let j = 0; j < 5; j++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(3 + Math.random() * 2.5, 2), cm); s.position.set(j * 3 - 6, Math.random() * 2, Math.random() * 2); g.add(s); }
    g.position.set(x, y, z); scene.add(g);
  }
}
