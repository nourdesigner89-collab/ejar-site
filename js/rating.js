/* Star rating at the top of the page. Reads the live total from /api/rate (a small Cloudflare Worker) and sends the visitor's vote (1-5). A visitor can change the vote later (the server keeps ONE vote per anonymous token and allows only a few changes).
   Nothing is shown until the server answers, so a broken or missing server never shows a fake or empty-looking widget. */
(function () {
  'use strict';
  var box = document.getElementById('rate'); if (!box) return;
  var stars = box.querySelectorAll('.st'), line = document.getElementById('rateLine'), thanks = document.getElementById('rateThanks');
  var KEY = 'ejar_rated', TKEY = 'ejar_rtok', API = '/api/rate', C = window.EJAR_SITE || {}, state = { count: 0, sum: 0 }, mine = 0, busy = false;
  var wa = String(C.whatsapp || '').replace(/\D/g, ''), em = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(C.email || '') ? C.email : '';
  var tok = ''; try { tok = localStorage.getItem(TKEY) || ''; if (!/^[0-9a-f]{32}$/.test(tok)) tok = ''; } catch (e) {}
  try { mine = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) {}
  if (mine && !tok) { mine = 0; try { localStorage.removeItem(KEY); } catch (e) {} }   // an old vote without a token cannot be changed: start clean
  function newTok() { var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  var en = function () { return document.documentElement.lang === 'en'; };
  function paint(n) { for (var i = 0; i < stars.length; i++) stars[i].classList.toggle('on', i < n); }
  function text() {
    line.textContent = '';
    if (!state.count) line.appendChild(document.createTextNode(en() ? 'No ratings yet. Be the first to rate us' : 'لا تقييمات بعد. كن أول من يقيّمنا'));
    else {
      var b2 = document.createElement('b'); b2.textContent = (state.sum / state.count).toFixed(1); line.appendChild(b2);
      var d = document.createElement('span'); d.className = 'dim'; d.textContent = en() ? ' out of 5 · ' + state.count + (state.count === 1 ? ' rating' : ' ratings') : ' من 5 · ' + state.count + ' تقييمًا'; line.appendChild(d);
    }
    if (mine) {
      var m2 = document.createElement('span'); m2.className = 'dim'; m2.style.display = 'block';
      m2.textContent = (en() ? 'Your rating: ' : 'تقييمك: ') + mine + ' / 5 · ' + (en() ? 'tap another star to change it' : 'اضغط نجمة أخرى لتعديله');
      line.appendChild(m2);
    }
  }
  function note(n) {
    var msg = (en() ? 'Hello, I rated EjarRent ' : 'مرحبًا، قيّمت EjarRent بـ ') + n + (en() ? ' stars. My note: ' : ' نجوم. ملاحظتي: ');
    var w = document.getElementById('rateWa'), m = document.getElementById('rateMail');
    if (w && wa) { w.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg); w.target = '_blank'; w.rel = 'noopener noreferrer'; w.hidden = false; }
    if (m && em) { m.href = 'mailto:' + em + '?subject=' + encodeURIComponent('EjarRent') + '&body=' + encodeURIComponent(msg); m.hidden = false; }
    thanks.hidden = false;
  }
  function show(s) {
    state = { count: Math.max(0, Math.floor(+s.count || 0)), sum: Math.max(0, +s.sum || 0) };
    if (mine) { box.classList.add('done'); note(mine); }
    paint(mine || Math.round(state.count ? state.sum / state.count : 0)); text(); box.hidden = false;
  }
  try { new MutationObserver(function () { if (!box.hidden) { text(); if (mine) note(mine); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}
  window.EjarRate = { show: show };   // used by the page itself and by tests
  stars.forEach(function (b) {
    b.addEventListener('mouseenter', function () { paint(+b.dataset.v); });
    b.addEventListener('mouseleave', function () { paint(mine || Math.round(state.count ? state.sum / state.count : 0)); });
    b.addEventListener('click', function () {
      var v = +b.dataset.v; if (v === mine || busy) return; busy = true; paint(v);
      var t = tok || newTok(), prev = mine;
      fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ stars: v, token: t }) })
        .then(function (r) { if (r.status === 429) throw 429; if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { tok = t; mine = v; try { localStorage.setItem(TKEY, tok); localStorage.setItem(KEY, String(v)); } catch (e) {} box.classList.add('done'); note(v); state = { count: Math.max(0, +j.count || 0), sum: Math.max(0, +j.sum || 0) }; text(); paint(v); })
        .catch(function (code) { paint(prev); line.textContent = code === 429 ? (en() ? 'Too many changes. Try again tomorrow' : 'تجاوزت عدد مرات التعديل المسموحة، حاول غدًا') : (en() ? 'Could not send your rating. Try again later' : 'تعذّر إرسال التقييم، حاول لاحقًا'); })
        .then(function () { busy = false; });
    });
  });
  if (window.fetch) fetch(API, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(show).catch(function () {});
})();
