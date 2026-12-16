/* Android / iOS switch in the mobile case studies: swaps every picture that has an iOS version. */
document.addEventListener('click', function (ev) {
  var b = ev.target.closest && ev.target.closest('[data-os-set]');
  if (!b) return;
  var art = b.closest('[data-os]');
  if (!art) return;
  art.setAttribute('data-os', b.getAttribute('data-os-set'));
  b.parentNode.querySelectorAll('[data-os-set]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
});
