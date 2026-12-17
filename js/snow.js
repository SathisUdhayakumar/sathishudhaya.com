/* Falling snow on Home (his ask 2026-12-17, Figma Ideas 1237:25699).
   One canvas above the page that never takes clicks. 40% six-arm crystals, 60% soft dots.
   Slate in light, warm white in dark (follows theme changes live). Depth: bigger = faster, brighter.
   Wind gusts + flutter, the cursor nudges nearby flakes, flakes fade near the centre so text stays clear.
   A quick click on empty space adds a few flakes. Paused while the tab is hidden. Off for reduced motion. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement, cv = document.createElement('canvas');
  cv.className = 'snow'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var cx = cv.getContext('2d'), W, H, D;
  var dark = function () { return root.dataset.theme === 'dark'; };
  function sprite(rgb) {
    var c = document.createElement('canvas'); c.width = c.height = 32;
    var x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 1, 16, 16, 15);
    g.addColorStop(0, 'rgba(' + rgb + ',.95)'); g.addColorStop(.55, 'rgba(' + rgb + ',.45)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c;
  }
  function crystal(hex) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var x = c.getContext('2d'); x.translate(32, 32); x.scale(1.33, 1.33); x.strokeStyle = hex; x.lineWidth = 2; x.lineCap = 'round';
    for (var i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -20); x.moveTo(0, -12); x.lineTo(-6, -17); x.moveTo(0, -12); x.lineTo(6, -17); x.stroke(); }
    return c;
  }
  var sp = { dotL: sprite('100,116,139'), dotD: sprite('255,251,244'), warm: sprite('253,230,138'), crL: crystal('#64748b'), crD: crystal('#FFFBF4') };
  var mob = function () { return W < 768; }, SN = [], last = 0, clock = 0, P = { x: -9999, y: -9999, vx: 0, vy: 0, on: false };
  function flake(any) {
    var r = Math.random(), d = r * r * .65 + .35 * Math.random(), cr = Math.random() < .4, m = mob();
    return { x: Math.random() * (W + 120) - 60, y: any ? Math.random() * H : -20 - 80 * Math.random(), vx: (Math.random() - .5) * (m ? 6 : 10), vy: (18 + 42 * d) * (m ? .68 : 1),
      size: (cr ? 11 + 9 * d : 3.5 + 5.5 * d) * (m ? .78 : 1), d: d, op: (cr ? .34 + .34 * d : .26 + .36 * d) * (m ? .85 : 1), rot: Math.random() * 6.28, spin: (Math.random() - .5) * (.45 + .8 * d),
      fa: (8 + 18 * Math.random()) * (m ? .55 : 1), ff: .5 + .9 * Math.random(), fp: Math.random() * 6.28, cr: cr, warm: !cr && Math.random() < .24 };
  }
  function burst(px, py, N) {
    var m = mob();
    for (var i = 0; i < N && SN.length < (m ? 85 : 200); i++) {
      var ang = Math.random() * 6.283, v = 35 + 95 * Math.random(), o = .35 + .65 * Math.random(), cr = Math.random() < .35;
      SN.push({ x: px + (Math.random() - .5) * 8, y: py + (Math.random() - .5) * 8, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 25, size: (cr ? 11 + 8 * o : 3.5 + 5 * o) * (m ? .82 : 1), d: o, op: .35 + .34 * o,
        rot: Math.random() * 6.28, spin: (Math.random() - .5) * 2.5, fa: (10 + 16 * Math.random()) * (m ? .6 : 1), ff: .6 + Math.random(), fp: Math.random() * 6.28, cr: cr, warm: !cr && Math.random() < .4, tr: true });
    }
  }
  window.__snowBurst = function (x, y, n) { burst(x, y, n); };
  function seed() {
    var keep = SN.filter(function (f) { return f.tr; }), n = mob() ? Math.min(12, Math.max(8, Math.floor(W * H / 30000))) : Math.min(50, Math.max(24, Math.floor(W * H / 32000)));
    SN = SN.filter(function (f) { return !f.tr; });
    while (SN.length < n) SN.push(flake(true));
    SN.length = n; SN = SN.concat(keep);
  }
  function size() { D = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; cx.setTransform(D, 0, 0, D, 0, 0); SN = []; seed(); }
  // snow cursor: moving the mouse leaves a short fading trail of tiny flakes (mouse only)
  var TR = [], tx0 = null, ty0 = null;
  addEventListener('pointermove', function (e) {
    P.vx = e.clientX - P.x; P.vy = e.clientY - P.y; P.x = e.clientX; P.y = e.clientY; P.on = e.pointerType === 'mouse';
    if (!P.on) return;
    if (tx0 === null || Math.hypot(e.clientX - tx0, e.clientY - ty0) >= 28) {
      tx0 = e.clientX; ty0 = e.clientY;
      TR.push({ x: e.clientX - 10, y: e.clientY - 6, t: performance.now(), dy: 6 + 4 * Math.random(), r: Math.random() * 1.05 });
      if (TR.length > 8) TR.shift();
    }
  }, { passive: true });
  function trail(now, dk) {
    cx.save(); cx.strokeStyle = dk ? '#FFFBF4' : '#64748B'; cx.lineWidth = 1.1; cx.lineCap = 'round';
    for (var i = TR.length - 1; i >= 0; i--) {
      var f = TR[i], k = (now - f.t) / 700;
      if (k >= 1) { TR.splice(i, 1); continue; }
      var s = 7 * (1 - .55 * k), y = f.y + f.dy * k;
      cx.globalAlpha = .9 * (1 - k); cx.setTransform(D, 0, 0, D, 0, 0); cx.translate(f.x, y); cx.rotate(f.r);
      cx.beginPath();
      for (var j = 0; j < 6; j++) { cx.moveTo(0, 0); cx.lineTo(0, -s); cx.moveTo(0, -s * .55); cx.lineTo(-s * .25, -s * .8); cx.moveTo(0, -s * .55); cx.lineTo(s * .25, -s * .8); cx.rotate(Math.PI / 3); }
      cx.stroke();
    }
    cx.restore();
  }
  document.addEventListener('pointerleave', function () { P.on = false; });
  function ss(a, b, v) { var t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
  function draw(t) {
    var dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; clock += dt;
    var dk = dark(), m = mob();
    var gust = (14 * Math.sin(.17 * clock) + 8 * Math.sin(.41 * clock + 1.4) + 4 * Math.sin(.83 * clock + 2.8) + 6) * (m ? .55 : 1),
      p = Math.min(310, .38 * W), cxm = W / 2, sl = m ? .68 : 1;
    cx.clearRect(0, 0, W, H);
    for (var i = 0; i < SN.length; i++) {
      var f = SN[i], tx = (gust + Math.sin(clock * f.ff + f.fp) * f.fa) * (.45 + .7 * f.d);
      f.vx += (tx - f.vx) * Math.min(1, 1.9 * dt);
      if (P.on) { var dx = f.x - P.x, dy = f.y - P.y, q = dx * dx + dy * dy; if (q < 1e4 && q > 1) { var L = Math.sqrt(q), k = (1 - L / 100) * (.5 + .7 * f.d); f.vx += dx / L * k * 34 * dt + P.vx * k * .06; f.vy += dy / L * k * 14 * dt; } }
      var ty = (18 + 42 * f.d) * sl; f.vy += (ty - f.vy) * Math.min(1, 1.6 * dt); f.x += f.vx * dt; f.y += f.vy * dt; f.rot += (f.spin + .006 * f.vx) * dt;
      if (f.y > H + f.size + 20) { if (f.tr) { SN.splice(i, 1); i--; } else SN[i] = flake(false); continue; }
      if (f.x > W + f.size + 40) f.x = -f.size - 20; if (f.x < -f.size - 40) f.x = W + f.size + 20;
      var u = ss(.55 * p, 1.3 * p, Math.abs(f.x - cxm)), tw = dk && f.warm ? .65 + .35 * Math.sin(2.4 * clock + f.fp) : 1,
        a = Math.min(.95, (f.tr ? f.op * (.76 + .24 * u) : m ? f.op * (.2 + .55 * u) : f.op * (.3 + .7 * u)) * tw * (dk ? 1 : 1.45)), M = f.size * (.8 + .2 * u);
      cx.save(); cx.globalAlpha = a; cx.translate(f.x, f.y);
      if (f.cr) { cx.rotate(f.rot); cx.drawImage(dk ? sp.crD : sp.crL, -M / 2, -M / 2, M, M); }
      else cx.drawImage(f.warm && dk ? sp.warm : (dk ? sp.dotD : sp.dotL), -M / 2, -M / 2, M, M);
      cx.restore();
    }
    if (TR.length) trail(performance.now(), dk);
    raf = requestAnimationFrame(draw);
  }
  var raf = 0;
  function go() { cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(draw); }
  // a quick click on empty space adds a few flakes
  var pd = null;
  addEventListener('pointerdown', function (e) { var t = e.target; if (t instanceof Element && t.closest('a,button,input,textarea,select,video,[data-sheet]')) return; pd = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  addEventListener('pointerup', function (e) { if (!pd) return; var q = pd; pd = null; if (performance.now() - q.t < 400 && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 8) burst(e.clientX, e.clientY, mob() ? 6 : 8); });
  document.addEventListener('visibilitychange', function () { document.hidden ? cancelAnimationFrame(raf) : go(); });
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 150); });
  size(); go();
})();
