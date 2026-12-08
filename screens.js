/* Real in-game screenshots (shot-<name>.jpg) in a 9:16 device. .deck = a hand of cards that opens on hover / tap. */
(function () {
  function fill(ph) {
    var k = ph.getAttribute('data-shot'); if (!k) return;
    var lazy = ph.closest('.gallery') ? ' loading="lazy"' : '';
    ph.innerHTML = '<div class="scr"><img alt="' + (ph.getAttribute('data-alt') || '') + '" src="shot-' + k + '.jpg" width="720" height="1280"' + lazy + '></div>';
  }
  function init() {
    document.querySelectorAll('.ph[data-shot]').forEach(fill);
    document.querySelectorAll('.deck').forEach(function (d) {
      var cs = d.querySelectorAll('.ph'), n = cs.length;
      cs.forEach(function (c, i) { var o = i - (n - 1) / 2; c.style.setProperty('--i', o.toFixed(2)); c.style.zIndex = 10 - Math.round(Math.abs(o) * 2); });
      d.addEventListener('click', function (e) { if (matchMedia('(hover:none)').matches) { e.preventDefault(); d.classList.toggle('open'); } });
    });
    document.querySelectorAll('[data-scroll]').forEach(function (b) {
      b.addEventListener('click', function () {
        var g = document.querySelector('.gallery'); if (!g) return;
        g.scrollBy({ left: (b.getAttribute('data-scroll') === 'next' ? 1 : -1) * 268 * 2, behavior: 'smooth' });
      });
    });
  }
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
