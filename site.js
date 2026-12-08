(function () {
  var d = document, root = d.documentElement;
  function $(s, c) { return (c || d).querySelector(s); }
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
  var lb = $('#lang');
  if (lb) lb.addEventListener('click', function () {
    var l = root.lang === 'tr' ? 'en' : 'tr';
    root.lang = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
  });
  // platform switch
  var seg = $('.seg');
  if (seg) {
    var set = function (p) {
      d.body.setAttribute('data-p', p);
      seg.setAttribute('data-p', p);
      seg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-p') === p ? 'true' : 'false'); });
      try { localStorage.setItem('plat', p); } catch (e) {}
    };
    seg.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { set(b.getAttribute('data-p')); }); });
    var p = 'mobile';
    try { p = localStorage.getItem('plat') || p; } catch (e) {}
    set(p === 'pc' ? 'pc' : 'mobile');
  }
  // reveal
  var els = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
    els.forEach(function (e) { io.observe(e); });
  } else els.forEach(function (e) { e.classList.add('in'); });
  // icons
  d.querySelectorAll('[data-icon]').forEach(function (e) { if (window.SITE_ICONS) e.innerHTML = window.SITE_ICONS[e.getAttribute('data-icon')] || ''; });
})();
(function(){
  var ws=document.querySelectorAll('.cwrap[data-cat]');
  if(!ws.length||!window.SITE_CARD)return;
  ws.forEach(function(w){var c=window.SITE_CARD(w.getAttribute('data-cat'));w.insertBefore(c,w.firstChild);
    var f=function(){c.style.transform='scale('+(w.clientWidth/468)+')'};f();
    if(window.ResizeObserver)new ResizeObserver(f).observe(w);else addEventListener('resize',f);});
})();
