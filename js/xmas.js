/* Christmas touches on Home (his "i like all 3", 2026-12-17; Figma Ideas 1240:25699).
   1. Three paper stars hanging on threads in the empty side margins (1200px and wider).
   2. A small Santa hat on the first letter of the name; clicking it lets it snow (needs js/snow.js).
   The snow cursor trail lives in js/snow.js. Decoration only: hidden from screen readers,
   never covers cards or text. Reduced motion: stars hang still, hat stays, no extra snow. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function star(cx, cy, R, rot) {
    var d = '';
    for (var i = 0; i < 10; i++) { var r = i % 2 ? R * .46 : R, a = (-90 + rot + i * 36) * Math.PI / 180; d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); }
    return d + 'Z';
  }
  // [side, distance from that edge to the thread, star centre y, radius, rotation]
  var S = [['right', 118, 150, 26, -6], ['right', 56, 84, 17, 8], ['left', 108, 118, 20, 5]];
  var wrap = document.createElement('div');
  wrap.className = 'xstars'; wrap.setAttribute('aria-hidden', 'true');
  S.forEach(function (s, n) {
    var R = s[3], w = Math.ceil(R * 3.2), h = s[2] + R * 1.6, x = w / 2, y = s[2];
    var el = document.createElement('div');
    el.className = 'xstar'; el.style[s[0]] = (s[1] - w / 2) + 'px'; el.style.width = w + 'px'; el.style.height = h + 'px';
    el.style.animationDuration = (5 + n) + 's'; el.style.animationDelay = (-1.7 * n) + 's';
    var folds = '';
    for (var i = 0; i < 5; i++) { var a = (-90 + s[4] + i * 72) * Math.PI / 180; folds += '<line class="xf" x1="' + x + '" y1="' + y + '" x2="' + (x + R * Math.cos(a)).toFixed(1) + '" y2="' + (y + R * Math.sin(a)).toFixed(1) + '"/>'; }
    el.innerHTML = '<svg xmlns="' + NS + '" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">'
      + '<line class="xt" x1="' + x + '" y1="0" x2="' + x + '" y2="' + (y - R + 2) + '"/>'
      + '<circle class="xg" cx="' + x + '" cy="' + y + '" r="' + (R * 1.5) + '"/>'
      + '<path class="xs" d="' + star(x, y, R, s[4]) + '"/>' + folds + '</svg>';
    wrap.appendChild(el);
  });
  document.body.appendChild(wrap);

  var name = document.querySelector('h1.name');
  if (name) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'xhat'; b.setAttribute('aria-label', 'Let it snow');
    b.innerHTML = '<svg width="24" height="20" viewBox="-2 -2 24 20" aria-hidden="true"><g transform="rotate(-14 8 10)">'
      + '<path d="M1 12 C2 4 8 0 14 2 C17 3 19 6 19.5 9 L16.5 9.5 C15 7 13 6.5 11.5 7.5 C12.5 9 13 10.5 13 12Z" fill="#D93A34"/>'
      + '<rect class="xw" x="-.5" y="11" width="15" height="4" rx="2"/><circle class="xw" cx="19" cy="10" r="2.3"/></g></svg>';
    b.addEventListener('click', function () {
      var r = b.getBoundingClientRect();
      if (window.__snowBurst) window.__snowBurst(r.left + r.width / 2, r.top + r.height / 2, 14);
    });
    name.appendChild(b);
  }
})();
