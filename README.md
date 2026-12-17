# Xiomy | Web Designer

Web estática (HTML + CSS + JS, sin build). Sube la carpeta a GitHub → Vercel.

**Probar en local:** los módulos ES necesitan http, no `file://`:
`python3 -m http.server` y abre http://localhost:8000

## Estructura
- `index.html` · cabecera fija + apertura (hero + manifiesto) + `#trabajos` (mapa) + `#proceso` + `#sobre-mi` + `#faq` + `#contacto` + footer
- `css/styles.css` tokens, menú, botones · `css/opening.css` apertura · `css/map.css` mapa claro + ventana emergente
- `css/process.css` sección «Cómo trabajo» · `src/process/traveler.js` punto viajero y línea de tiempo
- `css/about.css` sección «Sobre mí» · foto en `assets/img/xiomy-about.jpg`
- `js/opening.js` animación de la apertura ligada al scroll · `src/main.js` arranca mapa y punto viajero
- `src/data/projects.js` **aquí se añaden ciudades y proyectos** (contadores, pins y ruta salen solos)
- `src/map/europe.js` geometría del mapa (generada con `tools/build-europe-map.mjs`) · `route-map.js` · `modal.js`
- `projects/` vídeos y posters (ver `LEEME.txt`)

## Apertura (hero + manifiesto)
Contenedor de 220vh con escena `sticky` de 100vh (sin scroll-snap). 0→60 %: nombre y botones hacen zoom a scale(6.5) con fade, la foto (`assets/img/hero-cafe.jpg`) se oscurece y el logo XM se dibuja. 60→100 %: aparece el manifiesto y el scroll continúa hacia el mapa. Todo va por `requestAnimationFrame` en `js/opening.js` (variables `--zs --zo --d --lg`). Las fronteras del mapa se dibujan con el scroll; la ruta se dibuja sola al entrar el mapa. Con `prefers-reduced-motion` la apertura es estática.

## Cómo trabajo (`#proceso`)
Los 4 pasos están en el HTML de `index.html`. `src/process/traveler.js` dibuja un sendero SVG curvo en S que pasa por el nodo de cada paso (01 y 03 a la izquierda, 02 y 04 a la derecha), mueve el punto viajero exactamente por esas curvas, rellena el camino en `#B09D83` y enciende cada paso al tocar su nodo. Sobre el mapa claro el punto se agranda y lleva un aro espresso para verse mejor. En móvil el sendero va pegado a la izquierda. Con movimiento reducido todo aparece ya encendido. Solo usa la paleta, sin terracota.

## Añadir un proyecto
En `CITIES` de `src/data/projects.js`, dentro de `projects` de la ciudad: `id, name, category, description, video, poster, url`. Sube el vídeo a `projects/` y pon `video: '/projects/nombre.mp4'`. `url` vacío = sin botón «Visitar sitio». Una ciudad con 1 proyecto muestra ✕; con 2 o más, el contador. El orden de `CITIES` es el de la ruta punteada.

## Vercel
`vercel.json` fuerza a publicar la raíz del proyecto. Importante: no llames `public` a ninguna carpeta; Vercel publicaría solo esa carpeta y daría 404.

## Pendiente
- Contacto ya configurado: WhatsApp +34 624 409 049 y correo xiomycardecie01@outlook.es (en `index.html` y `CONTACT.whatsapp` de `src/data/projects.js`).
- Autoalojar las fuentes.

## Cabecera fija, FAQ, cierre y footer
- La cabecera (`.site-nav`) está FUERA de la apertura a propósito (`position:fixed`). `js/site.js` le añade `.is-scrolled` (cristal oscuro) cuando termina la apertura.
- `css/closing.css` · FAQ (acordeón, una abierta a la vez; sin JS se leen todas), cierre `#contacto` y footer. Las respuestas del FAQ también van como datos estructurados (JSON-LD) en `index.html`: si cambias un texto, cámbialo en los dos sitios.

## Mapa: proyectos publicados
En `src/data/projects.js` cada proyecto tiene `publicado: true/false`. Solo los `true` aparecen en el mapa, en los contadores y en las ventanas; una ciudad sin proyectos publicados sale como «Por conquistar». Helsinki (Mamás Empanadas) está en `false`: cámbialo a `true` cuando subas su vídeo y el pin pasa a «Conquistado».

## Idiomas (ES / EN)
Selector `ES | EN` en el header. Empieza en español y recuerda la elección en `localStorage` (`xm-lang`).
- Textos de la web: `src/data/translations.js` (claves `data-i18n`, `data-i18n-html`, `data-i18n-attr` en `index.html`).
- Proyectos: `category_en` y `description_en` (y `name_en`, `country_en` en las ciudades) en `src/data/projects.js`; si falta el inglés se usa el español.
- WhatsApp: mensaje prellenado en español o inglés según el idioma activo (`wa.message` y `CONTACT.message_en`).
- Lógica: `src/i18n.js`.
