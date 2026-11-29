# Xiomy | Web Designer · landing

HTML, CSS y JavaScript puros: sin framework, sin instalar nada. Se puede subir tal cual a GitHub.

```
index.html          La página (collage, hero, trabajos)
css/styles.css      Estilos y paleta (variables --c0 … --hu al inicio)
js/main.js          Intro del logo, lente del collage y pestañas de trabajos
assets/img/         Las 4 fotos del collage
assets/logo/        Logo XM en hueso y en café (SVG)
assets/video/       Aquí van las grabaciones de tus webs
favicon.svg         Icono de la pestaña (XM con su punto)
```

## Verla en tu computadora
Desde la carpeta: `python3 -m http.server 3000` y abre <http://localhost:3000>.
(Con doble clic en index.html también se ve, pero algunas cosas pueden fallar.)

La intro sale **una vez por sesión**. Para verla otra vez añade `?intro` a la dirección.
Con **Saltar** (o cualquier tecla, clic o scroll) se salta. Con "reducir movimiento" no hay intro.

## Subir a GitHub (sin comandos)
1. En github.com: **New repository** → nombre `xiomy-web` → Create (sin README).
2. En el repositorio nuevo: **uploading an existing file** y arrastra **el contenido** de la carpeta (no la carpeta) → **Commit changes**.

## Subir a GitHub (con comandos)
```bash
cd xiomy-web
git init && git add . && git commit -m "Landing de Xiomy: intro, collage y trabajos"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/xiomy-web.git
git push -u origin main
```

## Verla en línea
- **GitHub Pages:** Settings → Pages → Branch `main` / carpeta `/ (root)` → Save. Queda en `https://TU-USUARIO.github.io/xiomy-web/`.
- **Vercel:** Add New → Project → importa el repositorio → Framework "Other" → Deploy. Cada `git push` la actualiza.

## Cambiar cosas
- **Fotos del collage:** reemplaza los archivos de `assets/img/` (mismo nombre) o edita las 4 etiquetas `<figure>` de `index.html`. La 4.ª y la 3.ª son provisionales ("Tu foto 3", fachada). Ideal: 1000 px de lado largo, JPG o WebP.
- **Etiquetas de las fotos** (Riga, etc.): el texto de cada `<figcaption class="tag">`.
- **Videos de tus webs:**
  1. Graba cada web (1440×900, 6 a 10 s, sin sonido) y expórtala en MP4 (y WebM si puedes), de 1 a 2 MB.
  2. Guárdala en `assets/video/`, por ejemplo `la-pepa.mp4`.
  3. En el botón del proyecto de `index.html` añade `data-src="assets/video/la-pepa.mp4"`. Se reproduce solo cuando se ve y se pausa al salir.
  4. Cambia `data-n` (nombre) y `data-t` (descripción corta) de cada botón.
- **Colores:** variables al inicio de `css/styles.css`.

## Pendiente antes de publicar en el dominio definitivo
- [ ] Quitar `<meta name="robots" content="noindex">` de `index.html` (mientras esté, Google no la indexa).
- [ ] Añadir `<link rel="canonical">` con el dominio, y un `sitemap.xml`.
- [ ] Alojar las fuentes (Sora y DM Sans) en `assets/fonts/` en vez de Google Fonts (más rápido y más privado).
- [ ] Sustituir "Proyecto 2" y "Proyecto 3" por tus webs reales, con enlace a cada una.
- [ ] Cambiar el texto de la sección "Ruta" y añadir "Quién soy", "Cómo trabajo" y "Contacto".
- [ ] Cambiar los botones "Quiero mi web" (ahora bajan a "Ruta") por tu WhatsApp o correo.
