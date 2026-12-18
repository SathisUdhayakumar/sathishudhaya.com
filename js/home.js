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

/* Wireframe cards: the clip fades in over the wireframe and plays from the start while the card is hovered or
   focused (touch screens: while 60% in view); it fades out and pauses when the pointer or focus leaves.
   The pause button (top left) holds the clip until pressed again; on a play-once card that has finished it replays. Reduced motion: no clip, the finished design shows. */
(function () {
  var cards = [].slice.call(document.querySelectorAll('.vcard'));
  if (!cards.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var touch = !matchMedia('(hover: hover) and (pointer: fine)').matches;
  function vid(c) { return [].filter.call(c.querySelectorAll('video.cv'), function (v) { return v.offsetParent; })[0]; }
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function on(c) {
    if (c.classList.contains('on')) return;
    var v = vid(c); if (!v) return;
    c.classList.add('on');
    if (c.classList.contains('held')) return;
    v.preload = 'auto'; try { v.currentTime = 0; } catch (e) {}
    var p = v.play();
    // Autoplay blocked (low-power mode, data saver) or the clip can't play: a play-once card shows its finished design.
    if (p && p.catch) p.catch(function (err) {
      if (err && (err.name === 'NotAllowedError' || err.name === 'NotSupportedError') && c.hasAttribute('data-once')) finish(c);
    });
  }
  function off(c) {
    c.classList.remove('on');
    setTimeout(function () {
      if (c.classList.contains('on')) return;
      [].forEach.call(c.querySelectorAll('video.cv'), function (v) { v.pause(); });
    }, 200);
  }
  // Play-once cards (data-once): run by themselves the first time they are half on screen, then hold the finished
  // design (the end picture) for good. No hover replay, no loop.
  var once = cards.filter(function (c) { return c.hasAttribute('data-once'); });
  // Looping cards (data-loop): play on repeat while half on screen; the pause button holds them.
  var loops = cards.filter(function (c) { return c.hasAttribute('data-loop'); });
  cards = cards.filter(function (c) { return !c.hasAttribute('data-once') && !c.hasAttribute('data-loop'); });
  loops.forEach(function (c) { [].forEach.call(c.querySelectorAll('video.cv'), function (v) { v.loop = true; }); });
  if (loops.length && 'IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (en) { var c = en.target.closest('.vcard'); if (en.isIntersecting) on(c); else off(c); });
    }, { threshold: 0.5 });
    loops.forEach(function (c) { io2.observe(c.querySelector('.media')); });
  }
  function finish(c) {
    if (c.classList.contains('done')) return;
    c.classList.add('done'); c.classList.remove('held');
    var b = c.querySelector('.vpb');
    if (b) { b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Replay video: ' + b.getAttribute('data-t')); }
    [].forEach.call(c.querySelectorAll('.media img[data-end]'), function (i) { i.src = i.getAttribute('data-end'); });
    var i = [].filter.call(c.querySelectorAll('.media img'), function (x) { return x.offsetWidth; })[0];
    var drop = function () { c.classList.remove('on'); };
    if (i && !i.complete) i.addEventListener('load', drop, { once: true }); else drop();
  }
  // Replay: back to the start, the clip plays once more and holds the finished design again.
  function replay(c) {
    var v = vid(c); if (!v) return;
    c.classList.remove('done', 'held');
    var b = c.querySelector('.vpb');
    if (b) b.setAttribute('aria-label', 'Pause video: ' + b.getAttribute('data-t'));
    v.preload = 'auto'; try { v.currentTime = 0; } catch (e) {}
    c.classList.add('on'); play(v);
    setTimeout(function () {
      [].forEach.call(c.querySelectorAll('.media img[data-rest]'), function (i) { i.src = i.getAttribute('data-rest'); });
    }, 250);
  }
  once.forEach(function (c) {
    // The page ships with the finished design; when the clip is set to run, the card starts from its first frame.
    if ('IntersectionObserver' in window) [].forEach.call(c.querySelectorAll('.media img[data-rest]'), function (i) { i.src = i.getAttribute('data-rest'); });
    [].forEach.call(c.querySelectorAll('video.cv'), function (v) {
      v.addEventListener('ended', function () { finish(c); });
      v.addEventListener('error', function () { finish(c); });
    });
  });
  if (once.length && 'IntersectionObserver' in window) {
    var io1 = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var c = en.target.closest('.vcard'); io1.unobserve(en.target); on(c);
      });
    }, { threshold: 0.5 });
    once.forEach(function (c) { io1.observe(c.querySelector('.media')); });
  }
  cards.forEach(function (c) {
    if (touch) return;
    c.addEventListener('mouseenter', function () { on(c); });
    c.addEventListener('mouseleave', function () { if (!c.contains(document.activeElement)) off(c); });
    c.addEventListener('focusin', function () { on(c); });
    c.addEventListener('focusout', function (ev) { if (!c.contains(ev.relatedTarget) && !c.matches(':hover')) off(c); });
  });
  if (touch && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { var c = en.target.closest('.vcard'); if (en.isIntersecting) on(c); else off(c); });
    }, { threshold: 0.6 });
    cards.forEach(function (c) { io.observe(c.querySelector('.media')); });
  }
  // load the clip a little before it is needed, so a hover starts at once
  if ('IntersectionObserver' in window) {
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var v = vid(en.target.closest('.vcard')); if (v) v.preload = 'auto';
        near.unobserve(en.target);
      });
    }, { rootMargin: '400px 0px' });
    cards.concat(once, loops).forEach(function (c) { near.observe(c.querySelector('.media')); });
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.vpb');
    if (!b) return;
    var c = b.closest('.vcard');
    if (c.classList.contains('done')) { replay(c); return; }
    var held = !c.classList.contains('held');
    c.classList.toggle('held', held);
    b.setAttribute('aria-pressed', held ? 'true' : 'false');
    b.setAttribute('aria-label', (held ? 'Play video: ' : 'Pause video: ') + b.getAttribute('data-t'));
    var v = vid(c); if (!v) return;
    if (held) v.pause(); else { c.classList.add('on'); play(v); }
  });
})();
