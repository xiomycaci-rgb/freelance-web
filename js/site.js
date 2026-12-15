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
