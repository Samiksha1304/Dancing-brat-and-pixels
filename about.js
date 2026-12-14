/* =====================================================================
   ABOUT: her sand planet. Picks up where the work section leaves off (work-pixel.js): Riff's saucer has dived
   into the planet's bright haze, and this scene opens out of that same haze.
   1. the saucer lands beside a wooden board: her hello, in 3D
   2. it flies along a groove carved in the sand, her journey, and drops into each stage; a card (top right)
      says what she did there and what she learned
   3. at the end of the path stands the museum of things she loves: seen whole from above first, then room by room,
      with Riff explaining each one in a speech bubble
   Most things on the sand and in the rooms can be picked up and moved; some do something when tapped.
   A "my journey" pop-up (bottom left) and the stops on the right jump straight to any stage or room.
   Three.js comes from a CDN; without WebGL, or with reduced motion, the section shows plain text instead.
   Edit the board's words in the page (#about-board), and everything else in the lists just below.
   ===================================================================== */
(async () => {
'use strict';
const $ = id => document.getElementById(id);
const section = $('about');
if (!section) return;
const track = $('about-track'), stage = $('about-stage'), canvas = $('about-gl'), endEl = $('about-end'), hintEl = $('about-hint'), roomHintEl = $('room-hint'), hazeEl = $('about-haze');
const cardEl = $('stage-card'), bubbleEl = $('about-bubble');

/* ---------- her journey. years/title/role/time are carved in the sand; story shows in the card at each stage; detail is for the pop-up ---------- */
const STAGES = [
  { key: 'cse', years: '2020 – 2024', title: 'B.Tech, CSE', role: 'graduated', time: '4 years', side: 1,
    story: 'Four years of learning how computers think: programming, algorithms, databases, and small projects built with friends. What stayed with me most wasn\'t the code itself but the people on the other side of the screen, and that is what pulled me toward design.',
    detail: 'Four years of computer science: programming, data structures and building things for screens. Somewhere between the code and the people using it, I found design.' },
  { key: 'multibagg', years: '2025', title: 'Multibagg', role: 'Sole UX Designer', time: '1.5 years', side: -1,
    story: 'As the only designer, I took features from a rough idea to shipped screens: talking to users, mapping flows, wireframing, designing the UI and working side by side with developers. I learned to own my decisions, to make dense data readable, and to fight for simplicity when everything wanted to be on one screen.',
    detail: 'As the only designer on the team, I owned the experience end to end for an investing platform: research, flows, wireframes, UI and handoff, turning dense market data into screens people can read and act on.' },
  { key: 'ly', years: '2025 – 2026', title: 'Lemon Yellow LLP', role: 'Associate UX Designer', time: '1.5 years', side: 1,
    story: 'At Lemon Yellow I worked in a team of designers on client projects across very different domains, from research and workshops to high-fidelity UI. I learned how much better work gets with honest critique, how to present and defend design decisions to clients, and how to design within a system.',
    detail: 'At a design studio, as part of a team of designers: working across client projects, sharing critiques and workshops, and shipping interfaces alongside other designers and developers.' },
  { key: 'mdes', years: '2026 – 2028', title: 'M.Des', role: 'designing for a more human future', time: '', side: -1,
    story: 'Next, a Master of Design: two years to go deeper into research, systems thinking and craft, and to explore how design can make technology feel more human. I\'m looking forward to new people, new places and new questions.',
    detail: 'A Master of Design, to go deeper into research and craft, and keep designing for a more human future.' },
];
const STAGE_Z = [-11, -23, -35, -47]; // where along the path each stage sits (metres from the board, toward the museum)

/* ---------- the museum of things she loves: one small room per interest. `say` is Riff's line in the bubble; `blurb` is for the pop-up ---------- */
const INTERESTS = [
  { key: 'systems', name: 'Systems thinking', floor: '#22305a', wall: '#34477e', label: '#ffd23f', ink: '#1b1e2b',
    say: 'systems thinking! she looks at the whole web: who it touches, what loops back, what breaks if one piece moves. grab a block, everything here is connected.',
    blurb: 'I like seeing the whole web: the people, the loops and the ripple effects, before I touch a single screen.' },
  { key: 'ux', name: 'UX design', floor: '#efe7d8', wall: '#dde5f4', label: '#3b6dff', ink: '#ffffff',
    say: 'ux design: walls of sticky notes, wireframes and journey maps. she starts with people and their problems, then sketches her way to something simple.',
    blurb: 'Research walls, sticky notes, wireframes and journey maps: starting from people, and sketching toward something simple.' },
  { key: 'interaction', name: 'Interaction design', floor: '#20232f', wall: '#ff7a59', label: '#ffffff', ink: '#20232f',
    say: 'interaction design is all about the little moments. go on: flip the big switch, slide the slider, press the red button!',
    blurb: 'The little moments: how a toggle flips, how a button gives, how a slider feels under your thumb.' },
  { key: 'music', name: 'Music', floor: '#7a4a2a', wall: '#2e2a44', label: '#ffb35c', ink: '#2e2a44',
    say: 'the music room! she plays piano and ukulele, but singing is her greatest talent. the posters are her favourite bands: tap one to hear their song. tap the piano or the ukulele too!',
    blurb: 'I play piano and ukulele, and singing is my greatest talent. The vinyls on the wall are my playlist.' },
  { key: 'cosmos', name: 'Cosmos', floor: '#121735', wall: '#1a2150', label: '#ffe680', ink: '#121735',
    say: 'her cosmos corner: she loves reading about stars, planets and how unbelievably big it all is. that\'s why this whole portfolio is set in space and the cosmos. want some space music while you look around?',
    blurb: 'I love reading about the cosmos: stars, planets, and how small and lucky we are. That\'s why this whole portfolio is set in space.' },
  { key: 'heart', name: 'Empathy & details', floor: '#f6d9cf', wall: '#eaa59b', label: '#ff6b7d', ink: '#ffffff',
    say: 'this room is her heart. she\'s emotional and empathetic, and she notices the tiny details others miss. peek through the magnifying glass!',
    blurb: 'I feel deeply, I listen, and I care about the details: the 2px, the tone of a sentence, the person behind the screen.' },
  { key: 'tea', name: 'Tea', floor: '#8a5a36', wall: '#f1dfc0', label: '#5f8a4a', ink: '#fff8e6',
    say: 'the tea room! offer her a tea at any time of the day and she will not say no. ever. tea is her weakness. tap the teapot and pour her a cup!',
    blurb: 'Offer me a tea at any time of the day and I won\'t say no. Morning, midnight, mid-meeting: tea is my weakness.' },
  { key: 'art', name: 'My art', floor: '#e9e1d3', wall: '#fbf8f2', label: '#4a2a0c', ink: '#fff3dc',
    say: 'and her gallery! everything on these walls she drew or painted herself: the colour pieces hang big, the pencil sketches all around. her sketchbook is on the table: open it and flip through every page.',
    blurb: 'Everything I\'ve drawn and painted: colour pieces, pencil portraits, product sketches and doodles. My sketchbook holds them all.' },
];
// music room: fill these in and the room picks them up
const MUSIC = {
  instagram: 'https://www.instagram.com/samiksha._.music/', // her music page on Instagram
  playlist: [               // the vinyls on the wall
    { title: 'Song title', artist: 'Artist' }, { title: 'Song title', artist: 'Artist' }, { title: 'Song title', artist: 'Artist' },
    { title: 'Song title', artist: 'Artist' }, { title: 'Song title', artist: 'Artist' }, { title: 'Song title', artist: 'Artist' },
  ],
};
// her artworks (media/art/NN.jpg), with their pixel sizes so frames get the right shape before the pictures load.
// colour: hung big on the walls. Every piece is on the walls, and every piece is in the sketchbook on the table (pencil first).
const ART = [[1, 461, 563], [2, 575, 766, 1], [3, 574, 766, 1], [4, 389, 519], [5, 574, 765], [6, 389, 519], [7, 389, 519], [8, 574, 766], [9, 575, 766, 1],
  [10, 389, 519], [11, 389, 519], [12, 553, 581], [13, 589, 527], [14, 789, 592], [15, 725, 544], [16, 915, 614], [17, 765, 476], [18, 716, 537], [19, 939, 680],
  [20, 574, 836, 1], [21, 575, 836, 1], [22, 984, 635], [23, 898, 620], [24, 769, 447], [25, 760, 525], [26, 610, 767], [27, 686, 386], [28, 504, 768]]
  .map(([n, w, h, colour]) => ({ src: `media/art/${String(n).padStart(2, '0')}.jpg`, a: w / h, colour: !!colour }));

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- scroll layout: a list of places; the scroll travels between them and pauses at each ---------- */
const KEYS = [
  { name: 'sky', travel: 0, dwell: 0.3 },
  { name: 'board', travel: 2.0, dwell: 0.7 },
  { name: 'photos', travel: 0.6, dwell: 0.8 }, // her photo board, just left of the About me board
  ...STAGES.map((s, i) => ({ name: 'stage' + i, stage: i, travel: i ? 0.5 : 0.6, dwell: 0.65 })),
  { name: 'museum', travel: 0.8, dwell: 0.7 },
  ...INTERESTS.map((r, i) => ({ name: 'room' + i, room: i, travel: 1.1, dwell: 1.3 })), // a long stop in each room, so walking around doesn't scroll you out of it
  { name: 'end', travel: 0.5, dwell: 0.3 },
];
{
  let acc = 0;
  for (const k of KEYS) { acc += k.travel; k.a = acc; acc += k.dwell; k.b = acc; }
  for (const k of KEYS) { k.pA = k.a / acc; k.pB = k.b / acc; k.pM = (k.pA + k.pB) / 2; }
}
const K = Object.fromEntries(KEYS.map(k => [k.name, k]));
const routes = new Map(); // the curved way between two places, built once per pair (cleared when the poses are rebuilt)
let trackTop = 0, range = 1;
function measure() { trackTop = track.getBoundingClientRect().top + scrollY; range = Math.max(1, track.offsetHeight - innerHeight); }
const progress = () => clamp((scrollY - trackTop) / range);
const isFlat = () => section.classList.contains('flat');
window.aboutGo = () => jumpTo(K.board.pM); // the top navigation's About tab lands at the board
function jumpTo(p, smoothly = true) {
  if (isFlat()) { section.scrollIntoView({ behavior: 'smooth' }); return; }
  measure();
  const y = trackTop + range * p + 2, far = Math.abs(y - scrollY) > innerHeight * 3;
  scrollTo({ top: y, behavior: smoothly && !far ? 'smooth' : 'auto' }); // long jumps go straight there; the scene glides the rest
}

/* ---------- the pop-up: her journey and her interests in more detail, and a way to jump to any of them ---------- */
const dlg = $('journey-dialog'), openBtn = $('journey-open');
if (dlg && openBtn) {
  const ol = dlg.querySelector('ol');
  const go = (label, p) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'jd-go'; b.textContent = label; b.addEventListener('click', () => { dlg.close(); jumpTo(p); }); return b; };
  const item = (years, title, role, detail, label, p) => {
    const li = document.createElement('li');
    li.innerHTML = `<p class="jd-years"></p><h3></h3><p class="jd-role"></p><p class="jd-detail"></p>`;
    li.querySelector('.jd-years').textContent = years; li.querySelector('h3').textContent = title;
    if (role) li.querySelector('.jd-role').textContent = role; else li.querySelector('.jd-role').remove();
    li.querySelector('.jd-detail').textContent = detail;
    li.append(go(label, p)); ol.append(li);
  };
  item('hello', 'About me', '', [...($('about-board')?.querySelectorAll('p') || [])].map(p => p.textContent).join(' '), 'Go to the board →', K.board.pM);
  STAGES.forEach((s, i) => item(s.years, s.title, [s.role, s.time].filter(Boolean).join(' · '), s.detail, 'Go to this stage →', K['stage' + i].pM));
  const head = document.createElement('li'); head.className = 'jd-group'; head.textContent = 'Things I love'; ol.append(head);
  INTERESTS.forEach((r, i) => item('room ' + (i + 1), r.name, '', r.blurb, 'Visit this room →', K['room' + i].pM));
  openBtn.addEventListener('click', () => dlg.showModal());
  // the button shows only while you're on her planet
  new IntersectionObserver(([e]) => openBtn.classList.toggle('show', e.isIntersecting), { rootMargin: '-40% 0px -40% 0px' }).observe(section);
  dlg.querySelector('.jd-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // a click on the backdrop closes it
}
// the plain list: screen readers always, everyone when there's no 3D
const list = $('journey-list');
if (list) {
  STAGES.forEach(s => { const li = document.createElement('li'); li.textContent = `${s.years}: ${s.title}, ${[s.role, s.time].filter(Boolean).join(', ')}. ${s.story}`; list.append(li); });
  INTERESTS.forEach(r => { const li = document.createElement('li'); li.textContent = `Things I love: ${r.name}. ${r.blurb}`; list.append(li); });
}
$('about-top')?.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

// the stops on the right: the board, each stage, and the museum
const stopsEl = $('about-stops');
const stopBtns = [['About me', 'board'], ...STAGES.map((s, i) => [s.title, 'stage' + i]), ['My interests', 'museum']].map(([label, key]) => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.innerHTML = '<i></i><span></span>'; b.querySelector('span').textContent = label; b.setAttribute('aria-label', `Go to ${label}`);
  b.addEventListener('click', () => jumpTo(K[key].pM)); li.append(b); stopsEl?.append(li);
  b._a = K[key].pA; b._b = key === 'museum' ? K['room' + (INTERESTS.length - 1)].pB : key === 'board' ? K.photos.pB : K[key].pB; return b;
});

const flat = () => section.classList.add('flat');
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return flat();
let THREE, renderer;
try { THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'); } catch (e) { return flat(); }
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch (e) { return flat(); }
renderer.outputColorSpace = THREE.SRGBColorSpace; // the scene goes to a render target first; the pixel pass below tone-maps and dithers it
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const ANISO = renderer.capabilities.getMaxAnisotropy();
await Promise.race([Promise.all(['34px "Press Start 2P"', '29px "DM Mono"', '700 60px Caveat'].map(f => document.fonts.load(f))).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
section.classList.add('live');

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const SAND = '#e3b47c';
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
const shade = m => { m.castShadow = true; m.receiveShadow = true; return m; };
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) { const m = shade(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)); m.position.set(x, y, z); parent?.add(m); return m; }
function cyl(rt, rb, h, mat, x = 0, y = 0, z = 0, parent, seg = 14) { const m = shade(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat)); m.position.set(x, y, z); parent?.add(m); return m; }
function sph(r, mat, x = 0, y = 0, z = 0, parent, seg = 16) { const m = shade(new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.6 | 0)), mat)); m.position.set(x, y, z); parent?.add(m); return m; }
const anim = []; // per-frame animations: fn(t, dt)

/* ---------- relief helpers: a mask drawn on a canvas → colour + normal maps of something pressed into sand ---------- */
function blur(src, w, h, r) { // separable box blur; callers run it twice for a soft, gaussian-like falloff
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h), k = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    let s = 0; const o = y * w;
    for (let x = -r; x <= r; x++) s += src[o + clamp(x, 0, w - 1)];
    for (let x = 0; x < w; x++) { tmp[o + x] = s * k; s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += tmp[clamp(y, 0, h - 1) * w + x];
    for (let y = 0; y < h; y++) { out[y * w + x] = s * k; s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; }
  }
  return out;
}
const tex = (c, srgb, repeat) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = ANISO;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const canvasOf = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const paint = (w, h, draw) => tex(canvasOf(w, h, draw), true);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// draw(g, w, h) paints white where the sand is pressed in. Returns { map, normalMap }, opaque only around the carving.
function carve(cw, ch, draw, { soft = 3, depth = 5, repeatV = false } = {}) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#fff'; g.strokeStyle = '#fff';
  draw(g, cw, ch);
  const px = g.getImageData(0, 0, cw, ch).data, N = cw * ch, m = new Float32Array(N);
  for (let i = 0; i < N; i++) m[i] = px[i * 4] / 255;
  const b = blur(blur(m, cw, ch, soft), cw, ch, soft);                 // the carving's sloped walls
  const wide = blur(blur(b, cw, ch, soft * 2), cw, ch, soft * 2);      // the sand pushed up around it
  const col = g.createImageData(cw, ch), nor = g.createImageData(cw, ch);
  const dark = [143, 92, 46], rim = [248, 220, 172], base = hex(SAND);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = y * cw + x, o = i * 4;
    const xl = x ? i - 1 : i, xr = x < cw - 1 ? i + 1 : i;
    const yu = y ? i - cw : (repeatV ? i + (ch - 1) * cw : i), yd = y < ch - 1 ? i + cw : (repeatV ? x : i);
    // height = -b (pressed in) plus a little raised lip; normal = (-dh/du, -dh/dv, 1); canvas rows run down, texture v runs up
    const hx = (b[xr] - b[xl]) - 0.35 * (wide[xr] - wide[xl]), hy = (b[yu] - b[yd]) - 0.35 * (wide[yu] - wide[yd]);
    let nx = hx * depth, ny = hy * depth, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    nor.data[o] = (nx * 0.5 + 0.5) * 255; nor.data[o + 1] = (ny * 0.5 + 0.5) * 255; nor.data[o + 2] = (nz * 0.5 + 0.5) * 255; nor.data[o + 3] = 255;
    const inside = b[i], lip = clamp((wide[i] - b[i]) * 2.2);
    for (let k = 0; k < 3; k++) col.data[o + k] = mix(mix(base[k], rim[k], lip * 0.35), dark[k], inside * 0.7);
    col.data[o + 3] = clamp(wide[i] * 3.2) * 255;
  }
  const cc = document.createElement('canvas'); cc.width = cw; cc.height = ch; cc.getContext('2d').putImageData(col, 0, 0);
  const nc = document.createElement('canvas'); nc.width = cw; nc.height = ch; nc.getContext('2d').putImageData(nor, 0, 0);
  return { map: tex(cc, true, repeatV), normalMap: tex(nc, false, repeatV) };
}
const decalMat = t => new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: 1, metalness: 0, transparent: true, depthWrite: false,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

/* ---------- the sand: tileable wind ripples and grain → colour + normal maps ---------- */
function sandMaps(S = 512) {
  let seed = 3; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = cells => { // tileable value noise
    const grid = Array.from({ length: cells * cells }, R);
    return (u, v) => {
      const x = u * cells, y = v * cells, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
      const at = (i, j) => grid[((j % cells + cells) % cells) * cells + ((i % cells + cells) % cells)];
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      return mix(mix(at(x0, y0), at(x0 + 1, y0), sx), mix(at(x0, y0 + 1), at(x0 + 1, y0 + 1), sx), sy);
    };
  };
  const n1 = noise(6), n2 = noise(24), TAU = Math.PI * 2, h = new Float32Array(S * S), sh = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S;
    const warp = 0.9 * Math.sin(TAU * (2 * u + n1(u, v) * 0.5)) + 0.4 * Math.sin(TAU * (3 * u + 2 * v));
    const ripple = Math.pow(Math.sin(TAU * (11 * v + warp)) * 0.5 + 0.5, 1.6); // wind ripples
    const clumps = n2(u, v), grain = R();
    h[y * S + x] = ripple * 0.55 + clumps * 0.25 + grain * 0.2;
    sh[y * S + x] = ripple * 0.5 + clumps * 0.3 + (grain - 0.5) * 0.9;
  }
  const g = document.createElement('canvas').getContext('2d');
  const col = g.createImageData(S, S), nor = g.createImageData(S, S);
  const lo = [196, 140, 86], hi = [246, 212, 160];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, o = i * 4;
    const hx = h[y * S + (x + 1) % S] - h[y * S + (x - 1 + S) % S], hy = h[((y - 1 + S) % S) * S + x] - h[((y + 1) % S) * S + x];
    const nx = -hx * 2.2, ny = -hy * 2.2, l = Math.hypot(nx, ny, 1);
    nor.data[o] = (nx / l * 0.5 + 0.5) * 255; nor.data[o + 1] = (ny / l * 0.5 + 0.5) * 255; nor.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; nor.data[o + 3] = 255;
    const t = clamp(0.35 + sh[i] * 0.55);
    for (let k = 0; k < 3; k++) col.data[o + k] = mix(lo[k], hi[k], t);
    col.data[o + 3] = 255;
  }
  const cc = document.createElement('canvas'); cc.width = cc.height = S; cc.getContext('2d').putImageData(col, 0, 0);
  const nc = document.createElement('canvas'); nc.width = nc.height = S; nc.getContext('2d').putImageData(nor, 0, 0);
  return { map: tex(cc, true, true), normalMap: tex(nc, false, true) };
}

/* ---------- scene ---------- */
const scene = new THREE.Scene();
const HORIZON = new THREE.Color('#b9784c'); // a low warm glow where the sand meets space; the far dunes fade into it
scene.fog = new THREE.Fog(HORIZON, 45, 190);
const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 700);
const SUN_OFF = V(26, 22, 18); // a warm low sun, behind the right shoulder: it lights the board and rakes across the carvings
const sun = new THREE.DirectionalLight('#ffc890', 2.3); sun.position.copy(SUN_OFF);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 100 }); sun.shadow.bias = -0.0006;
scene.add(sun, sun.target);
scene.add(new THREE.HemisphereLight('#8f93e0', '#6e4228', 0.85)); // a cool fill from the space above: shadows go blue-violet, like the work section's palette
{ // sky: the work section's deep space overhead (#04040a), a thin warm glow at the horizon (no purple wash)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(450, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { hz: { value: HORIZON }, mid: { value: new THREE.Color('#1c1018') }, top: { value: new THREE.Color('#04040a') } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 hz, mid, top; varying vec3 vP;
      void main(){ float e = max(vP.y, 0.0);
        vec3 c = mix(hz, mid, smoothstep(0.0, 0.07, e)); c = mix(c, top, smoothstep(0.05, 0.3, e));
        float glow = pow(max(dot(normalize(vec3(-0.15, 0.03, -1.0)), vP), 0.0), 24.0);
        gl_FragColor = vec4(c + vec3(1.0, 0.75, 0.45) * glow * 0.6, 1.0); }`,
  }));
  sky.renderOrder = -1; scene.add(sky);
  // the same pixel stars as the work section: one scene pixel each, in its five colours
  const N = 1400, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, e = 0.12 + Math.pow(Math.random(), 0.7) * 1.4;
    pos.set([Math.cos(a) * Math.cos(e) * 420, Math.sin(e) * 420, Math.sin(a) * Math.cos(e) * 420], i * 3);
    c.set(['#ffffff', '#3b6dff', '#8a46ff', '#d158ff', '#b9a8ff'][i % 5]); col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false })));
}

/* ---------- the path: a thin groove from the board to the museum's gate ---------- */
const path = new THREE.CatmullRomCurve3([V(1.7, 0, 1.2), V(2.0, 0, -4), V(1.0, 0, -10), V(-0.8, 0, -17), V(-1.2, 0, -24), V(0.3, 0, -31),
  V(1.6, 0, -38), V(1.0, 0, -45), V(0, 0, -52), V(0, 0, -58.5)]);
const PL = path.getLength();
const pathPts = Array.from({ length: 400 }, (_, i) => path.getPointAt(i / 399));
const pathXAt = z => { // the path runs steadily toward -z, so its x is a function of z
  if (z >= pathPts[0].z) return pathPts[0].x;
  for (let i = 1; i < pathPts.length; i++) if (pathPts[i].z <= z) { const a = pathPts[i - 1], b = pathPts[i]; return mix(a.x, b.x, (z - a.z) / (b.z - a.z)); }
  return pathPts[pathPts.length - 1].x;
};
const uAtZ = z => { for (let i = 1; i < pathPts.length; i++) if (pathPts[i].z <= z) return (i - 1 + (z - pathPts[i - 1].z) / (pathPts[i].z - pathPts[i - 1].z)) / 399; return 1; };
const STAGE_U = STAGE_Z.map(uAtZ);
const frameAt = u => { const p = path.getPointAt(clamp(u)), t = path.getTangentAt(clamp(u)); return { p, t, r: V().crossVectors(t, UP).normalize(), yaw: Math.atan2(-t.x, -t.z) }; };
// put something at a spot measured from the path: across = to the right of it, along = further down it (metres)
function place(obj, u, across, along = 0, turn = 0, y = 0) {
  const f = frameAt(u);
  obj.position.copy(f.p).addScaledVector(f.r, across).addScaledVector(f.t, along); obj.position.y = y;
  obj.rotation.y = f.yaw + turn; scene.add(obj); return obj;
}

/* ---------- picking things up: anything passed to grab() can be dragged across the ground, and tapped ---------- */
const grabbables = [];
function grab(obj, o = {}) { obj.userData.grab = o; grabbables.push(obj); return obj; }

/* ---------- the board: planks on two posts, angled away to the right ---------- */
const BOARD = { w: 3.4, h: 2.0, d: 0.13, y: 1.0 }; // y: the bottom edge's height above the sand
const board = new THREE.Group(); scene.add(board);
const boardCenter = V(-0.9, 0, -1.3);
const PHOTO_BOARD = { x: -5.0, z: -0.5, turn: 0.5, w: 2.9, h: 1.95, y: 0.75 }; // a cork board of her photos, to the left, turned toward the path
board.position.copy(boardCenter);
function paintBoard() {
  return paint(1024, Math.round(1024 * BOARD.h / BOARD.w), (g, W, H) => {
    let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const planks = 5, ph = H / planks;
    for (let i = 0; i < planks; i++) {
      g.fillStyle = ['#94602f', '#8a5829', '#9a6533', '#8f5c2c', '#96622f'][i]; g.fillRect(0, i * ph, W, ph);
      for (let k = 0; k < 14; k++) { // grain
        g.strokeStyle = `rgba(${R() < 0.5 ? '60,32,10' : '190,130,70'},${0.12 + R() * 0.15})`; g.lineWidth = 1 + R() * 2;
        const y0 = i * ph + R() * ph; g.beginPath(); g.moveTo(0, y0);
        for (let x = 0; x <= W; x += 64) g.lineTo(x, y0 + Math.sin(x * 0.01 + k) * 3 + (R() - 0.5) * 2);
        g.stroke();
      }
      g.fillStyle = 'rgba(40,20,5,.65)'; g.fillRect(0, i * ph - 2, W, 4); // the gap between planks
      g.fillStyle = '#3a2008'; for (const x of [22, W - 30]) g.fillRect(x, i * ph + ph / 2 - 4, 8, 8); // nails
    }
    g.strokeStyle = '#4a2a0c'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
    const src = $('about-board'), head = src?.querySelector('h3')?.textContent || '', paras = [...(src?.querySelectorAll('p') || [])].map(p => p.textContent);
    const pad = 70; let y = 74;
    const write = (t, x, y) => { g.fillStyle = 'rgba(40,20,5,.7)'; g.fillText(t, x + 2, y + 2); g.fillStyle = '#fff3dc'; g.fillText(t, x, y); };
    g.textBaseline = 'top';
    g.font = '34px "Press Start 2P", monospace'; g.fillStyle = '#3a2008'; g.fillText(head, pad + 4, y + 4); g.fillStyle = '#ffe2ae'; g.fillText(head, pad, y);
    y += 76; g.font = '29px "DM Mono", monospace';
    for (const p of paras) {
      let line = '';
      for (const word of p.split(' ')) {
        const t = line ? line + ' ' + word : word;
        if (g.measureText(t).width > W - pad * 2) { write(line, pad, y); y += 42; line = word; } else line = t;
      }
      write(line, pad, y); y += 60;
    }
  });
}
{
  const wood = std('#73461f', { roughness: 0.85 });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(BOARD.w, BOARD.h, BOARD.d), [wood, wood, wood, wood, std('#ffffff', { map: paintBoard(), roughness: 0.8 }), wood]);
  panel.position.y = BOARD.y + BOARD.h / 2; panel.castShadow = true; board.add(panel);
  for (const x of [-1.15, 1.15]) {
    box(0.16, BOARD.y + 0.9, 0.16, wood, x, (BOARD.y + 0.9) / 2 - 0.5, -BOARD.d / 2 - 0.08, board);
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 8), std(SAND, { roughness: 1 }));
    mound.scale.y = 0.22; mound.position.set(x, 0, -BOARD.d / 2 - 0.08); mound.receiveShadow = true; board.add(mound);
  }
}
const phone = () => camera.aspect < 0.8;

/* ---------- the museum's footprint: two rows of small rooms behind a gate ---------- */
const ROOM = { w: 6.4, d: 6, h: 2.7, t: 0.15 }; // a real room's height: you stand inside each one
const EYE = 1.6; // a standing visitor's eye height
const ROOM_AT = [[-15, -68], [-5, -68], [5, -68], [15, -68], [15, -79], [5, -79], [-5, -79], [-15, -79]]; // visited in this order: front row left to right, back row right to left
const FRONTS = []; // each room's front wall, with its doorway: shown only while you're inside, so the view from above stays open
const MUSEUM = { x0: -22, x1: 22, z0: -60.5, z1: -86.5 };

/* ---------- the ground: dunes everywhere, flattened around the path, the board and the museum ---------- */
{
  const sm = sandMaps();
  sm.map.repeat.set(60, 120); sm.normalMap.repeat.set(60, 120);
  const geo = new THREE.PlaneGeometry(130, 240, 130, 240); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -95);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    let d = Math.abs(x - pathXAt(z)) - 9;
    d = Math.min(d, Math.hypot(x - boardCenter.x, z - boardCenter.z - 2) - 7);
    const dx = Math.max(MUSEUM.x0 - x, x - MUSEUM.x1, 0), dz = Math.max(z - MUSEUM.z0, MUSEUM.z1 - z, 0);
    d = Math.min(d, Math.hypot(dx, dz) - 2);
    const amp = smooth(0, 10, d) * (0.6 + Math.min(Math.max(d, 0), 40) / 40 * 2.2);
    const dune = 0.9 * Math.sin(x * 0.11 + z * 0.035) + 0.6 * Math.sin(x * 0.05 - z * 0.08 + 1.3) + 0.3 * Math.sin(x * 0.23 + z * 0.17);
    p.setY(i, (dune + 1.2) * amp * 0.6);
  }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: sm.map, normalMap: sm.normalMap, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 1, metalness: 0 }));
  ground.receiveShadow = true; scene.add(ground);
}

/* ---------- the groove ---------- */
{
  const t = carve(128, 128, (g, w, h) => g.fillRect(w * 0.36, 0, w * 0.28, h), { soft: 2, depth: 6, repeatV: true }); // steep walls, flat floor
  const W = 0.5, N = 700, pos = [], uv = [], idx = [], U0 = 0.012, U1 = 0.995;
  let len = 0, prev = null;
  for (let i = 0; i <= N; i++) {
    const u = U0 + i / N * (U1 - U0), f = frameAt(u);
    if (prev) len += f.p.distanceTo(prev); prev = f.p;
    for (const s of [-1, 1]) { pos.push(f.p.x + f.r.x * s * W / 2, 0.015, f.p.z + f.r.z * s * W / 2); uv.push(s < 0 ? 0 : 1, len / W); }
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } // faces up
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, decalMat(t)); m.receiveShadow = true; scene.add(m);
}
// a flat decal on the sand; upright ones are square to the view (whose screen-up is -z), whichever way the path bends
function decal(t, w, h, u, across, along = 0, turn = 0, upright = false) {
  const geo = new THREE.PlaneGeometry(w, h); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, decalMat(t)); m.receiveShadow = true;
  place(m, u, across, along, turn, 0.02);
  if (upright) m.rotation.y = turn;
  return m;
}

/* ---------- each stage: carved words, a diamond notch on the groove, and things from that time lying around ---------- */
const STRETCH = 1.5; // taller than drawn: the view looks at the sand at a slant
const notch = carve(160, 160, (g, w, h) => { g.beginPath(); g.moveTo(w / 2, 14); g.lineTo(w - 14, h / 2); g.lineTo(w / 2, h - 14); g.lineTo(14, h / 2); g.closePath(); g.lineWidth = 18; g.stroke(); }, { soft: 2, depth: 5 });
function carveStage(s, i) {
  const u = STAGE_U[i], cw = 1100, ch = 560;
  const t = carve(cw, ch, (g, w) => {
    g.lineWidth = 5; g.textAlign = 'center'; g.textBaseline = 'middle';
    const both = (txt, y) => { g.fillText(txt, w / 2, y); g.strokeText(txt, w / 2, y); };
    g.font = '60px "Press Start 2P", monospace'; both(s.years, 70);
    g.font = '700 150px Caveat, cursive'; both(s.title, 205);
    const role = s.role.length > 26 ? [s.role.slice(0, s.role.lastIndexOf(' ', 20)), s.role.slice(s.role.lastIndexOf(' ', 20) + 1)] : [s.role];
    g.font = '600 58px "DM Mono", monospace'; role.forEach((l, k) => both(l, 330 + k * 66));
    if (s.time) { g.font = '500 48px "DM Mono", monospace'; g.fillText(s.time, w / 2, 330 + role.length * 66 + 20); }
    g.fillRect(w / 2 - 200, ch - 30, 400, 12); // an underline, scratched in
  }, { soft: 3, depth: 4.5 });
  decal(t, 5.4, 5.4 * ch / cw * STRETCH, u, s.side * 4.0, 0, 0, true);
  decal(notch, 0.9, 0.9, u, 0);
  PROPS[s.key]?.(u, -s.side);
}

/* ---------- props ---------- */
const screenTex = (draw, w = 256, h = 160) => paint(w, h, draw);
const codeScreen = (seed) => screenTex((g, w, h) => {
  g.fillStyle = '#0d1a14'; g.fillRect(0, 0, w, h);
  let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const words = ['int main()', 'for (i = 0;', 'if (x > y)', 'return n;', 'def solve():', 'print(ans)', '#include', 'class Node', 'SELECT *', 'while (q)'];
  g.font = '14px monospace';
  for (let y = 18; y < h; y += 18) { g.fillStyle = R() < 0.3 ? '#ffd27a' : '#6bff9e'; g.fillText(' '.repeat(Math.floor(R() * 4)) + words[Math.floor(R() * words.length)], 12, y); }
});
const glow = map => new THREE.MeshBasicMaterial({ map, toneMapped: false });
const pic = (t, w, h, lit = false) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? glow(t) : std('#ffffff', { map: t, roughness: 0.85 }));
function monitor(screen, w = 0.9, h = 0.62) { // a monitor on a stand
  const g = new THREE.Group(), shell = std('#2a2c33');
  box(w, h, 0.07, shell, 0, h / 2 + 0.28, 0, g);
  const scr = pic(screen, w * 0.9, h * 0.84, true); scr.position.set(0, h / 2 + 0.28, 0.04); g.add(scr);
  box(0.08, 0.28, 0.08, shell, 0, 0.14, -0.02, g); box(0.36, 0.03, 0.24, shell, 0, 0.015, 0, g);
  return g;
}
function crt(screen) { // a chunky old computer
  const g = new THREE.Group(), body = std('#d9d2bf');
  box(0.9, 0.75, 0.8, body, 0, 0.375, 0, g);
  const scr = pic(screen, 0.66, 0.5, true); scr.position.set(0, 0.42, 0.401); g.add(scr);
  box(0.95, 0.05, 0.38, std('#cfc7b2'), 0, 0.025, 0.75, g); // keyboard
  return g;
}
function laptop(screen) {
  const g = new THREE.Group(), al = std('#b9bcc4', { metalness: 0.3, roughness: 0.4 });
  box(0.62, 0.03, 0.42, al, 0, 0.015, 0, g);
  const lid = new THREE.Group(); lid.position.set(0, 0.03, -0.21); lid.rotation.x = -0.32; g.add(lid);
  box(0.62, 0.4, 0.02, al, 0, 0.2, 0, lid);
  const scr = pic(screen, 0.56, 0.34, true); scr.position.set(0, 0.2, 0.011); lid.add(scr);
  return g;
}
function desk(w = 1.8, d = 0.8, top = '#f1ece3') { // a small office desk
  const g = new THREE.Group(), leg = std('#3b3d45');
  box(w, 0.05, d, std(top), 0, 0.74, 0, g);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.05, 0.72, 0.05, leg, x * (w / 2 - 0.06), 0.36, z * (d / 2 - 0.06), g);
  return g;
}
function chair(color = '#2f3a55') {
  const g = new THREE.Group(), c = std(color), m = std('#3b3d45');
  box(0.5, 0.07, 0.5, c, 0, 0.48, 0, g); box(0.5, 0.55, 0.07, c, 0, 0.8, 0.24, g);
  box(0.05, 0.45, 0.05, m, 0, 0.23, 0, g); box(0.5, 0.04, 0.08, m, 0, 0.02, 0, g); box(0.08, 0.04, 0.5, m, 0, 0.02, 0, g);
  return g;
}
function person(shirt, hair = '#2b1a10') { // a little low-poly designer
  const g = new THREE.Group();
  const body = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 4, 10), std(shirt))); body.position.y = 0.6; g.add(body);
  sph(0.17, std('#d9a27a'), 0, 1.22, 0, g, 14);
  const hairM = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(hair)); hairM.position.y = 1.25; g.add(hairM);
  return g;
}
function card(w, h, draw, px = 320) { // a flat UI card lying on the sand
  const t = paint(px, Math.round(px * h / w), draw), white = std('#ffffff');
  return shade(new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, h), [white, white, std('#ffffff', { map: t, roughness: 0.6 }), white, white, white]));
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function cursorArrow(color = '#16161d') { // a big pointer, like the one on every screen
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, -1.2); s.lineTo(0.3, -0.92); s.lineTo(0.52, -1.4); s.lineTo(0.7, -1.32); s.lineTo(0.48, -0.86); s.lineTo(0.88, -0.86); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); geo.translate(-0.4, 0, -0.7);
  return shade(new THREE.Mesh(geo, std(color)));
}
function books(colors, w = 0.9) { // a little stack
  const g = new THREE.Group();
  colors.forEach((c, k) => { const b = box(w - k * 0.06, 0.16, w * 0.68, std(c), 0, 0.08 + k * 0.16, 0, g); b.rotation.y = (k % 2 ? 1 : -1) * 0.12; });
  return g;
}
function academy() { // a small academic building: steps, columns, a pediment
  const g = new THREE.Group(), stone = std('#efe6d6', { flatShading: true }), shadowStone = std('#d8ccb6', { flatShading: true });
  box(3.4, 0.12, 2.4, shadowStone, 0, 0.06, 0, g); box(3.2, 0.12, 2.2, stone, 0, 0.18, -0.05, g); box(3.0, 0.12, 2.0, shadowStone, 0, 0.3, -0.1, g);
  box(2.6, 1.7, 1.2, std('#e2d4bd'), 0, 1.2, -0.45, g); // the hall behind the columns
  for (let k = 0; k < 5; k++) cyl(0.09, 0.1, 1.6, stone, -1.2 + k * 0.6, 1.16, 0.5, g, 10);
  box(2.9, 0.22, 1.9, stone, 0, 2.07, -0.05, g);
  const tri = new THREE.Shape(); tri.moveTo(-1.5, 0); tri.lineTo(1.5, 0); tri.lineTo(0, 0.6); tri.closePath();
  const ped = shade(new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.9, bevelEnabled: false }), std('#f4ecdd', { flatShading: true })));
  ped.position.set(0, 2.18, -1.0); g.add(ped);
  const sign = pic(paint(512, 96, (c, w, h) => { c.fillStyle = '#4a2a0c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe2ae'; c.font = '40px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('M.DES', w / 2, h / 2 + 2); }), 1.0, 0.19);
  sign.position.set(0, 2.07, 0.91); g.add(sign);
  for (const x of [-0.75, 0.75]) box(0.34, 0.5, 0.02, std('#7da7c9', { roughness: 0.2, metalness: 0.2 }), x, 1.3, 0.16, g); // windows
  box(0.42, 0.8, 0.02, std('#6b3f1d'), 0, 0.76, 0.16, g); // door
  return g;
}
const PROPS = {
  // 2020–2024: computers and code
  cse(u, s) {
    grab(place(crt(codeScreen(7)), u, s * 3.2, -1.3, s * 0.35));
    grab(place(crt(codeScreen(19)), u, s * 5.0, 1.0, s * -0.2));
    grab(place(laptop(codeScreen(31)), u, s * 2.4, 1.9, s * 0.5));
    ['</>', '{ }', 'C++', 'Python', 'Java', 'SQL', 'print()', '01'].forEach((tk, k, all) => {
      const t = carve(420, 200, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `500 ${tk.length > 4 ? 80 : 110}px "DM Mono", monospace`; g.fillText(tk, w / 2, h / 2); }, { soft: 2, depth: 4 });
      const a = (k / all.length) * Math.PI * 2;
      decal(t, 1.5, 1.0, u, s * (4.0 + Math.cos(a) * 2.2), Math.sin(a) * 3.0 - 0.3, (k % 3 - 1) * 0.25);
    });
  },
  // 2025: Multibagg, sole UX designer: UI pieces and a corporate desk
  multibagg(u, s) {
    const d = grab(place(desk(), u, s * 4.6, -1.8, s * 0.15));
    const mon = monitor(screenTex((g, w, h) => { g.fillStyle = '#f4f6fb'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b6dff'; g.fillRect(0, 0, w, 22);
      g.strokeStyle = '#25b873'; g.lineWidth = 3; g.beginPath(); for (let x = 10; x < w - 10; x += 12) g.lineTo(x, 110 - Math.sin(x * 0.05) * 20 - x * 0.18); g.stroke();
      g.fillStyle = '#d6dbe8'; for (let k = 0; k < 3; k++) g.fillRect(12 + k * 80, 125, 70, 24); }));
    mon.position.set(0, 0.765, -0.15); d.add(mon);
    const c = chair(); c.position.set(0, 0, 0.65); c.rotation.y = Math.PI; d.add(c);
    const plant = new THREE.Group(); box(0.2, 0.22, 0.2, std('#c8b9a6'), 0, 0.11, 0, plant);
    for (let k = 0; k < 5; k++) { const leaf = shade(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 5), std('#3f8f5a'))); leaf.position.set(Math.cos(k * 1.3) * 0.05, 0.4, Math.sin(k * 1.3) * 0.05); leaf.rotation.set(Math.sin(k) * 0.4, 0, Math.cos(k) * 0.4); plant.add(leaf); }
    plant.position.set(0.75, 0.765, -0.2); d.add(plant);
    // UI pieces scattered on the sand: a portfolio chart card, a button, a colour palette, a toggle, and a pointer
    grab(place(card(1.8, 1.2, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1e2b'; g.font = '600 20px sans-serif'; g.fillText('Portfolio', 18, 34);
      g.fillStyle = '#25b873'; g.font = '700 26px sans-serif'; g.fillText('+12.4%', 18, 70);
      g.strokeStyle = '#3b6dff'; g.lineWidth = 4; g.beginPath(); for (let x = 18; x < w - 18; x += 14) g.lineTo(x, h - 40 - (x * 0.35) + Math.sin(x * 0.08) * 14); g.stroke(); }), u, s * 2.5, 1.3, s * -0.15, 0.02));
    grab(place(card(1.2, 0.4, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b6dff'; rr(g, 6, 6, w - 12, h - 12, (h - 12) / 2); g.fill();
      g.fillStyle = '#fff'; g.font = '700 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Invest', w / 2, h / 2 + 2); }), u, s * 4.3, 1.3, s * 0.3, 0.02));
    grab(place(card(1.5, 0.34, (g, w, h) => { ['#3b6dff', '#8a46ff', '#25b873', '#ffb35c', '#1b1e2b'].forEach((c, k) => { g.fillStyle = c; g.fillRect(k * w / 5, 0, w / 5, h); }); }), u, s * 3.2, 2.6, s * -0.4, 0.02));
    grab(place(card(0.8, 0.42, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#25b873'; rr(g, 20, 22, w - 40, h - 44, (h - 44) / 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(w - 20 - (h - 44) / 2, h / 2, (h - 56) / 2, 0, 7); g.fill(); }), u, s * 5.6, 0.4, s * 0.2, 0.02));
    grab(place(cursorArrow(), u, s * 3.4, -0.3, s * 0.5, 0.02));
  },
  // 2025–2026: Lemon Yellow, associate UX designer: a team around a table, a whiteboard of yellow stickies, another desk and laptop
  ly(u, s) {
    const team = grab(place(new THREE.Group(), u, s * 4.2, -0.6, 0));
    box(2.2, 0.05, 1.1, std('#f1ece3'), 0, 0.74, 0, team);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.05, 0.72, 0.05, std('#3b3d45'), x * 1.02, 0.36, z * 0.48, team);
    const l1 = laptop(screenTex((g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, 24); g.fillStyle = '#e4e4ea'; for (let k = 0; k < 4; k++) g.fillRect(14, 36 + k * 28, w - 28 - k * 30, 16); }));
    l1.position.set(-0.5, 0.765, 0.05); team.add(l1);
    const l2 = laptop(screenTex((g, w, h) => { g.fillStyle = '#1b1e2b'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.fillRect(16, 16, 90, 60); g.fillStyle = '#8a46ff'; g.fillRect(116, 16, 120, 60); g.fillStyle = '#3b6dff'; g.fillRect(16, 86, 220, 56); }));
    l2.position.set(0.5, 0.765, -0.05); l2.rotation.y = Math.PI; team.add(l2);
    [['#ffd23f', -0.6, 0.95, Math.PI], ['#3b6dff', 0.6, 0.95, Math.PI], ['#e76f51', -0.6, -0.95, 0], ['#25b873', 0.6, -0.95, 0], ['#8a46ff', 1.5, 0, -Math.PI / 2]]
      .forEach(([c, x, z, ry], k) => { const p = person(c, k % 2 ? '#1a1a1a' : '#4a2a14'); p.position.set(x, 0, z); p.rotation.y = ry; team.add(p); });
    const wb = grab(place(new THREE.Group(), u, s * 6.0, 1.6, s * -0.5)); // the whiteboard, covered in yellow stickies
    box(1.6, 1.0, 0.05, std('#fafafa'), 0, 1.3, 0, wb);
    for (const x of [-0.7, 0.7]) box(0.05, 1.3, 0.05, std('#8d9099'), x, 0.65, 0, wb);
    for (let k = 0; k < 9; k++) box(0.22, 0.22, 0.012, std(k % 4 === 3 ? '#ff9ec7' : '#ffe14d'), -0.5 + (k % 3) * 0.5, 1.6 - Math.floor(k / 3) * 0.3, 0.035, wb);
    const d = grab(place(desk(1.5, 0.75), u, s * 2.6, 2.4, s * -0.25)); // another desk and laptop, a little apart
    const l3 = laptop(screenTex((g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a46ff'; g.lineWidth = 3; for (let k = 0; k < 3; k++) g.strokeRect(14 + k * 80, 20, 66, 120); }));
    l3.position.set(0, 0.765, 0); d.add(l3);
    const c = chair('#ffd23f'); c.position.set(0, 0, 0.6); c.rotation.y = Math.PI; d.add(c);
    const lemon = sph(0.16, std('#ffe14d', { roughness: 0.5 }), 0, 0, 0, null, 14); lemon.scale.set(1.3, 1, 1); grab(place(lemon, u, s * 2.0, 1.0, 0, 0.14));
  },
  // 2026–2028: M.Des: a stack of books with a graduation cap, and an academic building
  mdes(u, s) {
    const g = grab(place(books(['#3b6dff', '#e76f51', '#25b873', '#8a46ff']), u, s * 2.3, 1.2, s * 0.3));
    const cap = new THREE.Group(); cap.position.set(0, 0.64, 0); cap.rotation.y = 0.5; g.add(cap);
    box(0.32, 0.14, 0.32, std('#1b1e2b'), 0, 0.07, 0, cap); box(0.7, 0.03, 0.7, std('#1b1e2b'), 0, 0.16, 0, cap);
    box(0.02, 0.22, 0.02, std('#ffd23f'), 0.3, 0.06, 0.3, cap);
    const hall = grab(place(academy(), u, s * 4.8, -1.2, 0)); hall.rotation.y = 0; // facade square to the view
  },
};

/* ---------- the museum of things she loves ---------- */
{
  const tiles = paint(256, 256, (g, w, h) => { g.fillStyle = '#e9cfa6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,80,40,.35)'; g.lineWidth = 3;
    for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, h); g.moveTo(0, k * 64); g.lineTo(w, k * 64); g.stroke(); } });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(11, 6.5);
  const W = MUSEUM.x1 - MUSEUM.x0, D = MUSEUM.z0 - MUSEUM.z1;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std('#ffffff', { map: tiles, roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.03, (MUSEUM.z0 + MUSEUM.z1) / 2); floor.receiveShadow = true; scene.add(floor);
  // the gate, with its sign
  const stone = std('#e2c99f', { flatShading: true });
  for (const x of [-2.7, 2.7]) { box(0.7, 3.4, 0.7, stone, x, 1.7, MUSEUM.z0, scene); box(0.9, 0.2, 0.9, stone, x, 3.45, MUSEUM.z0, scene); }
  box(6.4, 0.75, 0.5, std('#73461f'), 0, 3.55, MUSEUM.z0, scene);
  const sign = pic(paint(1024, 120, (g, w, h) => { g.fillStyle = '#8a5829'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a2a0c'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.font = '34px "Press Start 2P", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2008'; g.fillText('THE MUSEUM OF THINGS I LOVE', w / 2 + 3, h / 2 + 5); g.fillStyle = '#ffe2ae'; g.fillText('THE MUSEUM OF THINGS I LOVE', w / 2, h / 2 + 2); }), 6.2, 0.72);
  sign.position.set(0, 3.55, MUSEUM.z0 + 0.26); scene.add(sign);
}
function roomShell(def, cx, cz) {
  const { w: W, d: D, h: H, t: T } = ROOM, wallM = std(def.wall, { roughness: 0.9 });
  const floor = box(W, 0.1, D, std(def.floor, { roughness: 0.9 }), cx, 0.05, cz, scene); floor.castShadow = false;
  box(W, H, T, wallM, cx, H / 2, cz - D / 2, scene);
  box(T, H, D, wallM, cx - W / 2, H / 2, cz, scene);
  box(T, H, D, wallM, cx + W / 2, H / 2, cz, scene);
  for (const x of [-W / 2, W / 2]) box(T + 0.06, 0.08, D + 0.06, std('#ffffff', { roughness: 0.6 }), cx + x, H + 0.04, cz, scene); // white caps on the walls
  box(W + 0.06, 0.08, T + 0.06, std('#ffffff', { roughness: 0.6 }), cx, H + 0.04, cz - D / 2, scene);
  // the front wall around the doorway (the tour walks in and out through the middle)
  const front = new THREE.Group(), DW = 1.7, DH = 2.3, side = (W - DW) / 2; front.visible = false; scene.add(front);
  for (const s of [-1, 1]) box(side, H, T, wallM, cx + s * (DW / 2 + side / 2), H / 2, cz + D / 2, front);
  box(DW, H - DH, T, wallM, cx, DH + (H - DH) / 2, cz + D / 2, front);
  front.traverse(m => { m.castShadow = false; }); FRONTS.push(front);
  // a ceiling, so standing inside you see only the room. It faces down and is one-sided, so from above (the museum
  // overview) it isn't drawn at all and you still look straight into every room; it casts no shadow, so the light stays.
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W + T, D + T),
    std(new THREE.Color(def.wall).lerp(new THREE.Color('#ffffff'), 0.12).getStyle(), { roughness: 1 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, H, cz); ceil.castShadow = ceil.receiveShadow = false; scene.add(ceil);
  // a ceiling lamp: a warm glowing panel (the light itself follows you from room to room, see roomLight)
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.5), new THREE.MeshBasicMaterial({ color: '#ffe3b0', toneMapped: false }));
  lamp.position.set(cx, H - 0.04, cz - 1.4); scene.add(lamp);
  // its name, painted on the floor by the door
  const nameTex = (w, h, max) => paint(w, h, (g, W, Hh) => {
    g.fillStyle = def.label; g.fillRect(0, 0, W, Hh); g.strokeStyle = def.ink; g.globalAlpha = 0.35; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, Hh - 20); g.globalAlpha = 1;
    const txt = def.name.toUpperCase(), size = Math.min(max, (W - 70) / txt.length); // Press Start 2P is about 1em a letter: fit it to the width
    g.fillStyle = def.ink; g.font = `${size | 0}px "Press Start 2P", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, Hh / 2 + 3);
  });
  const label = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.9), new THREE.MeshStandardMaterial({ map: nameTex(1080, 180, 76), roughness: 0.8 }));
  label.rotation.x = -Math.PI / 2; label.position.set(cx, 0.105, cz + D / 2 - 0.6); label.receiveShadow = true; scene.add(label);
  // and a big sign on top of the back wall, readable from the museum's gate and from over the roofs; it leans back a little toward the sky view
  const sign = new THREE.Group(); sign.position.set(cx, H + 0.1, cz - D / 2); sign.rotation.x = -0.3; scene.add(sign);
  box(5.5, 1.2, 0.12, std('#2a1a10'), 0, 0.6, -0.07, sign);
  const face = pic(nameTex(1100, 220, 96), 5.3, 1.06, true); face.position.set(0, 0.6, 0.0); sign.add(face);
  const FY = 0.1; // the floor's top
  return {
    put: (obj, x, z, y = FY, ry = 0) => { obj.position.set(cx + x, y, cz + z); obj.rotation.y = ry; scene.add(obj); return obj; },
    back: (m, x, y) => { m.position.set(cx + x, y, cz - D / 2 + T / 2 + 0.012); scene.add(m); return m; },
    left: (m, z, y) => { m.rotation.y = Math.PI / 2; m.position.set(cx - W / 2 + T / 2 + 0.012, y, cz + z); scene.add(m); return m; },
    right: (m, z, y) => { m.rotation.y = -Math.PI / 2; m.position.set(cx + W / 2 - T / 2 - 0.012, y, cz + z); scene.add(m); return m; },
    front: (m, x, y) => { m.rotation.y = Math.PI; m.position.set(cx + x, y, cz + D / 2 - T / 2 - 0.012); front.add(m); return m; }, // shown with the front wall
    FY,
  };
}
function framed(t, w, h, frame = '#3a2a1c') { // a picture in a frame; its front faces +z
  const g = new THREE.Group();
  box(w + 0.12, h + 0.12, 0.05, std(frame), 0, 0, 0, g);
  const p = pic(t, w, h); p.position.z = 0.03; g.add(p);
  return g;
}
const loadPic = (src, fallback) => { if (!src) return fallback; const t = new THREE.TextureLoader().load(src); t.colorSpace = THREE.SRGBColorSpace; return t; };
/* ---------- the music room's band posters: tap one and a 30-second preview of the song plays (Apple's public previews) ---------- */
const POSTERS = [ // img, shape, band, song, Apple track id, its 30s preview, where it hangs
  ['beatles', 1, 'The Beatles', 'While My Guitar Gently Weeps', 1441133281, 'AudioPreview211/v4/32/31/ec/3231ec27-d757-cd03-2f28-08919284c82a/mzaf_14594164292007939728', 'front', 2.0, 1.5, 0.75],
  ['chainsmokers-coldplay', 749 / 742, 'The Chainsmokers & Coldplay', 'Something Just Like This', 1207120448, 'AudioPreview211/v4/64/7f/96/647f9601-aa94-3599-6c73-0143510b8b92/mzaf_13538528720942742126', 'back', -1.05, 2.0, 0.6],
  ['lumineers', 1, 'The Lumineers', 'Ophelia', 1754016949, 'AudioPreview211/v4/e8/a4/79/e8a4797e-db30-5093-283c-b64c1d9d9d72/mzaf_8442144519741055851', 'back', 0.3, 1.95, 0.6],
  ['pink-floyd', 518 / 800, 'Pink Floyd', 'Wish You Were Here', 1065973980, 'AudioPreview221/v4/ca/73/b0/ca73b075-9f43-5ba2-4a9c-494d2e2b1d6e/mzaf_16835053037302358726', 'right', 1.0, 1.45, 0.9],
  ['twenty-one-pilots', 540 / 800, 'Twenty One Pilots', 'Stressed Out', 974485474, 'AudioPreview221/v4/a9/74/e8/a974e8f2-0693-9371-bb6c-87047a486254/mzaf_1898989387861959316', 'right', 2.05, 1.45, 0.9],
  ['rhcp', 565 / 800, 'Red Hot Chili Peppers', 'Californication', 945575413, 'AudioPreview221/v4/fc/1a/01/fc1a01fe-375d-5cb2-93ef-55a693524abe/mzaf_6269587594887308656', 'left', -1.1, 1.45, 1.0],
  ['linkin-park', 491 / 800, 'Linkin Park', 'Numb', 590423552, 'AudioPreview211/v4/1f/9d/28/1f9d2810-2ac3-efbd-ef02-623691ff9cd2/mzaf_17560018091772095942', 'left', 0.6, 1.45, 1.0],
  ['strumbellas', 1, 'The Strumbellas', 'Spirits', 1771715850, 'AudioPreview211/v4/b3/ba/dc/b3badcf9-282d-def3-f050-cccb9e5d6a7a/mzaf_15962627985341854291', 'back', -2.2, 2.0, 0.6],
].map(([img, a, band, song, id, pv, wall, at, y, h]) => ({ src: `media/posters/${img}.jpg`, a, band, song, id, url: `https://audio-ssl.itunes.apple.com/itunes-assets/${pv}.plus.aac.p.m4a`, wall, at, y, h }));
let song = null; // { P, audio }
const nowEl = document.createElement('div'); nowEl.id = 'now-song'; nowEl.setAttribute('aria-live', 'polite'); stage?.append(nowEl);
function showNow(text, stopBtn) {
  nowEl.textContent = text; nowEl.classList.toggle('show', !!text);
  if (stopBtn) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '■ stop'; b.addEventListener('click', stopSong); nowEl.append(b); }
}
function stopSong() {
  if (!song) return; const { P, audio } = song; song = null;
  audio.pause(); audio.removeAttribute('src'); P.frameM.emissive.set('#000000'); P.obj.scale.setScalar(1); showNow('');
}
let nowTimer = 0;
function flashNow(text) { showNow(text); clearTimeout(nowTimer); nowTimer = setTimeout(() => { if (!song) showNow(''); }, 3500); }
// Browsers only let sound start straight from a tap, so the song starts right here in the tap, from the stored preview.
// If Apple has moved that preview, a fresh one is looked up and played (a second tap may be needed on strict browsers).
function playPoster(P) {
  const again = song?.P === P; stopSong(); if (again) return; // tap the playing poster again to stop it
  if (space) stopSpace();
  const audio = new Audio(), me = song = { P, audio };
  audio.volume = 0.85;
  audio.addEventListener('playing', () => { if (song === me) showNow(`♪ ${P.song} · ${P.band}`, true); });
  audio.addEventListener('ended', () => { if (song === me) stopSong(); });
  P.frameM.emissive.set('#8a46ff'); P.frameM.emissiveIntensity = 0.9; P.obj.scale.setScalar(1.05);
  showNow(`♪ loading ${P.song}…`, true);
  const fail = msg => { if (song === me) { stopSong(); flashNow(msg); } };
  audio.src = P.url;
  audio.play().catch(async err => {
    if (song !== me) return;
    if (err?.name === 'NotAllowedError') return fail('your browser blocked the sound: tap the poster again');
    try { // the stored preview didn't load: ask Apple for the current one
      const r = await (await fetch(`https://itunes.apple.com/lookup?id=${P.id}`)).json(), url = r.results?.find(x => x.previewUrl)?.previewUrl;
      if (!url || song !== me) throw new Error('no preview');
      P.url = url; audio.src = url; await audio.play();
    } catch (e) { fail(e?.name === 'NotAllowedError' ? 'tap the poster again to play' : `couldn't load ${P.song} right now`); }
  });
}
const artTexs = new Map(), artTex = src => { if (!artTexs.has(src)) { const t = loadPic(src); t.anisotropy = 4; artTexs.set(src, t); } return artTexs.get(src); };

/* ---------- her sketchbook: opens over the page; Enter, → or "next" turns a page ---------- */
const BOOK = [{ cover: true }, ...ART.filter(p => !p.colour), ...ART.filter(p => p.colour), { end: true }];
const ARTS_IN_BOOK = BOOK.length - 2;
let sb = null;
function sbPage(i) {
  const el = document.createElement('div'), p = BOOK[i]; el.className = 'sb-page';
  if (!p) { el.classList.add('sb-none'); return el; }
  if (p.cover) { el.classList.add('sb-cover'); el.innerHTML = '<div class="sb-label"><p class="sb-title">sketchbook</p><p class="sb-by">Samiksha Anasane</p></div><p class="sb-tip">press Enter or → to open</p>'; return el; }
  if (p.end) { el.classList.add('sb-endp'); el.innerHTML = '<p>that\'s every page, for now.</p><p class="sb-more">more coming soon ✎</p>'; return el; }
  const img = new Image(); img.src = p.src; img.alt = `Artwork ${i} of ${ARTS_IN_BOOK}, by Samiksha`; img.decoding = 'async'; el.append(img);
  const n = document.createElement('span'); n.className = 'sb-num'; n.textContent = i; el.append(n);
  return el;
}
function buildSketchbook() {
  const d = document.createElement('dialog'); d.id = 'sketchbook'; d.setAttribute('aria-label', 'Samiksha\'s sketchbook');
  d.innerHTML = `<header><h2>my sketchbook</h2><button class="sb-close" type="button" aria-label="Close the sketchbook">✕</button></header>
    <div class="sb-book"><div class="sb-slot sb-left"></div><div class="sb-spine" aria-hidden="true"></div><div class="sb-slot sb-right"></div></div>
    <footer><button class="sb-prev" type="button">← prev</button><span class="sb-count" aria-live="polite"></span><button class="sb-next" type="button" autofocus>next →</button></footer>
    <p class="sb-hint">press Enter or → to turn the page · ← to go back · Esc to close</p>`;
  document.body.append(d);
  const $q = c => d.querySelector(c);
  sb = { d, k: 0, busy: false, L: $q('.sb-left'), R: $q('.sb-right'), book: $q('.sb-book'), count: $q('.sb-count'), prev: $q('.sb-prev'), next: $q('.sb-next') };
  $q('.sb-close').addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target === d) d.close(); }); // a click on the dark backdrop closes it
  sb.prev.addEventListener('click', () => sbTurn(-1)); sb.next.addEventListener('click', () => sbTurn(1));
  d.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.closest?.('.sb-close, .sb-prev')) return;
    if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); sbTurn(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); sbTurn(-1); }
  });
  matchMedia('(min-width: 760px)').addEventListener('change', () => { sb.k = 0; sbShow(); });
}
const sbTwo = () => matchMedia('(min-width: 760px)').matches; // two pages side by side; on narrow screens, one at a time
const sbMax = () => sbTwo() ? Math.floor(BOOK.length / 2) : BOOK.length - 1;
const sbSet = (slot, i) => slot.replaceChildren(sbPage(i));
function sbShow() {
  const { k } = sb, two = sbTwo();
  sb.book.classList.toggle('one', !two);
  if (two) { sbSet(sb.L, 2 * k - 1); sbSet(sb.R, 2 * k); } else sbSet(sb.R, k);
  const shown = (two ? [2 * k - 1, 2 * k] : [k]).filter(i => i >= 1 && i <= ARTS_IN_BOOK);
  sb.count.textContent = k === 0 ? 'cover' : shown.length ? `${shown.join('–')} / ${ARTS_IN_BOOK}` : 'the end';
  sb.prev.disabled = k === 0; sb.next.disabled = k >= sbMax();
  sb.book.classList.toggle('closed', k === 0); sb.book.classList.toggle('done', two && k === sbMax());
}
function sbTurn(dir) {
  if (sb.busy) { sb.queued = Math.max(-3, Math.min(3, (sb.queued || 0) + dir)); return; } // quick presses aren't lost: they turn next
  const k = sb.k, two = sbTwo(), to = k + dir;
  if (to < 0 || to > sbMax()) return;
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // a leaf turns over the right-hand page, around the spine
  const leaf = document.createElement('div'), front = sbPage(two ? (dir > 0 ? 2 * k : 2 * to) : (dir > 0 ? k : to)), back = two ? sbPage(dir > 0 ? 2 * k + 1 : 2 * k - 1) : sbPage(-1);
  leaf.className = 'sb-leaf' + (two ? '' : ' one'); front.classList.add('sb-face'); back.classList.add('sb-face', 'sb-back'); leaf.append(front, back);
  if (dir > 0) sbSet(sb.R, two ? 2 * to : to); else if (two) sbSet(sb.L, 2 * to - 1);
  sb.R.append(leaf); sb.busy = true;
  const frames = dir > 0 ? ['rotateY(0deg)', 'rotateY(-180deg)'] : ['rotateY(-180deg)', 'rotateY(0deg)'];
  const anim = leaf.animate(frames.map(transform => ({ transform })), { duration: quick ? 1 : 750, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
  anim.finished.then(() => { sb.k = to; leaf.remove(); sb.busy = false; sbShow(); const q = sb.queued || 0; sb.queued = 0; if (q) { sb.queued = q - Math.sign(q); sbTurn(Math.sign(q)); } });
}
function openSketchbook() {
  if (!sb) buildSketchbook();
  sb.k = 0; sb.queued = 0; sbShow(); sb.d.showModal(); sb.next.focus();
}

/* ---------- a tiny synth, for the piano, the ukulele and the cosmos room's space music ---------- */
let actx = null;
const AC = () => { actx ||= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; };
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
function tone(freq, when, dur, { type = 'triangle', vol = 0.2, attack = 0.005, cutoff = 0, out } = {}) {
  const c = AC(), o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + attack); g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  let node = o;
  if (cutoff) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; o.connect(f); node = f; }
  node.connect(g); g.connect(out || c.destination); o.start(when); o.stop(when + dur + 0.05);
}
const MELODY = [72, 74, 76, 79, 81, 79, 76, 74, 72, 67, 69, 72];
let melodyAt = 0;
function playPiano() { const c = AC(), n = MELODY[melodyAt++ % MELODY.length], t = c.currentTime; tone(NOTE(n), t, 1.6, { type: 'sine', vol: 0.28 }); tone(NOTE(n + 12), t, 0.7, { type: 'triangle', vol: 0.05 }); tone(NOTE(n - 12), t, 1.2, { type: 'sine', vol: 0.08 }); }
function strumUke() { const c = AC(), t = c.currentTime; [67, 60, 64, 72].forEach((n, k) => tone(NOTE(n), t + k * 0.035, 1.0, { type: 'sawtooth', vol: 0.06, cutoff: 1900 })); }
let space = null; // the cosmos room's slow, starry pad
function startSpace() {
  if (typeof stopSong === 'function') stopSong();
  if (space) return;
  const c = AC(), out = c.createGain(), lp = c.createBiquadFilter(), echo = c.createDelay(1), fb = c.createGain();
  out.gain.setValueAtTime(0, c.currentTime); out.gain.linearRampToValueAtTime(0.5, c.currentTime + 2.5); out.connect(c.destination);
  lp.type = 'lowpass'; lp.frequency.value = 1100; lp.connect(out);
  echo.delayTime.value = 0.42; fb.gain.value = 0.42; echo.connect(fb); fb.connect(echo); echo.connect(out);
  const CHORDS = [[48, 55, 64, 71], [45, 52, 60, 67, 71], [41, 48, 57, 64], [43, 50, 59, 62, 67]];
  let n = 0;
  const chord = () => {
    const t = c.currentTime + 0.05, ch = CHORDS[n++ % CHORDS.length];
    for (const m of ch) for (const det of [-4, 4]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = NOTE(m); o.detune.value = det;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035, t + 2.2); g.gain.linearRampToValueAtTime(0, t + 7.5);
      o.connect(g); g.connect(lp); o.start(t); o.stop(t + 7.6);
    }
    const PENTA = [79, 81, 84, 86, 88, 91, 93, 96];
    for (let k = 0; k < 5; k++) tone(NOTE(PENTA[Math.floor(Math.random() * PENTA.length)]), t + 0.6 + Math.random() * 5, 1.4, { type: 'sine', vol: 0.03, out: echo });
  };
  chord();
  space = { out, timer: setInterval(chord, 6000) };
  // pause her home song if it's following her down here, so the two don't clash
  const pill = $('music-pill'); if (pill && !pill.hidden && pill.dataset.state === 'on') pill.click();
}
function stopSpace() {
  if (!space) return;
  const { out, timer } = space; space = null; clearInterval(timer);
  const c = AC(); out.gain.cancelScheduledValues(c.currentTime); out.gain.setValueAtTime(out.gain.value, c.currentTime); out.gain.linearRampToValueAtTime(0, c.currentTime + 1.5);
  setTimeout(() => out.disconnect(), 1800);
}
let video = null;
if (MUSIC.video) { video = Object.assign(document.createElement('video'), { src: MUSIC.video, muted: true, loop: true, playsInline: true, crossOrigin: 'anonymous' }); }

/* ---------- her photo board: polaroids pinned to cork, next to the About me board; tap one to see it big ---------- */
const PHOTOS = [1, 2, 3, 4, 5].map(n => `media/photos/me-${n}.jpg`);
const photoAspect = [733 / 1000, 588 / 1000, 0.75, 0.75, 0.75];
{
  const B = PHOTO_BOARD, g = new THREE.Group(); g.position.set(B.x, 0, B.z); g.rotation.y = B.turn; scene.add(g);
  const wood = std('#73461f', { roughness: 0.85 });
  const cork = paint(512, 344, (c, w, h) => { c.fillStyle = '#c89a62'; c.fillRect(0, 0, w, h); let s = 9; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 2600; k++) { c.fillStyle = R() < 0.5 ? 'rgba(120,80,40,.35)' : 'rgba(240,200,150,.35)'; c.fillRect(R() * w, R() * h, 2 + R() * 3, 2 + R() * 3); } });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(B.w, B.h, 0.08), [wood, wood, wood, wood, std('#ffffff', { map: cork, roughness: 0.95 }), wood]);
  panel.position.y = B.y + B.h / 2; shade(panel); g.add(panel);
  for (const [w, h, x, y] of [[B.w + 0.14, 0.08, 0, B.y + B.h], [B.w + 0.14, 0.08, 0, B.y], [0.08, B.h, -B.w / 2 - 0.03, B.y + B.h / 2], [0.08, B.h, B.w / 2 + 0.03, B.y + B.h / 2]]) box(w, h, 0.12, wood, x, y, 0.01, g);
  for (const x of [-1.0, 1.0]) box(0.14, B.y + 0.6, 0.14, wood, x, (B.y + 0.6) / 2 - 0.3, -0.1, g);
  // a paper tag with its title
  const tag = pic(paint(420, 110, (c, w, h) => { c.fillStyle = '#fff8e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a2a0c'; c.font = '700 58px Caveat, cursive'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('snapshots of me', w / 2, h / 2 + 4); }), 1.1, 0.29);
  tag.position.set(0, B.y + B.h + 0.22, 0.09); tag.rotation.z = -0.03; g.add(tag);
  for (const x of [-0.42, 0.42]) box(0.012, 0.2, 0.012, std('#4a2a0c'), x, B.y + B.h + 0.12, 0.08, g); // two strings holding it up
  // the polaroids: three above, two below
  const spots = [[-0.92, 0.47, 0.05], [0, 0.5, -0.04], [0.92, 0.46, 0.06], [-0.46, -0.45, -0.05], [0.46, -0.44, 0.04]];
  const PINS = ['#ff5e7a', '#3b6dff', '#ffd23f', '#53c79a', '#8a46ff'];
  PHOTOS.forEach((src, i) => {
    const P = new THREE.Group(), [x, y, r] = spots[i], ph = 0.66, pw = ph * photoAspect[i];
    P.position.set(x, B.y + B.h / 2 + y, 0.05); P.rotation.z = r; g.add(P);
    box(pw + 0.08, ph + 0.16, 0.01, std('#fbf8f2', { roughness: 0.9 }), 0, -0.03, 0, P);
    const img = pic(artTex(src), pw, ph); img.position.set(0, 0.0, 0.007); P.add(img);
    sph(0.025, std(PINS[i], { roughness: 0.4 }), 0, ph / 2 + 0.01, 0.02, P, 10);
    grab(P, { fixed: true, onClick: () => openPhoto(i) });
  });
}
let pv = null;
function openPhoto(i) {
  if (!pv) {
    const d = document.createElement('dialog'); d.id = 'photo-view'; d.setAttribute('aria-label', 'Photos of Samiksha');
    d.innerHTML = `<button class="pv-close" type="button" aria-label="Close">✕</button><img alt=""><footer><button class="pv-prev" type="button" aria-label="Previous photo">←</button><span class="pv-count"></span><button class="pv-next" type="button" aria-label="Next photo">→</button></footer>`;
    document.body.append(d);
    pv = { d, i: 0, img: d.querySelector('img'), count: d.querySelector('.pv-count') };
    const show = k => { pv.i = (k + PHOTOS.length) % PHOTOS.length; pv.img.src = PHOTOS[pv.i]; pv.img.alt = `Photo ${pv.i + 1} of ${PHOTOS.length} of Samiksha`; pv.count.textContent = `${pv.i + 1} / ${PHOTOS.length}`; };
    pv.show = show;
    d.querySelector('.pv-close').addEventListener('click', () => d.close());
    d.querySelector('.pv-prev').addEventListener('click', () => show(pv.i - 1));
    d.querySelector('.pv-next').addEventListener('click', () => show(pv.i + 1));
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); show(pv.i + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); show(pv.i - 1); } });
  }
  pv.show(i); pv.d.showModal(); pv.d.querySelector('.pv-next').focus();
}

/* ---------- the rooms ---------- */
const ROOMS = {
  systems({ put, back, left }) {
    back(pic(paint(680, 260, (g, w, h) => { // a system map: a loop of boxes and arrows
      g.fillStyle = '#f7f7f2'; g.fillRect(0, 0, w, h);
      const nodes = [['people', 80, 70], ['needs', 330, 70], ['design', 580, 70], ['impact', 580, 190], ['feedback', 200, 190]];
      g.strokeStyle = '#1b1e2b'; g.lineWidth = 4; g.fillStyle = '#1b1e2b';
      const arrow = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - 14 * Math.cos(a - 0.4), y2 - 14 * Math.sin(a - 0.4)); g.lineTo(x2 - 14 * Math.cos(a + 0.4), y2 - 14 * Math.sin(a + 0.4)); g.fill(); };
      arrow(150, 70, 255, 70); arrow(405, 70, 505, 70); arrow(580, 98, 580, 160); arrow(505, 190, 290, 190); arrow(120, 190, 80, 100);
      g.font = '22px "DM Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
      nodes.forEach(([t, x, y], k) => { g.fillStyle = ['#ffd23f', '#9fd3ff', '#b9f0c9', '#ffb9a3', '#e3d2ff'][k]; g.fillRect(x - 72, y - 26, 144, 52); g.strokeRect(x - 72, y - 26, 144, 52); g.fillStyle = '#1b1e2b'; g.fillText(t, x, y); });
    }), 3.6, 1.38), 0, 1.12);
    // a little network of ideas: drag it anywhere, it keeps turning
    const net = grab(put(new THREE.Group(), -1.3, 0.2)), spin = new THREE.Group(); net.add(spin);
    const P = [V(0, 0.55, 0), V(0.7, 0.95, 0.2), V(-0.6, 1.05, -0.3), V(0.2, 1.5, -0.5), V(-0.3, 1.45, 0.55), V(0.75, 1.6, -0.35), V(-0.8, 0.6, 0.4)];
    const NODE_C = ['#ffd23f', '#53c79a', '#3b6dff', '#ff7a59', '#ffffff', '#9fd3ff', '#ffb35c'];
    P.forEach((p, k) => box(0.2, 0.2, 0.2, std(NODE_C[k], { emissive: NODE_C[k], emissiveIntensity: 0.25 }), p.x, p.y, p.z, spin));
    [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [1, 5], [4, 6], [0, 6], [3, 4]].forEach(([a, b]) => {
      const A = P[a], B = P[b], len = A.distanceTo(B), m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 6), std('#c9d3f2'));
      m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, V().subVectors(B, A).normalize()); spin.add(m);
    });
    box(0.5, 0.06, 0.5, std('#1b1e2b'), 0, 0.03, 0, net); cyl(0.02, 0.02, 0.55, std('#8d9099'), 0, 0.28, 0, net, 6);
    anim.push(t => { spin.rotation.y = t * 0.35; });
    // two gears on the back wall, meshing; tap them to spin them faster
    const gear = (r, n, color) => { const g = new THREE.Group(), m = std(color, { metalness: 0.35, roughness: 0.5, flatShading: true });
      const disc = shade(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 20), m)); disc.rotation.x = Math.PI / 2; g.add(disc);
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, tt = box(0.09, 0.11, 0.08, m, Math.cos(a) * (r + 0.04), Math.sin(a) * (r + 0.04), 0, g); tt.rotation.z = a; }
      const hub = shade(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.25, r * 0.25, 0.12, 10), std('#1b1e2b'))); hub.rotation.x = Math.PI / 2; g.add(hub); return g; };
    const g1 = back(gear(0.34, 12, '#ffd23f'), 2.45, 1.35), g2 = back(gear(0.24, 9, '#53c79a'), 2.45, 0.68);
    g1.position.z += 0.06; g2.position.z += 0.06;
    let boost = 1; const kick = () => { boost = 6; };
    grab(g1, { fixed: true, onClick: kick }); grab(g2, { fixed: true, onClick: kick });
    let ang = 0; anim.push((t, dt) => { boost = mix(boost, 1, 1 - Math.exp(-dt * 1.2)); ang += dt * 0.6 * boost; g1.rotation.z = ang; g2.rotation.z = -ang * 0.34 / 0.24 + 0.17; });
    // building blocks with words on them
    [['people', '#ffd23f'], ['needs', '#9fd3ff'], ['tools', '#b9f0c9'], ['impact', '#ffb9a3']].forEach(([w, c], k) => {
      const face = std('#ffffff', { map: paint(128, 128, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); g.strokeStyle = '#1b1e2b'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); g.fillStyle = '#1b1e2b'; g.font = '500 26px "DM Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w, W / 2, H / 2); }) });
      const b = shade(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), face));
      grab(put(b, 0.6 + (k % 2) * 0.6 + (k > 1 ? 0.25 : 0), 0.6 + (k > 1 ? 0.75 : 0), 0.1 + 0.21, k * 0.3));
    });
    left(pic(paint(320, 200, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1e2b'; g.font = '700 44px Caveat, cursive'; g.textAlign = 'center'; g.fillText('everything is', w / 2, 80); g.fillText('connected ↺', w / 2, 140); }), 1.4, 0.88), 0.6, 1.1);
  },
  ux({ put, back, right, FY }) {
    back(pic(paint(680, 260, (g, w, h) => { // an affinity wall of sticky notes
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      g.font = '20px "DM Mono", monospace'; g.fillStyle = '#1b1e2b'; ['pain points', 'needs', 'ideas'].forEach((t, k) => g.fillText(t, 30 + k * 220, 30));
      const C = ['#ffe14d', '#9fd3ff', '#b9f0c9'];
      let s = 9; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 3; k++) for (let n = 0; n < 7; n++) { const x = 30 + k * 220 + (n % 3) * 62 + R() * 6, y = 50 + Math.floor(n / 3) * 66 + R() * 6; g.fillStyle = C[k]; g.fillRect(x, y, 54, 54); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let l = 0; l < 3; l++) { g.beginPath(); g.moveTo(x + 8, y + 14 + l * 12); g.lineTo(x + 20 + R() * 26, y + 14 + l * 12); g.stroke(); } }
    }), 3.6, 1.38), 0, 1.12);
    right(pic(paint(640, 220, (g, w, h) => { // a journey map
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b6dff'; g.font = '20px "DM Mono", monospace'; g.fillText('user journey', 20, 30);
      ['discover', 'sign up', 'explore', 'act', 'return'].forEach((t, k) => { g.fillStyle = '#1b1e2b'; g.fillText(t, 20 + k * 124, 205); });
      const ys = [120, 80, 150, 70, 60]; g.strokeStyle = '#3b6dff'; g.lineWidth = 5; g.beginPath(); ys.forEach((y, k) => g.lineTo(60 + k * 124, y)); g.stroke();
      ys.forEach((y, k) => { g.fillStyle = y > 120 ? '#ff7a59' : '#25b873'; g.beginPath(); g.arc(60 + k * 124, y, 12, 0, 7); g.fill(); });
    }), 3.2, 1.1), 0.2, 1.12);
    // an easel with a wireframe
    const easel = grab(put(new THREE.Group(), -1.9, -0.6, FY, 0.35)), wood = std('#9a6533');
    for (const s of [-1, 1]) { const l = box(0.05, 1.6, 0.05, wood, s * 0.33, 0.78, 0, easel); l.rotation.z = s * 0.12; }
    const bl = box(0.05, 1.6, 0.05, wood, 0, 0.75, -0.3, easel); bl.rotation.x = -0.25;
    const boardM = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.03), [wood, wood, wood, wood, std('#fff', { map: paint(300, 228, (g, w, h) => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b1e2b'; g.lineWidth = 3; g.strokeRect(20, 16, w - 40, 30); g.strokeRect(20, 60, 120, 90); g.beginPath(); g.moveTo(20, 60); g.lineTo(140, 150); g.moveTo(140, 60); g.lineTo(20, 150); g.stroke();
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(160, 70 + k * 22); g.lineTo(w - 24 - k * 18, 70 + k * 22); g.stroke(); } g.fillStyle = '#3b6dff'; g.fillRect(20, 170, 110, 34);
    }) }), wood]);
    boardM.position.set(0, 1.18, 0.05); boardM.rotation.x = -0.12; shade(boardM); easel.add(boardM);
    // a table with a laptop and persona cards
    const tbl = grab(put(desk(1.6, 0.75, '#ffffff'), 0.9, 0.1, FY, -0.1));
    const lap = laptop(screenTex((g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b6dff'; g.fillRect(0, 0, w, 20); g.fillStyle = '#e4e4ea'; g.fillRect(14, 34, 100, 110); for (let k = 0; k < 4; k++) g.fillRect(126, 34 + k * 28, 110, 16); }));
    lap.position.set(-0.35, 0.765, 0); tbl.add(lap);
    const persona = card(0.42, 0.56, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb35c'; g.beginPath(); g.arc(w / 2, 70, 44, 0, 7); g.fill(); g.fillStyle = '#1b1e2b'; g.font = '22px "DM Mono", monospace'; g.textAlign = 'center'; g.fillText('persona', w / 2, 150); for (let k = 0; k < 4; k++) g.fillRect(30, 180 + k * 24, w - 60 - k * 20, 8); }, 240);
    persona.position.set(0.4, 0.79, 0.05); persona.rotation.y = 0.2; tbl.add(persona);
    // two phone mockups standing up
    const mock = seed => { const m = shade(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.76, 0.05), [std('#1b1e2b'), std('#1b1e2b'), std('#1b1e2b'), std('#1b1e2b'), glow(paint(150, 300, (g, w, h) => {
      g.fillStyle = '#f4f6fb'; g.fillRect(0, 0, w, h); g.fillStyle = seed ? '#3b6dff' : '#ff7a59'; g.fillRect(0, 0, w, 50); g.fillStyle = '#d6dbe8'; for (let k = 0; k < 5; k++) g.fillRect(14, 66 + k * 42, w - 28, 30); g.fillStyle = seed ? '#3b6dff' : '#ff7a59'; g.fillRect(14, h - 46, w - 28, 30);
    })), std('#1b1e2b')])); return m; };
    grab(put(mock(0), -0.7, 1.6, FY + 0.38, 0.2)); grab(put(mock(1), 0.1, 2.0, FY + 0.38, -0.25));
  },
  interaction({ put, back, right, FY }) {
    // a giant phone against the back wall
    const ph = put(new THREE.Group(), 0, -2.55);
    box(1.1, 1.7, 0.12, std('#1b1e2b'), 0, 0.85, 0, ph);
    const scr = pic(paint(220, 340, (g, w, h) => {
      g.fillStyle = '#f4f6fb'; g.fillRect(0, 0, w, h); g.fillStyle = '#20232f'; g.font = '18px "DM Mono", monospace'; g.fillText('settings', 16, 34);
      for (let k = 0; k < 4; k++) { const y = 60 + k * 52; g.fillStyle = '#e4e4ea'; g.fillRect(16, y, w - 32, 40); g.fillStyle = k % 2 ? '#c8c8d0' : '#25b873'; rr(g, w - 76, y + 10, 46, 20, 10); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(k % 2 ? w - 66 : w - 40, y + 20, 8, 0, 7); g.fill(); }
      g.fillStyle = '#ff7a59'; rr(g, 16, h - 70, w - 32, 44, 22); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('save', w / 2, h - 42);
    }), 0.96, 1.52, true);
    scr.position.set(0, 0.85, 0.065); ph.add(scr);
    // a big toggle: tap it
    const tog = grab(put(new THREE.Group(), -1.7, 0.3, FY)), base = std('#c8c8d0');
    box(1.2, 0.2, 0.5, base, 0, 0.1, 0, tog);
    const knob = box(0.48, 0.34, 0.48, std('#ffffff'), -0.33, 0.24, 0, tog);
    let on = false, kx = -0.33;
    tog.userData.grab.onClick = () => { on = !on; base.color.set(on ? '#25b873' : '#c8c8d0'); };
    anim.push((t, dt) => { kx = mix(kx, on ? 0.33 : -0.33, 1 - Math.exp(-dt * 14)); knob.position.x = kx; });
    // a slider: drag the knob along its track
    const SX = 0.6, SZ = 1.2;
    const trackM = put(new THREE.Group(), SX, SZ);
    box(2.0, 0.08, 0.16, std('#3b3d45'), 0, 0.04, 0, trackM);
    const fill = box(1, 0.09, 0.17, std('#ff7a59'), 0, 0.045, 0, trackM);
    const sk = put(box(0.3, 0.3, 0.3, std('#ffffff')), SX - 0.3, SZ, FY + 0.15);
    grab(sk, { noLift: true, constrain: p => { p.x = clamp(p.x, trackM.position.x - 1, trackM.position.x + 1); p.z = trackM.position.z; } });
    anim.push(() => { const k = clamp((sk.position.x - (trackM.position.x - 1)) / 2); fill.scale.x = Math.max(0.001, k * 2); fill.position.x = -1 + k; });
    // a big red button: press it
    const btn = grab(put(new THREE.Group(), 1.7, -0.7, FY));
    cyl(0.45, 0.5, 0.25, std('#20232f'), 0, 0.125, 0, btn, 20);
    const capM = std('#ff3b3b', { emissive: '#ff3b3b', emissiveIntensity: 0 }), capB = cyl(0.34, 0.34, 0.2, capM, 0, 0.33, 0, btn, 20);
    let press = 0; btn.userData.grab.onClick = () => { press = 1; };
    anim.push((t, dt) => { press = Math.max(0, press - dt * 2.5); capB.position.y = 0.33 - Math.sin(press * Math.PI) * 0.1; capM.emissiveIntensity = press * 1.2; });
    grab(put(cursorArrow('#ffffff'), -0.5, 1.9, FY + 0.01, 0.5));
    right(pic(paint(600, 220, (g, w, h) => { // button states
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.font = '18px "DM Mono", monospace'; g.textAlign = 'center';
      [['default', '#ff7a59', 0], ['hover', '#ff9479', 0], ['pressed', '#d95b3d', 4]].forEach(([t, c, dy], k) => { const x = 40 + k * 190; g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 6, 86, 150, 56); g.fillStyle = c; g.fillRect(x + dy, 80 + dy, 150, 56); g.fillStyle = '#fff'; g.fillText('button', x + 75 + dy, 114 + dy); g.fillStyle = '#20232f'; g.fillText(t, x + 75, 180); });
    }), 3.0, 1.1), 0.2, 1.12);
  },
  music({ put, back, left, right, front, FY }) {
    // a rug
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), std('#ffffff', { map: paint(256, 176, (g, w, h) => { g.fillStyle = '#c9563c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffb35c'; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); g.strokeStyle = '#2e2a44'; g.lineWidth = 4; g.strokeRect(28, 28, w - 56, h - 56); }) }));
    rug.rotation.x = -Math.PI / 2; put(rug, 0.3, 0.6, FY + 0.006); rug.rotation.z = 0; rug.receiveShadow = true;
    // an upright piano: tap it to play
    const piano = grab(put(new THREE.Group(), -1.6, -2.45), { onClick: playPiano }), black = std('#1c1a22', { roughness: 0.35 });
    box(1.5, 1.15, 0.5, black, 0, 0.575, 0, piano);
    const keys = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.3), [black, black, std('#ffffff', { map: paint(512, 110, (g, w, h) => {
      g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#9a9aa0'; for (let k = 0; k <= 21; k++) g.fillRect(k * w / 21, 0, 2, h);
      g.fillStyle = '#16141b'; for (let k = 0; k < 21; k++) if ([0, 1, 3, 4, 5].includes(k % 7) && k < 20) g.fillRect((k + 0.65) * w / 21, 0, w / 21 * 0.7, h * 0.62);
    }) }), black, black, black]);
    keys.position.set(0, 0.74, 0.36); shade(keys); piano.add(keys);
    box(1.5, 0.05, 0.36, black, 0, 0.69, 0.33, piano);
    box(0.9, 0.08, 0.36, black, 0, 0.47, 0.95, piano); for (const x of [-0.4, 0.4]) box(0.05, 0.43, 0.3, black, x, 0.22, 0.95, piano); // the bench
    // a ukulele leaning on the wall: tap to strum
    const uke = grab(put(new THREE.Group(), -0.35, -2.55, FY + 0.22, 0.15), { onClick: strumUke }), uw = std('#c98a4b', { roughness: 0.5 });
    const b1 = cyl(0.2, 0.2, 0.08, uw, 0, 0, 0, uke, 18), b2 = cyl(0.16, 0.16, 0.08, uw, 0, 0.27, 0, uke, 18); b1.rotation.x = b2.rotation.x = Math.PI / 2;
    const hole = cyl(0.06, 0.06, 0.01, std('#1c1a22'), 0, 0.15, 0.045, uke, 12); hole.rotation.x = Math.PI / 2;
    box(0.07, 0.48, 0.04, std('#6b3f1d'), 0, 0.62, 0.0, uke); box(0.1, 0.15, 0.04, std('#6b3f1d'), 0, 0.92, 0, uke);
    for (let k = 0; k < 4; k++) box(0.004, 0.88, 0.004, std('#f4f0e6'), -0.018 + k * 0.012, 0.42, 0.045, uke);
    uke.rotation.x = -0.16;
    // a microphone on a stand, for her greatest talent
    const mic = grab(put(new THREE.Group(), 1.0, -0.4)), metal = std('#9ea3ad', { metalness: 0.6, roughness: 0.35 });
    cyl(0.2, 0.22, 0.04, metal, 0, 0.02, 0, mic, 16); cyl(0.018, 0.018, 1.35, metal, 0, 0.7, 0, mic, 8);
    const head = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.1, 4, 10), std('#2c2c34', { roughness: 0.4 }))); head.position.set(0, 1.45, 0.05); head.rotation.x = 0.5; mic.add(head);
    // the record player, on a cabinet: the record turns
    const rp = grab(put(new THREE.Group(), 2.15, -2.45)), wood = std('#8a5829');
    box(1.0, 0.62, 0.5, wood, 0, 0.31, 0, rp); box(0.8, 0.08, 0.45, std('#2c2c34'), 0, 0.66, 0, rp);
    const rec = cyl(0.19, 0.19, 0.015, std('#141218', { roughness: 0.3 }), -0.08, 0.71, 0, rp, 24);
    cyl(0.06, 0.06, 0.017, std('#ffb35c'), 0, 0.001, 0, rec, 12);
    const arm = box(0.02, 0.02, 0.3, metal, 0.24, 0.73, 0, rp); arm.rotation.y = 0.4;
    anim.push((t, dt) => { rec.rotation.y -= dt * 3.5; });
    // a poster above the record player: a monkey lost in his music
    back(framed(loadPic('media/music-monkey.jpg'), 0.8, 0.8, '#f4f0e6'), 1.95, 1.68);
    // posters of the bands she loves: tap one to hear a bit of their best-known song
    for (const P of POSTERS) {
      const f = framed(artTex(P.src), P.h * P.a, P.h, '#141218'); P.frameM = f.children[0].material; P.obj = f;
      ({ back, left, right, front })[P.wall](f, P.at, P.y);
      grab(f, { fixed: true, onClick: () => playPoster(P) });
    }
    // her playlist: vinyl covers on the right wall
    MUSIC.playlist.slice(0, 6).forEach((s, k) => {
      const hue = ['#ff7a59', '#3b6dff', '#ffd23f', '#53c79a', '#ff9ec7', '#ffb35c'][k];
      const cover = framed(paint(256, 256, (g, w, h) => {
        g.fillStyle = hue; g.fillRect(0, 0, w, h); g.fillStyle = '#141218'; g.beginPath(); g.arc(w * 0.7, h * 0.42, 84, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(w * 0.7, h * 0.42, 22, 0, 7); g.fill();
        g.fillStyle = '#141218'; g.fillRect(0, h - 70, w, 70); g.fillStyle = '#fff'; g.font = '600 24px "DM Mono", monospace'; g.fillText(s.title, 14, h - 40); g.font = '18px "DM Mono", monospace'; g.fillText(s.artist, 14, h - 14);
      }), 0.56, 0.56, '#141218');
      right(cover, -1.9 + (k % 3) * 0.78, k < 3 ? 1.45 : 0.78);
    });
  },
  cosmos({ put, back, left, right, FY }) {
    const starsTex = (w, h, seed) => paint(w, h, (g, W, H) => {
      g.fillStyle = '#0d1236'; g.fillRect(0, 0, W, H);
      let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(255,${230 + R() * 25 | 0},${190 + R() * 60 | 0},${0.4 + R() * 0.6})`; const r = R() < 0.1 ? 3 : 1.5; g.fillRect(R() * W, R() * H, r, r); }
      g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = 1.5; g.beginPath(); let x = R() * W * 0.5, y = R() * H; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += 20 + R() * 50; y += (R() - 0.5) * 50; g.lineTo(x, y); g.fillStyle = '#fff6d8'; g.fillRect(x - 2, y - 2, 4, 4); } g.stroke();
    });
    const sky = (t, w) => { const m = pic(t, w, 1.86, true); return m; };
    back(sky(starsTex(620, 186, 3), 6.1), 0, 0.95); left(sky(starsTex(580, 186, 5), 5.7), 0, 0.95); right(sky(starsTex(580, 186, 7), 5.7), 0, 0.95);
    // beams across the top, with planets hanging from them; tap one to spin it
    const beamM = std('#e9e4f5');
    for (const z of [-1.2, 0.6]) put(box(ROOM.w - 0.1, 0.1, 0.1, beamM), 0, z, ROOM.h - 0.02);
    const planetTex = (a, b, bands) => paint(128, 64, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let k = 0; k < bands; k++) g.fillRect(0, (k + 0.3) * h / bands, w, h / bands * 0.35); });
    const PLANETS = [
      { r: 0.34, x: -1.8, z: -1.2, y: 1.15, map: planetTex('#e3b47c', '#b97a45', 6) },                  // banded giant
      { r: 0.22, x: -0.4, z: -1.2, y: 1.35, map: paint(128, 64, (g, w, h) => { g.fillStyle = '#3b6dff'; g.fillRect(0, 0, w, h); g.fillStyle = '#53c79a'; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 12, 7, 0, 0, 7); g.fill(); } }) }, // a blue-green world
      { r: 0.16, x: 0.9, z: -1.2, y: 1.45, map: planetTex('#d9573a', '#a63c25', 3) },                  // a red one
      { r: 0.28, x: 1.9, z: 0.6, y: 1.25, map: planetTex('#f2d48a', '#d8b066', 4), ring: true },       // ringed
      { r: 0.24, x: -1.3, z: 0.6, y: 1.4, moon: true },                                                // the moon
    ];
    PLANETS.forEach(pl => {
      const P = put(new THREE.Group(), pl.x, pl.z, pl.y);
      const body = sph(pl.r, pl.moon ? std('#d8d6d0', { flatShading: true, roughness: 1 }) : std('#ffffff', { map: pl.map, roughness: 0.8 }), 0, 0, 0, P, pl.moon ? 10 : 20);
      if (pl.ring) { const ring = new THREE.Mesh(new THREE.RingGeometry(pl.r * 1.35, pl.r * 2.0, 32), std('#e9d3a0', { side: THREE.DoubleSide, transparent: true, opacity: 0.85 })); ring.rotation.x = -Math.PI / 2 + 0.35; body.add(ring); }
      const len = ROOM.h - pl.y - pl.r; cyl(0.006, 0.006, len, std('#f4f0e6'), 0, pl.r + len / 2, 0, P, 4);
      let spin = 0.4, base = pl.y; grab(P, { fixed: true, onClick: () => { spin = 9; } });
      anim.push((t, dt) => { spin = mix(spin, 0.4, 1 - Math.exp(-dt)); body.rotation.y += dt * spin; P.position.y = base + Math.sin(t * 0.9 + pl.x) * 0.04; });
    });
    // little glowing stars on the floor, a telescope, a reading cushion and her books
    const tele = grab(put(new THREE.Group(), 1.6, 1.4, FY, -0.6)), dark = std('#2c2c34');
    for (let k = 0; k < 3; k++) { const l = box(0.04, 0.9, 0.04, dark, Math.cos(k * 2.1) * 0.18, 0.42, Math.sin(k * 2.1) * 0.18, tele); l.rotation.set(Math.sin(k * 2.1) * 0.25, 0, -Math.cos(k * 2.1) * 0.25); }
    const tube = cyl(0.07, 0.1, 0.95, std('#ffffff', { metalness: 0.3, roughness: 0.4 }), 0, 0.95, -0.1, tele, 14); tube.rotation.x = -0.95;
    const cushion = sph(0.42, std('#3b6dff', { roughness: 1 }), 0, 0, 0, null, 16); cushion.scale.set(1, 0.45, 1); grab(put(cushion, -1.6, 1.5, FY + 0.18));
    const bk = grab(put(books(['#ffe680', '#3b6dff', '#ff7a59'], 0.6), -0.5, 1.9, FY, 0.4));
    const open = card(0.6, 0.42, (g, w, h) => { g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a2150'; g.fillRect(w / 2 - 1, 0, 2, h); g.font = '700 30px Caveat, cursive'; g.fillText('cosmos', 24, 44); for (let k = 0; k < 6; k++) { g.fillRect(24, 64 + k * 22, w / 2 - 50, 4); g.fillRect(w / 2 + 24, 30 + k * 22, w / 2 - 50, 4); } g.beginPath(); g.arc(w * 0.75, h * 0.78, 22, 0, 7); g.fill(); }, 300);
    open.position.y = 0.5; open.rotation.y = -0.3; bk.add(open);
    const starM = new THREE.MeshBasicMaterial({ color: '#fff3c4', toneMapped: false });
    const twinkles = [];
    for (let k = 0; k < 26; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), starM); put(s, (Math.random() - 0.5) * 5.8, (Math.random() - 0.5) * 5.4, 0.7 + Math.random() * 1.1); twinkles.push(s); }
    anim.push(t => twinkles.forEach((s, k) => s.scale.setScalar(0.6 + 0.6 * Math.abs(Math.sin(t * 1.3 + k)))));
  },
  heart({ put, back, right, FY }) {
    // two armchairs turned toward each other, and a small table with two mugs: room to listen
    const armchair = color => { const g = new THREE.Group(), m = std(color, { roughness: 0.95 });
      box(0.8, 0.3, 0.75, m, 0, 0.3, 0, g); box(0.8, 0.62, 0.16, m, 0, 0.72, -0.32, g); for (const x of [-0.4, 0.4]) box(0.14, 0.42, 0.75, m, x, 0.45, 0, g);
      for (const x of [-0.32, 0.32]) for (const z of [-0.3, 0.3]) box(0.06, 0.15, 0.06, std('#6b3f1d'), x, 0.075, z, g); return g; };
    grab(put(armchair('#ff8fa3'), -1.7, 0.6, FY, Math.PI / 2 - 0.3));
    grab(put(armchair('#ffd1a6'), 0.5, 0.6, FY, -Math.PI / 2 + 0.3));
    const tbl = grab(put(new THREE.Group(), -0.6, 0.4)); cyl(0.28, 0.28, 0.04, std('#ffffff'), 0, 0.5, 0, tbl, 18); cyl(0.04, 0.06, 0.5, std('#c98a4b'), 0, 0.25, 0, tbl, 8);
    for (const [x, c] of [[-0.1, '#ffffff'], [0.12, '#ffd23f']]) cyl(0.055, 0.05, 0.11, std(c), x, 0.575, 0.02, tbl, 12);
    // a big heart near the back wall, beating gently; tap it
    const hs = new THREE.Shape(); hs.moveTo(0, -0.5); hs.bezierCurveTo(-0.1, -0.4, -0.6, -0.1, -0.6, 0.2); hs.bezierCurveTo(-0.6, 0.5, -0.25, 0.62, 0, 0.35); hs.bezierCurveTo(0.25, 0.62, 0.6, 0.5, 0.6, 0.2); hs.bezierCurveTo(0.6, -0.1, 0.1, -0.4, 0, -0.5);
    const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); hg.center();
    const heartM = std('#ff5e7a', { emissive: '#ff5e7a', emissiveIntensity: 0.25, roughness: 0.4 });
    const heart = grab(put(shade(new THREE.Mesh(hg, heartM)), 1.4, -2.3, 1.2), { fixed: true, onClick: () => { beat = 1; } });
    let beat = 0; anim.push((t, dt) => { beat = Math.max(0, beat - dt * 1.5); const b = 1 + 0.05 * Math.pow(Math.max(0, Math.sin(t * 2.6)), 8) + beat * 0.25 * Math.sin(beat * Math.PI); heart.scale.setScalar(b); heartM.emissiveIntensity = 0.25 + beat * 0.8; });
    // notes pinned on the back wall
    back(pic(paint(440, 220, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.fillStyle = '#eaa59b'; g.fillRect(0, 0, w, h);
      [['how are you,\nreally?', '#fff8e8', 20, 16, -0.05], ['you seemed\nquiet today :)', '#ffe14d', 230, 26, 0.06], ['the 2px\nmatters', '#d7f2ff', 40, 118, 0.04], ['thank you\nfor listening', '#ffd1dc', 236, 120, -0.04]].forEach(([t, c, x, y, r]) => {
        g.save(); g.translate(x + 85, y + 42); g.rotate(r); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(-81, -38, 170, 84); g.fillStyle = c; g.fillRect(-85, -42, 170, 84); g.fillStyle = '#d9473a'; g.beginPath(); g.arc(0, -36, 5, 0, 7); g.fill();
        g.fillStyle = '#4a2a0c'; g.font = '700 26px Caveat, cursive'; g.textAlign = 'center'; t.split('\n').forEach((l, k) => g.fillText(l, 0, -8 + k * 26)); g.restore();
      });
    }), 2.4, 1.2), -1.5, 1.15);
    // a tiny, detailed miniature on a pedestal, under a floating magnifying glass
    const ped = grab(put(new THREE.Group(), 2.0, 1.4)); box(0.6, 0.8, 0.6, std('#ffffff'), 0, 0.4, 0, ped);
    const mini = new THREE.Group(); mini.position.y = 0.8; ped.add(mini);
    box(0.36, 0.015, 0.36, std('#f6d9cf'), 0, 0.008, 0, mini); box(0.16, 0.01, 0.08, std('#c98a4b'), 0, 0.07, -0.06, mini);
    for (const x of [-0.07, 0.07]) box(0.008, 0.06, 0.008, std('#3b3d45'), x, 0.035, -0.06, mini);
    box(0.05, 0.035, 0.003, std('#3b6dff', { emissive: '#3b6dff', emissiveIntensity: 0.5 }), 0, 0.095, -0.08, mini); cyl(0.012, 0.016, 0.03, std('#c8b9a6'), 0.06, 0.09, -0.07, mini, 6); sph(0.02, std('#3f8f5a'), 0.06, 0.115, -0.07, mini, 6);
    box(0.05, 0.05, 0.05, std('#ff8fa3'), -0.08, 0.03, 0.06, mini); sph(0.018, std('#d9a27a'), -0.08, 0.075, 0.06, mini, 8);
    const mag = new THREE.Group(); mag.position.set(0, 1.18, 0.12); mag.rotation.x = -0.9; ped.add(mag);
    mag.add(shade(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 28), std('#2c2c34', { metalness: 0.5, roughness: 0.3 }))));
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.19, 28), new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1 })); mag.add(lens);
    const handle = box(0.05, 0.3, 0.04, std('#6b3f1d'), 0, -0.34, 0, mag); handle.castShadow = true;
    anim.push(t => { mag.position.y = 1.18 + Math.sin(t * 1.6) * 0.03; });
    right(pic(paint(420, 200, (g, w, h) => { g.fillStyle = '#fff8f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9473a'; g.font = '700 46px Caveat, cursive'; g.textAlign = 'center'; g.fillText('feel deeply.', w / 2, 84); g.fillText('notice everything.', w / 2, 144); }), 2.0, 0.95), 0.2, 1.15);
  },
  tea({ put, back, left, right, FY }) {
    // her poster on the back wall: tea first, apocalypse later
    back(framed(loadPic('media/tea-cat.jpg'), 0.9, 1.12, '#6b3f1d'), -1.55, 1.42);
    // a chalkboard menu over a little tea counter
    back(framed(paint(512, 280, (g, w, h) => {
      g.fillStyle = '#26302a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.06)'; for (let k = 0; k < 40; k++) g.fillRect(Math.random() * w, Math.random() * h, 60, 2);
      g.fillStyle = '#fff8e6'; g.textAlign = 'center'; g.font = '700 50px Caveat, cursive'; g.fillText('tea menu', w / 2, 52);
      g.font = '700 32px Caveat, cursive'; g.textAlign = 'left';
      [['masala chai', 'yes'], ['ginger tea', 'yes'], ['cutting chai', 'yes'], ['green tea', 'also yes'], ['any tea, really', 'YES']].forEach(([a, b], k) => { g.fillStyle = '#fff8e6'; g.fillText(a, 40, 98 + k * 34); g.fillStyle = '#ffd23f'; g.textAlign = 'right'; g.fillText(b, w - 40, 98 + k * 34); g.textAlign = 'left'; });
      g.fillStyle = '#9fd3a0'; g.textAlign = 'center'; g.font = '700 26px Caveat, cursive'; g.fillText('open 24 hours. always.', w / 2, h - 12);
    }), 1.7, 0.93, '#9a6533'), 1.25, 1.72);
    const counter = grab(put(new THREE.Group(), 1.25, -2.6)), wood = std('#9a6533'), cream = std('#fff8e6', { roughness: 0.4 });
    box(1.7, 0.86, 0.48, wood, 0, 0.43, 0, counter); box(1.8, 0.05, 0.54, std('#e9d8bd'), 0, 0.885, 0, counter);
    // tea tins and a kettle on the counter
    ['#5f8a4a', '#c9563c', '#ffd23f'].forEach((c, k) => { cyl(0.08, 0.08, 0.2 - k * 0.02, std(c), -0.65 + k * 0.2, 1.01 - k * 0.01, -0.05, counter, 12); cyl(0.082, 0.082, 0.02, std('#d8d6d0', { metalness: 0.5 }), -0.65 + k * 0.2, 1.11 - k * 0.02, -0.05, counter, 12); });
    const kettle = cyl(0.13, 0.16, 0.22, std('#c9cdd6', { metalness: 0.6, roughness: 0.3 }), 0.5, 1.02, 0, counter, 14); const ks = cyl(0.02, 0.03, 0.18, kettle.material, 0.16, 0.04, 0, kettle, 6); ks.rotation.z = -0.9;
    for (const x of [0.05, 0.22]) { cyl(0.04, 0.035, 0.09, std('#e8f2ee', { transparent: true, opacity: 0.75 }), x, 0.955, 0.12, counter, 10); cyl(0.036, 0.036, 0.005, std('#b5733c'), x, 0.99, 0.12, counter, 10); } // two cutting-chai glasses
    // a low table with floor cushions, a teapot and two cups
    const tbl = grab(put(new THREE.Group(), -0.4, 0.5)); cyl(0.62, 0.62, 0.06, std('#6b3f1d'), 0, 0.38, 0, tbl, 24); for (let k = 0; k < 4; k++) box(0.06, 0.36, 0.06, std('#4a2a0c'), Math.cos(k * Math.PI / 2 + 0.78) * 0.42, 0.18, Math.sin(k * Math.PI / 2 + 0.78) * 0.42, tbl);
    for (const [x, z, c] of [[-1.5, 0.4, '#c9563c'], [0.55, 1.2, '#5f8a4a'], [-1.25, 1.45, '#ffb35c']]) grab(put(box(0.6, 0.14, 0.6, std(c, { roughness: 1 })), x, z, FY + 0.07, x));
    const cups = [];
    for (const [x, z] of [[0.36, 0.22], [-0.25, -0.3]]) { const cup = new THREE.Group(); cup.position.set(x, 0.41, z); tbl.add(cup);
      cyl(0.075, 0.06, 0.1, cream, 0, 0.05, 0, cup, 14); cyl(0.068, 0.068, 0.005, std('#b5733c'), 0, 0.096, 0, cup, 14); cyl(0.11, 0.11, 0.012, cream, 0, 0.006, 0, cup, 16);
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.01, 6, 12), cream); h.position.set(0.085, 0.05, 0); cup.add(h); cups.push(cup); }
    // the teapot: tap it and it pours
    const pot = new THREE.Group(); pot.position.set(-0.05, 0.41, 0.22); tbl.add(pot);
    const potM = std('#ffffff', { map: paint(128, 64, (g, w, h) => { g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#5f8a4a'; g.fillRect(0, 26, w, 6); g.fillStyle = '#c9563c'; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(8 + k * 16, 44, 4, 0, 7); g.fill(); } }), roughness: 0.35 });
    const tilt = new THREE.Group(); pot.add(tilt);
    const body = sph(0.2, potM, 0, 0.17, 0, tilt, 20); body.scale.set(1, 0.82, 1);
    cyl(0.07, 0.09, 0.05, potM, 0, 0.33, 0, tilt, 14); sph(0.03, std('#5f8a4a'), 0, 0.37, 0, tilt, 8);
    const spout = cyl(0.025, 0.045, 0.24, potM, 0.25, 0.22, 0, tilt, 10); spout.rotation.z = -0.95;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 8, 16, Math.PI * 1.2), potM); handle.position.set(-0.2, 0.18, 0); handle.rotation.z = Math.PI * 0.4; shade(handle); tilt.add(handle);
    const stream = cyl(0.012, 0.012, 0.14, std('#b5733c', { roughness: 0.2 }), 0.41, 0.17, 0, pot, 6); stream.visible = false;
    let pour = 0;
    tbl.userData.grab = { onClick: () => { pour = 1; } }; // tap the table or the teapot; drag to move it all
    // steam over the cups, a little more while it pours
    const steamM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false }), puffs = [];
    cups.forEach(c => { for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), steamM.clone()); c.add(s); puffs.push({ s, k }); } });
    anim.push((t, dt) => {
      pour = Math.max(0, pour - dt * 0.45);
      const a = Math.sin(Math.min(1, (1 - pour) * 1.4) * Math.PI) * (pour > 0 ? 1 : 0);
      tilt.rotation.z = -a * 0.55; stream.visible = a > 0.7;
      puffs.forEach(({ s, k }) => { const f = (t * 0.35 + k / 4) % 1; s.position.set(Math.sin(t * 1.5 + k * 2) * 0.03, 0.12 + f * 0.4, 0); s.scale.setScalar(0.6 + f * 1.6); s.material.opacity = (1 - f) * (0.3 + pour * 0.3); });
    });
    // a clock on the left wall: every hour is tea o'clock
    const clock = left(new THREE.Group(), -1.3, 1.85);
    const face = pic(paint(256, 256, (g, w, h) => {
      g.fillStyle = '#fff8e6'; g.beginPath(); g.arc(w / 2, h / 2, 124, 0, 7); g.fill(); g.strokeStyle = '#6b3f1d'; g.lineWidth = 10; g.stroke();
      g.fillStyle = '#4a2a0c'; g.font = '700 30px Caveat, cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillText('tea', w / 2 + Math.sin(a) * 92, h / 2 - Math.cos(a) * 92); }
    }), 0.62, 0.62); clock.add(face);
    const hand = (len, wd) => { const p = new THREE.Group(); p.position.z = 0.01; const m = box(wd, len, 0.01, std('#4a2a0c'), 0, len / 2, 0, p); m.castShadow = false; clock.add(p); return p; };
    const hh = hand(0.15, 0.02), mh = hand(0.22, 0.014);
    anim.push(t => { mh.rotation.z = -t * 0.8; hh.rotation.z = -t * 0.8 / 12; });
    // her rule, handwritten
    left(pic(paint(440, 220, (g, w, h) => {
      g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a2a0c'; g.font = '700 38px Caveat, cursive'; g.textAlign = 'center';
      g.fillText('offer me a tea at any', w / 2, 62); g.fillText('time of the day.', w / 2, 104); g.fillStyle = '#c9563c'; g.font = '700 46px Caveat, cursive'; g.fillText("I won't say no.", w / 2, 168);
    }), 1.7, 0.85), 0.6, 1.4);
    // and the truth, in lights
    right(pic(paint(512, 128, (g, w, h) => { g.fillStyle = '#2a1a10'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd9a0'; g.font = '700 64px Caveat, cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('tea is my weakness', w / 2, h / 2 + 4); }), 2.2, 0.55, true), -0.4, 1.95);
  },
  art({ put, back, left, right, front, FY }) {
    // hang every piece, salon style: colour pieces big (spanning two rows), pencil pieces in stacked pairs around them
    const BIG = 1.2, SMALL = 0.56, GAP = 0.2, Y_HI = 1.9, Y_LO = 1.1, Y_MID = 1.5;
    const colour = ART.filter(p => p.colour), pencil = ART.filter(p => !p.colour);
    const WALLS = [ // where, how long, which colour pieces, how many pencil pieces
      { hang: back, from: -3.0, len: 6.0, big: [colour[0], colour[2], colour[1]], n: 4 },
      { hang: left, from: -2.75, len: 5.3, big: [colour[3]], n: 7 },
      { hang: right, from: -2.75, len: 5.3, big: [colour[4]], n: 7 },
      { hang: front, from: -3.05, len: 2.1, big: [], n: 3 },
      { hang: front, from: 0.95, len: 2.1, big: [], n: 2 },
    ];
    let next = 0;
    for (const wall of WALLS) {
      const smalls = pencil.slice(next, next + wall.n); next += wall.n;
      const cols = []; // a column is one big piece, or two small ones stacked
      for (let k = 0; k < smalls.length; k += 2) cols.push(smalls.slice(k, k + 2));
      // bigs go in the middle, small columns around them
      const half = Math.ceil(cols.length / 2), order = [...cols.slice(0, half), ...wall.big.map(p => [p]), ...cols.slice(half)];
      const width = c => c.length === 1 && c[0].colour ? BIG * c[0].a : Math.max(...c.map(p => SMALL * p.a));
      const used = order.reduce((s, c) => s + width(c), 0), sc = Math.min(1, (wall.len - GAP * (order.length + 1)) / used);
      const gap = (wall.len - used * sc) / (order.length + 1);
      let u = wall.from + gap;
      for (const c of order) {
        const w = width(c) * sc, mid = u + w / 2;
        c.forEach((p, k) => {
          const h = (p.colour ? BIG : SMALL) * sc, y = p.colour || c.length === 1 ? Y_MID : (k ? Y_LO : Y_HI);
          wall.hang(framed(artTex(p.src), h * p.a, h, p.colour ? '#c9a46a' : '#2c2c34'), mid, y);
        });
        u += w + gap;
      }
    }
    // an easel with a canvas in progress, a palette and a jar of brushes
    const easel = grab(put(new THREE.Group(), 1.7, 0.9, FY, -0.35)), wood = std('#9a6533');
    for (const s of [-1, 1]) { const l = box(0.05, 1.6, 0.05, wood, s * 0.33, 0.78, 0, easel); l.rotation.z = s * 0.12; }
    const back3 = box(0.05, 1.6, 0.05, wood, 0, 0.75, -0.3, easel); back3.rotation.x = -0.25;
    const cv = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.03), [wood, wood, wood, wood, std('#fff', { map: paint(260, 200, (g, w, h) => { g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#e3b47c'; g.fillRect(0, h * 0.6, w, h * 0.4); g.strokeStyle = '#8f5c2e'; g.lineWidth = 5; g.beginPath(); g.moveTo(20, h * 0.8); g.bezierCurveTo(80, h * 0.6, 140, h * 0.95, 220, h * 0.7); g.stroke(); g.fillStyle = '#ff7a59'; g.beginPath(); g.arc(w * 0.7, h * 0.35, 26, 0, 7); g.fill(); }) }), wood]);
    cv.position.set(0, 1.15, 0.05); cv.rotation.x = -0.12; shade(cv); easel.add(cv);
    grab(put(card(0.5, 0.36, (g, w, h) => { g.fillStyle = '#c98a4b'; g.fillRect(0, 0, w, h); ['#ff7a59', '#3b6dff', '#ffd23f', '#53c79a', '#ffffff'].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.arc(40 + k * 50, 50 + (k % 2) * 40, 16, 0, 7); g.fill(); }); }, 300), 0.9, 1.8, FY + 0.02, 0.3));
    const jar = grab(put(new THREE.Group(), 2.3, 1.9)); cyl(0.1, 0.09, 0.2, std('#cfe8f2', { transparent: true, opacity: 0.7 }), 0, 0.1, 0, jar, 12);
    ['#ff7a59', '#3b6dff', '#ffd23f'].forEach((c, k) => { const b = cyl(0.012, 0.012, 0.42, std('#c98a4b'), (k - 1) * 0.04, 0.3, 0, jar, 6); b.rotation.z = (k - 1) * 0.2; cyl(0.02, 0.01, 0.06, std(c), 0, 0.22, 0, b, 6); });
    // a table with her sketchbook on it: tap it (or the button in Riff's bubble) to open it and turn the pages
    const tbl = grab(put(new THREE.Group(), -0.75, 0.75), { onClick: openSketchbook });
    box(1.2, 0.05, 0.75, std('#f4f0e6'), 0, 0.76, 0, tbl); for (const x of [-0.52, 0.52]) for (const z of [-0.3, 0.3]) box(0.05, 0.74, 0.05, std('#3b3d45'), x, 0.37, z, tbl);
    const book = new THREE.Group(); book.position.set(0, 0.79, 0.02); book.rotation.y = 0.12; tbl.add(book);
    const cover = std('#ffffff', { map: paint(300, 220, (g, w, h) => {
      g.fillStyle = '#2c2c34'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a46a'; g.fillRect(24, 60, w - 48, 100);
      g.fillStyle = '#2c2c34'; g.font = '700 46px Caveat, cursive'; g.textAlign = 'center'; g.fillText('sketchbook', w / 2, 118); g.font = '700 24px Caveat, cursive'; g.fillText('samiksha', w / 2, 148);
    }), roughness: 0.8 });
    const pages = std('#f6f1e4'), bk = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.045, 0.37), [pages, pages, cover, pages, pages, pages]); shade(bk); book.add(bk);
    for (let k = 0; k < 9; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 5, 10), std('#b8bcc6', { metalness: 0.7, roughness: 0.3 })); r.position.set(-0.2 + k * 0.05, 0.0, -0.185); r.rotation.y = Math.PI / 2; book.add(r); }
    // a little glowing tag over the book, so it's clear it opens
    const tag = pic(paint(320, 80, (g, w, h) => { g.fillStyle = '#8a46ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 40px Caveat, cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('tap to open me ✎', w / 2, h / 2 + 2); }), 0.4, 0.1, true);
    tag.position.set(0, 1.25, 0); tbl.add(tag);
    anim.push(t => { tag.position.y = 1.0 + Math.sin(t * 2.2) * 0.025; tag.quaternion.copy(camera.quaternion); });
  },
};
INTERESTS.forEach((def, i) => { const [cx, cz] = ROOM_AT[i]; ROOMS[def.key](roomShell(def, cx, cz), def); });
// inside a room the ceiling shuts out the sky, so one warm light (and a soft fill) moves into whichever room you're standing in
const roomLight = new THREE.PointLight('#ffd9a8', 0, 11, 1.4), roomFill = new THREE.PointLight('#c9d4ff', 0, 9, 1.2);
scene.add(roomLight, roomFill);
function lightRooms(at, dt) {
  const i = ROOM_AT.findIndex(([cx, cz]) => Math.abs(at.x - cx) < ROOM.w / 2 + 0.6 && Math.abs(at.z - cz) < ROOM.d / 2 + 0.6 && at.y < ROOM.h + 0.3);
  FRONTS.forEach((f, k) => { const [cx, cz] = ROOM_AT[k]; f.visible = Math.abs(at.x - cx) < ROOM.w / 2 && Math.abs(at.z - cz) < ROOM.d / 2 && at.y < ROOM.h; });
  if (i >= 0) { const [cx, cz] = ROOM_AT[i]; roomLight.position.set(cx, ROOM.h - 0.3, cz - 0.3); roomFill.position.set(cx, EYE, cz + ROOM.d / 2 - 0.6); }
  const k = 1 - Math.exp(-dt * 8);
  roomLight.intensity += ((i >= 0 ? 9 : 0) - roomLight.intensity) * k;
  roomFill.intensity += ((i >= 0 ? 3 : 0) - roomFill.intensity) * k;
}

/* ---------- Riff's saucer (the same craft as the work section's) ---------- */
const ship = new THREE.Group(); scene.add(ship);
const riff = new THREE.Group();
{
  const prof = [[0, -0.42], [0.5, -0.4], [1.1, -0.28], [1.6, -0.06], [1.72, 0.02], [1.6, 0.1], [1.1, 0.2], [0.78, 0.27]].map(([x, y]) => new THREE.Vector2(x, y));
  const flatS = o => ({ flatShading: true, ...o });
  ship.add(shade(new THREE.Mesh(new THREE.LatheGeometry(prof, 14), std('#53c79a', flatS()))));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.09, 4, 16), std('#ffb35c', flatS())); rim.rotation.x = Math.PI / 2; rim.position.y = 0.03; ship.add(rim);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.84, 0.24, 12, 1, true), std('#ffa94d', flatS({ side: THREE.DoubleSide }))); collar.position.y = 0.36; ship.add(collar);
  const lights = new THREE.MeshBasicMaterial({ color: '#ffe680', toneMapped: false });
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.2), lights); m.position.set(Math.cos(a) * 1.3, 0.14, Math.sin(a) * 1.3); ship.add(m); }
  riff.position.y = 0.72; ship.add(riff);
  const body = shade(new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), std('#eef1fa', flatS()))); body.scale.set(1, 1.05, 0.95); riff.add(body);
  for (const x of [-0.2, 0.2]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.19, 0.07), new THREE.MeshBasicMaterial({ color: '#14162e' })); e.position.set(x, 0.06, 0.56); riff.add(e); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.06, 4, 10, Math.PI), std('#3d4380', flatS())); band.position.y = 0.04; riff.add(band);
  for (const sd of [-1, 1]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.14, 8), std('#d158ff', flatS())); cup.rotation.z = Math.PI / 2; cup.position.set(sd * 0.64, 0.02, 0); riff.add(cup); }
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 6), std('#c3cbe3')); ant.position.y = 0.78; riff.add(ant);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); tip.position.y = 0.97; riff.add(tip);
  const lamp = new THREE.PointLight('#ffcf8a', 3, 6, 2); lamp.position.y = -0.7; ship.add(lamp);
}
// the puff of sand when it touches down
const PUFF = 120, puffPos = new Float32Array(PUFF * 3), puffVel = [], puffGeo = new THREE.BufferGeometry();
for (let i = 0; i < PUFF; i++) { const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 2.5; puffVel.push(V(Math.cos(a) * sp, 0.5 + Math.random() * 1.2, Math.sin(a) * sp)); }
puffGeo.setAttribute('position', new THREE.BufferAttribute(puffPos, 3));
const puffMat = new THREE.PointsMaterial({ color: '#f3d3a2', size: 0.09, transparent: true, opacity: 0, depthWrite: false });
scene.add(new THREE.Points(puffGeo, puffMat));
let puffAge = 9;

/* ---------- where the camera and the saucer are at each place ---------- */
const pad = V();
function buildPoses() {
  const ph = phone();
  // the board, seen nearly square on; the saucer lands just in front of it, a little to the left
  const a = ph ? 0.2 : 0.1, dir = V(Math.sin(a), 0, Math.cos(a)), side = V(dir.z, 0, -dir.x), c = V(boardCenter.x, BOARD.y + BOARD.h / 2, boardCenter.z);
  pad.copy(boardCenter).addScaledVector(dir, ph ? 2.0 : 1.7).addScaledVector(side, ph ? 0.9 : 2.1).setY(0.2); // a step to the right of the board, toward the path
  let D = 5.2;
  if (ph) { const hf = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect); D = Math.max(5.2, (BOARD.w / 2 + 0.15) / Math.tan(hf)); }
  const set = (k, pos, look, shipP, sc) => Object.assign(K[k], { pos, look, ship: shipP, sc });
  set('sky', pad.clone().add(V(3, 15, 18)), pad.clone().add(V(-1, 3, -10)), pad.clone().add(V(-3, 14, -4)), 0.44);
  set('board', c.clone().addScaledVector(dir, D).setY(ph ? 2.4 : 2.3), c.clone().add(V(ph ? 0 : 0.35, -0.3, 0)), pad.clone(), 0.34);
  { // the photo board, square on; the saucer hovers just to its right
    const B = PHOTO_BOARD, n = V(Math.sin(B.turn), 0, Math.cos(B.turn)), r = V(n.z, 0, -n.x), pc = V(B.x, B.y + B.h / 2, B.z);
    let PD = 4.4; if (ph) { const hf = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect); PD = Math.max(4.4, (B.w / 2 + 0.2) / Math.tan(hf)); }
    set('photos', pc.clone().addScaledVector(n, PD).setY(ph ? 2.2 : 2.05), pc.clone().add(V(0, -0.15, 0)).addScaledVector(r, ph ? 0 : 0.35),
      pc.clone().addScaledVector(r, ph ? 0.9 : 2.2).addScaledVector(n, 0.9).setY(ph ? 3.2 : 2.3), 0.3);
  }
  // each stage: a little above the sand, looking ahead at a slant; the saucer drops into the stage, among its things
  STAGES.forEach((s, i) => {
    const u = STAGE_U[i], f = frameAt(u), k = K['stage' + i];
    const tgt = f.p.clone().addScaledVector(f.r, s.side * (ph ? 2.6 : 0.5));
    const pos = tgt.clone().add(ph ? V(0, 8.2, 9.6) : V(0, 5.6, 7.4));
    const shipP = ph ? f.p.clone().addScaledVector(f.t, -2.4).setY(1.3) : f.p.clone().addScaledVector(f.r, -s.side * 2.4).addScaledVector(f.t, 0.6).setY(1.25);
    set('stage' + i, pos, tgt, shipP, 0.4); k.u = u; k.P = f.p.clone();
  });
  // the museum, whole, from high above; the saucer waits at the gate
  const mz = (MUSEUM.z0 + MUSEUM.z1) / 2;
  set('museum', ph ? V(0, 54, mz + 20) : V(0, 26, mz + 26), V(0, 0, mz - 1), V(0, 2.4, MUSEUM.z0 + 2.4), 0.5);
  // each room: seen by someone standing just inside its door, eyes at 1.6 m, looking in at the back wall.
  // Riff hovers inside, a little off to the side. `door` and `over` are the way out: through the door, then up over the roofs.
  INTERESTS.forEach((r, i) => {
    const [cx, cz] = ROOM_AT[i], front = cz + ROOM.d / 2, k = K['room' + i];
    set('room' + i, V(cx, EYE, front - (ph ? 0.15 : 0.25)), V(cx, ph ? 0.95 : 1.0, cz - ROOM.d / 2),
      ph ? V(cx + 0.5, 1.75, cz - 0.4) : V(cx + 1.7, 1.45, cz - 0.7), ph ? 0.22 : 0.26);
    k.door = V(cx, EYE, front + 1.6); k.over = V(cx, ROOM.h + 1.1, front + 2.4);
  });
  routes.clear();
  set('end', V(0, 7, MUSEUM.z0 + 9), V(0, 5, -150), V(0, 9, MUSEUM.z1 - 6), 0.5);
}

/* ---------- the pixel pass, as in the work section: render small, then step brightness with an ordered (Bayer) dither ----------
   Finer than the work section's (2 screen pixels per scene pixel, a few more levels) so the board and the carvings stay readable.
   The render target holds linear HDR light, so the pass also does the tone mapping (ACES, as the scene was lit for). */
const PX = 1; // full resolution, so text in the scene stays readable; the dither below still works in 2px cells
const rt = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType });
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), post = new THREE.Scene();
post.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: rt.texture }, exposure: { value: 0.92 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float exposure; varying vec2 vUv;
    float b2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
    float bayer(vec2 a) { return b2(0.5 * a) * 0.25 + b2(a); }
    vec3 aces(vec3 x) { x *= exposure * 0.6; return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    void main() {
      vec3 c = toSRGB(aces(max(texture2D(tDiffuse, vUv).rgb, 0.0)));
      float d = bayer(floor(gl_FragCoord.xy * 0.5));     // 2px dither cells: the pixel texture, without halving the picture
      const float L = 12.0;                              // step brightness, keep hue (the work section uses 6)
      float l = max(dot(c, vec3(0.299, 0.587, 0.114)), 1e-4);
      vec3 q = clamp(c * (floor(l * L + d) / L) / l, 0.0, 1.0);
      c = mix(c, q, 0.7);                                // a softer version of the work section's look, for readability
      gl_FragColor = vec4(c, 1.0);
    }`,
  depthTest: false, depthWrite: false,
})));
canvas.style.imageRendering = 'pixelated';
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setPixelRatio(1);
  renderer.setSize(Math.ceil(w / PX), Math.ceil(h / PX), false);
  rt.setSize(Math.ceil(w / PX), Math.ceil(h / PX));
  camera.aspect = w / h; camera.fov = w / h < 0.8 ? 70 : 55; camera.updateProjectionMatrix();
  board.rotation.y = phone() ? 0.28 : 0.5; // phones see it more square on
  buildPoses(); measure();
}
addEventListener('resize', resize); resize();
addEventListener('load', measure);

// the pose for any point of the scroll: held at each place, eased in between
const O = { pos: V(), look: V(), ship: V(), sc: 0.4, key: null, from: null, to: null, t: 0 };
const tA = V(), tB = V(), tP = V();
function routeOf(a, k, f, way) {
  const id = a.name + '>' + k.name + ':' + f;
  if (!routes.has(id)) routes.set(id, new THREE.CatmullRomCurve3((f === 'pos' ? way(a, k, f) : way(a, k)).map(v => v.clone()), false, 'centripetal'));
  return routes.get(id);
}
function poseAt(p) {
  let i = 0; while (i < KEYS.length - 1 && p > KEYS[i].pB) i++;
  const k = KEYS[i];
  if (p >= k.pA || i === 0) { O.pos.copy(k.pos); O.look.copy(k.look); O.ship.copy(k.ship); O.sc = k.sc; O.key = k; O.from = O.to = null; O.t = 0; O.routed = false; return O; }
  const a = KEYS[i - 1], t = smooth(a.pB, k.pA, p);
  O.key = null; O.from = a; O.to = k; O.t = t; O.sc = mix(a.sc, k.sc, t); O.routed = false;
  if (a.u != null && k.u != null) { // between two stages: follow the path
    tP.copy(path.getPointAt(mix(a.u, k.u, t)));
    for (const f of ['pos', 'look', 'ship']) O[f].copy(tA.copy(a[f]).sub(a.P).lerp(tB.copy(k[f]).sub(k.P), t)).add(tP);
    O.ship.y += Math.sin(t * Math.PI) * 0.6;
  } else if (a.door || k.door) { // into or out of a room: walk out of the door, over the roofs, and in through the next door
    const way = (from, to, f) => [from[f], ...(from.door ? [from.door, from.over] : []), ...(to.door ? [to.over, to.door] : []), to[f]];
    // even speed along the route, straight from the scroll (only the first and last bits ease), so it moves exactly as you scroll
    const u = clamp((p - a.pB) / (k.pA - a.pB)), e = mix(u, u * u * (3 - 2 * u), 0.35);
    O.t = e; O.sc = mix(a.sc, k.sc, e);
    O.pos.copy(routeOf(a, k, 'pos', way).getPointAt(e));
    O.ship.copy(routeOf(a, k, 'ship', (from, to) => way(from, to, 'ship').map((v, j, l) => j && j < l.length - 1 ? v.clone().add(V(1.2, 0.6, -0.4)) : v)).getPointAt(e));
    O.look.lerpVectors(a.look, k.look, smooth(0.15, 0.75, e));
    O.routed = true;
  } else {
    O.pos.lerpVectors(a.pos, k.pos, t); O.look.lerpVectors(a.look, k.look, t); O.ship.lerpVectors(a.ship, k.ship, t);
    if (a.name !== 'sky') O.ship.y += Math.sin(t * Math.PI) * Math.min(5, a.ship.distanceTo(k.ship) * 0.25);
  }
  return O;
}

/* ---------- picking things up ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), hitP = V();
function aim(x, y) { const r = canvas.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); }
function pick(x, y) {
  aim(x, y);
  for (const h of ray.intersectObjects(grabbables, true)) { let o = h.object; while (o && !o.userData.grab) o = o.parent; if (o) return o; }
  return null;
}
let held = null, hoverAt = null;
const falling = new Set();
/* ---------- exploring: inside a room you can look around and walk; at the museum's gate you can tap a room to go in ---------- */
const EX = { room: -1, off: V(), goal: null, yaw: 0, pitch: 0, keys: new Set() };
let atMuseum = false, looking = null;
const floorPlane = new THREE.Plane(UP, -0.1), floorHit = V();
const roomPlane = new THREE.Plane(UP, 0), roomHit = V();
function roomUnder(x, y, floorOnly = false) { // which room is under the pointer: its floor, else its walls, else the sign on top
  aim(x, y);
  if (ray.ray.intersectPlane(floorPlane, floorHit)) { const i = ROOM_AT.findIndex(([cx, cz]) => Math.abs(floorHit.x - cx) < ROOM.w / 2 && Math.abs(floorHit.z - cz) < ROOM.d / 2); if (i >= 0 || floorOnly) return i; }
  else if (floorOnly) return -1;
  for (const [h, back] of [[1.35, 0], [ROOM.h - 0.1, 0], [ROOM.h + 0.7, 0.9]]) {
    roomPlane.constant = -h; if (!ray.ray.intersectPlane(roomPlane, roomHit)) continue;
    const i = ROOM_AT.findIndex(([cx, cz]) => Math.abs(roomHit.x - cx) < ROOM.w / 2 + 0.1 && roomHit.z < cz + ROOM.d / 2 && roomHit.z > cz - ROOM.d / 2 - 0.1 - back);
    if (i >= 0) return i;
  }
  return -1;
}
function roomBounds(i, v) { const [cx, cz] = ROOM_AT[i]; v.x = clamp(v.x, cx - ROOM.w / 2 + 0.45, cx + ROOM.w / 2 - 0.45); v.z = clamp(v.z, cz - ROOM.d / 2 + 0.5, cz + ROOM.d / 2 - 0.3); return v; }
const WALK_KEYS = { w: 'f', s: 'b', a: 'l', d: 'r', arrowup: 'f', arrowdown: 'b', arrowleft: 'tl', arrowright: 'tr', q: 'tl', e: 'tr' }; // in a room, the arrows walk instead of scrolling
addEventListener('keydown', e => {
  const k = WALK_KEYS[e.key.toLowerCase()]; if (!k || EX.room < 0 || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
  e.preventDefault(); EX.keys.add(k); EX.goal = null;
});
addEventListener('keyup', e => { const k = WALK_KEYS[e.key.toLowerCase()]; if (k) EX.keys.delete(k); });
addEventListener('blur', () => EX.keys.clear());
// on-screen arrows, for a mouse or a finger: hold one to walk or turn
const padEl = $('room-pad');
padEl?.querySelectorAll('[data-k]').forEach(b => {
  const on = e => { e.preventDefault(); EX.keys.add(b.dataset.k); EX.goal = null; b.setPointerCapture?.(e.pointerId); }, off = () => EX.keys.delete(b.dataset.k);
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  b.addEventListener('contextmenu', e => e.preventDefault());
});
const fwd = V(), rgt = V();
function explore(base, look, dt) { // base/look: where the tour puts the camera; returns them moved by your own wandering
  const k = 1 - Math.exp(-dt * 6);
  if (EX.room < 0) { // out of the room: glide back onto the tour
    EX.off.multiplyScalar(1 - k); EX.yaw *= 1 - k; EX.pitch *= 1 - k; EX.goal = null;
  } else {
    // the direction you're facing, flat on the floor
    const d = V().subVectors(look, base); const yaw0 = Math.atan2(d.x, d.z) + EX.yaw;
    fwd.set(Math.sin(yaw0), 0, Math.cos(yaw0)); rgt.set(-fwd.z, 0, fwd.x);
    const step = V();
    if (EX.keys.has('f')) step.add(fwd); if (EX.keys.has('b')) step.sub(fwd); if (EX.keys.has('r')) step.add(rgt); if (EX.keys.has('l')) step.sub(rgt);
    if (EX.keys.has('tl')) EX.yaw += dt * 1.6; if (EX.keys.has('tr')) EX.yaw -= dt * 1.6;
    if (step.lengthSq()) EX.off.addScaledVector(step.normalize(), dt * 2.2);
    else if (EX.goal) { const to = V(EX.goal.x - base.x - EX.off.x, 0, EX.goal.z - base.z - EX.off.z), L = to.length();
      if (L < 0.05) EX.goal = null; else EX.off.addScaledVector(to, Math.min(1, dt * 1.8 / L)); }
    const at = roomBounds(EX.room, V().addVectors(base, EX.off)); EX.off.subVectors(at, base).setY(0);
  }
  const d = V().subVectors(look, base), L = d.length(), yaw = Math.atan2(d.x, d.z) + EX.yaw, pitch = clamp(Math.asin(clamp(d.y / L, -1, 1)) + EX.pitch, -1.2, 1.2);
  base.add(EX.off); look.set(base.x + Math.sin(yaw) * Math.cos(pitch) * L, base.y + Math.sin(pitch) * L, base.z + Math.cos(yaw) * Math.cos(pitch) * L);
}
canvas.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  const o = pick(e.clientX, e.clientY);
  if (!o) { if (EX.room >= 0 || atMuseum) { looking = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false }; if (EX.room >= 0) { canvas.setPointerCapture(e.pointerId); canvas.classList.add('looking'); } } return; }
  e.preventDefault();
  canvas.setPointerCapture(e.pointerId);
  o.userData.baseY ??= o.position.y;
  plane.set(UP, -o.userData.baseY); ray.ray.intersectPlane(plane, hitP);
  held = { o, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, off: o.position.clone().sub(hitP) };
  canvas.classList.add('grabbing');
});
canvas.addEventListener('pointermove', e => {
  if (looking && e.pointerId === looking.id) {
    if (!looking.moved && Math.hypot(e.clientX - looking.sx, e.clientY - looking.sy) > 6) looking.moved = true;
    if (looking.moved && EX.room >= 0) { EX.yaw -= (e.clientX - looking.x) * 0.005; EX.pitch = clamp(EX.pitch - (e.clientY - looking.y) * 0.004, -0.9, 0.9); }
    looking.x = e.clientX; looking.y = e.clientY; return;
  }
  if (!held) { if (e.pointerType === 'mouse') hoverAt = [e.clientX, e.clientY]; return; }
  if (e.pointerId !== held.id) return;
  const g = held.o.userData.grab;
  if (g.fixed || (!held.moved && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 6)) return;
  held.moved = true;
  aim(e.clientX, e.clientY);
  if (!ray.ray.intersectPlane(plane, hitP)) return;
  const p = held.o.position; p.x = hitP.x + held.off.x; p.z = hitP.z + held.off.z; p.y = held.o.userData.baseY + (g.noLift ? 0 : 0.3);
  g.constrain?.(p);
});
const drop = e => {
  if (looking && e.pointerId === looking.id) {
    const tap = !looking.moved && e.type === 'pointerup'; looking = null; canvas.classList.remove('looking');
    if (tap) { const i = roomUnder(e.clientX, e.clientY, EX.room >= 0);
      if (EX.room >= 0 && i === EX.room) EX.goal = roomBounds(i, floorHit.clone()); // tap the floor: walk there
      else if (atMuseum && i >= 0) jumpTo(K['room' + i].pM); }                     // at the gate: tap a room to go in
    return;
  }
  if (!held || e.pointerId !== held.id) return;
  const g = held.o.userData.grab;
  if (!held.moved) g.onClick?.(held.o); else falling.add(held.o);
  held = null; canvas.classList.remove('grabbing');
};
canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
// on touch screens a finger on a thing picks it up instead of scrolling the page
canvas.addEventListener('touchstart', e => { if (e.touches.length === 1 && pick(e.touches[0].clientX, e.touches[0].clientY)) e.preventDefault(); }, { passive: false });

/* ---------- overlays: the stage card, Riff's bubble ---------- */
let cardFor = -1, bubbleFor = '';
function showCard(i) {
  if (i === cardFor) return; cardFor = i;
  if (i >= 0) {
    const s = STAGES[i];
    cardEl.querySelector('.sc-years').textContent = s.years; cardEl.querySelector('h3').textContent = s.title;
    cardEl.querySelector('.sc-role').textContent = [s.role, s.time].filter(Boolean).join(' · '); cardEl.querySelector('.sc-story').textContent = s.story;
  }
  cardEl.classList.toggle('show', i >= 0);
}
const bubbleP = bubbleEl?.querySelector('p'), bubbleActs = bubbleEl?.querySelector('.acts');
function action(label, fn, href) {
  const el = document.createElement(href ? 'a' : 'button');
  if (href) Object.assign(el, { href, target: '_blank', rel: 'noopener' }); else { el.type = 'button'; el.addEventListener('click', () => fn(el)); }
  el.textContent = label; bubbleActs.append(el); return el;
}
function setBubble(id) {
  if (!bubbleEl || id === bubbleFor) return; bubbleFor = id;
  bubbleActs.textContent = '';
  if (!id) { bubbleEl.classList.remove('show'); return; }
  if (id === 'tip') bubbleP.textContent = 'psst: you can grab things here and move them around. try it!';
  else if (id === 'photos') bubbleP.textContent = 'and here are a few snapshots of her! tap a photo to see it bigger.';
  else if (id === 'museum') bubbleP.textContent = `welcome to the museum of things she loves! ${INTERESTS.length} little rooms. tap any room to step straight in, or keep scrolling to visit them all.`;
  else {
    const r = INTERESTS[+id.slice(4)]; bubbleP.textContent = r.say;
    if (r.key === 'music') {
      if (MUSIC.instagram) action('her music on instagram ↗', null, MUSIC.instagram);
      else { const b = action('instagram link coming soon', () => {}); b.className = 'off'; b.disabled = true; }
      if (video) action('sound on', b => { video.muted = !video.muted; b.textContent = video.muted ? 'sound on' : 'sound off'; video.play().catch(() => {}); });
    }
    if (r.key === 'art') action('✎ open her sketchbook', openSketchbook);
    if (r.key === 'cosmos') action(space ? '■ stop space music' : '▶ play space music', b => { if (space) stopSpace(); else startSpace(); b.textContent = space ? '■ stop space music' : '▶ play space music'; });
  }
  bubbleEl.classList.add('show');
}
const proj = V();
function placeBubble() {
  if (!bubbleFor) return;
  proj.copy(ship.position); proj.y += 0.9; proj.project(camera);
  const w = stage.clientWidth, h = stage.clientHeight, bw = bubbleEl.offsetWidth, bh = bubbleEl.offsetHeight;
  const x = clamp((proj.x + 1) / 2 * w - bw / 2, 14, w - bw - 14), y = clamp((1 - proj.y) / 2 * h - bh - 26, 70, h - bh - 90);
  bubbleEl.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
}

const camPos = V(), camLook = V(), camVis = V(), lookVis = V();
const clk = new THREE.Clock();
let pS = 0, frame = 0, carved = 0, wasLanded = false, first = true, inMusic = false;
function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, clk.getDelta()), t = clk.elapsedTime;
  const rect = track.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > innerHeight) { if (space) stopSpace(); return; } // off screen: don't spend the GPU
  const pr = progress();
  pS += (pr - pS) * (1 - Math.exp(-dt * 4));
  const p = pS, P = poseAt(p);

  // the saucer: spins as it comes down out of the sky, tilts as it flies, and settles where it's going
  const moving = P.to ? Math.sin(P.t * Math.PI) : 0, descent = P.to === K.board && P.from === K.sky ? 1 - P.t : (P.key === K.sky ? 1 : 0);
  ship.position.copy(P.ship); ship.position.y += Math.sin(t * 2) * (P.key === K.board ? 0.015 : 0.06);
  ship.scale.setScalar(P.sc);
  ship.rotation.y += dt * (0.25 + moving * (P.routed ? 0.8 : 2.5) + descent * 5);
  ship.rotation.x = Math.sin(t * 1.3) * 0.04 + moving * 0.15; ship.rotation.z = Math.sin(t * 1.1) * 0.04;
  riff.rotation.y = Math.atan2(camera.position.x - ship.position.x, camera.position.z - ship.position.z) - ship.rotation.y; // Riff keeps looking at us
  const landed = P.key === K.board;
  if (landed && !wasLanded) { puffAge = 0; for (let i = 0; i < PUFF; i++) puffPos.set([pad.x, 0.05, pad.z], i * 3); }
  wasLanded = landed;
  if (puffAge < 1.4) {
    puffAge += dt;
    for (let i = 0; i < PUFF; i++) { const v = puffVel[i]; puffPos[i * 3] += v.x * dt; puffPos[i * 3 + 1] = Math.max(0.02, puffPos[i * 3 + 1] + (v.y - puffAge * 2) * dt); puffPos[i * 3 + 2] += v.z * dt; }
    puffGeo.attributes.position.needsUpdate = true; puffMat.opacity = 0.8 * (1 - puffAge / 1.4);
  } else puffMat.opacity = 0;

  if (first) { camPos.copy(P.pos); camLook.copy(P.look); first = false; }
  if (P.routed || P.key?.door) { camPos.copy(P.pos); camLook.copy(P.look); } // in and between rooms: ride the route exactly, no lag, no cuts
  else { camPos.lerp(P.pos, 1 - Math.exp(-dt * 6)); camLook.lerp(P.look, 1 - Math.exp(-dt * 6)); }
  EX.room = P.key?.room ?? -1; atMuseum = P.key === K.museum;
  canvas.style.touchAction = EX.room >= 0 ? 'pan-y' : ''; // in a room a sideways swipe looks around; up and down still scroll
  camVis.copy(camPos); lookVis.copy(camLook); explore(camVis, lookVis, dt);
  camera.position.copy(camVis); camera.lookAt(lookVis);
  ship.position.add(EX.off); // Riff tags along
  lightRooms(camVis, dt);
  sun.target.position.set(camLook.x, 0, camLook.z); sun.position.copy(sun.target.position).add(SUN_OFF); // shadows follow the view

  for (const f of anim) f(t, dt);
  for (const o of falling) { o.position.y = mix(o.position.y, o.userData.baseY, 1 - Math.exp(-dt * 12)); if (Math.abs(o.position.y - o.userData.baseY) < 0.002) { o.position.y = o.userData.baseY; falling.delete(o); } }
  if (hoverAt && !held) { const o = pick(...hoverAt); canvas.classList.toggle('grab', !!o); canvas.classList.toggle('point', !o && atMuseum && roomUnder(...hoverAt) >= 0); hoverAt = null; }
  roomHintEl?.classList.toggle('show', EX.room >= 0 && !held);
  padEl?.classList.toggle('show', EX.room >= 0); if (EX.room < 0 && EX.keys.size) EX.keys.clear();

  // overlays
  const near = k => k && pr >= k.pA - 0.006 && pr <= k.pB + 0.006;
  // the first 60% of a screen of this section's scroll overlaps the end of the work flight: the planet fades in over it,
  // through the same light haze, while the saucer is still coming down
  const into = scrollY - trackTop, cross = innerHeight * 0.6, fade = smooth(0, cross, into);
  stage.style.opacity = fade.toFixed(3); stage.classList.toggle('solid', fade > 0.5);
  hazeEl?.style.setProperty('opacity', (0.55 * (1 - smooth(cross * 0.5, cross * 1.8, into))).toFixed(3));
  hintEl?.classList.toggle('show', near(K.board));
  showCard(STAGES.findIndex((s, i) => near(K['stage' + i])));
  const room = INTERESTS.findIndex((r, i) => near(K['room' + i]));
  setBubble(room >= 0 ? 'room' + room : near(K.museum) ? 'museum' : near(K.photos) ? 'photos' : near(K.stage0) ? 'tip' : '');
  placeBubble();
  if (space && INTERESTS[room]?.key !== 'cosmos') { stopSpace(); bubbleFor = ''; }
  const music = INTERESTS[room]?.key === 'music';
  if (song && !music && EX.room !== INTERESTS.findIndex(r => r.key === 'music')) stopSong(); // out of the music room: the song stops
  if (video && music !== inMusic) { inMusic = music; if (music) video.play().catch(() => {}); else video.pause(); }
  stopsEl?.parentNode.classList.toggle('show', pr > K.board.pA - 0.03 && pr < K.end.pA);
  stopBtns.forEach(b => { b.classList.toggle('on', pr >= b._a - 0.01 && pr <= b._b + 0.01); b.classList.toggle('seen', pr >= b._a - 0.01); });
  endEl?.classList.toggle('show', pr > K.end.pA - 0.004);
  renderer.setRenderTarget(rt); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(post, postCam);
  if (frame++ > 1 && carved < STAGES.length) { carveStage(STAGES[carved], carved); carved++; } // one stage per frame, so the page never stalls
}
requestAnimationFrame(tick);
})();
