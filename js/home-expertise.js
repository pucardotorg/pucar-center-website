/* Homepage "three fronts" diagram: hovering or focusing a front in the
   list, or its circle, lights that circle and dims the other two. */
(function () {
  var sec = document.querySelector(".expertise--venn");
  if (!sec) return;
  var parts = sec.querySelectorAll("[data-front]");
  function set(id) {
    if (id) sec.setAttribute("data-active", id); else sec.removeAttribute("data-active");
    Array.prototype.forEach.call(parts, function (el) {
      el.classList.toggle("is-on", el.getAttribute("data-front") === id);
    });
  }
  Array.prototype.forEach.call(parts, function (el) {
    var id = el.getAttribute("data-front");
    el.addEventListener("mouseenter", function () { set(id); });
    el.addEventListener("mouseleave", function () { set(null); });
    el.addEventListener("focus", function () { set(id); });
    el.addEventListener("blur", function () { set(null); });
  });
})();
