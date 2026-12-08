/* Rings backdrop (game "Family A": rings + particles + blobs), blue palette, with extra web motion:
   dashed rings counter-rotating on a 15 s loop, two drifting blobs, twinkling particles,
   a 120 BPM pulse + bar ripples from the centre, pointer parallax and scroll-driven spin. */
(function () {
  var c = document.getElementById('bg');
  if (!c) return;
  var ctx = c.getContext('2d');
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var TAU = Math.PI * 2, LOOP = 15, BEAT = 0.5;
  var W = 0, H = 0, DPR = 1, mx = 0, my = 0, tx = 0, ty = 0, scrollV = 0, lastY = window.scrollY, spin = 0;
  var rings = [
    { r: 300, n: 1, dash: [60, 38], a: .26, w: 2 }, { r: 520, n: -1, dash: [90, 56], a: .22, w: 2 },
    { r: 760, n: 2, dash: [40, 70], a: .2, w: 1.6 }, { r: 1020, n: -2, dash: [120, 80], a: .2, w: 1.6 },
    { r: 1320, n: 1, dash: [70, 110], a: .14, w: 1.4 }, { r: 1660, n: -1, dash: [150, 90], a: .1, w: 1.2 }
  ];
  var seed = 5; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var parts = []; for (var i = 0; i < 40; i++) parts.push({ x: rnd(), y: rnd(), r: 1.2 + rnd() * 2.4, k: 1 + Math.floor(rnd() * 4), ph: rnd() * TAU });

  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    c.width = Math.round(W * DPR); c.height = Math.round(H * DPR);
    c.style.width = W + 'px'; c.style.height = H + 'px';
  }
  size();
  addEventListener('resize', function () { size(); if (reduce) draw(3); });
  addEventListener('pointermove', function (e) { tx = (e.clientX / W - .5); ty = (e.clientY / H - .5); }, { passive: true });
  addEventListener('scroll', function () { var y = scrollY; scrollV += (y - lastY) * .002; lastY = y; }, { passive: true });

  function blob(x, y, r, col, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function draw(time) {
    var t = (time % LOOP) / LOOP, ph = t * TAU;
    mx += (tx - mx) * .04; my += (ty - my) * .04;
    spin += (scrollV - spin) * .06; scrollV *= .92;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // base: radial blue ground
    var base = ctx.createRadialGradient(W * .5, H * .48, 0, W * .5, H * .48, Math.max(W, H) * .75);
    base.addColorStop(0, '#0d2f7a'); base.addColorStop(.45, '#091d52'); base.addColorStop(1, '#040a22');
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    var u = Math.min(W, H) / 1080 * 1.05, cx = W / 2 + mx * 40, cy = H / 2 + my * 30;
    ctx.globalCompositeOperation = 'lighter';
    // two soft blobs, drifting in closed loops
    blob(cx + Math.cos(ph) * 260 * u * 1.4, cy + Math.sin(ph) * 300 * u, 640 * u * 1.3, '30,120,255', .22);
    blob(cx - Math.cos(ph + 1.2) * 300 * u * 1.4, cy + Math.sin(ph * 2 + .6) * 280 * u, 560 * u * 1.3, '0,240,255', .13);
    blob(cx + Math.sin(ph + 2.4) * 380 * u, cy - Math.cos(ph) * 420 * u, 420 * u, '122,77,255', .12);
    // beat pulse + bar ripples
    var beat = (time % BEAT) / BEAT, pulse = Math.pow(1 - beat, 3);
    var bar = (time % (BEAT * 5)) / (BEAT * 5);
    for (var q = 0; q < 2; q++) {
      var k = (bar + q * .5) % 1, rr = k * 1500 * u;
      ctx.strokeStyle = 'rgba(0,240,255,' + (0.22 * (1 - k) * (1 - k)) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke();
    }
    // dashed rings
    rings.forEach(function (R, i) {
      var rad = R.r * u * (1 + .012 * pulse * (i % 2 ? 1 : -1)) * (1 + mx * .01 * (i + 1));
      var ang = R.n * ph + spin * (i % 2 ? 1 : -1) * (1 + i * .3) + .35 * Math.sin(ph * (i + 1) + i);
      ctx.save(); ctx.translate(cx - mx * 6 * (i + 1), cy - my * 5 * (i + 1)); ctx.rotate(ang);
      ctx.strokeStyle = 'rgba(' + (i % 2 ? '120,190,255' : '0,240,255') + ',' + (R.a + .05 * pulse) + ')';
      ctx.lineWidth = R.w * Math.max(.8, u); ctx.setLineDash(R.dash.map(function (d) { return d * u; })); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.stroke();
      // a bright bead riding each ring
      ctx.setLineDash([]); ctx.fillStyle = 'rgba(190,240,255,' + (.5 + .3 * pulse) + ')';
      ctx.beginPath(); ctx.arc(rad, 0, (2.6 + 1.2 * pulse) * Math.max(.8, u), 0, TAU); ctx.fill();
      ctx.restore();
    });
    // particles
    parts.forEach(function (p) {
      var a = .15 + .6 * (.5 + .5 * Math.sin(ph * p.k + p.ph));
      var x = ((p.x + Math.sin(ph + p.ph) * .01 + mx * .02 * p.k) % 1 + 1) % 1 * W, y = ((p.y + Math.cos(ph * 1 + p.ph) * .012) % 1 + 1) % 1 * H;
      ctx.fillStyle = 'rgba(210,245,255,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, p.r, 0, TAU); ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
    // vignette
    var v = ctx.createRadialGradient(W / 2, H * .48, Math.min(W, H) * .35, W / 2, H * .48, Math.max(W, H) * .8);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,4,16,.55)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  document.documentElement.classList.add('gl');
  if (reduce) { draw(3); return; }
  var t0 = performance.now(), run = true;
  function frame(now) { if (!run) return; draw(Math.max(0, now - t0) / 1000); requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', function () { run = !document.hidden; if (run) requestAnimationFrame(frame); });
  requestAnimationFrame(frame);
})();
