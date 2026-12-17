/* Christmas touch on Home, About and Resume: a small Santa hat on the name; clicking it lets it
   snow (needs js/snow.js). Stars, cursor trail and corner bells were removed (his asks, 2026-12-17). */
(function () {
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
