/* Home on phones: there is no mouse, so a tap must not play the hover sound */
if (window.matchMedia && matchMedia('(hover: none)').matches) addEventListener('mouseenter', function (e) { e.stopImmediatePropagation(); }, true);
