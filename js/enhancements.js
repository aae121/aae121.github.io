/* =====================================================================
   Ahmed Elkhodary CV — additive interaction layer
   Does not mutate the original app.js/data.js/visuals.js architecture.
   ===================================================================== */
(function () {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const body = doc.body;
  const CV = window.CV || {};

  const PDF_URL = window.__CV_PDF_EMBED__ || 'assets/Ahmed-Elkhodary-Resume.pdf';
  const TEX_SOURCE = window.__CV_TEX_SOURCE__ || '';
  const THEME_KEY = 'ae-cv-theme';
  const ASSET_ALIASES = {
    'assets/experience/siemens.jpg': 'assets/experience/Siemens.jpg',
    'assets/experience/samsung.jpg': 'assets/experience/Samsung.jpg',
    'assets/experience/orange.jpg': 'assets/experience/Orange.jpg',
    'assets/experience/nokia.jpg': 'assets/experience/Nokia.jpg',
    'assets/certificates/google-ux.jpg': 'assets/certificates/Google-ux.jpg'
  };

  const ASSET_MAP = window.__ASSET_MAP__ || null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Shared-element morph: animate an image from an origin thumbnail rect
     up to its final (already laid-out) position, so opening a photo reads
     as one object growing rather than a modal fading in. */
  function runFlip(originRect, img) {
    if (reduce || !originRect || !img) return;
    const apply = () => {
      const r = img.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dx = (originRect.left + originRect.width / 2) - (r.left + r.width / 2);
      const dy = (originRect.top + originRect.height / 2) - (r.top + r.height / 2);
      const sx = Math.max(.04, originRect.width / r.width);
      const sy = Math.max(.04, originRect.height / r.height);
      img.style.transformOrigin = '50% 50%';
      img.style.transition = 'none';
      img.style.transform = `translate(${dx}px,${dy}px) scale(${sx},${sy})`;
      img.style.opacity = '.55';
      void img.offsetWidth;
      img.style.transition = 'transform .64s cubic-bezier(.16,1,.3,1), opacity .42s ease';
      img.style.transform = 'none';
      img.style.opacity = '1';
      img.addEventListener('transitionend', function h() { img.style.transition = ''; img.style.transformOrigin = ''; img.removeEventListener('transitionend', h); });
    };
    if (img.complete && img.naturalWidth) requestAnimationFrame(apply);
    else img.addEventListener('load', () => requestAnimationFrame(apply), { once: true });
  }
  const assetSources = path => {
    if (!path) return [];
    const actual = ASSET_ALIASES[path] || path;
    // in the self-contained artifact, resolve straight to the inlined data URI
    if (ASSET_MAP) {
      const hit = ASSET_MAP[path] || ASSET_MAP[actual] || ASSET_MAP[path.toLowerCase()] || ASSET_MAP[actual.toLowerCase()];
      if (hit) return [hit];
    }
    return [...new Set([path, actual, '../' + path, '../' + actual])];
  };

  const esc = value => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function safeStorageGet(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function safeStorageSet(key, value) {
    try { localStorage.setItem(key, value); } catch (_) {}
  }

  /* ----------------------------- THEME ----------------------------- */

  function currentTheme() {
    return root.dataset.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  }

  function applyTheme(theme, persist) {
    const next = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = next;
    if (persist) safeStorageSet(THEME_KEY, next);
    const meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'light' ? '#eeece6' : '#0A0B0E');
    const btn = doc.querySelector('.ux-theme-toggle');
    if (btn) {
      btn.setAttribute('aria-label', next === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
      btn.setAttribute('aria-pressed', next === 'light' ? 'true' : 'false');
      btn.title = next === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
    }
  }

  function injectThemeToggle() {
    if (doc.querySelector('.ux-theme-toggle')) return;
    const actions = doc.querySelector('.topbar__actions');
    if (!actions) return;
    const button = doc.createElement('button');
    button.className = 'ux-theme-toggle';
    button.type = 'button';
    button.innerHTML = '<span class="ux-theme-toggle__knob" aria-hidden="true"></span>';
    button.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next, false);
    });
    actions.insertBefore(button, actions.firstChild);
    applyTheme(currentTheme(), false);
    const scheme = matchMedia('(prefers-color-scheme: light)');
    const syncToDevice = e => applyTheme(e.matches ? 'light' : 'dark', false);
    if (scheme.addEventListener) scheme.addEventListener('change', syncToDevice);
    else if (scheme.addListener) scheme.addListener(syncToDevice);
  }

  /* ---------------------- POINTER AMBIENT LIGHT ---------------------- */

  function initPointerLight() {
    if (matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const halo = doc.createElement('div');
    halo.className = 'ux-pointer-light';
    halo.setAttribute('aria-hidden', 'true');
    body.appendChild(halo);
    let tx = 0, ty = 0, x = 0, y = 0;
    let frame = 0;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; if (!frame) frame = requestAnimationFrame(tick); }, { passive: true });
    function tick() {
      frame = 0;
      x += (tx - x) * .14;
      y += (ty - y) * .14;
      halo.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
      if (Math.abs(tx - x) > .2 || Math.abs(ty - y) > .2) frame = requestAnimationFrame(tick);
    }
  }

  /* --------------------------- RESUME STUDIO --------------------------- */

  function buildResumeStudio() {
    if (doc.getElementById('ux-resume')) return doc.getElementById('ux-resume');
    const shell = doc.createElement('div');
    shell.className = 'ux-overlay';
    shell.id = 'ux-resume';
    shell.hidden = true;
    shell.setAttribute('role', 'dialog');
    shell.setAttribute('aria-modal', 'true');
    shell.setAttribute('aria-labelledby', 'ux-resume-title');
    shell.innerHTML = `
      <article class="ux-resume__panel">
        <header class="ux-resume__head">
          <div>
            <div class="ux-resume__file" id="ux-resume-title">main.tex</div>
            <div class="mono dim" style="margin-top:5px;font-size:8px;letter-spacing:.1em;text-transform:uppercase">Ahmed Elkhodary · source-driven CV</div>
          </div>
          <div class="ux-resume__status" id="ux-resume-status">Idle · awaiting compile</div>
          <button class="ux-resume__close" type="button" aria-label="Close CV studio"></button>
        </header>
        <div class="ux-resume__stages" aria-label="CV build stages">
          <span class="ux-stage" data-stage="source">01 Source</span>
          <span class="ux-stage" data-stage="parse">02 Parse</span>
          <span class="ux-stage" data-stage="typeset">03 Typeset</span>
          <span class="ux-stage" data-stage="pdf">04 PDF ready</span>
        </div>
        <div class="ux-resume__workspace">
          <section class="ux-resume__pane ux-resume__pane--code" aria-label="LaTeX source">
            <pre class="ux-resume__code" id="ux-resume-code"></pre>
          </section>
          <section class="ux-resume__pane ux-resume__pane--pdf" aria-label="Generated PDF">
            <div class="ux-resume__compile" id="ux-resume-compile">
              <div class="ux-compile__core" aria-hidden="true">
                <span class="ux-compile__ring"></span><span class="ux-compile__ring"></span><span class="ux-compile__ring"></span>
                <span class="ux-compile__glyph">PDF</span>
              </div>
              <div class="ux-resume__compile-text">
                <b id="ux-compile-title">Parsing main.tex</b>
                <span id="ux-compile-sub">Reading the source file and preparing the typesetting pass.</span>
              </div>
            </div>
            <div class="ux-resume__pdf-shell">
              <iframe class="ux-resume__iframe" id="ux-resume-iframe" title="Ahmed Elkhodary generated CV PDF"></iframe>
            </div>
          </section>
        </div>
        <footer class="ux-resume__foot">
          <span>Source: main.tex · renderer: pdflatex-compatible build artifact</span>
          <div class="ux-resume__actions">
            <button class="ux-mini-btn" type="button" data-resume-restart>Rebuild</button>
            <button class="ux-mini-btn" type="button" data-resume-download>Download PDF</button>
            <button class="ux-mini-btn ux-mini-btn--primary" type="button" data-resume-open>Open PDF</button>
          </div>
        </footer>
      </article>`;
    body.appendChild(shell);

    shell.querySelector('.ux-resume__close').addEventListener('click', closeResumeStudio);
    shell.addEventListener('click', e => { if (e.target === shell) closeResumeStudio(); });
    shell.querySelector('[data-resume-restart]').addEventListener('click', () => runResumeBuild(true));
    shell.querySelector('[data-resume-download]').addEventListener('click', downloadResume);
    shell.querySelector('[data-resume-open]').addEventListener('click', () => window.open(PDF_URL, '_blank', 'noopener'));
    return shell;
  }

  function sourceText() {
    if (TEX_SOURCE) return TEX_SOURCE;
    if (typeof CV.__latex === 'string') return CV.__latex;
    return `% Resume source\n% Place your main.tex beside the site root.\n\\documentclass{article}\n\\begin{document}\nAhmed Elkhodary\n\\end{document}`;
  }

  function renderSource() {
    const pre = doc.getElementById('ux-resume-code');
    if (!pre) return;
    const lines = sourceText().split(/\r?\n/);
    pre.innerHTML = lines.map((line, i) => `<span class="ux-resume__code-line" data-line="${i}">${esc(line || ' ')}</span>`).join('');
  }

  function setStage(stage, status, title, sub) {
    doc.querySelectorAll('.ux-stage').forEach(el => {
      const key = el.dataset.stage;
      el.classList.toggle('is-active', key === stage);
      const order = ['source', 'parse', 'typeset', 'pdf'];
      el.classList.toggle('is-done', order.indexOf(key) < order.indexOf(stage));
    });
    const st = doc.getElementById('ux-resume-status');
    if (st) st.textContent = status;
    const titleEl = doc.getElementById('ux-compile-title');
    const subEl = doc.getElementById('ux-compile-sub');
    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = sub;
  }

  function animateCode(stage) {
    const pre = doc.getElementById('ux-resume-code');
    if (!pre) return;
    const lines = pre.querySelectorAll('.ux-resume__code-line');
    const max = lines.length;
    let target = stage === 'source' ? Math.floor(max * .18) : stage === 'parse' ? Math.floor(max * .48) : Math.floor(max * .82);
    lines.forEach((line, i) => line.classList.toggle('is-current', i >= target && i < target + 8));
    if (lines[target]) lines[target].scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  let buildToken = 0;
  function runResumeBuild(force) {
    const shell = buildResumeStudio();
    shell.hidden = false;
    requestAnimationFrame(() => shell.classList.add('is-open'));
    body.classList.add('ux-scroll-lock');
    renderSource();
    const iframe = doc.getElementById('ux-resume-iframe');
    const compile = doc.getElementById('ux-resume-compile');
    iframe.classList.remove('is-ready');
    compile.classList.remove('is-complete');
    const token = ++buildToken;
    setStage('source', 'Source loaded · main.tex', 'Reading main.tex', 'Loading the exact LaTeX source used by the CV.');
    animateCode('source');
    setTimeout(() => {
      if (token !== buildToken) return;
      setStage('parse', 'Parsed · structure validated', 'Resolving document structure', 'Reading sections, links, typography, lists, and resume macros.');
      animateCode('parse');
    }, force ? 280 : 420);
    setTimeout(() => {
      if (token !== buildToken) return;
      setStage('typeset', 'Typesetting · TeX pass', 'Typesetting the CV', 'Applying the LaTeX layout and composing the final PDF pages.');
      animateCode('typeset');
    }, force ? 840 : 1080);
    setTimeout(() => {
      if (token !== buildToken) return;
      iframe.src = PDF_URL + (PDF_URL.indexOf('#') === -1 ? '#view=FitH' : '');
      iframe.onload = () => iframe.classList.add('is-ready');
      iframe.classList.add('is-ready');
      setStage('pdf', 'PDF ready · embedded', 'PDF generated', 'The compiled CV is now embedded in the site.');
      animateCode('pdf');
      setTimeout(() => compile.classList.add('is-complete'), 420);
    }, force ? 1450 : 1820);
  }

  function openResumeStudio() {
    buildResumeStudio();
    runResumeBuild(false);
  }

  function closeResumeStudio() {
    const shell = doc.getElementById('ux-resume');
    if (!shell) return;
    shell.classList.remove('is-open');
    body.classList.remove('ux-scroll-lock');
    setTimeout(() => {
      shell.hidden = true;
      const iframe = doc.getElementById('ux-resume-iframe');
      if (iframe) iframe.src = 'about:blank';
    }, 450);
  }

  function downloadResume() {
    const a = doc.createElement('a');
    a.href = PDF_URL;
    a.download = 'Ahmed-Elkhodary-Resume.pdf';
    a.target = '_blank';
    a.rel = 'noopener';
    doc.body.appendChild(a);
    a.click();
    a.remove();
  }

  function interceptBriefButtons() {
    ['brief-open', 'brief-open-2'].forEach(id => {
      const btn = doc.getElementById(id);
      if (!btn || btn.dataset.uxBound) return;
      btn.dataset.uxBound = '1';
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopImmediatePropagation();
        openResumeStudio();
      }, true);
    });
  }

  /* -------------------------- EXPERIENCE MEDIA -------------------------- */

  function experienceList() {
    return Array.isArray(CV.experience) ? CV.experience : [];
  }

  /* A role with more than one photo shows them side by side; each opens
     uncropped in the shared image viewer instead of the in-flow expand. */
  function addExperienceGallery(item, role) {
    const company = item.company || 'Experience';
    const wrap = doc.createElement('div');
    wrap.className = 'ux-experience-float ux-experience-float--pair';
    item.gallery.forEach(shot => {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'ux-experience-shot ux-experience-shot--' + (['portrait', 'square'].indexOf(shot.shape) !== -1 ? shot.shape : 'landscape');
      btn.setAttribute('aria-label', 'View ' + (shot.label || company + ' photo'));
      btn.innerHTML =
        '<img class="ux-experience-float__media" alt="' + esc(shot.alt || company) + '" loading="lazy" decoding="async" style="object-position:' + esc(shot.pos || '50% 50%') + '">' +
        '<span class="ux-experience-float__expand" aria-hidden="true">EXPAND ↗</span>';
      const img = btn.querySelector('img');
      const sources = assetSources(shot.src);
      let si = 0;
      const tryNext = () => { if (si < sources.length) img.src = sources[si++]; };
      img.addEventListener('load', () => btn.classList.add('ux-has-media'), { once: true });
      img.addEventListener('error', tryNext);
      tryNext();
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        openEducationPhoto({ title: company, meta: shot.label || '', alt: shot.alt || company, src: shot.src }, img);
      });
      wrap.appendChild(btn);
    });
    // Desktop positions it absolutely against .role; on narrow screens it
    // falls into the flow here, right under the lede.
    const lede = role.querySelector('.role__lede');
    if (lede) lede.after(wrap); else role.appendChild(wrap);

    role.addEventListener('pointermove', e => {
      if (matchMedia('(pointer: coarse)').matches) return;
      const r = role.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5;
      const py = (e.clientY - r.top) / r.height - .5;
      wrap.style.setProperty('--ux-fx', `${Math.max(-14, Math.min(14, px * 26)).toFixed(1)}px`);
      wrap.style.setProperty('--ux-fy', `${Math.max(-10, Math.min(10, py * 14)).toFixed(1)}px`);
    }, { passive: true });
  }

  function addExperienceMedia() {
    experienceList().forEach(item => {
      if (item.id === 'auc-ai') return;
      const role = doc.getElementById('role-' + item.id);
      if (!role || role.querySelector('.ux-experience-float')) return;
      if (Array.isArray(item.gallery) && item.gallery.length > 1) {
        addExperienceGallery(item, role);
        return;
      }
      const frame = doc.createElement('button');
      frame.type = 'button';
      frame.className = 'ux-experience-float';
      frame.setAttribute('aria-label', `Expand ${item.company || 'experience'} image`);
      const company = item.company || 'EXPERIENCE';
      frame.innerHTML = `
        <img class="ux-experience-float__media" alt="${esc(company)} workplace" loading="lazy" decoding="async">
        <span class="ux-experience-float__scan"></span>
        <span class="ux-experience-float__hud"><span>${esc(item.short || company)}</span></span>
        <span class="ux-experience-float__expand" aria-hidden="true">EXPAND ↗</span>`;
      const img = frame.querySelector('img');
      if (item.img) {
        const sources = assetSources(item.img);
        let sourceIndex = 0;
        const tryNext = () => { if (sourceIndex < sources.length) img.src = sources[sourceIndex++]; };
        img.addEventListener('load', () => frame.classList.add('ux-has-media'), { once: true });
        img.addEventListener('error', tryNext);
        tryNext();
      }
      role.appendChild(frame);

      role.addEventListener('pointermove', e => {
        if (matchMedia('(pointer: coarse)').matches || role.classList.contains('ux-media-open')) return;
        const r = role.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5;
        const py = (e.clientY - r.top) / r.height - .5;
        frame.style.setProperty('--ux-fx', `${Math.max(-14, Math.min(14, px * 26)).toFixed(1)}px`);
        frame.style.setProperty('--ux-fy', `${Math.max(-10, Math.min(10, py * 14)).toFixed(1)}px`);
      }, { passive: true });

      frame.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const wasOpen = role.classList.contains('ux-media-open');
        doc.querySelectorAll('.role.ux-media-open').forEach(openRole => openRole.classList.remove('ux-media-open'));
        if (!wasOpen) {
          role.classList.add('ux-media-open');
          frame.focus({ preventScroll: true });
          history.pushState({ uxImage: item.id }, '', `#experience-${item.id}`);
        } else if (location.hash.startsWith('#experience-')) {
          history.replaceState(null, '', location.pathname + location.search);
        }
      });
    });

    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle('is-in-view', entry.isIntersecting);
    }), { rootMargin: '-24% 0px -58% 0px', threshold: 0 });
    doc.querySelectorAll('.role').forEach(role => observer.observe(role));

    doc.addEventListener('pointerdown', e => {
      if (!doc.querySelector('.role.ux-media-open')) return;
      if (e.target.closest('.ux-experience-float')) return;
      doc.querySelectorAll('.role.ux-media-open').forEach(openRole => openRole.classList.remove('ux-media-open'));
      if (location.hash.startsWith('#experience-')) history.replaceState(null, '', location.pathname + location.search);
    }, { passive: true });

    addEventListener('popstate', () => {
      doc.querySelectorAll('.role.ux-media-open').forEach(openRole => openRole.classList.remove('ux-media-open'));
    });
  }

  /* ---------------------------- CERTIFICATES ---------------------------- */

  function certificateItems() {
    const list = Array.isArray(CV.achievements) ? CV.achievements : [];
    const edu = CV.education && CV.education.cert ? [{ cert: CV.education.cert, t: 'BSc Computer Engineering — AUC', _education: true }] : [];
    return list.concat(edu);
  }

  function buildCertLightbox() {
    if (doc.getElementById('ux-cert')) return doc.getElementById('ux-cert');
    const box = doc.createElement('div');
    box.className = 'ux-overlay';
    box.id = 'ux-cert';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = `
      <article class="ux-cert__panel">
        <header class="ux-cert__head">
          <div><h3 id="ux-cert-title">Certificate</h3><p id="ux-cert-meta">Image viewer</p></div>
          <button type="button" class="ux-cert__close" aria-label="Close certificate"></button>
        </header>
        <div class="ux-cert__stage" id="ux-cert-stage"></div>
      </article>`;
    body.appendChild(box);
    box.querySelector('.ux-cert__close').addEventListener('click', closeCertificate);
    box.addEventListener('click', e => { if (e.target === box) closeCertificate(); });
    return box;
  }

  function openCertificate(index, originEl) {
    const box = buildCertLightbox();
    const items = certificateItems();
    const item = items[index];
    if (!item) return;
    const originRect = originEl && originEl.getBoundingClientRect();
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add('is-open'));
    const title = doc.getElementById('ux-cert-title');
    const meta = doc.getElementById('ux-cert-meta');
    const stage = doc.getElementById('ux-cert-stage');
    if (title) title.textContent = item.t || item.title || 'Certificate';
    if (meta) meta.textContent = item.cert || '';
    stage.innerHTML = '';
    const img = doc.createElement('img');
    img.alt = `${item.t || 'Certificate'} document`;
    const certSrc = item.cert || item.image || '';
    const sources = assetSources(certSrc);
    let sourceIndex = 0;
    img.addEventListener('error', () => { if (sourceIndex < sources.length) img.src = sources[sourceIndex++]; });
    if (sources[0]) img.src = sources[sourceIndex++];
    stage.appendChild(img);
    runFlip(originRect, img);
  }

  function closeCertificate() {
    const box = doc.getElementById('ux-cert');
    if (!box) return;
    box.classList.remove('is-open');
    setTimeout(() => box.hidden = true, 450);
  }

  function openEducationPhoto(item, originEl) {
    const box = buildCertLightbox();
    if (!item) return;
    const originRect = originEl && originEl.getBoundingClientRect();
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add('is-open'));
    const title = doc.getElementById('ux-cert-title');
    const meta = doc.getElementById('ux-cert-meta');
    const stage = doc.getElementById('ux-cert-stage');
    if (title) title.textContent = item.title;
    if (meta) meta.textContent = item.meta;
    stage.innerHTML = '';
    const img = doc.createElement('img');
    img.alt = item.alt;
    const sources = assetSources(item.src);
    let sourceIndex = 0;
    img.addEventListener('error', () => { if (sourceIndex < sources.length) img.src = sources[sourceIndex++]; });
    if (sources[0]) img.src = sources[sourceIndex++];
    stage.appendChild(img);
    runFlip(originRect, img);
  }

  function addCertificateUI() {
    const awards = doc.querySelectorAll('.award');
    const certs = certificateItems();
    awards.forEach((award, i) => {
      const item = certs[i];
      if (item && /P&G Standout Commercial Challenge/i.test(item.t || '')) {
        award.remove();
        return;
      }
      if (award.querySelector('.ux-cert-thumb')) return;
      if (!item || !item.cert) return;
      const row = doc.createElement('div');
      row.className = 'ux-cert-row';
      const bodyCopy = award.querySelector('.award__body');
      const thumb = doc.createElement('button');
      thumb.type = 'button';
      thumb.className = 'ux-cert-thumb';
      thumb.setAttribute('aria-label', `View certificate: ${item.t || 'certificate'}`);
      thumb.innerHTML = `<img alt="${esc(item.t || 'Certificate')}" loading="lazy" decoding="async">`;
      const img = thumb.querySelector('img');
      const sources = assetSources(item.cert);
      let sourceIndex = 0;
      img.addEventListener('load', () => thumb.classList.add('ux-has-media'), { once: true });
      img.addEventListener('error', () => { if (sourceIndex < sources.length) img.src = sources[sourceIndex++]; });
      if (sources[0]) img.src = sources[sourceIndex++];
      thumb.addEventListener('click', () => openCertificate(i, img));
      if (bodyCopy) {
        const view = doc.createElement('button');
        view.type = 'button';
        view.className = 'ux-cert-view';
        view.textContent = 'View document →';
        view.addEventListener('click', () => openCertificate(i));
        bodyCopy.appendChild(view);
      }
      row.appendChild(thumb);
      award.appendChild(row);
    });

    // ---- Education photo showcase: the degree big, the moments beside it ----
    const eduCert = CV.education && CV.education.cert;
    const eduSection = doc.getElementById('education');
    if (eduSection && !eduSection.querySelector('.ux-eduphotos')) {
      const photos = [];
      if (eduCert) photos.push({
        src: eduCert, fit: 'contain', feature: true,
        title: 'BSc Computer Engineering', meta: 'The American University in Cairo · June 2026',
        alt: 'BSc Computer Engineering degree certificate from The American University in Cairo',
        label: 'The degree', kind: 'DEGREE · AUC 2026'
      });
      photos.push({
        src: 'assets/education/graduation-day.jpg', fit: 'cover',
        title: 'Graduation day', meta: 'The American University in Cairo · Class of 2026',
        alt: 'Ahmed Elkhodary at his AUC graduation ceremony',
        label: 'Graduation day', kind: 'CAIRO · 2026'
      });
      photos.push({
        src: 'assets/education/thesis-team.jpg', fit: 'cover',
        title: 'Graduation project team', meta: 'AUC · thesis presentation milestone',
        alt: 'Ahmed Elkhodary with his graduation project team',
        label: 'Thesis team', kind: 'GRAD PROJECT'
      });

      const wrap = doc.createElement('div');
      wrap.className = 'ux-eduphotos-wrap';
      wrap.innerHTML = '<p class="eyebrow ux-eduphotos-eyebrow"><span class="num">02.1</span>The milestone, in pictures</p>';
      const gal = doc.createElement('div');
      gal.className = 'ux-eduphotos';
      photos.forEach((p, i) => {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'ux-ephoto' + (p.feature ? ' ux-ephoto--feature' : '');
        btn.style.setProperty('--i', i);
        btn.setAttribute('aria-label', 'View ' + (p.label || 'photo'));
        btn.innerHTML =
          '<span class="ux-ephoto__inner"><img alt="' + esc(p.alt) + '" loading="lazy" decoding="async" style="object-fit:' + p.fit + '"></span>' +
          '<span class="ux-ephoto__kind">' + esc(p.kind) + '</span>' +
          '<span class="ux-ephoto__cap">' + esc(p.label) + '</span>' +
          '<span class="ux-ephoto__view" aria-hidden="true">EXPAND ↗</span>';
        const img = btn.querySelector('img');
        const sources = assetSources(p.src);
        let si = 0;
        img.addEventListener('load', () => btn.classList.add('ux-has-media'), { once: true });
        img.addEventListener('error', () => { if (si < sources.length) img.src = sources[si++]; });
        const direct = (ASSET_MAP && ASSET_MAP[p.src]) || sources[0];
        if (direct) { img.src = direct; if (sources[0] === direct) si = 1; }
        btn.addEventListener('click', () => openEducationPhoto(p, img));
        gal.appendChild(btn);
      });
      wrap.appendChild(gal);
      const eduGrid = eduSection.querySelector('.edu');
      // Photos first, then the degree / graduation-project text underneath.
      if (eduGrid) { wrap.classList.add('ux-eduphotos-wrap--first'); eduGrid.insertAdjacentElement('beforebegin', wrap); }
      else eduSection.appendChild(wrap);
      initEduPhotoMotion(gal);
    }
  }

  /* Scroll parallax + hover tilt + staggered reveal for the education gallery. */
  function initEduPhotoMotion(gal) {
    const items = Array.prototype.slice.call(gal.querySelectorAll('.ux-ephoto'));
    if (!items.length) return;

    if (window.IntersectionObserver) {
      const io = new IntersectionObserver(es => es.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      }), { threshold: .12 });
      items.forEach(it => io.observe(it));
    } else {
      items.forEach(it => it.classList.add('is-in'));
    }
    items.forEach((it, k) => { it.style.transitionDelay = (k * 90) + 'ms'; });

    if (reduce || matchMedia('(pointer: coarse)').matches) {
      items.forEach(it => it.classList.add('is-in'));
      return;
    }

    // scroll parallax (each inner drifts at a slightly different rate)
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = innerHeight;
      items.forEach((it, k) => {
        const r = it.getBoundingClientRect();
        if (r.bottom < -140 || r.top > vh + 140) return;
        const inner = it.querySelector('.ux-ephoto__inner');
        if (!inner) return;
        const off = ((r.top + r.height / 2) - vh / 2) / vh;
        const dir = k % 2 === 0 ? 1 : -1;
        inner.style.transform = 'translate3d(0,' + (off * 24 * dir).toFixed(1) + 'px,0)';
      });
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    requestAnimationFrame(update);

    // hover tilt + lift
    items.forEach(it => {
      let tRaf = 0, tx = 0, ty = 0, cx = 0, cy = 0, on = false;
      const loop = () => {
        tRaf = 0;
        cx += (tx - cx) * .16; cy += (ty - cy) * .16;
        const lift = on ? -8 : 0, sc = on ? 1.015 : 1;
        if (on || Math.abs(cx) > .002 || Math.abs(cy) > .002) {
          it.style.transform = 'perspective(1100px) rotateX(' + (-cy * 4).toFixed(2) + 'deg) rotateY(' + (cx * 5).toFixed(2) + 'deg) translateY(' + lift + 'px) scale(' + sc + ')';
          tRaf = requestAnimationFrame(loop);
        } else {
          it.style.transform = '';
        }
      };
      it.addEventListener('pointerenter', () => { on = true; if (!tRaf) tRaf = requestAnimationFrame(loop); });
      it.addEventListener('pointermove', e => {
        const r = it.getBoundingClientRect();
        tx = (e.clientX - (r.left + r.width / 2)) / r.width;
        ty = (e.clientY - (r.top + r.height / 2)) / r.height;
        if (!tRaf) tRaf = requestAnimationFrame(loop);
      }, { passive: true });
      it.addEventListener('pointerleave', () => { on = false; tx = 0; ty = 0; if (!tRaf) tRaf = requestAnimationFrame(loop); });
    });
  }

  /* ----------------------------- KEYBOARD ----------------------------- */

  function initKeyboard() {
    addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      const resume = doc.getElementById('ux-resume');
      const cert = doc.getElementById('ux-cert');
      if (resume && !resume.hidden) closeResumeStudio();
      else if (cert && !cert.hidden) closeCertificate();
    });
  }

  function boot() {
    injectThemeToggle();
    initPointerLight();
    interceptBriefButtons();
    addExperienceMedia();
    addCertificateUI();
    const awardsSub = doc.querySelector('.section--awards .section__sub');
    if (awardsSub) awardsSub.textContent = 'Research, programs, workshops, and certifications — documented visually.';
    initKeyboard();

    // App.js builds dynamic content asynchronously only through synchronous DOM work;
    // a small deferred pass makes the enhancement robust against slow font/layout boot.
    setTimeout(() => {
      interceptBriefButtons();
      addExperienceMedia();
      addCertificateUI();
    }, 450);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
