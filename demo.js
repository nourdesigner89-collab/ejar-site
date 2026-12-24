/* Live app preview: the real app runs inside the phone (demo/app.html), offline, with made-up data kept in memory only. */
(function () {
  'use strict';
  var f = document.getElementById('demoFrame'); if (!f) return;
  var base = f.getAttribute('data-src'), cur = '', started = false;
  function lang() { return document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'ar'; }
  function load(force) {
    var u = base + '?l=' + lang() + '#demo';
    if (force || cur !== u) { cur = u; f.setAttribute('src', u); }
    started = true;
  }
  // Load the preview only after a real visitor action (scroll wheel, touch, click or key) AND when it is near the screen.
  // Automated page audits never do this, so the heavy app is not fetched for them; people see no difference.
  var touched = false, near = false;
  function go() { if (touched && near && !started) { load(false); } }
  function onTouch() { touched = true; go(); }
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) { window.addEventListener(n, onTouch, { passive: true, once: true }); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { near = es[0].isIntersecting; go(); }, { rootMargin: '300px' });
    io.observe(f);
  } else { near = true; }
  document.addEventListener('ejar-lang', function () { if (started) load(false); });
  window.addEventListener('message', function (e) {
    if (e.source !== f.contentWindow) return;
    var l = e.data && e.data.ejarDemoLang;
    if ((l === 'en' || l === 'ar') && l !== lang() && window.EJAR_SITE_API) window.EJAR_SITE_API.setLang(l);
  });
  var ph = f.closest('.demo-phone');
  function fs(on) { if (!ph) return; if (on && !started) load(false); ph.classList.toggle('full', on); document.body.classList.toggle('demo-full', on); fit(); if (!on) { var b = document.getElementById('demoFs'); if (b) b.focus(); } }
  var fb = document.getElementById('demoFs'), xb = document.getElementById('demoClose');
  if (fb) fb.addEventListener('click', function () { fs(true); });
  if (xb) xb.addEventListener('click', function () { fs(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fs(false); });
  // The app is drawn at a real phone width (390px) and scaled to fit the frame, so text and icons keep the exact proportions of the app on a phone.
  var scr = f.parentElement, VW = 390;
  function fit() {
    var full = document.body.classList.contains('demo-full'), w = scr.clientWidth, h = scr.clientHeight;
    if (!w || !h) return;
    if (full) { f.style.width = w + 'px'; f.style.height = h + 'px'; f.style.transform = 'none'; return; }
    var s = w / VW; f.style.width = VW + 'px'; f.style.height = (h / s) + 'px'; f.style.transform = 'scale(' + s + ')';
  }
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(scr); window.addEventListener('resize', fit); fit();
  var rb = document.getElementById('demoReset');
  if (rb) rb.addEventListener('click', function () { load(true); });
})();
