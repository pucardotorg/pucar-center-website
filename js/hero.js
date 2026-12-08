/* PUCAR Centre homepage hero (Dec 2026)
   1. Rotating ideas: "In the courts of the future, <idea>". The ideas are
      read from the "future we imagine" cards (.future-idea) further down
      the page, so editing those cards updates the hero as well.
   2. Background video: muted, looping, starts at a random point in the
      middle of the clip, and fades in only once it is actually playing
      (until then the poster frame shows).
   3. A play button opens the film (with sound) in a modal <dialog>;
      the background pauses while it is open. Esc, the close button or a
      click outside the film dismisses it.
   4. One pause button stops both (WCAG 2.2.2). Reduced-motion visitors
      start paused with the poster frame. Everything also pauses while the
      hero is off screen or the tab is hidden. */
(function () {
  var hero = document.getElementById("intro");
  var rot = document.getElementById("heroRotator");
  var pauseBtn = document.getElementById("heroPause");
  var video = document.getElementById("heroVideo");
  if (!hero || !rot) return;

  var DURATION = 4200; // ms each idea stays up
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- ideas ---------- */
  var ideas = Array.prototype.map.call(document.querySelectorAll(".future-idea"), function (el) {
    var t = (el.textContent || "").trim();
    // "Evidence is..." -> "evidence is..." to follow "In the courts of the future,"
    return /^[A-Z](?![A-Z0-9])/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; // keeps acronyms (DRISTI, ON Court)
  }).filter(Boolean);
  if (!ideas.length) ideas = [rot.textContent.trim()];

  rot.innerHTML = "";
  var spans = ideas.map(function (t, i) {
    var s = document.createElement("span");
    s.className = "hero-idea" + (i === 0 ? " is-active" : "");
    s.textContent = t;
    rot.appendChild(s);
    return s;
  });


  var current = 0, timer = null, paused = reduce, visible = true;

  function go(i) {
    if (i === current) return;
    var prev = current;
    spans[prev].classList.remove("is-active");
    spans[prev].classList.add("is-leaving");
    setTimeout(function () { spans[prev].classList.remove("is-leaving"); }, 700);
    spans[i].classList.add("is-active");
    current = i;
    restart();
  }
  function restart() {
    clearTimeout(timer);
    if (!paused && visible && ideas.length > 1) {
      timer = setTimeout(function () { go((current + 1) % ideas.length); }, DURATION);
    }
  }

  /* ---------- video: random start in the middle, fade in when playing ---------- */
  var videoReady = false;
  function playVideo() {
    if (!video || paused || !visible) return;
    var p = video.play();
    if (p && p.catch) p.catch(function () { /* autoplay blocked: poster stays */ });
  }
  if (video) {
    video.muted = true; // belt and braces for autoplay policies
    var startAt = function () {
      var d = video.duration;
      if (!isFinite(d) || d <= 0) return;
      video.currentTime = d * (0.15 + Math.random() * 0.7);
    };
    var reveal = function () {
      if (videoReady) return;
      videoReady = true;
      hero.classList.add("video-ready");
      playVideo();
    };
    video.addEventListener("loadedmetadata", startAt, { once: true });
    video.addEventListener("seeked", reveal, { once: true });
    video.addEventListener("playing", function () { hero.classList.add("video-playing"); });
    // if the server can't seek (no range support), start wherever it can
    setTimeout(reveal, 3000);
    if (video.readyState >= 1) startAt();
  }

  /* ---------- pause / play ---------- */
  function setPaused(p) {
    paused = p;
    hero.classList.toggle("is-paused", p);
    if (pauseBtn) {
      pauseBtn.setAttribute("aria-pressed", p ? "true" : "false");
      pauseBtn.setAttribute("aria-label", p ? "Play the moving ideas and video" : "Pause the moving ideas and video");
    }
    if (p) { clearTimeout(timer); if (video) video.pause(); }
    else { restart(); if (videoReady) playVideo(); }
  }
  if (pauseBtn) pauseBtn.addEventListener("click", function () { setPaused(!paused); });
  setPaused(paused);

  /* ---------- stop work while off screen or in a background tab ---------- */
  function setVisible(v) {
    if (v === visible) return;
    visible = v;
    hero.classList.toggle("is-offscreen", !v);
    if (!v) { clearTimeout(timer); if (video) video.pause(); }
    else if (!paused) { restart(); if (videoReady) playVideo(); }
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { setVisible(es[0].isIntersecting && !document.hidden); }, { threshold: 0.05 }).observe(hero);
  }
  document.addEventListener("visibilitychange", function () {
    var r = hero.getBoundingClientRect();
    setVisible(!document.hidden && r.bottom > 0 && r.top < window.innerHeight);
  });

  /* ---------- film modal ---------- */
  var playBtn = document.getElementById("heroPlay");
  var modal = document.getElementById("filmModal");
  var film = document.getElementById("filmVideo");
  var closeBtn = document.getElementById("filmClose");
  if (playBtn && modal && film && typeof modal.showModal === "function") {
    var wasPaused = false;
    playBtn.addEventListener("click", function () {
      if (!film.getAttribute("src")) film.setAttribute("src", film.getAttribute("data-src"));
      wasPaused = paused;
      setPaused(true);
      modal.showModal();
      document.body.classList.add("modal-open");
      var p = film.play();
      if (p && p.catch) p.catch(function () {});
    });
    var close = function () { if (modal.open) modal.close(); };
    if (closeBtn) closeBtn.addEventListener("click", close);
    // click on the dimmed area (the dialog itself, not the film) closes it
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    modal.addEventListener("close", function () {
      film.pause();
      document.body.classList.remove("modal-open");
      if (!wasPaused) setPaused(false);
      playBtn.focus();
    });
  } else if (playBtn && film) {
    // very old browsers without <dialog>: open the film file directly
    playBtn.addEventListener("click", function () { window.location.href = film.getAttribute("data-src"); });
  }
})();
