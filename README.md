# Xiomy | Web Designer · landing

HTML, CSS y JavaScript puros: sin framework, sin instalar nada. Se puede subir tal cual a GitHub.

```
index.html          Página: hero, mapa (marcador), trabajos, ruta, proceso y FAQ (marcadores)
css/styles.css      Paleta oficial (variables), base, cabecera + logo, botones, resto de secciones
css/hero.css        Solo el hero (3 capas, visor, señal de paso al mapa, móvil, movimiento reducido)
js/hero.js          Profundidad del hero: scroll + paralaje de ratón (opcional: sin él el hero se ve igual)
js/main.js          Pestañas y vídeo de la sección Trabajos
assets/img/         hero-riga.jpg (fondo) · xiomy-cutout.webp (recorte)
assets/logo/        Logo XM en marfil y en café (SVG)
```

Verla en local: `python3 -m http.server 3000` y abre <http://localhost:3000>.

## Hero
- **Capa 1 (z 1)** fondo: `hero-riga.jpg` a sangre, con degradado lateral y fundido inferior hacia el mapa.
- **Capa 2 (z 2)** texto a la izquierda; "con" pasa ligeramente por detrás de la silueta.
- **Capa 3 (z 3)** `xiomy-cutout.webp` a la derecha del centro, 64 % de la altura del viewport, apoyada abajo, con sombra ambiental.
- Visor (esquinas + `REC · RIGA`) y señal `EXPLORAR LA RUTA ↓`: decorativos (`aria-hidden`).
- Al bajar, el hero se desvanece hacia `#mapa`. "Ver mis webs" y la señal enlazan a `#mapa`.
- `prefers-reduced-motion`: sin paralaje ni movimiento de scroll, sin parpadeo REC ni línea animada, logo sin animación.

### Recursos de imagen
- `hero-riga.jpg` es **la parte superior de tu foto original** (sin ti), para que no aparezcas duplicada detrás del recorte.
- `xiomy-cutout.webp` está reconstruido a partir del original en alta resolución, usando tu recorte como máscara (el que enviaste era de 431×578 px y se veía borroso a tamaño grande).

### Ajustes rápidos (en `css/hero.css`)
- Tamaño del recorte: `.hero__cutout { height: min(64vh, 860px) }` (entre 58 y 65 vh)
- Posición del recorte: `left: 65%`
- Cuánto pasa el texto por detrás: tamaño del `h1` y `left` del recorte

## Pendiente
- [ ] Cambiar `TUNUMERO` por tu WhatsApp (2 sitios en `index.html`: menú y botón del hero), con prefijo y sin + ni espacios.
- [ ] Sustituir los marcadores `#mapa` (Mapa Báltico), `#proceso` y `#faq` por sus secciones reales.
- [ ] Quitar `<meta name="robots" content="noindex">` al publicar en el dominio definitivo.
- [ ] Alojar las fuentes (Sora, DM Sans, Instrument Serif) en `assets/fonts/`.
- [ ] Menú en móvil: los enlaces de texto se ocultan por debajo de 900 px (queda el botón `Quiero mi web`).
