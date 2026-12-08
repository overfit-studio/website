/* Recreated predict.next screens (1080x1920 stage), drawn in HTML/SVG in the game's own style.
   <div class="ph" data-screen="movement"> -> filled and scaled to fit the phone. */
(function () {
  var C = { cy: '#00f0ff', mg: '#ff2bd6', ye: '#ffe11a', pu: '#7a4dff', te: '#00ffb2', pk: '#ff6ba8' };
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  var ICON = {
    movement: '<svg viewBox="0 0 64 64" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 40 L32 14 L52 40" stroke="#00f0ff"/><path d="M32 14 V54" stroke="#00f0ff"/></svg>',
    shapes: '<svg viewBox="0 0 64 64" fill="none" stroke-width="5" stroke-linejoin="round"><rect x="8" y="30" width="22" height="22" rx="4" stroke="#ff2bd6"/><path d="M44 10 L56 32 H32 Z" stroke="#ffe11a"/></svg>',
    corners: '<svg viewBox="0 0 64 64" fill="none" stroke-width="5" stroke-linecap="round"><path d="M10 24 V10 H24 M40 10 H54 V24 M54 40 V54 H40 M24 54 H10 V40" stroke="#00ffb2"/><circle cx="32" cy="32" r="7" fill="#00ffb2" stroke="none"/></svg>',
    numbers: '<svg viewBox="0 0 64 64" fill="none" stroke="#7a4dff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 22 L24 14 V50"/><path d="M38 24 C38 12 56 12 54 26 C53 34 38 40 38 50 H56"/></svg>'
  };
  window.SITE_ICONS = ICON;

  function disk(color) {
    var t = '';
    for (var i = 0; i < 60; i++) {
      var a = i / 60 * Math.PI * 2, l = i % 5 === 0 ? 9 : 4;
      t += '<line x1="' + (65 + Math.cos(a) * 56) + '" y1="' + (65 + Math.sin(a) * 56) + '" x2="' + (65 + Math.cos(a) * (56 - l)) + '" y2="' + (65 + Math.sin(a) * (56 - l)) + '" stroke="#cfeff5" stroke-opacity=".7" stroke-width="2"/>';
    }
    return '<svg class="disk" viewBox="0 0 130 130"><circle cx="65" cy="65" r="62" fill="rgba(6,28,34,.6)" stroke="rgba(160,240,255,.35)" stroke-width="2"/>' + t +
      '<path d="M65 65 L65 14" stroke="' + color + '" stroke-width="5" stroke-linecap="round"/><circle cx="65" cy="65" r="6" fill="' + color + '"/></svg>';
  }
  function clock(time, pen, par, stars) {
    return '<div class="g-clock"><div><div class="k pen">PENALTY</div><div class="k" style="color:#ff2bd6;font-size:34px;font-weight:700">+' + pen + '</div></div>' +
      '<div style="display:flex;align-items:center;gap:30px">' + disk(C.cy) + '<div class="t">' + time + '</div></div>' +
      '<div style="text-align:right"><div class="k">PAR ' + par + '</div><div class="stars">' + stars + '</div></div></div>';
  }
  function head(l, r) { return '<div class="g-hud"><span>' + l + '</span><span>' + r + '</span></div>'; }
  var wrap = function (inner) { return '<div class="g-bg"></div>' + inner + '<div class="g-vig"></div>'; };

  function arrow(x, y, ang, col, op, s) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')" opacity="' + op + '"><path d="M0 -' + s + ' L' + s * .7 + ' ' + s * .55 + ' L0 ' + s * .2 + ' L-' + s * .7 + ' ' + s * .55 + ' Z" fill="' + col + '"/></g>';
  }
  function field() {
    seed = 11;
    var cols = 9, rows = 16, g = '', pal = [C.cy, C.mg, C.ye, C.te, C.pu, C.pk];
    var cw = 864 / cols, ch = 960 / rows;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var x = cw * (c + .5), y = ch * (r + .5);
      var hid = rnd() < .18;
      var ang = Math.floor(rnd() * 8) * 45;
      var col = pal[Math.floor(rnd() * pal.length)];
      g += arrow(x, y, ang, col, hid ? 0 : .95, 26);
    }
    return '<svg style="position:absolute;left:108px;top:520px" width="864" height="960" viewBox="0 0 864 960">' + g + '</svg>';
  }
  function opts(items, sel) {
    return '<div class="g-opts">' + items.map(function (v, i) { return '<div class="g-opt' + (i === sel ? ' sel' : '') + '">' + v + '</div>'; }).join('') + '</div>';
  }
  function shapeSvg(k, col, x, y, s) {
    var st = 'fill="none" stroke="' + col + '" stroke-width="12" stroke-linejoin="round"';
    if (k === 'sq') return '<rect x="' + (x - s) + '" y="' + (y - s) + '" width="' + s * 2 + '" height="' + s * 2 + '" rx="18" ' + st + '/>';
    if (k === 'ci') return '<circle cx="' + x + '" cy="' + y + '" r="' + s + '" ' + st + '/>';
    if (k === 'tr') return '<path d="M' + x + ' ' + (y - s) + ' L' + (x + s) + ' ' + (y + s * .8) + ' L' + (x - s) + ' ' + (y + s * .8) + ' Z" ' + st + '/>';
    return '<path d="M' + x + ' ' + (y - s) + ' L' + (x + s) + ' ' + y + ' L' + x + ' ' + (y + s) + ' L' + (x - s) + ' ' + y + ' Z" ' + st + '/>';
  }

  var S = {
    menu: function () {
      var rows = [['movement', 'MOVEMENT', 'Find the odd arrow', C.cy], ['shapes', 'SHAPES', 'Continue the sequence', C.mg], ['corners', 'CORNERS', 'Where will it land?', C.te], ['numbers', 'NUMBERS', 'Crack the pattern', C.pu]];
      var h = '';
      rows.forEach(function (r, i) {
        h += '<div class="g-menu-btn" style="top:' + (640 + i * 230) + 'px">' + ICON[r[0]] + '<div>' + r[1] + '<small>' + r[2] + '</small></div></div>';
      });
      return wrap(head('predict.next', '★ 24/36') +
        '<div class="g-title" style="top:300px">predict<span style="color:#00f0ff">.next</span></div><div class="g-sub">READ THE PATTERN · BEAT THE CLOCK</div>' + h +
        '<div style="position:absolute;left:0;right:0;top:1650px;text-align:center;font:500 32px var(--mono);color:#a6dce5;letter-spacing:.14em">4 MODES · 36 LEVELS EACH</div>');
    },
    movement: function () {
      return wrap(head('MOVEMENT', 'LVL 07') + '<div class="g-title">Where does it go?</div><div class="g-sub">PICK THE COUNT OF ↗ ARROWS</div>' +
        '<div class="g-panel"></div>' + field() + opts([3, 4, 5, 6, 7], 2) + clock('12.48', '3.0', '14.00', '★★☆'));
    },
    shapes: function () {
      var seq = [['sq', C.cy], ['tr', C.mg], ['ci', C.ye], ['sq', C.cy], ['tr', C.mg]];
      var g = '';
      seq.forEach(function (s, i) { g += shapeSvg(s[0], s[1], 120 + (i % 3) * 300 + (i >= 3 ? 150 : 0), i < 3 ? 300 : 650, 80); });
      g += '<text x="720" y="690" font-family="Space Grotesk" font-weight="700" font-size="190" fill="#ffffff" text-anchor="middle" opacity=".9">?</text>';
      var o = '<div class="g-opts">' + [['ci', C.ye], ['sq', C.cy], ['di', C.te], ['tr', C.mg]].map(function (s, i) {
        return '<div class="g-opt' + (i === 0 ? ' sel' : '') + '"><svg width="88" height="88" viewBox="0 0 88 88">' + shapeSvg(s[0], s[1], 44, 44, 26).replace(/stroke-width="12"/g, 'stroke-width="8"') + '</svg></div>';
      }).join('') + '</div>';
      return wrap(head('SHAPES', 'LVL 12') + '<div class="g-title">What comes next?</div><div class="g-sub">CONTINUE THE SEQUENCE</div><div class="g-panel"></div>' +
        '<svg style="position:absolute;left:108px;top:520px" width="864" height="960" viewBox="0 0 864 960"><g transform="translate(0 100)">' + g + '</g></svg>' + o + clock('08.91', '2.0', '11.00', '★★★'));
    },
    corners: function () {
      var d = '<circle cx="470" cy="470" r="46" fill="#00ffb2" style="filter:drop-shadow(0 0 30px #00ffb2)"/>' +
        '<path d="M470 470 L600 330 L730 190" stroke="#00ffb2" stroke-opacity=".5" stroke-width="6" stroke-dasharray="4 22" stroke-linecap="round" fill="none"/>' +
        '<path d="M470 470 L320 620 L220 720" stroke="#00ffb2" stroke-opacity=".25" stroke-width="6" stroke-dasharray="4 22" stroke-linecap="round" fill="none"/>';
      var cn = '';
      [['A', 60, 60], ['B', 744, 60], ['C', 60, 840], ['D', 744, 840]].forEach(function (c) {
        cn += '<text x="' + (c[1] + 30) + '" y="' + (c[2] + 62) + '" font-family="JetBrains Mono" font-weight="700" font-size="60" fill="#a6dce5" text-anchor="middle">' + c[0] + '</text>';
      });
      return wrap(head('CORNERS', 'LVL 03') + '<div class="g-title">Which corner?</div><div class="g-sub">WHERE DOES IT LAND</div><div class="g-panel"></div>' +
        '<svg style="position:absolute;left:108px;top:520px" width="864" height="960" viewBox="0 0 864 960"><g transform="translate(0 0) scale(.9)">' + d + cn + '</g></svg>' +
        opts(['A', 'B', 'C', 'D'], 1) + clock('05.32', '2.5', '09.00', '★★★'));
    },
    numbers: function () {
      var g = '';
      var m = [2, 4, 8, 16, 32, 64, 128, 256, '?'];
      m.forEach(function (v, i) {
        var x = 130 + (i % 3) * 270, y = 150 + Math.floor(i / 3) * 260;
        g += '<rect x="' + (x - 100) + '" y="' + (y - 100) + '" width="200" height="200" rx="44" fill="rgba(0,0,0,.28)" stroke="' + (v === '?' ? '#ffe11a' : 'rgba(160,240,255,.3)') + '" stroke-width="' + (v === '?' ? 6 : 3) + '"/>' +
          '<text x="' + x + '" y="' + (y + 28) + '" font-family="JetBrains Mono" font-weight="700" font-size="' + (String(v).length > 2 ? 62 : 80) + '" fill="' + (v === '?' ? '#ffe11a' : '#f2fcff') + '" text-anchor="middle">' + v + '</text>';
      });
      return wrap(head('NUMBERS', 'LVL 21') + '<div class="g-title">Crack the pattern</div><div class="g-sub">FILL THE MISSING CELL</div><div class="g-panel"></div>' +
        '<svg style="position:absolute;left:108px;top:520px" width="864" height="960" viewBox="0 0 864 960"><g transform="translate(40 80)">' + g + '</g></svg>' +
        opts([256, 384, 512, 640], 2) + clock('09.07', '2.0', '12.00', '★★☆'));
    },
    results: function () {
      return wrap(head('RESULTS', 'MOVEMENT · 07') + '<div class="g-title" style="top:260px">Cleared</div><div class="g-sub">12.48 SEC · +3.0 PENALTY</div>' +
        '<div class="g-rank" style="top:560px;border-color:#00f0ff;box-shadow:0 0 70px rgba(0,240,255,.35)"><div class="r" style="color:#00f0ff">LIGHTNING</div><div class="big">15.48</div><div style="font:700 70px var(--mono);color:#ffe11a;letter-spacing:8px;text-shadow:0 0 24px rgba(255,225,26,.6)">★★☆</div></div>' +
        '<div class="g-rank" style="top:1070px;padding:36px 56px;opacity:.75"><div class="r" style="color:#ff2bd6;font-size:30px">SHARP</div><div style="font:700 56px var(--mono)">≤ 18.00</div></div>' +
        '<div class="g-rank" style="top:1300px;padding:36px 56px;opacity:.55"><div class="r" style="color:#00ffb2;font-size:30px">STEADY</div><div style="font:700 56px var(--mono)">≤ 24.00</div></div>' +
        '<div style="position:absolute;left:108px;width:864px;top:1590px;height:130px;border-radius:44px;background:linear-gradient(100deg,#00f0ff,#00ffb2);color:#02242a;display:grid;place-items:center;font:700 54px var(--disp)">NEXT LEVEL →</div>');
    }
  };
  window.SITE_SCREENS = S;

  function fit(ph) {
    var scr = ph.querySelector('.scr'), st = ph.querySelector('.stage');
    if (!scr || !st) return;
    st.style.transform = 'scale(' + (scr.clientWidth / 1080) + ')';
  }
  function build() {
    var list = document.querySelectorAll('.ph[data-screen]');
    list.forEach(function (ph) {
      var k = ph.getAttribute('data-screen');
      if (!S[k]) return;
      ph.innerHTML = '<div class="scr"><div class="stage">' + S[k]() + '</div><div class="shine"></div></div>';
      fit(ph);
    });
    var rs = function () { list.forEach(fit); };
    window.addEventListener('resize', rs);
    if (window.ResizeObserver) { var ro = new ResizeObserver(rs); list.forEach(function (p) { ro.observe(p); }); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(rs);
  }
  if (document.readyState !== 'loading') build(); else document.addEventListener('DOMContentLoaded', build);
})();
