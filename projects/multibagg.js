// Multibagg case study: reveals, reading progress, the section nav, the top bar over the dark bands, the visual library, and a lightbox.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  $$('.reveal').forEach(el => reduce ? el.classList.add('in') : io.observe(el));

  // section nav, progress bar, and the top bar turning dark over the library
  const secs = $$('section.ch[data-ch]'), navList = $('.chapters ol'), bar = $('.bar'), prog = $('.progress i');
  const links = secs.map(sec => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = '#' + sec.id; a.innerHTML = '<span></span><i></i>'; a.querySelector('span').textContent = sec.dataset.ch;
    li.append(a); navList.append(li); return a;
  });
  const dark = () => $$('.library:not(.is-light), .dsys');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
    bar.classList.toggle('lined', y > 20);
    let cur = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= innerHeight * 0.35) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
    const over = y0 => dark().some(s => { const r = s.getBoundingClientRect(); return r.top <= y0 && r.bottom >= y0; });
    bar.classList.toggle('dark', over(30));
    document.body.classList.toggle('in-dark', over(innerHeight / 2));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll); onScroll();

  // visual library: a light/dark switch, lanes that drift on their own (press or drag to hold and scrub), a browsable grid
  const lib = $('#library'), libAll = $('#lib-all');
  if (lib) {
    const lanesEl = $('.lanes', lib), groups = $$('.lib-group', lib), lb0 = $('.lb');
    let theme = 'dark', fCat = 'all', lanes = [], onScreen = false, last = 0;
    const pick = g => $$('.lib-item', lib.querySelector(`.lib-group[data-group="${g}"]`)).filter(b => !b.dataset.theme || b.dataset.theme === theme);
    function buildLanes() {
      lanesEl.textContent = ''; lanes = [];
      const product = pick('product');
      const defs = [[[...pick('home'), ...pick('cards')], 34, true], [product.filter((_, i) => i % 2 === 0), 26], [product.filter((_, i) => i % 2), 30]];   // social posts live only in the full library
      defs.forEach(([items, speed, big], li) => {
        if (!items.length) return;
        const lane = document.createElement('div'), track = document.createElement('div');
        lane.className = 'lane' + (big ? ' lane-big' : ''); track.className = 'lane-track';
        const addSet = eager => items.forEach((b, i) => {
          const src = $('img', b), im = document.createElement('img');
          im.src = src.getAttribute('src'); im.alt = ''; im.width = src.width; im.height = src.height; im.draggable = false;
          im.loading = eager && i < 10 ? 'eager' : 'lazy'; im.decoding = 'async'; im.target = b;
          track.append(im);
        });
        addSet(true); lane.append(track); lanesEl.append(lane);
        const setW = track.scrollWidth + 14;                      // one full set, including the gap that follows it
        const reps = Math.max(2, Math.ceil(innerWidth / setW) + 1);
        for (let r = 1; r < reps; r++) addSet(false);
        const st = { lane, track, setW, dir: li % 2 ? 1 : -1, speed: reduce ? 0 : speed, x: li % 2 ? -setW : 0, held: false };
        lanes.push(st); hookDrag(st);
      });
    }
    function wrap(st) { while (st.x <= -st.setW) st.x += st.setW; while (st.x > 0) st.x -= st.setW; }
    function hookDrag(st) {
      let id = null, px = 0, moved = 0;
      st.lane.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        id = e.pointerId; px = e.clientX; moved = 0; st.held = true; st.lane.setPointerCapture(id); st.lane.classList.add('dragging');
      });
      st.lane.addEventListener('pointermove', e => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - px; px = e.clientX; moved += Math.abs(dx); st.x += dx; wrap(st);
        st.track.style.transform = `translate3d(${st.x}px,0,0)`;
      });
      const end = e => {
        if (e.pointerId !== id) return;
        st.lane.releasePointerCapture(id); id = null; st.held = false; st.lane.classList.remove('dragging');
        if (e.type === 'pointerup' && moved < 6) {                // a click, not a drag: open the piece under the pointer
          const hit = $$('img', st.track).find(im => { const r = im.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
          if (hit) openPiece(hit.target);
        }
      };
      st.lane.addEventListener('pointerup', end); st.lane.addEventListener('pointercancel', end);
    }
    function tick(t) {
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (onScreen && !(lb0 && lb0.open)) lanes.forEach(st => {
        if (st.held) return;
        st.x += st.dir * st.speed * dt; wrap(st);
        st.track.style.transform = `translate3d(${st.x}px,0,0)`;
      });
      requestAnimationFrame(tick);
    }
    new IntersectionObserver(es => es.forEach(e => { onScreen = e.isIntersecting; })).observe(lanesEl);
    requestAnimationFrame(tick);
    let rw = innerWidth;
    addEventListener('resize', () => { if (Math.abs(innerWidth - rw) > 80) { rw = innerWidth; buildLanes(); } });

    function applyGrid() {
      groups.forEach(g => {
        let n = 0;
        $$('.lib-item', g).forEach(b => { const hide = !!b.dataset.theme && b.dataset.theme !== theme; b.hidden = hide; if (!hide) n++; });
        g.hidden = (fCat !== 'all' && g.dataset.group !== fCat) || !n;
        $('h3 span', g).textContent = n;
      });
    }
    $$('.lib-filters button', lib).forEach(btn => btn.addEventListener('click', () => {
      $$('.lib-filters button', lib).forEach(o => o.setAttribute('aria-pressed', o === btn));
      fCat = btn.dataset.f; applyGrid();
    }));

    // the prototype video: the one for the current theme plays while it is on screen
    const vids = $$('.lib-video video', lib);
    let vidOn = false;
    const syncVideo = () => vids.forEach(v => {
      const mine = v.dataset.theme === theme; v.hidden = !mine;
      if (mine && vidOn && !reduce) v.play().catch(() => { v.controls = true; }); else v.pause();
    });
    if (reduce) vids.forEach(v => { v.controls = true; });
    new IntersectionObserver(es => es.forEach(e => { vidOn = e.isIntersecting; syncVideo(); }), { threshold: 0.35 }).observe($('.lib-video', lib));

    function setTheme(t) {
      theme = t; lib.classList.toggle('is-light', t === 'light');
      $$('.theme-switch button', lib).forEach(b => b.setAttribute('aria-pressed', b.dataset.theme === t));
      buildLanes(); applyGrid(); syncVideo(); onScroll();
    }
    $$('.theme-switch button', lib).forEach(b => b.addEventListener('click', () => setTheme(b.dataset.theme)));

    const toggle = $('.lib-toggle', lib), label = toggle.firstChild;
    libAll.hidden = true;
    toggle.addEventListener('click', () => {
      const open = libAll.hidden; libAll.hidden = !open; toggle.setAttribute('aria-expanded', open);
      label.textContent = open ? 'Hide the full library ' : 'Browse the full library ';
      if (!open) toggle.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    });
    setTheme('dark');
  }

  // lightbox: any zoomable picture; ←/→ step through them in page order
  const lb = $('.lb'), lbImg = $('img', lb), lbCap = $('figcaption', lb);
  let list = [], at = 0;
  function show(i) {
    at = (i + list.length) % list.length;
    const img = $('img', list[at]);
    lbImg.src = img.dataset.full || img.currentSrc || img.src; lbImg.alt = img.alt; lbCap.textContent = img.alt;
  }
  function openPiece(z) {
    if (z.classList.contains('lib-item')) {
      const open = libAll && !libAll.hidden;
      list = $$('.lib-item').filter(b => !b.hidden && (!open || !b.closest('.lib-group').hidden));
      if (!list.includes(z)) list.push(z);
    } else list = $$('.zoom:not(.lib-item)');
    show(list.indexOf(z)); lb.showModal(); $('.lb-close', lb).focus();
  }
  document.addEventListener('click', e => {
    const z = e.target.closest('.zoom');
    if (z) openPiece(z);
  });
  $('.lb-close', lb).addEventListener('click', () => lb.close());
  $('.lb-prev', lb).addEventListener('click', () => show(at - 1));
  $('.lb-next', lb).addEventListener('click', () => show(at + 1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); else if (e.key === 'ArrowLeft') show(at - 1); });
})();
