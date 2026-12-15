/* Home: mark the work group on screen in the sidebar list and the phone tabs. */
(function () {
  var groups = [].slice.call(document.querySelectorAll('.group'));
  var links = [].slice.call(document.querySelectorAll('[data-spy]'));
  var tabs = document.querySelector('.tabs-in');
  if (!groups.length || !('IntersectionObserver' in window)) return;
  var current = null;
  function set(id) {
    if (id === current) return;
    current = id;
    links.forEach(function (a) {
      if (a.getAttribute('data-spy') === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    // keep the active phone tab in view, without moving the page
    if (tabs && tabs.offsetParent) {
      var t = tabs.querySelector('[data-spy="' + id + '"]');
      if (t) tabs.scrollTo({ left: t.offsetLeft - 24, behavior: 'smooth' });
    }
  }
  function pick() {
    // the last group whose top has passed a line 35% down the screen
    var line = window.innerHeight * 0.35, id = groups[0].id;
    groups.forEach(function (g) { if (g.getBoundingClientRect().top <= line) id = g.id; });
    // at the very bottom, the last group wins
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) id = groups[groups.length - 1].id;
    set(id);
  }
  var io = new IntersectionObserver(pick, { rootMargin: '0px', threshold: [0, 0.25, 0.5, 0.75, 1] });
  groups.forEach(function (g) { io.observe(g); });
  window.addEventListener('scroll', pick, { passive: true });
  pick();
})();

/* Theme button and menu (Auto · Light · Dark). The theme itself is set in the page head. */
(function () {
  var T = window.siteTheme, btn = document.querySelector('.tbtn'), menu = document.getElementById('tmenu');
  if (!T || !btn || !menu) return;
  var items = [].slice.call(menu.querySelectorAll('[role=menuitemradio]'));
  var names = { auto: 'Auto', light: 'Light', dark: 'Dark' };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function sync() {
    var p = T.pref();
    btn.setAttribute('aria-label', 'Theme: ' + names[p]);
    items.forEach(function (b) { b.setAttribute('aria-checked', b.getAttribute('data-p') === p ? 'true' : 'false'); });
  }
  function change(fn) {
    var h = document.documentElement, before = h.dataset.theme;
    if (!reduce.matches) h.classList.add('fade');
    fn();
    if (h.dataset.theme === before) { h.classList.remove('fade'); return; }
    setTimeout(function () { h.classList.remove('fade'); }, 220);
  }
  function open() {
    menu.hidden = false; btn.setAttribute('aria-expanded', 'true');
    var on = menu.querySelector('[aria-checked=true]') || items[0]; on.focus();
    document.addEventListener('pointerdown', outside, true);
  }
  function close(back) {
    if (menu.hidden) return;
    menu.hidden = true; btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', outside, true);
    if (back) btn.focus();
  }
  function outside(e) { if (!menu.contains(e.target) && !btn.contains(e.target)) close(false); }
  btn.addEventListener('click', function () { menu.hidden ? open() : close(true); });
  btn.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
  });
  items.forEach(function (b, i) {
    b.addEventListener('click', function () {
      change(function () { T.set(b.getAttribute('data-p')); });
      sync(); close(true);
    });
    b.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowDown') n = items[(i + 1) % items.length];
      else if (e.key === 'ArrowUp') n = items[(i - 1 + items.length) % items.length];
      else if (e.key === 'Home') n = items[0];
      else if (e.key === 'End') n = items[items.length - 1];
      else if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      else if (e.key === 'Tab') { close(false); return; }
      if (n) { e.preventDefault(); n.focus(); }
    });
  });
  sync();
  // Auto: re-check every minute so the page turns dark at sunset while open
  setInterval(function () { if (T.pref() === 'auto') change(T.apply); }, 60000);
  // Another tab changed the theme
  window.addEventListener('storage', function (e) { if (e.key === 'wb-theme') { change(T.apply); sync(); } });
})();

/* Sathish's local time (always India), updated on the minute. */
(function () {
  var el = document.querySelector('.clock-t');
  if (!el) return;
  var f;
  try { f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }); } catch (e) { return; }
  function tick() {
    el.textContent = f.format(new Date());
    setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  }
  tick();
})();
