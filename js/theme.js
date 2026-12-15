/* Site theme: Auto (light from sunrise to sunset where the visitor is, dark after), Light or Dark.
   Load it in <head> without defer so the theme is set before first paint.
   A manual Light or Dark is saved in localStorage "wb-theme"; choosing Auto clears it.
   "Where" comes from the device's time zone (no location prompt); an unknown time zone
   falls back to the device's light/dark setting.
   Sets <html data-theme="light|dark" data-pref="auto|light|dark"> and exposes window.siteTheme. */
(function () {
  var Z = {'Asia/Kolkata':[22.6,79],'Asia/Calcutta':[22.6,79],'Asia/Colombo':[6.9,79.9],'Asia/Kathmandu':[27.7,85.3],'Asia/Dhaka':[23.8,90.4],'Asia/Karachi':[24.9,67],'Asia/Dubai':[25.2,55.3],'Asia/Riyadh':[24.7,46.7],'Asia/Qatar':[25.3,51.5],'Asia/Tehran':[35.7,51.4],'Asia/Jerusalem':[31.8,35.2],'Asia/Singapore':[1.35,103.8],'Asia/Kuala_Lumpur':[3.1,101.7],'Asia/Bangkok':[13.8,100.5],'Asia/Jakarta':[-6.2,106.8],'Asia/Ho_Chi_Minh':[10.8,106.7],'Asia/Manila':[14.6,121],'Asia/Hong_Kong':[22.3,114.2],'Asia/Shanghai':[31.2,121.5],'Asia/Taipei':[25,121.6],'Asia/Seoul':[37.6,127],'Asia/Tokyo':[35.7,139.7],
    'Australia/Perth':[-31.9,115.9],'Australia/Adelaide':[-34.9,138.6],'Australia/Brisbane':[-27.5,153],'Australia/Sydney':[-33.9,151.2],'Australia/Melbourne':[-37.8,145],'Pacific/Auckland':[-36.8,174.8],
    'Europe/London':[51.5,-0.1],'Europe/Dublin':[53.3,-6.3],'Europe/Lisbon':[38.7,-9.1],'Europe/Madrid':[40.4,-3.7],'Europe/Paris':[48.9,2.4],'Europe/Brussels':[50.8,4.4],'Europe/Amsterdam':[52.4,4.9],'Europe/Berlin':[52.5,13.4],'Europe/Zurich':[47.4,8.5],'Europe/Rome':[41.9,12.5],'Europe/Vienna':[48.2,16.4],'Europe/Prague':[50.1,14.4],'Europe/Warsaw':[52.2,21],'Europe/Stockholm':[59.3,18.1],'Europe/Oslo':[59.9,10.8],'Europe/Copenhagen':[55.7,12.6],'Europe/Helsinki':[60.2,24.9],'Europe/Athens':[38,23.7],'Europe/Istanbul':[41,29],'Europe/Kiev':[50.5,30.5],'Europe/Kyiv':[50.5,30.5],'Europe/Moscow':[55.8,37.6],
    'Africa/Cairo':[30,31.2],'Africa/Lagos':[6.5,3.4],'Africa/Nairobi':[-1.3,36.8],'Africa/Johannesburg':[-26.2,28],'Africa/Casablanca':[33.6,-7.6],
    'America/St_Johns':[47.6,-52.7],'America/Halifax':[44.6,-63.6],'America/Toronto':[43.7,-79.4],'America/New_York':[40.7,-74],'America/Detroit':[42.3,-83],'America/Chicago':[41.9,-87.6],'America/Mexico_City':[19.4,-99.1],'America/Denver':[39.7,-105],'America/Phoenix':[33.4,-112.1],'America/Los_Angeles':[34.1,-118.2],'America/Vancouver':[49.3,-123.1],'America/Anchorage':[61.2,-149.9],'Pacific/Honolulu':[21.3,-157.9],'America/Bogota':[4.7,-74.1],'America/Lima':[-12,-77],'America/Santiago':[-33.4,-70.7],'America/Sao_Paulo':[-23.6,-46.6],'America/Argentina/Buenos_Aires':[-34.6,-58.4]};
  function sunUp(lat, lng, d) {
    var r = Math.PI / 180, n = (d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5, g = 2 * Math.PI / 365 * n,
      eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)),
      de = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g),
      c = Math.cos(90.833 * r) / (Math.cos(lat * r) * Math.cos(de)) - Math.tan(lat * r) * Math.tan(de);
    if (c > 1) return false;   // polar night
    if (c < -1) return true;   // midnight sun
    var ha = Math.acos(c) / r, now = d.getUTCHours() * 60 + d.getUTCMinutes(),
      rise = ((720 - 4 * (lng + ha) - eq) % 1440 + 1440) % 1440, set = ((720 - 4 * (lng - ha) - eq) % 1440 + 1440) % 1440;
    return rise < set ? (now >= rise && now < set) : (now >= rise || now < set);
  }
  function auto() {
    var tz, z;
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    z = tz && Z[tz];
    if (z) return sunUp(z[0], z[1], new Date()) ? 'light' : 'dark';
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function pref() {
    var t; try { t = localStorage.getItem('wb-theme'); } catch (e) {}
    return t === 'light' || t === 'dark' ? t : 'auto';
  }
  function apply() {
    var p = pref(), t = p === 'auto' ? auto() : p, h = document.documentElement;
    h.dataset.theme = t; h.dataset.pref = p;
    return t;
  }
  function notify() {
    // Pages built from the canvas re-render on a "wb-theme" storage event.
    try { window.dispatchEvent(new StorageEvent('storage', { key: 'wb-theme' })); } catch (e) {}
  }
  function set(p) {
    try { p === 'auto' ? localStorage.removeItem('wb-theme') : localStorage.setItem('wb-theme', p); } catch (e) {}
    var t = apply(); notify(); return t;
  }

  /* The theme button on every page: one click moves Default (auto) → Light → Dark → Default.
     Hover or keyboard focus shows a small label under it: the current choice, with its icon.
     Any button with data-theme-toggle works; the page draws the button and its icons. */
  var ORDER = ['auto', 'light', 'dark'];
  var NAMES = { auto: 'Default', light: 'Light', dark: 'Dark' };
  var ICON = {
    auto: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" stroke="none"/>',
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    dark: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'
  };
  var CSS = '.stt{position:fixed;z-index:1000;display:flex;align-items:center;gap:6px;padding:4px 8px;border-radius:6px;background:#121212;color:#fff;font:500 12px/16px Geist,ui-sans-serif,system-ui,sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transform:translateY(-2px);transition:opacity .12s,transform .12s}' +
    '[data-theme=dark] .stt{background:#ededed;color:#121212}' +
    '.stt.on{opacity:1;transform:none}' +
    '.stt svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}' +
    'html.fade,html.fade *{transition:background-color .2s,color .2s,border-color .2s!important}html.fade .stt{transition:none!important}' +
    '@media (prefers-reduced-motion:reduce){.stt,html.fade,html.fade *{transition:none!important}}';
  var tip = null, tipFor = null;
  (function () { var st = document.createElement('style'); st.textContent = CSS; (document.head || document.documentElement).appendChild(st); })();
  function fade(fn) {
    var h = document.documentElement, before = h.dataset.theme;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) h.classList.add('fade');
    fn();
    setTimeout(function () { h.classList.remove('fade'); }, h.dataset.theme === before ? 0 : 220);
  }
  function label(btn) { btn.setAttribute('aria-label', 'Theme: ' + NAMES[pref()] + '. Click to change.'); }
  function showTip(btn) {
    if (!tip) {
      tip = document.createElement('div'); tip.className = 'stt'; tip.setAttribute('aria-hidden', 'true');
      document.body.appendChild(tip);
    }
    var p = pref();
    tip.innerHTML = '<svg viewBox="0 0 24 24">' + ICON[p] + '</svg><span>' + NAMES[p] + '</span>';
    var r = btn.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = Math.round(Math.min(Math.max(8, r.left), window.innerWidth - w - 8)) + 'px';
    tip.style.top = Math.round(r.bottom + 8) + 'px';
    tip.classList.add('on'); tipFor = btn;
  }
  function hideTip() { if (tip) tip.classList.remove('on'); tipFor = null; }
  function cycle(btn) {
    var next = ORDER[(ORDER.indexOf(pref()) + 1) % ORDER.length];
    fade(function () { set(next); });
    label(btn);
    if (tipFor === btn || btn.matches(':hover') || btn === document.activeElement) showTip(btn);
  }
  function btnOf(e) { return e.target && e.target.closest ? e.target.closest('[data-theme-toggle]') : null; }
  document.addEventListener('click', function (e) { var b = btnOf(e); if (b) cycle(b); });
  document.addEventListener('mouseover', function (e) { var b = btnOf(e); if (b) { label(b); showTip(b); } });
  document.addEventListener('mouseout', function (e) { var b = btnOf(e); if (b && !b.contains(e.relatedTarget) && !b.matches(':focus-visible')) hideTip(); });
  document.addEventListener('focusin', function (e) { var b = btnOf(e); if (b && b.matches(':focus-visible')) { label(b); showTip(b); } });
  document.addEventListener('focusout', function (e) { if (btnOf(e)) hideTip(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideTip(); });
  window.addEventListener('scroll', hideTip, { passive: true });

  window.siteTheme = { pref: pref, apply: apply, set: set, name: function () { return NAMES[pref()]; }, fade: fade };
  apply();
  // Auto: re-check every minute so an open page turns dark at sunset.
  setInterval(function () {
    if (pref() !== 'auto') return;
    var before = document.documentElement.dataset.theme;
    fade(apply);
    if (document.documentElement.dataset.theme !== before) notify();
  }, 60000);
})();
