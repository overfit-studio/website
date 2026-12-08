(function () {
  var d = document, root = d.documentElement;
  var yr = d.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
  var lb = d.getElementById('lang');
  if (lb) lb.addEventListener('click', function () {
    var l = root.lang === 'tr' ? 'en' : 'tr';
    root.lang = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
  });
  // game menu cards: render at the game's 468x540 and scale to the column
  d.querySelectorAll('.cwrap[data-cat]').forEach(function (w) {
    if (!window.SITE_CARD) return;
    var c = window.SITE_CARD(w.getAttribute('data-cat'));
    w.appendChild(c);
    var f = function () { c.style.transform = 'scale(' + (w.clientWidth / 468) + ')'; };
    f();
    if (window.ResizeObserver) new ResizeObserver(f).observe(w); else addEventListener('resize', f);
  });
  // the one entrance: the deck fans out from a stack once the screenshots are in
  var decks = d.querySelectorAll('.deck.stack');
  var fan = function () { decks.forEach(function (k) { k.classList.remove('stack'); }); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) fan();
  else addEventListener('load', function () { setTimeout(fan, 250); });
})();
