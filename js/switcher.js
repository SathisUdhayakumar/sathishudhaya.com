/* Case study switcher (desktop sidebar). The list fills the space above the contact block,
   cut so half an item shows at the bottom while more is below; fades show there is more to scroll. */
(function () {
  var box = document.querySelector('.swbox'), list = box && box.querySelector('.swlist');
  if (!list) return;
  var ITEM = 40, HALF = 20;  // 24 tall + 16 gap; half a row
  function size() {
    if (!box.offsetParent) return;  // phone: the switcher is hidden
    box.style.flex = ''; box.style.height = '';
    var side = box.closest('.side'), sticky = getComputedStyle(side).position === 'sticky';
    var last = list.lastElementChild, all = last.offsetTop + last.offsetHeight + 10,  /* + list bottom padding (room for the underline) */ avail = sticky ? box.clientHeight : 428;
    var h = all <= avail ? all : Math.max(ITEM + HALF - 2, Math.floor((avail - HALF) / ITEM) * ITEM + HALF);
    box.style.flex = 'none'; box.style.height = h + 'px';
    fades();
  }
  function fades() {
    box.classList.toggle('up', list.scrollTop > 1);
    box.classList.toggle('down', list.scrollTop + list.clientHeight < list.scrollHeight - 1);
  }
  list.addEventListener('scroll', fades, { passive: true });
  addEventListener('resize', size);
  size();
  // bring the current case study into view (the list only, never the page)
  var on = list.querySelector('[aria-current]');
  if (on && on.offsetTop + on.offsetHeight > list.clientHeight) list.scrollTop = on.offsetTop - (list.clientHeight - on.offsetHeight) / 2;
  fades();
})();
