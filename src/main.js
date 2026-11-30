/* Punto de entrada de los módulos. El hero tiene su propio js/hero.js. */
import { initRouteMap } from './map/route-map.js';

const mapRoot = document.getElementById('route-map');
if (mapRoot) initRouteMap(mapRoot);
