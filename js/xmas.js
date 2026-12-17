/* Christmas touches on Home: a small Santa hat on the name (Figma Ideas 1240:25699), clicking it
   lets it snow (needs js/snow.js); five small jingle bells in the top corners (Ideas 1244:25701/25702),
   1360px and wider only. Stars and the cursor trail were removed (his ask). Decoration only. */
(function () {
  var C = { gold: ['#FFF3C4', '#E9B83A', '#9C6B0E'], red: ['#FFC9C2', '#D93A34', '#8E1B17'], green: ['#C8F0D2', '#2E9E57', '#15602F'], silver: ['#FFFFFF', '#C9CED6', '#7C838F'] };
  // [side, distance from that edge, centre y, radius, rest tilt, colour]
  var B = [['right', 62, 92, 10, -4, 'gold'], ['right', 38, 58, 7, 5, 'red'], ['right', 18, 82, 6, -3, 'green'], ['left', 22, 64, 7, 4, 'silver'], ['left', 44, 90, 9, -5, 'red']];
  var wrap = document.createElement('div');
  wrap.className = 'xbells'; wrap.setAttribute('aria-hidden', 'true');
  B.forEach(function (p, n) {
    var r = p[3], k = C[p[5]], a = k[0], b = k[1], c = k[2], w = Math.ceil(r * 4), x = w / 2, y = p[2], h = y + r + 2, t = y - r - 5, id = 'xb' + n;
    var el = document.createElement('div');
    el.className = 'xbell'; el._p = p; el._x = x; el.style.width = w + 'px'; el.style.height = h + 'px';
    el.style.animationDuration = (4 + n * .5) + 's'; el.style.animationDelay = (-1.3 * n) + 's';
    el.innerHTML = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><defs>'
      + '<radialGradient id="g' + id + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="' + a + '"/><stop offset=".55" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>'
      + '<linearGradient id="l' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + c + '"/><stop offset=".3" stop-color="' + a + '"/><stop offset=".6" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient></defs>'
      + '<line class="xth" x1="' + x + '" y1="0" x2="' + x + '" y2="' + t + '"/>'
      + '<circle class="xgl" cx="' + x + '" cy="' + y + '" r="' + (r * 1.3) + '" fill="' + b + '"/>'
      + '<g transform="rotate(' + p[4] + ' ' + x + ' ' + t + ')">'
      + '<rect x="' + (x - r * .2) + '" y="' + t + '" width="' + (r * .4) + '" height="6" rx="1.5" fill="url(#l' + id + ')"/>'
      + '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#g' + id + ')"/>'
      + '<path d="M' + (x - r * .98) + ' ' + (y - r * .08) + ' Q ' + x + ' ' + (y + r * .12) + ' ' + (x + r * .98) + ' ' + (y - r * .08) + '" stroke="' + c + '" stroke-width="' + Math.max(1, r * .09) + '" fill="none" opacity=".55"/>'
      + '<path d="M' + (x - r * .5) + ' ' + (y + r * .42) + ' H ' + (x + r * .5) + '" stroke="' + c + '" stroke-width="' + (r * .16) + '" stroke-linecap="round"/>'
      + '<circle cx="' + (x - r * .5) + '" cy="' + (y + r * .42) + '" r="' + (r * .15) + '" fill="' + c + '"/><circle cx="' + (x + r * .5) + '" cy="' + (y + r * .42) + '" r="' + (r * .15) + '" fill="' + c + '"/>'
      + '<ellipse cx="' + (x - r * .38) + '" cy="' + (y - r * .45) + '" rx="' + (r * .22) + '" ry="' + (r * .13) + '" fill="#fff" opacity=".7" transform="rotate(-35 ' + (x - r * .38) + ' ' + (y - r * .45) + ')"/></g></svg>';
    wrap.appendChild(el);
  });
  document.body.appendChild(wrap);
  // bring the bells in from the window corners: half of the side gutter beyond 60px (his ask, 4:46 PM IST)
  function place() {
    var side = document.querySelector('.side'), g = side ? side.getBoundingClientRect().left : 60, sh = Math.max(0, (g - 60) * .5);
    [].forEach.call(wrap.children, function (el) { el.style[el._p[0]] = (el._p[1] + sh - el._x) + 'px'; });
  }
  place(); addEventListener('resize', place);

  var name = document.querySelector('.side .name, h1.name');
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
