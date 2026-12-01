/* Cabecera fija con cristal al hacer scroll + acordeón de preguntas frecuentes (una abierta a la vez). */
(function () {
  "use strict";

  /* Cabecera: transparente arriba; al empezar a hacer scroll, cristal oscuro translúcido */
  var nav = document.querySelector(".site-nav");
  if (nav) {
    var sync = function () { nav.classList.toggle("is-scrolled", window.scrollY > 8); };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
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
