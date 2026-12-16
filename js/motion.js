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
  // cards in a pair: the second one follows 60 ms later
  els.forEach(function (el) {
    if (el.classList.contains('hero')) {
      var cards = [].slice.call(el.parentNode.querySelectorAll('.hero'));
      el.style.setProperty('--d', (cards.indexOf(el) % 2) * 60 + 'ms');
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
