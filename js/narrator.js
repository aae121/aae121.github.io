/* =====================================================================
   narrator.js — illustrated Ahmed guides the visitor.
   1) Hero: photographic seed scans into the illustrated waving Ahmed.
   2) A fixed "guide" dock changes pose + speech per section on scroll.
   Additive, pointer-events-free, theme/reduced-motion aware.
   ===================================================================== */
(function () {
  'use strict';

  const doc = document;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const CHAR = 'assets/characters/';

  /* character sources — inlined map (artifact) first, then file paths */
  const MAP = window.__ASSET_MAP__ || null;
  function withFallback(img, name) {
    const rel = CHAR + name;
    if (MAP && MAP[rel]) { img.src = MAP[rel]; return; }
    const tries = [rel, '../' + rel];
    let i = 0;
    img.onerror = () => { if (i < tries.length) img.src = tries[i++]; };
    img.src = tries[i++];
  }

  /* ---------------- section narration script ---------------- */
  // `mirror` is per-pose, not per-side: each character must POINT toward the
  // content. experience/projects/education/contact already point inward as
  // drawn; skills & awards are drawn pointing the other way, so they flip.
  const SCRIPT = {
    experience: { img: 'experience.png', side: 'left', mirror: false, num: '04 · EXPERIENCE',
      text: 'Let me show you what I worked on.', sub: 'Five teams — tools that shipped and stayed in use.', chip: 'ROLE 02' },
    projects: { img: 'projects.png', side: 'right', mirror: false, num: '05 · PROJECTS',
      text: 'Here are some things I’ve built.', sub: 'The ones where the problem got interesting.', chip: 'BUILD 03' },
    stack: { img: 'skills.png', side: 'left', mirror: true, num: '03 · STACK',
      text: 'I don’t just list technologies.', sub: 'I use them to build things — trace any one.', chip: 'STACK 04' },
    education: { img: 'education.png', side: 'right', mirror: false, num: '02 · EDUCATION',
      text: 'Where the engineering foundation came from.', sub: 'BSc Computer Engineering · Minor Mathematics.', chip: 'AUC ’26' },
    'awards-sec': { img: 'awards.png', side: 'left', mirror: true, num: '06 · RECOGNITION',
      text: 'A few things I’ve built and been recognized for.', sub: 'Research, competitions, and certifications.', chip: 'REC 06' },
    contact: { img: 'contact.png', side: 'right', mirror: false, num: '07 · CONTACT',
      text: 'Let’s get in touch.', sub: 'If you’re building something interesting, let’s talk.', chip: 'SAY HI' }
  };

  /* =================================================================
     1. HERO — photo scans into illustration
  ================================================================= */
  function initHero() {
    const stage = doc.getElementById('portrait-stage');
    if (!stage) return;

    // The photographic hero is retired: remove it so the illustration is
    // the first and only hero visual.
    const avatar = doc.createElement('div');
    avatar.className = 'hero-avatar';
    const fig = stage.querySelector('.portrait');
    if (fig) fig.remove();
    stage.insertBefore(avatar, stage.firstChild);

    avatar.insertAdjacentHTML('beforeend',
      '<span class="hero-avatar__halo" aria-hidden="true"></span>' +
      '<span class="hero-avatar__grid" aria-hidden="true"></span>' +
      '<img class="hero-avatar__char" alt="Illustration of Ahmed Elkhodary waving hello" decoding="async">' +
      '<span class="hero-avatar__scan" aria-hidden="true"></span>');

    const char = avatar.querySelector('.hero-avatar__char');
    withFallback(char, 'hero.png');

    if (reduce) { avatar.classList.add('is-morphed'); return; }

    // Sequence: illustration resolves → wave → idle.
    // (Staggered so the transform-only entrance, wave, and float never fight.)
    const start = () => {
      avatar.classList.add('is-morphed');
      setTimeout(() => { avatar.classList.add('is-waving'); }, 1080);       // after entrance settles
      setTimeout(() => {
        avatar.classList.remove('is-waving');
        avatar.classList.add('is-idle');
      }, 5900);                                                            // gentle idle float
    };
    // wait for the illustration to be decoded so the reveal never flashes empty
    if (char.complete) setTimeout(start, 480);
    else char.addEventListener('load', () => setTimeout(start, 480), { once: true });

    // subtle pointer parallax on the hero character
    if (!coarse) {
      let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
      stage.addEventListener('pointermove', e => {
        const r = stage.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - .5) * 18;
        ty = ((e.clientY - r.top) / r.height - .5) * 12;
        if (!raf) raf = requestAnimationFrame(loop);
      }, { passive: true });
      stage.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
      function loop() {
        raf = 0;
        x += (tx - x) * .08; y += (ty - y) * .08;
        char.style.setProperty('transform', `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`);
        if (Math.abs(tx - x) > .1 || Math.abs(ty - y) > .1) raf = requestAnimationFrame(loop);
      }
    }
  }

  /* =================================================================
     2. GUIDE DOCK — pose + speech per active section
  ================================================================= */
  function initDock() {
    const dock = doc.createElement('aside');
    dock.className = 'nrx';
    dock.id = 'nrx';
    dock.setAttribute('aria-hidden', 'true');
    dock.dataset.side = 'right';
    dock.innerHTML =
      '<div class="nrx__bubble">' +
        '<span class="nrx__num"></span>' +
        '<p class="nrx__text"></p>' +
        '<span class="nrx__sub"></span>' +
        '<span class="nrx__tail" aria-hidden="true"></span>' +
      '</div>' +
      '<div class="nrx__figure">' +
        '<span class="nrx__chip"></span>' +
        '<img class="nrx__char" alt="" decoding="async">' +
      '</div>';
    doc.body.appendChild(dock);

    const char = dock.querySelector('.nrx__char');
    const numEl = dock.querySelector('.nrx__num');
    const textEl = dock.querySelector('.nrx__text');
    const subEl = dock.querySelector('.nrx__sub');
    const chipEl = dock.querySelector('.nrx__chip');

    let current = null;
    let openTimer = 0, swapTimer = 0;

    function show(id) {
      const cfg = SCRIPT[id];
      if (!cfg || id === current) return;
      const first = current === null;
      current = id;
      dock.classList.add('is-live');
      dock.dataset.side = cfg.side;
      dock.dataset.mirror = cfg.mirror ? '1' : '0';

      const paint = () => {
        withFallback(char, cfg.img);
        char.alt = 'Illustration of Ahmed Elkhodary — ' + cfg.text;
        numEl.textContent = cfg.num;
        textEl.textContent = cfg.text;
        subEl.textContent = cfg.sub || '';
        chipEl.textContent = cfg.chip || '';
        requestAnimationFrame(() => {
          dock.classList.remove('is-swapping');
          dock.classList.add('is-open');
        });
      };

      clearTimeout(openTimer); clearTimeout(swapTimer);
      if (first || reduce) {
        paint();
      } else {
        // morph out, then in
        dock.classList.remove('is-open');
        dock.classList.add('is-swapping');
        swapTimer = setTimeout(paint, 260);
      }
    }

    function hide() {
      current = null;
      dock.classList.remove('is-live', 'is-open');
    }

    // Which section is "active": the one whose head is nearest the upper third.
    const ids = Object.keys(SCRIPT);
    const sections = ids.map(id => doc.getElementById(id)).filter(Boolean);
    if (!('IntersectionObserver' in window) || !sections.length) return;

    let visible = new Set();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) visible.add(e.target.id);
        else visible.delete(e.target.id);
      });
      // choose the active section: highest priority = closest to top that is in view
      let pick = null, best = Infinity;
      sections.forEach(s => {
        if (!visible.has(s.id)) return;
        const top = Math.abs(s.getBoundingClientRect().top - innerHeight * 0.34);
        if (top < best) { best = top; pick = s.id; }
      });
      if (pick) show(pick);
      else hide();
    }, { rootMargin: '-30% 0px -45% 0px', threshold: [0, .15, .4] });
    sections.forEach(s => io.observe(s));

    // hide the guide whenever a full-screen overlay (resume / cert / project) is open
    const overlaySel = '#ux-resume:not([hidden]), #ux-cert:not([hidden]), .modal.is-open, .brief.is-open';
    const mo = new MutationObserver(() => {
      const blocked = doc.querySelector(overlaySel);
      dock.style.opacity = blocked ? '0' : '';
      dock.style.visibility = blocked ? 'hidden' : '';
    });
    mo.observe(doc.body, { attributes: true, subtree: true, attributeFilter: ['class', 'hidden'] });
  }

  function boot() { initHero(); initDock(); }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
