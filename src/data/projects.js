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
   video     ruta en projects/ (sin / delante) o null 'projects/vineria-chile.mp4'
   poster    imagen en projects/ o null          'projects/vineria-chile.jpg'
   url       web publicada, o '' para ocultar el enlace 'https://...'
   publicado true = se ve en el mapa y en la ventana y cuenta en el pin
             false = queda guardado aquí pero oculto (cuando lo cambies a true aparece solo).
             Una ciudad sin ningún proyecto publicado se muestra como «Por conquistar».
   ============================================================================ */

/* Contacto: lo usan los botones «Quiero una web así» y «Conquistar este lugar».
   whatsapp: tu número con prefijo, sin + ni espacios (ej. '37060000000') */
export const CONTACT = {
  whatsapp: '34624409049',
  message: 'Hola Xiomy, quiero mi web',
};

const ALL_CITIES = [
  {
    id: 'helsinki',
    name: 'Helsinki',
    country: 'Finlandia',
    lat: 60.1699,
    lon: 24.9384,
    projects: [
      {
        id: 'mamas-empanadas',
        name: 'Mamás Empanadas',
        category: 'Gastronomía · Helsinki',
        description: 'Web para un negocio de empanadas en Helsinki.',
        video: null,        // cuando subas el vídeo: 'projects/mamas-empanadas.mp4'
        poster: null,
        url: '',
        publicado: false,   // → true cuando el vídeo esté subido: el pin de Helsinki pasa a «Conquistado»
      },
    ],
  },
  {
    id: 'tallin',
    name: 'Tallin',
    country: 'Estonia',
    lat: 59.437,
    lon: 24.7536,
    projects: [
      {
        id: 'pan-y-vino',
        name: 'Pan y Vino',
        category: 'Restaurante · Tallin',
        description: 'Web para un wine bar peruano en Tallin.',
        video: 'projects/pan-y-vino.mp4',
        poster: 'projects/pan-y-vino.jpg',
        url: '',
        publicado: true,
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
        publicado: false,
      },
      {
        id: 'la-pepa',
        name: 'La Pepa',
        category: 'Restaurante · Vilna',
        description: 'Web con scrollytelling para un club gastronómico en Vilna.',
        video: null,
        poster: null,
        url: '',
        publicado: false,
      },
      {
        id: 'vineria-de-chile',
        name: 'Vinería de Chile',
        category: 'Enoteca · Vilna',
        description: 'Web para un wine bar y tienda de vinos chilenos en el casco antiguo de Vilna.',
        video: 'projects/vineria-de-chile.mp4',
        poster: 'projects/vineria-de-chile.jpg',
        url: '',
        publicado: true,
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

/* Solo los proyectos con publicado: true llegan al mapa, a los contadores y a las ventanas.
   (Si a un proyecto le falta el campo, se considera publicado.) */
export const CITIES = ALL_CITIES.map((c) => ({ ...c, projects: c.projects.filter((p) => p.publicado !== false) }));
