/* Xiomy | Web Designer · comportamiento
   1. Hero: una mira recorre las etiquetas de negocios, las "captura" y las convierte en una ventana de navegador.
      - Escritorio: la mira sigue al cursor (con suavidad); al pasar por una etiqueta la captura; clic = ir a ese proyecto.
      - Móvil / tablet: sin cursor personalizado; la mira recorre las etiquetas sola y se puede tocar una.
      - Con "reducir movimiento": foto estática, mira estática, nada automático.
   2. Trabajos: pestañas de proyectos y vídeo dentro del ordenador (solo se reproduce cuando se ve).
   El texto del hero NO depende de este archivo: está en el HTML desde el primer instante. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse = !matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ============================ HERO ============================ */
  var hero = $("#hero"), ret = $("#ret"), br = $("#br"), tag = $("#tag"), flash = $("#flash"),
      win = $("#win"), cnt = $("#cn"), count = $("#count"), wvid = win.querySelector("video");
  var labels = [].slice.call(document.querySelectorAll(".target"));
  var cx = 0, cy = 0, tx = 0, ty = 0;                 // posición de la mira (actual y destino), en px del hero
  var mode = "auto", run = 0, cur = null, locked = false, visible = false, raf = 0, started = false;
  var tm = [], winTimer = 0, winOpen = false, winLabel = null, winRect = null, captured = [];

  function rel(el) {
    var h = hero.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height };
  }
  function ctr(el) { var r = rel(el); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
  function home() {
    var h = hero.getBoundingClientRect();
    return innerWidth <= 820 ? { x: h.width * .5, y: h.height * .72 } : { x: h.width * .72, y: h.height * .5 };
  }
  function box(el, x, y, w, h) {
    el.style.left = x + "px"; el.style.top = y + "px"; el.style.width = w + "px"; el.style.height = h + "px";
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wait(ms, id) { return new Promise(function (r) { setTimeout(function () { r(id === run); }, ms); }); }

  /* ---- bucle de dibujo: la mira persigue su destino con lerp ---- */
  function frame() {
    raf = 0; if (!visible) return;
    cx += (tx - cx) * .16; cy += (ty - cy) * .16;
    ret.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)";
    if (!locked) { box(br, cx - 46, cy - 46, 92, 92); }
    if (mode === "manual") hit();
    raf = requestAnimationFrame(frame);
  }

  /* ---- captura de una etiqueta ---- */
  function lockOn(el, t) {
    release(true);
    cur = el; locked = true;
    var r = rel(el);
    br.classList.add("lock", "on"); br.classList.remove("hide"); ret.classList.add("lock");
    box(br, r.x - 9, r.y - 9, r.w + 18, r.h + 18);                       // los corchetes se cierran
    tm.push(setTimeout(function () { shutter(r); showTag(r); addCount(el); }, t.f));   // CAPTURADO + destello
    tm.push(setTimeout(function () { openWin(el); }, t.w));              // la etiqueta se vuelve ventana
  }
  function release(quiet) {
    tm.forEach(clearTimeout); tm = [];
    tag.classList.remove("show");
    if (winOpen) closeWin();
    cur = null; locked = false;
    ret.classList.remove("lock", "hide"); br.classList.remove("hide");
    setTimeout(function () { if (!locked) br.classList.remove("lock"); }, 440);
  }
  function shutter(r) {
    var w = r.w * 1.5, h = r.h * 3.2;
    box(flash, r.x + r.w / 2 - w / 2, r.y + r.h / 2 - h / 2, w, h);
    flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
  }
  function showTag(r) {
    tag.style.left = (r.x - 9) + "px";
    tag.style.top = (r.y < 90 ? r.y + r.h + 14 : r.y - 9 - 24) + "px";
    tag.classList.add("show");
  }
  function addCount(el) {
    if (captured.indexOf(el) < 0) captured.push(el);
    cnt.textContent = ("0" + captured.length).slice(-2);
    count.classList.remove("tick"); void count.offsetWidth; count.classList.add("tick");
  }

  /* ---- ventana de navegador ---- */
  function openWin(el) {
    clearTimeout(winTimer);
    if (winLabel && winLabel !== el) winLabel.classList.remove("cap");
    winLabel = el;
    var r = rel(el), hw = hero.getBoundingClientRect();
    var small = hw.width <= 820;
    var W = small ? Math.min(270, hw.width - 32) : 340, H = Math.round(W * .64);
    var minY = small ? $(".cta").getBoundingClientRect().bottom - hw.top + 14 : 76;   // en móvil, nunca tapa los botones
    var x = clamp(r.x + r.w / 2 - W / 2, 16, hw.width - W - 16);
    var y = clamp(r.y + r.h / 2 - H / 2, minY, Math.max(minY, hw.height - H - 56));
    win.querySelector(".url").textContent = el.dataset.url || el.dataset.n;
    win.querySelector(".nm").textContent = el.dataset.n;
    win.querySelector(".k").textContent = el.dataset.k || "";
    if (el.dataset.src) { wvid.src = el.dataset.src; win.classList.add("vid"); wvid.play().catch(function () {}); }
    else { win.classList.remove("vid"); wvid.removeAttribute("src"); }
    win.classList.add("nt", "show"); box(win, r.x, r.y, r.w, r.h); win.style.borderRadius = "99px";
    void win.offsetWidth; win.classList.remove("nt");
    box(win, x, y, W, H); win.style.borderRadius = "12px"; win.classList.add("big");
    el.classList.add("cap");
    winRect = { x: x, y: y, w: W, h: H }; winOpen = true;
    br.classList.add("hide"); tag.classList.remove("show");
    if (mode === "auto") ret.classList.add("hide");
  }
  function closeWin() {
    var el = winLabel; winOpen = false;
    if (!el) return;
    var r = rel(el);
    win.classList.remove("big"); box(win, r.x, r.y, r.w, r.h); win.style.borderRadius = "99px";
    clearTimeout(winTimer);
    winTimer = setTimeout(function () { win.classList.remove("show"); el.classList.remove("cap"); wvid.pause(); }, 560);
  }

  /* ---- escritorio: la mira sigue al cursor y captura al pasar por una etiqueta ---- */
  function hit() {
    if (cur) {
      var r = rel(cur), m = 36;
      var inL = cx > r.x - m && cx < r.x + r.w + m && cy > r.y - m && cy < r.y + r.h + m;
      var inW = winOpen && winRect && cx > winRect.x && cx < winRect.x + winRect.w && cy > winRect.y && cy < winRect.y + winRect.h;
      if (!inL && !inW) release();
      return;
    }
    for (var i = 0; i < labels.length; i++) {
      var q = rel(labels[i]), n = 10;
      if (cx > q.x - n && cx < q.x + q.w + n && cy > q.y - n && cy < q.y + q.h + n) { lockOn(labels[i], { f: 90, w: 380 }); break; }
    }
  }
  function toManual() {
    run++; release(); mode = "manual";
    ret.classList.add("on", "open"); br.classList.add("on");
  }
  function toAuto() {
    mode = "auto"; release();
    if (visible) startAuto(false);
  }
  if (!RM) {
    hero.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var h = hero.getBoundingClientRect(); tx = e.clientX - h.left; ty = e.clientY - h.top;
      if (mode !== "manual") toManual();
    });
    hero.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && mode === "manual") toAuto(); });
  }

  /* ---- automático (móvil, y escritorio cuando el cursor no está) ---- */
  function startAuto(first) { auto(++run, first); }
  async function auto(id, first) {
    var n = labels.length, i = 0, P = coarse ? { hop: 300, hold: 1300 } : { hop: 380, hold: 2400 };
    if (first) {
      var h = home(); cx = tx = h.x; cy = ty = h.y;
      ret.style.transform = "translate(" + cx + "px," + cy + "px)";
      ret.classList.add("on");                                   // 0 s: aparece como una X
      if (!await wait(1000, id)) return;
    } else { ret.classList.add("on"); }
    ret.classList.add("open"); br.classList.add("on");           // 1 s: la X se abre y se vuelve mira
    while (id === run) {
      var t = i % n, hop = (first && i === 0) ? 330 : P.hop, seq = [(t + 1) % n, (t + 2) % n, t];
      for (var j = 0; j < 3; j++) {                              // se desplaza entre las etiquetas
        var c = ctr(labels[seq[j]]); tx = c.x; ty = c.y;
        if (!await wait(hop + (j === 2 ? 120 : 0), id)) return;
      }
      lockOn(labels[t], { f: 400, w: 900 });                     // ~2,5 s fija · ~3 s ventana
      if (!await wait(900 + P.hold, id)) return;
      release(); if (!await wait(700, id)) return;
      i++;
    }
  }

  /* ---- etiquetas: clic / toque, y foco con teclado ---- */
  function go(i) {
    var b = document.querySelectorAll(".tabs button")[i]; if (b) b.click();
    $("#trabajos").scrollIntoView({ behavior: RM ? "auto" : "smooth" });
  }
  labels.forEach(function (a, i) {
    a.addEventListener("click", function (e) { e.preventDefault(); go(i); });
    if (RM) return;
    a.addEventListener("focus", function () {
      run++; mode = "focus"; var c = ctr(a); tx = c.x; ty = c.y;
      ret.classList.add("on", "open"); lockOn(a, { f: 80, w: 380 });
    });
    a.addEventListener("blur", function () { if (mode === "focus") toAuto(); });
  });
  win.addEventListener("click", function () { var i = labels.indexOf(winLabel); if (i > -1) go(i); });

  /* ---- arranque ---- */
  function staticReticle() {                                     // reduced-motion: mira quieta junto a la primera etiqueta
    var r = rel(labels[0]); cx = r.x - 44; cy = r.y + r.h / 2;
    ret.style.transform = "translate(" + cx + "px," + cy + "px)";
    ret.classList.add("on", "open");
  }
  if (RM) {
    staticReticle(); addEventListener("resize", staticReticle);
  } else {
    new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting; if (v === visible) return; visible = v;
      if (v) {
        if (!raf) raf = requestAnimationFrame(frame);
        if (mode === "auto") { startAuto(!started); }
        started = true;
      } else { run++; release(); }
    }, { threshold: .25 }).observe(hero);
    addEventListener("resize", function () { if (cur) release(); });
  }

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
