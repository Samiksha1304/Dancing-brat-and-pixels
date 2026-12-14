/* =====================================================================
   CASE STUDIES: the small pieces of life on each project page.
   - the night sky: a low-res canvas of pixel stars that blink, like the work section's sparkles
   - the hero photo, pixelated and dithered the same way the work section's 3D scene is (render small, snap to a few levels)
   - Riff's pixel face and his typed hello
   - the stop list on the right, the step-in reveals, and a lightbox for every picture
   - pictures that aren't there yet show a labelled placeholder until their file is added
   ===================================================================== */
(() => {
'use strict';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- the sky ---------- */
const sky = $('#sky');
if (sky) {
  const g = sky.getContext('2d'), COLS = ['#ffffff', '#3b6dff', '#8a46ff', '#d158ff', '#b9a8ff'];
  let stars = [], W = 0, H = 0;
  const size = () => {
    const px = innerWidth < 640 ? 2 : 3;
    W = sky.width = Math.ceil(innerWidth / px); H = sky.height = Math.ceil(innerHeight / px);
    stars = Array.from({ length: Math.round(W * H / 900) }, (_, i) => ({ x: Math.random() * W | 0, y: Math.random() * H | 0, c: COLS[i % 5],
      big: Math.random() < 0.06, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.8 }));
  };
  const draw = t => {
    g.fillStyle = '#04040a'; g.fillRect(0, 0, W, H);
    for (const s of stars) {
      const on = reduce || Math.sin(t / 1000 * s.sp + s.ph) > -0.4;
      g.globalAlpha = on ? (s.big ? 1 : 0.75) : 0.2; g.fillStyle = s.c;
      if (s.big) { g.fillRect(s.x - 1, s.y, 3, 1); g.fillRect(s.x, s.y - 1, 1, 3); } else g.fillRect(s.x, s.y, 1, 1);
    }
    g.globalAlpha = 1;
  };
  size(); addEventListener('resize', () => { size(); draw(performance.now()); });
  if (reduce) draw(0);
  else { let last = 0; const loop = t => { requestAnimationFrame(loop); if (t - last > 120) { last = t; draw(t); } }; requestAnimationFrame(loop); } // ~8 fps: a blink, not a shimmer
}

/* ---------- the hero photo, in pixels ---------- */
// same recipe as the work section's post pass: draw small, then step each pixel's brightness with a 4x4 Bayer dither, keeping its hue
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
for (const cv of $$('canvas[data-dither]')) {
  const img = new Image();
  img.onload = () => {
    const w = Math.min(innerWidth < 640 ? 200 : 360, img.width), h = Math.round(w * img.height / img.width);
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d'); g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h), p = d.data, L = 7;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255;
      const l = Math.max(0.299 * r + 0.587 * gg + 0.114 * b, 1e-4), k = Math.floor(l * L + BAYER[(y & 3) * 4 + (x & 3)]) / L / l;
      p[i] = Math.min(255, r * k * 255); p[i + 1] = Math.min(255, gg * k * 255); p[i + 2] = Math.min(255, b * k * 255);
    }
    g.putImageData(d, 0, 0);
  };
  img.src = cv.dataset.dither;
}

/* ---------- Riff ---------- */
const FACE = [
  '........a.........',
  '........s.........',
  '.....bbbbbbbb.....',
  '...bbwwwwwwwwbb...',
  '..bwwwwwwwwwwwwb..',
  '.ppwwwwwwwwwwwwpp.',
  'pPpwwwdwwwwdwwwpPp',
  'pPpwwwdwwwwdwwwpPp',
  'pppwwwwwwwwwwwwppp',
  '.ppwwwwwwwwwwwwpp.',
  '..swwwwwwwwwwwws..',
  '..sswwwwwwwwwwss..',
  '...ssssssssssss...',
  '....d..........d..',
];
const FC = { w: '#eef1fa', s: '#c3cbe3', d: '#14162e', b: '#3d4380', p: '#ffb3d1', P: '#ffe3ee', a: '#ffffff' };
function drawRiff(cv, blink = false) {
  const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  const m = document.createElement('canvas'); m.width = 18; m.height = 16; const mg = m.getContext('2d');
  FACE.forEach((row, y) => [...row].forEach((ch, x) => { const c = blink && ch === 'd' && y < 10 ? 'w' : ch; if (FC[c]) { mg.fillStyle = FC[c]; mg.fillRect(x, y + 1, 1, 1); } }));
  const o = document.createElement('canvas'); o.width = 18; o.height = 16; const og = o.getContext('2d');
  og.drawImage(m, 0, 0); og.globalCompositeOperation = 'source-in'; og.fillStyle = '#0a0b22'; og.fillRect(0, 0, 18, 16);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(o, dx, dy);
  g.drawImage(m, 0, 0);
}
for (const cv of $$('canvas.riff-face')) {
  drawRiff(cv);
  if (!reduce) setInterval(() => { drawRiff(cv, true); setTimeout(() => drawRiff(cv), 140); }, 3600);
}
const bubble = $('.riff .bubble');
if (bubble) {
  const text = bubble.dataset.say || bubble.textContent.trim(); bubble.setAttribute('aria-label', text);
  if (reduce) bubble.textContent = text;
  else { bubble.textContent = ''; let i = 0; setTimeout(() => { const t = setInterval(() => { bubble.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(t); }, 32); }, 700); }
}

/* ---------- pictures: lightbox, and placeholders for the ones still to come ---------- */
const box = $('#lightbox'), boxImg = box && $('img', box), boxCap = box && $('header p', box);
for (const fig of $$('figure.shot')) {
  const img = $('img', fig), frame = $('.frame', fig);
  if (!img || !frame) continue;
  const missing = () => { fig.classList.add('missing'); frame.dataset.label = img.dataset.want || 'visual coming soon'; frame.tabIndex = -1; frame.setAttribute('aria-disabled', 'true'); };
  if (img.complete && img.naturalWidth === 0) missing(); else img.addEventListener('error', missing);
  frame.addEventListener('click', () => {
    if (fig.classList.contains('missing') || !box) return;
    boxImg.src = img.currentSrc || img.src; boxImg.alt = img.alt;
    boxCap.textContent = ($('figcaption b', fig)?.textContent || img.alt || '').slice(0, 140);
    box.showModal();
  });
}
box?.addEventListener('click', e => { if (e.target === box || e.target.closest('button')) box.close(); });

/* ---------- the stops on the right, and the step-in reveals ---------- */
const chapters = $$('section.chapter[data-stop]'), stops = $('.stops ol');
if (stops && chapters.length) {
  const links = chapters.map(ch => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = '#' + ch.id; a.innerHTML = '<i></i><span></span>'; a.querySelector('span').textContent = ch.dataset.stop;
    li.append(a); stops.append(li); return a;
  });
  const mark = () => {
    const y = innerHeight * 0.4; let cur = -1;
    chapters.forEach((ch, i) => { if (ch.getBoundingClientRect().top < y) cur = i; });
    links.forEach((a, i) => { a.classList.toggle('on', i === cur); a.classList.toggle('seen', i < cur); });
    stops.parentNode.classList.toggle('show', cur >= 0 && $('.next').getBoundingClientRect().top > innerHeight * 0.6);
  };
  addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();
}
const io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
for (const el of $$('.reveal')) io ? io.observe(el) : el.classList.add('in');
})();
