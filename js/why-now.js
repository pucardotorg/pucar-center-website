/* Why Now beats (homepage): draw the line illustrations on when the
   section scrolls into view. Without JS (or IntersectionObserver) the
   drawings simply show as they are. Reduced motion: shown at once. */
(function () {
  var sec = document.getElementById("why-now");
  if (!sec || !("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  sec.classList.add("js-draw");
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    sec.classList.add("is-in");
    io.disconnect();
  }, { threshold: 0.3 });
  io.observe(sec);
})();
