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
   category_en / description_en   lo mismo en inglés (se ven cuando la web está en EN; si faltan, se usa el español)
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
  message_en: "Hi Xiomy, I'd like a website",   // mensaje prellenado cuando la web está en EN
};

const ALL_CITIES = [
  {
    id: 'helsinki',
    name: 'Helsinki',
    country: 'Finlandia',
    country_en: 'Finland',
    lat: 60.1699,
    lon: 24.9384,
    projects: [
      {
        id: 'mamas-empanadas',
        name: 'Mamás Empanadas',
        category: 'Gastronomía · Helsinki',
        category_en: 'Food & drink · Helsinki',
        description: 'Web para un negocio de empanadas en Helsinki.',
        description_en: 'Website for an empanada business in Helsinki.',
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
    name_en: 'Tallinn',
    country: 'Estonia',
    country_en: 'Estonia',
    lat: 59.437,
    lon: 24.7536,
    projects: [
      {
        id: 'pan-y-vino',
        name: 'Pan y Vino',
        category: 'Restaurante · Tallin',
        category_en: 'Restaurant · Tallinn',
        description: 'Web para un wine bar peruano en Tallin.',
        description_en: 'Website for a Peruvian wine bar in Tallinn.',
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
    country_en: 'Latvia',
    lat: 56.9496,
    lon: 24.1052,
    projects: [], // vacío = por conquistar
  },
  {
    id: 'vilna',
    name: 'Vilna',
    name_en: 'Vilnius',
    country: 'Lituania',
    country_en: 'Lithuania',
    lat: 54.6872,
    lon: 25.2797,
    projects: [
      {
        id: 'tiki-taka',
        name: 'Tiki Taka',
        category: 'Gastronomía · Vilna',
        category_en: 'Food & drink · Vilnius',
        description: 'Web para un hostel y pub en Vilna.',
        description_en: 'Website for a hostel and pub in Vilnius.',
        video: null,
        poster: null,
        url: '',
        publicado: false,
      },
      {
        id: 'la-pepa',
        name: 'La Pepa',
        category: 'Restaurante · Vilna',
        category_en: 'Restaurant · Vilnius',
        description: 'Web con scrollytelling para un club gastronómico en Vilna.',
        description_en: 'Scrollytelling website for a private supper club in Vilnius.',
        video: null,
        poster: null,
        url: '',
        publicado: false,
      },
      {
        id: 'vineria-de-chile',
        name: 'Vinería de Chile',
        category: 'Enoteca · Vilna',
        category_en: 'Wine shop · Vilnius',
        description: 'Web para un wine bar y tienda de vinos chilenos en el casco antiguo de Vilna.',
        description_en: 'Website for a wine bar and Chilean wine shop in Vilnius\' old town.',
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
    name_en: 'Warsaw',
    country: 'Polonia',
    country_en: 'Poland',
    lat: 52.2297,
    lon: 21.0122,
    projects: [],
  },
];

/* Solo los proyectos con publicado: true llegan al mapa, a los contadores y a las ventanas.
   (Si a un proyecto le falta el campo, se considera publicado.) */
export const CITIES = ALL_CITIES.map((c) => ({ ...c, projects: c.projects.filter((p) => p.publicado !== false) }));
