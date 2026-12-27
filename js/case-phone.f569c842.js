/* Case studies on phones */
(function () {
  /* No mouse, so a tap must not play the hover sound */
  if (window.matchMedia && matchMedia('(hover: none)').matches) addEventListener('mouseenter', function (e) { e.stopImmediatePropagation(); }, true);
  /* The tabs start to glide just before the bar reaches the top */
  var bar = document.querySelector('.v-wrap .v-sw'), mark = bar && bar.previousElementSibling;
  if (!mark || !window.IntersectionObserver) return;
  new IntersectionObserver(function (es) {
    var e = es[es.length - 1];
    if (!e.isIntersecting && e.boundingClientRect.top <= 64) bar.setAttribute('data-near', ''); else bar.removeAttribute('data-near');
  }, { rootMargin: '-64px 0px 0px 0px' }).observe(mark);
})();
