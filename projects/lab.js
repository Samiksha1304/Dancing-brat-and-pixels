// The Lab: reveal-on-scroll, and videos that only play while on screen.
(() => {
  document.documentElement.classList.add('js');
  // an embedded app can pull the page down to itself while it loads; until the visitor scrolls or taps, keep the page where it was
  if (document.querySelector('.window iframe')) {
    let touched = false; const t0 = performance.now(), y0 = scrollY;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(ev => addEventListener(ev, () => { touched = true; }, { passive: true, once: true }));
    addEventListener('scroll', () => { if (!touched && performance.now() - t0 < 8000 && Math.abs(scrollY - y0) > 2) scrollTo(0, y0); }, { passive: true });
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) { els.forEach(e => e.classList.add('in')); }
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
  }
  // muted looping clips: play while visible, pause when scrolled away (saves battery and data)
  const vids = document.querySelectorAll('video[data-auto]');
  if (!vids.length) return;
  if (reduce) { vids.forEach(v => { v.removeAttribute('autoplay'); v.controls = true; }); return; }
  const vo = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => { v.controls = true; }); } else v.pause();
  }), { threshold: .25 });
  vids.forEach(v => { v.muted = true; v.playsInline = true; vo.observe(v); });
})();
