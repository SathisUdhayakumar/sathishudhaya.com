/* Smooth wheel scrolling (Lenis). Off for people who ask for less motion; touch keeps native scrolling. */
(function () {
  if (!window.Lenis) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var css = 'html.lenis,html.lenis body{height:auto}.lenis:not(.lenis-autoToggle).lenis-stopped{overflow:clip}.lenis [data-lenis-prevent]{overscroll-behavior:contain}.lenis.lenis-smooth iframe{pointer-events:none}.lenis.lenis-smooth{scroll-behavior:auto!important}';
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  var lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: true, autoRaf: true, allowNestedScroll: true });
  window.__lenis = lenis;
})();
