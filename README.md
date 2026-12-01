# Xiomy | Web Designer

Web estática (HTML + CSS + JS, sin build). Sube la carpeta a GitHub → Vercel.

**Probar en local:** los módulos ES necesitan http, no `file://`:
`python3 -m http.server` y abre http://localhost:8000

## Estructura
- `index.html` · cabecera fija + hero + `#trabajos` (mapa) + `#proceso` + `#sobre-mi` + `#faq` + `#contacto` + footer
- `css/styles.css` tokens, menú, botones · `css/hero.css` hero · `css/map.css` mapa claro + ventana emergente
- `css/process.css` sección «Cómo trabajo» · `src/process/traveler.js` punto viajero y línea de tiempo
- `css/about.css` sección «Sobre mí» · foto en `assets/img/xiomy-about.webp`
- `js/hero.js` scroll/paralaje del hero · `src/main.js` arranca mapa y punto viajero
- `src/data/projects.js` **aquí se añaden ciudades y proyectos** (contadores, pins y ruta salen solos)
- `src/map/europe.js` geometría del mapa (generada con `tools/build-europe-map.mjs`) · `route-map.js` · `modal.js`
- `projects/` vídeos y posters (ver `LEEME.txt`)

## Punto viajero (nace del logo y recorre toda la página)
Un único punto fijo (`src/journey/dot.js` + `css/journey.css`, decorativo y `aria-hidden`): al terminar la animación del logo, el punto del logo XM «nace» (más grande, con aro que respira y botando). Al hacer scroll baja en curva hasta Tallin; en cuanto se ve la primera ciudad el vuelo se completa solo (≈1 s) aunque se pare el scroll. Entonces **acompaña el dibujo de la ruta**: va en la cabeza de la línea punteada Tallin → Riga → Vilna → Varsovia (≈3,4 s, con una pausa breve en cada ciudad) y cada pin aparece cuando él llega. Después se queda flotando mientras el mapa sube y, cuando «Cómo trabajo» llega a la línea de lectura, se posa al inicio de la curva y sigue por ella ligado al scroll. Si se sube hasta arriba, vuelve al logo.
- Los pins, los contadores y las ventanas de webs son los de siempre (`route-map.js` y `projects.js`); el punto solo marca el ritmo del dibujo (`initRouteMap(root, { autoplay:false })`).
- Red de seguridad: si el mapa lleva 4,5 s a la vista y la ruta no ha empezado, se dibuja entera. Si el punto falla, `src/main.js` lo desactiva y la ruta se dibuja sola como en v20.
- Con `prefers-reduced-motion` no se activa: el logo conserva su punto y el mapa y la curva aparecen ya dibujados.
- Ajustes: duración de la ruta y pausas en `dot.js` (`520 + 1500 * fracción`, `PAUSE`), duración del vuelo (`FLY`), tamaño y colores en `css/journey.css`, y la línea de lectura `READ` (igual que en `traveler.js`).

## Transición hero → mapa
El hero es `position:sticky`: se queda quieto, se contrae a `scale(.94)` y baja su brillo mientras la tarjeta clara (100vh) sube por encima. Las fronteras se dibujan con el scroll; la ruta punteada se dibuja sola (≈2,6 s) al entrar el mapa en pantalla y cada pin aparece cuando la línea llega a su ciudad. Al parar el scroll a medio camino, el mapa se asienta como bloque completo (`settle()` en `js/hero.js`). Con `prefers-reduced-motion` el mapa aparece ya dibujado.

## Cómo trabajo (`#proceso`)
Los 4 pasos están en el HTML de `index.html`. `src/process/traveler.js` dibuja un sendero SVG curvo en S que pasa por el nodo de cada paso (01 y 03 a la izquierda, 02 y 04 a la derecha), mueve el punto viajero exactamente por esas curvas, rellena el camino en `#B09D83` y enciende cada paso al tocar su nodo. Sobre el mapa claro el punto se agranda y lleva un aro espresso para verse mejor. En móvil el sendero va pegado a la izquierda. Con movimiento reducido todo aparece ya encendido. Solo usa la paleta, sin terracota.

## Añadir un proyecto
En `CITIES` de `src/data/projects.js`, dentro de `projects` de la ciudad: `id, name, category, description, video, poster, url`. Sube el vídeo a `projects/` y pon `video: '/projects/nombre.mp4'`. `url` vacío = sin botón «Visitar sitio». Una ciudad con 1 proyecto muestra ✕; con 2 o más, el contador. El orden de `CITIES` es el de la ruta punteada.

## Vercel
`vercel.json` fuerza a publicar la raíz del proyecto. Importante: no llames `public` a ninguna carpeta; Vercel publicaría solo esa carpeta y daría 404.

## Pendiente
- Contacto ya configurado: WhatsApp +34 624 409 049 y correo xiomycardecie01@outlook.es (en `index.html` y `CONTACT.whatsapp` de `src/data/projects.js`).
- Quitar `noindex` al publicar; autoalojar las fuentes.

## Cabecera fija, FAQ, cierre y footer
- La cabecera (`.site-nav`) está FUERA del hero a propósito: el hero usa `transform`/`filter` y rompería `position:fixed`. `js/site.js` le añade `.is-scrolled` (cristal oscuro) al hacer scroll.
- `css/closing.css` · FAQ (acordeón, una abierta a la vez; sin JS se leen todas), cierre `#contacto` y footer. Las respuestas del FAQ también van como datos estructurados (JSON-LD) en `index.html`: si cambias un texto, cámbialo en los dos sitios.
