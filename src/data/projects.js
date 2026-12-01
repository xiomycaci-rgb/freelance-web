/* ============================================================================
   DATOS DEL MAPA · el ÚNICO archivo que necesitas editar para añadir proyectos.
   El mapa, los contadores y la ventana emergente se actualizan solos.

   ── Añadir un proyecto a una ciudad que ya existe ───────────────────────────
   Copia un bloque { ... } dentro de `projects` de esa ciudad. Listo: el contador
   del pin sube y aparece una pestaña nueva en la ventana.

   ── Añadir una ciudad nueva ─────────────────────────────────────────────────
   El orden de CITIES es el orden de la ruta punteada (de norte a sur).
   Copia un bloque de ciudad y cambia `lat` y `lon` (clic derecho en Google Maps →
   «¿Qué hay aquí?»). El mapa calcula la posición. Si tiene proyectos →
   «Conquistado»; si `projects` está vacío → «Por conquistar».

   ── Campos de un proyecto ───────────────────────────────────────────────────
   id        texto único, sin espacios                  'vineria-chile'
   name      nombre que se ve en la pestaña             'Vinería de Chile'
   category  categoría · ciudad                         'Enoteca · Vilna'
   description  una o dos frases que se ven en la ventana  'Web para…'
   video     ruta en projects/ o null            '/projects/vineria-chile.mp4'
   poster    imagen en projects/ o null          '/projects/vineria-chile.jpg'
   url       web publicada, o '' para ocultar el enlace 'https://...'
   ============================================================================ */

/* Contacto: lo usan los botones «Quiero una web así» y «Conquistar este lugar».
   whatsapp: tu número con prefijo, sin + ni espacios (ej. '37060000000') */
export const CONTACT = {
  whatsapp: '34624409049',
  message: 'Hola Xiomy, quiero mi web',
};

export const CITIES = [
  {
    id: 'tallin',
    name: 'Tallin',
    country: 'Estonia',
    lat: 59.437,
    lon: 24.7536,
    projects: [
      {
        id: 'peruvian-terminal',
        name: 'Peruvian Terminal',
        category: 'Restaurante · Tallin',
        description: 'Web para un restaurante peruano en Ülemiste, Tallin.',
        video: null,
        poster: null,
        url: '',
      },
    ],
  },
  {
    id: 'riga',
    name: 'Riga',
    country: 'Letonia',
    lat: 56.9496,
    lon: 24.1052,
    projects: [], // vacío = por conquistar
  },
  {
    id: 'vilna',
    name: 'Vilna',
    country: 'Lituania',
    lat: 54.6872,
    lon: 25.2797,
    projects: [
      {
        id: 'tiki-taka',
        name: 'Tiki Taka',
        category: 'Gastronomía · Vilna',
        description: 'Web para un hostel y pub en Vilna.',
        video: null,
        poster: null,
        url: '',
      },
      {
        id: 'la-pepa',
        name: 'La Pepa',
        category: 'Restaurante · Vilna',
        description: 'Web con scrollytelling para un club gastronómico en Vilna.',
        video: null,
        poster: null,
        url: '',
      },
      {
        id: 'vineria-de-chile',
        name: 'Vinería de Chile',
        category: 'Enoteca · Vilna',
        description: 'Web para un wine bar y tienda de vinos chilenos en el casco antiguo de Vilna.',
        video:'/projects/vineria-chile.mp4', // ej.: '/projects/vineria-chile.mp4' 
        poster:'/projectsvineria-chile.png',
        url: '',
      },
    ],
  },
  {
    id: 'varsovia',
    name: 'Varsovia',
    country: 'Polonia',
    lat: 52.2297,
    lon: 21.0122,
    projects: [],
  },
];
