/* Case studies: Write-up and Screens change in place. The line slides across, the content fades, and the title and tabs stay still.
   The other tab is fetched ahead of time, so the change does not wait for the network.
   If anything is missing, the link simply opens the page as before. */
(function () {
  'use strict';
  var doc = document, html = doc.documentElement, top = doc.getElementById('top'), nav = doc.querySelector('.v-wrap .v-sw');
  if (!top || !nav || !window.fetch || !history.pushState) return;
  var links = [].slice.call(nav.querySelectorAll('a[data-keep]')), sheet = doc.head.querySelector('style'), here = location.pathname, turn = 0;
  var pages = {}, wait = {}, lib = nav.parentNode.querySelector('[data-lib]');
  if (links.length !== 2 || !sheet || !nav.nextElementSibling) return;
  pages[here] = { node: nav.nextElementSibling, css: sheet.textContent, title: doc.title, on: top.classList.contains('v-on') };

  /* The line under the open tab is its own element, so it can slide */
  var line = doc.createElement('i');
  line.className = 'v-ln';
  function mark(path) {
    links.forEach(function (a) {
      var on = a.pathname === path;
      a.classList.toggle('on', on);
      if (on) { a.setAttribute('aria-current', 'page'); a.appendChild(line); } else a.removeAttribute('aria-current');
    });
  }
  mark(here);

  function load(path) {
    if (pages[path]) return Promise.resolve(pages[path]);
    return wait[path] || (wait[path] = fetch(path).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), n = d.querySelector('.v-wrap .v-sw'), node = n && n.nextElementSibling, css = d.head.querySelector('style');
      if (!node || !css) throw 0;
      node.setAttribute('data-in', '');
      /* the first pictures, ready before the tab opens */
      var pics = [].slice.call(node.querySelectorAll('img[fetchpriority="high"]')).map(function (i) { var p = new Image(); p.src = i.getAttribute('src'); return p.decode().catch(function () {}); });
      return (pages[path] = { node: node, css: css.textContent, title: d.title, on: d.getElementById('top').classList.contains('v-on'), pics: Promise.all(pics) });
    }).catch(function (e) { delete wait[path]; throw e; }));
  }

  /* The live components of the Design system keep their one listener, so its element moves between the tabs */
  function leave(p) {
    if (!lib || !p.node.contains(lib)) return;
    var h = lib.cloneNode(false);
    while (lib.firstChild) h.appendChild(lib.firstChild);
    lib.replaceWith(h); p.lib = h;
  }
  function enter(p) {
    var h = lib && (p.lib || p.node.querySelector('[data-lib]'));
    if (!h || h === lib) return;
    lib.className = h.className; lib.style.cssText = h.style.cssText;
    while (h.firstChild) lib.appendChild(h.firstChild);
    h.replaceWith(lib);
  }

  function put(path, push) {
    var p = pages[path], old = pages[here], stuck = nav.hasAttribute('data-st'), start = nav.previousElementSibling;
    [].forEach.call(old.node.querySelectorAll('.c4-zi:checked'), function (z) { z.checked = false; });
    leave(old); enter(p);
    if (sheet.textContent !== p.css) sheet.textContent = p.css;
    top.classList.toggle('v-on', p.on);
    if (top.classList.contains('dk')) [].forEach.call(p.node.querySelectorAll('[data-dark]'), function (e) {
      var k = e.hasAttribute('href') ? 'href' : 'src';
      if (!e.dataset.light) { e.dataset.light = e.getAttribute(k); e.setAttribute(k, e.dataset.dark); }
    });
    old.node.replaceWith(p.node);
    here = path; mark(path); doc.title = p.title;
    if (push) history.pushState({}, '', path);
    if (stuck && start) scrollTo(0, start.getBoundingClientRect().top + scrollY + 1);
    doc.dispatchEvent(new Event('cs-tab'));
  }
  function show(path, push) {
    var n = ++turn;
    if (!doc.startViewTransition || doc.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return put(path, push);
    html.classList.add('tb');
    var end = function () { if (n === turn) html.classList.remove('tb'); };
    var t = doc.startViewTransition(function () { if (path !== here) put(path, push); });
    t.ready.catch(function () {});
    t.finished.then(end, end);
  }
  function soon(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  doc.addEventListener('click', function (e) {
    var go = e.target.closest && e.target.closest('[data-in] [data-go]');
    if (go) { doc.dispatchEvent(new KeyboardEvent('keydown', { key: +go.dataset.go > 0 ? 'ArrowRight' : 'ArrowLeft' })); return; }
    var a = e.target.closest && e.target.closest('a[data-keep]');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var path = a.pathname;
    if (!links.some(function (l) { return l.pathname === path; })) return;
    e.preventDefault();
    if (path === here) { try { sessionStorage.removeItem('cs-tabs'); } catch (x) {} return; }
    load(path).then(function (p) { return Promise.race([p.pics, soon(250)]); }).then(function () {
      try { sessionStorage.removeItem('cs-tabs'); } catch (x) {}
      show(path, true);
    }, function () { location.href = path; });
  });
  addEventListener('popstate', function () {
    var path = location.pathname;
    if (path === here) return;
    if (pages[path]) show(path, false); else location.reload();
  });

  /* Fetch the other tab once this one is ready, or when the pointer reaches it */
  links.forEach(function (a) {
    if (a.pathname === here) return;
    var get = function () { load(a.pathname).catch(function () {}); };
    a.addEventListener('pointerenter', get); a.addEventListener('focus', get);
    var net = navigator.connection || {};
    if (net.saveData) return;
    if (doc.readyState === 'complete') setTimeout(get, 1200); else addEventListener('load', function () { setTimeout(get, 1200); });
  });
})();
