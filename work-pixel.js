/* =====================================================================
   MY WORK, PIXEL EDITION: the same 3D road trip (sketch "Idea 2"), drawn in the landing's language.
   The scene renders at a fraction of screen resolution, then a dither pass snaps every pixel to a few
   colour levels, so the 3D world reads as chunky, electronic pixel art, like the field above it.
   No button: as the section scrolls up into view Riff rises in from the bottom, then flies his saucer
   along a curved path through space, and each project unfolds like a card as he reaches it.
   After the last card he lands on the sand planet ahead, and the About section (about.js) takes over.
   Scroll drives the flight. Click a project (in 3D or in the caption) to open it.
   Three.js comes from a CDN. Without WebGL, or with reduced motion, the section shows plain cards.
   ===================================================================== */
(async () => {
'use strict';

/* ---------- Projects: put each case study's link in url (and an optional cover image path in image) ---------- */
// line: Riff's hello at each stop. desc: what the project is, said right after (placeholder text: replace it with the real summary)
const PROJECTS = [
  { id: 'multibagg',   title: 'Multibagg',   url: 'projects/multibagg.html', image: '', colors: ['#3b6dff', '#8a46ff'], line: `first stop: multibagg. she worked here!`,
    desc: `an ai stock research platform with iris, a chatbot you can just ask. she was the only designer, from brand to final screens.` },
  { id: 'elevator',    title: 'Elevator',    url: 'projects/elevator.html', image: '', colors: ['#ff8a3d', '#ff4f8b'], line: `stop two: elevator. going up?`,
    desc: `office lifts made people late and lost. she researched the ride and designed a system that assigns your lift as you walk in.` },
  { id: 'circularity', title: 'Circularity', url: 'projects/circularity.html', image: '', colors: ['#25b873', '#127a8c'], line: `stop three: circularity.`,
    desc: `re.wi.re for tata motors: a platform that gives scrapped vehicles' parts a second life, for sellers and admins.` },
  { id: 'forgetting',  title: 'Forgetting',  url: '', image: '', colors: ['#8a46ff', '#d158ff'], line: `last stop: forgetting.`,
    desc: `a project about memory: what we lose, what we keep, and how design can hold on to it. i'd say more but... i forgot.` },
];
const SOON = pr => `the ${pr.title.toLowerCase()} case study is on its way. check back soon!`;

const $ = id => document.getElementById(id);
const section = $('work');
if (!section) return;
const track = $('work-track'), stage = $('work-stage'), canvas = $('work-gl');
const pad2 = n => String(n).padStart(2, '0');
function openProject(i) {
  const pr = PROJECTS[i];
  if (pr.url) location.href = pr.url;
  else say(SOON(pr));
}

/* plain list: the fallback view, and what screen readers get alongside the 3D scene */
const list = $('work-list');
PROJECTS.forEach((pr, i) => {
  const li = document.createElement('li');
  const el = document.createElement(pr.url ? 'a' : 'div');
  if (pr.url) el.href = pr.url;
  el.className = 'work-card';
  el.style.setProperty('--c0', pr.colors[0]); el.style.setProperty('--c1', pr.colors[1]);
  el.innerHTML = `<span class="n">${pad2(i + 1)}</span><span class="t"></span><span class="go">${pr.url ? 'View project →' : 'Case study coming soon'}</span>`;
  el.querySelector('.t').textContent = pr.title;
  li.append(el); list.append(li);
});
const otherEl = $('other');
const flat = () => { section.classList.add('flat'); window.workOther = () => otherEl && otherEl.scrollIntoView(); };

/* the hand-off from the landing: the page scrolls normally, and as the pixel field slides up and away it
   goes soft (blurs) while a gradient carries its colours down into deep space */
const field = document.getElementById('gl'), blendEl = document.getElementById('work-blend');
function handoff() {
  const k = clamp(scrollY / innerHeight);
  document.body.classList.toggle('away', k > 0.6);
  blendEl?.style.setProperty('--k', smooth(0, 0.45, k).toFixed(3));
  if (field) field.style.filter = k > 0.01 ? `blur(${(k * k * 18).toFixed(1)}px) saturate(${(1 + k * 0.3).toFixed(2)})` : '';
  // its bottom edge dissolves too, so there's never a hard line where the field ends
  const m = k > 0.01 ? `linear-gradient(to bottom, #000 ${(100 - 55 * Math.sqrt(k)).toFixed(1)}%, transparent 100%)` : '';
  if (field) { field.style.maskImage = m; field.style.webkitMaskImage = m; }
}
addEventListener('scroll', handoff, { passive: true }); addEventListener('resize', handoff);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
handoff();

if (matchMedia('(prefers-reduced-motion: reduce)').matches) return flat();

let THREE, renderer;
try { THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'); } catch (e) { return flat(); }
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch (e) { return flat(); }
renderer.setClearColor(0x04040a, 1);
const wait = ms => new Promise(r => setTimeout(r, ms));
await Promise.race([Promise.all(['16px "Press Start 2P"', '8px "Press Start 2P"'].map(f => document.fonts.load(f))).catch(() => {}), wait(2500)]);
section.classList.add('live');

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutBack = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- scene ---------- */
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0822, 0.014);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 500);
scene.add(new THREE.HemisphereLight(0xd9c8ff, 0x24124f, 1.25));
const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(5, 9, 7); scene.add(sun);
// toon shading in three soft bands: the flat, painted look of the references
const ramp = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...o });
const facets = geo => { const g = geo.toNonIndexed(); g.computeVertexNormals(); return g; }; // flat faces: the low-poly look

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return t;
}
const pixTex = (w, h, draw) => canvasTex(w, h, (g, w, h) => { g.imageSmoothingEnabled = false; draw(g, w, h); });
// the sky: the landing's background (#04040a) with its glow colour (#1d1546) pooling in the middle
scene.background = canvasTex(64, 64, (g, w, h) => {
  const r = g.createRadialGradient(32, 36, 0, 32, 36, 40); r.addColorStop(0, '#24185a'); r.addColorStop(0.5, '#130e33'); r.addColorStop(1, '#04040a');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
  const top = g.createLinearGradient(0, 0, 0, h * 0.4); top.addColorStop(0, '#000'); top.addColorStop(1, 'rgba(0,0,0,0)'); // meets the blend above seamlessly
  g.fillStyle = top; g.fillRect(0, 0, w, h);
});
scene.background.magFilter = scene.background.minFilter = THREE.LinearFilter;
const glowTex = canvasTex(128, 128, (g, w, h) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
const sparkTex = pixTex(9, 9, g => { // a pixel ✦: a plus with a bright core, drawn cell by cell
  g.fillStyle = '#fff';
  for (const [x, y] of [[4, 0], [4, 1], [4, 2], [4, 3], [4, 5], [4, 6], [4, 7], [4, 8], [0, 4], [1, 4], [2, 4], [3, 4], [5, 4], [6, 4], [7, 4], [8, 4], [3, 3], [5, 3], [3, 5], [5, 5], [4, 4]]) g.fillRect(x, y, 1, 1);
});
function glow(color, size, opacity = 1, map = glowTex) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(size); return s;
}

/* ---------- the flight path ---------- */
const L = 160;
const path = new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) =>
  V(i ? Math.sin(i * 0.85) * 3.4 : 0, Math.sin(i * 0.6 + 1) * 1.1, -i * L / 11)));
function frameAt(u) {
  const p = path.getPointAt(u), t = path.getTangentAt(u);
  return { p, t, r: new THREE.Vector3().crossVectors(t, UP).normalize() };
}

/* ---------- space: just stars and planets, in pixels ---------- */
{
  const N = innerWidth < 700 ? 1200 : 2200, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    let x = (Math.random() - 0.5) * 160, y = (Math.random() - 0.35) * 90;
    if (Math.abs(x) < 6 && Math.abs(y) < 5) x += Math.sign(x || 1) * 8; // keep the flight lane clear
    pos.set([x, y, 30 - Math.random() * (L + 120)], i * 3);
    c.set(['#ffffff', '#3b6dff', '#8a46ff', '#d158ff', '#b9a8ff'][i % 5]); col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1, sizeAttenuation: false, vertexColors: true, depthWrite: false }))); // one screen pixel = one chunky pixel
}
const sparkles = [];
for (let i = 0; i < 46; i++) {
  const s = glow(['#ffffff', '#d158ff', '#8a46ff', '#3b6dff'][i % 4], rnd(0.9, 1.8), 1, sparkTex);
  const side = Math.random() < 0.5 ? -1 : 1;
  s.position.set(side * rnd(5, 30), rnd(-8, 14), rnd(20, -L - 30));
  s.userData = { base: s.scale.x, ph: Math.random() * 6.28, sp: rnd(1, 2.6) };
  scene.add(s); sparkles.push(s);
}
function planet(r, color, pos, ring) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(facets(new THREE.SphereGeometry(r, 14, 9)), toon(color)));
  if (ring) { const m = new THREE.Mesh(new THREE.RingGeometry(r * 1.35, r * 1.9, 20), toon(ring, { side: THREE.DoubleSide })); m.rotation.x = Math.PI / 2.4; g.add(m); }
  g.position.copy(pos); g.rotation.z = 0.35; scene.add(g); return g;
}
const planets = [
  planet(3, '#3b6dff', V(-15, 9, -38), '#d158ff'),
  planet(5.5, '#8a46ff', V(20, -6, -78)),
  planet(2.4, '#1fa3c4', V(-17, -7, -112)),
  planet(2.2, '#ff8a3d', V(16, 9, -128), '#3b6dff'),
  planet(9, '#e3a764', V(4, -3, -L - 30)), // the destination: her sand planet, where Riff lands and the About section begins
];

/* ---------- Riff and his saucer ---------- */
const ship = new THREE.Group(); ship.visible = false; scene.add(ship);
{
  const prof = [[0, -0.42], [0.5, -0.4], [1.1, -0.28], [1.6, -0.06], [1.72, 0.02], [1.6, 0.1], [1.1, 0.2], [0.78, 0.27]].map(([x, y]) => new THREE.Vector2(x, y));
  ship.add(new THREE.Mesh(facets(new THREE.LatheGeometry(prof, 14)), toon('#53c79a')));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.09, 4, 16), toon('#ffb35c')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.03; ship.add(rim);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.84, 0.24, 12, 1, true), toon('#ffa94d', { side: THREE.DoubleSide })); collar.position.y = 0.36; ship.add(collar);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 4, 12), toon('#ffd08a')); lip.rotation.x = Math.PI / 2; lip.position.y = 0.48; ship.add(lip);
  const holeMat = new THREE.MeshBasicMaterial({ color: '#ffe680', toneMapped: false });
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), holeMat);
    m.scale.set(1, 0.55, 1); m.position.set(Math.cos(a) * 1.3, 0.14, Math.sin(a) * 1.3); ship.add(m);
  }
  const under = glow('#ffd36b', 3.4, 0.55); under.position.y = -0.55; ship.add(under);
  const lamp = new THREE.PointLight('#ffcf8a', 6, 9, 2); lamp.position.y = -0.8; ship.add(lamp);
}
const riff = new THREE.Group(); riff.position.y = 0.72; ship.add(riff);
const eyes = [];
{
  const body = new THREE.Mesh(facets(new THREE.SphereGeometry(0.6, 12, 9)), toon('#eef1fa')); body.scale.set(1, 1.05, 0.95); riff.add(body);
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#14162e' });
  for (const x of [-0.2, 0.2]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), eyeMat); e.scale.set(1, 1.7, 0.6); e.position.set(x, 0.06, 0.56); riff.add(e); eyes.push(e); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.06, 4, 10, Math.PI), toon('#3d4380')); band.position.y = 0.04; riff.add(band);
  for (const s of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.14, 8), toon('#d158ff')); cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.64, 0.02, 0); riff.add(cup);
  }
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 6), toon('#c3cbe3')); ant.position.y = 0.78; riff.add(ant);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' })); tip.position.y = 0.97; riff.add(tip);
  const tipGlow = glow('#ffffff', 0.5, 0.8); tipGlow.position.y = 0.97; riff.add(tipGlow);
  const nub = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), toon('#eef1fa')); nub.scale.set(1.3, 0.75, 1); nub.position.set(0.42, -0.26, 0.44); riff.add(nub);
}
// exhaust: warm sparks streaming out behind the saucer
const EX = 180, exPos = new Float32Array(EX * 3), exCol = new Float32Array(EX * 3), exVel = [], exAge = new Float32Array(EX).fill(9), exLife = new Float32Array(EX);
for (let i = 0; i < EX; i++) exVel.push(V(0, 0, 0));
const exGeo = new THREE.BufferGeometry();
exGeo.setAttribute('position', new THREE.BufferAttribute(exPos, 3)); exGeo.setAttribute('color', new THREE.BufferAttribute(exCol, 3));
scene.add(new THREE.Points(exGeo, new THREE.PointsMaterial({ size: 0.4, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
let exNext = 0;
const C1 = new THREE.Color('#ffe08a'), C2 = new THREE.Color('#ff6a3d'), tmpC = new THREE.Color();

/* ---------- the four project cards: fold open as Riff arrives ---------- */
// each card is pixel art: a dark panel, a stepped border in the project's colours, a cell pattern like the landing's
const CW = 120, CH = 75;
function stepBorder(g, w, h, c, t = 2) { g.fillStyle = c; g.fillRect(t, 0, w - 2 * t, t); g.fillRect(t, h - t, w - 2 * t, t); g.fillRect(0, t, t, h - 2 * t); g.fillRect(w - t, t, t, h - 2 * t); }
function cells(g, x0, y0, w, h, pr, seed) {
  let r = seed * 9301 + 49297; const R = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let y = y0; y + 6 <= y0 + h; y += 7) for (let x = x0; x + 6 <= x0 + w; x += 7) {
    const k = R(), c = R() < 0.5 ? pr.colors[0] : pr.colors[1];
    g.fillStyle = c;
    if (k < 0.3) g.fillRect(x + 2, y + 2, 2, 2);                                             // speck
    else if (k < 0.55) { g.fillRect(x, y, 6, 1); g.fillRect(x, y + 5, 6, 1); g.fillRect(x, y, 1, 6); g.fillRect(x + 5, y, 1, 6); } // ring
    else if (k < 0.8) { g.fillRect(x + 2, y, 2, 6); g.fillRect(x, y + 2, 6, 2); g.fillStyle = '#fff'; g.fillRect(x + 2, y + 2, 2, 2); } // plus
    else g.fillRect(x, y, 6, 6);                                                               // tile
  }
}
function paintFront(g, w, h, pr, i, img) {
  g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, h);
  g.fillStyle = '#0c0a24'; g.fillRect(2, 2, w - 4, h - 4);
  const coverH = 42;
  if (img) { const s = Math.max((w - 8) / img.width, coverH / img.height); g.save(); g.beginPath(); g.rect(4, 4, w - 8, coverH); g.clip(); g.drawImage(img, 4, 4, img.width * s, img.height * s); g.restore(); }
  else cells(g, 5, 5, w - 10, coverH - 2, pr, i + 1);
  g.fillStyle = pr.colors[1]; g.fillRect(2, coverH + 4, w - 4, 2);                          // divider
  g.textBaseline = 'top'; g.fillStyle = '#fff';
  g.font = '8px "Press Start 2P", monospace'; g.textAlign = 'right';
  g.fillStyle = '#0c0a24'; g.fillRect(w - 26, 6, 21, 12); g.fillStyle = '#fff'; g.fillText(pad2(i + 1), w - 7, 8);
  g.textAlign = 'left';
  g.font = '8px "Press Start 2P", monospace'; g.fillText(pr.title.toUpperCase(), 7, coverH + 10);
  g.fillStyle = pr.url ? '#fff' : 'rgba(255,255,255,.55)';
  g.fillText(pr.url ? 'OPEN >' : 'COMING SOON', 7, coverH + 22);
  stepBorder(g, w, h, pr.colors[1]);
}
function paintCover(g, w, h, pr, i) {
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#130e33'; g.fillRect(2, 2, w - 4, h - 4);
  cells(g, 5, 5, w - 10, h - 10, { colors: ['#1d1546', '#2a1f63'] }, i + 7);
  g.textBaseline = 'top'; g.textAlign = 'center';
  g.font = '16px "Press Start 2P", monospace'; g.fillStyle = '#04040a'; g.fillText(pad2(i + 1), w / 2 + 2, 26 + 2);
  g.fillStyle = pr.colors[0]; g.fillText(pad2(i + 1), w / 2, 26);
  stepBorder(g, w, h, pr.colors[1]);
}
const PW = 7.6, PH = 4.75;
const halfGeo = (a, b, x) => {
  const g = new THREE.PlaneGeometry(PW / 2, PH); g.translate(x, 0, 0);
  const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, a + uv.getX(k) * (b - a));
  return g;
};
const cards = PROJECTS.map((pr, i) => {
  const u = 0.2 + i * 0.22, side = i % 2 === 0 ? 1 : -1, f = frameAt(u);
  const group = new THREE.Group();
  group.position.copy(f.p).addScaledVector(f.r, side * (innerWidth / innerHeight < 0.8 ? 4.6 : 6.2)).addScaledVector(UP, 1.3); // closer in on tall screens
  group.lookAt(f.p.clone().addScaledVector(f.t, -9).addScaledVector(UP, 1.1)); // face the oncoming saucer
  scene.add(group);
  const inner = new THREE.Group(); group.add(inner);
  const frontC = document.createElement('canvas'); frontC.width = CW; frontC.height = CH;
  paintFront(frontC.getContext('2d'), CW, CH, pr, i, null);
  const front = new THREE.CanvasTexture(frontC); front.colorSpace = THREE.SRGBColorSpace;
  front.magFilter = THREE.NearestFilter; front.minFilter = THREE.LinearMipmapLinearFilter;
  if (pr.image) { const img = new Image(); img.onload = () => { paintFront(frontC.getContext('2d'), CW, CH, pr, i, img); front.needsUpdate = true; }; img.src = pr.image; }
  const matF = new THREE.MeshBasicMaterial({ map: front, alphaTest: 0.5, toneMapped: false, fog: false }); // cards stay crisp, not hazy
  const backM = new THREE.MeshBasicMaterial({ color: '#1e1248', side: THREE.BackSide });
  const left = new THREE.Group(), right = new THREE.Group(); inner.add(left, right);
  const lf = new THREE.Mesh(halfGeo(0, 0.5, -PW / 4), matF); left.add(lf, new THREE.Mesh(halfGeo(0, 0.5, -PW / 4), backM));
  const rf = new THREE.Mesh(halfGeo(0.5, 1, PW / 4), matF); right.add(rf);
  const coverGeo = new THREE.PlaneGeometry(PW / 2, PH); coverGeo.rotateY(Math.PI); coverGeo.translate(PW / 4, 0, -0.012);
  right.add(new THREE.Mesh(coverGeo, new THREE.MeshBasicMaterial({ map: pixTex(CW / 2, CH, (g, w, h) => paintCover(g, w, h, pr, i)), alphaTest: 0.5, toneMapped: false, fog: false })));
  const halo = glow(pr.colors[1], 11, 0); halo.position.z = -0.6; inner.add(halo);
  lf.userData.card = rf.userData.card = i;
  return { pr, u, side, group, inner, right, halo, hits: [lf, rf], t: 0, focus: 0, hover: 0 };
});

/* ---------- HTML overlays ---------- */
const bubble = $('work-bubble'), bubbleTxt = bubble.querySelector('span');
const caption = $('work-caption'), capN = caption.querySelector('.n'), capT = caption.querySelector('h3'), capBtn = $('work-open');
const stopsEl = $('work-stops');
let typeTimer = 0, sayUntil = 0;
function say(text, secs = 7) {
  clearInterval(typeTimer); let i = 0; bubbleTxt.textContent = ''; bubble.classList.add('show');
  typeTimer = setInterval(() => { i++; bubbleTxt.textContent = text.slice(0, i); if (i >= text.length) clearInterval(typeTimer); }, 28);
  sayUntil = clock + secs; riffHop = 1;
}
const stopBtns = PROJECTS.map((pr, i) => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.innerHTML = `<i></i><span>${pr.title}</span>`; b.setAttribute('aria-label', `Fly to ${pr.title}`);
  b.addEventListener('click', () => flyTo(cards[i].u - 0.035));
  li.append(b); stopsEl.append(li); return b;
});
let capIdx = -1;
capBtn.addEventListener('click', () => { if (capIdx >= 0) openProject(capIdx); });
// Other projects: a panel of smaller work, shown after the last card and before the landing
const goOther = () => { measure(); scrollTo({ top: trackTop + range * (OP0 + OP1) / 2, behavior: 'smooth' }); };
window.workOther = () => { measure(); scrollTo({ top: trackTop + range * (OP0 + OP1) / 2, behavior: 'auto' }); };
const otherStop = (() => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.innerHTML = '<i></i><span>Other projects</span>';
  b.addEventListener('click', goOther);
  li.append(b); stopsEl.append(li); return b;
})();
// the last stop isn't a project: it lands on her planet and carries on into the About section
const aboutStop = (() => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.innerHTML = '<i></i><span>About me</span>'; b.setAttribute('aria-label', 'Land on her planet: About me');
  b.addEventListener('click', () => { if (window.aboutGo) return window.aboutGo(); measure(); scrollTo({ top: trackTop + range * LAND1 + 2, behavior: 'smooth' }); });
  li.append(b); stopsEl.append(li); return b;
})();
/* ---------- scroll → flight ---------- */
let trackTop = 0, range = 1;
function measure() { trackTop = track.getBoundingClientRect().top + scrollY; range = Math.max(1, track.offsetHeight - innerHeight); }
const J0 = 0.05, J1 = 0.719; // the part of the section's scroll that maps to the flight past the cards
const OP0 = 0.732, OP1 = 0.83;  // ...then the Other projects panel holds the screen for a while...
const LAND0 = 0.842, LAND1 = 0.987; // ...then this part flies down onto the sand planet; the stage lets go at 1
const progress = () => clamp((scrollY - trackTop) / range);
function flyTo(u) { measure(); scrollTo({ top: trackTop + range * (J0 + clamp(u) * (J1 - J0)) + 2, behavior: 'smooth' }); }

let riffHop = 0, greeted = false;

/* ---------- pointer: hover and click on cards ---------- */
const ndc = new THREE.Vector2(9, 9), ray = new THREE.Raycaster();
let mx = 0, my = 0, downAt = null, hovered = -1;
canvas.addEventListener('pointermove', e => {
  const r = canvas.getBoundingClientRect();
  ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  mx = ndc.x; my = ndc.y;
});
canvas.addEventListener('pointerleave', () => ndc.set(9, 9));
canvas.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', e => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8) return;
  downAt = null;
  if (hovered >= 0) openProject(hovered);
});

/* ---------- the pixel pass: render small, snap colours to a few levels with an ordered (Bayer) dither ---------- */
const PX = () => innerWidth < 640 ? 2 : 3;               // one scene pixel = PX × PX screen pixels
const rt = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), post = new THREE.Scene();
post.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: rt.texture } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; varying vec2 vUv;
    float b2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
    float bayer(vec2 a) { return b2(0.5 * a) * 0.25 + b2(a); }
    vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    void main() {
      vec3 c = toSRGB(clamp(texture2D(tDiffuse, vUv).rgb, 0.0, 1.0));
      float d = bayer(gl_FragCoord.xy);
      // step brightness, keep hue: darks dither into purple specks (not grey), colours stay true
      const float L = 6.0;
      float l = max(dot(c, vec3(0.299, 0.587, 0.114)), 1e-4);
      c = clamp(c * (floor(l * L + d) / L) / l, 0.0, 1.0);
      gl_FragColor = vec4(c, 1.0);
    }`,
  depthTest: false, depthWrite: false,
})));
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight, px = PX();
  renderer.setPixelRatio(1);
  renderer.setSize(Math.ceil(w / px), Math.ceil(h / px), false);
  rt.setSize(Math.ceil(w / px), Math.ceil(h / px));
  camera.aspect = w / h; camera.fov = w / h < 0.8 ? 72 : 55; camera.updateProjectionMatrix();
  measure();
}
addEventListener('resize', resize); resize();
addEventListener('load', measure);

/* ---------- the landing: past the last card, Riff dives for the sand planet and sets down on its crown ---------- */
const HOME = planets[4].position, HOME_R = 9;
const landN = V(0, 1, 0.42).normalize();                                 // the spot: the planet's top, tipped toward us
const landAt = HOME.clone().addScaledVector(landN, HOME_R);
const toUs = V(0, 0, 1).addScaledVector(landN, -landN.z).normalize();   // along the ground, toward the viewer
const pathEnd = path.getPointAt(1), pathDir = path.getTangentAt(1);
const landCurve = new THREE.CubicBezierCurve3(pathEnd.clone(), pathEnd.clone().addScaledVector(pathDir, 9).addScaledVector(UP, 3),
  landAt.clone().addScaledVector(landN, 7), landAt.clone().addScaledVector(landN, 0.42)); // ends coming straight down
const landQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 0).crossVectors(landN, toUs), landN, toUs)); // upright on the ground
const landCam = landAt.clone().addScaledVector(landN, 4.2).addScaledVector(toUs, 8.5);  // where the camera settles: in front, a little above
const landLook = landAt.clone().addScaledVector(landN, -0.4).addScaledVector(toUs, -1.5);
const dust = glow('#ffd7a0', 1, 0); dust.position.copy(landAt).addScaledVector(landN, 0.3); scene.add(dust); // the puff of sand at touchdown
let landS = 0, landPrev = 0, landSaid = 0;

/* ---------- loop ---------- */
const clk = new THREE.Clock();
let clock = 0, uS = 0, uPrev = 0, bank = 0, riffYaw = 0, lastCur = -1, blinkAt = 2;
const camPos = V(0, 3, 6.4), camLook = V(0, 0.7, -5);
const tmp = V(0, 0, 0), proj = V(0, 0, 0);
const lerpAngle = (a, b, t) => { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * t; };
function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, clk.getDelta()); clock += dt;
  const rect = track.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > innerHeight) return; // off screen: don't spend the GPU
  const p = progress();
  // entry: 0 while the section's top is at the bottom of the screen, 1 once the stage has pinned
  const entry = clamp(1 - rect.top / innerHeight), rise = 1 - Math.pow(1 - smooth(0.25, 1, entry), 3);
  const launched = entry > 0.98;
  stage.classList.toggle('launched', p > 0.03);
  if (launched && !greeted) { greeted = true; say(`hi! i'm riff. keep scrolling and i'll fly you through her work.`, 5); }
  if (entry < 0.3) greeted = false;
  const uT = clamp((p - J0) / (J1 - J0));
  uS += (uT - uS) * (1 - Math.exp(-dt * 3));
  let speed = clamp(Math.abs(uS - uPrev) / Math.max(dt, 1e-3) * 4); uPrev = uS;
  const F = frameAt(uS);
  // landing: 0 while touring the cards, 1 once the saucer has set down on the sand planet
  landS += (smooth(LAND0, LAND1, p) - landS) * (1 - Math.exp(-dt * 3));
  const touch = smooth(0.9, 1, landS), landing = landS > 0.001, landPos = landing ? landCurve.getPoint(clamp(landS)) : null;
  speed = Math.max(speed, clamp(Math.abs(landS - landPrev) / Math.max(dt, 1e-3) * 2) * (1 - touch)); landPrev = landS;

  // cards: unfold on approach, glow while in focus
  let cur = -1, best = 0, focusSide = 0;
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(cards.filter(c => c.t > 0.7).flatMap(c => c.hits), false);
  hovered = hits.length ? hits[0].object.userData.card : -1;
  canvas.style.cursor = hovered >= 0 ? 'pointer' : '';
  cards.forEach((c, i) => {
    const d = c.u - uS;
    c.focus = Math.exp(-Math.pow((d - 0.035) / 0.06, 2));
    if (c.focus > best) { best = c.focus; cur = i; }
    focusSide += c.side * c.focus;
    c.t += (smooth(c.u - 0.17, c.u - 0.045, uS) - c.t) * (1 - Math.exp(-dt * 6));
    c.hover += ((hovered === i ? 1 : 0) - c.hover) * (1 - Math.exp(-dt * 10));
    const e = easeInOut(clamp(c.t));
    c.right.rotation.y = -Math.PI * 0.985 * (1 - e);
    c.inner.scale.setScalar((0.45 + 0.55 * e) * (1 + c.hover * 0.05));
    c.inner.rotation.set(0, c.side * (1 - e) * 0.9, c.side * (1 - e) * 0.12);
    c.inner.position.y = (1 - e) * -1.2 + Math.sin(clock * 1.2 + i) * 0.08 * e;
    c.halo.material.opacity = 0.3 * e * (0.6 + 0.4 * c.focus) + c.hover * 0.25;
  });

  // camera: a chase view over Riff's shoulder that turns toward each card
  const tall = camera.aspect < 0.8; // phones: pull back further and turn harder toward each card
  const chasePos = F.p.clone().addScaledVector(F.t, tall ? -9.5 : -6.4).addScaledVector(F.r, tall ? -0.8 : -2.4).addScaledVector(UP, tall ? 3.2 : 2.4);
  const chaseLook = F.p.clone().addScaledVector(F.t, 5).addScaledVector(F.r, focusSide * (tall ? 3.8 : 2.6)).addScaledVector(UP, 0.7);
  if (landing) { // the chase view eases into a landed view: in front of the saucer, the planet's curve below it
    const k = smooth(0.15, 1, landS), end = landCurve.v3;
    chasePos.sub(F.p).lerp(tmp.copy(landCam).sub(end), k).add(landPos);
    chaseLook.sub(F.p).lerp(tmp.copy(landLook).sub(end), k).add(landPos);
  }
  camPos.lerp(chasePos, 1 - Math.exp(-dt * 5));
  camLook.lerp(chaseLook, 1 - Math.exp(-dt * 5));
  camera.position.copy(camPos); camera.lookAt(camLook);

  // saucer: rises up from the bottom of the screen as the section scrolls in, then follows the path, banking into curves
  {
    ship.visible = true;
    ship.position.copy(F.p).addScaledVector(UP, Math.sin(clock * 2) * 0.12 - (1 - rise) * 9).addScaledVector(F.t, (1 - rise) * 2);
    ship.lookAt(tmp.copy(ship.position).sub(F.t));
    const turn = path.getTangentAt(Math.min(1, uS + 0.03)).sub(F.t).dot(F.r);
    bank += (clamp(-turn * 10, -0.45, 0.45) - bank) * (1 - Math.exp(-dt * 3));
    ship.rotateZ(bank); ship.rotateX(-speed * 0.12);
    if (landing) {
      ship.position.copy(landPos).addScaledVector(landN, Math.sin(clock * 2) * 0.12 * (1 - touch));
      ship.quaternion.slerp(landQ, smooth(0.35, 0.95, landS));
    }
    ship.updateMatrixWorld();
    // Riff faces you like a tour guide, and turns to look at each card as it opens
    const toCam = ship.worldToLocal(camera.position.clone()), aCam = Math.atan2(toCam.x, toCam.z);
    let aim = aCam;
    if (cur >= 0) { const toCard = ship.worldToLocal(cards[cur].group.position.clone()); aim = lerpAngle(aCam, Math.atan2(toCard.x, toCard.z), clamp(best * 1.2) * 0.5); } // half a turn: a glance at the card, face still to you
    riffYaw = lerpAngle(riffYaw, aim, 1 - Math.exp(-dt * 4));
    riff.rotation.y = riffYaw;
    riffHop *= Math.exp(-dt * 3);
    riff.position.y = 0.72 + Math.sin(clock * 3) * 0.03 + Math.abs(Math.sin(clock * 14)) * 0.08 * riffHop;
    if (clock > blinkAt) { blinkAt = clock + 2 + Math.random() * 3; }
    const bl = clock > blinkAt - 0.12 ? 0.15 : 1; eyes.forEach(e => { e.scale.y = 1.7 * bl; });
    // exhaust
    exNext -= dt * (40 + speed * 140) * (1 - touch * 0.85); // engines idle once landed
    while (exNext < 0) {
      exNext += 1;
      let j = -1; for (let q = 0; q < EX; q++) if (exAge[q] >= exLife[q]) { j = q; break; }
      if (j < 0) break;
      ship.localToWorld(tmp.set(rnd(-0.3, 0.3), rnd(-0.25, 0), 1.55));
      exPos.set([tmp.x, tmp.y, tmp.z], j * 3);
      exVel[j].copy(F.t).multiplyScalar(-(1.2 + speed * 5)).add(V(rnd(-0.4, 0.4), rnd(-0.9, 0.1), rnd(-0.3, 0.3)));
      exAge[j] = 0; exLife[j] = rnd(0.5, 1.1);
    }
  }
  for (let q = 0; q < EX; q++) {
    exAge[q] += dt;
    const k = exAge[q] / (exLife[q] || 1);
    if (k < 1) { exPos[q * 3] += exVel[q].x * dt; exPos[q * 3 + 1] += exVel[q].y * dt; exPos[q * 3 + 2] += exVel[q].z * dt; }
    tmpC.copy(C1).lerp(C2, clamp(k * 1.4)).multiplyScalar(k < 1 ? 1 - k : 0);
    exCol.set([tmpC.r, tmpC.g, tmpC.b], q * 3);
  }
  exGeo.attributes.position.needsUpdate = true; exGeo.attributes.color.needsUpdate = true;

  // space keeps drifting
  for (const s of sparkles) s.material.opacity = Math.sin(clock * s.userData.sp + s.userData.ph) > -0.3 ? 1 : 0.25; // blink, like the landing's cells
  for (const pl of planets) pl.rotation.y += dt * 0.05;

  // overlays: caption + stops for the card in focus, Riff's lines, hint, ending
  const inOther = p > OP0 && p < OP1;
  if (otherEl) otherEl.classList.toggle('show', inOther);
  otherStop.classList.toggle('on', inOther); otherStop.classList.toggle('seen', p > OP0 - 0.01);
  const showCap = launched && !inOther && cur >= 0 && best > 0.45 && cards[cur].t > 0.7;
  if (showCap && capIdx !== cur) {
    capIdx = cur; capN.textContent = `${pad2(cur + 1)} / ${pad2(PROJECTS.length)}`; capT.textContent = PROJECTS[cur].title;
    capBtn.textContent = PROJECTS[cur].url ? 'Open case study →' : 'Case study coming soon';
    caption.style.setProperty('--c0', PROJECTS[cur].colors[0]); caption.style.setProperty('--c1', PROJECTS[cur].colors[1]);
  }
  caption.classList.toggle('show', showCap);
  stopBtns.forEach((b, i) => { b.classList.toggle('on', showCap && i === cur); b.classList.toggle('seen', launched && uS > cards[i].u - 0.05); });
  const atEnd = p > LAND0;
  if (showCap && cur !== lastCur && !atEnd) { lastCur = cur; say(`${PROJECTS[cur].line} ${PROJECTS[cur].desc}`, 4); }
  if (showCap && cur === lastCur && !atEnd) sayUntil = Math.max(sayUntil, clock + 1.5); // stays up while you're at the card
  if (!showCap && best < 0.2) lastCur = -1;
  stage.classList.toggle('flying', launched && uS < 0.07 && p < 0.04);
  aboutStop.classList.toggle('on', landS > 0.5); aboutStop.classList.toggle('seen', landS > 0.05);
  if (landS > 0.04 && landSaid === 0) { landSaid = 1; say(`see that sandy planet up ahead? that's hers. hold on, we're landing!`, 5); }
  if (landS > 0.4 && landSaid === 1) { landSaid = 2; say(`entering her atmosphere… hold tight!`, 4); }
  if (landS < 0.02) landSaid = 0;
  dust.scale.setScalar(3 + touch * 9); dust.material.opacity = 0.45 * touch;
  stage.style.setProperty('--s', (0.55 * smooth(0.45, 0.92, landS)).toFixed(3)); // only a light haze: About fades in over this // the saucer dives into her bright atmosphere; the About scene comes out of the same haze
  if (clock > sayUntil || p > OP0 - 0.005 && p < OP1) bubble.classList.remove('show');
  if (ship.visible && bubble.classList.contains('show')) {
    // sit above Riff, on the side away from the card in focus so it never covers it
    const sw = stage.clientWidth, sh = stage.clientHeight;
    proj.copy(ship.position).addScaledVector(UP, 1.7).project(camera);
    const x = (proj.x * 0.5 + 0.5) * sw, y = (-proj.y * 0.5 + 0.5) * sh;
    let cardX = -1;
    if (cur >= 0 && best > 0.3) { tmp.copy(cards[cur].group.position).project(camera); cardX = (tmp.x * 0.5 + 0.5) * sw; }
    const bw = bubble.offsetWidth, left = cardX >= 0 && cardX > x ? x - bw - 10 : x - 30;
    if (sw < 640) bubble.style.transform = `translate(${(sw - bw) / 2}px, ${sh - bubble.offsetHeight - 150}px)`; // phones: pinned low, clear of the cards
    else bubble.style.transform = `translate(${clamp(cardX >= 0 && cardX > x ? left : Math.max(left, x + 10 - (cardX >= 0 ? 0 : 40)), 12, sw - bw - 48 - stopsEl.parentNode.offsetWidth)}px, ${clamp(y - bubble.offsetHeight, 70, sh - 200)}px)`;
  }
  renderer.setRenderTarget(rt); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(post, postCam);
}
requestAnimationFrame(tick);
})();
