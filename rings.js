/* Blue rings backdrop (the game's "Rings" family): dashed rings counter-rotate on a 30 s loop,
   two slow blobs, a faint pulse on the 120 BPM bar, gentle pointer parallax. Calm by design. */
(function () {
  var c = document.getElementById('bg');
  if (!c) return;
  var ctx = c.getContext('2d');
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var TAU = Math.PI * 2, LOOP = 30, BAR = 2;
  var W = 0, H = 0, DPR = 1, mx = 0, my = 0, tx = 0, ty = 0;
  var rings = [
    { r: 260, n: 1, dash: [44, 30], a: .20, w: 1.6, bead: true },
    { r: 470, n: -1, dash: [80, 46], a: .16, w: 1.4 },
    { r: 700, n: 1, dash: [30, 60], a: .14, w: 1.2, bead: true },
    { r: 960, n: -1, dash: [120, 70], a: .11, w: 1.2 },
    { r: 1260, n: 1, dash: [60, 110], a: .08, w: 1 }
  ];
  var seed = 5; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var parts = []; for (var i = 0; i < 16; i++) parts.push({ x: rnd(), y: rnd(), r: .8 + rnd() * 1.4, k: 1 + Math.floor(rnd() * 3), ph: rnd() * TAU });

  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    c.width = Math.round(W * DPR); c.height = Math.round(H * DPR);
  }
  size();
  addEventListener('resize', function () { size(); if (reduce) draw(4); });
  addEventListener('pointermove', function (e) { tx = e.clientX / W - .5; ty = e.clientY / H - .5; }, { passive: true });

  function blob(x, y, r, col, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function draw(time) {
    var ph = (time % LOOP) / LOOP * TAU;
    mx += (tx - mx) * .03; my += (ty - my) * .03;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var base = ctx.createRadialGradient(W * .62, H * .42, 0, W * .62, H * .42, Math.max(W, H) * .8);
    base.addColorStop(0, '#0c2466'); base.addColorStop(.5, '#081646'); base.addColorStop(1, '#050b27');
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    var u = Math.max(W, H) / 1400, cx = W * .62 + mx * 24, cy = H * .42 + my * 18;
    ctx.globalCompositeOperation = 'lighter';
    blob(cx + Math.cos(ph) * 220 * u, cy + Math.sin(ph) * 160 * u, 620 * u, '40,110,255', .16);
    blob(cx - Math.cos(ph + 1.4) * 260 * u, cy + Math.sin(ph * 2 + .6) * 200 * u, 480 * u, '0,200,255', .08);
    var bar = (time % BAR) / BAR, pulse = Math.pow(1 - bar, 4);
    var k = bar, rr = (200 + k * 1300) * u;
    ctx.strokeStyle = 'rgba(120,200,255,' + (.10 * (1 - k) * (1 - k)) + ')'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke();
    rings.forEach(function (R, i) {
      var rad = R.r * u;
      var ang = R.n * ph + .25 * Math.sin(ph * (i + 1) + i);
      ctx.save(); ctx.translate(cx - mx * 5 * (i + 1), cy - my * 4 * (i + 1)); ctx.rotate(ang);
      ctx.strokeStyle = 'rgba(' + (i % 2 ? '130,175,255' : '90,225,255') + ',' + (R.a + .03 * pulse) + ')';
      ctx.lineWidth = R.w; ctx.setLineDash(R.dash.map(function (d) { return d * u; })); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.stroke();
      if (R.bead) {
        ctx.setLineDash([]); ctx.fillStyle = 'rgba(200,240,255,.55)';
        ctx.beginPath(); ctx.arc(rad, 0, 2.2, 0, TAU); ctx.fill();
      }
      ctx.restore();
    });
    parts.forEach(function (p) {
      var a = .08 + .3 * (.5 + .5 * Math.sin(ph * p.k * 2 + p.ph));
      ctx.fillStyle = 'rgba(210,235,255,' + a + ')';
      ctx.beginPath(); ctx.arc(p.x * W + mx * 10 * p.k, p.y * H + Math.sin(ph + p.ph) * 8, p.r, 0, TAU); ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
    var v = ctx.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, 'rgba(5,11,39,0)'); v.addColorStop(1, 'rgba(5,11,39,.55)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  if (reduce) { draw(4); return; }
  var t0 = performance.now(), run = true;
  function frame(now) { if (!run) return; draw(Math.max(0, now - t0) / 1000 + 4); requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', function () { run = !document.hidden; if (run) requestAnimationFrame(frame); });
  requestAnimationFrame(frame);
})();
