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

/* Card clips: play only while on screen (and visible for the current theme), pause when off screen. */
(function () {
  var vids = [].slice.call(document.querySelectorAll('video.cv'));
  if (!vids.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting && v.offsetParent && !v.closest('.vcard.held')) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: 0.2 });
  // start loading a clip shortly before it scrolls into view
  var near = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.preload = 'auto'; near.unobserve(en.target); } });
  }, { rootMargin: '600px 0px' });
  vids.forEach(function (v) { io.observe(v); if (v.offsetParent) near.observe(v); });
})();

/* Card clips: the pause/play button (top left of a video card). A paused card stays paused until played again. */
(function () {
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.vpb');
    if (!b) return;
    var card = b.closest('.vcard'), held = !card.classList.contains('held');
    card.classList.toggle('held', held);
    b.setAttribute('aria-pressed', held ? 'true' : 'false');
    b.setAttribute('aria-label', (held ? 'Play video: ' : 'Pause video: ') + b.getAttribute('data-t'));
    [].forEach.call(card.querySelectorAll('video.cv'), function (v) {
      if (held) v.pause();
      else if (v.offsetParent) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
  });
})();
