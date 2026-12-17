/* About "A few kind words": one quote at a time (Figma 1185:25778).
   Without this script all quotes stay stacked. Arrows wrap around; no autoplay. */
(function () {
  var tq = document.querySelector('.tq');
  if (!tq) return;
  var items = tq.querySelectorAll('.tm'), bar = tq.querySelector('.tqc'), num = tq.querySelector('.tqn'), i = 0, n = items.length;
  if (n < 2) return;
  function show(k) {
    i = (k + n) % n;
    for (var j = 0; j < n; j++) {
      items[j].classList.toggle('cur', j === i);
      items[j].setAttribute('aria-hidden', j === i ? 'false' : 'true');
    }
    num.textContent = (i + 1) + ' / ' + n;
  }
  tq.classList.add('on');
  bar.hidden = false;
  show(0);
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('.tqb');
    if (b) show(i + Number(b.dataset.dir));
  });
  tq.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { show(i - 1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { show(i + 1); e.preventDefault(); }
  });
  var x0 = null;
  tq.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  tq.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
