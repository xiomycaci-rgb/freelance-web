/* Punto viajero + camino curvo en S de «Cómo trabajo».
   0) El punto NACE en el logo (el punto del «XM.») en cuanto el scroll de la apertura termina de dibujarlo y baja hasta Tallin mientras el mapa sube.
   1) Recorre la ruta del mapa (Helsinki → Tallin → Riga → Vilna → Varsovia) de forma continua mientras el usuario baja el scroll y tiñe de terracota el tramo recorrido.
   2) Al llegar al borde inferior del mapa desciende (con una curva suave) hasta el inicio del sendero.
   3) Después sigue exactamente las curvas del sendero (que se rellena en crema piedra) y enciende cada paso al tocar su nodo.
   El sendero se calcula a partir de la posición real de los pasos, así que se adapta a cualquier ancho.
   Con prefers-reduced-motion no hay punto: el sendero y los pasos aparecen ya encendidos. */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const READ = 0.5;                 // altura de la pantalla (0-1) donde «se lee»: el punto sigue esa línea

export function initTraveler() {
  const route = document.querySelector('.route-line');
  const svg = route && route.ownerSVGElement;
  const mapSec = document.getElementById('route-track');   // pista de scroll: el mapa va fijo dentro de ella
  const mapCard = document.getElementById('trabajos');
  const timeline = document.querySelector('.timeline');
  const pathSvg = document.querySelector('.timeline__path');
  const base = document.querySelector('.timeline__base');
  const fill = document.querySelector('.timeline__fill');
  const steps = [...document.querySelectorAll('.step')];
  const nodes = steps.map((s) => s.querySelector('.step__node'));
  if (!route || !svg || !mapSec || !timeline || !pathSvg || !base || !fill || !steps.length) return;

  let LEN = 1;
  /* Sendero en S: sale del centro, pasa por el nodo de cada paso (alternando derecha/izquierda) con tangentes verticales */
  function layout() {
    const W = timeline.clientWidth, H = timeline.clientHeight, narrow = W < 700;
    const cx = narrow ? 22 : W / 2, A = narrow ? 9 : Math.min(W * 0.15, 175);
    const tr = timeline.getBoundingClientRect();
    const pts = [{ x: cx, y: 0 }];
    steps.forEach((s, i) => {
      const num = s.querySelector('.step__num').getBoundingClientRect();
      const y = num.top + num.height / 2 - tr.top;
      const x = narrow ? cx + (i % 2 ? -A : A) : cx + (i % 2 ? -A : A);   // pasos 1 y 3 → sendero a la derecha (texto a la izquierda); 2 y 4 → a la izquierda
      pts.push({ x, y });
      nodes[i].style.left = x.toFixed(1) + 'px'; nodes[i].style.top = y.toFixed(1) + 'px';
    });
    let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], m = (a.y + b.y) / 2;
      d += `C${a.x.toFixed(1)} ${m.toFixed(1)} ${b.x.toFixed(1)} ${m.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    }
    pathSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    base.setAttribute('d', d); fill.setAttribute('d', d);
    LEN = fill.getTotalLength();
    fill.style.strokeDasharray = LEN;
    if (reduce) fill.style.strokeDashoffset = 0;
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { layout(); steps.forEach((s) => s.classList.add('is-lit')); addEventListener('resize', layout); return; }
  fill.style.strokeDashoffset = 1e6;

  const logoDot = document.querySelector('.brand .dotl');
  const logoReady = () => clamp(((window.__xmLogo ?? 1) - 0.85) / 0.15);   // el punto nace cuando el scroll de la apertura termina de dibujar el logo
  const dot = document.createElement('div');
  dot.className = 'traveler';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);
  const RLEN = route.getTotalLength();
  const trail = svg.querySelector('.route-active');   // capa activa (terracota): se tiñe justo detrás del punto, con stroke-dashoffset

  /* punto de la ruta del mapa (fracción 0-1) en coordenadas de pantalla */
  function routePoint(f) {
    const p = route.getPointAtLength(RLEN * f), m = svg.getScreenCTM();
    return { x: p.x * m.a + p.y * m.c + m.e, y: p.x * m.b + p.y * m.d + m.f };
  }
  /* longitud del sendero cuyo punto está a la altura local `y` (el sendero siempre baja, así que se busca por bisección) */
  function lengthAtY(y) {
    let lo = 0, hi = LEN;
    for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (fill.getPointAtLength(mid).y < y) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }

  /* Progreso del punto por la ruta del mapa, suavizado: sigue al scroll con una inercia corta (rAF), así se mueve de forma
     continua aunque la rueda del ratón avance a saltos. Fuera del tramo del mapa se ajusta al valor exacto (sin lag). */
  let fm = 0, lastT = 0;
  let ticking = false;
  function frame(now) {
    ticking = false;
    const dt = Math.min(64, lastT ? now - lastT : 16); lastT = now;
    const sy = scrollY, vh = innerHeight, vw = document.documentElement.clientWidth;
    const mr = mapSec.getBoundingClientRect(), mapTop = mr.top + sy, mapBottom = mapTop + mr.height, pin = mr.height - mapCard.offsetHeight;
    const tr = timeline.getBoundingClientRect(), tTop = tr.top + sy, tLeft = tr.left + scrollX;
    const start = fill.getPointAtLength(0), end = fill.getPointAtLength(LEN);

    const S0 = mapTop - 20;                       // mapa asentado en pantalla
    const S1 = S0 + pin;                          // mientras el mapa está fijo, el punto llega a Varsovia
    const S2 = Math.max(S1 + 80, tTop - vh * READ);   // …y baja hasta el inicio del sendero
    let x, y, o = 1, k = 1, drawn = 0;

    const inMap = sy >= S0 && sy <= S1, target = sy < S0 ? 0 : inMap ? (sy - S0) / (S1 - S0) : 1;
    if (inMap) fm += (target - fm) * (1 - Math.exp(-dt / 70)); else fm = target;

    if (sy < S0) {                                 // 0 · del logo al inicio de la ruta (Tallin): empieza cuando el mapa asoma bajo la apertura
      const t = ease(clamp((sy - (mapTop - vh)) / (vh - 20))), p = routePoint(0), lr = logoDot ? logoDot.getBoundingClientRect() : { left: 40, top: 30, width: 0, height: 0 };
      const lx = lr.left + lr.width / 2, ly = lr.top + lr.height / 2;
      x = lerp(lx, p.x, t); y = lerp(ly, p.y, t) + sy; k = lerp(0.22, 1, t);
    } else if (sy <= S1) {
      const p = routePoint(fm);
      x = p.x; y = p.y + sy;
    } else if (sy < S2) {
      const t = (sy - S1) / (S2 - S1), p = routePoint(1);
      const bend = vw > 767 ? -Math.min(vw * 0.2, 280) : 0;         // rodea el titular «Cómo trabajo»
      x = lerp(p.x, tLeft + start.x, ease(t)) + Math.sin(Math.PI * t) * bend;
      y = lerp(p.y + sy, tTop + start.y, ease(t));
    } else {
      const ly = clamp(sy + vh * READ - tTop, 0, end.y);
      const l = lengthAtY(ly), p = fill.getPointAtLength(l);
      x = tLeft + p.x; y = tTop + p.y; drawn = l;
    }
    if (trail) trail.style.strokeDashoffset = (1 - fm).toFixed(4);
    dot.style.opacity = o * logoReady();
    dot.style.setProperty('--k', k.toFixed(3));
    dot.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    dot.classList.toggle('on-map', y < mapBottom);
    fill.style.strokeDashoffset = (LEN - drawn).toFixed(1);

    steps.forEach((s, i) => {
      const nr = nodes[i].getBoundingClientRect();
      s.classList.toggle('is-lit', y >= nr.top + sy + nr.height / 2 - 2);
    });
    if (inMap && Math.abs(target - fm) > 0.0004 && !ticking) { ticking = true; requestAnimationFrame(frame); }   // sigue hasta alcanzar el scroll
  }

  function refresh() { layout(); frame(performance.now()); }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', refresh);
  addEventListener('load', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(timeline);
  refresh();
}
