/* Scroll reveal: blocks below the first screen fade up 16px once as they come into view.
   Only blocks that start off screen get .rv, so nothing is ever hidden without JS or on screen. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.documentElement.classList.contains('cs-open')) return;  // a sheet page: Home sits behind the sheet
  var sel = '.hg .glab, .hg .hero, .quote, .xh, .job, .before, .tm, .tmall, .rtop, .rjob, .rrows > *, .csp .cs-sec, .csp .cs-beyond, .csp .cs-next';
  var els = [].slice.call(document.querySelectorAll(sel)).filter(function (el) {
    return !el.closest('.cs-layer') && el.getBoundingClientRect().top > innerHeight;
  });
  if (!els.length) return;
  // cards in a pair: the second one follows 80 ms later
  els.forEach(function (el) {
    if (el.classList.contains('hero')) {
      var cards = [].slice.call(el.parentNode.querySelectorAll('.hero'));
      el.style.setProperty('--d', (cards.indexOf(el) % 2) * 80 + 'ms');
    }
    el.classList.add('rv');
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  els.forEach(function (el) { io.observe(el); });
})();

/* Count-up: numbers in a results strip count from 0 once, when half the strip is in view (900 ms, ease-out).
   Screen readers get the real text (.sr); the counting copy is aria-hidden. */
(function () {
  var strips = document.querySelectorAll('.cs-stats');
  if (!strips.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function run(strip) {
    var nums = [].slice.call(strip.querySelectorAll('.cu'));
    var t0 = performance.now();
    (function tick(now) {
      var p = Math.min(1, (now - t0) / 900), k = 1 - Math.pow(1 - p, 3);
      nums.forEach(function (n) { n.textContent = Math.round(+n.dataset.to * k); });
      if (p < 1) requestAnimationFrame(tick);
      else nums.forEach(function (n) { n.textContent = n.dataset.to; });
    })(t0);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); run(en.target); } });
  }, { threshold: 0.5 });
  [].forEach.call(strips, function (s) {
    if (s.closest('.cs-layer') && document.documentElement.classList.contains('cs-open')) return;
    // keep each number's final width so the line doesn't shift while counting
    [].forEach.call(s.querySelectorAll('.cu'), function (n) {
      n.style.display = 'inline-block'; n.style.textAlign = 'right';
      n.style.minWidth = n.getBoundingClientRect().width + 'px'; n.textContent = '0';
    });
    io.observe(s);
  });
})();
