(function () {
  var u = String((window.EJAR_SITE || {}).apkUrl || '').trim();
  if (!(/^https:\/\/[^\s]+$/i.test(u) || /^\/(?!\/)[^\s]*$/.test(u))) u = '/';
  var a = document.getElementById('go'); if (a) a.setAttribute('href', u);
  location.replace(u);
})();
