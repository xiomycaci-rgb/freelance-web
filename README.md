# Xiomy | Web Designer

Web estática (HTML + CSS + JS, sin build). Sube la carpeta a GitHub → Vercel.

**Probar en local:** los módulos ES necesitan http, no `file://`:
`python3 -m http.server` y abre http://localhost:8000

## Estructura
- `index.html` · hero + sección `#trabajos` (mapa) + marcadores `#proceso` / `#faq`
- `css/styles.css` tokens, menú, botones · `css/hero.css` hero · `css/map.css` mapa claro + ventana emergente
- `css/process.css` sección «Cómo trabajo» · `src/process/traveler.js` punto viajero y línea de tiempo
- `js/hero.js` scroll/paralaje del hero · `src/main.js` arranca mapa y punto viajero
- `src/data/projects.js` **aquí se añaden ciudades y proyectos** (contadores, pins y ruta salen solos)
- `src/map/europe.js` geometría del mapa (generada con `tools/build-europe-map.mjs`) · `route-map.js` · `modal.js`
- `projects/` vídeos y posters (ver `LEEME.txt`)

## Transición hero → mapa
El hero es `position:sticky`: se queda quieto, se contrae a `scale(.94)` y baja su brillo mientras la tarjeta clara (100vh) sube por encima. Las fronteras se dibujan con el scroll; la ruta punteada se dibuja sola (≈2,6 s) al entrar el mapa en pantalla y cada pin aparece cuando la línea llega a su ciudad. Al parar el scroll a medio camino, el mapa se asienta como bloque completo (`settle()` en `js/hero.js`). Con `prefers-reduced-motion` el mapa aparece ya dibujado.

## Cómo trabajo (`#proceso`)
Los 4 pasos están en el HTML de `index.html` (zigzag en escritorio, línea a la izquierda en móvil). El punto viajero recorre la ruta del mapa, baja al inicio de la línea y la rellena; cada paso se enciende al tocar su nodo. Con movimiento reducido todo aparece ya encendido. Solo usa la paleta, sin terracota.

## Añadir un proyecto
En `CITIES` de `src/data/projects.js`, dentro de `projects` de la ciudad: `id, name, category, description, video, poster, url`. Sube el vídeo a `projects/` y pon `video: '/projects/nombre.mp4'`. `url` vacío = sin botón «Visitar sitio». Una ciudad con 1 proyecto muestra ✕; con 2 o más, el contador. El orden de `CITIES` es el de la ruta punteada.

## Vercel
`vercel.json` fuerza a publicar la raíz del proyecto. Importante: no llames `public` a ninguna carpeta; Vercel publicaría solo esa carpeta y daría 404.

## Pendiente
- Cambiar `TUNUMERO` (WhatsApp) en `index.html` (2 sitios) y en `CONTACT.whatsapp` de `projects.js`.
- Sustituir `#faq`; quitar `noindex` al publicar; autoalojar las fuentes.
