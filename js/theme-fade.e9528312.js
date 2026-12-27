/* Home: the page fades when the theme changes. The switch itself is in the main script.
   The pictures of the other theme load first, so none of them blink.
   Older browsers, and people who turn off motion, get the change at once. */
(function () {
  'use strict';
  var doc = document, html = doc.documentElement, top = doc.getElementById('top'), busy = false, pass = false;
  if (!top || !doc.startViewTransition) return;
  var still = function () { return doc.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  function pictures(dark) {
    var list = [].filter.call(doc.querySelectorAll('img[data-dark]'), function (i) { return i.offsetWidth; });
    return Promise.all(list.map(function (i) {
      var p = new Image();
      p.src = dark ? i.dataset.dark : (i.dataset.light || i.getAttribute('src'));
      return p.decode().catch(function () {});
    }));
  }
  [].forEach.call(doc.querySelectorAll('[data-theme-set]'), function (b) {
    var dark = b.dataset.themeSet === 'dark';
    var changes = function () { return dark !== top.classList.contains('dk'); };
    ['pointerenter', 'focus'].forEach(function (n) { b.addEventListener(n, function () { if (changes() && !still()) pictures(dark); }); });
    b.addEventListener('click', function (e) {
      if (pass || !changes() || still()) return;
      e.stopImmediatePropagation();
      if (busy) return;
      busy = true;
      var done = function () { busy = false; html.classList.remove('th'); };
      Promise.race([pictures(dark), new Promise(function (r) { setTimeout(r, 250); })]).then(function () {
        html.classList.add('th');
        doc.startViewTransition(function () { pass = true; b.click(); pass = false; }).finished.then(done, done);
      });
    }, true);
  });
})();
