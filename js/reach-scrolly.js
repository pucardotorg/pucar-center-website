/* "Where we work" (homepage, Dec 2026): a scroll-driven map.
   The section's track is tall and its inner screen is sticky. Scroll
   progress through the track picks one of four stops (All India, Kerala,
   Punjab & Haryana, Gujarat). Each stop moves the map (window.PucarMap from
   js/india-map.js), shows that place's panel and counts its figures from
   their "before" values (data-from) to the current ones (data-to).
   Tabs jump to a stop; clicking a state on the map shows its panel too. */
(function () {
  "use strict";
  var track = document.getElementById("reachTrack");
  if (!track) return;
  var tabs = Array.prototype.slice.call(track.querySelectorAll(".rs-tab"));
  var panels = Array.prototype.slice.call(track.querySelectorAll(".rs-panel"));
  var STOPS = tabs.map(function (t) { return t.getAttribute("data-step"); });
  var map = document.getElementById("reachMap");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var current = null;

  /* ---------- counting figures ---------- */
  function countUp(el) {
    var from = parseFloat(el.getAttribute("data-from")) || 0;
    var to = parseFloat(el.getAttribute("data-to")) || 0;
    if (reduce || from === to) { el.textContent = to; return; }
    var start = null, dur = 1100;
    if (el._raf) cancelAnimationFrame(el._raf);
    el.textContent = from;
    (function step(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / dur);
      var e = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (t < 1) el._raf = requestAnimationFrame(step);
    })(performance.now());
  }

  /* ---------- show a stop ---------- */
  function show(id, fromMap) {
    if (id === current) return;
    current = id;
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-step") === id;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    panels.forEach(function (p) {
      var on = p.getAttribute("data-step") === id;
      p.classList.toggle("is-active", on);
      if (on) Array.prototype.forEach.call(p.querySelectorAll(".rs-num"), countUp);
    });
    if (!fromMap && window.PucarMap) window.PucarMap.show(id);
  }

  /* ---------- scroll position -> stop ---------- */
  function progress() {
    var r = track.getBoundingClientRect();
    var span = track.offsetHeight - window.innerHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
  }
  function stopFor(p) { return STOPS[Math.min(STOPS.length - 1, Math.floor(p * STOPS.length))]; }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var r = track.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return; // off screen
      show(stopFor(progress()));
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- tabs scroll to the middle of their stop ---------- */
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () {
      var span = track.offsetHeight - window.innerHeight;
      var top = window.scrollY + track.getBoundingClientRect().top + span * ((i + 0.5) / STOPS.length);
      show(STOPS[i]);
      window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
    });
  });

  /* ---------- a state clicked on the map shows its panel ---------- */
  if (map) map.addEventListener("mapselect", function (e) {
    if (STOPS.indexOf(e.detail) !== -1) show(e.detail, true);
  });

  // count the first stop's figures when the section first comes into view
  current = STOPS[0];
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      var p = track.querySelector(".rs-panel.is-active");
      if (p) Array.prototype.forEach.call(p.querySelectorAll(".rs-num"), countUp);
    }, { threshold: 0.2 });
    io.observe(track);
  }
  onScroll();
})();
