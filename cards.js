/* Menu category cards, ported from the game (category_card.gd + category_preview.gd).
   Card logical size 468x540; preview canvas 428 x 237.6. Previews loop exactly like the game's. */
(function () {
  var ACC = { movement: '#00F0FF', shapes: '#FF2BD6', corners: '#FFE11A', numbers: '#00FFB2' };
  var HL = '#FFE11A', HIT = '#3DFF8A', BEAT = 0.5;
  var NAMES = { movement: 'Movement', shapes: 'Shapes', corners: 'Corners', numbers: 'Numbers' };
  var TAG = {
    movement: 'tap the ones that turn the other way',
    shapes: 'what comes next in the sequence',
    corners: 'which corner does it reach',
    numbers: 'find the next number'
  };
  var SAMPLE = { movement: ['LEVEL 7 / 36', '14 / 108'], shapes: ['LEVEL 12 / 36', '21 / 108'], corners: ['LEVEL 3 / 36', '6 / 108'], numbers: ['LEVEL 21 / 36', '33 / 108'] };
  var PW = 428, PH = 237.6, RES = 1.6;

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function backOut(x) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function expoOut(x) { return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); }
  function prog(k, a, b) { return clamp((k - a) / (b - a), 0, 1); }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function line(c, x1, y1, x2, y2, col, w) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }

  function arrow(c, cx, cy, a, l, col) {
    var dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
    var tx = cx + dx * l, ty = cy + dy * l;
    line(c, cx - dx * l, cy - dy * l, tx - dx * 8, ty - dy * 8, col, 4);
    c.fillStyle = col; c.beginPath(); c.moveTo(tx, ty);
    c.lineTo(tx - dx * 13 + nx * 8, ty - dy * 13 + ny * 8); c.lineTo(tx - dx * 13 - nx * 8, ty - dy * 13 - ny * 8); c.fill();
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  function drawMovement(c, t, accent) {
    var cols = 5, rows = 3, cw = Math.min(PW / (cols + .6), 74), ch = Math.min(PH / (rows + .6), 64);
    var ox = (PW - cols * cw) / 2, oy = (PH - rows * ch) / 2, oddC = 3, oddR = 1, period = 3, k = (t % period) / period;
    for (var r = 0; r < rows; r++) for (var cc = 0; cc < cols; cc++) {
      var x = ox + (cc + .5) * cw, y = oy + (r + .5) * ch, ph = .07 * (cc + r), dir = (cc === oddC && r === oddR) ? -1 : 1;
      arrow(c, x, y, 6.2832 * (ph + dir * t / 2.5), 17, accent);
    }
    var rx = ox + oddC * cw + 3, ry = oy + oddR * ch + 3, rw = cw - 6, rh = ch - 6, since = (k - .4) * period;
    if (since >= 0) {
      var pop = backOut(clamp(since / .35, 0, 1)), fade = 1 - prog(k, .85, 1), g = 8 * (1 - pop) ;
      c.fillStyle = rgba(HIT, .18 * fade); c.fillRect(rx - g, ry - g, rw + 2 * g, rh + 2 * g);
      c.strokeStyle = rgba(HIT, fade); c.lineWidth = 3; c.strokeRect(rx - g, ry - g, rw + 2 * g, rh + 2 * g);
      for (var i = 0; i < 2; i++) {
        var w = clamp((since - .08 * i) / .7, 0, 1);
        if (w > 0 && w < 1) { var gg = expoOut(w) * (22 + 14 * i); c.strokeStyle = rgba(HIT, (1 - w) * .8); c.lineWidth = 3 - i; c.strokeRect(rx - gg, ry - gg, rw + 2 * gg, rh + 2 * gg); }
      }
    }
  }
  function drawQ(c, x, y, fs, col, t) {
    var pulse = 1 + .08 * Math.sin(t * 6.2832 / (BEAT * 2));
    c.save(); c.translate(x, y); c.scale(pulse, pulse);
    c.fillStyle = col; c.font = '700 ' + fs + 'px "Space Grotesk",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillText('?', 0, fs * .36); c.restore();
  }
  function drawShapes(c, t, accent) {
    var n = 4, gap = PW / (n + .2), y = PH / 2, r = Math.min(gap * .34, PH * .26);
    for (var i = 0; i < n; i++) {
      var x = gap * (i + .6);
      if (i < n - 1) {
        var x2 = gap * (i + 1.6);
        c.save(); c.strokeStyle = rgba(accent, .8); c.lineWidth = 3; c.lineCap = 'round';
        if (i === n - 2) c.setLineDash([7, 7]);
        c.beginPath(); c.moveTo(x + r + 8, y); c.lineTo(x2 - r - 8, y); c.stroke(); c.restore();
        var sides = 3 + i, rot = 6.2832 * (.125 * i) + .25 * Math.sin(t * 1.2), pts = [];
        for (var s = 0; s < sides; s++) { var a = rot - Math.PI / 2 + 6.2832 * s / sides; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
        c.fillStyle = HL; c.strokeStyle = HL; c.lineWidth = 1.5; c.lineJoin = 'round'; c.beginPath();
        pts.forEach(function (p, j) { j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fill(); c.stroke();
        circ(c, pts[0][0] + (x - pts[0][0]) * .22, pts[0][1] + (y - pts[0][1]) * .22, 4, '#070A1F');
      } else drawQ(c, x, y, Math.round(r * 2.4), HL, t);
    }
  }
  function tri(x, n) { var m = ((x % (2 * n)) + 2 * n) % (2 * n); return m <= n ? m : 2 * n - m; }
  function bounce(t, sp, cols, rows, b) { var u = tri(t * sp + .5, cols), v = tri(t * sp + .5, rows); return [b.x + u / cols * b.w, b.y + v / rows * b.h]; }
  function drawCorners(c, t, accent) {
    var b = { x: PW * .14, y: PH * .16, w: PW * .72, h: PH * .68 };
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.strokeRect(b.x, b.y, b.w, b.h);
    var cols = 7, rows = 4, gl = 'rgba(255,255,255,.16)';
    for (var i = 1; i < cols; i++) line(c, b.x + b.w * i / cols, b.y, b.x + b.w * i / cols, b.y + b.h, gl, 2);
    for (var j = 1; j < rows; j++) line(c, b.x, b.y + b.h * j / rows, b.x + b.w, b.y + b.h * j / rows, gl, 2);
    for (var k = 14; k >= 0; k--) {
      var p = bounce(t - k * .045, 2.2, cols, rows, b);
      if (k === 0) { circ(c, p[0], p[1], 13, rgba(HL, .25)); circ(c, p[0], p[1], 9, HL); }
      else circ(c, p[0], p[1], 6 * (1 - k / 15), rgba(accent, .7 * (1 - k / 15)));
    }
    var L = ['A', 'B', 'C'], P = [[b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]];
    for (var q = 0; q < 3; q++) {
      circ(c, P[q][0], P[q][1], 15, '#070A1F'); c.strokeStyle = HL; c.lineWidth = 2; c.beginPath(); c.arc(P[q][0], P[q][1], 15, 0, 6.2832); c.stroke();
      c.fillStyle = HL; c.font = '700 18px "JetBrains Mono",monospace'; c.textAlign = 'center'; c.fillText(L[q], P[q][0], P[q][1] + 6.5);
    }
  }
  function drawNumbers(c, t, accent) {
    var vals = ['2', '4', '8', '16', '?'], n = 5, gap = 12, cw = (PW - 40 - gap * (n - 1)) / n, ch = Math.min(cw * 1.1, PH * .56), y0 = (PH - ch) / 2;
    var loop = n + 3, phase = (t / BEAT) % loop, cur = Math.floor(phase), frac = phase - cur, reset = 1 - smooth(loop - 1, loop - .15, phase), R = [];
    for (var i = 0; i < n; i++) R.push({ x: 20 + i * (cw + gap), y: y0, w: cw, h: ch });
    for (var j = 0; j < n; j++) {
      var r = R[j], isQ = j === n - 1, on = expoOut(clamp((phase - j) / .45, 0, 1)) * reset;
      var a = isQ ? 1 : .35 + .65 * on;
      c.fillStyle = 'rgba(255,255,255,' + (isQ ? 0 : .05 + .05 * on) + ')'; c.fillRect(r.x, r.y, r.w, r.h);
      c.strokeStyle = isQ ? rgba(HL, .8) : 'rgba(255,255,255,.16)'; c.lineWidth = isQ ? 3 : 1.5; c.strokeRect(r.x, r.y, r.w, r.h);
      var fs = Math.floor(Math.min(ch * .55, cw * .62 / Math.max(1, vals[j].length * .62)));
      if (isQ) { drawQ(c, r.x + r.w / 2, r.y + r.h / 2, fs, HL, t); continue; }
      var kk = clamp((phase - j) / .4, 0, 1), sc = 1 + .12 * (1 - backOut(kk)) * (kk > 0 ? 1 : 0) * reset;
      c.save(); c.translate(r.x + r.w / 2, r.y + r.h / 2); c.scale(sc, sc);
      c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.font = '700 ' + fs + 'px "JetBrains Mono",monospace'; c.textAlign = 'center'; c.fillText(vals[j], 0, fs * .36); c.restore();
    }
    var fr = null, fa = 0;
    if (cur < n - 1) {
      var f = R[Math.max(cur - 1, 0)], to = R[cur], m = expoOut(clamp(frac / .5, 0, 1));
      fr = { x: f.x + (to.x - f.x) * m, y: to.y, w: to.w, h: to.h }; fa = .9 * (cur === 0 ? expoOut(clamp(frac / .4, 0, 1)) : 1);
    } else if (cur === n - 1) { fr = R[n - 2]; fa = .9 * (1 - expoOut(clamp(frac / .5, 0, 1))); }
    if (fr) { c.strokeStyle = rgba(accent, fa); c.lineWidth = 3; c.strokeRect(fr.x - 2, fr.y - 2, fr.w + 4, fr.h + 4); }
  }
  var DRAW = { movement: drawMovement, shapes: drawShapes, corners: drawCorners, numbers: drawNumbers };

  var live = [], visible = new Set(), reduce = false, t0 = performance.now(), running = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function paint(o, t) {
    var c = o.ctx; c.setTransform(RES, 0, 0, RES, 0, 0); c.clearRect(0, 0, PW, PH);
    c.fillStyle = 'rgba(0,0,0,.16)'; rr(c, 0, 0, PW, PH, 22); c.fill(); c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 1; c.stroke();
    DRAW[o.cat](c, t, ACC[o.cat]);
  }
  function loop(now) {
    if (!visible.size) { running = false; return; }
    var t = (now - t0) / 1000;
    live.forEach(function (o) { if (visible.has(o.cv)) paint(o, t); });
    requestAnimationFrame(loop);
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
    if (!reduce && visible.size && !running) { running = true; requestAnimationFrame(loop); }
  }, { rootMargin: '100px' }) : null;

  function build(cat, enabled) {
    var a = ACC[cat], el = document.createElement('div');
    el.className = 'cat'; el.style.setProperty('--a', a);
    el.innerHTML = '<canvas width="' + Math.round(PW * RES) + '" height="' + Math.round(PH * RES) + '"></canvas>' +
      '<div class="cn">' + NAMES[cat] + '</div><div class="ct">' + TAG[cat] + '</div>' +
      '<div class="cb"><div class="cap">' + SAMPLE[cat][0] + '</div><div class="cv">' + SAMPLE[cat][1] + ' <span class="st">★</span></div></div>' +
      '<svg class="cplay" viewBox="0 0 72 72"><circle cx="36" cy="36" r="36" fill="' + rgba(a, .16) + '"/><circle cx="36" cy="36" r="35" fill="none" stroke="' + a + '" stroke-width="3"/><path d="M27 22 L51 36 L27 50 Z" fill="' + a + '"/></svg>';
    var cv = el.querySelector('canvas'), o = { cv: cv, ctx: cv.getContext('2d'), cat: cat };
    live.push(o); paint(o, reduce ? 1.2 : 0.4);
    if (io) io.observe(cv); else { visible.add(cv); if (!running && !reduce) { running = true; requestAnimationFrame(loop); } }
    return el;
  }
  window.SITE_CARD = build;
  window.SITE_CATS = ['movement', 'shapes', 'corners', 'numbers'];
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { live.forEach(function (o) { paint(o, reduce ? 1.2 : 0.4); }); });
})();
