/* Trabajos: pestañas de proyectos y vídeo dentro del ordenador (solo se reproduce cuando se ve).
   El hero tiene su propio archivo: js/hero.js */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  /* ============================ TRABAJOS ============================ */
  var vid = $("#vid"), ph = $("#ph"), tabs = [].slice.call(document.querySelectorAll(".tabs button"));
  tabs.forEach(function (b) {
    b.addEventListener("click", function () {
      tabs.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      $("#ph-n").textContent = b.dataset.n; $("#cap").textContent = b.dataset.t;
      if (b.dataset.src) { vid.src = b.dataset.src; ph.hidden = true; vid.play().catch(function () {}); }
      else { vid.removeAttribute("src"); ph.hidden = false; }
    });
  });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (vid.getAttribute("src")) { if (e.isIntersecting) vid.play().catch(function () {}); else vid.pause(); } });
  }, { threshold: .4 }).observe(vid);
})();
