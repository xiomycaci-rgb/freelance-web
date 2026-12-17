/* Mapa panorámico «La ruta de mis webs».
   Lee TODO de src/data/projects.js: ciudades, contadores, pins y ruta.
   No hay que tocar este archivo para añadir proyectos o ciudades.

   - Las fronteras se dibujan al hacer scroll (stroke-dashoffset), mientras el mapa sube tras la apertura.
   - El encuadre se adapta al tamaño: panorámico en escritorio, centrado en las ciudades en móvil. */
import { CITIES } from '../data/projects.js';
import { VIEWBOX, BOUNDS, COUNTRIES, NEIGHBORS, SEA_LABEL, CONTEXT_LABELS, project } from './europe.js';
import { openProjects, openProspect } from './modal.js';
import { t, loc, geo, onLang } from '../i18n.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);
const count = (n) => `${n} ${t(n === 1 ? 'map.project' : 'map.projects')}`;
const ORDER = ['Estonia', 'Letonia', 'Lituania', 'Polonia'];               // orden de dibujo, de norte a sur
const COUNTRY_LABEL_AT = { Estonia: [26.1, 58.7], Letonia: [25.4, 57.45], Polonia: [19.6, 51.6] }; // [lon, lat]; si falta, centro del país

/* Ciudad → posición en el SVG (lat/lon proyectados; x/y opcionales para ajustar a mano) */
const place = (c) => { const p = project(c.lon, c.lat); return { x: c.x ?? p.x, y: c.y ?? p.y }; };

/* Curva suave (Catmull-Rom → Bézier) por las ciudades, en el orden de CITIES */
function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6];
    const c2 = [p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/* ── Marcado ───────────────────────────────────────────────────────────────── */
const xIcon = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

/* Textos de un pin (cambian con el idioma) */
function pinText(city) {
  const n = city.projects.length, won = n > 0, name = loc(city, 'name'), country = loc(city, 'country');
  const label = won
    ? `<strong>${name}</strong><small>${count(n)}</small>`
    : `<strong>${name}</strong><em class="badge">${t('map.badge')}</em>`;
  const aria = won ? t('map.aria.won', { city: name, country, n: count(n) }) : t('map.aria.soon', { city: name, country });
  return { label, aria };
}

function buildPin(city, i) {
  const n = city.projects.length, won = n > 0;
  const icon = won ? (n === 1 ? xIcon : `<b>${n}</b>`) : '<b aria-hidden="true">+</b>';
  const { label, aria } = pinText(city);
  return `<button type="button" class="pin ${won ? 'pin--won' : 'pin--soon'}" data-city="${city.id}" style="--i:${i}" aria-label="${aria}" aria-haspopup="dialog">
    <span class="pin__dot">${icon}</span><span class="pin__label">${label}</span></button>`;
}

function buildMap(routeD) {
  const countries = COUNTRIES.map((c) => `<path class="map-country" data-name="${c.name}" pathLength="1" d="${c.d}"/>`).join('');
  const labelsC = COUNTRIES.map((c) => `<span class="map__label map__label--country" data-lonlat="${(COUNTRY_LABEL_AT[c.name] || []).join(',')}" data-xy="${c.c.join(',')}" data-es="${c.name}">${geo(c.name)}</span>`).join('');
  const labelsX = CONTEXT_LABELS.map(([tx, lon, lat]) => `<span class="map__label map__label--ctx" data-lonlat="${lon},${lat}" data-es="${tx}">${geo(tx)}</span>`).join('');
  return `<svg class="map__svg" viewBox="0 0 ${VIEWBOX.width} ${VIEWBOX.height}" role="img" aria-label="${t('map.svg')}">
      <defs><mask id="route-reveal" maskUnits="userSpaceOnUse" x="${BOUNDS.x0}" y="${BOUNDS.y0}" width="${BOUNDS.x1 - BOUNDS.x0}" height="${BOUNDS.y1 - BOUNDS.y0}">
        <path class="route-mask" pathLength="1" d="${routeD}"/></mask></defs>
      <path class="map-neigh" pathLength="1" d="${NEIGHBORS}"/>
      <g>${countries}</g>
      <path class="route-line" d="${routeD}" mask="url(#route-reveal)"/>
      <path class="route-active" pathLength="1" d="${routeD}"/>
    </svg>
    ${labelsC}${labelsX}
    <span class="map__label map__label--sea" data-lonlat="${SEA_LABEL.join(',')}" data-sea>${t('map.sea')}</span>
    ${CITIES.map(buildPin).join('')}`;
}

/* ── Encuadre ──────────────────────────────────────────────────────────────── */
function cityBox(pts) {
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

/* Qué parte del mapa se ve para un contenedor de proporción `a` (ancho/alto) */
function computeView(a, C) {
  const D = VIEWBOX;
  let v;
  if (a >= 1.25) {                                  // panorámico: cubre el encuadre por defecto
    v = a >= D.width / D.height ? { w: D.width, h: D.width / a } : { h: D.height, w: D.height * a };
    v.x = (D.width - v.w) / 2; v.y = (D.height - v.h) / 2;
    const pad = 95;                                 // las 4 ciudades siempre dentro, con margen
    const need = { x0: C.x0 - pad, x1: C.x1 + pad, y0: C.y0 - pad - 90, y1: C.y1 + pad };
    if (need.x0 < v.x || need.x1 > v.x + v.w || need.y0 < v.y || need.y1 > v.y + v.h) {
      const ux0 = Math.min(v.x, need.x0), ux1 = Math.max(v.x + v.w, need.x1), uy0 = Math.min(v.y, need.y0), uy1 = Math.max(v.y + v.h, need.y1);
      const bw = ux1 - ux0, bh = uy1 - uy0;
      const w = bw / bh > a ? bw : bh * a, h = w / a;
      v = { w, h, x: (ux0 + ux1) / 2 - w / 2, y: (uy0 + uy1) / 2 - h / 2 };
    }
  } else {                                          // móvil / tablet vertical: centrado en las ciudades
    const bw = C.w + 300, bh = C.h + 250;
    const w = bw / bh > a ? bw : bh * a, h = w / a;
    v = { w, h, x: C.cx - w / 2, y: C.cy - h / 2 };
  }
  v.x = clamp(v.x, BOUNDS.x0, BOUNDS.x1 - v.w);     // sin salirse de la geometría dibujada
  v.y = clamp(v.y, BOUNDS.y0, BOUNDS.y1 - v.h);
  return v;
}

/* ── Inicio ────────────────────────────────────────────────────────────────── */
export function initRouteMap(root) {
  const section = root.closest('section');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const positions = CITIES.map(place);
  const C = cityBox(positions);

  root.innerHTML = `<div class="map">${buildMap(smoothPath(positions))}</div>`;
  const map = root.firstElementChild, svg = map.querySelector('svg');
  const neigh = svg.querySelector('.map-neigh');
  const countryEls = ORDER.map((n) => svg.querySelector(`.map-country[data-name="${n}"]`)).filter(Boolean);
  const routeMask = svg.querySelector('.route-mask');
  const active = svg.querySelector('.route-active');
  const pins = [...map.querySelectorAll('.pin')];
  const labels = [...map.querySelectorAll('.map__label')];

  /* Posiciona el SVG y todo lo que va encima (HTML) según el tamaño actual */
  function layout() {
    const cw = map.clientWidth, ch = map.clientHeight;
    if (!cw || !ch) return;
    const v = computeView(cw / ch, C), s = cw / v.w;
    svg.setAttribute('viewBox', `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`);
    map.style.setProperty('--u', (1 / s).toFixed(4));            // unidades del SVG por píxel (grosor de líneas)
    const at = (x, y) => [(x - v.x) * s, (y - v.y) * s];
    pins.forEach((el, i) => {
      const [px, py] = at(positions[i].x, positions[i].y);
      el.style.left = px.toFixed(1) + 'px'; el.style.top = py.toFixed(1) + 'px';
      // En móvil (<768px) Helsinki lleva la etiqueta a la derecha y Tallin a la izquierda: lados opuestos, nunca se tocan.
      const side = innerWidth < 768 ? { helsinki: 'right', tallin: 'left' }[CITIES[i].id] : null;
      el.classList.toggle('pin--left', side ? side === 'left' : CITIES[i].labelSide ? CITIES[i].labelSide === 'left' : px / cw > (cw < 600 ? 0.56 : 0.62));
    });
    labels.forEach((el) => {
      let x, y;
      if (el.dataset.lonlat) { const [lon, lat] = el.dataset.lonlat.split(',').map(Number); if (!isNaN(lon)) ({ x, y } = project(lon, lat)); }
      if (x === undefined && el.dataset.xy) [x, y] = el.dataset.xy.split(',').map(Number);
      if (x === undefined) return;
      const [px, py] = at(x, y);
      el.style.left = px.toFixed(1) + 'px'; el.style.top = py.toFixed(1) + 'px';
    });
  }

  /* Progreso de dibujo 0→1 (ligado al scroll: la tarjeta sube tras el manifiesto) */
  let ready = false;
  function setProgress(q) {
    const part = (el, t) => { el.style.strokeDashoffset = (1 - t).toFixed(4); };
    part(neigh, ease(clamp(q / 0.75)));
    neigh.style.fillOpacity = clamp((q - 0.1) / 0.5).toFixed(3);
    countryEls.forEach((el, i) => {
      const start = 0.1 + i * 0.1, t = ease(clamp((q - start) / 0.5));
      part(el, t); el.style.fillOpacity = clamp((q - start - 0.12) / 0.4).toFixed(3);
    });
    if (!ready && q >= 0.9) { ready = true; section.classList.add('is-ready'); }   // etiquetas de países
  }

  /* Ruta punteada: se dibuja sola (≈1.8 s) en cuanto el mapa asoma en pantalla (10 %).
     Cada pin aparece cuando la línea llega a su ciudad. */
  const cum = positions.map((_, i) => positions.slice(1, i + 1).reduce((a, p, k) => a + Math.hypot(p.x - positions[k].x, p.y - positions[k].y), 0));
  const marks = cum.map((d) => (cum[cum.length - 1] ? d / cum[cum.length - 1] : 0));
  function setRoute(t) {
    routeMask.style.strokeDashoffset = (1 - t).toFixed(4);
    pins.forEach((el, i) => { if (t >= marks[i] * 0.92 && !el.classList.contains('is-on')) el.classList.add('is-on'); });
  }
  let routeStarted = false;
  function playRoute() {
    if (routeStarted) return; routeStarted = true;
    const t0 = performance.now(), D = 1800;
    (function step(now) {
      const t = clamp((now - t0) / D);
      setRoute(ease(t));
      if (t < 1) requestAnimationFrame(step);
    })(t0);
  }
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const vh = innerHeight, top = section.getBoundingClientRect().top;
      setProgress(clamp((vh - top) / (vh * 0.85)));
    });
  }

  /* Cambio de idioma: solo se cambian los textos (pins y etiquetas); el mapa, la ruta y las animaciones no se tocan */
  onLang(() => {
    pins.forEach((el, i) => { const { label, aria } = pinText(CITIES[i]); el.querySelector('.pin__label').innerHTML = label; el.setAttribute('aria-label', aria); });
    map.querySelectorAll('.map__label[data-es]').forEach((el) => { el.textContent = geo(el.dataset.es); });
    const sea = map.querySelector('[data-sea]'); if (sea) sea.textContent = t('map.sea');
    svg.setAttribute('aria-label', t('map.svg'));
  });

  layout();
  new ResizeObserver(layout).observe(map);
  if (reduce) { section.classList.add('no-anim', 'is-ready'); setProgress(1); routeStarted = true; setRoute(1); }
  else {
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
    new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { playRoute(); io.disconnect(); } }, { threshold: 0.1 }).observe(section);
  }

  /* Clic en un pin → ventana (conquistado) o tarjeta (por conquistar) */
  map.addEventListener('click', (e) => {
    const btn = e.target.closest('.pin');
    const city = btn && CITIES.find((c) => c.id === btn.dataset.city);
    if (city) (city.projects.length ? openProjects : openProspect)(city, btn);
  });
}
