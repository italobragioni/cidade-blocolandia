import * as THREE from 'three';
import * as SETS from './sets.js';
import * as SETS2 from './sets2.js';
import * as SETS3 from './sets3.js';
import * as SETS4 from './sets4.js';
import * as SETS5 from './sets5.js';
import * as SETS6 from './sets6.js';
import * as SETS7 from './sets7.js';
import * as SETS8 from './sets8.js';
import * as SETS9 from './sets9.js';
import * as SETS10 from './sets10.js';
import * as SETS11 from './sets11.js';
import * as SETS12 from './sets12.js';
import * as SETS13 from './sets13.js';
import * as SETS14 from './sets14.js';
import * as SETS15 from './sets15.js';
import * as SETS16 from './sets16.js';
import * as SETS17 from './sets17.js';
import * as SETS18 from './sets18.js';
import * as SETS19 from './sets19.js';
import * as SETS20 from './sets20.js';
const Q = new URLSearchParams(location.search);
const { SHOTS } = await import(Q.get('shots') || './shots.js');
const W = 1080, H = 1920;
await document.fonts.load('64px "Lilita One"'); await document.fonts.load('64px "Lilita One"', 'ãçéêíóôú');
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setSize(W, H); r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
const out = document.createElement('canvas'); out.width = W; out.height = H; const g = out.getContext('2d');
document.body.appendChild(out);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 400);
const builders = { streetN: () => SETS.buildStreet(true), streetC: () => SETS.buildStreetCreature(), bedroom: () => SETS.buildBedroom(false), bedroomDay: () => SETS.buildBedroom(true), bakery: () => SETS.buildBakery(), class: () => SETS.buildClassroom(), kitchen: () => SETS.buildKitchen(), porch: () => SETS.buildPorch(), posters: () => SETS.buildPosterWall(), ...SETS2.BUILDERS, ...SETS3.BUILDERS, ...SETS4.BUILDERS, ...SETS5.BUILDERS, ...SETS6.BUILDERS, ...SETS7.BUILDERS, ...SETS8.BUILDERS, ...SETS9.BUILDERS, ...SETS10.BUILDERS, ...SETS11.BUILDERS, ...SETS12.BUILDERS, ...SETS13.BUILDERS, ...SETS14.BUILDERS, ...SETS15.BUILDERS, ...SETS16.BUILDERS, ...SETS17.BUILDERS, ...SETS18.BUILDERS, ...SETS19.BUILDERS, ...SETS20.BUILDERS };
const cache = {};
const getSet = (k) => cache[k] || (cache[k] = builders[k]());
function caption(text) {
  if (!text) return;
  const fs = 66; g.font = `${fs}px "Lilita One"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const y = H * 0.635, x = W / 2;
  g.lineJoin = 'round';
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 16; g.strokeText(text, x + 4, y + 6); g.fillText(text, x + 4, y + 6);
  g.strokeStyle = '#000'; g.lineWidth = 14; g.strokeText(text, x, y);
  g.fillStyle = '#fff'; g.fillText(text, x, y);
}
const fill = new THREE.PointLight(0xffe8d0, 0, 12, 1.5);
const FILL = { salaFlash: 1.2, salaProf: 1.5, escada: 2, salaLareira: 1.5, telhado: 3, terreno: 4, quartoPes: 4, quartoVoz: 5, cantina: 1.5, onibus: 1.2, cozinhaDente: 5, quintal: 4, salaNatal: 4, salaJantar: 1.5, entrada: 2.5, banheiro: 2.5, quartoArm: 6, salaChamada: 1.5, padaria: 2, quartoF: 6, dogN: 6, dogD: 1, pound: 6, petition: 1.5, posters4: 0.5, angelStreet: 0.5, sorveteria: 0.5, homeBed: 7, pool: 0.5, liliStuff: 5, river: 0.8, nursery2: 2, sewing: 1.5, bedroomPai: 7, kitchenFam: 5, dads: 0.5, cemetery: 3, living: 2, festa: 1.5, mirror: 3, hospital: 2, streetD: 0.5, dawn: 2, bedroom: 7, kitchen: 5, streetN: 3, streetC: 2, bakery: 3, class: 1.5, bedroomDay: 1.5, porch: 1, posters: 0.5 };
window.frame = (i, t, u, text, fade = 0) => {
  const sh = SHOTS[i]; const S = getSet(sh.set);
  const fd = sh.run(S, t, u, cam) || 0; fade = Math.max(fade, fd);
  S.scene.add(fill); fill.position.copy(cam.position); fill.position.y += 0.4; fill.intensity = FILL[sh.set] ?? 2;
  r.render(S.scene, cam);
  g.drawImage(r.domElement, 0, 0);
  // vignette
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (fade > 0) { g.fillStyle = `rgba(0,0,0,${fade})`; g.fillRect(0, 0, W, H); }
  caption(text);
  return out.toDataURL('image/jpeg', 0.92);
};
window.nShots = SHOTS.length;
window.ready = true;
