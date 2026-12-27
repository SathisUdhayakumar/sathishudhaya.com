/* Case studies on phones */
(function () {
  /* No mouse, so a tap must not play the hover sound */
  if (window.matchMedia && matchMedia('(hover: none)').matches) addEventListener('mouseenter', function (e) { e.stopImmediatePropagation(); }, true);
  /* Enlarge opens at the part that was tapped, not at the far left */
  function aim() {
    var z = document.querySelector('.c4-zi:checked'), f = z && z.parentElement, th = f && f.querySelector(':is(.w-z,.p-z,.hn-z) img'), lb = f && f.querySelector('.c4-lb'), im = lb && [].filter.call(lb.querySelectorAll('img'), function (i) { return i.offsetWidth; })[0];
    if (!th || !im) return;
    var a = th.getBoundingClientRect(), c = (th.closest('.q3-s') || th.parentElement).getBoundingClientRect(), x = th.parentElement.classList.contains('ph2') ? 0 : (c.left + c.width / 2 - a.left) / a.width;
    requestAnimationFrame(function () { lb.scrollLeft = im.offsetLeft + x * im.offsetWidth - lb.clientWidth / 2; });
  }
  addEventListener('change', function (e) { if (e.target.classList && e.target.classList.contains('c4-zi') && e.target.checked) aim(); });
  addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.v-nx')) setTimeout(aim, 0); });
  /* The tabs start to glide just before the bar reaches the top */
  var bar = document.querySelector('.v-wrap .v-sw'), mark = bar && bar.previousElementSibling;
  if (!mark || !window.IntersectionObserver) return;
  new IntersectionObserver(function (es) {
    var e = es[es.length - 1];
    if (!e.isIntersecting && e.boundingClientRect.top <= 64) bar.setAttribute('data-near', ''); else bar.removeAttribute('data-near');
  }, { rootMargin: '-64px 0px 0px 0px' }).observe(mark);
})();
