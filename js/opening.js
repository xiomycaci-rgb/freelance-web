/* Apertura · Hero + Manifiesto. Anima la escena fija (sticky) de 220vh con el progreso del scroll.
   Solo transform / opacity (ligero), con requestAnimationFrame. Sin scroll-snap ni scrollTo: subir y bajar es 100 % libre.
     0 %  → 60 %   el nombre hace zoom (scale 1 → 6.5) y se desvanece; la foto se oscurece a espresso; el logo XM se dibuja en la cabecera.
     60 % → 100 %  aparece el manifiesto.
   Publica el progreso del logo en --lg (html) y window.__xmLogo para que el punto viajero (src/process/traveler.js) nazca de él.
   prefers-reduced-motion: no se anima nada (la CSS deja portada y manifiesto estáticos) y el logo aparece completo. */
(function () {
  "use strict";
  var root = document.getElementById("hero");
  if (!root) return;

  var html = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var manifest = root.querySelector(".manifest");
  var clamp = function (v, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, v)); };
  var ease = function (t) { return t * t * (3 - 2 * t); };

  window.__xmLogo = 1;
  if (reduce) return;

  var ticking = false;
  function update() {
    ticking = false;
    var range = root.offsetHeight - innerHeight;                   // 220vh − 100vh de escena fija
    var p = range > 0 ? clamp(-root.getBoundingClientRect().top / range) : 0;

    var t = clamp(p / 0.6);                                         // fase de zoom (0 → 60 %)
    var z = Math.pow(t, 1.35);                                      // arranca suave, acelera hacia la cámara
    var scale = 1 + 5.5 * z;                                        // 1 → 6.5
    var opacity = 1 - clamp((t - 0.04) / 0.78);                     // 1 → 0 antes de llegar al final del zoom
    var dark = ease(clamp(p / 0.55));                               // foto → espresso
    var logo = clamp((p - 0.06) / 0.38);                            // el logo se dibuja mientras el nombre se acerca
    var m = ease(clamp((p - 0.58) / 0.22));                         // manifiesto

    root.style.setProperty("--zs", scale.toFixed(3));
    root.style.setProperty("--zo", opacity.toFixed(3));
    root.style.setProperty("--d", dark.toFixed(3));
    var title = root.querySelector(".opening__title");
    title.style.visibility = opacity <= 0.001 ? "hidden" : "";       // ya no se ve: fuera del flujo de foco y clics
    title.style.pointerEvents = opacity < 0.5 ? "none" : "";

    manifest.style.opacity = m.toFixed(3);
    manifest.style.transform = "translate3d(0," + ((1 - m) * 28).toFixed(1) + "px,0)";
    manifest.style.visibility = m <= 0.001 ? "hidden" : "visible";

    html.style.setProperty("--lg", logo.toFixed(3));
    window.__xmLogo = logo;
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  update();
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
})();
