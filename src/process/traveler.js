/* Camino curvo en S de «Cómo trabajo» + punto luminoso ligado a la curva.
   El punto (#F5EFE6 con resplandor #B09D83) vive DENTRO del SVG de la curva y se coloca con getPointAtLength:
     · 0 %   → el borde superior de la sección #proceso llega a la línea de lectura (entra el título «Cómo trabajo»).
     · 100 % → esa línea llega al paso 04.
   Así el punto existe desde el principio y guía el camino, sin aparecer de golpe a mitad de pantalla.
   El sendero se calcula a partir de la posición real de los pasos, así que se adapta a cualquier ancho.
   Con prefers-reduced-motion no hay movimiento: el sendero y los pasos aparecen ya encendidos. */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const READ = 0.5;                 // altura de la pantalla (0-1) que hace de «línea de lectura»

export function initTraveler() {
  const section = document.getElementById('proceso');
  const timeline = document.querySelector('.timeline');
  const pathSvg = document.querySelector('.timeline__path');
  const base = document.querySelector('.timeline__base');
  const fill = document.querySelector('.timeline__fill');
  const dot = document.querySelector('.timeline__dot');
  const steps = [...document.querySelectorAll('.step')];
  const nodes = steps.map((s) => s.querySelector('.step__node'));
  if (!section || !timeline || !pathSvg || !base || !fill || !dot || !steps.length) return null;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      const x = cx + (i % 2 ? -A : A);              // pasos 1 y 3 → sendero a la derecha; 2 y 4 → a la izquierda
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

  if (reduce) {
    dot.style.display = 'none';
    layout(); steps.forEach((s) => s.classList.add('is-lit')); addEventListener('resize', layout); return null;
  }

  /* longitud de la curva cuyo punto está a la altura local `y` (la curva siempre baja → bisección) */
  function lengthAtY(y) {
    let lo = 0, hi = LEN;
    for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (fill.getPointAtLength(mid).y < y) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }

  /* Estado del recorrido para el scroll actual: dónde está el punto sobre la curva y a qué altura de documento */
  function compute() {
    const sy = scrollY, vh = innerHeight;
    const sTop = section.getBoundingClientRect().top + sy;                 // borde superior de #proceso (documento)
    const tTop = timeline.getBoundingClientRect().top + sy;
    const end = fill.getPointAtLength(LEN);                                // paso 04
    const read = sy + vh * READ;                                           // línea de lectura (documento)
    const y4 = tTop + end.y;                                               // altura del paso 04 (documento)

    const prog = clamp((read - sTop) / Math.max(1, y4 - sTop));            // 0 % → 100 %
    const l = lengthAtY(prog * end.y), p = fill.getPointAtLength(l);       // el punto sobre la curva
    return { l, p, tTop, sy };
  }

  let ticking = false;
  function frame() {
    ticking = false;
    const { l, p, tTop, sy } = compute();
    dot.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    fill.style.strokeDashoffset = (LEN - l).toFixed(1);

    const dotY = tTop + p.y;
    steps.forEach((s, i) => {
      const nr = nodes[i].getBoundingClientRect();
      s.classList.toggle('is-lit', dotY >= nr.top + sy + nr.height / 2 - 2);
    });
  }

  /* Posición del punto en pantalla (px de ventana): la usa el punto viajero único (src/journey/dot.js) */
  function point() {
    const m = pathSvg.getScreenCTM(); if (!m) return null;
    const { p } = compute();
    const q = new DOMPoint(p.x, p.y).matrixTransform(m);
    return { x: q.x, y: q.y };
  }

  function refresh() { layout(); frame(); }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', refresh);
  addEventListener('load', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(timeline);
  refresh();
  return { point };
}
