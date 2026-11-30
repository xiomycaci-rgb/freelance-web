# Xiomy | Web Designer · landing

HTML, CSS y JavaScript puros: sin framework, sin instalar nada. Se puede subir tal cual a GitHub.

```
index.html          Página: hero, mapa (marcador), trabajos, ruta, proceso y FAQ (marcadores)
css/styles.css      Paleta oficial (variables), base, cabecera + logo, botones, resto de secciones
css/hero.css        Solo el hero (3 capas, visor, señal de paso al mapa, móvil, movimiento reducido)
js/hero.js          Profundidad del hero: scroll + paralaje de ratón (opcional: sin él el hero se ve igual)
js/main.js          Pestañas y vídeo de la sección Trabajos
assets/img/         hero-riga.jpg (tu foto original de Riga)
assets/logo/        Logo XM en marfil y en café (SVG)
```

Verla en local: `python3 -m http.server 3000` y abre <http://localhost:3000>.

## Hero
- **Marco:** `#hero` es una tarjeta redondeada (`margin:20px`, `border-radius:24px`, borde `1px #69594D`, `overflow:hidden`) sobre fondo espresso `#160E07`.
- **Capa 1 (z 1)** fondo: `hero-riga.jpg` (tu foto original) con el degradado lateral y fundido inferior. Está **espejada** (`scale(-1.06,1.06)` en `.hero__bg img`) para que salgas a la derecha, lejos del texto. Si no quieres el espejo, cambia a `scale(1.06)` (y en móvil ajusta `object-position`).
- **Capa 2 (z 2)** texto a la izquierda.
- Visor (esquinas + `REC · RIGA`) y señal `EXPLORAR LA RUTA ↓`: decorativos (`aria-hidden`).
- **Scroll:** `js/hero.js` calcula el progreso (`--p`, con un solo listener pasivo + `requestAnimationFrame`) y el marco pasa de `scale(1)` a `scale(0.96)` mientras se desvanece, dando paso a `#mapa` («La ruta de mis webs»).
- `prefers-reduced-motion`: sin escala ni paralaje, sin parpadeo REC ni línea animada; solo el desvanecido.

### Ajustes rápidos (en `css/hero.css`)
- Cuánto se escala al bajar: `.hero { transform: scale(calc(1 - var(--p,0) * .04)) }`
- Encuadre de tu foto en escritorio: `.hero__bg img { object-position: 50% 67% }`

## Pendiente
- [ ] Cambiar `TUNUMERO` por tu WhatsApp (2 sitios en `index.html`: menú y botón del hero), con prefijo y sin + ni espacios.
- [ ] Sustituir los marcadores `#mapa` (Mapa Báltico), `#proceso` y `#faq` por sus secciones reales.
- [ ] Quitar `<meta name="robots" content="noindex">` al publicar en el dominio definitivo.
- [ ] Alojar las fuentes (Sora, DM Sans, Instrument Serif) en `assets/fonts/`.
- [ ] Menú en móvil: los enlaces de texto se ocultan por debajo de 900 px (queda el botón `Quiero mi web`).
