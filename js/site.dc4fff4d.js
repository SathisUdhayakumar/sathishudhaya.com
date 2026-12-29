/* Shared by every page: theme, sounds, card videos, clock, email copy, case study tabs and zoom. */
(function () {
  'use strict';
  var doc = document, root = doc.getElementById('top'), EMAIL = 'sathisjun1@gmail.com';
  if (!root) return;
  var $ = function (q, el) { return (el || doc).querySelector(q); };
  var $$ = function (q, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(q)); };
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var mq = function (q) { return window.matchMedia ? matchMedia(q).matches : false; };
  var reduce = function () { return mq('(prefers-reduced-motion: reduce)'); };

  /* Sounds. They start only after the visitor has clicked something, as browsers require. */
  var ac, master, soundOn = get('pe-sound') !== 'off', win = /Windows/.test(navigator.userAgent);
  function tone(f0, f1, at, len, peak, out) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, at);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, at + len);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + (len < 0.05 ? 0.001 : 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g); g.connect(out || ac.destination); o.start(at); o.stop(at + len + 0.02);
  }
  function sound(kind, force) {
    if (!soundOn && !force) return;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C || (kind === 'tick' && !ac)) return;
      ac = ac || new C();
      if (ac.state === 'suspended') { if (kind === 'tick') return; ac.resume(); }
      var t = ac.currentTime + (win ? 0.03 : 0.01); /* a small head start, so a late computer does not cut the sound */
      if (kind === 'tick') {
        if (!master) { master = ac.createGain(); master.gain.value = 0.49; master.connect(ac.destination); }
        var f = 1500 + (Math.random() - 0.5) * 80; tone(f, f * 0.9333, t, win ? 0.07 : 0.035, win ? 0.2 : 0.085, master);
      } else if (kind === 'dark') tone(880, 440, t, 0.16, 0.112);
      else if (kind === 'light') tone(440, 880, t, 0.16, 0.112);
      else if (kind === 'up') { tone(660, 660, t, 0.07, 0.112); tone(990, 990, t + 0.07, 0.09, 0.112); }
      else if (kind === 'down') { tone(990, 990, t, 0.07, 0.112); tone(660, 660, t + 0.07, 0.09, 0.112); }
    } catch (e) {}
  }
  /* Every press wakes the sound, as some browsers start it paused. */
  function wake() {
    if (!soundOn) return;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!ac && C) ac = new C();
      if (ac && ac.state !== 'running') { var p = ac.resume(); if (p && p.catch) p.catch(function () {}); }
    } catch (e) {}
  }
  ['pointerdown', 'click', 'keydown'].forEach(function (n) { addEventListener(n, wake, { passive: true, capture: true }); });
  $$('[data-tick]').forEach(function (el) { el.addEventListener('mouseenter', function () { sound('tick'); }); });

  /* Theme. The first paint is set by a small script in each page; this is the switch on Home. */
  function theme(dark) {
    doc.documentElement.dataset.theme = dark ? 'dark' : 'light';
    root.classList.toggle('dk', dark);
    $$('[data-dark]').forEach(function (el) {
      var k = el.hasAttribute('href') ? 'href' : 'src';
      if (!el.dataset.light) el.dataset.light = el.getAttribute(k);
      el.setAttribute(k, dark ? el.dataset.dark : el.dataset.light);
      if (el.tagName === 'VIDEO') { el.style.opacity = ''; el.load(); }
    });
    $$('[data-theme-set]').forEach(function (b) {
      var on = (b.dataset.themeSet === 'dark') === dark;
      b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
    });
  }
  var isDark = function () { return root.classList.contains('dk'); };
  $$('[data-theme-set]').forEach(function (b) {
    var d = b.dataset.themeSet === 'dark', on = d === isDark();
    b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
    b.addEventListener('click', function () { if (d !== isDark()) { sound(d ? 'dark' : 'light'); set('pe-theme', d ? 'dark' : 'light'); theme(d); } });
  });
  addEventListener('storage', function (e) { if (e.key === 'pe-theme') theme(e.newValue === 'dark'); });
  addEventListener('pageshow', function (e) { if (e.persisted && (get('pe-theme') === 'dark') !== isDark()) theme(!isDark()); });

  var snd = $('[data-sound]');
  if (snd) {
    var paint = function () { snd.setAttribute('aria-pressed', soundOn); snd.children[0].style.display = soundOn ? '' : 'none'; snd.children[1].style.display = soundOn ? 'none' : ''; };
    paint();
    snd.addEventListener('click', function () { soundOn = !soundOn; set('pe-sound', soundOn ? 'on' : 'off'); sound(soundOn ? 'up' : 'down', true); paint(); });
  }

  /* Card videos: play on hover, or when the card is in the middle of a touch screen. */
  function play(v) {
    if (!v || reduce()) return;
    v.muted = true; v.disablePictureInPicture = true;
    v.onplaying = function () { v.style.opacity = 1; };
    v.onpause = v.onemptied = function () { v.style.opacity = ''; };
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  function stop(v) { if (v) { v.pause(); try { v.load(); } catch (e) {} } }
  $$('[data-play]').forEach(function (el) {
    el.addEventListener('mouseenter', function () { if (!mq('(hover: none)')) play($('video', el)); });
    el.addEventListener('mouseleave', function () { if (!mq('(hover: none)')) stop($('video', el)); });
  });
  var work = $('.pe-gr');
  if (work && !reduce()) {
    if (mq('(hover: none)')) {
      var on = [], wait = 0;
      var pick = function () {
        wait = 0; var mid = innerHeight / 2, near = innerHeight * 0.3, all = [];
        $$('li', work).forEach(function (li) {
          var v = $('video', li); if (!v || li.getAttribute('aria-hidden') === 'true') return;
          var r = v.getBoundingClientRect(); if (!r.height) return;
          var d = Math.abs(r.top + r.height / 2 - mid); all.push([v, d]); if (d < near) near = d;
        });
        var now = all.filter(function (x) { return x[1] < near + 2 && x[1] < innerHeight * 0.3; }).map(function (x) { return x[0]; });
        on.forEach(function (v) { if (now.indexOf(v) < 0) stop(v); });
        now.forEach(function (v) { if (on.indexOf(v) < 0 || v.paused) play(v); });
        on = now;
      };
      var ask = function () { if (!wait) wait = requestAnimationFrame(pick); };
      addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
      doc.addEventListener('click', function () { setTimeout(ask, 300); }); setTimeout(ask, 600);
    } else if (!(navigator.connection && navigator.connection.saveData)) {
      /* load the videos of cards on screen before the pointer gets there */
      var w = 0, warm = function () { w = 0; $$('video', work).forEach(function (v) { var r = v.getBoundingClientRect(); if (v.preload !== 'auto' && r.height && r.bottom > 0 && r.top < innerHeight) v.preload = 'auto'; }); };
      var soon = function () { if (!w) w = setTimeout(warm, 200); };
      addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); doc.addEventListener('click', soon); addEventListener('load', soon);
    }
  }

  /* Home: work filter and "Show more" */
  var pills = $$('.pe-fl button'), more = $('.pe-mr'), items = work ? $$('li', work) : [], cat = 'All', open = false;
  function list() {
    var peek = cat === 'All' && !open;
    items.forEach(function (li, i) {
      var pk = peek && (i === 4 || i === 5);
      li.hidden = peek ? i > 5 : (cat !== 'All' && li.dataset.cat !== cat);
      li.classList.toggle('pk', pk); li.inert = pk;
      if (pk) li.setAttribute('aria-hidden', 'true'); else li.removeAttribute('aria-hidden');
    });
    if (more) more.hidden = !peek;
    pills.forEach(function (b) { var y = b.dataset.cat === cat; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
  }
  if (work) {
    pills.forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.cat !== cat) { sound('tick'); cat = b.dataset.cat; list(); } }); });
    $('button', more).addEventListener('click', function () { sound('tick'); open = true; list(); var a = $('a', items[4]); if (a) a.focus({ preventScroll: true }); });
  }

  /* Email links open the mail app and copy the address too. The words change for 2 seconds. */
  var say = $('[data-say]'), talk = $('[data-mail="talk"]'), btn = $('[data-mail="btn"]'), timer;
  function said(k) {
    if (btn) { btn.children[0].className = k === 'btn' ? 'off' : ''; btn.children[1].className = k === 'btn' ? '' : 'off'; }
    if (talk) talk.textContent = k === 'talk' ? 'Email copied' : 'Let’s talk.';
    if (say) say.textContent = k ? 'Email address copied' : '';
  }
  function copy(k) {
    var ok = function () { clearTimeout(timer); said(k); timer = setTimeout(said, 2000); };
    var old = function () {
      var t = doc.createElement('textarea'), r = false; t.value = EMAIL; t.setAttribute('readonly', '');
      t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; doc.body.appendChild(t); t.select();
      try { r = doc.execCommand('copy'); } catch (e) {} t.remove(); if (r) ok();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(EMAIL).then(ok, old); else old();
  }
  [btn, talk].forEach(function (a) { if (a) a.addEventListener('click', function () { copy(a.dataset.mail); }); });

  /* Coimbatore time in the footer */
  var hh = $('[data-hh]'), mm = $('[data-mm]');
  function clock() {
    try { var t = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).split(':'); hh.textContent = t[0]; mm.textContent = t[1]; } catch (e) {}
  }
  if (hh) { clock(); setInterval(clock, 15000); }

  /* Case studies: open pictures. Arrow keys move, Esc closes. */
  function go(d) {
    var l = $$('.v-list .c4-zi'), i = l.findIndex(function (z) { return z.checked; }); if (i < 0) return false;
    var n = l[(i + d + l.length) % l.length]; l[i].checked = false; n.checked = true; n.focus({ preventScroll: true }); return true;
  }
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (go(e.key === 'ArrowRight' ? 1 : -1)) e.preventDefault(); return; }
    if (e.key === 'Escape') $$('.c4-zi:checked').forEach(function (z) { z.checked = false; z.focus({ preventScroll: true }); });
  });
  $$('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.go); }); });

  /* Case studies: tabs stay on top, and the next tab opens at the same place */
  var tabs = $('[data-tabs]'), mark = tabs && tabs.previousElementSibling;
  if (mark && window.IntersectionObserver) {
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      if (!e.isIntersecting && e.boundingClientRect.top < 0) tabs.setAttribute('data-st', ''); else tabs.removeAttribute('data-st');
    }).observe(mark);
    try { if (sessionStorage.getItem('cs-tabs')) { sessionStorage.removeItem('cs-tabs'); setTimeout(function () { scrollTo(0, mark.getBoundingClientRect().top + scrollY + 1); }, 60); } } catch (e) {}
  }
  $$('[data-keep]').forEach(function (a) { a.addEventListener('click', function () { sound('up'); try { if (tabs && tabs.hasAttribute('data-st')) sessionStorage.setItem('cs-tabs', '1'); } catch (e) {} }); });

  /* AutoLog: the Krane logo turns once, and again on hover */
  var kr = $('[data-kr]'), raf = 0, over = false;
  function draw(th) {
    var p = $$('.i-ai path', kr), n = 0; if (p.length < 3) return;
    var c = [0, 1, 2, 3].map(function (k) { var f = th + k * Math.PI / 2; return [96 + 96 * Math.cos(f), 130 + 32 * Math.sin(f), f]; });
    c.forEach(function (a, k) {
      var b = c[(k + 1) % 4], area = (a[0] - 96) * (b[1] - 29) - (b[0] - 96) * (a[1] - 29); if (area <= 1 || n > 2) return;
      var m = Math.min(1, Math.max(0, (Math.cos(a[2] + Math.PI / 4) / 0.7071 + 1) / 2)), x = function (u, v) { return Math.round(u + (v - u) * m); };
      p[n].setAttribute('d', 'M96 29L' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + 'Z');
      p[n].setAttribute('fill', 'rgb(' + x(255, 221) + ',' + x(213, 186) + ',' + x(4, 17) + ')'); n++;
    });
    for (; n < 3; n++) p[n].setAttribute('d', 'M0 0');
  }
  function turn() {
    if (raf || reduce()) return;
    var Q = Math.PI / 2, th = 0, last = 0, end = 4 * Q;
    var step = function (now) {
      if (!last) last = now; th += Math.min(now - last, 50) * 2 * Math.PI / 4800; last = now;
      if (over) end = (Math.floor(th / Q) + 1) * Q;
      if (th >= end && !over) { draw(0); raf = 0; return; }
      draw(th); raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  if (kr) { turn(); kr.addEventListener('mouseenter', function () { over = true; turn(); }); kr.addEventListener('mouseleave', function () { over = false; }); }

  /* Design system: the small live components */
  function lib(e) {
    var t = e.target, b = t.closest && t.closest('[data-a]'), a = b && b.dataset.a;
    if (e.type === 'input') {
      if (t.closest('.lth')) $$('.ltr input', t.closest('.ltb')).forEach(function (x) { x.checked = t.checked; });
      if (t.type === 'range') { t.style.setProperty('--v', t.value + '%'); $('output', t.parentNode).textContent = t.value + '%'; }
      return;
    }
    if (!a) return;
    var l, n;
    if (a === 'plus' || a === 'minus') { var i = $('input', b.parentNode); i.value = Math.max(0, (parseInt(i.value, 10) || 0) + (a === 'plus' ? 1 : -1)); }
    else if (a === 'close') b.closest('details').open = false;
    else if (a === 'next' || a === 'prev') { l = $$('input', b.parentNode); n = l.findIndex(function (x) { return x.checked; }) + (a === 'next' ? 1 : -1); if (l[n]) l[n].checked = true; }
    else if (a === 'step') {
      var r = b.parentNode, s = ['Choose file', 'Match columns', 'Check rows', 'Finish']; l = $$('.lst-b i', r);
      var k = l.filter(function (x) { return x.classList.contains('lon'); }).length % 4 + 1;
      l.forEach(function (x, j) { x.classList.toggle('lon', j < k); });
      $('p', r).lastChild.textContent = s[k - 1]; $('em', r).textContent = 'Step ' + k + ' of 4'; b.textContent = k === 4 ? 'Start again' : 'Next step';
    }
  }
  $$('[data-lib]').forEach(function (el) { el.addEventListener('click', lib); el.addEventListener('input', lib); });

  /* While a picture is open: the page behind stays still, and the Tab key stays on the picture */
  var hold = doc.createElement('style');
  hold.textContent = '@media (min-width:561px){html:has(.c4-zi:checked){overflow:hidden;scrollbar-gutter:stable}}.c4-zi:focus-visible~.c4-lb .w-x{outline:2px solid var(--ink);outline-offset:2px}';
  doc.head.appendChild(hold);
  doc.addEventListener('keydown', function (e) {
    var z = e.key === 'Tab' && $('.c4-zi:checked');
    if (!z) return;
    var l = [z].concat($$('.c4-lb button', z.parentElement).filter(function (b) { return b.offsetWidth; }));
    e.preventDefault();
    l[(Math.max(0, l.indexOf(doc.activeElement)) + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus({ preventScroll: true });
  });
})();
