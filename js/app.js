/* ------------------------------------------------------------------
   app.js - composition layer.
   Builds the data-driven sections, then wires the interaction:
   cursor, rail, scroll choreography, timeline, project detail,
   the technology map, and the printable one-page CV.
------------------------------------------------------------------- */
(function () {
  'use strict';

  const D = window.CV;
  const doc = document;
  const $ = (s, r) => (r || doc).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || doc).querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  doc.documentElement.classList.add('js');

  /* =================================================================
     1. NAVIGATION
  ================================================================= */
  function buildNav() {
    $('#nav').innerHTML = D.nav.map(n =>
      '<a href="#' + n.id + '" data-nav="' + n.id + '" data-cursor="GO"><i>' + n.n + '</i>' + esc(n.label) + '</a>'
    ).join('');
  }

  /* =================================================================
     2. TECHNICAL DNA
  ================================================================= */
  function buildDNA() {
    $('#dna-list').innerHTML = D.domains.map(d =>
      '<article class="dna__item" data-domain="' + d.id + '" data-reveal>' +
        '<h3 class="dna__k">' + esc(d.k) + '</h3>' +
        '<p class="dna__d">' + esc(d.d) + '</p>' +
        '<div class="dna__ev">' + d.ev.map(id => {
          const ref = D.byId[id];
          return '<button data-goto="' + id + '" data-cursor="' + (ref.kind === 'role' ? 'ROLE' : 'VIEW') + '">' + esc(ref.label) + '</button>';
        }).join('') + '</div>' +
      '</article>'
    ).join('');
  }

  /* =================================================================
     3. EXPERIENCE TIMELINE
  ================================================================= */
  function flowMarkup(flow) {
    const last = flow.nodes.length - 1;
    const nodes = flow.nodes.map((n, i) =>
      '<li class="flow__node" style="--i:' + i + '">' +
        '<span class="flow__i">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="flow__t">' + esc(n) + '</span>' +
        '<span class="flow__mark" aria-hidden="true">' + (i === last ? '◆' : '›') + '</span>' +
      '</li>'
    ).join('');
    return '<div class="flow" data-flow>' +
      '<p class="flow__label"><i aria-hidden="true"></i>' + esc(flow.label) + '</p>' +
      '<ol class="flow__track">' + nodes + '</ol>' +
      '<p class="flow__note">' + esc(flow.note) + '</p></div>';
  }

  function buildTimeline() {
    const html = D.experience.map((e, i) =>
      '<article class="role role--' + e.weight + '" id="role-' + e.id + '" data-role="' + e.id + '" data-reveal>' +
        '<span class="role__node" aria-hidden="true"></span>' +
        '<span class="role__index" aria-hidden="true">' + String(i + 1).padStart(2, '0') + '</span>' +

        '<header class="role__head">' +
          '<p class="role__year"><b>' + esc(e.year) + '</b><span class="role__kick">' + esc(e.kicker) + '</span>' +
            '<span class="role__mode">' + esc(e.mode) + '</span></p>' +
          '<h3 class="role__company"><span>' + esc(e.company) + '</span></h3>' +
          '<p class="role__role">' + esc(e.role) + '</p>' +
          '<p class="role__meta"><span>' + esc(e.period) + '</span><span class="dim">' + esc(e.location) + '</span></p>' +
        '</header>' +

        '<p class="role__lede">' + esc(e.lede) + '</p>' +

        '<div class="role__detail">' +
          '<div class="role__work">' +
            '<span class="side-label">What the work was</span>' +
            '<ul class="role__bullets">' + e.bullets.map((b, bi) =>
              '<li style="--i:' + bi + '">' + esc(b.t) + '</li>'
            ).join('') + '</ul>' +
            (e.altRole ? '<p class="role__alt">Listed on the earlier résumé as <b>' + esc(e.altRole) + '</b> — same role, two write-ups, both folded in above.</p>' : '') +
          '</div>' +

          '<div class="role__side">' +
            '<div class="role__panel">' +
              '<span class="side-label">Outcome</span>' +
              '<div class="role__metrics">' + e.metrics.map(m =>
                '<div><b data-count>' + esc(m.v) + '</b><span>' + esc(m.l) + '</span></div>'
              ).join('') + '</div>' +
            '</div>' +
            '<div class="role__panel">' +
              '<span class="side-label">Stack</span>' +
              '<div class="chips">' + e.tech.map(t =>
                '<span class="chip" data-tech="' + esc(t.toLowerCase()) + '">' + esc(t) + '</span>'
              ).join('') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        flowMarkup(e.flow) +
      '</article>'
    ).join('');

    $('#timeline').innerHTML = '<div class="timeline__spine" aria-hidden="true"><i></i></div>' + html;

    // the pipeline runs when it scrolls in, and again on hover — because it is fun
    $$('[data-flow]').forEach(f => {
      f.addEventListener('mouseenter', () => {
        if (reduced) return;
        f.classList.remove('is-live');
        void f.offsetWidth;
        f.classList.add('is-live');
      });
    });
    if (window.IntersectionObserver) {
      const fio = new IntersectionObserver(es => es.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-live'); fio.unobserve(en.target); }
      }), { threshold: .25 });
      $$('[data-flow]').forEach(f => fio.observe(f));
    } else {
      $$('[data-flow]').forEach(f => f.classList.add('is-live'));
    }
  }

  /* =================================================================
     4. PROJECTS
  ================================================================= */
  const vizInstances = [];

  function buildProjects() {
    const feature = D.projects.filter(p => p.rank === 'feature');
    const compact = D.projects.filter(p => p.rank === 'compact');

    $('#projects-list').innerHTML = feature.map((p, i) =>
      '<article class="project' + (i % 2 ? ' project--flip' : '') + '" data-project="' + p.id + '" data-reveal>' +
        '<div class="project__viz" data-tilt>' +
          '<canvas data-viz="' + p.visual + '" aria-hidden="true"></canvas>' +
          '<span class="project__num">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span class="project__vlabel">generated diagram</span>' +
        '</div>' +
        '<div class="project__body">' +
          '<p class="project__org">' + esc(p.org) + '</p>' +
          '<h3 class="project__title">' + esc(p.title) + '</h3>' +
          '<p class="project__tag">' + esc(p.tagline) + '</p>' +
          '<div class="project__stats">' + (p.stats || []).map(s => '<div><b>' + esc(s.v) + '</b><span>' + esc(s.l) + '</span></div>').join('') + '</div>' +
          '<div class="chips">' + p.tech.map(t => '<span class="chip" data-tech="' + esc(t.toLowerCase()) + '">' + esc(t) + '</span>').join('') + '</div>' +
          '<button class="project__open" data-open-project="' + p.id + '" data-cursor="VIEW PROJECT">Open the case<span class="arrow" aria-hidden="true"></span></button>' +
        '</div>' +
      '</article>'
    ).join('');

    $('#compact-list').innerHTML = compact.map(p =>
      '<button class="compact" data-open-project="' + p.id + '" data-cursor="VIEW">' +
        '<span class="compact__motif" aria-hidden="true">' + window.VIZ.motif(p.visual) + '</span>' +
        '<span class="compact__title">' + esc(p.title) + '</span>' +
        '<span class="compact__tag">' + esc(p.tagline) + '</span>' +
        '<span class="compact__tech">' + p.tech.map(esc).join(' · ') + '</span>' +
      '</button>'
    ).join('');

    $$('canvas[data-viz]').forEach(cv => {
      const inst = window.VIZ.mount(cv, cv.getAttribute('data-viz'));
      if (inst) vizInstances.push(inst);
    });
  }

  /* ---------- project detail panel ---------- */
  const modal = $('#modal');
  let lastFocus = null;
  let modalViz = null;

  function openProject(id) {
    const p = D.projects.filter(x => x.id === id)[0];
    if (!p) return;
    const idx = D.projects.indexOf(p) + 1;
    const blocks = [];
    if (p.problem) blocks.push(['The problem', p.problem]);
    if (p.approach) blocks.push(['Approach', p.approach]);
    if (p.detail) blocks.push(['Technical detail', p.detail]);
    if (p.result) blocks.push(['Result', p.result]);

    $('#modal-body').innerHTML =
      '<div class="md">' +
        '<p class="md__num">' + String(idx).padStart(2, '0') + ' / ' + D.projects.length + '</p>' +
        '<h3 class="md__title" id="modal-title">' + esc(p.title) + '</h3>' +
        '<p class="md__org">' + esc(p.org) + '</p>' +

        (['cve', 'riscv', 'linuxpm', 'network', 'eeg', 'twin'].indexOf(p.visual) > -1
          ? '<div class="md__viz"><canvas data-viz-modal="' + p.visual + '" aria-hidden="true"></canvas></div>'
          : '<div class="md__viz" style="aspect-ratio:16/6;display:grid;place-items:center">' +
            '<span style="height:70px;display:block">' + window.VIZ.motif(p.visual) + '</span></div>') +
        (p.stats ? '<div class="md__stats">' + p.stats.map(s => '<div><b>' + esc(s.v) + '</b><span>' + esc(s.l) + '</span></div>').join('') + '</div>' : '') +
        blocks.map(b => '<div class="md__block"><h4>' + esc(b[0]) + '</h4><p>' + esc(b[1]) + '</p></div>').join('') +
        '<div class="md__block"><h4>Technology</h4><div class="chips">' +
          p.tech.map(t => '<span class="chip">' + esc(t) + '</span>').join('') + '</div></div>' +
      '</div>';

    lastFocus = doc.activeElement;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    doc.body.classList.add('is-locked');
    $('.modal__panel').focus();

    const cv = $('canvas[data-viz-modal]');
    if (cv) modalViz = window.VIZ.mount(cv, cv.getAttribute('data-viz-modal'));
  }

  function closeProject() {
    modal.classList.remove('is-open');
    doc.body.classList.remove('is-locked');
    if (modalViz) { modalViz.destroy(); modalViz = null; }
    setTimeout(() => { modal.hidden = true; $('#modal-body').innerHTML = ''; }, 500);
    if (lastFocus) lastFocus.focus();
  }

  /* =================================================================
     5. STACK MAP - technology traced to the work that names it
  ================================================================= */
  function buildStack() {
    $('#stack-cols').innerHTML = D.skills.map(g =>
      '<div class="stack__group" data-reveal>' +
        '<h3 class="stack__gname">' + esc(g.domain) + '<i aria-hidden="true"></i></h3>' +
        '<p class="stack__gnote">' + esc(g.note) + '</p>' +
        '<div class="stack__items">' + g.items.map(it =>
          '<button class="tech" data-tech-key="' + esc(it.n) + '" data-linked="' + it.links.length + '" data-cursor="TRACE">' + esc(it.n) + '</button>'
        ).join('') + '</div>' +
      '</div>'
    ).join('');

    const evidence = $('#stack-evidence');
    const wires = $('#stack-wires');
    const stack = $('#stack-map');
    const index = {};
    D.skills.forEach(g => g.items.forEach(it => (index[it.n] = it.links)));
    let activeKey = null;

    function clearTrace() {
      activeKey = null;
      stack.classList.remove('is-tracing');
      $$('.tech', stack).forEach(t => t.classList.remove('is-on'));
      $$('.chip', doc).forEach(c => c.classList.remove('is-lit'));
      wires.innerHTML = '';
      evidence.innerHTML = '<p class="stack__evidence-empty">Pick a technology to trace it.</p>';
    }

    function trace(btn, quiet) {
      const key = btn.getAttribute('data-tech-key');
      if (activeKey === key) return;
      activeKey = quiet ? null : key;
      const links = index[key] || [];
      if (!quiet) {
        stack.classList.add('is-tracing');
        $$('.tech', stack).forEach(t => t.classList.toggle('is-on', t === btn));
      }

      // light matching chips elsewhere on the page
      const k = quiet ? ' ' : key.toLowerCase();
      $$('.chip[data-tech]').forEach(c => {
        const v = c.getAttribute('data-tech');
        // exact match, or a containment that is long enough not to be an accident ("C" must not light "Cisco")
        const loose = k.length >= 4 && (v.indexOf(k) > -1 || k.indexOf(v) > -1);
        c.classList.toggle('is-lit', v === k || loose);
      });

      const onlyDomain = links.length && links.every(id => D.byId[id].kind === 'domain');
      evidence.innerHTML =
        '<p class="ev__head"><span>' + esc(key) + '</span><b>' + links.length + ' ' + (links.length === 1 ? 'link' : 'links') + '</b></p>' +
        '<div class="ev__list">' + links.map(id => {
          const r = D.byId[id];
          const kindLabel = r.kind === 'role' ? 'role' : r.kind === 'project' ? 'proj' : 'domain';
          return '<button class="ev__item" data-goto="' + id + '" data-cursor="GO">' +
            '<span class="ev__kind" data-k="' + r.kind + '">' + kindLabel + '</span>' +
            '<span><span class="ev__label">' + esc(r.label) + '</span><span class="ev__sub">' + esc(r.sub) + '</span></span>' +
          '</button>';
        }).join('') + '</div>' +
        (onlyDomain ? '<p class="ev__note">On the résumé as part of this domain of the stack rather than inside one documented job — so the edge points at the domain, not at a claim.</p>' : '');

      if (!quiet) drawWires(btn);
    }

    function drawWires(btn) {
      wires.innerHTML = '';
      if (window.innerWidth < 1000) return;
      const base = stack.getBoundingClientRect();
      const a = btn.getBoundingClientRect();
      const x1 = a.right - base.left + 4, y1 = a.top - base.top + a.height / 2;
      const targets = $$('.ev__item', evidence);
      if (!targets.length) return;
      wires.setAttribute('viewBox', '0 0 ' + base.width + ' ' + base.height);
      wires.setAttribute('width', base.width);
      wires.setAttribute('height', base.height);
      const d = { named: '', domain: '' };
      targets.forEach(t => {
        const r = t.getBoundingClientRect();
        const x2 = r.left - base.left, y2 = r.top - base.top + r.height / 2;
        const mx = x1 + (x2 - x1) * .55;
        const kind = $('.ev__kind', t).getAttribute('data-k') === 'domain' ? 'domain' : 'named';
        d[kind] += 'M' + x1 + ' ' + y1 + 'C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2 + ' ';
      });
      ['named', 'domain'].forEach(kind => {
        if (!d[kind]) return;
        const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d[kind]);
        path.setAttribute('class', 'wire wire--' + kind);
        wires.appendChild(path);
        if (!reduced && kind === 'named') {
          const len = path.getTotalLength();
          path.style.strokeDasharray = len;
          path.style.strokeDashoffset = len;
          path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
        }
      });
    }

    stack.addEventListener('mouseover', e => {
      const b = e.target.closest('.tech');
      if (b) trace(b);
    });
    stack.addEventListener('focusin', e => {
      const b = e.target.closest('.tech');
      if (b) trace(b);
    });
    stack.addEventListener('click', e => {
      const b = e.target.closest('.tech');
      if (b) { trace(b); if (coarse) evidence.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    });
    stack.addEventListener('mouseleave', () => { if (!coarse) clearTrace(); });
    window.addEventListener('resize', () => {
      if (!activeKey) return;
      const b = $('.tech.is-on', stack);
      if (b) drawWires(b);
    }, { passive: true });

    clearTrace();
    // the map opens showing something real rather than an empty panel
    const seed = $('.tech[data-tech-key="Python"]', stack);
    if (seed) trace(seed, true);
  }

  /* =================================================================
     6. EDUCATION + AWARDS
  ================================================================= */
  function buildEdu() {
    $('#courses').innerHTML = D.education.coursework.map((c, i) =>
      '<li style="--i:' + i + '">' + esc(c) + '</li>'
    ).join('');

    $('#awards').innerHTML = D.achievements.map((a, i) =>
      '<li class="award" data-reveal>' +
        '<div class="award__lead">' +
          '<span class="award__no">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span class="award__k">' + esc(a.k) + '</span>' +
          '<span class="award__d">' + esc(a.d) + '</span>' +
        '</div>' +
        '<div class="award__body">' +
          '<h3 class="award__t">' + esc(a.t) + '</h3>' +
          '<p class="award__w">' + esc(a.w) + '<i aria-hidden="true">·</i><span class="dim">' + esc(a.place) + '</span></p>' +
          '<p class="award__n">' + esc(a.n) + '</p>' +
          '<p class="award__detail">' + esc(a.detail) + '</p>' +
          '<ul class="award__tags">' + a.tags.map(t => '<li>' + esc(t) + '</li>').join('') +
          (a.link ? '<li class="award__jump"><button data-goto="' + a.link + '" data-cursor="ROLE">see the role →</button></li>' : '') +
          '</ul>' +
        '</div>' +
      '</li>'
    ).join('');
  }

  /* =================================================================
     7. ONE-PAGE CV (also the print view)
  ================================================================= */
  function buildBrief() {
    const p = D.person;
    const skillLines = D.skills.map(g =>
      '<p class="cv__line"><b>' + esc(g.domain) + '</b><span>' + g.items.map(i => esc(i.n)).join(' · ') + '</span></p>'
    ).join('');

    $('#brief-body').innerHTML =
      '<div class="cv">' +
        '<div class="cv__top">' +
          '<div><h2 class="cv__name" id="brief-title">' + esc(p.full) + '</h2>' +
          '<p class="mono dim" style="margin-top:6px">' + esc(p.role) + ' · ' + esc(p.location) + '</p></div>' +
          '<div class="cv__contact">' +
            '<a href="mailto:' + p.email + '">' + esc(p.email) + '</a>' +
            '<a href="tel:' + p.phoneHref + '">' + esc(p.phone) + '</a>' +
            '<a href="' + p.githubUrl + '" target="_blank" rel="noopener">' + esc(p.github) + '</a>' +
            '<a href="' + p.linkedinUrl + '" target="_blank" rel="noopener">' + esc(p.linkedin) + '</a>' +
          '</div>' +
        '</div>' +
        '<p class="cv__summary">' + esc(p.summary) + '</p>' +

        '<section class="cv__sec"><h3>Experience</h3>' +
          D.experience.map(e =>
            '<div class="cv__job">' +
              '<div class="cv__jobhead"><b>' + esc(e.company) + '</b><span>' + esc(e.period) + ' · ' + esc(e.location) + '</span></div>' +
              '<p class="cv__jobrole">' + esc(e.role) + '</p>' +
              '<ul>' + e.bullets.map(b => '<li>' + esc(b.t) + '</li>').join('') + '</ul>' +
            '</div>'
          ).join('') +
        '</section>' +

        '<section class="cv__sec"><h3>Education</h3>' +
          '<div class="cv__job">' +
            '<div class="cv__jobhead"><b>' + esc(D.education.school) + '</b><span>' + esc(D.education.period) + ' · ' + esc(D.education.location) + '</span></div>' +
            '<p class="cv__jobrole">' + esc(D.education.degree) + ' — ' + esc(D.education.minor) + ' — ' + esc(D.education.status) + '</p>' +
            '<ul><li>Graduation project: AI CVE Analysis Platform (sponsored by CyShield) — a distributed backend running vulnerability ingestion, sandboxed exploit validation, and report generation across five specialized LLM agents, exposed through 50+ REST APIs.</li>' +
            '<li>Coursework: ' + D.education.coursework.map(esc).join(', ') + '.</li></ul>' +
          '</div>' +
        '</section>' +

        '<section class="cv__sec"><h3>Skills</h3><div class="cv__grid">' + skillLines + '</div></section>' +

        '<section class="cv__sec"><h3>Selected projects</h3><div class="cv__grid">' +
          D.projects.map(pr => '<p class="cv__line"><b>' + esc(pr.title.length > 26 ? pr.title.slice(0, 24) + '…' : pr.title) + '</b><span>' + esc(pr.tech.join(', ')) + '</span></p>').join('') +
        '</div></section>' +

        '<section class="cv__sec"><h3>Certifications, awards &amp; research</h3><div class="cv__grid">' +
          D.achievements.map(a => '<p class="cv__line"><b>' + esc(a.d) + '</b><span>' + esc(a.t) + ' — ' + esc(a.w) + '. ' + esc(a.detail) + '</span></p>').join('') +
        '</div></section>' +

        '<p class="cv__note">Print this panel (Ctrl/Cmd + P) for a paper copy. Every line is drawn from the résumé source data.</p>' +
      '</div>';
  }

  const brief = $('#brief');
  function openBrief() {
    lastFocus = doc.activeElement;
    brief.hidden = false;
    requestAnimationFrame(() => brief.classList.add('is-open'));
    doc.body.classList.add('is-locked');
    $('.brief__panel').focus();
  }
  function closeBrief() {
    brief.classList.remove('is-open');
    doc.body.classList.remove('is-locked');
    setTimeout(() => { brief.hidden = true; }, 500);
    if (lastFocus) lastFocus.focus();
  }

  /* =================================================================
     8. CURSOR
  ================================================================= */
  function initCursor() {
    if (coarse || reduced) return;
    const el = $('#cursor');
    const ring = $('.cursor__ring', el);
    const dot = $('.cursor__dot', el);
    const lab = $('.cursor__label', el);
    let mx = innerWidth / 2, my = innerHeight / 2;
    let rx = mx, ry = my, dx = mx, dy = my;
    let on = false;

    doc.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      if (!on) { on = true; el.classList.add('is-on'); }
    }, { passive: true });
    doc.addEventListener('mouseleave', () => { el.classList.remove('is-on'); on = false; });

    (function loop() {
      rx = lerp(rx, mx, .16); ry = lerp(ry, my, .16);
      dx = lerp(dx, mx, .38); dy = lerp(dy, my, .38);
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      lab.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      dot.style.transform = 'translate(' + dx + 'px,' + dy + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();

    doc.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-cursor]');
      if (t) {
        el.classList.add('is-active');
        lab.textContent = t.getAttribute('data-cursor');
      } else if (!e.target.closest('a, button')) {
        el.classList.remove('is-active');
      }
    }, { passive: true });
  }

  /* =================================================================
     9. MAGNETIC ELEMENTS
  ================================================================= */
  function initMagnetic() {
    if (coarse || reduced) return;
    $$('.magnetic').forEach(el => {
      let raf = null, tx = 0, ty = 0, cx = 0, cy = 0;
      function run() {
        cx = lerp(cx, tx, .18); cy = lerp(cy, ty, .18);
        el.style.transform = 'translate(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px)';
        if (Math.abs(cx - tx) > .1 || Math.abs(cy - ty) > .1) raf = requestAnimationFrame(run);
        else raf = null;
      }
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        tx = clamp((e.clientX - (r.left + r.width / 2)) * .22, -16, 16);
        ty = clamp((e.clientY - (r.top + r.height / 2)) * .3, -10, 10);
        if (!raf) raf = requestAnimationFrame(run);
      }, { passive: true });
      el.addEventListener('mouseleave', () => {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(run);
      });
    });
  }

  /* =================================================================
     10. TILT (project visuals)
  ================================================================= */
  function initTilt() {
    if (coarse || reduced) return;
    $$('[data-tilt]').forEach(el => {
      const canvas = $('canvas', el);
      let raf = null, tx = 0, ty = 0, cx = 0, cy = 0;
      function run() {
        cx = lerp(cx, tx, .12); cy = lerp(cy, ty, .12);
        el.style.transform = 'perspective(1100px) rotateX(' + (-cy).toFixed(3) + 'deg) rotateY(' + cx.toFixed(3) + 'deg)';
        if (canvas) canvas.style.transform = 'translate3d(' + (cx * 2.2).toFixed(2) + 'px,' + (cy * 2.2).toFixed(2) + 'px,0) scale(1.03)';
        if (Math.abs(cx - tx) > .01 || Math.abs(cy - ty) > .01) raf = requestAnimationFrame(run);
        else raf = null;
      }
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        tx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 5;
        ty = ((e.clientY - (r.top + r.height / 2)) / r.height) * 5;
        if (!raf) raf = requestAnimationFrame(run);
      }, { passive: true });
      el.addEventListener('mouseleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(run); });
    });
  }

  /* =================================================================
     11. AMBIENT BACKGROUND - a routing field, drawn once, lit by cursor
  ================================================================= */
  function initBackground() {
    const cv = $('#bg-canvas');
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, traces = [], vias = [];

    function build() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      traces = []; vias = [];
      const density = w < 700 ? 16 : w < 1200 ? 26 : 38;
      for (let i = 0; i < density; i++) {
        const horiz = Math.random() > .45;
        let x = Math.round(Math.random() * w / 24) * 24;
        let y = Math.round(Math.random() * h / 24) * 24;
        const pts = [[x, y]];
        const legs = 2 + Math.floor(Math.random() * 3);
        let dir = horiz;
        for (let j = 0; j < legs; j++) {
          const len = (1 + Math.floor(Math.random() * 6)) * 24 * (Math.random() > .5 ? 1 : -1);
          if (dir) x += len; else y += len;
          pts.push([x, y]);
          dir = !dir;
        }
        traces.push(pts);
        vias.push([pts[0][0], pts[0][1]], [x, y]);
      }
    }

    function paint(lx, ly) {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      traces.forEach(pts => {
        // distance from the cursor light to the trace midpoint
        const mid = pts[Math.floor(pts.length / 2)];
        const d = Math.hypot(mid[0] - lx, mid[1] - ly);
        const k = clamp(1 - d / 460, 0, 1);
        ctx.strokeStyle = 'rgba(228,226,221,' + (0.028 + k * 0.10).toFixed(3) + ')';
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.stroke();
      });
      vias.forEach(v => {
        const d = Math.hypot(v[0] - lx, v[1] - ly);
        const k = clamp(1 - d / 380, 0, 1);
        if (k < .04) return;
        ctx.fillStyle = 'rgba(232,161,60,' + (k * 0.5).toFixed(3) + ')';
        ctx.fillRect(v[0] - 1.5, v[1] - 1.5, 3, 3);
      });
    }

    let lx = -999, ly = -999, tlx = -999, tly = -999, dirty = true;
    build(); paint(lx, ly);

    if (!coarse && !reduced) {
      doc.addEventListener('mousemove', e => { tlx = e.clientX; tly = e.clientY; dirty = true; }, { passive: true });
      (function loop() {
        if (dirty) {
          lx = lerp(lx < -900 ? tlx : lx, tlx, .07);
          ly = lerp(ly < -900 ? tly : ly, tly, .07);
          paint(lx, ly);
          if (Math.abs(lx - tlx) < .5 && Math.abs(ly - tly) < .5) dirty = false;
        }
        requestAnimationFrame(loop);
      })();
    }

    let rt = null;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { build(); paint(lx, ly); }, 180);
    }, { passive: true });
  }

  /* =================================================================
     11.5 MARQUEE BAND - drifts on its own, and the scroll pushes it
  ================================================================= */
  const marquees = [];
  function buildMarquee() {
    const words = [];
    D.experience.forEach(e => words.push(e.short.toUpperCase()));
    ['C++17', 'POSIX', 'PYTHON', 'RAG', 'CHROMADB', 'LLAMA 3.2', 'RISC-V', 'VERILOG',
     'DOCKER', 'KUBERNETES', 'REST', 'PYQT5', 'SQUISH', 'NCURSES', 'IPSEC', 'VLANS',
     'KNN', 'FFT', 'DIGITAL TWIN'].forEach(w => words.push(w));

    $$('[data-marquee]').forEach(row => {
      const track = $('.band__track', row);
      const line = words.map(w => '<span>' + esc(w) + '</span>').join('<i aria-hidden="true">◆</i>');
      track.innerHTML = '<div class="band__set">' + line + '</div><div class="band__set">' + line + '</div>';
      marquees.push({ el: track, dir: parseFloat(row.getAttribute('data-marquee')), x: 0, w: 0 });
    });

    function measure() { marquees.forEach(m => { m.w = m.el.firstChild.getBoundingClientRect().width || 1; }); }
    requestAnimationFrame(measure);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measure);
    setTimeout(measure, 1200);
    window.addEventListener('resize', () => setTimeout(measure, 200), { passive: true });
  }

  /* =================================================================
     11.6 COUNTERS - numbers count up the first time they are seen
  ================================================================= */
  function initCounters() {
    if (reduced || !window.IntersectionObserver) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        io.unobserve(el);
        const m = /^(\D*)([\d,]+)(.*)$/.exec(el.textContent.trim());
        if (!m) return;
        const pre = m[1], post = m[3];
        const end = parseInt(m[2].replace(/,/g, ''), 10);
        if (!end || end > 100000) return;
        const grouped = m[2].indexOf(',') > -1;
        const t0 = performance.now(), dur = 900;
        (function step(now) {
          const k = Math.min((now - t0) / dur, 1);
          const v = Math.round(end * (1 - Math.pow(1 - k, 3)));
          el.textContent = pre + (grouped ? v.toLocaleString('en-US') : v) + post;
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: .6 });
    $$('[data-count]').forEach(el => io.observe(el));
  }

  /* =================================================================
     12. SCROLL CHOREOGRAPHY
  ================================================================= */
  function initScroll() {
    const topbar = $('#topbar');
    const rail = $('#rail');
    const scale = $('#rail-scale');
    const pct = $('#rail-pct');
    const sections = $$('main .section');
    const portrait = $('#portrait');
    const portraitImg = $('#portrait img');
    const plate = $('.about__plate img');
    const spine = $('.timeline__spine i');
    const roles = $$('.role');
    const navLinks = {};
    $$('#nav a').forEach(a => (navLinks[a.getAttribute('data-nav')] = a));

    // build the instrument scale
    if (scale) {
      let ticks = '';
      for (let i = 0; i <= 40; i++) {
        ticks += '<span class="rail__tick' + (i % 5 === 0 ? ' rail__tick--major' : '') + '" style="top:' + (i * 2.5) + '%"></span>';
      }
      ticks += '<span class="rail__cursor" id="rail-cursor" style="top:0"></span>';
      scale.innerHTML = ticks;
    }

    // place section labels along the scale once measured
    function placeLabels() {
      if (!scale) return;
      const doch = doc.body.scrollHeight - innerHeight;
      $$('.rail__sec', scale).forEach(n => n.remove());
      sections.forEach(s => {
        const p = clamp(s.offsetTop / (doch || 1), 0, .88);
        const el = doc.createElement('span');
        el.className = 'rail__sec';
        el.setAttribute('data-for', s.id);
        el.style.top = (p * 100) + '%';
        el.textContent = s.getAttribute('data-label');
        scale.appendChild(el);
      });
    }
    placeLabels();

    const railCursor = $('#rail-cursor');
    let sy = window.scrollY, target = sy;

    function onScroll() {
      target = window.scrollY;
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    let ticking = false;

    function update() {
      ticking = false;
      sy = target;
      const doch = doc.body.scrollHeight - innerHeight;
      const p = clamp(sy / (doch || 1), 0, 1);

      topbar.classList.toggle('is-stuck', sy > 40);
      if (railCursor) railCursor.style.transform = 'translateY(' + (p * (scale.clientHeight - 1)) + 'px)';
      if (pct) pct.textContent = String(Math.round(p * 100)).padStart(2, '0');

      // hero portrait: slow rise + scale as the hero leaves
      if (portrait) {
        const hp = clamp(sy / innerHeight, 0, 1.4);
        portrait.style.transform = 'translate3d(0,' + (-hp * 56).toFixed(1) + 'px,0) scale(' + (1 - hp * .05).toFixed(4) + ')';
        if (portraitImg) portraitImg.style.transform = 'scale(1.06) translate3d(0,' + (hp * 30).toFixed(1) + 'px,0)';
      }
      // about plate parallax
      if (plate) {
        const r = plate.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) {
          const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
          plate.style.transform = 'translate3d(0,' + (k * -26).toFixed(1) + 'px,0)';
        }
      }
      // timeline spine draws with the scroll
      if (spine) {
        const tl = $('#timeline').getBoundingClientRect();
        const drawn = clamp((innerHeight * .62 - tl.top) / (tl.height * .92), 0, 1);
        spine.style.height = (drawn * 100) + '%';
        roles.forEach(r => {
          const rr = r.getBoundingClientRect();
          r.classList.toggle('is-active', rr.top < innerHeight * .68 && rr.bottom > 120);
        });
      }
      flushReveals();

      // current section in nav + rail
      let current = sections[0];
      sections.forEach(s => { if (s.getBoundingClientRect().top <= innerHeight * .38) current = s; });
      if (sy < innerHeight * .45) current = null;
      Object.keys(navLinks).forEach(k => navLinks[k].classList.toggle('is-current', !!current && current.id === k));
      $$('.rail__sec').forEach(n => n.classList.toggle('is-current', !!current && n.getAttribute('data-for') === current.id));
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => { placeLabels(); update(); }, { passive: true });
    update();

    // hero portrait light follows the pointer
    if (!coarse && !reduced) {
      const stage = $('#portrait-stage');
      if (stage) {
        const light = $('.portrait__light');
        let px = 50, py = 40, tpx = 50, tpy = 40, raf = null;
        function run() {
          px = lerp(px, tpx, .08); py = lerp(py, tpy, .08);
          light.style.setProperty('--px', px.toFixed(2) + '%');
          light.style.setProperty('--py', py.toFixed(2) + '%');
          if (Math.abs(px - tpx) > .1 || Math.abs(py - tpy) > .1) raf = requestAnimationFrame(run); else raf = null;
        }
        doc.addEventListener('mousemove', e => {
          const r = stage.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          tpx = clamp(((e.clientX - r.left) / r.width) * 100, -30, 130);
          tpy = clamp(((e.clientY - r.top) / r.height) * 100, -30, 130);
          if (!raf) raf = requestAnimationFrame(run);
        }, { passive: true });
      }
      // hero typography parallax
      const heroText = $('.hero__text');
      if (heroText) {
        let hx = 0, hy = 0, thx = 0, thy = 0, hraf = null;
        function hrun() {
          hx = lerp(hx, thx, .07); hy = lerp(hy, thy, .07);
          heroText.style.transform = 'translate3d(' + hx.toFixed(2) + 'px,' + hy.toFixed(2) + 'px,0)';
          if (Math.abs(hx - thx) > .05 || Math.abs(hy - thy) > .05) hraf = requestAnimationFrame(hrun); else hraf = null;
        }
        doc.addEventListener('mousemove', e => {
          if (window.scrollY > innerHeight) return;
          thx = ((e.clientX / innerWidth) - .5) * -14;
          thy = ((e.clientY / innerHeight) - .5) * -8;
          if (!hraf) hraf = requestAnimationFrame(hrun);
        }, { passive: true });
      }
    }
  }

  /* =================================================================
     12.5 CONTINUOUS MOTION
     One rAF loop: scroll velocity, the marquee band, counter-parallax
     between each project's visual and its text, and the drifting
     section headlines.
  ================================================================= */
  function initMotion() {
    const bar = doc.createElement('span');
    bar.className = 'progress';
    doc.getElementById('topbar').appendChild(bar);

    const titles = $$('.section__title');
    const bodies = $$('.project__body');
    const indices = $$('.role__index');
    const band = $('.band');

    let lastY = window.scrollY, smoothVel = 0, idle = 0;

    function tick() {
      const y = window.scrollY;
      const raw = y - lastY;
      lastY = y;
      smoothVel = lerp(smoothVel, clamp(raw, -60, 60), .14);
      const moving = Math.abs(smoothVel) > .05;
      idle = moving ? 0 : idle + 1;

      const doch = doc.body.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + clamp(y / (doch || 1), 0, 1).toFixed(4) + ')';

      // the band keeps drifting; scrolling shoves it along
      if (marquees.length && band) {
        const br = band.getBoundingClientRect();
        if (br.bottom > -200 && br.top < innerHeight + 200) {
          marquees.forEach(m => {
            m.x += m.dir * (.45 + smoothVel * .42);
            if (m.w) {
              if (m.x <= -m.w) m.x += m.w;
              else if (m.x > 0) m.x -= m.w;
            }
            m.el.style.transform = 'translate3d(' + m.x.toFixed(2) + 'px,0,0)';
          });
        }
      }

      if (idle < 90) {
        const vh = innerHeight;
        titles.forEach(t => {
          const r = t.getBoundingClientRect();
          if (r.bottom < -80 || r.top > vh + 80) return;
          const k = (r.top + r.height / 2 - vh / 2) / vh;       // -1 .. 1
          t.style.transform = 'translate3d(' + (k * 34).toFixed(2) + 'px,0,0)';
        });
        bodies.forEach(b => {
          const r = b.getBoundingClientRect();
          if (r.bottom < -80 || r.top > vh + 80) return;
          const k = (r.top + r.height / 2 - vh / 2) / vh;
          b.style.transform = 'translate3d(0,' + (k * -22).toFixed(2) + 'px,0)';
        });
        indices.forEach(n => {
          const r = n.getBoundingClientRect();
          if (r.bottom < -120 || r.top > vh + 120) return;
          const k = (r.top - vh / 2) / vh;
          n.style.transform = 'translate3d(0,' + (k * -30).toFixed(2) + 'px,0)';
        });
      }

      requestAnimationFrame(tick);
    }

    if (reduced) {
      bar.style.transform = 'scaleX(0)';
      window.addEventListener('scroll', () => {
        const doch = doc.body.scrollHeight - innerHeight;
        bar.style.transform = 'scaleX(' + clamp(window.scrollY / (doch || 1), 0, 1) + ')';
      }, { passive: true });
      return;
    }
    requestAnimationFrame(tick);
  }

  /* =================================================================
     13. REVEALS - only pre-hide what is still below the fold
  ================================================================= */
  let pending = [];

  function revealNow(el) {
    el.classList.add('is-in');
    const f = el.querySelector ? el.querySelector('.flow') : null;
    if (f) f.classList.add('is-live');
  }

  /* Belt and braces: the observer is the efficient path, but a plain
     geometry check runs on every scroll too, so nothing can end up
     stranded at opacity 0 if the observer never fires. */
  function flushReveals() {
    if (!pending.length) return;
    const vh = innerHeight;
    pending = pending.filter(el => {
      if (el.classList.contains('is-in')) return false;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .96 && r.bottom > -40) { revealNow(el); return false; }
      return true;
    });
  }

  function initReveals() {
    const items = $$('[data-reveal]');
    if (reduced || !window.IntersectionObserver) {
      items.forEach(el => revealNow(el));
      return;
    }
    // Nothing is hidden here — items below the fold simply have not
    // played their entrance yet. Worst case they arrive un-animated.
    items.forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight * .94) pending.push(el);
      else revealNow(el);
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        if (el.classList.contains('is-in')) { io.unobserve(el); return; }
        const sibs = Array.prototype.slice.call(el.parentNode.children).indexOf(el);
        el.style.animationDelay = Math.min(sibs, 6) * 55 + 'ms';
        revealNow(el);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -5% 0px', threshold: .04 });
    items.forEach(i => io.observe(i));

    [300, 1200, 2600].forEach(t => setTimeout(flushReveals, t));
    window.addEventListener('resize', flushReveals, { passive: true });
  }

  /* =================================================================
     14. GLOBAL WIRING
  ================================================================= */
  function initEvents() {
    // project detail + jump-to targets
    doc.addEventListener('click', e => {
      const openBtn = e.target.closest('[data-open-project]');
      if (openBtn) { openProject(openBtn.getAttribute('data-open-project')); return; }

      const goto = e.target.closest('[data-goto]');
      if (goto) {
        const id = goto.getAttribute('data-goto');
        const behavior = reduced ? 'auto' : 'smooth';
        if (id.indexOf('d-') === 0) {                       // a domain node
          const item = $('.dna__item[data-domain="' + id + '"]');
          if (item) {
            item.scrollIntoView({ behavior: behavior, block: 'center' });
            item.classList.add('is-flash');
            setTimeout(() => item.classList.remove('is-flash'), 1400);
          }
          return;
        }
        const role = doc.getElementById('role-' + id);
        if (role) role.scrollIntoView({ behavior: behavior, block: 'start' });
        else openProject(id);
        return;
      }

      if (e.target.closest('[data-close]')) { closeProject(); return; }
      if (e.target.closest('[data-close-brief]')) { closeBrief(); return; }
      if (e.target.closest('#brief-open, #brief-open-2')) { openBrief(); return; }

      const navA = e.target.closest('#nav a');
      if (navA) $('#nav').classList.remove('is-open');
    });

    doc.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (modal.classList.contains('is-open')) closeProject();
        else if (brief.classList.contains('is-open')) closeBrief();
      }
    });

    const menu = $('#menu-toggle');
    menu.addEventListener('click', () => {
      const open = $('#nav').classList.toggle('is-open');
      menu.setAttribute('aria-expanded', open);
    });
  }

  /* =================================================================
     BOOT
  ================================================================= */
  buildNav();
  buildDNA();
  buildTimeline();
  buildProjects();
  buildStack();
  buildEdu();
  buildMarquee();
  buildBrief();

  initBackground();
  initCursor();
  initMagnetic();
  initTilt();
  initScroll();
  initMotion();
  initCounters();
  initReveals();
  initEvents();

  requestAnimationFrame(() => doc.documentElement.classList.add('is-loaded'));
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(flushReveals);
})();
