/* Xiomy | Web Designer · comportamiento
   1. Intro: el logo XM se dibuja, aparece el punto, cae hasta las fotos y se vuelve la lente del collage.
   2. Collage: el punto (cursor) deja ver las fotos en color; en móvil se mueve solo.
   3. Trabajos: pestañas de proyectos y vídeo dentro del ordenador (solo se reproduce cuando se ve).
   La intro sale una vez por sesión (añade ?intro a la dirección para verla otra vez). */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var root = document.documentElement;
  var col = $("#collage"), lit = $("#lit"), dot = $("#dot"), lens = $("#lens"), intro = $("#intro"), skip = $("#skip"), hint = $("#hint");
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var easeBack = function (t) { return 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2); };

  lit.append.apply(lit, [].map.call($("#dim").children, function (n) { return n.cloneNode(true); }));   // copia en color

  var vw, vh, R, mx, my, tx, ty, k = 1, lr = 0, ptr = false, seen = false, live = false, introOn = !root.classList.contains("no-intro");
  var flight = null, grow = null, pop = 0, popK = 1, done = false, timer = 0, release = null;

  function size() {
    var r = col.getBoundingClientRect();
    vw = r.width; vh = r.height; R = vw < 700 ? 120 : 170;
    if (mx == null) { mx = tx = vw / 2; my = ty = vh * .5; }
    if (live) lr = R;
  }
  addEventListener("resize", size); size();
  col.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || !live) return;
    ptr = true;
    var r = col.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
    if (!seen) { seen = true; hint.textContent = "Sigue explorando y desliza"; }
  });

  /* ---------------- bucle de dibujo ---------------- */
  function frame(now) {
    if (pop) { var q = Math.min(1, (now - pop) / 450); k = popK * easeBack(q); if (q >= 1) { pop = 0; k = popK; } }
    if (flight) {
      var p = Math.min(1, (now - flight.t0) / flight.d), e = ease(p);
      mx = flight.x0 + (flight.x1 - flight.x0) * e; my = flight.y0 + (flight.y1 - flight.y0) * e;
      k = flight.k0 + (1 - flight.k0) * e;
      if (p >= 1) { var f = flight; flight = null; tx = mx; ty = my; f.end(); }
    } else if (live) {
      if (!ptr || RM) { var t = now / 1000; tx = vw * (.5 + .3 * Math.sin(t * .55)); ty = vh * (.5 + .22 * Math.sin(t * .9 + 1)); }
      mx += (tx - mx) * .14; my += (ty - my) * .14;
    }
    if (grow) { var g = Math.min(1, (now - grow.t0) / 700); lr = R * easeOut(g); if (g >= 1) grow = null; }
    lit.style.setProperty("--x", mx + "px"); lit.style.setProperty("--y", my + "px"); lit.style.setProperty("--r", lr + "px");
    dot.style.transform = "translate(" + mx + "px," + my + "px) scale(" + k + ")";
    lens.style.width = lens.style.height = lr * 2 + "px";
    lens.style.transform = "translate(" + (mx - lr) + "px," + (my - lr) + "px)";
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------------- intro ---------------- */
  function wait(ms) { return new Promise(function (r) { release = r; timer = setTimeout(r, ms); }); }
  function finish() {                                           // estado final (también al saltar la intro)
    if (done) return; done = true; clearTimeout(timer); if (release) release();
    flight = null; grow = null; pop = 0;
    intro.classList.add("fill", "out"); root.classList.add("dot-on"); root.classList.remove("intro-on");
    col.classList.add("photos", "live");
    k = 1; lr = R; mx = tx = vw / 2; my = ty = vh * .5; live = true; skip.textContent = "Entrar";
    try { sessionStorage.setItem("xm-intro", "1"); } catch (e) {}
  }
  function runIntro() {
    root.classList.add("intro-on"); skip.textContent = "Saltar";
    intro.classList.add("draw");
    wait(1500).then(function () {
      if (done) return; intro.classList.add("fill"); return wait(500);
    }).then(function () {
      if (done) return;
      var c = $("#introDot").getBoundingClientRect(), r = col.getBoundingClientRect();
      mx = tx = c.left + c.width / 2 - r.left; my = ty = c.top + c.height / 2 - r.top; k = c.width / 16;   // el punto sale del punto del logo
      popK = k; k = 0.01; pop = performance.now(); root.classList.add("dot-on"); return wait(650);   // el punto nace con un rebote
    }).then(function () {
      if (done) return;
      intro.classList.add("out"); col.classList.add("photos");
      flight = { t0: performance.now(), d: 1100, x0: mx, y0: my, x1: vw / 2, y1: vh * .5, k0: k, end: function () {   // el punto baja hasta las fotos
        if (done) return; live = true; grow = { t0: performance.now() }; col.classList.add("live"); skip.textContent = "Entrar";
        root.classList.remove("intro-on"); done = true;
        try { sessionStorage.setItem("xm-intro", "1"); } catch (e) {}
      } };
    });
    setTimeout(finish, 7500);                                   // seguro: la intro nunca se queda atascada
  }
  skip.addEventListener("click", function (e) { if (!done) { e.preventDefault(); finish(); } });
  addEventListener("keydown", function (e) { if (!done && (e.key === "Escape" || e.key === "Enter" || e.key === " ")) finish(); });
  addEventListener("wheel", function () { if (!done) finish(); }, { passive: true });
  addEventListener("touchstart", function () { if (!done) finish(); }, { passive: true });

  if (introOn && !RM) runIntro();
  else { done = true; live = true; lr = R; col.classList.add("photos", "live"); root.classList.add("dot-on"); }

  /* ---------------- trabajos: pestañas y vídeo ---------------- */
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
