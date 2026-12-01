/* Punto de entrada de los módulos. El hero tiene su propio js/hero.js. */
import { initRouteMap } from './map/route-map.js';
import { initTraveler } from './process/traveler.js';
import { initJourney } from './journey/dot.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mapRoot = document.getElementById('route-map');
const journey = !reduce && !!document.querySelector('.brand .dotl');       // punto viajero: solo con movimiento permitido

const map = mapRoot ? initRouteMap(mapRoot, { autoplay: !journey }) : null;   // con el punto, la ruta la dibuja él; si falla, se dibuja sola
const traveler = initTraveler();   // curva de «Cómo trabajo»

if (journey && map && traveler) {
  try { initJourney({ map, traveler }); }
  catch (err) {                    // si algo falla, la web sigue funcionando como antes
    console.warn('Punto viajero desactivado:', err);
    document.documentElement.classList.remove('js-journey');
    map.playRoute();
  }
}
