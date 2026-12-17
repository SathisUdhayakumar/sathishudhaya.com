/* First page of a visit: the page opens as a grey wireframe of its own layout, then the real design
   sweeps in from left to right (his ask 2026-12-17, Figma Ideas 1253:25699). About 1 s, never over 1.2 s.
   The pre-paint script in <head> adds html.wl (first page of the session only, not for reduced motion);
   CSS hides the page under it and shows it anyway after 1.5 s if this script never runs. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('wl')) return;
  var t0 = performance.now(), done = false;
  var o = document.createElement('div'); o.className = 'wlo'; o.setAttribute('aria-hidden', 'true');
  var cv = document.createElement('canvas'); o.appendChild(cv); document.body.appendChild(o);
  function finish() { if (done) return; done = true; root.classList.remove('wl'); o.remove(); }
  setTimeout(finish, 1200); // hard cap
  function draw() {
    var W = innerWidth, H = innerHeight, D = Math.min(devicePixelRatio || 1, 2), dk = root.dataset.theme === 'dark';
    var bar = dk ? '#232326' : '#ECECEE', box = dk ? '#1B1B1E' : '#F3F3F4';
    cv.width = W * D; cv.height = H * D; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var x = cv.getContext('2d'); x.scale(D, D);
    function rr(r, rad, c) { if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) return; x.fillStyle = c; x.beginPath(); x.roundRect(r.left, r.top, r.width, r.height, Math.min(rad, r.height / 2, r.width / 2)); x.fill(); }
    var skip = '.media,.wlo,.xhat,.skip,svg,canvas,script,style,noscript';
    document.querySelectorAll('.media').forEach(function (m) { rr(m.getBoundingClientRect(), parseFloat(getComputedStyle(m).borderTopLeftRadius) || 0, box); });
    document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) { var c = getComputedStyle(a); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)') rr(a.getBoundingClientRect(), parseFloat(c.borderTopLeftRadius) || 0, bar); });
    document.querySelectorAll('svg').forEach(function (s) {
      if (s.closest('.media,.wlo,.xhat')) return;
      var b = s.closest('.thb'), r = (b || s).getBoundingClientRect();
      if (Math.abs(r.width - r.height) < 4) { var d = Math.min(r.width, r.height); rr(r, d / 2, bar); } else rr(r, 5, bar);
    });
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), rg = document.createRange();
    while (tw.nextNode()) {
      var n = tw.currentNode; if (!n.textContent.trim() || n.parentElement.closest(skip)) continue;
      rg.selectNodeContents(n);
      var L = rg.getClientRects();
      for (var i = 0; i < L.length; i++) { var q = L[i]; rr({ left: q.left, top: q.top + q.height * .14, width: q.width, height: q.height * .72, right: q.right, bottom: q.bottom }, 5, bar); }
    }
  }
  function sweep() {
    if (done) return;
    root.classList.remove('wl'); // the real page is now under the wireframe
    var W = innerWidth, s = W + 360 + innerHeight * .18, a = performance.now(), T = 700;
    (function step(t) {
      if (done) return;
      var k = Math.min(1, (t - a) / T), e = 1 - Math.pow(1 - k, 3), p = -180 + s * e;
      o.style.setProperty('--p', p + 'px');
      if (k < 1) requestAnimationFrame(step); else finish();
    })(a);
  }
  var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise(function (r) { setTimeout(r, 350); })]).then(function () {
    if (done) return;
    try { draw(); } catch (e) { finish(); return; }
    setTimeout(sweep, Math.max(0, 300 - (performance.now() - t0)));
  });
})();
