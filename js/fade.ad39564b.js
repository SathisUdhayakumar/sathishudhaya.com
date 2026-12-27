/* Home: soft changes. The page fades when the theme changes, and the work cards glide when a filter is picked.
   The switches themselves are in the main script; this file only wraps their click.
   Older browsers, and people who turn off motion, get the change at once. */
(function () {
  'use strict';
  var doc = document, html = doc.documentElement, top = doc.getElementById('top'), pass = false, turn = 0;
  if (!top || !doc.startViewTransition) return;
  var all = function (q) { return [].slice.call(doc.querySelectorAll(q)); };
  var still = function () { return doc.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  function run(b, name, before, after) {
    var n = ++turn;
    html.classList.remove('th', 'fl');
    html.classList.add(name);
    if (before) before();
    var t = doc.startViewTransition(function () { pass = true; b.click(); pass = false; if (after) after(); });
    var end = function () { if (n !== turn) return; html.classList.remove(name); tag(false); };
    t.ready.catch(function () {});
    return t.finished.then(end, end);
  }
  function hold(e) { e.stopImmediatePropagation(); }

  /* Theme. The pictures of the other theme load first, so none of them blink. */
  var busy = false;
  function pictures(dark) {
    return Promise.all(all('img[data-dark]').filter(function (i) { return i.offsetWidth; }).map(function (i) {
      var p = new Image();
      p.src = dark ? i.dataset.dark : (i.dataset.light || i.getAttribute('src'));
      return p.decode().catch(function () {});
    }));
  }
  all('[data-theme-set]').forEach(function (b) {
    var dark = b.dataset.themeSet === 'dark';
    var changes = function () { return dark !== top.classList.contains('dk'); };
    ['pointerenter', 'focus'].forEach(function (n) { b.addEventListener(n, function () { if (changes() && !still()) pictures(dark); }); });
    b.addEventListener('click', function (e) {
      if (pass || !changes() || still()) return;
      hold(e);
      if (busy) return;
      busy = true;
      Promise.race([pictures(dark), new Promise(function (r) { setTimeout(r, 250); })]).then(function () {
        return run(b, 'th');
      }).then(function () { busy = false; }, function () { busy = false; });
    }, true);
  });

  /* Filter. A card that stays glides to its new place, the others fade. */
  function tag(on) {
    var work = doc.querySelector('.pe-gr'), box = work && work.closest('.pe > *, main > *'), list = all('.pe-gr li, .pe-mr');
    while (box && (box = box.nextElementSibling)) list.push(box);
    list.forEach(function (el, i) {
      var r = on && el.getBoundingClientRect();
      el.style.viewTransitionName = r && r.height && r.bottom > 0 && r.top < innerHeight ? 'work-' + i : '';
    });
  }
  all('.pe-fl button').forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (pass || busy || still() || b.getAttribute('aria-pressed') === 'true') return;
      hold(e);
      var name = function () { tag(true); };
      run(b, 'fl', name, name);
    }, true);
  });
})();
