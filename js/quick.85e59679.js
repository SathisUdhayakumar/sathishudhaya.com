/* Makes the case studies open faster.
   1. On a case study, the first pictures load alone. The others follow in order, before the reader reaches them.
   2. On Home, the first pictures of each project load quietly once Home is ready.
   3. Pointing at a link to another page fetches that page before the click. */
(function () {
  'use strict';
  var doc = document, net = navigator.connection || {}, light = net.saveData || /2g/.test(net.effectiveType || ''), got = {};
  var list = function (q) { return [].slice.call(doc.querySelectorAll(q)); };

  /* 1 */
  function pictures() {
    var first = list('.cs img[fetchpriority="high"]'), going = false;
    var rest = list('.cs img[loading="lazy"]').filter(function (i) { return !i.closest('.c4-lb'); });
    function next() {
      var i = rest.shift();
      if (!i) return;
      if (i.complete && i.naturalWidth) return next();
      i.addEventListener('load', next, { once: true });
      i.addEventListener('error', next, { once: true });
      i.loading = 'eager';
    }
    function follow() { if (going) return; going = true; next(); next(); next(); next(); }
    if (!rest.length) return;
    var wait = first.filter(function (i) { return !i.complete; }), n = wait.length;
    var one = function () { if (!--n) follow(); };
    if (!n) follow();
    wait.forEach(function (i) { i.addEventListener('load', one, { once: true }); i.addEventListener('error', one, { once: true }); });
    setTimeout(follow, 4000);
  }
  pictures();
  doc.addEventListener('cs-tab', pictures);

  /* The write-up and Screens tabs keep the reader's place, so they change without a fade */
  var tab = false;
  doc.addEventListener('click', function (e) { tab = !!(e.target.closest && e.target.closest('[data-keep]')); }, true);
  addEventListener('pageswap', function (e) { if (tab && e.viewTransition) e.viewTransition.skipTransition(); });

  if (light || !window.fetch) return;
  function page(a) { return a && !a.hasAttribute('data-keep') && a.origin === location.origin && /\/$/.test(a.pathname) && a.pathname !== location.pathname ? a.pathname : ''; }
  function ready(path) {
    if (!path || got[path]) return got[path] || Promise.resolve();
    return (got[path] = fetch(path).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      return Promise.all((t.match(/<img[^>]*fetchpriority="high"[^>]*>/g) || []).slice(0, 2).map(function (m) {
        var s = /src="(\/media\/[^"]+)"/.exec(m);
        return s && new Promise(function (done) { var p = new Image(); p.onload = p.onerror = done; p.src = s[1]; });
      }));
    }).catch(function () {}));
  }

  /* 3 */
  ['pointerover', 'pointerdown', 'focusin'].forEach(function (n) {
    doc.addEventListener(n, function (e) { ready(page(e.target.closest && e.target.closest('a[href]'))); }, { passive: true });
  });

  /* 2 */
  function quiet() {
    var all = list('.pe-gr a[href]').map(page).filter(Boolean);
    (function step() { var p = all.shift(); if (p) ready(p).then(step); })();
  }
  if (doc.querySelector('.pe-gr')) {
    if (doc.readyState === 'complete') setTimeout(quiet, 500); else addEventListener('load', function () { setTimeout(quiet, 500); });
  }
})();
