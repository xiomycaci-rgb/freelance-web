/* Punto de entrada de los módulos. El hero tiene su propio js/hero.js. */
import { initRouteMap } from './map/route-map.js';
import { initTraveler } from './process/traveler.js';

const mapRoot = document.getElementById('route-map');
if (mapRoot) initRouteMap(mapRoot);
initTraveler();   // punto viajero: logo → ruta del mapa → curva de «Cómo trabajo»
