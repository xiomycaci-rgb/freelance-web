/* Punto viajero (el punto del logo XM).
   1) Recorre la ruta punteada del mapa mientras el usuario baja el scroll.
   2) Al llegar al borde inferior del mapa desciende (con una curva suave) hasta el inicio de la línea de «Cómo trabajo».
   3) Después acompaña la lectura: rellena la línea y enciende cada paso al tocar su nodo.
   Con prefers-reduced-motion no hay punto: la línea y los pasos aparecen ya encendidos. */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const READ = 0.5;                 // altura de la pantalla (0-1) donde «se lee»: el punto sigue esa línea

export function initTraveler() {
  const route = document.querySelector('.route-line');
  const svg = route && route.ownerSVGElement;
  const mapSec = document.getElementById('trabajos');
  const timeline = document.querySelector('.timeline');
  const line = document.querySelector('.timeline__line');
  const fill = document.querySelector('.timeline__fill');
  const steps = [...document.querySelectorAll('.step')];
  const nodes = steps.map((s) => s.querySelector('.step__node'));
  if (!route || !svg || !mapSec || !timeline || !line || !fill || !steps.length) return;

  /* La línea termina en el centro del último nodo (no se alarga hasta el final de la lista) */
  function layout() {
    const last = nodes[nodes.length - 1].getBoundingClientRect(), tl = timeline.getBoundingClientRect();
    line.style.bottom = Math.max(0, tl.bottom - (last.top + last.height / 2)) + 'px';
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { layout(); steps.forEach((s) => s.classList.add('is-lit')); fill.style.transform = 'scaleY(1)'; addEventListener('resize', layout); return; }

  const dot = document.createElement('div');
  dot.className = 'traveler';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);
  const LEN = route.getTotalLength();

  /* punto de la ruta (fracción 0-1) en coordenadas de pantalla */
  function routePoint(f) {
    const p = route.getPointAtLength(LEN * f), m = svg.getScreenCTM();
    return { x: p.x * m.a + p.y * m.c + m.e, y: p.x * m.b + p.y * m.d + m.f };
  }

  function frame() {
    ticking = false;
    const sy = scrollY, vh = innerHeight, vw = document.documentElement.clientWidth;
    const mr = mapSec.getBoundingClientRect(), mapTop = mr.top + sy;
    const lr = line.getBoundingClientRect(), lineTop = lr.top + sy, lineH = lr.height, lineX = lr.left + lr.width / 2;

    const S0 = mapTop - 20;                       // mapa asentado en pantalla
    const S1 = S0 + mr.height * 0.5;              // el punto llega a Varsovia
    const S2 = Math.max(S1 + 80, lineTop - vh * READ);   // …y baja hasta el inicio de la línea
    let x, y, o = 1;

    if (sy < S0) {
      const p = routePoint(0); x = p.x; y = p.y + sy; o = 0;
    } else if (sy <= S1) {
      const f = (sy - S0) / (S1 - S0), p = routePoint(f);
      x = p.x; y = p.y + sy; o = clamp(f / 0.07);
    } else if (sy < S2) {
      const t = (sy - S1) / (S2 - S1), p = routePoint(1);
      const bend = vw > 767 ? -Math.min(vw * 0.2, 280) : 0;         // rodea el titular «Cómo trabajo»
      x = lerp(p.x, lineX, ease(t)) + Math.sin(Math.PI * t) * bend;
      y = lerp(p.y + sy, lineTop, ease(t));          // y de Varsovia en el documento → inicio de la línea
    } else {
      x = lineX; y = clamp(sy + vh * READ, lineTop, lineTop + lineH);
    }
    dot.style.opacity = o;
    dot.style.transform = `translate3d(${(x - 9).toFixed(1)}px,${(y - 9).toFixed(1)}px,0)`;

    fill.style.transform = `scaleY(${clamp((y - lineTop) / lineH).toFixed(4)})`;
    steps.forEach((s, i) => {
      const nr = nodes[i].getBoundingClientRect();
      s.classList.toggle('is-lit', y >= nr.top + sy + nr.height / 2 - 2);
    });
  }

  let ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { layout(); onScroll(); });
  layout(); frame();
  addEventListener('load', () => { layout(); frame(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); frame(); });
}
