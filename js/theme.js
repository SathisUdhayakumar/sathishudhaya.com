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

  /* The Auto · Light · Dark menu for pages that don't build their own (case studies, resume, work).
     siteTheme.menu(button) opens it below the button, right-aligned. */
  var NAMES = { auto: 'Auto', light: 'Light', dark: 'Dark' };
  var ICON = {
    auto: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" stroke="none"/>',
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    dark: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'
  };
  var CSS = '.stm{position:fixed;z-index:1000;width:288px;max-width:calc(100vw - 32px);padding:4px;border:1px solid #ededed;border-radius:10px;background:#fff;color:#121212;box-shadow:0 8px 24px rgba(0,0,0,.08),0 2px 6px rgba(0,0,0,.04);font:400 14px/20px Geist,ui-sans-serif,system-ui,sans-serif}' +
    '[data-theme=dark] .stm{background:#1c1c1c;border-color:#333;color:#ededed;box-shadow:0 8px 24px rgba(0,0,0,.5)}' +
    '.stm button{display:grid;grid-template-columns:16px 1fr 16px;column-gap:12px;align-items:center;width:100%;margin:0;padding:8px 12px;border:0;border-radius:6px;background:none;color:#6b6b6b;font:inherit;text-align:left;cursor:pointer}' +
    '[data-theme=dark] .stm button{color:#8d8d8d}' +
    '.stm button:hover,.stm button:focus-visible{background:#ededed;color:#121212}[data-theme=dark] .stm button:hover,[data-theme=dark] .stm button:focus-visible{background:#262626;color:#ededed}' +
    '.stm button:focus{outline:none}.stm button:focus-visible{outline:1px solid #c17d00;outline-offset:-1px}[data-theme=dark] .stm button:focus-visible{outline-color:#facc15}' +
    '.stm button[aria-checked=true]{color:inherit;font-weight:500}' +
    '.stm svg{width:16px;height:16px;color:#121212;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}' +
    '.stm .hint{grid-column:2;font-size:12px;line-height:16px;font-weight:400;color:#6b6b6b}[data-theme=dark] .stm .hint{color:#8d8d8d}[data-theme=dark] .stm svg{color:#ededed}' +
    '.stm .ck{grid-column:3;grid-row:1;visibility:hidden}.stm button[aria-checked=true] .ck{visibility:visible}' +
    'html.fade,html.fade *{transition:background-color .2s,color .2s,border-color .2s!important}' +
    '@media (prefers-reduced-motion:reduce){html.fade,html.fade *{transition:none!important}}';
  var menuEl = null, opener = null;
  function fade(fn) {
    var h = document.documentElement, before = h.dataset.theme;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) h.classList.add('fade');
    fn();
    setTimeout(function () { h.classList.remove('fade'); }, h.dataset.theme === before ? 0 : 220);
  }
  function build() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    menuEl = document.createElement('div');
    menuEl.className = 'stm'; menuEl.setAttribute('role', 'menu'); menuEl.setAttribute('aria-label', 'Theme'); menuEl.hidden = true;
    menuEl.innerHTML = ['auto', 'light', 'dark'].map(function (p) {
      return '<button type="button" role="menuitemradio" tabindex="-1" data-p="' + p + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[p] + '</svg><span>' + NAMES[p] +
        '</span><svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' + (p === 'auto' ? '<span class="hint">Light by day, dark after sunset</span>' : '') + '</button>';
    }).join('');
    document.body.appendChild(menuEl);
    var items = [].slice.call(menuEl.querySelectorAll('button'));
    items.forEach(function (b, i) {
      b.addEventListener('click', function () { fade(function () { set(b.getAttribute('data-p')); }); close(true); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowDown') n = items[(i + 1) % items.length];
        else if (e.key === 'ArrowUp') n = items[(i + items.length - 1) % items.length];
        else if (e.key === 'Home') n = items[0];
        else if (e.key === 'End') n = items[items.length - 1];
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
        else if (e.key === 'Tab') { close(false); return; }
        if (n) { e.preventDefault(); n.focus(); }
      });
    });
    document.addEventListener('pointerdown', function (e) {
      if (!menuEl.hidden && !menuEl.contains(e.target) && !(opener && opener.contains(e.target))) close(false);
    }, true);
    window.addEventListener('resize', function () { close(false); });
    window.addEventListener('scroll', function () { if (!menuEl.hidden) place(); }, { passive: true });
  }
  function place() {
    var r = opener.getBoundingClientRect();
    menuEl.style.top = Math.round(r.bottom + 6) + 'px';
    menuEl.style.right = Math.max(16, Math.round(window.innerWidth - r.right)) + 'px';
  }
  function close(back) {
    if (!menuEl || menuEl.hidden) return;
    menuEl.hidden = true;
    if (opener) { opener.setAttribute('aria-expanded', 'false'); if (back) opener.focus(); }
  }
  function menu(btn) {
    if (!menuEl) build();
    if (!menuEl.hidden && opener === btn) { close(true); return; }
    opener = btn; btn.setAttribute('aria-expanded', 'true');
    var p = pref();
    [].forEach.call(menuEl.querySelectorAll('button'), function (b) { b.setAttribute('aria-checked', b.getAttribute('data-p') === p ? 'true' : 'false'); });
    menuEl.hidden = false; place();
    (menuEl.querySelector('[aria-checked=true]') || menuEl.firstChild).focus();
  }

  window.siteTheme = { pref: pref, apply: apply, set: set, menu: menu, name: function () { return NAMES[pref()]; }, fade: fade };
  apply();
  // Auto: re-check every minute so an open page turns dark at sunset.
  setInterval(function () {
    if (pref() !== 'auto') return;
    var before = document.documentElement.dataset.theme;
    fade(apply);
    if (document.documentElement.dataset.theme !== before) notify();
  }, 60000);
})();
