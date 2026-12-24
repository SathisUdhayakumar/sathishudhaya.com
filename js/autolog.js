/* AutoLog case study: /autolog/ and /autolog/screens/ */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* First picture: plays once when it comes into view, then rests on the Ready list. */
  var v = $('.w-mv video'), b = $('.w-pl');
  if (v && b) {
    var auto = !reduce, label = function () { b.textContent = !v.paused && !v.ended ? 'Pause' : v.ended ? 'Replay' : 'Play'; };
    var play = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    b.hidden = false; label();
    ['play', 'pause', 'ended'].forEach(function (e) { v.addEventListener(e, label); });
    b.addEventListener('click', function () { auto = false; if (v.paused || v.ended) play(); else v.pause(); });
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (auto && !v.ended) play(); } else if (!v.paused) v.pause();
    }, { threshold: 0.5 }).observe(v);
  }

  /* Enlarged pictures: Escape closes, arrows move between screens. */
  function go(d) {
    var l = $$('.v-list .c4-zi'), i = l.findIndex(function (z) { return z.checked; }); if (i < 0) return false;
    var n = l[(i + d + l.length) % l.length]; l[i].checked = false; n.checked = true; n.focus({ preventScroll: true }); return true;
  }
  $$('[data-go]').forEach(function (x) { x.addEventListener('click', function () { go(+x.dataset.go); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (go(e.key === 'ArrowRight' ? 1 : -1)) e.preventDefault(); return; }
    if (e.key === 'Escape') $$('.c4-zi:checked').forEach(function (z) { z.checked = false; z.focus({ preventScroll: true }); });
  });

  /* Write-up / Screens tabs: note when they stick, and keep the place when switching. */
  var sw = $('[data-sw]'), se = sw && sw.previousElementSibling;
  if (se) {
    new IntersectionObserver(function (es) { var e = es[0]; if (!e.isIntersecting && e.boundingClientRect.top < 0) sw.setAttribute('data-st', ''); else sw.removeAttribute('data-st'); }).observe(se);
    $$('[data-keep]').forEach(function (a) { a.addEventListener('click', function () { try { if (sw.hasAttribute('data-st')) sessionStorage.setItem('autolog-tabs', '1'); } catch (e) {} }); });
    try { if (sessionStorage.getItem('autolog-tabs')) { sessionStorage.removeItem('autolog-tabs'); setTimeout(function () { scrollTo(0, se.getBoundingClientRect().top + scrollY + 1); }, 60); } } catch (e) {}
  }

  /* More work cards play on hover. */
  $$('.cs-card').forEach(function (c) {
    var m = $('video', c); if (!m) return;
    c.addEventListener('mouseenter', function () { if (!reduce) { var p = m.play(); if (p && p.catch) p.catch(function () {}); } });
    c.addEventListener('mouseleave', function () { m.pause(); m.load(); });
  });

  /* Local time in the footer. */
  var hh = $('[data-hh]'), mm = $('[data-mm]');
  function clock() { var t = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).split(':'); if (hh) hh.textContent = t[0]; if (mm) mm.textContent = t[1]; }
  clock(); setInterval(clock, 15000);

  /* The Krane mark turns once on load, and while the pointer is on it. */
  var kr = $('[data-kr]'), P = kr ? $$('.i-ai path', kr) : [], raf = 0, hover = false, Q = Math.PI / 2;
  function draw(th) {
    var c = [0, 1, 2, 3].map(function (k) { var f = th + k * Q; return [96 + 96 * Math.cos(f), 130 + 32 * Math.sin(f), f]; }), n = 0;
    c.forEach(function (a, k) {
      var q = c[(k + 1) % 4], area = (a[0] - 96) * (q[1] - 29) - (q[0] - 96) * (a[1] - 29); if (area <= 1 || n > 2) return;
      var m = Math.min(1, Math.max(0, (Math.cos(a[2] + Math.PI / 4) / 0.7071 + 1) / 2)), x = function (u, w) { return Math.round(u + (w - u) * m); };
      P[n].setAttribute('d', 'M96 29L' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + 'Z'); P[n].setAttribute('fill', 'rgb(' + x(255, 221) + ',' + x(213, 186) + ',' + x(4, 17) + ')'); n++;
    });
    for (; n < 3; n++) P[n].setAttribute('d', 'M0 0');
  }
  function turn() {
    if (raf || reduce || P.length < 3) return;
    var th = 0, last = 0, end = 4 * Q;
    raf = requestAnimationFrame(function step(now) {
      if (!last) last = now; th += Math.min(now - last, 50) * 2 * Math.PI / 4800; last = now; if (hover) end = (Math.floor(th / Q) + 1) * Q;
      if (th >= end && !hover) { draw(0); raf = 0; return; } draw(th); raf = requestAnimationFrame(step);
    });
  }
  if (kr) { kr.addEventListener('mouseenter', function () { hover = true; turn(); }); kr.addEventListener('mouseleave', function () { hover = false; }); turn(); }
})();
