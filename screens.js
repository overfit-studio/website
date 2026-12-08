/* Phones showing real in-game screenshots (shot-<name>.jpg). A .ph[data-shot] is filled automatically.
   .deck > .ph.. = fanned card deck, opens on hover / tap. */
(function () {
  function fill(ph) {
    var k = ph.getAttribute('data-shot'); if (!k) return;
    ph.innerHTML = '<i class="bt a"></i><i class="bt v1"></i><i class="bt v2"></i><i class="bt p"></i><i class="bt c"></i>' +
      '<div class="scr"><img class="fillbg" alt="" src="shot-' + k + '.jpg"><img class="real" alt="' + (ph.getAttribute('data-alt') || '') + '" src="shot-' + k + '.jpg" loading="lazy"><div class="shine"></div></div>';
  }
  function init() {
    document.querySelectorAll('.ph[data-shot]').forEach(fill);
    document.querySelectorAll('.deck').forEach(function (d) {
      var cs = d.querySelectorAll('.ph'), n = cs.length;
      cs.forEach(function (c, i) { c.style.setProperty('--i', (i - (n - 1) / 2).toFixed(2)); c.style.zIndex = 10 - Math.abs(i - (n - 1) / 2) * 2 | 0; });
      d.style.setProperty('--n', n);
      d.addEventListener('click', function (e) { if (matchMedia('(hover:none)').matches) d.classList.toggle('open'); });
    });
  }
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
