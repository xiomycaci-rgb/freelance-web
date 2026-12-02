/* Hero · profundidad editorial. Solo mejora: el hero se ve completo sin este archivo.
   - Scroll: capas a distinta velocidad + el hero se desvanece hacia el Mapa Báltico (--p).
   - Ratón (solo puntero fino): paralaje muy suave entre capas (--mx / --my).
   - Sin encaje automático: el scroll es 100 % libre (solo el position:sticky suave del hero, sin scroll-snap ni scrollTo).
   - prefers-reduced-motion: sin paralaje de ratón ni movimiento de scroll; solo el desvanecido. */
(function () {
  "use strict";
  var hero = document.getElementById("hero");
  if (!hero) return;

  var card = document.getElementById("trabajos");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var fine = matchMedia("(hover: hover) and (pointer: fine)");
  var onScreen = true, ticking = false;

  /* ---- scroll → --p ---- */
  function update() {
    ticking = false;
    var top = card ? card.getBoundingClientRect().top : innerHeight;       /* posición del mapa que sube */
    var p = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight - 20)));
    hero.style.setProperty("--p", p.toFixed(3));
    hero.style.visibility = top <= 20 ? "hidden" : "";                      /* ya cubierto por el mapa */
    hero.style.pointerEvents = p > 0.5 ? "none" : "";
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  update();


  /* ---- ratón → --mx / --my (con suavizado) ---- */
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  function loop() {
    cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
    hero.style.setProperty("--mx", cx.toFixed(3));
    hero.style.setProperty("--my", cy.toFixed(3));
    raf = (onScreen && (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002)) ? requestAnimationFrame(loop) : 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }

  hero.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || reduce.matches || !fine.matches) return;
    var r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    kick();
  });
  hero.addEventListener("pointerleave", function () { tx = ty = 0; kick(); });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; if (onScreen) kick(); }).observe(hero);
  }
})();
