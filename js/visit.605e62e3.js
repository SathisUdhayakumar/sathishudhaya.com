/* Tells the site owner that the portfolio was opened. One alert per visit, not one per page.
   A visit ends after 30 minutes away. Opening any page with ?me=1 turns alerts off in that browser, ?me=0 turns them on. */
(function () {
  'use strict';
  var KEY = 'pe-visit', GAP = 30 * 60 * 1000, q, ref, saved = {}, blocked = false, now = Date.now();
  try {
    q = new URLSearchParams(location.search);
    if (q.get('me') === '1') localStorage.setItem('pe-me', '1');
    if (q.get('me') === '0') { localStorage.removeItem('pe-me'); localStorage.removeItem(KEY); }
    if (localStorage.getItem('pe-me') || navigator.webdriver) return;
    saved = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch (e) { if (!q) return; blocked = true; }
  /* Where they came from is kept for this tab, in case they move to another page before the alert is sent. */
  var from = '', start = {};
  try { from = new URL(document.referrer).hostname; } catch (e) {}
  var inside = from === location.hostname;
  if (inside) from = '';
  try { start = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) {}
  ref = q.get('ref') || (inside && start.ref) || '';
  if (inside) from = start.from || '';
  try { sessionStorage.setItem(KEY, JSON.stringify({ ref: ref, from: from })); } catch (e) {}
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  if (now - saved.last < GAP && (!ref || ref === saved.ref)) { saved.last = now; save(saved); return; }

  /* Three seconds on screen first, so a tab opened by mistake does not count. */
  var timer;
  function send() {
    if (inside && blocked) return; /* storage is off, so this visit was already counted on the first page */
    var count = (saved.count || 0) + 1;
    save({ last: Date.now(), ref: ref, count: count });
    fetch('/api/visit', {
      method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ page: location.pathname, ref: ref, from: from, count: count, touch: navigator.maxTouchPoints > 1 })
    }).catch(function () {});
  }
  function watch() {
    clearTimeout(timer);
    if (!document.hidden) timer = setTimeout(function () { document.removeEventListener('visibilitychange', watch); send(); }, 3000);
  }
  document.addEventListener('visibilitychange', watch);
  watch();
})();
