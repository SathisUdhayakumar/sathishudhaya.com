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
