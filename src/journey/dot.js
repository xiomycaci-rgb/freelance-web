/* Punto viajero ÚNICO de toda la página.
   Nace del punto del logo XM (cabecera), baja al mapa cuando empieza el scroll, recorre la ruta
   Tallin → Riga → Vilna → Varsovia (dibujándola a su paso) y sigue hasta la curva de «Cómo trabajo»,
   donde pasa a ir ligado al scroll sobre el sendero.

   Es un único elemento fijo (position:fixed) que se recoloca en cada frame con 4 fases:
     1 · logo → primera ciudad   (ligado al scroll mientras el mapa sube sobre el hero)
     2 · ruta del mapa            (por tiempo: se mueve de ciudad en ciudad y la línea se dibuja con él)
     3 · mapa → curva de proceso  (ligado al scroll: se «despega» de Varsovia y baja hasta el inicio de la curva)
     4 · curva de «Cómo trabajo»  (lo mueve traveler.js según el scroll)
   Es decorativo (aria-hidden). Con prefers-reduced-motion no se activa: el logo conserva su punto y todo aparece ya dibujado. */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // in-out cúbica
const READ = 0.5;                                  // misma «línea de lectura» que traveler.js
const ARRIVE = 0.985;                              // progreso del mapa a partir del cual el punto ya está en la 1ª ciudad

export function initJourney({ map, traveler }) {
  const brandSvg = document.querySelector('.brand svg');
  const logoDot = brandSvg && brandSvg.querySelector('.dotl');
  const section = document.getElementById('trabajos');
  const process = document.getElementById('proceso');
  if (!brandSvg || !logoDot || !section || !process || !map || !traveler) throw new Error('journey: faltan piezas');

  /* ---- el elemento ---- */
  const el = document.createElement('div');
  el.className = 'jd';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="jd__s"><i class="jd__pulse"></i><i class="jd__core"></i></div>';
  document.body.appendChild(el);
  const scaler = el.firstElementChild;

  /* ---- ruta por tiempo: de ciudad en ciudad, con una pausa breve en cada una ---- */
  const marks = map.marks;                          // fracción de la ruta en la que está cada ciudad (0 … 1)
  const segs = marks.slice(1).map((m, i) => ({ a: marks[i], f: m - marks[i], dur: 520 + 1500 * (m - marks[i]) }));
  const PAUSE = 240;
  const total = segs.reduce((s, g, i) => s + g.dur + (i < segs.length - 1 ? PAUSE : 0), 0);
  function routeAt(elapsed) {
    let t0 = 0;
    for (let i = 0; i < segs.length; i++) {
      const g = segs[i];
      if (elapsed < t0 + g.dur) return g.a + g.f * ease((elapsed - t0) / g.dur);
      t0 += g.dur;
      if (i < segs.length - 1) { if (elapsed < t0 + PAUSE) return g.a + g.f; t0 += PAUSE; }
    }
    return 1;
  }

  /* ---- estado ---- */
  let born = false, arrived = false, playing = false, t0 = 0, dotT = 0, lineT = 0;
  let raf = 0, ticking = false;

  /* posición del punto del logo en pantalla (el logo se acopla con una animación; se mide cada vez) */
  function logoPos() {
    const r = brandSvg.getBoundingClientRect();
    const vb = brandSvg.viewBox.baseVal;
    const k = Math.min(r.width / vb.width, r.height / vb.height);
    return { x: r.left + (+logoDot.getAttribute('cx') - vb.x) * k, y: r.top + (+logoDot.getAttribute('cy') - vb.y) * k };
  }

  function frame(now) {
    raf = 0; ticking = false;
    if (!born) return;
    const vh = innerHeight, sy = scrollY;
    const cr = section.getBoundingClientRect();
    const p = clamp((vh - cr.top) / (vh - 20));                       // mismo progreso que js/hero.js
    let pos, k = 1;

    if (p < ARRIVE) {
      /* Fase 1 · del logo a la primera ciudad, en curva (baja y luego gira hacia el pin) */
      arrived = false; playing = false; dotT = 0;
      const L = logoPos(), T = map.pointAt(0);
      if (!T) return;
      const e = ease(p / ARRIVE);
      const C = { x: L.x + (T.x - L.x) * 0.1, y: L.y + (T.y - L.y) * 0.95 };
      pos = { x: lerp(lerp(L.x, C.x, e), lerp(C.x, T.x, e), e), y: lerp(lerp(L.y, C.y, e), lerp(C.y, T.y, e), e) };
      k = 0.62 + 0.38 * e;
      el.classList.toggle('is-idle', sy < 2 && p === 0);
    } else {
      el.classList.remove('is-idle');
      if (!arrived) { arrived = true; playing = true; t0 = now || performance.now(); dotT = 0; }
      /* Fase 2 · ruta */
      if (playing) {
        const el_ = (now || performance.now()) - t0;
        dotT = routeAt(el_);
        if (el_ >= total) { dotT = 1; playing = false; }
        if (dotT > lineT) { lineT = dotT; map.setRoute(lineT); }
      }
      /* Fase 3 y 4 · se despega de Varsovia y se queda «flotando» mientras el mapa sube; cuando «Cómo trabajo» llega,
         baja a posarse al inicio de la curva, y desde ahí lo mueve el scroll sobre la curva.
         Nunca va más rápido que el scroll: el punto se queda a la altura donde terminó la ruta y la curva viene a su encuentro. */
      const sSettle = cr.top + sy - 20;                               // scroll en el que el mapa queda asentado
      const sEnd = process.getBoundingClientRect().top + sy - vh * READ;   // scroll en el que «Cómo trabajo» llega a la línea de lectura
      const u = clamp((sy - sSettle) / Math.max(1, sEnd - sSettle));
      const b = map.pointAt(dotT), tp = traveler.point();
      if (!b) return;
      if (u <= 0 || !tp) pos = b;
      else {
        const bx = b.x, by = b.y + Math.max(0, sy - sSettle);         // dónde estaría con el mapa todavía asentado (se queda en pantalla)
        const tpEndY = tp.y + sy - sEnd;                              // altura de pantalla del inicio de la curva cuando llega su turno
        const w = ease(u);
        pos = { x: lerp(bx, tp.x, w), y: Math.min(tp.y, lerp(by, tpEndY, w)) };
      }
    }

    if (!pos) return;
    el.style.transform = `translate3d(${pos.x.toFixed(1)}px,${pos.y.toFixed(1)}px,0)`;
    scaler.style.transform = `scale(${k.toFixed(3)})`;
    /* sobre el mapa claro necesita aro oscuro; fuera de la pantalla, se oculta */
    el.classList.toggle('is-light', pos.y > cr.top + 6 && pos.y < cr.bottom - 6 && pos.x > cr.left && pos.x < cr.right);
    el.classList.toggle('is-off', pos.y < -40 || pos.y > vh + 40);
    if (playing) schedule();
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(frame); }
  function onScroll() { if (!ticking) { ticking = true; schedule(); } }

  /* ---- nacimiento: cuando el logo ya está acoplado en el menú, su punto se desprende ---- */
  function birth() {
    if (born) return;
    born = true;
    const p = logoPos();
    el.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0)`;
    scaler.style.transform = 'scale(.62)';
    document.documentElement.classList.add('js-journey');             // oculta el punto del logo y el del sendero
    requestAnimationFrame(() => { el.classList.add('is-born'); frame(); });
  }
  const done = new Promise((res) => {
    const ok = (e) => { if (e.animationName === 'acopla') { brandSvg.removeEventListener('animationend', ok); res(); } };
    brandSvg.addEventListener('animationend', ok);
    setTimeout(res, 2400);                                            // por si la animación ya terminó o no llega el evento
  });
  done.then(birth);

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onScroll);
  addEventListener('load', onScroll);
}
