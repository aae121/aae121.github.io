/* ------------------------------------------------------------------
   visuals.js - every diagram on the site, drawn in canvas from the
   work's own description. One shared ticker drives all live canvases,
   off-screen ones are skipped, the palette follows the theme, and
   reduced-motion viewers get a single settled frame.
------------------------------------------------------------------- */
window.VIZ = (function () {
  'use strict';

  const MONO = '"JetBrains Mono", ui-monospace, monospace';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- palette, read from the theme tokens ---------- */
  const P = {};
  function readTheme() {
    const s = getComputedStyle(document.documentElement);
    const v = (n, f) => (s.getPropertyValue(n) || '').trim() || f;
    P.amber = v('--amber', '#E8A13C');
    P.amberD = v('--viz-amber-dim', 'rgba(232,161,60,.35)');
    P.signal = v('--signal', '#7FA9B8');
    P.signalD = v('--viz-signal-dim', 'rgba(127,169,184,.32)');
    P.line = v('--viz-line', 'rgba(228,226,221,.16)');
    P.line2 = v('--viz-line-2', 'rgba(228,226,221,.30)');
    P.grid = v('--viz-grid', 'rgba(228,226,221,.045)');
    P.text = v('--text-2', '#A0A7B1');
    P.dim = v('--text-4', '#5C636E');
    P.ink = v('--text', '#E7E4DE');
    P.warn = v('--warn', '#E0614C');
    P.soft = v('--viz-soft', 'rgba(228,226,221,.28)');
    P.faint = v('--viz-faint', 'rgba(228,226,221,.12)');
    P.panel = v('--viz-panel', 'rgba(228,226,221,.06)');
  }
  readTheme();

  /* ---------- primitives ---------- */
  function label(c, t, x, y, col, size, align) {
    c.font = '500 ' + (size || 9.5) + 'px ' + MONO;
    c.fillStyle = col || P.dim; c.textAlign = align || 'left'; c.textBaseline = 'middle';
    c.fillText(t, x, y);
  }
  function seg(c, x1, y1, x2, y2, col, w) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = col || P.line; c.lineWidth = w || 1; c.stroke();
  }
  function box(c, x, y, w, h, stroke, fill) {
    if (fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, h - 1); }
  }
  function dot(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = col; c.fill(); }
  function diamond(c, x, y, r, col, fill) {
    c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    c.strokeStyle = col; c.lineWidth = 1; c.stroke();
  }
  function glow(c, x, y, r, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function grid(c, w, h, step) {
    c.strokeStyle = P.grid; c.lineWidth = 1; c.beginPath();
    for (let x = step; x < w; x += step) { c.moveTo(x + .5, 0); c.lineTo(x + .5, h); }
    for (let y = step; y < h; y += step) { c.moveTo(0, y + .5); c.lineTo(w, y + .5); }
    c.stroke();
  }
  const fract = t => t - Math.floor(t);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ==============================================================
     PROJECTS
  ============================================================== */

  /* 1. AI CVE Analysis Platform */
  function cve(c, w, h, t) {
    grid(c, w, h, 34);
    const n = 5;
    const ingest = { x: w * .10, y: h * .5 }, orch = { x: w * .32, y: h * .5 };
    const sandbox = { x: w * .74, y: h * .5 }, report = { x: w * .91, y: h * .5 };
    const pts = [];
    for (let i = 0; i < n; i++) pts.push({ x: w * .53, y: h * (.16 + (i * .68) / (n - 1)) });

    seg(c, ingest.x, ingest.y, orch.x, orch.y, P.line);
    pts.forEach(p => { seg(c, orch.x, orch.y, p.x, p.y, P.line); seg(c, p.x, p.y, sandbox.x, sandbox.y, P.line); });
    seg(c, sandbox.x, sandbox.y, report.x, report.y, P.line);

    for (let i = 0; i < n; i++) {
      const ph = fract(t * .13 + i * .2), p = pts[i];
      let x, y, col = P.signal;
      if (ph < .25) { const k = ph / .25; x = ingest.x + (orch.x - ingest.x) * k; y = orch.y; }
      else if (ph < .55) { const k = (ph - .25) / .3; x = orch.x + (p.x - orch.x) * k; y = orch.y + (p.y - orch.y) * k; }
      else if (ph < .82) { const k = (ph - .55) / .27; x = p.x + (sandbox.x - p.x) * k; y = p.y + (sandbox.y - p.y) * k; col = P.amber; }
      else { const k = (ph - .82) / .18; x = sandbox.x + (report.x - sandbox.x) * k; y = sandbox.y; col = P.amber; }
      dot(c, x, y, 2.2, col);
    }

    diamond(c, ingest.x, ingest.y, 7, P.line2, P.panel);
    label(c, 'INGEST', ingest.x, ingest.y + 20, P.dim, 8.5, 'center');
    box(c, orch.x - 26, orch.y - 26, 52, 52, P.amberD, 'rgba(232,161,60,.06)');
    label(c, 'ORCH', orch.x, orch.y - 5, P.amber, 9, 'center');
    label(c, '50+ API', orch.x, orch.y + 8, P.dim, 8, 'center');

    pts.forEach((p, i) => {
      const ph = fract(t * .13 + i * .2), live = ph > .25 && ph < .58;
      box(c, p.x - 30, p.y - 9, 60, 18, live ? P.amber : P.line, live ? 'rgba(232,161,60,.09)' : null);
      label(c, 'agent ' + (i + 1), p.x, p.y, live ? P.amber : P.text, 8.5, 'center');
    });

    const sw = 44, sh = 60;
    c.save(); c.beginPath(); c.rect(sandbox.x - sw / 2, sandbox.y - sh / 2, sw, sh); c.clip();
    for (let i = -sh; i < sw + sh; i += 7) seg(c, sandbox.x - sw / 2 + i, sandbox.y - sh / 2, sandbox.x - sw / 2 + i - sh, sandbox.y + sh / 2, 'rgba(232,161,60,.13)');
    c.restore();
    box(c, sandbox.x - sw / 2, sandbox.y - sh / 2, sw, sh, P.amberD);
    label(c, 'SANDBOX', sandbox.x, sandbox.y + sh / 2 + 14, P.amber, 8.5, 'center');
    label(c, 'isolated', sandbox.x, sandbox.y, P.dim, 8, 'center');
    diamond(c, report.x, report.y, 7, P.line2, P.panel);
    label(c, 'REPORT', report.x, report.y + 20, P.dim, 8.5, 'center');
    label(c, 'queue depth ' + (3 + Math.round(2 + 2 * Math.sin(t * .5))) + '  ·  tracked per stage', 14, h - 14, P.dim, 8.5);
  }

  /* 2. Reticle - DEF/LEF die view with a legality pass sweeping it */
  function reticle(c, w, h, t, s) {
    const pad = 16, dieX = pad, dieY = h * .16, dieW = w - pad * 2, dieH = h * .66;
    if (!s.rows) {
      s.rows = [];
      const rowH = 9, count = Math.max(6, Math.floor(dieH / rowH));
      for (let r = 0; r < count; r++) {
        const cells = [];
        let x = 0;
        while (x < 1) {
          const cw = .012 + Math.random() * .055;
          const gap = Math.random() < .82 ? .004 : .03;
          cells.push({ x: x, w: cw, bad: Math.random() < .012, flip: Math.random() < .5 });
          x += cw + gap;
        }
        s.rows.push(cells);
      }
      s.heat = [];
      for (let i = 0; i < 12 * 8; i++) s.heat.push(Math.random());
    }

    // RUDY congestion wash
    const hx = dieW / 12, hy = dieH / 8;
    for (let i = 0; i < s.heat.length; i++) {
      const gx = i % 12, gy = Math.floor(i / 12);
      const v = s.heat[i] * (.55 + .45 * Math.sin(t * .35 + i));
      if (v < .45) continue;
      c.fillStyle = 'rgba(232,161,60,' + ((v - .45) * .13).toFixed(3) + ')';
      c.fillRect(dieX + gx * hx, dieY + gy * hy, hx, hy);
    }

    // rows of standard cells
    const rowH = dieH / s.rows.length;
    const sweep = fract(t * .11);
    const sweepY = dieY + sweep * dieH;
    s.rows.forEach((cells, r) => {
      const y = dieY + r * rowH;
      seg(c, dieX, y + rowH - 1, dieX + dieW, y + rowH - 1, P.grid);
      const checked = y < sweepY;
      cells.forEach(cell => {
        const x = dieX + cell.x * dieW, cw = Math.max(2, cell.w * dieW - 1);
        if (cell.bad && checked) {
          c.fillStyle = 'rgba(224,97,76,.75)';
          c.fillRect(x, y + 1.5, cw, rowH - 3.5);
        } else {
          c.fillStyle = checked ? 'rgba(127,169,184,.42)' : P.faint;
          c.fillRect(x, y + 1.5, cw, rowH - 3.5);
          if (cell.flip && checked) { c.fillStyle = 'rgba(232,161,60,.30)'; c.fillRect(x, y + 1.5, 1.5, rowH - 3.5); }
        }
      });
    });

    // the legality sweep
    c.fillStyle = 'rgba(232,161,60,.09)';
    c.fillRect(dieX, sweepY - 12, dieW, 12);
    seg(c, dieX, sweepY, dieX + dieW, sweepY, P.amber);
    box(c, dieX, dieY, dieW, dieH, P.line2);

    label(c, 'DEF / LEF · 156K+ cells', pad, h * .09, P.dim, 8.5);
    label(c, 'WebGL2', w - pad, h * .09, P.signal, 8.5, 'right');
    const pct = Math.round(sweep * 100);
    label(c, 'legality pass ' + String(pct).padStart(3, ' ') + '%', pad, h - 12, P.amber, 8.5);
    label(c, 'overlap · row seating · site grid · orientation', w - pad, h - 12, P.dim, 8.5, 'right');
  }

  /* 3. RISC-V pipeline */
  const STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'];
  function riscv(c, w, h, t) {
    const pad = 16, top = h * .30, bh = Math.min(52, h * .26), gap = 8;
    const sw = (w - pad * 2 - gap * 4) / 5, cycle = t * .9;
    label(c, 'RV32I  ·  5-STAGE PIPELINE', pad, h * .12, P.dim, 9);
    label(c, 'cycle ' + String(Math.floor(cycle)).padStart(3, '0'), w - pad, h * .12, P.amber, 9, 'right');
    for (let i = 0; i < 5; i++) {
      const x = pad + i * (sw + gap);
      box(c, x, top, sw, bh, P.line);
      label(c, STAGES[i], x + sw / 2, top + bh + 14, P.dim, 9, 'center');
    }
    for (let i = 0; i < 7; i++) {
      const p = cycle - i;
      if (p < 0 || p > 5.4) continue;
      const stalled = (i % 4 === 2) && p > 2 && p < 2.8;
      const pos = stalled ? 2 : p, idx = Math.floor(pos);
      if (idx > 4) continue;
      const x = pad + idx * (sw + gap) + (pos - idx) * (sw + gap), hue = i % 3;
      const col = hue === 0 ? P.amber : hue === 1 ? P.signal : P.soft;
      const fill = hue === 0 ? 'rgba(232,161,60,.14)' : hue === 1 ? 'rgba(127,169,184,.13)' : P.panel;
      box(c, x + 4, top + 8, sw - 8, bh - 16, col, fill);
      label(c, 'i' + String((i + Math.floor(cycle / 7) * 7) % 100).padStart(2, '0'), x + sw / 2, top + bh / 2, col, 8.5, 'center');
      if (stalled) label(c, 'stall', x + sw / 2, top - 10, P.amber, 8, 'center');
    }
    const exX = pad + 2 * (sw + gap) + sw / 2, memX = pad + 3 * (sw + gap) + sw / 2, arcY = top + bh + 30;
    c.beginPath(); c.moveTo(memX, top + bh);
    c.bezierCurveTo(memX, arcY + 14, exX, arcY + 14, exX, top + bh);
    c.strokeStyle = 'rgba(232,161,60,' + (.25 + .35 * Math.abs(Math.sin(t * 1.6))) + ')'; c.lineWidth = 1; c.stroke();
    label(c, 'forwarding', (exX + memX) / 2, arcY + 24, P.amber, 8, 'center');
    label(c, 'hazard detection', pad, h - 14, P.dim, 8.5);
    label(c, 'ALU · control · register file', w - pad, h - 14, P.dim, 8.5, 'right');
  }

  /* 4. Linux process manager */
  function linuxpm(c, w, h, t, s) {
    if (!s.rows) {
      s.rows = [];
      const names = ['solido_qa', 'indexer', 'chroma', 'ollama', 'regress', 'collector', 'ncurses_ui', 'sched'];
      for (let i = 0; i < 8; i++) s.rows.push({ pid: 1040 + i * 37 + (i % 3) * 5, n: names[i], a: Math.random() * 6, b: Math.random() * 6, base: .12 + Math.random() * .55, mem: .1 + Math.random() * .7 });
    }
    const pad = 14, headY = h * .16;
    label(c, 'PID', pad, headY, P.dim, 8.5);
    label(c, 'PROC', pad + 44, headY, P.dim, 8.5);
    label(c, 'CPU', w * .52, headY, P.dim, 8.5);
    label(c, 'MEM', w * .78, headY, P.dim, 8.5);
    seg(c, pad, headY + 9, w - pad, headY + 9, P.line);
    const rowH = Math.min(19, (h - headY - 40) / 8), sel = Math.floor(t * .28) % 8;
    let total = 0;
    s.rows.forEach((r, i) => {
      const y = headY + 22 + i * rowH;
      const cpu = clamp(r.base + .28 * Math.sin(t * .8 + r.a) + .12 * Math.sin(t * 2.3 + r.b), .02, 1);
      const mem = clamp(r.mem + .06 * Math.sin(t * .32 + r.a), .05, 1);
      total += cpu;
      const on = i === sel;
      if (on) { c.fillStyle = 'rgba(232,161,60,.07)'; c.fillRect(pad - 4, y - rowH / 2 + 2, w - pad * 2 + 8, rowH - 2); }
      label(c, String(r.pid), pad, y, on ? P.amber : P.dim, 8.5);
      label(c, r.n, pad + 44, y, on ? P.ink : P.text, 8.5);
      const bw = w * .22;
      box(c, w * .52, y - 4, bw, 8, P.faint);
      c.fillStyle = on ? P.amber : P.signalD; c.fillRect(w * .52 + 1, y - 3, (bw - 2) * cpu, 6);
      box(c, w * .78, y - 4, bw * .78, 8, P.faint);
      c.fillStyle = P.soft; c.fillRect(w * .78 + 1, y - 3, (bw * .78 - 2) * mem, 6);
    });
    if (!s.hist) s.hist = [];
    s.hist.push(total / 8); if (s.hist.length > 90) s.hist.shift();
    const gy = h - 26, gh = 16;
    c.beginPath();
    s.hist.forEach((v, i) => { const x = pad + (i / 89) * (w - pad * 2), y = gy - v * gh; i ? c.lineTo(x, y) : c.moveTo(x, y); });
    c.strokeStyle = P.amber; c.lineWidth = 1; c.stroke();
    label(c, '/proc · background threads · interface stays responsive', pad, h - 8, P.dim, 8);
  }

  /* 5. Campus network */
  function network(c, w, h, t) {
    const sites = [
      { x: w * .18, y: h * .28, n: 'SITE A' },
      { x: w * .82, y: h * .26, n: 'SITE B' },
      { x: w * .5, y: h * .8, n: 'SITE C' }
    ];
    [[0, 1], [1, 2], [2, 0]].forEach((p, pi) => {
      const a = sites[p[0]], b = sites[p[1]];
      c.save(); c.setLineDash([4, 5]); seg(c, a.x, a.y, b.x, b.y, 'rgba(232,161,60,.30)'); c.restore();
      const ph = fract(t * .16 + pi * .33);
      dot(c, a.x + (b.x - a.x) * ph, a.y + (b.y - a.y) * ph, 2.4, P.amber);
    });
    label(c, 'site-to-site IPsec', w * .5, h * .5, P.amber, 8.5, 'center');
    sites.forEach((st, si) => {
      for (let i = 0; i < 5; i++) {
        const ang = (-Math.PI / 2) + (i - 2) * .42 + (si === 2 ? Math.PI : 0), r = 46;
        const hx = st.x + Math.cos(ang) * r, hy = st.y + Math.sin(ang) * r, vlan = i % 3;
        seg(c, st.x, st.y, hx, hy, P.faint);
        box(c, hx - 4, hy - 3, 8, 6, vlan === 0 ? P.signalD : vlan === 1 ? P.soft : P.amberD);
      }
      diamond(c, st.x, st.y, 9, P.amber, 'rgba(232,161,60,.10)');
      label(c, st.n, st.x, st.y + 22, P.text, 8.5, 'center');
    });
    const ph = fract(t * .22), a = sites[0], b = sites[1];
    if (ph < .5) {
      const bx = a.x + (b.x - a.x) * Math.min(ph * 2, .46), by = a.y + (b.y - a.y) * Math.min(ph * 2, .46) + 26;
      dot(c, bx, by, 2.2, ph > .22 ? P.warn : P.signal);
      if (ph > .22) {
        seg(c, bx - 4, by - 4, bx + 4, by + 4, P.warn); seg(c, bx + 4, by - 4, bx - 4, by + 4, P.warn);
        label(c, 'ACL deny', bx + 10, by, P.warn, 8);
      }
    }
    label(c, '1,000+ devices · VLANs · inter-VLAN routing · DHCP relay', 14, h - 12, P.dim, 8.5);
  }

  /* 6. EEG classifier */
  const BANDS = ['δ', 'θ', 'α', 'β', 'γ'];
  function eeg(c, w, h, t, s) {
    const pad = 14, colW = (w - pad * 2) / 3, sx = pad, sw = colW - 18;
    label(c, 'EEG · CAR', sx, h * .13, P.dim, 8.5);
    for (let ch = 0; ch < 3; ch++) {
      const cy = h * (.32 + ch * .2);
      c.beginPath();
      for (let i = 0; i <= sw; i++) {
        const u = i / sw * 6 + t * 1.4 + ch * 2;
        const v = Math.sin(u * 2.1) * .5 + Math.sin(u * 5.3 + 1) * .3 + Math.sin(u * 11.7) * .18 + Math.sin(u * 23.1) * .09;
        i ? c.lineTo(sx + i, cy + v * 13) : c.moveTo(sx + i, cy + v * 13);
      }
      c.strokeStyle = ch === 1 ? P.signal : P.soft; c.lineWidth = 1; c.stroke();
    }
    const bx = pad + colW - 4;
    label(c, 'FFT BAND POWER', bx, h * .13, P.dim, 8.5);
    BANDS.forEach((bn, i) => {
      const x = bx + i * 21;
      const v = .28 + .34 * Math.abs(Math.sin(t * .7 + i * 1.1)) + .18 * Math.abs(Math.sin(t * 1.9 + i));
      const bh = v * h * .42;
      box(c, x, h * .74 - bh, 13, bh, i === 2 ? P.amber : P.line2, i === 2 ? 'rgba(232,161,60,.18)' : P.panel);
      label(c, bn, x + 6, h * .81, i === 2 ? P.amber : P.dim, 9, 'center');
    });
    const fx = pad + colW * 2 + 2, cols = 7, rows = 5;
    label(c, '35-D FEATURES', fx, h * .13, P.dim, 8.5);
    const cell = Math.min(11, (w - fx - pad) / cols - 3);
    for (let r = 0; r < rows; r++) for (let i2 = 0; i2 < cols; i2++) {
      const i = r * cols + i2, on = fract(t * .35 + i * .028) < .42;
      box(c, fx + i2 * (cell + 3), h * .22 + r * (cell + 3), cell, cell, on ? P.amberD : P.faint, on ? 'rgba(232,161,60,.20)' : null);
    }
    const ky = h * .60, kh = h * .3, gw = cols * (cell + 3);
    if (!s.pts) { s.pts = []; for (let i = 0; i < 22; i++) s.pts.push({ x: Math.random(), y: Math.random(), c: Math.random() > .5 }); }
    const qx = fx + (.5 + .22 * Math.sin(t * .5)) * gw, qy = ky + (.5 + .28 * Math.cos(t * .42)) * kh;
    s.pts.map(p => {
      const px = fx + p.x * gw, py = ky + p.y * kh;
      return { px, py, d: Math.hypot(px - qx, py - qy), c: p.c };
    }).sort((a, b) => a.d - b.d).forEach((p, i) => {
      if (i < 3) seg(c, qx, qy, p.px, p.py, 'rgba(232,161,60,.35)');
      dot(c, p.px, p.py, 1.8, i < 3 ? P.amber : (p.c ? P.signalD : P.faint));
    });
    dot(c, qx, qy, 3, P.ink);
    label(c, 'KNN · k=3', fx, h - 12, P.dim, 8.5);
  }

  /* 7. Digital twin */
  function twin(c, w, h, t) {
    const pad = 18, laneA = h * .3, laneB = h * .72, trackW = w - pad * 2;
    label(c, 'PHYSICAL', pad, h * .13, P.amber, 8.5);
    label(c, 'VIRTUAL', pad, h * .55, P.signal, 8.5);
    const at = (y, u) => y + Math.sin(u * 7) * h * .09 + Math.sin(u * 3.1) * h * .045;
    [laneA, laneB].forEach(y => {
      c.beginPath();
      for (let i = 0; i <= trackW; i++) { const u = i / trackW; i ? c.lineTo(pad + i, at(y, u)) : c.moveTo(pad + i, at(y, u)); }
      c.strokeStyle = P.line; c.lineWidth = 1; c.stroke();
    });
    const conv = .5 + .5 * Math.cos(t * .28), u = fract(t * .13), uv = fract(u - .085 * conv + 1);
    const ax = pad + u * trackW, ay = at(laneA, u), vx = pad + uv * trackW, vy = at(laneB, uv);
    c.save(); c.setLineDash([2, 4]); seg(c, ax, ay, vx, vy, 'rgba(232,161,60,' + (.45 - .25 * conv) + ')'); c.restore();
    for (let i = 1; i < 16; i++) {
      const tu = fract(u - i * .012 + 1), tv = fract(uv - i * .012 + 1), a = (1 - i / 16) * .5;
      dot(c, pad + tu * trackW, at(laneA, tu), 1.4, 'rgba(232,161,60,' + a + ')');
      dot(c, pad + tv * trackW, at(laneB, tv), 1.4, 'rgba(127,169,184,' + a + ')');
    }
    glow(c, ax, ay, 16, 'rgba(232,161,60,.28)');
    dot(c, ax, ay, 4, P.amber); dot(c, vx, vy, 4, P.signal);
    const barW = w * .32, bx = w - pad - barW, by = h - 20;
    box(c, bx, by - 5, barW, 7, P.faint);
    c.fillStyle = P.amber; c.fillRect(bx + 1, by - 4, (barW - 2) * (1 - conv), 5);
    label(c, 'PID tuned against the twin', pad, h - 14, P.dim, 8.5);
    label(c, 'sync', bx - 8, by - 1, P.dim, 8, 'right');
  }

  /* ==============================================================
     EXPERIENCE
  ============================================================== */

  /* Siemens - verification points, batch-updated */
  function vpAutomation(c, w, h, t, s) {
    const pad = 16, cols = 14, rows = 6;
    if (!s.vp) { s.vp = []; for (let i = 0; i < cols * rows; i++) s.vp.push(Math.random()); }
    const gw = (w - pad * 2) / cols, gh = (h * .5) / rows, top = h * .26;
    const sweep = fract(t * .17) * cols * rows;

    label(c, 'VERIFICATION POINTS', pad, h * .13, P.dim, 8.5);
    label(c, 'PyQt5 batch review', w - pad, h * .13, P.amber, 8.5, 'right');

    for (let i = 0; i < cols * rows; i++) {
      const gx = i % cols, gy = Math.floor(i / cols);
      const x = pad + gx * gw, y = top + gy * gh;
      const done = i < sweep;
      const stale = s.vp[i] > .78;
      let stroke = P.faint, fill = null;
      if (done) {
        if (stale) { stroke = P.amber; fill = 'rgba(232,161,60,.22)'; }
        else { stroke = P.signalD; fill = 'rgba(127,169,184,.12)'; }
      }
      box(c, x + 1, y + 1, gw - 4, gh - 4, stroke, fill);
      if (done && stale) {
        seg(c, x + 4, y + gh / 2 - 1, x + gw / 2 - 3, y + gh - 7, P.amber);
        seg(c, x + gw / 2 - 3, y + gh - 7, x + gw - 7, y + 5, P.amber);
      }
    }
    // the cursor running through the batch
    const ci = Math.floor(sweep) % (cols * rows);
    const cx = pad + (ci % cols) * gw, cy = top + Math.floor(ci / cols) * gh;
    box(c, cx, cy, gw - 2, gh - 2, P.amber);
    glow(c, cx + gw / 2, cy + gh / 2, 26, 'rgba(232,161,60,.18)');

    const pct = Math.round((sweep / (cols * rows)) * 100);
    label(c, 'updated ' + String(pct).padStart(3, ' ') + '%', pad, h - 14, P.amber, 8.5);
    label(c, 'multi-hour task → under five minutes', w - pad, h - 14, P.dim, 8.5, 'right');
  }

  /* AUC - retrieval pipeline, documents to grounded answer */
  function ragPipeline(c, w, h, t, s) {
    const pad = 16;
    const docsX = w * .1, embX = w * .38, dbX = w * .62, llmX = w * .87;
    label(c, 'DOCS', docsX, h * .12, P.dim, 8.5, 'center');
    label(c, 'EMBEDDINGS', embX, h * .12, P.dim, 8.5, 'center');
    label(c, 'CHROMADB', dbX, h * .12, P.dim, 8.5, 'center');
    label(c, 'LLAMA 3.2', llmX, h * .12, P.dim, 8.5, 'center');

    // documents
    for (let i = 0; i < 4; i++) {
      const y = h * (.3 + i * .13), lift = Math.sin(t * .9 + i) * 2;
      box(c, docsX - 16, y - 9 + lift, 32, 18, i === Math.floor(fract(t * .18) * 4) ? P.amber : P.line2, P.panel);
      seg(c, docsX - 10, y - 3 + lift, docsX + 8, y - 3 + lift, P.faint);
      seg(c, docsX - 10, y + 2 + lift, docsX + 4, y + 2 + lift, P.faint);
    }

    // embedding cloud
    if (!s.vecs) { s.vecs = []; for (let i = 0; i < 42; i++) s.vecs.push({ a: Math.random() * 6.28, r: Math.random(), s: .4 + Math.random() }); }
    s.vecs.forEach((v, i) => {
      const rr = 12 + v.r * 40, a = v.a + t * .12 * v.s;
      const x = embX + Math.cos(a) * rr, y = h * .52 + Math.sin(a) * rr * .62;
      dot(c, x, y, 1.6, i % 5 === 0 ? P.signal : P.faint);
    });
    label(c, '384-d', embX, h * .52, P.dim, 8, 'center');

    // vector store
    c.save();
    for (let i = 0; i < 5; i++) {
      const y = h * .34 + i * (h * .09);
      box(c, dbX - 26, y, 52, h * .07, P.line2, i === Math.floor(fract(t * .22) * 5) ? 'rgba(127,169,184,.16)' : null);
    }
    c.restore();

    // retrieval beam
    const ph = fract(t * .22);
    const rx = dbX + (llmX - dbX) * ph;
    seg(c, dbX + 26, h * .52, llmX - 22, h * .52, P.line);
    dot(c, rx, h * .52, 2.4, P.amber);
    seg(c, docsX + 18, h * .52, embX - 46, h * .52, P.line);
    seg(c, embX + 46, h * .52, dbX - 26, h * .52, P.line);

    // the model + grounded answer
    diamond(c, llmX, h * .52, 16, P.amber, 'rgba(232,161,60,.08)');
    label(c, 'ollama', llmX, h * .52, P.amber, 8, 'center');
    const alpha = .25 + .55 * Math.abs(Math.sin(t * .7));
    box(c, llmX - 34, h * .72, 68, 20, 'rgba(232,161,60,' + alpha + ')', 'rgba(232,161,60,.07)');
    label(c, 'grounded', llmX, h * .72 + 10, P.amber, 8, 'center');
    label(c, 'answers cite the document they came from', pad, h - 12, P.dim, 8.5);
  }

  /* Samsung - 3,200 applicants to 70 scholars */
  function funnel(c, w, h, t, s) {
    if (!s.p) {
      s.p = [];
      for (let i = 0; i < 150; i++) s.p.push({ x: Math.random(), y: Math.random(), sel: i < 30, ph: Math.random() });
    }
    const pad = 20, left = pad, right = w - pad;
    label(c, '3,200 APPLICANTS', left, h * .13, P.dim, 8.5);
    label(c, '70 SCHOLARS', right, h * .13, P.amber, 8.5, 'right');
    const k = (Math.sin(t * .3) + 1) / 2;
    s.p.forEach((p, i) => {
      const spread = 1 - k * (p.sel ? .82 : .1);
      const x = left + (right - left) * (p.sel ? (.12 + k * .78) : (.12 + p.x * .34));
      const y = h * .5 + (p.y - .5) * h * .62 * spread + Math.sin(t + p.ph * 6) * 2;
      const gone = !p.sel && k > .55;
      dot(c, x, y, p.sel ? 2.2 : 1.5, p.sel ? P.amber : 'rgba(127,169,184,' + (gone ? .08 : .3) + ')');
    });
    seg(c, w * .5, h * .2, w * .5, h * .8, P.grid);
    label(c, 'Python · data structures & algorithms · NumPy / Pandas', pad, h - 12, P.dim, 8.5);
  }

  /* Orange - approval workflow, manual steps removed */
  function workflow(c, w, h, t) {
    const pad = 18, stages = ['REQUEST', 'APPROVAL', 'TRACKING'];
    const y = h * .46, sw = (w - pad * 2) / 3;
    stages.forEach((sname, i) => {
      const x = pad + i * sw;
      box(c, x, y - 26, sw - 14, 52, P.line, P.panel);
      label(c, sname, x + (sw - 14) / 2, y - 6, P.text, 8.5, 'center');
      label(c, i === 0 ? 'form' : i === 1 ? 'chain' : 'status', x + (sw - 14) / 2, y + 8, P.dim, 8, 'center');
      if (i < 2) {
        const ax = x + sw - 14, bx = x + sw;
        seg(c, ax, y, bx, y, P.line2);
      }
    });
    // tokens moving through, automated (fast) vs the old manual hop (slow, dropped)
    for (let i = 0; i < 6; i++) {
      const ph = fract(t * .26 + i * .17);
      const x = pad + ph * (w - pad * 2);
      dot(c, x, y - 34, 2.2, P.amber);
    }
    label(c, 'Power Automate · SharePoint · Excel', pad, h * .78, P.dim, 8.5);
    const barW = w - pad * 2, cut = .9;
    box(c, pad, h * .86, barW, 9, P.faint);
    c.fillStyle = 'rgba(232,161,60,.85)';
    c.fillRect(pad + 1, h * .86 + 1, (barW - 2) * cut * (.5 + .5 * Math.abs(Math.sin(t * .5))), 7);
    label(c, 'processing time −90%', pad, h * .78 + 0, P.amber, 8.5, 'right');
    label(c, 'MANUAL RE-KEYING REMOVED', w - pad, h * .78, P.amber, 8.5, 'right');
    label(c, 'adopted by Orange HR', pad, h - 10, P.dim, 8.5);
  }

  /* Nokia - signaling traces to an isolated fault */
  function traces(c, w, h, t, s) {
    const pad = 14, lanes = 6;
    if (!s.msgs) {
      s.msgs = [];
      const kinds = ['ATTACH', 'AUTH', 'RRC SETUP', 'BEARER', 'PDU SESS', 'HANDOVER'];
      for (let i = 0; i < lanes; i++) s.msgs.push({ n: kinds[i], off: Math.random(), bad: i === 3 });
    }
    label(c, 'LTE / 5G SIGNALING', pad, h * .12, P.dim, 8.5);
    label(c, 'XML / JSON', w - pad, h * .12, P.signal, 8.5, 'right');
    const top = h * .24, lh = (h * .56) / lanes;
    s.msgs.forEach((m, i) => {
      const y = top + i * lh + lh / 2;
      seg(c, pad + 74, y, w - pad, y, P.grid);
      label(c, m.n, pad, y, m.bad ? P.warn : P.text, 8);
      for (let k = 0; k < 7; k++) {
        const ph = fract(t * .19 + m.off + k * .14);
        const x = pad + 74 + ph * (w - pad * 2 - 74);
        const isFault = m.bad && k === 2;
        if (isFault && ph > .55) {
          box(c, x - 4, y - 5, 8, 10, P.warn, 'rgba(224,97,76,.25)');
        } else {
          box(c, x - 3, y - 4, 6, 8, m.bad ? 'rgba(224,97,76,.5)' : P.signalD, m.bad ? null : 'rgba(127,169,184,.12)');
        }
      }
    });
    const fx = w * .62 + Math.sin(t * .5) * 6;
    seg(c, fx, top, fx, top + lanes * lh, 'rgba(224,97,76,.45)');
    label(c, 'fault isolated', fx + 8, h - 24, P.warn, 8.5);
    label(c, 'parsers packaged as a reusable library', pad, h - 12, P.dim, 8.5);
  }

  /* ---------- registry ---------- */
  const R = {
    cve: cve, reticle: reticle, riscv: riscv, linuxpm: linuxpm, network: network, eeg: eeg, twin: twin,
    vpAutomation: vpAutomation, ragPipeline: ragPipeline, funnel: funnel, workflow: workflow, traces: traces
  };

  /* ---------- one ticker for every live canvas ---------- */
  const live = [];
  let running = false;
  function frame(now) {
    const t = now / 1000;
    for (let i = 0; i < live.length; i++) if (live[i].visible) live[i].draw(t);
    if (running) requestAnimationFrame(frame);
  }
  function ensureRunning() {
    if (running || reduced) return;
    running = true; requestAnimationFrame(frame);
  }

  function mount(canvas, name) {
    const fn = R[name];
    if (!fn) return null;
    const ctx = canvas.getContext('2d');
    const state = {};
    const inst = { visible: false, draw: draw, destroy: destroy };
    let w = 0, h = 0, dpr = 1;

    function size() {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      return true;
    }
    function draw(t) {
      if (!w && !size()) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineJoin = 'round';
      fn(ctx, w, h, t, state);
    }
    function destroy() {
      const i = live.indexOf(inst);
      if (i > -1) live.splice(i, 1);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
    }

    let ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { if (size()) draw(reduced ? 6.2 : performance.now() / 1000); });
      ro.observe(canvas);
    }
    let io = null;
    if (window.IntersectionObserver) {
      io = new IntersectionObserver(function (es) {
        inst.visible = es[0].isIntersecting;
        if (inst.visible) { size(); draw(performance.now() / 1000); }
      }, { rootMargin: '140px' });
      io.observe(canvas);
    } else { inst.visible = true; }

    setTimeout(function () {
      if (inst.visible) return;
      const r = canvas.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) { inst.visible = true; size(); }
    }, 2200);

    live.push(inst);
    requestAnimationFrame(function () { size(); draw(reduced ? 6.2 : performance.now() / 1000); });
    ensureRunning();
    return inst;
  }

  /* redraw everything once the theme flips */
  function retheme() {
    readTheme();
    const t = performance.now() / 1000;
    live.forEach(function (i) { i.draw(t); });
  }

  /* ---------- compact project motifs ---------- */
  const MOTIF = {
    db: '<svg viewBox="0 0 92 46" fill="none" stroke-width="1">' +
        '<ellipse cx="20" cy="12" rx="14" ry="5" stroke="currentColor" class="mo-a"/>' +
        '<path d="M6 12v20c0 2.8 6.3 5 14 5s14-2.2 14-5V12" class="mo-b"/>' +
        '<path d="M6 22c0 2.8 6.3 5 14 5s14-2.2 14-5" class="mo-b"/>' +
        '<path d="M38 18h14M52 18v-8h34M52 18v10h22" class="mo-c"/>' +
        '<rect x="86" y="6" width="6" height="8" class="mo-s"/><rect x="74" y="24" width="6" height="8" class="mo-s"/>' +
        '<rect x="60" y="34" width="18" height="6" class="mo-c"/></svg>',
    courier: '<svg viewBox="0 0 92 46" fill="none" stroke-width="1">' +
        '<path d="M6 38 L26 14 L48 30 L70 8 L88 20" class="mo-a" stroke-dasharray="3 3"/>' +
        '<circle cx="6" cy="38" r="3" class="mo-a"/><circle cx="26" cy="14" r="3" class="mo-b"/>' +
        '<circle cx="48" cy="30" r="3" class="mo-b"/><circle cx="70" cy="8" r="3" class="mo-b"/>' +
        '<circle cx="88" cy="20" r="3" class="mo-s"/>' +
        '<rect x="40" y="38" width="7" height="7" class="mo-c"/><rect x="50" y="38" width="7" height="7" class="mo-c"/>' +
        '<rect x="60" y="38" width="7" height="7" class="mo-c"/></svg>',
    ledger: '<svg viewBox="0 0 92 46" fill="none" stroke-width="1">' +
        '<rect x="6" y="8" width="80" height="32" class="mo-c"/>' +
        '<path d="M6 18h80" class="mo-b"/><path d="M34 8v32M60 8v32" class="mo-b"/>' +
        '<path d="M12 26h14M40 26h12M66 26h12M12 33h10M40 33h16M66 33h8" class="mo-c"/>' +
        '<path d="M12 13h8M40 13h8M66 13h8" class="mo-a"/></svg>',
    auth: '<svg viewBox="0 0 92 46" fill="none" stroke-width="1">' +
        '<rect x="30" y="20" width="26" height="20" class="mo-a"/>' +
        '<path d="M36 20v-6a7 7 0 0 1 14 0v6" class="mo-b"/>' +
        '<circle cx="43" cy="29" r="2.5" class="mo-a"/><path d="M43 31.5v4" class="mo-a"/>' +
        '<path d="M6 30h18M62 30h24M6 36h12M62 36h16" class="mo-b"/>' +
        '<path d="M6 12h14M6 18h9" class="mo-s"/></svg>',
    clock: '<svg viewBox="0 0 92 46" fill="none" stroke-width="1">' +
        '<g class="mo-a"><path d="M10 8h10M8 10v8M22 10v8M10 20h10M8 22v8M22 22v8M10 32h10"/></g>' +
        '<g class="mo-b"><path d="M30 8h10M28 10v8M42 10v8M30 20h10M28 22v8M42 22v8M30 32h10"/></g>' +
        '<circle cx="50" cy="14" r="1.5" class="mo-fill"/><circle cx="50" cy="26" r="1.5" class="mo-fill"/>' +
        '<g class="mo-b"><path d="M58 8h10M56 10v8M70 10v8M58 20h10M56 22v8M70 22v8M58 32h10"/></g>' +
        '<rect x="78" y="14" width="8" height="8" class="mo-s"/></svg>'
  };

  return { mount: mount, motif: function (k) { return MOTIF[k] || ''; }, retheme: retheme, reduced: reduced };
})();
