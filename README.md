# Xiomy | Web Designer · landing

HTML, CSS y JavaScript puros: sin framework, sin instalar nada. Se puede subir tal cual a GitHub.

```
index.html          La página (hero, trabajos, ruta)
css/styles.css      Estilos y paleta (variables --c0 … --hu al inicio)
js/main.js          Hero animado (mira + capturas) y pestañas de trabajos
assets/img/         hero-riga.jpg (la foto del hero)
assets/logo/        Logo XM en hueso y en café (SVG)
assets/video/       Aquí van las grabaciones de tus webs
favicon.svg         Icono de la pestaña (XM con su punto)
```

## Verla en tu computadora
Desde la carpeta: `python3 -m http.server 3000` y abre <http://localhost:3000>.

## El hero
El texto y la foto están en el HTML desde el primer instante; la animación es una capa encima.

**Secuencia (~3 s, luego en bucle):** el monograma XM se dibuja y se acopla al menú → la X se abre y se vuelve una mira → recorre las 3 etiquetas → se fija en una, los corchetes se cierran, "CAPTURADO" + destello → la etiqueta se vuelve una ventana de navegador → contador "Negocios capturados".

- **Escritorio:** la mira sigue al cursor con suavidad. Al pasar por una etiqueta la captura; clic (en la etiqueta o en la ventana) lleva a ese proyecto en Trabajos. Si el cursor sale del hero, vuelve el modo automático.
- **Móvil / tablet:** sin cursor personalizado; la mira recorre sola las etiquetas y se puede tocar una.
- **Reducir movimiento:** foto estática, mira estática, nada automático.

## Cambiar cosas
- **WhatsApp:** en `index.html` busca `TUNUMERO` (2 sitios: menú y botón del hero) y pon tu número con prefijo, sin + ni espacios.
- **Título y subtítulo del hero:** `<h1>` y `<p class="sub">` en `index.html`.
- **Foto del hero:** reemplaza `assets/img/hero-riga.jpg` (mismo nombre). Ideal: vertical 3:4, 1500 px de alto o más, JPG/WebP.
- **Etiquetas de negocios:** los 3 `<a class="target">` del hero. `data-n` = nombre, `data-k` = tipo, `data-url` = lo que se ve en la barra de la ventana. El orden es el de las pestañas de Trabajos. Posiciones: `.t0 .t1 .t2` en `css/styles.css` (hay un bloque para escritorio y otro para móvil).
- **Vídeo dentro de la ventana del hero:** añade `data-src="assets/video/la-pepa.mp4"` a la etiqueta. Sin vídeo se ve una página de ejemplo que se desplaza.
- **Videos de la sección Trabajos:**
  1. Graba cada web (1440×900, 6 a 10 s, sin sonido) y expórtala en MP4 (y WebM si puedes), de 1 a 2 MB.
  2. Guárdala en `assets/video/`, por ejemplo `la-pepa.mp4`.
  3. En el botón del proyecto de `index.html` añade `data-src="assets/video/la-pepa.mp4"`.
  4. Cambia `data-n` (nombre) y `data-t` (descripción corta) de cada botón.
- **Colores:** variables al inicio de `css/styles.css`.

## Subir a GitHub (sin comandos)
1. En github.com: **New repository** → nombre `xiomy-web` → Create (sin README).
2. **uploading an existing file** y arrastra **el contenido** de la carpeta (no la carpeta) → **Commit changes**.

## Verla en línea
- **GitHub Pages:** Settings → Pages → Branch `main` / `/ (root)` → Save.
- **Vercel:** Add New → Project → importa el repositorio → Framework "Other" → Deploy.

## Pendiente antes de publicar en el dominio definitivo
- [ ] Poner tu número en `TUNUMERO` (WhatsApp).
- [ ] Quitar `<meta name="robots" content="noindex">` de `index.html`.
- [ ] Añadir `<link rel="canonical">` con el dominio, y un `sitemap.xml`.
- [ ] Alojar las fuentes (Sora y DM Sans) en `assets/fonts/` en vez de Google Fonts (más rápido y más privado).
- [ ] Revisar las descripciones de Peruvian Terminal y Vinería de Chile en las pestañas de Trabajos.
- [ ] Añadir "Quién soy", "Cómo trabajo" y "Contacto".
