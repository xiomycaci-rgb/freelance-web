// Regenera src/map/europe.js. Requiere: npm i d3-geo topojson-client topojson-simplify world-atlas  (solo para esto; la web no usa npm)
// Uso (desde la carpeta tools/ con node_modules instalados): node build-europe-map.mjs
import fs from 'node:fs';
import { geoConicConformal, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { presimplify, simplify, quantile } from 'topojson-simplify';
const read=f=>JSON.parse(fs.readFileSync('node_modules/world-atlas/'+f,'utf8'));
const prep=(t,q)=>{const p=presimplify(t);return simplify(p,quantile(p,q));};
const m10=prep(read('countries-10m.json'),0.5), m50=prep(read('countries-50m.json'),0.55);
const MAIN={233:'Estonia',428:'Letonia',440:'Lituania',616:'Polonia'};
const NEIGH=[246,752,578,208,276,203,703,804,112,643,348,40,642,498];
const fc=(t,ids)=>({features:feature(t,t.objects.countries).features.filter(f=>ids.includes(+f.id))});
const W=1620,H=900,ROT=-21.5,CLAT=54.9,PAR=[50,58],K=4297;
const proj=geoConicConformal().rotate([ROT,0]).center([0,CLAT]).parallels(PAR).scale(K).translate([W/2,H/2]);
proj.clipExtent([[-300,-200],[W+300,H+200]]);
const path=geoPath(proj).digits(1);
const countries=fc(m10,Object.keys(MAIN).map(Number)).features.map(f=>({name:MAIN[+f.id],c:path.centroid(f).map(v=>+v.toFixed(1)),d:path(f)}));
const neighbors=fc(m50,NEIGH).features.map(f=>path(f)).filter(Boolean).join('');
const chk=Object.fromEntries(Object.entries({Tallin:[24.7536,59.437],Riga:[24.1052,56.9496],Vilna:[25.2797,54.6872],Varsovia:[21.0122,52.2297]}).map(([k,v])=>[k,proj(v).map(x=>+x.toFixed(2))]));
const js=`/* Geometría del mapa panorámico (Mar Báltico, países bálticos, Polonia y vecinos) — GENERADO, no editar a mano.
   Fuente: Natural Earth (world-atlas) · proyección cónica conforme de Lambert · simplificado.
   Regenerar: tools/build-europe-map.mjs
   Aquí solo hay geometría. Las ciudades y proyectos se editan en src/data/projects.js */

/* Encuadre panorámico por defecto (unidades del SVG) y límites de la geometría dibujada */
export const VIEWBOX = { width: ${W}, height: ${H} };
export const BOUNDS = { x0: ${-300}, y0: ${-200}, x1: ${W+300}, y1: ${H+200} };

/* Países protagonistas (frontera nítida + animación de dibujo) */
export const COUNTRIES = ${JSON.stringify(countries,null,1)};

/* Países vecinos de contexto: Suecia, Finlandia, Noruega, Alemania, Rusia, Bielorrusia, Ucrania… */
export const NEIGHBORS = ${JSON.stringify(neighbors)};

/* Etiquetas de contexto [lon, lat] (se proyectan al dibujar) */
export const SEA_LABEL = [19.7, 57.6];
export const CONTEXT_LABELS = [
  ['Suecia', 15.2, 57.6], ['Finlandia', 25.8, 60.7], ['Bielorrusia', 28.2, 53.5],
  ['Rusia', 31.3, 57.4], ['Ucrania', 30.5, 50.5], ['Alemania', 11.4, 51.6],
];

/* Proyección lat/lon → coordenadas del SVG (mismos parámetros del mapa): cada ciudad solo necesita lat y lon. */
const RAD = Math.PI / 180, HALF_PI = Math.PI / 2;
const P = { rotate: ${ROT}, centerLat: ${CLAT}, parallels: [${PAR}], k: ${K}, tx: ${W/2}, ty: ${H/2} };
const tany = (y) => Math.tan((HALF_PI + y) / 2);
const y0 = P.parallels[0] * RAD, y1 = P.parallels[1] * RAD;
const n = Math.log(Math.cos(y0) / Math.cos(y1)) / Math.log(tany(y1) / tany(y0));
const f = (Math.cos(y0) * Math.pow(tany(y0), n)) / n;
const raw = (lam, phi) => { const r = f / Math.pow(tany(phi), n); return [r * Math.sin(n * lam), f - r * Math.cos(n * lam)]; };
const [cx, cy] = raw(0, P.centerLat * RAD);

export function project(lon, lat) {
  const [px, py] = raw((lon + P.rotate) * RAD, lat * RAD);
  return { x: P.tx + P.k * (px - cx), y: P.ty - P.k * (py - cy) };
}
`;
fs.writeFileSync(new URL('../src/map/europe.js', import.meta.url),js);
console.log('d3 check',JSON.stringify(chk),'bytes',js.length);
