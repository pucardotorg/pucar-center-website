/* Homepage reveals: when a section scrolls into view it gets .is-in.
   - #why-now: the line drawings draw on, beat by beat.
   - #how-we-think (Our approach): the old phrase is struck through, then
     the new one settles in.
   Without JS (or IntersectionObserver) everything simply shows as it is;
   reduced-motion visitors also get the finished state at once. */
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  ["why-now", "how-we-think"].forEach(function (id) {
    var sec = document.getElementById(id);
    if (!sec) return;
    sec.classList.add("js-draw");
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      sec.classList.add("is-in");
      io.disconnect();
    }, { threshold: 0.3 });
    io.observe(sec);
  });
})();
