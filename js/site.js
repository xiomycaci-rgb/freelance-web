/* Cabecera fija con cristal al hacer scroll + acordeón de preguntas frecuentes (una abierta a la vez). */
(function () {
  "use strict";

  /* Cabecera: transparente durante la apertura; después, cristal oscuro translúcido */
  var nav = document.querySelector(".site-nav");
  var hero = document.getElementById("hero");
  if (nav) {
    /* Durante la apertura (escena fija sobre la foto) la cabecera va transparente; el cristal llega cuando la escena se va */
    var sync = function () {
      var at = hero ? hero.offsetHeight - window.innerHeight - 8 : 8;
      nav.classList.toggle("is-scrolled", window.scrollY > at);
    };
    window.addEventListener("resize", sync);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
  }

  /* Menú móvil: botón ☰ ⇄ ✕ y panel a pantalla completa; se cierra con cualquier enlace, con Esc o al pasar a escritorio */
  var btn = document.querySelector(".menu-btn"), panel = document.getElementById("mnav"), root = document.documentElement;
  if (btn && panel) {
    var setMenu = function (open) {
      root.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.setAttribute("aria-hidden", open ? "false" : "true");
      if (open) { var f = panel.querySelector("a"); if (f) f.focus({ preventScroll: true }); }
    };
    btn.addEventListener("click", function () { setMenu(!root.classList.contains("menu-open")); });
    panel.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });   // el enlace navega a su sección tras cerrar
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("menu-open")) { setMenu(false); btn.focus(); } });
    window.matchMedia("(min-width:768px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });
  }

  /* FAQ */
  var items = [].slice.call(document.querySelectorAll(".faq__item"));
  function set(item, open) {
    item.classList.toggle("is-open", open);
    item.querySelector(".faq__q").setAttribute("aria-expanded", open ? "true" : "false");
  }
  items.forEach(function (item) {
    item.querySelector(".faq__q").addEventListener("click", function () {
      var willOpen = !item.classList.contains("is-open");
      items.forEach(function (o) { set(o, false); });      // una a la vez
      set(item, willOpen);
    });
  });
})();
