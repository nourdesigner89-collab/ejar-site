/* EjarRent site — no inline scripts, no third-party code, no network calls. Only the chosen language is stored in the browser. */
(function () {
  'use strict';
  var C = window.EJAR_SITE || {};
  var D = window.EJAR_I18N || { exact: {}, frag: [] };
  var lang = 'ar';
  function t(ar) { return lang === 'en' && D.exact[ar] ? D.exact[ar] : ar; }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // accept only https links or same-site paths (blocks javascript:, data:, //evil.com ...)
  function safeUrl(u) {
    u = String(u || '').trim();
    if (/^https:\/\/[^\s]+$/i.test(u)) return u;
    if (/^\/(?!\/)[^\s]*$/.test(u)) return u;
    return '';
  }
  function setLink(a, url, newTab) {
    a.setAttribute('href', url);
    a.removeAttribute('aria-disabled');
    if (newTab && /^https:/i.test(url)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); }
  }

  // ----- download buttons -----
  var apk = safeUrl(C.apkUrl), play = safeUrl(C.playUrl);
  $$('[data-dl="apk"]').forEach(function (a) {
    if (apk) {
      setLink(a, apk, false);
      a.setAttribute('download', '');
      var l = $('[data-label]', a); if (l) l.textContent = 'تنزيل للأندرويد';
    } else if (a.closest('.side') || a.closest('.cta-row')) {
      a.setAttribute('href', '#download');
    }
  });
  var ios = safeUrl(C.iosUrl);
  $$('[data-dl="ios"]').forEach(function (a) {
    if (ios) { setLink(a, ios, true); var l = $('[data-label]', a); if (l) l.textContent = 'افتح التطبيق في Safari'; }
    else a.hidden = true;
  });
  $$('[data-dl="play"]').forEach(function (a) {
    if (play) { setLink(a, play, true); var s = $('span', a); if (s) s.textContent = 'احصل عليه من Google Play'; }
    else a.addEventListener('click', function (e) { e.preventDefault(); });
  });
  $$('a[aria-disabled="true"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });

  // ----- contact + legal -----
  var wa = String(C.whatsapp || '').replace(/\D/g, '');
  var em = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(C.email || '') ? C.email : '';
  var waA = $('[data-contact="wa"]'), mailA = $('[data-contact="mail"]');
  if (waA && wa) { waA.href = 'https://wa.me/' + wa; waA.target = '_blank'; waA.rel = 'noopener noreferrer'; waA.hidden = false; var wt = $('[data-contact-text="wa"]'); if (wt) wt.textContent = '+' + wa.replace(/^(\d{3})(\d{3})(\d{3})(\d+)$/, '$1 $2 $3 $4'); }
  if (mailA && em) { mailA.href = 'mailto:' + em; mailA.hidden = false; var mt = $('[data-contact-text="mail"]'); if (mt) mt.textContent = em; }

  // ----- legal documents (modal) -----
  var modal = $('#legalModal'), lmBody = $('#lmBody'), lmT = $('#lmT'), lastFocus = null, curDoc = null, curAnchor = 0;
  var LEG = { privacy: ['terms', 8, 'سياسة الخصوصية'], terms: ['terms', 1, 'شروط الاستخدام'], 'delete': ['delete', 0, 'حذف الحساب والبيانات'] };
  function showDoc() {
    if (!modal || !curDoc) return;
    var info = LEG[curDoc]; if (!info) return;
    $$('.doc', modal).forEach(function (d) { d.hidden = !(d.getAttribute('data-doc') === info[0] && d.getAttribute('data-dlang') === lang); });
    if (lmT) lmT.textContent = t(info[2]);
    var vis = $('.doc:not([hidden])', modal);
    lmBody.scrollTop = 0;
    if (vis && info[1]) { var h = $('[data-art="' + info[1] + '"]', vis); if (h) lmBody.scrollTop = Math.max(0, h.offsetTop - lmBody.offsetTop - 8); }
  }
  function openDoc(k) {
    if (!modal || !LEG[k]) return;
    lastFocus = document.activeElement; curDoc = k; modal.hidden = false; document.body.classList.add('modal-open');
    showDoc(); var x = $('#lmClose'); if (x) x.focus();
  }
  function closeDoc() {
    if (!modal || modal.hidden) return;
    modal.hidden = true; curDoc = null; document.body.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); openDoc(b.getAttribute('data-open')); }); });
  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal) closeDoc(); });
    var cx = $('#lmClose'); if (cx) cx.addEventListener('click', closeDoc);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDoc();
      if (e.key === 'Tab' && !modal.hidden) {
        var f = $$('button,a[href]', modal).filter(function (n) { return !n.closest('[hidden]'); });
        if (!f.length) return; var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
  }

  // ----- promo video -----
  var vsrc = safeUrl(C.videoSrc), v = $('#promo'), box = $('#cinema');
  if (v && box && vsrc) {
    var poster = safeUrl(C.videoPoster); if (poster) v.setAttribute('poster', poster);
    v.setAttribute('src', vsrc); box.classList.add('has-video');
  }

  // ----- promo video: YouTube click-to-load (nothing is requested from YouTube until the visitor presses play) -----
  var vid = String(C.videoId || '').trim();
  if (box && !box.classList.contains('has-video') && /^[A-Za-z0-9_-]{11}$/.test(vid)) {
    var yb = document.createElement('button');
    yb.type = 'button'; yb.className = 'yt';
    var pic = document.createElement('img');
    pic.src = 'https://i.ytimg.com/vi/' + vid + '/hqdefault.jpg'; pic.alt = ''; pic.width = 480; pic.height = 360; pic.loading = 'lazy';
    var pl = document.createElement('span'); pl.className = 'play';
    pl.appendChild(document.querySelector('#cinema .play svg').cloneNode(true));
    yb.appendChild(pic); yb.appendChild(pl);
    pic.addEventListener('error', function () { pic.remove(); });
    var setLbl = function () { yb.setAttribute('aria-label', t('تشغيل الفيديو الإعلاني')); };
    setLbl(); document.addEventListener('ejar-lang', setLbl);
    if (C.videoWide) box.classList.add('wide');
    box.classList.add('has-yt'); box.appendChild(yb);
    var head = document.querySelector('#video .sec-head');
    if (head) {
      var yl = document.createElement('a');
      yl.className = 'yt-link'; yl.target = '_blank'; yl.rel = 'noopener';
      yl.href = (C.videoWide ? 'https://www.youtube.com/watch?v=' : 'https://www.youtube.com/shorts/') + vid;
      yl.textContent = t('شاهده على يوتيوب');
      document.addEventListener('ejar-lang', function () { yl.textContent = t('شاهده على يوتيوب'); });
      head.appendChild(yl);
    }
    yb.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + vid + '?autoplay=1&rel=0&playsinline=1';
      f.title = t('الفيديو الإعلاني'); f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      box.replaceChild(f, yb);
    });
  }

  // ----- year -----
  var y = $('#yr'); if (y) y.textContent = String(new Date().getFullYear());

  // ----- mobile drawer -----
  var side = $('#side'), btn = $('#menuBtn'), scrim = $('#scrim');
  var mq = window.matchMedia('(max-width:1023px)');
  function setOpen(o) {
    if (!side) return;
    side.classList.toggle('open', o);
    if (scrim) scrim.classList.toggle('show', o);
    if (btn) { btn.setAttribute('aria-expanded', o ? 'true' : 'false'); btn.setAttribute('aria-label', t(o ? 'إغلاق القائمة' : 'فتح القائمة')); }
    document.body.style.overflow = o ? 'hidden' : '';
    if (mq.matches) { if (o) { var f = $('a', side); if (f) f.focus(); } else if (btn && document.activeElement && side.contains(document.activeElement)) btn.focus(); }
  }
  if (btn) btn.addEventListener('click', function () { setOpen(!side.classList.contains('open')); });
  if (scrim) scrim.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  $$('.tabs a, .side-foot a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  if (mq.addEventListener) mq.addEventListener('change', function () { setOpen(false); });
  if (side && mq.matches) { side.setAttribute('aria-hidden', 'false'); }

  // ----- active tab while scrolling -----
  var links = $$('.tabs a'), map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  function mark(id) { links.forEach(function (a) { if (a === map[id]) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
  if ('IntersectionObserver' in window) {
    var secs = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    secs.forEach(function (s) { io.observe(s); });
  }

  // ----- language (Arabic <-> English) -----
  var AR_RE = /[؀-ۿ]/, origText = new Map(), origAttr = new Map();
  var ATTRS = ['aria-label', 'alt', 'title'];
  function trText(str) {
    var core = str.trim(); if (!core || !AR_RE.test(core)) return str;
    var lead = str.slice(0, str.indexOf(core)), tail = str.slice(str.indexOf(core) + core.length);
    if (D.exact[core]) return lead + D.exact[core] + tail;
    var out = core; D.frag.forEach(function (f) { out = out.split(f[0]).join(f[1]); });
    return lead + out + tail;
  }
  function skipNode(n) { var p = n.parentElement; return !p || p.closest('script,style,[data-lang-toggle],[data-noi18n]'); }
  function toEnglish() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (skipNode(n) || !AR_RE.test(n.nodeValue)) continue;
      if (!origText.has(n)) origText.set(n, n.nodeValue);
      n.nodeValue = trText(origText.get(n));
    }
    $$('[aria-label],[alt],[title]').forEach(function (e) {
      if (e.closest('[data-lang-toggle]')) return;
      ATTRS.forEach(function (a) {
        var v = e.getAttribute(a); if (v === null) return;
        var rec = origAttr.get(e) || {}; if (!(a in rec)) { if (!AR_RE.test(v)) return; rec[a] = v; origAttr.set(e, rec); }
        e.setAttribute(a, trText(rec[a]));
      });
    });
    metas().forEach(function (m) { if (!m.o) m.o = m.el.getAttribute('content'); m.el.setAttribute('content', trText(m.o)); });
    if (!toEnglish.title) toEnglish.title = document.title;
    document.title = trText(toEnglish.title);
  }
  function toArabic() {
    origText.forEach(function (v, n) { n.nodeValue = v; });
    origAttr.forEach(function (rec, e) { Object.keys(rec).forEach(function (a) { e.setAttribute(a, rec[a]); }); });
    metas().forEach(function (m) { if (m.o) m.el.setAttribute('content', m.o); });
    if (toEnglish.title) document.title = toEnglish.title;
  }
  var metaCache = null;
  function metas() {
    if (!metaCache) metaCache = $$('meta[name="description"],meta[property="og:title"],meta[property="og:description"]').map(function (el) { return { el: el, o: null }; });
    return metaCache;
  }
  function applyLang(l, save) {
    lang = l === 'en' ? 'en' : 'ar';
    var h = document.documentElement;
    h.setAttribute('lang', lang); h.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
    if (lang === 'en') toEnglish(); else toArabic();
    $$('[data-lang-toggle]').forEach(function (b) {
      var sp = $('span', b);
      if (sp) sp.textContent = lang === 'en' ? 'العربية' : 'English'; else b.textContent = lang === 'en' ? 'ع' : 'EN';
      b.setAttribute('aria-label', lang === 'en' ? 'العربية' : 'English');
      b.setAttribute('lang', lang === 'en' ? 'ar' : 'en');
    });
    $$('img[data-en]').forEach(function (im) { if (!im.getAttribute('data-ar')) im.setAttribute('data-ar', im.getAttribute('src')); im.setAttribute('src', lang === 'en' ? im.getAttribute('data-en') : im.getAttribute('data-ar')); });
    showDoc();
    var lb = $('#lmClose'); if (lb) lb.setAttribute('aria-label', t('إغلاق'));
    try { document.dispatchEvent(new Event('ejar-lang')); } catch (e) {}
    if (btn) btn.setAttribute('aria-label', t(side && side.classList.contains('open') ? 'إغلاق القائمة' : 'فتح القائمة'));
    if (save) { try { localStorage.setItem('ejar_site_lang', lang); } catch (e) {} }
  }
  window.EJAR_SITE_API = { setLang: function (l) { applyLang(l, true); } };
  $$('[data-lang-toggle]').forEach(function (b) { b.addEventListener('click', function () { applyLang(lang === 'en' ? 'ar' : 'en', true); }); });
  var want = null;
  try { var q = /[?&]lang=(en|ar)\b/.exec(location.search); if (q) want = q[1]; } catch (e) {}
  if (!want) { try { var sv = localStorage.getItem('ejar_site_lang'); if (sv === 'en' || sv === 'ar') want = sv; } catch (e) {} }
  if (!want) {
    var dl = ''; try { dl = String((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase(); } catch (e) {}
    want = 'ar'; // Arabic is the default for everyone (search engines too). English only by the button, ?lang=en, or a saved choice.
  }
  applyLang(want, false);

  // ----- "Screens" is its own tab: #preview shows only that section; every other tab shows the page again -----
  function route(first) {
    var h = (location.hash || '').slice(1), on = h === 'preview';
    document.body.classList.toggle('view-screens', on);
    if (on) { mark('preview'); window.scrollTo(0, 0); }
    else if (h) { var el = document.getElementById(h); if (el) { if (first) setTimeout(function () { el.scrollIntoView(); }, 0); else el.scrollIntoView(); } }
  }
  window.addEventListener('hashchange', function () { route(false); });
  route(true);
})();


// preview phones: draw each screen at a fixed 400px design width and scale it, so text never hits a browser's minimum font size
(function () {
  var W0 = 400;
  var screens = document.querySelectorAll('.quad .screen:not(.shot)');
  Array.prototype.forEach.call(screens, function (sc) {
    var inner = document.createElement('div');
    inner.className = 'sc-fix';
    while (sc.firstChild) inner.appendChild(sc.firstChild);
    sc.appendChild(inner);
    function fit() {
      var w = sc.clientWidth, h = sc.clientHeight; if (!w || !h) return;
      var k = w / W0;
      inner.style.width = W0 + 'px'; inner.style.height = (h / k) + 'px';
      inner.style.transform = 'scale(' + k + ')';
    }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(sc); else window.addEventListener('resize', fit);
  });
})();
