/* Case study sheet: a card with data-sheet opens its case study over Home.
   The case study's own page (e.g. /autolog/) is Home with the sheet already open,
   so a shared link, a reload and no-JS all show the same thing. */
(function () {
  var root = document.documentElement;
  var wrap = document.querySelector('.wrap');
  var homeTitle = 'Sathish Udhayakumar · Senior Product Designer';
  var cache = {};
  var opener = null;      // the card that opened the sheet, for returning focus
  var pushed = false;     // did we add a history entry (so close = back)?
  var scrollY = 0;

  function layer() { return document.getElementById('cs-layer'); }

  function show(el) {
    scrollY = window.scrollY;
    root.classList.add('cs-open');
    if (wrap) wrap.inert = true;
    el.scrollTop = 0;
    document.title = el.getAttribute('data-title') || document.title;
    var sheet = el.querySelector('.cs-sheet');
    if (sheet) sheet.focus({ preventScroll: true });
  }

  function hide() {
    var el = layer();
    if (!el) return;
    el.remove();
    root.classList.remove('cs-open');
    if (wrap) wrap.inert = false;
    document.title = homeTitle;
    window.scrollTo(0, scrollY);
    if (opener) { opener.focus({ preventScroll: true }); opener = null; }
  }

  function load(href) {
    if (cache[href]) return Promise.resolve(cache[href]);
    return fetch(href, { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (t) {
      var doc = new DOMParser().parseFromString(t, 'text/html');
      var el = doc.getElementById('cs-layer');
      if (!el) throw new Error('no sheet');
      cache[href] = el;
      return el;
    });
  }

  function open(href, push) {
    return load(href).then(function (tpl) {
      var old = layer(); if (old) old.remove();
      var el = document.importNode(tpl, true);
      document.body.appendChild(el);
      show(el);
      if (push) { history.pushState({ cs: href }, '', href); pushed = true; }
    });
  }

  function close() {
    if (!layer()) return;
    if (pushed) { history.back(); return; }   // popstate does the rest
    history.pushState({}, '', '/');           // opened from a direct link: go to Home
    hide();
  }

  // open from a Home card (plain clicks only; new-tab clicks keep working)
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-sheet]');
    if (a && !ev.defaultPrevented && ev.button === 0 && !(ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey)) {
      ev.preventDefault();
      opener = a;
      open(a.getAttribute('href'), true).catch(function () { location.href = a.href; });
      return;
    }
    var el = layer();
    if (!el) return;
    if (ev.target.closest('[data-cs-close]')) { ev.preventDefault(); close(); return; }
    // a click outside the sheet (on the dimmed Home) closes it
    if (!ev.target.closest('.cs-sheet')) close();
  });

  // Android / iOS switch in the mobile case studies: swaps every picture that has an iOS version
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-os-set]');
    if (!b) return;
    var art = b.closest('[data-os]');
    if (!art) return;
    art.setAttribute('data-os', b.getAttribute('data-os-set'));
    b.parentNode.querySelectorAll('[data-os-set]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && layer()) { ev.preventDefault(); close(); }
  });

  window.addEventListener('popstate', function () {
    var path = location.pathname;
    var a = document.querySelector('a[data-sheet][href="' + path + '"]');
    if (a) { pushed = false; open(path, false).catch(function () { location.reload(); }); }
    else { pushed = false; hide(); }
  });

  // loaded straight on a case study URL: the sheet is already in the page
  var first = layer();
  if (first) {
    var card = document.querySelector('a[data-sheet][href="' + location.pathname + '"]');
    if (card) opener = card;
    cache[location.pathname] = first.cloneNode(true);
    show(first);
  }
})();
