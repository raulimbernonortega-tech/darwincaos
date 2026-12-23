// Planetario DarwinCaos v2
// Cielo real: efemérides (Astronomy Engine), catálogo Hipparcos, ISS por TLE (satellite.js),
// 88 constelaciones IAU con ilustraciones de Stellarium y texturas planetarias fotográficas.
import * as THREE from './vendor/three.module.min.js';
import { createObjectView } from './objeto.js?v=2.9.50';
import { createPhotoId } from './foto.js?v=2.9.50';
import { createSatellites } from './satelites.js?v=2.9.50';
import { SkyMusic } from './musica.js?v=2.9.50';

const A = window.Astronomy;
const SAT = window.satellite;

// ───────────── Configuración del canal ─────────────
// Versión de la app. Al publicar cambios, súbela aquí y en index.html (?v=) para que los móviles no usen archivos viejos.
const APP_VERSION = '2.9.50';
// Estadísticas anónimas (Umami, sin cookies): qué funciones se usan y cuántos clics van al canal.
// Solo cuentan en la web publicada (data-domains del script en index.html); en pruebas no se envía nada.
const track = (name, data) => { try { window.umami?.track(name, /^fundacionastrohita\./.test(location.hostname) ? { ...data, sitio: 'astrohita' } : data); } catch { } };
// 🗺️ Mapa de uso: cada apartado que se abre manda el evento «seccion» (Umami › Eventos y Viajes)
const SECCION = { modalRate: 'valorar', modalMe: 'mi-cielo', modalShot: 'compartir-cielo', modalCal: 'calendario', modalPlace: 'lugar', modalTime: 'hora', modalSky: 'buscador', modalLayers: 'capas', modalAbout: 'acerca-de' };
const seccion = nombre => track('seccion', { nombre });
const CHANNEL_URL = 'https://www.youtube.com/@DarwinCaos'; // ← verificar el handle real
// Vídeos del canal por objeto. Si falta, se abre la búsqueda del canal con el nombre del objeto.
const VIDEOS = {
  // jupiter: 'https://youtu.be/XXXXXXXXXXX',
};

// Logo del canal en el centro de la rosa de los vientos: img/logo.png (cuadrado).
// LOGO_CIRCLE = diámetro del círculo azul del logo / ancho de la imagen. Se recorta justo por ese círculo.
const LOGO_CIRCLE = 0.80;

const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const R = { dome: 950, ground: 930, stars: 900, lines: 895, art: 890, dso: 870, meteor: 860, body: 500, iss: 450 };

// ───────────── Textos ─────────────
const I18N = {
  es: {
    loading: 'Cargando el cielo…', above: 'Sobre el horizonte', below: 'Bajo el horizonte',
    skyNow: '🔭 Qué hay en el cielo', layers: '🗂️ Capas', redMode: 'Modo nocturno rojo', about: 'Acerca de',
    placeTitle: '📍 Tu ubicación', useMyLocation: '📡 Usar mi ubicación', search: 'Buscar', cityPh: 'Busca una ciudad: Tokio, Lima…',
    timeTitle: '🕒 Viajar en el tiempo', plusDay: '+1 día', now: 'Ahora',
    timeNote: 'El cielo gira en tiempo real. Úsalo para ver cómo estará el cielo esta noche o durante un evento.',
    aboutText: 'Posiciones calculadas en tiempo real para tu ubicación: Sol, Luna y planetas con efemérides de precisión, más de 5.000 estrellas del catálogo Hipparcos, las 88 constelaciones oficiales y la ISS con sus elementos orbitales actuales.',
    subscribe: '▶ Suscríbete al canal', credits: 'Créditos',
    pointTo: '🎯 Apuntar', share: '🔗 Compartir', watchVideo: '▶ Ver en el canal',
    searchPh: 'Busca Saturno, Orión, Sirio, ISS…', sensor: '🧭 Seguir el móvil', camera: '📷 Cámara',
    N: 'N', E: 'E', S: 'S', W: 'O', NE: 'NE', SE: 'SE', SW: 'SO', NW: 'NO',
    solar: 'Sistema solar', satellites: 'Satélites', stars: 'Estrellas brillantes', deep: 'Cielo profundo',
    consts: 'Constelaciones', meteors: 'Lluvias de meteoros', cities: 'Ciudades',
    star: 'Estrella', constellation: 'Constelación', planet: 'Planeta', dwarf: 'Planeta enano', ourStar: 'Nuestra estrella', satellite: 'Satélite natural',
    station: 'Estación espacial', notNaked: 'no visible a simple vista', inConst: 'en',
    alt: 'Altura', az: 'Acimut', rise: 'Salida', set: 'Puesta', transit: 'Culmina', mag: 'Magnitud', dist: 'Distancia',
    phase: 'Iluminada', lightTime: 'Luz tarda', speed: 'Velocidad', height: 'Altitud', nextPass: 'Próximo paso visible',
    noPass: 'Sin pasos visibles en 48 h', sunlit: 'iluminada por el Sol', shadow: 'en la sombra de la Tierra',
    circumpolar: 'Nunca se pone', neverRises: 'No sale', visibleNow: 'sobre el horizonte', belowNow: 'bajo el horizonte',
    issLoading: 'Cargando órbita de la ISS…', issOffline: 'No se pudo cargar la órbita de la ISS',
    activeShower: 'Lluvia activa', nextShower: 'Próxima', peak: 'pico', radiantBelow: 'radiante bajo el horizonte',
    sporadic: 'Solo meteoros esporádicos esta noche',
    linkCopied: 'Enlace copiado ✔', gpsFail: 'No se pudo obtener tu ubicación', myLocation: 'Mi ubicación',
    manualMode: 'Modo manual · toca 🧭 Seguir el móvil para volver', camFail: 'No se pudo abrir la cámara. Sigues en modo sensor.', sensorFail: 'Este dispositivo no ofrece brújula/giroscopio.',
    noResults: 'Sin resultados. Pulsa Intro para buscarlo como ciudad.', searchCity: 'Buscar como ciudad',
    hintPlace: 'Toca 📍 para ver el cielo desde tu ubicación', shotNow: '📸 Lo que ves ahora', shotSpecial: '🎂 Fecha especial', postTitlePh: 'Título: «El día que nací»…', postCityPh: 'Ciudad (por defecto, la actual)', postMake: '✨ Crear postal', postDefault: 'El cielo de un día especial',
    phFull: 'Luna llena', phNew: 'Luna nueva', phWax: 'Luna creciente', phWan: 'Luna menguante', dayTime: 'era de día', belowTag: '↓ Bajo el horizonte', searchTitle: '🔎 Buscar', tabNow: '🔭 Ahora',
    locHelpIOS: '📍 Tu iPhone tiene bloqueada la ubicación para las webs. Para activarla: Ajustes › Privacidad y seguridad › Localización (activada) › Sitios web de Safari › «Preguntar» o «Al usar la app». Después vuelve a pulsar «Usar mi ubicación». Mientras tanto usamos tu ubicación aproximada.',
    locHelpOther: '📍 La ubicación está bloqueada para esta web. Actívala en los ajustes del navegador (icono del candado junto a la dirección › Permisos › Ubicación) y vuelve a pulsar «Usar mi ubicación».', idShutter: 'Cuadrar con el cielo', idSnap: 'Foto con nombres', alignBusy: '🎯 Buscando estrellas… mantén el móvil quieto', alignOk: (n, d) => `✓ Cuadrado con ${n}${d >= 1 ? ` (corregidos ${d}°)` : ''}`, alignFew: 'En esta zona hay muy pocas estrellas brillantes. Apunta a otra parte del cielo y vuelve a pulsar.', alignNo: 'No veo estrellas suficientes. Apunta a una zona más oscura, sin farolas ni nubes, y mantén el móvil quieto.', alignNoFit: (n, top) => `Veo ${n} puntos de luz, pero no consigo casarlos con el cielo.${top.length ? ` Intenta que salgan en la pantalla ${top.join(' y ')} y mantén el móvil quieto.` : ' Apunta a otra zona y mantén el móvil quieto.'}`, alignNoVideo: 'La cámara aún no está lista', shotTitle: '📸 Compartir el cielo', shotShare: '📤 Compartir', shotSave: '💾 Guardar',
    shotFormats: { square: '◻️ Cuadrado', story: '▯ Vertical', wide: '▭ Horizontal' }, shotDefault: 'El cielo de esta noche', shotText: 'Míralo en Planetarium by DarwinCaos:', shotSaved: 'Imagen guardada ✔', calTitle: '📅 Calendario', tabTonight: '🌙 Esta noche', tabEvents: '📅 Eventos', cleanMode: 'Pantalla limpia (ocultar menús)', showMenus: 'Mostrar menús', readMore: 'Leer más ▾', readLess: 'Leer menos ▴',
    locating: 'Buscando tu ubicación…', approx: 'aprox.', gpsDenied: 'Permiso de ubicación denegado.', usedApprox: 'Usamos tu ubicación aproximada.',
    searchCityHint: 'Escribe tu ciudad en el buscador.', turnTo: 'Gira hacia',
    L: { planets: 'Sol, Luna y planetas', iss: 'Estación Espacial (ISS)', sats: 'Satélites destacados', starlink: 'Starlink (más de 10.000)', debris: 'Basura espacial (trozos rastreados)', lines: 'Líneas de constelaciones', art: 'Ilustraciones mitológicas',
      conNames: 'Nombres de constelaciones', stars: 'Estrellas', starNames: 'Nombres de estrellas', deep: 'Galaxias, nebulosas y agujeros negros',
      ecliptic: 'Eclíptica', grid: 'Cuadrícula altura/acimut', meteors: 'Estrellas fugaces (lluvias reales)', atmosphere: 'Luz del día y crepúsculo',
      skyline: 'Silueta de ciudad en el horizonte', cardinals: 'Puntos cardinales en el horizonte', rose: 'Rosa de los vientos (en lo alto del cielo)', realDay: 'Día realista (oculta las estrellas con luz solar)' },
    envTitle: 'Entorno (paisaje y contaminación lumínica)', envOpts: { auto: '🤖 Automático', city: '🏙️ Ciudad', town: '🏘️ Pueblo', country: '🌲 Campo' },
    envDetected: 'Detectado', envDetecting: 'Detectando el entorno…', envNames: { city: 'ciudad', town: 'pueblo', country: 'campo / bosque' }, inhabitants: 'hab.', farFromTown: 'lejos del núcleo urbano', home: '⟲ Vista inicial',
    min: 'min', today: 'hoy', tomorrow: 'mañana',
  },
  en: {
    loading: 'Loading the sky…', above: 'Above horizon', below: 'Below horizon',
    skyNow: '🔭 What\'s in the sky', layers: '🗂️ Layers', redMode: 'Red night mode', about: 'About',
    placeTitle: '📍 Your location', useMyLocation: '📡 Use my location', search: 'Search', cityPh: 'Search a city: Tokyo, Lima…',
    timeTitle: '🕒 Time travel', plusDay: '+1 day', now: 'Now',
    timeNote: 'The sky moves in real time. Use this to preview tonight\'s sky or an upcoming event.',
    aboutText: 'Real-time positions for your location: Sun, Moon and planets from precise ephemerides, 5,000+ Hipparcos stars, all 88 official constellations and the ISS from its current orbital elements.',
    subscribe: '▶ Subscribe to the channel', credits: 'Credits',
    pointTo: '🎯 Point', share: '🔗 Share', watchVideo: '▶ Watch on the channel',
    searchPh: 'Search Saturn, Orion, Sirius, ISS…', sensor: '🧭 Follow phone', camera: '📷 Camera',
    N: 'N', E: 'E', S: 'S', W: 'W', NE: 'NE', SE: 'SE', SW: 'SW', NW: 'NW',
    solar: 'Solar system', satellites: 'Satellites', stars: 'Bright stars', deep: 'Deep sky',
    consts: 'Constellations', meteors: 'Meteor showers', cities: 'Cities',
    star: 'Star', constellation: 'Constellation', planet: 'Planet', dwarf: 'Dwarf planet', ourStar: 'Our star', satellite: 'Natural satellite',
    station: 'Space station', notNaked: 'not visible to the naked eye', inConst: 'in',
    alt: 'Altitude', az: 'Azimuth', rise: 'Rise', set: 'Set', transit: 'Transit', mag: 'Magnitude', dist: 'Distance',
    phase: 'Illuminated', lightTime: 'Light time', speed: 'Speed', height: 'Altitude', nextPass: 'Next visible pass',
    noPass: 'No visible passes in 48 h', sunlit: 'sunlit', shadow: 'in Earth\'s shadow',
    circumpolar: 'Never sets', neverRises: 'Never rises', visibleNow: 'above horizon', belowNow: 'below horizon',
    issLoading: 'Loading ISS orbit…', issOffline: 'Could not load the ISS orbit',
    activeShower: 'Active shower', nextShower: 'Next', peak: 'peak', radiantBelow: 'radiant below horizon',
    sporadic: 'Only sporadic meteors tonight',
    linkCopied: 'Link copied ✔', gpsFail: 'Could not get your location', myLocation: 'My location',
    manualMode: 'Manual mode · tap 🧭 Follow phone to go back', camFail: 'Could not open the camera. Staying in sensor mode.', sensorFail: 'This device has no compass/gyroscope.',
    noResults: 'No results. Press Enter to search it as a city.', searchCity: 'Search as a city',
    hintPlace: 'Tap 📍 to see the sky from your location', shotNow: '📸 What you see now', shotSpecial: '🎂 Special date', postTitlePh: 'Title: “The day I was born”…', postCityPh: 'City (current one by default)', postMake: '✨ Create postcard', postDefault: 'The sky on a special day',
    phFull: 'Full Moon', phNew: 'New Moon', phWax: 'Waxing Moon', phWan: 'Waning Moon', dayTime: 'it was daytime', belowTag: '↓ Below the horizon', searchTitle: '🔎 Search', tabNow: '🔭 Now',
    locHelpIOS: '📍 Your iPhone blocks location for websites. To enable it: Settings › Privacy & Security › Location Services (on) › Safari Websites › “Ask” or “While Using the App”. Then tap “Use my location” again. Meanwhile we use your approximate location.',
    locHelpOther: '📍 Location is blocked for this site. Enable it in your browser settings (padlock icon next to the address › Permissions › Location) and tap “Use my location” again.', idShutter: 'Line up with the sky', idSnap: 'Photo with names', alignBusy: '🎯 Looking for stars… hold the phone still', alignOk: (n, d) => `✓ Lined up with ${n}${d >= 1 ? ` (corrected ${d}°)` : ''}`, alignFew: 'There are very few bright stars here. Aim at another part of the sky and tap again.', alignNo: "I can't see enough stars. Aim at a darker area, away from street lights and clouds, and hold the phone still.", alignNoFit: (n, top) => `I can see ${n} points of light but can't match them to the sky.${top.length ? ` Try to get ${top.join(' and ')} on screen and hold the phone still.` : ' Aim at another area and hold the phone still.'}`, alignNoVideo: 'The camera is not ready yet', shotTitle: '📸 Share the sky', shotShare: '📤 Share', shotSave: '💾 Save',
    shotFormats: { square: '◻️ Square', story: '▯ Vertical', wide: '▭ Landscape' }, shotDefault: 'Tonight’s sky', shotText: 'See it in Planetarium by DarwinCaos:', shotSaved: 'Image saved ✔', calTitle: '📅 Calendar', tabTonight: '🌙 Tonight', tabEvents: '📅 Events', cleanMode: 'Clean screen (hide menus)', showMenus: 'Show menus', readMore: 'Read more ▾', readLess: 'Read less ▴',
    locating: 'Finding your location…', approx: 'approx.', gpsDenied: 'Location permission denied.', usedApprox: 'Using your approximate location.',
    searchCityHint: 'Type your city in the search box.', turnTo: 'Turn to',
    L: { planets: 'Sun, Moon & planets', iss: 'Space Station (ISS)', sats: 'Featured satellites', starlink: 'Starlink (10,000+)', debris: 'Space debris (tracked pieces)', lines: 'Constellation lines', art: 'Mythological artwork',
      conNames: 'Constellation names', stars: 'Stars', starNames: 'Star names', deep: 'Galaxies, nebulae & black holes',
      ecliptic: 'Ecliptic', grid: 'Alt/Az grid', meteors: 'Shooting stars (real showers)', atmosphere: 'Daylight & twilight',
      skyline: 'City skyline on the horizon', cardinals: 'Cardinal points on the horizon', rose: 'Compass rose (at the zenith)', realDay: 'Realistic daytime (hide stars in sunlight)' },
    envTitle: 'Surroundings (landscape & light pollution)', envOpts: { auto: '🤖 Automatic', city: '🏙️ City', town: '🏘️ Town', country: '🌲 Countryside' },
    envDetected: 'Detected', envDetecting: 'Detecting surroundings…', envNames: { city: 'city', town: 'town', country: 'countryside / forest' }, inhabitants: 'people', farFromTown: 'away from the town centre', home: '⟲ Initial view',
    min: 'min', today: 'today', tomorrow: 'tomorrow',
  },
};

// ───────────── Catálogos propios ─────────────
// Polos de rotación (RA°, Dec° J2000, IAU) para orientar discos y anillos correctamente.
const BODIES = [
  { id: 'sun', body: 'Sun', es: 'Sol', en: 'Sun', tex: 'sol', deg: 0.267, ref: 7, pole: [286.13, 63.87], glow: '#fde68a',
    fact: ['Contiene el 99,86 % de la masa del sistema solar. Su luz tarda unos 8 minutos y 20 segundos en llegar hasta nosotros.', 'Holds 99.86% of the Solar System\'s mass. Its light takes about 8 minutes 20 seconds to reach us.'] },
  { id: 'moon', body: 'Moon', es: 'Luna', en: 'Moon', tex: 'luna', deg: 0.259, ref: 7, pole: [270, 66.5], glow: '#e2e8f0',
    fact: ['Siempre nos muestra la misma cara porque tarda lo mismo en girar sobre sí misma que en orbitarnos (27,3 días). Se aleja unos 3,8 cm cada año.', 'It always shows us the same face because it spins once per orbit (27.3 days). It drifts away about 3.8 cm per year.'] },
  { id: 'mercury', body: 'Mercury', es: 'Mercurio', en: 'Mercury', tex: 'mercurio', deg: 0.025, ref: 1, pole: [281.01, 61.42], glow: '#d6d3d1',
    fact: ['El planeta más cercano al Sol. Su año dura 88 días, pero un día solar completo dura 176 días terrestres.', 'Closest planet to the Sun. Its year lasts 88 days, but one full solar day lasts 176 Earth days.'] },
  { id: 'venus', body: 'Venus', es: 'Venus', en: 'Venus', tex: 'venus', deg: 0.04, ref: 1, pole: [272.76, 67.16], glow: '#fef3c7',
    fact: ['El planeta más caliente (~465 °C) por su enorme efecto invernadero, y gira al revés que casi todos los demás.', 'The hottest planet (~465 °C) due to its runaway greenhouse effect, and it spins backwards.'] },
  { id: 'mars', body: 'Mars', es: 'Marte', en: 'Mars', tex: 'marte', deg: 0.03, ref: 1, pole: [317.68, 52.89], glow: '#fdba74',
    fact: ['Alberga el Olympus Mons, el mayor volcán conocido del sistema solar: unas 2,5 veces la altura del Everest.', 'Home to Olympus Mons, the largest known volcano in the Solar System: about 2.5× the height of Everest.'] },
  { id: 'jupiter', body: 'Jupiter', es: 'Júpiter', en: 'Jupiter', tex: 'jupiter', deg: 0.06, ref: 1, pole: [268.06, 64.5], glow: '#fde7c2',
    fact: ['Más del doble de masivo que todos los demás planetas juntos. Con unos prismáticos ya se ven sus cuatro lunas galileanas.', 'More than twice as massive as all other planets combined. Binoculars reveal its four Galilean moons.'] },
  { id: 'saturn', body: 'Saturn', es: 'Saturno', en: 'Saturn', tex: 'saturno', deg: 0.05, ref: 1, pole: [40.59, 83.54], glow: '#fde68a', ring: true,
    fact: ['Sus anillos miden unos 280.000 km de diámetro, pero su grosor típico es de apenas decenas de metros. Un telescopio pequeño basta para verlos.', 'Its rings span ~280,000 km yet are typically only tens of metres thick. A small telescope shows them.'] },
  { id: 'uranus', body: 'Uranus', es: 'Urano', en: 'Uranus', tex: 'urano', deg: 0.025, ref: 1, pole: [257.31, -15.18], glow: '#a5f3fc',
    fact: ['Gira “tumbado”: su eje está inclinado unos 98°. Bajo cielos muy oscuros es apenas visible a simple vista.', 'It spins on its side, tilted about 98°. Under very dark skies it is barely visible to the naked eye.'] },
  { id: 'neptune', body: 'Neptune', es: 'Neptuno', en: 'Neptune', tex: 'neptuno', deg: 0.025, ref: 1, pole: [299.36, 43.46], glow: '#93c5fd',
    fact: ['Tiene los vientos más rápidos del sistema solar, de más de 2.000 km/h. Hace falta un telescopio para verlo.', 'It has the fastest winds in the Solar System, over 2,000 km/h. You need a telescope to see it.'] },
  { id: 'pluto', body: 'Pluto', es: 'Plutón', en: 'Pluto', tex: 'pluton', deg: 0.018, ref: 1, pole: [132.99, -6.16], glow: '#e7d3bf', dwarf: true,
    fact: ['Planeta enano del cinturón de Kuiper. La sonda New Horizons lo visitó en 2015 y descubrió una llanura helada en forma de corazón.', 'Dwarf planet in the Kuiper Belt. New Horizons flew by in 2015 and found a heart-shaped icy plain.'] },
];

const DSO = [
  { id: 'm31', es: 'Galaxia de Andrómeda (M31)', en: 'Andromeda Galaxy (M31)', ra: 0.712, dec: 41.27, kind: ['Galaxia espiral', 'Spiral galaxy'], eye: true, ly: 2.5e6,
    fact: ['El objeto más lejano visible a simple vista, a unos 2,5 millones de años luz. Contiene alrededor de un billón de estrellas.', 'The most distant object visible to the naked eye, ~2.5 million light-years away, with about a trillion stars.'] },
  { id: 'm42', es: 'Nebulosa de Orión (M42)', en: 'Orion Nebula (M42)', ra: 5.588, dec: -5.39, kind: ['Nebulosa', 'Nebula'], eye: true, ly: 1344,
    fact: ['Una “guardería” de estrellas a ~1.340 años luz, visible a simple vista bajo el cinturón de Orión.', 'A stellar nursery ~1,340 light-years away, visible to the naked eye below Orion\'s Belt.'] },
  { id: 'm45', es: 'Pléyades (M45)', en: 'Pleiades (M45)', ra: 3.79, dec: 24.12, kind: ['Cúmulo abierto', 'Open cluster'], eye: true, ly: 444,
    fact: ['Cúmulo de estrellas jóvenes a ~440 años luz. A simple vista se distinguen unas 6 o 7 estrellas.', 'A young star cluster ~440 light-years away. The naked eye shows 6 or 7 stars.'] },
  { id: 'm13', es: 'Cúmulo de Hércules (M13)', en: 'Hercules Cluster (M13)', ra: 16.695, dec: 36.46, kind: ['Cúmulo globular', 'Globular cluster'], eye: false, ly: 25000,
    fact: ['Unas 300.000 estrellas apiñadas a ~25.000 años luz. En 1974 se le envió el mensaje de Arecibo.', 'About 300,000 stars packed ~25,000 light-years away. The Arecibo message was sent towards it in 1974.'] },
  { id: 'omegacen', es: 'Omega Centauri', en: 'Omega Centauri', ra: 13.447, dec: -47.48, kind: ['Cúmulo globular', 'Globular cluster'], eye: true, ly: 17000,
    fact: ['El mayor cúmulo globular de la Vía Láctea, con unos 10 millones de estrellas. Se ve desde latitudes bajas y el hemisferio sur.', 'The Milky Way\'s largest globular cluster, ~10 million stars. Visible from low latitudes and the southern hemisphere.'] },
  { id: 'lmc', es: 'Gran Nube de Magallanes', en: 'Large Magellanic Cloud', ra: 5.392, dec: -69.76, kind: ['Galaxia satélite', 'Satellite galaxy'], eye: true, ly: 160000,
    fact: ['Galaxia satélite de la Vía Láctea a ~160.000 años luz. Solo se ve desde el hemisferio sur.', 'A satellite galaxy of the Milky Way ~160,000 light-years away, visible only from the southern hemisphere.'] },
  { id: 'sgra', es: 'Sagitario A*', en: 'Sagittarius A*', ra: 17.761, dec: -29.008, kind: ['Agujero negro supermasivo', 'Supermassive black hole'], eye: false, ly: 26700,
    fact: ['El agujero negro del centro de nuestra galaxia: unos 4 millones de masas solares. El Event Horizon Telescope lo fotografió en 2022.', 'The black hole at our galaxy\'s centre: ~4 million solar masses. Imaged by the Event Horizon Telescope in 2022.'] },
  { id: 'cygx1', es: 'Cygnus X-1', en: 'Cygnus X-1', ra: 19.972, dec: 35.2, kind: ['Agujero negro estelar', 'Stellar black hole'], eye: false, ly: 7200,
    fact: ['Uno de los primeros objetos aceptados como agujero negro. Devora material de una estrella supergigante azul compañera.', 'One of the first objects accepted as a black hole. It feeds on a blue supergiant companion.'] },
  { id: '3c273', es: 'Cuásar 3C 273', en: 'Quasar 3C 273', ra: 12.485, dec: 2.05, kind: ['Cuásar', 'Quasar'], eye: false, ly: 2.4e9,
    fact: ['El primer cuásar identificado (1963). Está a ~2.400 millones de años luz y aun así se ve con telescopios de aficionado.', 'The first quasar identified (1963). It lies ~2.4 billion light-years away yet amateur telescopes can see it.'] },
  { id: 'proxima', es: 'Próxima Centauri', en: 'Proxima Centauri', alt: ['Proxima', 'Próxima', 'Alfa Centauri C', 'Alpha Centauri C', 'Proxima b', 'Próxima b', 'GJ 551', 'HIP 70890'],
    ra: 14.49526, dec: -62.67949, kind: ['Enana roja · la estrella más cercana al Sol', 'Red dwarf · the closest star to the Sun'], eye: false, ly: 4.2465, dss: 0.1, dssAt: [14.49755, -62.68269], // foto DSS: posición hacia 1985 (se mueve 3,9″ al año, la que más del cielo)
    fact: ['La estrella más cercana al Sol, a 4,25 años luz: su luz tarda 4 años y 3 meses en llegarnos. Es una enana roja tan débil que no se ve a simple vista, y tiene un planeta, Próxima b, en su zona habitable.', 'The closest star to the Sun, 4.25 light-years away: its light takes 4 years and 3 months to reach us. It is a red dwarf too faint to see with the naked eye, and it has a planet, Proxima b, in its habitable zone.'] },
  { id: 'carina', es: 'Nebulosa de Carina', en: 'Carina Nebula', alt: ['NGC 3372', 'Nebulosa de la Quilla', 'Gran Nebulosa de Carina', 'Eta Carinae', 'Nebulosa Eta Carinae', 'Carina'], ra: 10.75062, dec: -59.69994, kind: ['Nebulosa', 'Nebula'], eye: true, ly: 7500,
    fact: ['Una de las nebulosas más grandes y brillantes del cielo, a unos 7.500 años luz. Dentro está Eta Carinae, una estrella gigantesca que en 1843 estalló y se convirtió en la segunda más brillante del cielo.', 'One of the largest and brightest nebulae in the sky, about 7,500 light-years away. Inside it is Eta Carinae, a huge star that erupted in 1843 and became the second brightest star in the sky.'] },
  { id: 'fornaxa', es: 'Fórnax A', en: 'Fornax A', alt: ['Fornax A', 'NGC 1316', 'Galaxia de Fórnax A'], ra: 3.37828, dec: -37.20820, kind: ['Galaxia (radiogalaxia)', 'Galaxy (radio galaxy)'], eye: false, ly: 62000000, dss: 0.3,
    fact: ['Galaxia gigante a unos 62 millones de años luz que se ha tragado a otras más pequeñas. Es una de las fuentes de radio más potentes del cielo y en ella han estallado cuatro supernovas desde 1980.', 'A giant galaxy about 62 million light-years away that has swallowed smaller ones. It is one of the strongest radio sources in the sky, and four supernovae have exploded in it since 1980.'] },
  { id: 'abell3128', es: 'Abell 3128', en: 'Abell 3128', alt: ['ACO 3128', 'Cúmulo Abell 3128', 'A3128', 'agujero negro impostor'], ra: 3.49739, dec: -52.57990, kind: ['Cúmulo de galaxias', 'Galaxy cluster'], eye: false, ly: 800000000, dss: 0.5,
    fact: ['Cúmulo de cientos de galaxias a unos 800 millones de años luz, en la constelación del Reloj. En sus primeras imágenes, el telescopio Roman de la NASA encontró aquí un «impostor»: un punto que parecía una estrella y es un agujero negro supermasivo devorando gas.', 'A cluster of hundreds of galaxies about 800 million light-years away, in the constellation Horologium. In its first images, NASA\'s Roman telescope found an “impostor” here: a dot that looked like a star but is a supermassive black hole devouring gas.'] },
  { id: 'smc', es: 'Pequeña Nube de Magallanes', en: 'Small Magellanic Cloud', alt: ['SMC', 'NGC 292', 'Nube de Magallanes', 'Magellanic Cloud'], ra: 0.87722, dec: -72.80028, kind: ['Galaxia satélite', 'Satellite galaxy'], eye: true, ly: 200000,
    fact: ['Galaxia enana vecina de la Vía Láctea, a unos 200.000 años luz. Se ve a simple vista desde el hemisferio sur, como una nubecilla separada de la Vía Láctea.', 'A dwarf galaxy next to the Milky Way, about 200,000 light-years away. Visible to the naked eye from the southern hemisphere as a small detached cloud.'] },
  { id: 'kepler64', es: 'Kepler-64', en: 'Kepler-64', alt: ['PH1', 'Planet Hunters 1', 'Kepler-64 b', 'PH1 b', 'KIC 4862625'], ra: 19.88100, dec: 39.95510, kind: ['Sistema de cuatro estrellas con un planeta', 'Four-star system with a planet'], eye: false, ly: 6200, dss: 0.05,
    fact: ['Un sistema de cuatro estrellas con un planeta del tamaño de Neptuno que gira alrededor de dos de ellas. Lo descubrieron voluntarios del proyecto Planet Hunters en 2012.', 'A four-star system with a Neptune-sized planet orbiting two of them. It was found by Planet Hunters volunteers in 2012.'] },
  { id: 'cpd433058', es: 'CPD-43 3058', en: 'CPD-43 3058', alt: ['CPD -43 3058', 'CPD-43 3058 b', 'Sequoia'], ra: 8.85477, dec: -44.24732, kind: ['Estrella de otra galaxia (Sequoia) con planeta', 'Star from another galaxy (Sequoia) with a planet'], eye: false, ly: 484, dss: 0.06,
    fact: ['Una estrella que nació en Sequoia, una pequeña galaxia que chocó con la Vía Láctea y quedó destrozada. Hoy está a unos 484 años luz y tiene un planeta gigante.', 'A star born in Sequoia, a small galaxy that crashed into the Milky Way and was torn apart. Today it lies about 484 light-years away and has a giant planet.'] },
  { id: 'gaiabh1', es: 'Gaia BH1', en: 'Gaia BH1', alt: ['Gaia BH 1', 'Gaia DR3 4373465352415301632', 'agujero negro mas cercano'], ra: 17.47808, dec: -0.58098, kind: ['Agujero negro dormido', 'Dormant black hole'], eye: false, ly: 1560, dss: 0.05,
    fact: ['Un agujero negro de unas 10 masas solares a unos 1.560 años luz, en Ofiuco. No se ve: se descubrió en 2022 porque hace bailar a una estrella parecida al Sol que gira a su alrededor.', 'A black hole of about 10 solar masses some 1,560 light-years away, in Ophiuchus. It cannot be seen: it was found in 2022 because it makes a Sun-like star orbiting it wobble.'] },
  { id: 'pds70', es: 'PDS 70', en: 'PDS 70', alt: ['PDS 70 b', 'PDS 70 c', 'PDS70', 'V1032 Centauri'], ra: 14.13615, dec: -41.39794, kind: ['Estrella joven · planetas naciendo', 'Young star · planets being born'], eye: false, ly: 370, dss: 0.06,
    fact: ['Una estrella de solo 5 millones de años en la que se han fotografiado dos planetas gigantes mientras se forman, uno con un disco donde podrían nacer lunas.', 'A star only 5 million years old where two giant planets have been photographed as they form, one with a disc where moons may be born.'] },
  { id: 'ton618', es: 'TON 618', en: 'TON 618', ra: 12.47360, dec: 31.47714, kind: ['Cuásar · agujero negro ultramasivo', 'Quasar · ultramassive black hole'], eye: false, ly: 10.8e9, dss: 0.12,
    fact: ['Uno de los agujeros negros más grandes que se conocen: unas 40.000 millones de veces la masa del Sol. Su horizonte de sucesos mide unas 1.580 UA de diámetro: la sonda Voyager 1 tardaría unos 450 años en cruzarlo.', 'One of the largest black holes known: about 40 billion times the mass of the Sun. Its event horizon is about 1,580 AU across: the Voyager 1 probe would need some 450 years to cross it.'] },
];

// Sondas espaciales: posición diaria desde la Tierra (NASA JPL Horizons, data/sondas.json, la actualiza el robot)
const PROBES = [
  { id: 'voyager1', es: 'Voyager 1', en: 'Voyager 1', launch: '1977-09-05', kind: ['Sonda espacial · el objeto humano más lejano', 'Space probe · the most distant human-made object'] },
  { id: 'voyager2', es: 'Voyager 2', en: 'Voyager 2', launch: '1977-08-20', kind: ['Sonda espacial interestelar', 'Interstellar space probe'] },
  { id: 'parker', es: 'Parker Solar Probe', en: 'Parker Solar Probe', launch: '2018-08-12', kind: ['Sonda solar · lo más rápido jamás construido', 'Solar probe · the fastest object ever built'] },
];
let PROBE_DATA = null;
// Posición interpolada para una fecha: AR y Dec (grados), distancia (km) y velocidad de alejamiento (km/s); null si no hay datos
function probeAt(p, date) {
  const pts = PROBE_DATA?.[p.id], t = +date;
  if (!pts || t < pts[0][0] || t > pts[pts.length - 1][0]) return null;
  let i = 0; while (i < pts.length - 2 && pts[i + 1][0] < t) i++;
  const [t0, ra0, de0, d0, v0] = pts[i], [t1, ra1, de1, d1, v1] = pts[i + 1], f = (t - t0) / (t1 - t0);
  let dra = ra1 - ra0; if (dra > 180) dra -= 360; else if (dra < -180) dra += 360;
  return { ra: (ra0 + dra * f + 360) % 360, dec: de0 + (de1 - de0) * f, dist: d0 + (d1 - d0) * f, v: v0 + (v1 - v0) * f };
}
function buildProbes() {
  PROBES.forEach(p => {
    const holder = new THREE.Group();
    const mark = screenSprite(new THREE.SpriteMaterial({ map: ringTex, color: 0xfbbf24, transparent: true, opacity: 0.9, depthTest: false, sizeAttenuation: false }), 18);
    mark.renderOrder = 12; holder.add(mark); holder.visible = false;
    dsoGroup.add(holder); p.holder = holder;
  });
}
function updateProbes(date) {
  for (const p of PROBES) { if (!p.holder) continue; const pos = probeAt(p, date); p.holder.visible = !!pos; if (pos) p.holder.position.copy(eqVec(pos.ra / 15, pos.dec)).multiplyScalar(R.dso); }
}

// Lluvias principales (IMO). before/after: días de actividad; b: caída de actividad (dex/día).
const SHOWERS = [
  { id: 'qua', es: 'Cuadrántidas', en: 'Quadrantids', ra: 15.33, dec: 49.5, peak: [1, 3], before: 6, after: 9, zhr: 110, b: 0.8 },
  { id: 'lyr', es: 'Líridas', en: 'Lyrids', ra: 18.07, dec: 34, peak: [4, 22], before: 8, after: 8, zhr: 18, b: 0.35 },
  { id: 'eta', es: 'Eta Acuáridas', en: 'Eta Aquariids', ra: 22.5, dec: -1, peak: [5, 6], before: 17, after: 22, zhr: 50, b: 0.08 },
  { id: 'per', es: 'Perseidas', en: 'Perseids', ra: 3.2, dec: 58, peak: [8, 12], before: 26, after: 12, zhr: 100, b: 0.2 },
  { id: 'ori', es: 'Oriónidas', en: 'Orionids', ra: 6.33, dec: 16, peak: [10, 21], before: 19, after: 17, zhr: 20, b: 0.12 },
  { id: 'leo', es: 'Leónidas', en: 'Leonids', ra: 10.27, dec: 22, peak: [11, 17], before: 11, after: 13, zhr: 15, b: 0.35 },
  { id: 'gem', es: 'Gemínidas', en: 'Geminids', ra: 7.47, dec: 33, peak: [12, 14], before: 10, after: 6, zhr: 150, b: 0.35 },
];

const PRESET_CITIES = [
  { name: 'Ciudad Real, España', pop: 75000, lat: 38.9848, lon: -3.9274, tz: 'Europe/Madrid' },
  { name: 'Madrid, España', pop: 3300000, lat: 40.4168, lon: -3.7038, tz: 'Europe/Madrid' },
  { name: 'Ciudad de México', pop: 9200000, lat: 19.4326, lon: -99.1332, tz: 'America/Mexico_City' },
  { name: 'Buenos Aires', pop: 3100000, lat: -34.6037, lon: -58.3816, tz: 'America/Argentina/Buenos_Aires' },
  { name: 'Bogotá', pop: 7400000, lat: 4.711, lon: -74.0721, tz: 'America/Bogota' },
  { name: 'Lima', pop: 9700000, lat: -12.0464, lon: -77.0428, tz: 'America/Lima' },
  { name: 'Santiago de Chile', pop: 6300000, lat: -33.4489, lon: -70.6693, tz: 'America/Santiago' },
  { name: 'New York', pop: 8300000, lat: 40.7128, lon: -74.006, tz: 'America/New_York' },
];

// ───────────── Sitios de socios: la misma app con la marca de una entidad amiga ─────────────
// fundacionastrohita.darwincaos.com → Fundación AstroHita (su logo en la brújula, su observatorio y su agenda).
// En cualquier sitio que no sea producción se puede probar con ?sitio=astrohita.
const SOCIOS = {
  astrohita: {
    id: 'astrohita', nombre: 'Fundación AstroHita', web: 'https://fundacionastrohita.org/', agendaWeb: 'https://fundacionastrohita.org/agenda/',
    logo: 'img/socios/astrohita.png',
    lugar: { name: 'Complejo Astronómico La Hita', pop: 500, lat: 39.568654, lon: -3.18602, tz: 'Europe/Madrid' },
    agenda: 'data/socios/astrohita-agenda.json',
    videos: 'data/socios/astrohita-videos.json', canal: 'https://www.youtube.com/@Astrohita',
  },
};
const SOCIO = (() => {
  const h = location.hostname, q = new URLSearchParams(location.search).get('sitio');
  if (/^fundacionastrohita\./.test(h)) return SOCIOS.astrohita;
  if (q && SOCIOS[q] && !/^(www\.)?darwincaos\.com$/.test(h)) return SOCIOS[q];
  return null;
})();
if (SOCIO) PRESET_CITIES.unshift(SOCIO.lugar); // su observatorio, primero y por defecto

// ───────────── Estado y persistencia ─────────────
const STORE_KEY = 'dc_planetario_v2';
const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch { return {}; } })();
function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ welcomed: true, lang: S.lang, place: S.place, layers: S.layers, envMode: S.envMode, red: S.red, nightBright: S.nightBright, tle: S.tleCache, hinted: true }));
  } catch { /* almacenamiento no disponible */ }
}
const params = new URLSearchParams(location.search);
// 🎯 «Cuadrar con el cielo» solo en el entorno de pruebas hasta probarlo en la calle (orden del dueño, 17 dic 2026)
// «Cuadrar con el cielo» (🎯): sin terminar de probar. Nunca en producción; en el entorno de pruebas solo para el dueño:
// se activa con ?cuadrar (queda recordado en ese móvil) y se quita con ?cuadrar=0. Los probadores no lo ven.
const ALIGN_ON = (() => {
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || params.has('fotoprueba')) return true;
  if (location.hostname !== 'entorno-pruebas.darwincaos.com') return false;
  try {
    if (params.has('cuadrar')) localStorage.setItem('dc_cuadrar', params.get('cuadrar') === '0' ? '0' : '1');
    return localStorage.getItem('dc_cuadrar') === '1';
  } catch { return params.has('cuadrar') && params.get('cuadrar') !== '0'; }
})();
const urlPlace = params.has('lat') && params.has('lon')
  ? { name: params.get('name') || `${(+params.get('lat')).toFixed(2)}, ${(+params.get('lon')).toFixed(2)}`, lat: +params.get('lat'), lon: +params.get('lon'), tz: params.get('tz') || undefined }
  : null;

const S = {
  lang: params.get('lang') || saved.lang || ((navigator.language || 'es').startsWith('es') ? 'es' : 'en'),
  place: urlPlace || saved.place || PRESET_CITIES[0],
  layers: Object.assign({ planets: true, iss: true, sats: true, starlink: false, debris: false, lines: true, art: true, conNames: true, stars: true, starNames: true, deep: true, ecliptic: false, grid: false, meteors: true, atmosphere: true, skyline: true, rose: true, cardinals: true, realDay: false }, saved.layers),
  envMode: saved.envMode || 'auto', // auto | city | town | country
  red: !!saved.red,
  nightBright: typeof saved.nightBright === 'number' ? saved.nightBright : 0.5, // brillo del cielo nocturno (0 realista … 1 muy visible)
  tleCache: saved.tle || null,
  offset: params.has('t') && !isNaN(Date.parse(params.get('t'))) ? Date.parse(params.get('t')) - Date.now() : 0,
  sensor: false, camera: false,
  fov: 62, viewAz: 180, viewAlt: 25, targetAz: null, targetAlt: null,
  selected: null,
};
const T = () => I18N[S.lang];
const simDate = () => new Date(Date.now() + S.offset);
let observer = new A.Observer(S.place.lat, S.place.lon, 0);

// ───────────── Utilidades de coordenadas ─────────────
// Marco "ecuatorial three": X = RA 6h, Y = polo norte celeste, Z = RA 0h.
function eqVec(raH, decDeg, r = 1) {
  const a = raH * 15 * D2R, d = decDeg * D2R;
  return new THREE.Vector3(r * Math.cos(d) * Math.sin(a), r * Math.sin(d), r * Math.cos(d) * Math.cos(a));
}
// Marco horizontal three: +X = Este, +Y = cenit, −Z = Norte.
function altAzVec(azDeg, altDeg, r = 1) {
  const az = azDeg * D2R, alt = altDeg * D2R;
  return new THREE.Vector3(r * Math.cos(alt) * Math.sin(az), r * Math.sin(alt), -r * Math.cos(alt) * Math.cos(az));
}
function vecToAltAz(v) {
  const n = v.clone().normalize();
  return { alt: Math.asin(THREE.MathUtils.clamp(n.y, -1, 1)) * R2D, az: (Math.atan2(n.x, -n.z) * R2D + 360) % 360 };
}
const astroToThreeEq = v => new THREE.Vector3(v.y, v.z, v.x);
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const loose = s => fold(s).replace(/[\s\-‐–_.]+/g, ''); // para buscar: «Kepler 64» = «Kepler-64», «Gaia BH 1» = «Gaia BH1»

// ───────────── Escena ─────────────
const canvas = document.getElementById('sky');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight, false);
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(S.fov, innerWidth / innerHeight, 0.1, 3000);
const texLoader = new THREE.TextureLoader();
const loadTex = (url, srgb = true) => {
  const t = texLoader.load(url);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

// Grupo del cielo: todo lo celeste vive en coordenadas ecuatoriales J2000 y se orienta
// con una única matriz EQJ→horizonte (incluye precesión, nutación y rotación terrestre).
const skyGroup = new THREE.Group();
skyGroup.matrixAutoUpdate = false;
scene.add(skyGroup);
const horizonGroup = new THREE.Group();
scene.add(horizonGroup);

let skyMatrixTime = 0;
function updateSkyMatrix(date, force = false) {
  if (!force && Math.abs(date - skyMatrixTime) < 1000) return;
  skyMatrixTime = +date;
  const time = A.MakeTime(date);
  const rot = A.Rotation_EQJ_HOR(time, observer);
  const toThreeHor = (x, y, z) => { const h = A.RotateVector(rot, new A.Vector(x, y, z, time)); return new THREE.Vector3(-h.y, h.z, -h.x); };
  // columnas = imagen de los ejes X(astro y), Y(astro z), Z(astro x)
  skyGroup.matrix.makeBasis(toThreeHor(0, 1, 0), toThreeHor(0, 0, 1), toThreeHor(1, 0, 0));
  skyGroup.matrixWorldNeedsUpdate = true;
  skyGroup.updateMatrixWorld(true);
}

// ── Bóveda atmosférica con color según la altura del Sol ──
const domeMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: { uZenith: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(0, -1, 0) }, uSunGlow: { value: 0 },
    uGlow: { value: new THREE.Color() }, uNight: { value: 0 } },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform vec3 uZenith, uHorizon, uSunDir, uGlow; uniform float uSunGlow, uNight; varying vec3 vDir;
    void main(){ vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0);
      vec3 c = mix(uHorizon, uZenith, pow(h, 0.5)); // resplandor urbano junto al horizonte
      c += uNight * uGlow * exp(-h * 7.0) * 0.7;     // de noche: franja de resplandor pegada al horizonte
      if (d.y < 0.0) c = mix(uHorizon, uZenith * 0.8, pow(clamp(-d.y, 0.0, 1.0), 0.4));
      float s = max(dot(d, uSunDir), 0.0);
      c += uSunGlow * (pow(s, 8.0) * vec3(0.55, 0.35, 0.18) + pow(s, 64.0) * vec3(0.6, 0.5, 0.35));
      gl_FragColor = vec4(c, 1.0); }`,
});
const dome = new THREE.Mesh(new THREE.SphereGeometry(R.dome, 48, 24), domeMat);
dome.renderOrder = -10;
scene.add(dome);

const SKY_KEYS = [ // [altura Sol, cenit, horizonte]
  [-18, '#01030a', '#22365f'], [-12, '#020611', '#2a3f6c'], [-6, '#0a1838', '#36406a'],
  [-2, '#16305f', '#a3627a'], [2, '#2a5ba0', '#e3a06c'], [10, '#2f6fc8', '#a9cdf0'], [90, '#2a66c4', '#9cc6ee'],
];
function skyColorsFor(sunAlt) {
  for (let i = 0; i < SKY_KEYS.length - 1; i++) {
    const [a0, z0, h0] = SKY_KEYS[i], [a1, z1, h1] = SKY_KEYS[i + 1];
    if (sunAlt <= a1) {
      const f = THREE.MathUtils.clamp((sunAlt - a0) / (a1 - a0), 0, 1);
      return [new THREE.Color(z0).lerp(new THREE.Color(z1), f), new THREE.Color(h0).lerp(new THREE.Color(h1), f)];
    }
  }
  return [new THREE.Color(SKY_KEYS.at(-1)[1]), new THREE.Color(SKY_KEYS.at(-1)[2])];
}

// ── Suelo translúcido + horizonte ──
// El suelo se distingue del cielo: más claro junto al horizonte, más oscuro bajo los pies, y con un toque
// azulado cuando la Luna lo ilumina. Sigue siendo algo translúcido para ver lo que hay «bajo el horizonte».
const groundMat = new THREE.ShaderMaterial({
  transparent: true, side: THREE.BackSide, depthWrite: false, depthTest: false,
  uniforms: { uCol: { value: new THREE.Color('#2a3546') }, uMoon: { value: 0 }, uAlpha: { value: 0.8 }, uSee: { value: 0 } },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform vec3 uCol; uniform float uMoon, uAlpha, uSee; varying vec3 vDir;
    void main(){ float dn = clamp(-vDir.y, 0.0, 1.0);
      vec3 c = uCol * (1.35 - 0.9 * pow(dn, 0.35)) + vec3(0.10, 0.14, 0.22) * uMoon * (1.0 - dn * 0.6);
      // Junto al horizonte el suelo es sólido (se lee bien dónde acaba el cielo); más abajo, un velo más ligero
      float a = uAlpha * mix(1.0, 0.55, smoothstep(0.02, 0.3, dn));
      // Al mirar hacia abajo, «visión a través de la Tierra»: el velo se aclara y toma un tono azulado
      a *= 1.0 - 0.62 * uSee * smoothstep(0.0, 0.08, dn);
      c = mix(c, vec3(0.12, 0.2, 0.36), 0.45 * uSee);
      gl_FragColor = vec4(c, a); }`,
});
const ground = new THREE.Mesh(new THREE.SphereGeometry(R.ground, 48, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), groundMat);
ground.renderOrder = 5; // por debajo de etiquetas y brillos: los nombres de lo que hay bajo el horizonte se leen
horizonGroup.add(ground);
{
  const pts = [];
  for (let a = 0; a <= 360; a += 2) pts.push(altAzVec(a, 0, R.ground - 5));
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.6, depthTest: false }));
  line.renderOrder = 61;
  horizonGroup.add(line);
}
// ── Marcas cardinales discretas pegadas al horizonte (justo debajo de la línea) ──
const cardinalGroup = new THREE.Group();
horizonGroup.add(cardinalGroup);
function buildCardinals() {
  cardinalGroup.children.forEach(o => { if (o.userData.rec) screenSprites.delete(o.userData.rec); o.material?.map?.dispose(); o.material?.dispose(); o.geometry?.dispose(); });
  cardinalGroup.clear();
  const ticks = [];
  for (let a = 0; a < 360; a += 15) { const big = a % 45 === 0; ticks.push(altAzVec(a, 0, R.ground - 6), altAzVec(a, big ? -1.6 : -0.8, R.ground - 6)); }
  const tl = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ticks), new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55, depthTest: false }));
  tl.renderOrder = 61; cardinalGroup.add(tl);
  const en = S.lang === 'en', names = en ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] : ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  names.forEach((n, i) => {
    const lab = makeLabel(n, { color: i === 0 ? '#fca5a5' : '#bae6fd', px: i % 2 ? 13 : 18, weight: 800, below: false, order: 62 });
    textLabels.pop(); // lista propia: los nombres del cielo se rehacen a menudo y no deben llevarse estas letras
    lab.position.copy(altAzVec(i * 45, -2.9, R.ground - 8));
    cardinalGroup.add(lab);
  });
}
// ── Silueta de ciudad en el horizonte (opaca: tapa lo que hay detrás, como en la realidad) ──
const SKY_TOP_DEG = 12, SKY_BOTTOM_DEG = -1.5, SKY_HS = 1.5; // SKY_HS: escala de altura de los edificios
// Entornos: paisaje del horizonte, contaminación lumínica (magnitud límite) y color del cielo nocturno
// Un cielo nocturno real nunca es negro: azul muy profundo y un resplandor junto al horizonte
// (anaranjado en la ciudad por la contaminación lumínica; verdoso muy tenue en el campo, el «brillo del aire»)
const ENV = {
  city: { limit: 4.5, zen: '#101b3e', hor: '#46476e', glow: '#a2683f' },
  town: { limit: 5.5, zen: '#0c1636', hor: '#334468', glow: '#5c5a74' },
  country: { limit: 6.5, zen: '#09122e', hor: '#25375c', glow: '#2c5a50' },
};
function makeSkylineTexture(kind = 'city') {
  const W = 4096, H = 512, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const top = Math.tan(SKY_TOP_DEG * D2R), bot = Math.tan(SKY_BOTTOM_DEG * D2R);
  const yOf = deg => H * (top - Math.tan(deg * SKY_HS * D2R)) / (top - bot); // grados de altura → píxel
  const base = yOf(0);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const sil = '#03050a', lights = [];
  ctx.fillStyle = sil;
  ctx.fillRect(0, base - 2, W, H - base + 2);
  const block = (x, w, hDeg) => { const y = yOf(hDeg); ctx.fillRect(x, y, w, base - y + 2); return y; };
  // Perfil continuo (colinas, montañas): hFn(x) en grados
  const ridge = (color, hFn) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, base + 2);
    for (let px = 0; px <= W; px += 8) ctx.lineTo(px, yOf(hFn(px)));
    ctx.lineTo(W, base + 2); ctx.closePath(); ctx.fill(); ctx.fillStyle = sil;
  };
  const TAU = Math.PI * 2, per = k => (px) => Math.sin(px / W * TAU * k); // senos periódicos: el paisaje empalma sin cortes
  const conifer = (x, h) => { // pino/abeto de tres pisos
    const w = (base - yOf(h)) * 0.42;
    for (let t = 0; t < 3; t++) { const yb = yOf(h * (0.15 + t * 0.27)), yt = yOf(h * (0.55 + t * 0.22)); ctx.beginPath(); ctx.moveTo(x - w * (1 - t * 0.25), yb); ctx.lineTo(x, yt - (t === 2 ? (base - yOf(h)) * 0.25 : 0)); ctx.lineTo(x + w * (1 - t * 0.25), yb); ctx.fill(); }
    ctx.fillRect(x - 2, yOf(h * 0.2), 4, base - yOf(h * 0.2) + 2);
  };
  const leafy = (x, h) => { // árbol de copa redonda
    const R = (base - yOf(h)) * 0.32; ctx.fillRect(x - 3, yOf(h * 0.5), 6, base);
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + (rnd() - 0.5) * R * 1.3, yOf(h) + R + (rnd() - 0.3) * R * 0.8, R * (0.6 + rnd() * 0.4), 0, TAU); ctx.fill(); }
  };
  const cypress = (x, h) => { const hp = base - yOf(h); ctx.beginPath(); ctx.ellipse(x, base - hp / 2, Math.max(5, hp * 0.11), hp / 2, 0, 0, TAU); ctx.fill(); };
  const house = (x, w, h) => { // casa baja con tejado a dos aguas
    const y = block(x, w, h); ctx.beginPath(); ctx.moveTo(x - 4, y + 1); ctx.lineTo(x + w / 2, y - 8 - rnd() * 8); ctx.lineTo(x + w + 4, y + 1); ctx.fill();
    if (rnd() < 0.25) ctx.fillRect(x + w * 0.25, y - 14, 5, 12);
    return y;
  };
  if (kind === 'town') {
    ridge('#0a1322', px => 1.9 + 0.7 * per(3)(px) + 0.4 * per(7)(px + 900) + 0.2 * per(13)(px));
    let x = 0;
    while (x < W) {
      const r = rnd();
      if (r < 0.5) { // grupo de casas
        const n = 3 + Math.floor(rnd() * 6);
        for (let i = 0; i < n && x < W; i++) { const w = 34 + rnd() * 40, y = house(x, w, 0.65 + rnd() * 0.6); lights.push([x, w, y]); x += w + (rnd() < 0.3 ? 6 : 1); }
      } else if (r < 0.62) { // iglesia con campanario
        const nave = 100 + rnd() * 50, th = 3.2 + rnd() * 0.8, tw = 34;
        house(x, nave, 1.3);
        const tx = x + nave - tw / 2, ty = yOf(th);
        ctx.fillRect(tx, ty, tw, base - ty);
        ctx.beginPath(); ctx.moveTo(tx - 3, ty); ctx.lineTo(tx + tw / 2, yOf(th + 0.55)); ctx.lineTo(tx + tw + 3, ty); ctx.fill();
        ctx.fillRect(tx + tw / 2 - 1.5, yOf(th + 0.85), 3, yOf(th + 0.55) - yOf(th + 0.85));
        ctx.fillRect(tx + tw / 2 - 6, yOf(th + 0.75), 12, 3);
        ctx.clearRect(tx + 7, ty + 8, tw - 14, 12); // hueco de las campanas
        lights.push(['warm', tx + tw / 2, ty + 30]);
        x += nave + tw;
      } else if (r < 0.85) { // olivos y cipreses
        const w = 60 + rnd() * 120;
        for (let i = 8; i < w; i += 16 + rnd() * 14) rnd() < 0.3 ? cypress(x + i, 2.0 + rnd() * 1.0) : leafy(x + i, 0.8 + rnd() * 0.5);
        x += w;
      } else x += 80 + rnd() * 160; // campo abierto
    }
  } else if (kind === 'country') {
    ridge('#0b1424', px => 3.4 + 1.3 * per(2)(px + 400) + 0.7 * per(5)(px) + 0.35 * per(11)(px + 1500) + 0.15 * per(23)(px)); // montañas lejanas
    ridge('#060b15', px => 1.6 + 0.6 * per(3)(px + 2000) + 0.3 * per(9)(px));                                                // colinas
    let x = 0;
    while (x < W) {
      if (rnd() < 0.07) { x += 60 + rnd() * 140; continue; } // claro del bosque
      if (rnd() < 0.006) { const w = 56, y = house(x, w, 0.8); lights.push(['warm', x + w * 0.35, y + 12]); x += w + 6; continue; } // casa de campo aislada
      const h = 1.0 + rnd() * 1.6;
      rnd() < 0.7 ? conifer(x, h) : leafy(x, h * 0.8);
      x += 11 + rnd() * 18;
    }
    ctx.fillRect(0, yOf(0.5), W, base);
  } else {
  let x = 0;
  while (x < W) {
    const r = rnd();
    if (r < 0.16) { // arboleda
      const w = 60 + rnd() * 140;
      for (let i = 0; i < w; i += 14) { const rr = 10 + rnd() * 16; ctx.beginPath(); ctx.arc(x + i, yOf(0.5 + rnd() * 0.7), rr, 0, Math.PI * 2); ctx.fill(); }
      block(x, w, 0.45); x += w;
    } else if (r < 0.5) { // casas y bloques bajos con tejados
      const w = 30 + rnd() * 60, h = 0.6 + rnd() * 1.1, y = block(x, w, h);
      if (rnd() < 0.5) { ctx.beginPath(); ctx.moveTo(x - 2, y + 1); ctx.lineTo(x + w / 2, y - 14 - rnd() * 10); ctx.lineTo(x + w + 2, y + 1); ctx.fill(); }
      if (rnd() < 0.3) ctx.fillRect(x + w * 0.7, y - 12, 5, 12); // chimenea
      lights.push([x, w, y]); x += w + (rnd() < 0.3 ? 4 + rnd() * 10 : 0);
    } else if (r < 0.8) { // edificios medios escalonados
      const w = 50 + rnd() * 80, h = 1.6 + rnd() * 2.2;
      const y = block(x, w, h);
      if (rnd() < 0.5) block(x + w * 0.2, w * 0.6, h + 0.25 + rnd() * 0.4);
      if (rnd() < 0.35) { ctx.fillRect(x + w * 0.5, yOf(h + 0.9), 3, y - yOf(h + 0.9)); lights.push(['red', x + w * 0.5 + 1.5, yOf(h + 0.9)]); }
      lights.push([x, w, y]); x += w + rnd() * 6;
    } else if (r < 0.93) { // rascacielos con retranqueos
      const w = 40 + rnd() * 50, h = 3.8 + rnd() * 2.8;
      const y = block(x, w, h);
      block(x + w * 0.15, w * 0.7, h + 0.35);
      block(x + w * 0.32, w * 0.36, h + 0.7);
      if (rnd() < 0.6) { ctx.fillRect(x + w / 2 - 1.5, yOf(h + 1.6), 3, y); lights.push(['red', x + w / 2, yOf(h + 1.6)]); }
      lights.push([x, w, y]); x += w + rnd() * 8;
    } else { // cúpula o campanario
      const w = 70 + rnd() * 50, h = 1.4 + rnd() * 0.8, y = block(x, w, h);
      if (rnd() < 0.5) { ctx.beginPath(); ctx.ellipse(x + w / 2, y, w * 0.3, w * 0.28, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(x + w / 2 - 2, y - w * 0.28 - 22, 4, 22); }
      else { ctx.fillRect(x + w * 0.4, yOf(h + 2), w * 0.2, y); ctx.beginPath(); ctx.moveTo(x + w * 0.38, yOf(h + 2)); ctx.lineTo(x + w / 2, yOf(h + 3.1)); ctx.lineTo(x + w * 0.62, yOf(h + 2)); ctx.fill(); }
      x += w;
    }
  }
  }
  // Ventanas encendidas (pocas y tenues) y balizas rojas
  const winP = kind === 'city' ? 0.09 : 0.05;
  for (const L of lights) {
    if (L[0] === 'red') { ctx.fillStyle = '#ff3b30'; ctx.fillRect(L[1] - 2, L[2] - 2, 4, 4); continue; }
    if (L[0] === 'warm') { ctx.fillStyle = 'rgba(255,190,110,0.8)'; ctx.fillRect(L[1] - 2, L[2] - 2, 5, 5); continue; }
    const [bx, bw, by] = L;
    for (let wy = by + 8; wy < base - 6; wy += 9) for (let wx = bx + 5; wx < bx + bw - 6; wx += 8)
      if (rnd() < winP) { ctx.fillStyle = rnd() < 0.7 ? 'rgba(255,196,120,0.55)' : 'rgba(180,215,255,0.45)'; ctx.fillRect(wx, wy, 3, 4); }
  }
  ctx.fillStyle = sil;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = 4;
  return tex;
}
const skylineGroup = new THREE.Group();
horizonGroup.add(skylineGroup);
{
  const r = R.ground - 15, yTop = r * Math.tan(SKY_TOP_DEG * D2R), yBot = r * Math.tan(SKY_BOTTOM_DEG * D2R);
  skylineGroup.userData.mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, yTop - yBot, 180, 1, true),
    new THREE.MeshBasicMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, depthTest: false }));
  skylineGroup.userData.mesh.position.y = (yTop + yBot) / 2;
  skylineGroup.userData.mesh.renderOrder = 52;
  skylineGroup.add(skylineGroup.userData.mesh);
}
let skylineKind = null;
function setSkyline(kind) {
  if (kind === skylineKind) return;
  skylineKind = kind;
  const mat = skylineGroup.userData.mesh.material;
  mat.map?.dispose();
  mat.map = makeSkylineTexture(kind);
  mat.needsUpdate = true;
}

// ── Rosa de los vientos en el cenit con el logo de DarwinCaos ──
const roseGroup = new THREE.Group();
horizonGroup.add(roseGroup);
const roseCanvas = document.createElement('canvas');
roseCanvas.width = roseCanvas.height = 1024;
const roseTex = new THREE.CanvasTexture(roseCanvas);
roseTex.colorSpace = THREE.SRGBColorSpace;
let roseLogo = null;
function drawRose() {
  const ctx = roseCanvas.getContext('2d'), C = 512, t = T();
  ctx.clearRect(0, 0, 1024, 1024);
  ctx.save(); ctx.translate(C, C);
  ctx.strokeStyle = 'rgba(125,211,252,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 470, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, 440, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 72; i++) { // marcas cada 5°
    const a = i * 5 * D2R, l = i % 18 === 0 ? 40 : i % 9 === 0 ? 26 : 12;
    ctx.beginPath(); ctx.moveTo(Math.sin(a) * 470, -Math.cos(a) * 470); ctx.lineTo(Math.sin(a) * (470 - l), -Math.cos(a) * (470 - l)); ctx.stroke();
  }
  // Puntas de la rosa. En el lienzo: arriba = Sur, derecha = Este (así se lee bien mirando hacia arriba)
  const point = (ang, len, wid, colA, colB) => {
    ctx.save(); ctx.rotate(ang);
    ctx.fillStyle = colA; ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(wid, 0); ctx.lineTo(0, 0); ctx.fill();
    ctx.fillStyle = colB; ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(-wid, 0); ctx.lineTo(0, 0); ctx.fill();
    ctx.restore();
  };
  for (let k = 0; k < 4; k++) point(Math.PI / 4 + k * Math.PI / 2, 270, 34, 'rgba(56,189,248,0.35)', 'rgba(14,116,144,0.35)');
  for (let k = 0; k < 4; k++) {
    const north = k === 2; // abajo del lienzo = Norte
    point(k * Math.PI / 2, 400, 52, north ? 'rgba(239,68,68,0.9)' : 'rgba(186,230,253,0.75)', north ? 'rgba(153,27,27,0.9)' : 'rgba(56,189,248,0.55)');
  }
  // Letras
  ctx.font = '800 76px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Cada letra se lee derecha cuando miras hacia ese punto cardinal (su parte de arriba apunta al centro)
  [[t.S, 0, -385, Math.PI], [t.E, 385, 0, -Math.PI / 2], [t.N, 0, 385, 0], [t.W, -385, 0, Math.PI / 2]].forEach(([s, x, y, rot]) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = s === t.N ? '#fecaca' : '#e0f2fe'; ctx.shadowColor = '#000'; ctx.shadowBlur = 12; ctx.fillText(s, 0, 0);
    ctx.restore();
  });
  ctx.shadowBlur = 0;
  // Logo en el centro
  ctx.fillStyle = 'rgba(3,7,18,0.85)'; ctx.strokeStyle = 'rgba(125,211,252,0.8)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (SOCIO) { /* el logo del socio va aparte (sprite), siempre derecho en pantalla */ } else if (roseLogo) { // recorte redondo hasta el círculo azul del logo
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.clip();
    const k = 300 / (LOGO_CIRCLE * Math.min(roseLogo.width, roseLogo.height));
    ctx.drawImage(roseLogo, -roseLogo.width * k / 2, -roseLogo.height * k / 2, roseLogo.width * k, roseLogo.height * k);
    ctx.restore();
  } else {
    ctx.fillStyle = '#e0f2fe'; ctx.font = '800 46px system-ui, sans-serif'; ctx.fillText('DARWIN', 0, -24);
    ctx.fillStyle = '#38bdf8'; ctx.fillText('CAOS', 0, 30);
  }
  ctx.restore();
  roseTex.needsUpdate = true;
}
{
  const img = new Image();
  img.onload = () => { roseLogo = img; drawRose(); };
  if (!SOCIO) img.src = 'img/logo.png'; // pon aquí el logo del canal (PNG, idealmente cuadrado y con fondo transparente)
  const h = R.ground - 40, size = 2 * h * Math.tan(13 * D2R); // ~13° de radio alrededor del cenit
  const rose = new THREE.Mesh(new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: roseTex, transparent: true, opacity: 0.85, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
  rose.position.y = h;
  rose.rotation.x = Math.PI / 2; // mira hacia abajo; el borde superior del lienzo queda al Sur
  rose.renderOrder = 10; // por encima de las líneas de constelaciones, para que el logo quede limpio
  roseGroup.add(rose);
  if (SOCIO) { // Logo del socio en el centro: un sprite siempre mira a la cámara y se mantiene derecho, mires hacia donde mires
    const tex = loadTex(SOCIO.logo);
    const logo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false }));
    const w = size * 250 / 1024;
    logo.scale.set(w, w * 117 / 248, 1);
    logo.position.y = h - 1;
    logo.renderOrder = 11;
    roseGroup.add(logo);
  }
}

const gridGroup = new THREE.Group();
horizonGroup.add(gridGroup);
{
  const pts = [];
  for (let az = 0; az < 360; az += 30) for (let alt = 0; alt < 88; alt += 2) pts.push(altAzVec(az, alt, R.ground - 8), altAzVec(az, alt + 2, R.ground - 8));
  for (const alt of [30, 60]) for (let az = 0; az < 360; az += 2) pts.push(altAzVec(az, alt, R.ground - 8), altAzVec(az + 2, alt, R.ground - 8));
  const grid = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.16, depthTest: false }));
  grid.renderOrder = 45;
  gridGroup.add(grid);
}

// ───────────── Sprites con tamaño constante en pantalla ─────────────
const screenSprites = new Set(); // {sprite, px, aspect}
function updateScreenSprites() {
  const unit = 2 * Math.tan(camera.fov * D2R / 2) / innerHeight;
  for (const s of screenSprites) s.sprite.scale.set(s.px * unit * s.aspect, s.px * unit, 1);
}
function screenSprite(material, px, aspect = 1) {
  const sprite = new THREE.Sprite(material);
  const rec = { sprite, px, aspect };
  screenSprites.add(rec);
  sprite.userData.rec = rec;
  return sprite;
}
const textLabels = [];
function makeLabel(text, { color = '#e0f2fe', px = 17, weight = 600, spacing = 0, upper = false, below = true, order = 40 } = {}) {
  const fs = 44, c = document.createElement('canvas'), ctx = c.getContext('2d');
  const font = `${weight} ${fs}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.font = font;
  if (spacing) ctx.letterSpacing = `${spacing}px`;
  const label = upper ? text.toUpperCase() : text;
  const w = Math.ceil(ctx.measureText(label).width) + 24, h = Math.round(fs * 1.45);
  c.width = w; c.height = h;
  ctx.font = font;
  if (spacing) ctx.letterSpacing = `${spacing}px`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 10;
  ctx.fillStyle = color;
  ctx.fillText(label, w / 2, h / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false });
  const sp = screenSprite(mat, px, w / h);
  if (below) sp.center.set(0.5, 1.25);
  sp.renderOrder = order;
  textLabels.push(sp);
  return sp;
}
// Insignia redonda para N/E/S/O (la N en rojo, como una brújula)
function cardinalBadge(letter, north) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = north ? 'rgba(185,28,28,0.92)' : 'rgba(8,15,30,0.88)';
  ctx.strokeStyle = north ? '#fecaca' : 'rgba(56,189,248,0.9)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(64, 64, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '800 64px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(letter, 64, 68);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = screenSprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false }), north ? 38 : 32);
  sp.renderOrder = 63;
  textLabels.push(sp);
  return sp;
}
function disposeLabels() {
  for (const sp of textLabels) {
    sp.parent?.remove(sp);
    sp.material.map.dispose();
    sp.material.dispose();
    screenSprites.delete(sp.userData.rec);
  }
  textLabels.length = 0;
}
function radialTexture(stops, size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d'), g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}
const glowTex = radialTexture([[0, 'rgba(255,255,255,1)'], [0.12, 'rgba(255,255,255,0.75)'], [0.35, 'rgba(255,255,255,0.18)'], [1, 'rgba(255,255,255,0)']]);
const ringTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const ctx = c.getContext('2d');
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.stroke();
  return new THREE.CanvasTexture(c);
})();

// ───────────── Estrellas reales ─────────────
let DATA = null, DESC = {}, FOTOS = {};
const starsGroup = new THREE.Group(), linesGroup = new THREE.Group(), artGroup = new THREE.Group();
const conNameGroup = new THREE.Group(), starNameGroup = new THREE.Group(), dsoGroup = new THREE.Group(), eclipticGroup = new THREE.Group();
const bodiesGroup = new THREE.Group();
skyGroup.add(starsGroup, linesGroup, artGroup, conNameGroup, starNameGroup, dsoGroup, eclipticGroup, bodiesGroup);

const starUniforms = { uScale: { value: 1 }, uLimit: { value: 5 }, uFade: { value: 1 }, uPx: { value: renderer.getPixelRatio() } };
function bvToRgb(bv) {
  const K = [[-0.4, [0.62, 0.72, 1]], [0, [0.82, 0.87, 1]], [0.4, [1, 0.98, 0.95]], [0.8, [1, 0.92, 0.78]], [1.2, [1, 0.83, 0.62]], [1.6, [1, 0.74, 0.48]], [2.0, [1, 0.66, 0.4]]];
  const t = THREE.MathUtils.clamp(bv, -0.4, 2);
  for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) {
    const f = (t - K[i][0]) / (K[i + 1][0] - K[i][0]);
    return K[i][1].map((v, j) => v + (K[i + 1][1][j] - v) * f);
  }
  return K.at(-1)[1];
}
function buildStars() {
  const n = DATA.stars.length, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), mag = new Float32Array(n);
  DATA.starVec = [];
  DATA.stars.forEach(([ra, dec, m, bv], i) => {
    const v = eqVec(ra, dec);
    DATA.starVec.push(v);
    pos.set([v.x * R.stars, v.y * R.stars, v.z * R.stars], i * 3);
    col.set(bvToRgb(bv), i * 3);
    mag[i] = m;
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('mag', new THREE.BufferAttribute(mag, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: starUniforms, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float mag; attribute vec3 color; uniform float uScale, uLimit, uFade, uPx; varying vec3 vColor; varying float vAlpha;
      void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        float s = (3.4 + 11.0 * pow(0.66, mag + 1.5)) * uScale;
        vAlpha = clamp((uLimit - mag) / 1.2, 0.0, 1.0) * clamp(1.4 - (mag - 1.0) * 0.1, 0.65, 1.0) * uFade;
        gl_PointSize = s * uPx; vColor = color; }`,
    fragmentShader: `varying vec3 vColor; varying float vAlpha;
      void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = (exp(-d * d * 7.0) + 0.35 * smoothstep(1.0, 0.0, d) * exp(-d * 3.0)) * vAlpha;
        if (a < 0.01) discard; gl_FragColor = vec4(vColor * (0.85 + 0.6 * exp(-d * d * 30.0)), a); }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.renderOrder = 5;
  starsGroup.add(pts);
}

// ───────────── Constelaciones: líneas IAU + ilustraciones de Stellarium ─────────────
const lineMat = new THREE.LineBasicMaterial({ color: 0x6fb6e8, transparent: true, opacity: 0.32, depthTest: false });
const hiLineMat = new THREE.LineBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.85, depthTest: false });
let hiLines = null;
function conSegments(con, r) {
  const pts = [];
  con.l.forEach(poly => { for (let i = 0; i < poly.length - 1; i++) pts.push(DATA.starVec[poly[i]].clone().multiplyScalar(r), DATA.starVec[poly[i + 1]].clone().multiplyScalar(r)); });
  return pts;
}
function buildConstellations() {
  const all = [];
  DATA.cons.forEach(con => {
    all.push(...conSegments(con, R.lines));
    const set = new Set(con.l.flat());
    const c = new THREE.Vector3();
    set.forEach(i => c.add(DATA.starVec[i]));
    con.center = c.normalize();
    if (con.art) buildArt(con);
  });
  const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(all), lineMat);
  lines.renderOrder = 8;
  linesGroup.add(lines);
  hiLines = new THREE.LineSegments(new THREE.BufferGeometry(), hiLineMat);
  hiLines.renderOrder = 9;
  linesGroup.add(hiLines);
}
// Proyección gnomónica + transformación afín desde 3 estrellas ancla (píxel → cielo)
function buildArt(con) {
  const { w, h, a: anchors } = con.art;
  const vs = anchors.map(a => DATA.starVec[a[2]]);
  const c = vs[0].clone().add(vs[1]).add(vs[2]).normalize();
  let e = new THREE.Vector3(0, 1, 0).cross(c);
  if (e.lengthSq() < 1e-6) e = new THREE.Vector3(1, 0, 0);
  e.normalize();
  const n = c.clone().cross(e).normalize();
  const tan = v => { const p = v.clone().divideScalar(v.dot(c)); return [p.dot(e), p.dot(n)]; };
  const P = new THREE.Matrix3().set(anchors[0][0], anchors[0][1], 1, anchors[1][0], anchors[1][1], 1, anchors[2][0], anchors[2][1], 1).invert();
  const tx = vs.map(tan);
  const solve = k => new THREE.Vector3(tx[0][k], tx[1][k], tx[2][k]).applyMatrix3(P);
  const mx = solve(0), my = solve(1);
  const SEG = 12, positions = [], uvs = [], index = [];
  for (let j = 0; j <= SEG; j++) for (let i = 0; i <= SEG; i++) {
    const px = (i / SEG) * w, py = (j / SEG) * h;
    const X = mx.x * px + mx.y * py + mx.z, Y = my.x * px + my.y * py + my.z;
    const v = c.clone().add(e.clone().multiplyScalar(X)).add(n.clone().multiplyScalar(Y)).normalize().multiplyScalar(R.art);
    positions.push(v.x, v.y, v.z);
    uvs.push(i / SEG, 1 - j / SEG);
  }
  for (let j = 0; j < SEG; j++) for (let i = 0; i < SEG; i++) {
    const a = j * (SEG + 1) + i, b = a + 1, d = a + SEG + 1, f = d + 1;
    index.push(a, d, b, b, d, f);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(index);
  const mat = new THREE.MeshBasicMaterial({
    map: loadTex(`img/constelaciones/${con.art.f}`), color: 0x9cc8ff, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 3;
  con.artMat = mat;
  artGroup.add(mesh);
}

// ── Eclíptica (exacta en J2000) ──
{
  const eps = 23.4393 * D2R, pts = [];
  for (let l = 0; l <= 360; l += 2) {
    const L = l * D2R;
    pts.push(astroToThreeEq({ x: Math.cos(L), y: Math.sin(L) * Math.cos(eps), z: Math.sin(L) * Math.sin(eps) }).multiplyScalar(R.lines));
  }
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: 0xfacc15, dashSize: 10, gapSize: 8, transparent: true, opacity: 0.45, depthTest: false }));
  line.computeLineDistances();
  eclipticGroup.add(line);
}

// ───────────── Sol, Luna y planetas con texturas fotográficas ─────────────
const sunLight = new THREE.DirectionalLight(0xffffff, 3.2);
skyGroup.add(sunLight, sunLight.target);
scene.add(new THREE.AmbientLight(0xffffff, 0.05));

function orientToObserver(obj, posDir, poleRa, poleDec) {
  const z = posDir.clone().negate().normalize();
  const pole = eqVec(poleRa / 15, poleDec);
  const sinB = pole.dot(z); // inclinación del polo hacia el observador
  const y = pole.sub(z.clone().multiplyScalar(sinB)).normalize();
  const x = y.clone().cross(z);
  obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return sinB;
}
// Iluminación por cuerpo: la luz llega desde la dirección planeta→Sol (no Tierra→Sol), así la fase es real.
function planetMaterial(map) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, uLight: { value: new THREE.Vector3(1, 0, 0) } },
    vertexShader: `varying vec2 vUv; varying vec3 vN;
      void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 uLight; varying vec2 vUv; varying vec3 vN;
      void main(){ vec3 t = texture2D(map, vUv).rgb; float d = dot(normalize(vN), uLight);
        float l = smoothstep(-0.04, 0.3, d) * 0.9 + max(d, 0.0) * 0.2 + 0.015;
        gl_FragColor = vec4(t * l, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
// Luna realista: relieve real (altimetría LOLA de la NASA) que proyecta sombras junto al terminador,
// reflectancia lunar (Lommel-Seeliger: el disco no se oscurece hacia el borde, como la Luna real)
// y «luz cenicienta» (la Tierra ilumina débilmente la parte oscura, más cuanto más fina es la fase).
function moonMaterial(map) {
  const bump = loadTex('img/planets/luna_relieve.jpg', false); // datos de altura, no color
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, bump: { value: bump }, uLight: { value: new THREE.Vector3(1, 0, 0) }, uTexel: { value: new THREE.Vector2(1 / 2048, 1 / 1024) }, uRelief: { value: 3.2 }, uEarth: { value: 0.03 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vE; varying vec3 vNo; varying vec3 vW;
      void main(){ vUv = uv; vec3 n = normalize(normal);
        vec3 e = normalize(cross(vec3(0.0, 1.0, 0.0), n) + vec3(1e-6, 0.0, 0.0)); vec3 no = cross(n, e);
        mat3 m = mat3(modelMatrix); vN = normalize(m * n); vE = normalize(m * e); vNo = normalize(m * no);
        vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D map; uniform sampler2D bump; uniform vec3 uLight; uniform vec2 uTexel; uniform float uRelief; uniform float uEarth;
      varying vec2 vUv; varying vec3 vN; varying vec3 vE; varying vec3 vNo; varying vec3 vW;
      void main(){
        vec3 t = texture2D(map, vUv).rgb;
        float hx = texture2D(bump, vUv + vec2(uTexel.x, 0.0)).r - texture2D(bump, vUv - vec2(uTexel.x, 0.0)).r;
        float hy = texture2D(bump, vUv + vec2(0.0, uTexel.y)).r - texture2D(bump, vUv - vec2(0.0, uTexel.y)).r;
        vec3 n0 = normalize(vN);
        vec3 n = normalize(n0 + uRelief * (hx * vE - hy * vNo));
        vec3 v = normalize(cameraPosition - vW);
        float mu0 = max(dot(n, uLight), 0.0), mu = max(dot(n0, v), 0.05);
        float ls = 2.0 * mu0 / (mu0 + mu);             // Lommel-Seeliger
        float day = smoothstep(-0.02, 0.06, dot(n0, uLight)); // terminador nítido pero sin dientes de sierra
        vec3 col = t * (ls * 0.95 * day) + t * vec3(0.55, 0.65, 0.85) * uEarth * (1.0 - day);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
function buildBodies() {
  BODIES.forEach(b => {
    const holder = new THREE.Group();            // posición + orientación
    const scaled = new THREE.Group();            // tamaño según zoom
    const frame = new THREE.Group();             // eje de rotación real del cuerpo
    holder.add(scaled);
    scaled.add(frame);
    const radius = R.body * Math.tan(b.deg * D2R);
    const map = loadTex(`img/planets/${b.tex}.jpg`);
    const mat = b.id === 'sun' ? new THREE.MeshBasicMaterial({ map }) : b.id === 'moon' ? moonMaterial(map) : planetMaterial(map);
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 32), mat);
    sphere.rotation.y = -Math.PI / 2; // longitud 0 hacia el observador
    frame.add(sphere);
    if (b.id === 'sun') {
      const corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd27a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      corona.scale.setScalar(radius * 7);
      scaled.add(corona);
    }
    if (b.ring) {
      const inner = radius * 1.24, outer = radius * 2.27;
      const g = new THREE.RingGeometry(inner, outer, 128, 1);
      const p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - inner) / (outer - inner), 0.5);
      const ring = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: loadTex('img/planets/saturno_anillos.png'), color: 0xffffff, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; // plano ecuatorial del planeta
      frame.add(ring);
    }
    const glow = screenSprite(new THREE.SpriteMaterial({ map: glowTex, color: b.glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, sizeAttenuation: false }), b.id === 'sun' ? 60 : 26);
    glow.renderOrder = 20;
    holder.add(glow);
    bodiesGroup.add(holder);
    Object.assign(b, { holder, scaled, frame, glow, radius, sphere });
  });
}
let bodiesTime = 0, moonIllum = 0;
function updateBodies(date, force = false) {
  if (!force && Math.abs(date - bodiesTime) < 20000) return;
  bodiesTime = +date;
  const sunVec = A.Equator('Sun', date, observer, false, true).vec;
  BODIES.forEach(b => {
    const eq = A.Equator(b.body, date, observer, false, true);
    b.lightEq = astroToThreeEq({ x: sunVec.x - eq.vec.x, y: sunVec.y - eq.vec.y, z: sunVec.z - eq.vec.z }).normalize();
    const dir = astroToThreeEq(eq.vec).normalize();
    b.dir = dir; b.dist = eq.dist; b.ra = eq.ra; b.dec = eq.dec;
    b.holder.position.copy(dir).multiplyScalar(R.body);
    const sinB = orientToObserver(b.holder, dir, b.pole[0], b.pole[1]);
    b.frame.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, Math.sqrt(1 - sinB * sinB), sinB));
    if (b.id === 'sun') sunLight.position.copy(dir).multiplyScalar(100);
    if (b.id === 'moon') { const f = moonIllum = A.Illumination('Moon', date).phase_fraction; b.sphere.material.uniforms.uEarth.value = 0.012 + 0.07 * Math.pow(1 - f, 2); }
  });
}

// ───────────── Cielo profundo ─────────────
function buildDSO() {
  DSO.forEach(o => {
    o.vec = eqVec(o.ra, o.dec);
    const holder = new THREE.Group();
    holder.position.copy(o.vec).multiplyScalar(R.dso);
    const mark = screenSprite(new THREE.SpriteMaterial({ map: ringTex, color: o.eye ? 0xf0abfc : 0xa78bfa, transparent: true, opacity: 0.75, depthTest: false, sizeAttenuation: false }), 18);
    mark.renderOrder = 12;
    holder.add(mark);
    dsoGroup.add(holder);
    o.holder = holder;
  });
}

// ───────────── ISS: órbita real a partir de TLE ─────────────
const ISS = { satrec: null, status: 'loading', group: new THREE.Group(), passes: null, passesFrom: 0 };
scene.add(ISS.group);
ISS.group.visible = false;
function buildIssModel() {
  const model = new THREE.Group();
  const panelTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5a3a18'; ctx.fillRect(0, 0, 64, 256);
    for (let y = 0; y < 256; y += 8) for (let x = 0; x < 64; x += 8) { ctx.fillStyle = `rgba(${150 + Math.random() * 40},${95 + Math.random() * 30},40,0.9)`; ctx.fillRect(x + 1, y + 1, 6, 6); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const metal = new THREE.MeshLambertMaterial({ color: 0xd4d4d8, emissive: 0x3a3a3e });
  const white = new THREE.MeshLambertMaterial({ color: 0xf5f5f4, emissive: 0x3d3d3b, side: THREE.DoubleSide });
  const panel = new THREE.MeshLambertMaterial({ map: panelTex, emissive: 0x2a1c0c, side: THREE.DoubleSide });
  model.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.035, 0.035), metal)); // armazón principal
  const mod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 16), white); // módulos presurizados
  mod.rotation.x = Math.PI / 2; model.add(mod);
  const mod2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 16), white);
  mod2.rotation.z = Math.PI / 2; mod2.position.z = 0.12; model.add(mod2);
  for (const x of [-0.46, -0.37, 0.37, 0.46]) for (const s of [-1, 1]) { // 8 alas solares
    const wing = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.34), panel);
    wing.position.set(x, s * 0.19, 0); model.add(wing);
  }
  for (const x of [-0.16, 0.16]) { // radiadores
    const rad = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.2), white);
    rad.position.set(x, 0, -0.12); rad.rotation.x = Math.PI / 2; model.add(rad);
  }
  return model;
}
ISS.model = buildIssModel();
ISS.scaled = new THREE.Group();
ISS.scaled.add(ISS.model);
ISS.group.add(ISS.scaled);
ISS.glow = screenSprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, sizeAttenuation: false }), 22);
ISS.glow.renderOrder = 21;
ISS.group.add(ISS.glow);

async function fetchText(url, ms = 8000) {
  const ctl = new AbortController(), id = setTimeout(() => ctl.abort(), ms);
  try { const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error(r.status); return await r.text(); } finally { clearTimeout(id); }
}
async function loadISS() {
  const fresh = S.tleCache && Date.now() - S.tleCache.at < 6 * 3600e3;
  let lines = fresh ? S.tleCache.lines : null;
  const sources = [
    ['https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE', t => t.trim().split(/\r?\n/).slice(1, 3).map(s => s.trim())],
    ['https://api.wheretheiss.at/v1/satellites/25544/tles', t => { const j = JSON.parse(t); return [j.line1, j.line2]; }],
  ];
  for (const [url, parse] of sources) {
    if (lines) break;
    try { const l = parse(await fetchText(url)); if (l[0]?.startsWith('1 ') && l[1]?.startsWith('2 ')) { lines = l; S.tleCache = { at: Date.now(), lines }; persist(); } } catch { /* siguiente fuente */ }
  }
  if (!lines && S.tleCache) lines = S.tleCache.lines; // mejor una órbita de hace días que nada
  if (!lines) { ISS.status = 'offline'; return; }
  ISS.satrec = SAT.twoline2satrec(lines[0], lines[1]);
  ISS.status = 'ok';
}
// La ISS se montó en órbita desde el 20 de noviembre de 1998; su órbita solo se puede predecir unas semanas
const ISS_START = Date.UTC(1998, 10, 20);
function issService(date) {
  if (!ISS.satrec) return 'ok';
  if (+date < ISS_START) return 'prelaunch';
  return Math.abs(+date - (ISS.satrec.jdsatepoch + (ISS.satrec.jdsatepochF || 0) - 2440587.5) * 864e5) > 30 * 864e5 ? 'range' : 'ok';
}
const serviceText = st => S.lang === 'en'
  ? (st === 'prelaunch' ? 'Not launched yet on this date' : "Its orbit can't be predicted this far from today")
  : (st === 'prelaunch' ? 'En esta fecha aún no se había lanzado' : 'Su órbita no se puede predecir tan lejos de hoy');
function issAt(date) {
  if (!ISS.satrec || issService(date) !== 'ok') return null;
  const pv = SAT.propagate(ISS.satrec, date);
  if (!pv.position) return null;
  const gmst = SAT.gstime(date);
  const look = SAT.ecfToLookAngles({ longitude: S.place.lon * D2R, latitude: S.place.lat * D2R, height: 0 }, SAT.eciToEcf(pv.position, gmst));
  const geo = SAT.eciToGeodetic(pv.position, gmst);
  const sun = A.GeoVector('Sun', date, true), sl = Math.hypot(sun.x, sun.y, sun.z);
  const s = { x: sun.x / sl, y: sun.y / sl, z: sun.z / sl }, r = pv.position;
  const d = r.x * s.x + r.y * s.y + r.z * s.z;
  const perp = Math.hypot(r.x - d * s.x, r.y - d * s.y, r.z - d * s.z);
  return { az: look.azimuth * R2D, alt: look.elevation * R2D, range: look.rangeSat, height: geo.height, sunlit: d > 0 || perp > 6371, speed: Math.hypot(pv.velocity.x, pv.velocity.y, pv.velocity.z) * 3600 };
}
function sunAltAt(date) {
  const eq = A.Equator('Sun', date, observer, true, true);
  return A.Horizon(date, observer, eq.ra, eq.dec, 'normal').altitude;
}
function computeIssPasses(from, hours = 48) {
  const out = [];
  let cur = null;
  for (let t = +from; t < +from + hours * 3600e3; t += 20e3) {
    const p = issAt(new Date(t));
    if (!p) break;
    if (p.alt > 10) {
      if (!cur) cur = { start: new Date(t), maxAlt: p.alt, maxTime: new Date(t), maxAz: p.az };
      if (p.alt > cur.maxAlt) Object.assign(cur, { maxAlt: p.alt, maxTime: new Date(t), maxAz: p.az });
    } else if (cur) {
      cur.end = new Date(t);
      const atMax = issAt(cur.maxTime);
      cur.visible = atMax.sunlit && sunAltAt(cur.maxTime) < -6;
      out.push(cur); cur = null;
    }
  }
  return out;
}
function issPasses() {
  const now = simDate();
  if (!ISS.passes || Math.abs(now - ISS.passesFrom) > 10 * 60e3) { ISS.passes = computeIssPasses(now); ISS.passesFrom = +now; }
  return ISS.passes.filter(p => p.end > now);
}
let issNow = null;
function updateISS(date) {
  issNow = issAt(date);
  ISS.group.visible = !!issNow && S.layers.iss;
  if (!issNow) return;
  ISS.group.position.copy(altAzVec(issNow.az, issNow.alt, R.iss));
  // Los paneles solares de la ISS siguen al Sol: orientamos el modelo hacia él
  ISS.group.lookAt(ISS.group.position.clone().add(BODIES[0].holder.getWorldPosition(new THREE.Vector3()).normalize()));
  ISS.glow.material.opacity = (issNow.sunlit ? 0.9 : 0.25) * THREE.MathUtils.clamp((S.fov - 0.8) / 3, 0, 1); // con mucho zoom se ve el modelo
  ISS.glow.material.color.set(issNow.sunlit ? 0xffffff : 0x64748b);
}

// ───────────── Satélites destacados (módulo satelites.js) ─────────────
const sunWorldDir = () => BODIES[0].holder.getWorldPosition(new THREE.Vector3()).normalize();
const SATS = createSatellites({ THREE, SAT, A, scene, radius: R.iss - 10, altAzVec, screenSprite, glowTex, makeLabel, place: () => S.place, sunDir: sunWorldDir, sunAltAt, lang: () => S.lang });
// Modelo 3D oficial de la NASA para la ISS (sustituye al dibujado en cuanto llega)
Promise.all([import('./vendor/addons/GLTFLoader.js'), import('./vendor/addons/libs/meshopt_decoder.module.js')]).then(([{ GLTFLoader }, { MeshoptDecoder }]) => new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)
  .load('img/satelites/iss.glb', gltf => {
    const obj = gltf.scene, b = new THREE.Box3().setFromObject(obj), size = b.getSize(new THREE.Vector3());
    obj.position.sub(b.getCenter(new THREE.Vector3()));
    obj.traverse(o => { if (o.isMesh && o.material?.map) { o.material.emissiveMap = o.material.map; o.material.emissive = new THREE.Color(0.22, 0.22, 0.22); } });
    const holder = new THREE.Group(); holder.add(obj); holder.scale.setScalar(1 / Math.max(size.x, size.y, size.z));
    ISS.scaled.remove(ISS.model); ISS.model = holder; ISS.scaled.add(holder);
  }, undefined, () => { /* nos quedamos con el modelo dibujado */ }));
const satEntry = s => ({ id: 'sat:' + s.id, kind: 'sat', ref: s, layer: s.tipo === 'starlink' ? 'starlink' : s.tipo === 'basura' ? 'debris' : 'sats',
  names: [s.info.es, s.info.en, s.nombre].filter(Boolean), name: () => SATS.nameOf(s), sub: () => (s.tipo === 'basura' ? `🧩 ${s.info[S.lang === 'en' ? 'en' : 'es']}` : `🛰️ ${s.info.agencia || ''}`),
  world: () => (s.now ? altAzVec(s.now.az, s.now.alt, R.iss - 10) : null) });
function satEntries() {
  for (const s of SATS.list) {
    if (CATALOG.some(e => e.ref === s)) continue;
    CATALOG.push(satEntry(s));
  }
}

// ───────────── Estrellas fugaces de lluvias reales ─────────────
function showerStatus(date) {
  const res = [];
  for (const sh of SHOWERS) {
    for (const y of [date.getFullYear() - 1, date.getFullYear(), date.getFullYear() + 1]) {
      const peak = new Date(Date.UTC(y, sh.peak[0] - 1, sh.peak[1], 12));
      const days = (date - peak) / 864e5;
      res.push({ sh, peak, days, active: days >= -sh.before && days <= sh.after, zhrNow: sh.zhr * Math.pow(10, -sh.b * Math.abs(days)) });
    }
  }
  const active = res.filter(r => r.active).sort((a, b) => b.zhrNow - a.zhrNow)[0] || null;
  const next = res.filter(r => r.days < 0).sort((a, b) => b.days - a.days)[0];
  return { active, next };
}
const meteorGroup = new THREE.Group();
scene.add(meteorGroup);
const meteors = [];
function spawnMeteor(radiantWorld) {
  let rad = radiantWorld;
  if (!rad) rad = altAzVec(Math.random() * 360, 10 + Math.random() * 80); // esporádico
  const axis = new THREE.Vector3().randomDirection().cross(rad).normalize();
  const p0 = rad.clone().applyAxisAngle(axis, (12 + Math.random() * 45) * D2R);
  if (p0.y < 0.12) return;
  const moveAxis = rad.clone().cross(p0).normalize();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 0, 0, 0], 3));
  const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthTest: false });
  const line = new THREE.Line(geo, mat);
  line.renderOrder = 30;
  meteorGroup.add(line);
  meteors.push({ line, p0, moveAxis, t: 0, life: 0.45 + Math.random() * 0.5, speed: (18 + Math.random() * 22) * D2R, len: (5 + Math.random() * 9) * D2R });
}
function updateMeteors(dt, starFade, date) {
  if (S.layers.meteors && (starFade > 0.3 || S.camera)) {
    const { active } = showerStatus(date);
    if (Math.random() < 0.03 * dt * 1.5) spawnMeteor(null);
    if (active && active.zhrNow > 2) {
      const rad = eqVec(active.sh.ra, active.sh.dec).applyMatrix4(skyGroup.matrix).normalize();
      if (rad.y > -0.1 && Math.random() < (active.zhrNow / 100) * 0.6 * dt) spawnMeteor(rad);
    }
  }
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];
    m.t += dt;
    const head = m.p0.clone().applyAxisAngle(m.moveAxis, m.speed * m.t);
    const tail = m.p0.clone().applyAxisAngle(m.moveAxis, Math.max(0, m.speed * m.t - m.len));
    const p = m.line.geometry.attributes.position;
    p.setXYZ(0, head.x * R.meteor, head.y * R.meteor, head.z * R.meteor);
    p.setXYZ(1, tail.x * R.meteor, tail.y * R.meteor, tail.z * R.meteor);
    p.needsUpdate = true;
    m.line.material.opacity = Math.sin(Math.PI * Math.min(1, m.t / m.life));
    if (m.t >= m.life || head.y < 0) {
      meteorGroup.remove(m.line); m.line.geometry.dispose(); m.line.material.dispose(); meteors.splice(i, 1);
    }
  }
}

// ───────────── Etiquetas (se regeneran al cambiar de idioma) ─────────────
const bodyName = b => (S.lang === 'en' ? b.en : b.es);
function buildLabels() {
  disposeLabels();
  BODIES.forEach(b => { b.label = makeLabel(bodyName(b), { color: b.id === 'sun' || b.id === 'moon' ? '#fef3c7' : '#fde68a', px: 18, weight: 700 }); b.holder.add(b.label); });
  DSO.forEach(o => o.holder.add(makeLabel(S.lang === 'en' ? o.en : o.es, { color: o.eye ? '#f5d0fe' : '#c4b5fd', px: 14, weight: 500 })));
  PROBES.forEach(p => p.holder?.add(makeLabel(`${S.lang === 'en' ? p.en : p.es}`, { color: '#fcd34d', px: 14, weight: 600 })));
  ISS.label = makeLabel('ISS', { color: '#ffffff', px: 17, weight: 700 });
  ISS.group.add(ISS.label);
  DATA.cons.forEach(con => {
    const lbl = makeLabel(S.lang === 'en' ? con.en : con.es, { color: '#9cc8ef', px: 14, weight: 600, spacing: 3, upper: true, below: false, order: 35 });
    lbl.position.copy(con.center).multiplyScalar(R.lines);
    con.label = lbl;
    conNameGroup.add(lbl);
  });
  DATA.names.forEach(([idx, es, en]) => {
    const lbl = makeLabel(S.lang === 'en' ? en : es, { color: '#e2e8f0', px: 13, weight: 500, order: 36 });
    lbl.position.copy(DATA.starVec[idx]).multiplyScalar(R.stars);
    lbl.userData.mag = DATA.stars[idx][2];
    starNameGroup.add(lbl);
  });
  const t = T();
  drawRose();
  updateScreenSprites();
}

// ───────────── Catálogo unificado (búsqueda, lista, selección) ─────────────
let CATALOG = [];
function buildCatalog() {
  const t = T();
  CATALOG = [];
  const BODY_ALT = { moon: ['Apolo', 'Apollo', 'Apolo 11', 'Apollo 11', 'Apolo 16', 'Apollo 16', 'Charles Duke', 'Neil Armstrong', 'Selene'] }; // buscar «Apolo 16» lleva a la Luna
  BODIES.forEach(b => CATALOG.push({
    id: b.id, kind: 'body', ref: b, names: [b.es, b.en, b.id, ...(BODY_ALT[b.id] || [])],
    name: () => bodyName(b), sub: () => b.id === 'sun' ? T().ourStar : b.id === 'moon' ? T().satellite : b.dwarf ? T().dwarf : T().planet,
    world: () => b.holder.getWorldPosition(new THREE.Vector3()), layer: 'planets',
  }));
  // La Tierra: no está en el cielo (estamos sobre ella), pero se puede buscar y ver en el modo Objeto
  CATALOG.push({ id: 'earth', kind: 'earth', names: ['Tierra', 'Earth', 'Planeta Tierra'], name: () => (S.lang === 'en' ? 'Earth' : 'Tierra'), sub: () => (S.lang === 'en' ? 'Our planet' : 'Nuestro planeta'), world: () => null });
  CATALOG.push({ id: 'iss', kind: 'iss', names: ['ISS', 'Estación Espacial Internacional', 'International Space Station'], name: () => 'ISS', sub: () => T().station,
    world: () => (issNow ? altAzVec(issNow.az, issNow.alt, R.iss) : null), layer: 'iss' });
  PROBES.forEach(p => CATALOG.push({ id: p.id, kind: 'probe', ref: p, names: [p.es, p.en, p.id.replace(/(\d)$/, ' $1'), p.id === 'parker' ? 'sonda solar Parker' : 'sonda Voyager'], name: () => (S.lang === 'en' ? p.en : p.es),
    sub: () => p.kind[S.lang === 'en' ? 1 : 0], world: () => (p.holder?.visible ? p.holder.getWorldPosition(new THREE.Vector3()) : null), layer: 'deep' }));
  DSO.forEach(o => CATALOG.push({ id: o.id, kind: 'dso', ref: o, names: [o.es, o.en, o.id, ...(o.alt || [])], name: () => (S.lang === 'en' ? o.en : o.es),
    sub: () => o.kind[S.lang === 'en' ? 1 : 0] + (o.eye ? '' : ` · ${T().notNaked}`), world: () => o.holder.getWorldPosition(new THREE.Vector3()), layer: 'deep' }));
  DATA.names.forEach(([idx, es, en]) => {
    const con = DATA.cons.find(c => c.l.some(p => p.includes(idx)));
    const sid = CATALOG.some(e => e.id === 's:' + en) ? `s:${en}#${idx}` : 's:' + en; // dos estrellas distintas con el mismo nombre (Alnair)
    CATALOG.push({ id: sid, kind: 'star', idx, names: [es, en, ...(STAR_ALIASES[idx] || [])], name: () => (S.lang === 'en' ? en : es),
      sub: () => `${T().star}${con ? ` · ${T().inConst} ${S.lang === 'en' ? con.en : con.es}` : ''}`,
      world: () => DATA.starVec[idx].clone().multiplyScalar(R.stars).applyMatrix4(skyGroup.matrix) });
  });
  DATA.cons.forEach(con => CATALOG.push({ id: 'c:' + con.id, kind: 'con', ref: con, names: [con.es, con.en, con.id], name: () => (S.lang === 'en' ? con.en : con.es),
    sub: () => T().constellation, world: () => con.center.clone().multiplyScalar(R.lines).applyMatrix4(skyGroup.matrix) }));
}
const entryAltAz = e => { const w = e.world(); return w ? vecToAltAz(w) : null; };

// ───────────── Formatos ─────────────
const tzOpt = () => (S.place.tz ? { timeZone: S.place.tz } : {});
function fmtTime(d, withDay = true) {
  if (!d) return '—';
  const opts = { hour: '2-digit', minute: '2-digit', ...tzOpt() };
  const now = simDate(), dayKey = x => x.toLocaleDateString('en-CA', tzOpt());
  if (!withDay) return d.toLocaleTimeString(S.lang, opts);
  const diff = Math.round((Date.parse(dayKey(d)) - Date.parse(dayKey(now))) / 864e5);
  const day = diff === 0 ? T().today : diff === 1 ? T().tomorrow : d.toLocaleDateString(S.lang, { weekday: 'short', day: 'numeric', ...tzOpt() });
  return `${day} ${d.toLocaleTimeString(S.lang, opts)}`;
}
const fmtNum = (n, d = 0) => n.toLocaleString(S.lang, { maximumFractionDigits: d, minimumFractionDigits: d });
const azName = az => { const k = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(az / 45) % 8]; return T()[k]; };
function fmtDist(au) {
  const km = au * 149597870.7;
  if (km < 2e6) return `${fmtNum(km)} km`;
  if (km < 1e9) return `${fmtNum(km / 1e6, 1)} M km`;
  return `${fmtNum(au, 2)} UA`;
}
const fmtLy = ly => ly >= 1e9 ? (S.lang === 'en' ? `${fmtNum(ly / 1e9, 1)} billion ly` : `${fmtNum(Math.round(ly / 1e8) * 100)} M a.l.`) : ly >= 1e6 ? `${fmtNum(ly / 1e6, 1)} M ${S.lang === 'en' ? 'ly' : 'a.l.'}` : ly < 10 ? `${fmtNum(ly, 2)} ${S.lang === 'en' ? 'ly' : 'a.l.'}` : `${fmtNum(ly)} ${S.lang === 'en' ? 'ly' : 'a.l.'}`;

function riseSet(bodyOrStar) {
  const start = new Date(+simDate() - 12 * 3600e3);
  const out = {};
  try {
    const rise = A.SearchRiseSet(bodyOrStar, observer, +1, simDate(), 1.2);
    const set = A.SearchRiseSet(bodyOrStar, observer, -1, simDate(), 1.2);
    out.rise = rise?.date; out.set = set?.date;
    const tr = A.SearchHourAngle(bodyOrStar, observer, 0, start);
    out.transit = tr.time.date > simDate() ? tr.time.date : A.SearchHourAngle(bodyOrStar, observer, 0, simDate()).time.date;
    out.transitAlt = tr.hor.altitude;
  } catch { /* sin datos */ }
  return out;
}
function riseSetStats(rs, alt) {
  const t = T();
  if (!rs.rise && !rs.set) return [[t.rise, alt > 0 ? t.circumpolar : t.neverRises]];
  return [[t.rise, fmtTime(rs.rise)], [t.set, fmtTime(rs.set)], [t.transit, fmtTime(rs.transit)]];
}
function defineStar(raH, dec, ly = 1000) { A.DefineStar(A.Body.Star1, raH, dec, ly); return A.Body.Star1; }

// ───────────── Ficha de información ─────────────
const $ = id => document.getElementById(id);
const relatedOf = entry => FEED?.videosRelacionados?.[entry.id] || [];
function videoUrl(entry) {
  if (VIDEOS[entry.id]) return VIDEOS[entry.id];
  return relatedOf(entry)[0]?.url || `${CHANNEL_URL}/videos`; // el vídeo largo más relacionado o, si no hay, los vídeos largos del canal (sin shorts)
}
// Mini lista «▶ DarwinCaos sobre Júpiter» en la ficha: vídeos largos relacionados
function renderInfoVideos(entry) {
  const box = $('infoVideos'), list = relatedOf(entry).slice(0, 4);
  box.replaceChildren();
  if (!list.length) return;
  box.append(section(list.some(v => v.t) ? (S.lang === 'en' ? `▶ ${entry.name()} appears in` : `▶ ${entry.name()} sale en el vídeo`) : `▶ DarwinCaos · ${entry.name()}`));
  const mmss = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  list.forEach(v => {
    const row = evRow({ img: v.miniatura, what: v.titulo, when: v.t ? (S.lang === 'en' ? `▶ From minute ${mmss(v.t)}` : `▶ Desde el minuto ${mmss(v.t)}`) : '', href: v.url });
    box.append(row);
  });
}
function infoStats(entry) {
  const t = T(), date = simDate(), aa = entryAltAz(entry);
  const stats = aa ? [[t.alt, `${aa.alt >= 0 ? '+' : ''}${fmtNum(aa.alt, 1)}°`], [t.az, `${fmtNum(aa.az)}° ${azName(aa.az)}`]] : [];
  let fact = '';
  if (entry.kind === 'body') {
    const b = entry.ref;
    fact = b.fact[S.lang === 'en' ? 1 : 0];
    try { stats.push([t.mag, fmtNum(A.Illumination(b.body, date).mag, 1)]); } catch { /* Sol */ }
    if (b.id !== 'sun' && b.id !== 'moon') { try { stats.push([t.phase, `${fmtNum(A.Illumination(b.body, date).phase_fraction * 100)} %`]); } catch { } }
    if (b.id === 'moon') stats.push([t.phase, `${fmtNum(A.Illumination('Moon', date).phase_fraction * 100)} %`]);
    stats.push([t.dist, fmtDist(b.dist)]);
    if (b.id !== 'moon') stats.push([t.lightTime, `${fmtNum(b.dist * 499.005 / 60, 1)} ${t.min}`]);
    stats.push(...riseSetStats(riseSet(b.body), aa.alt));
  } else if (entry.kind === 'iss') {
    fact = S.lang === 'en'
      ? 'It orbits ~400 km up at about 28,000 km/h, circling Earth every ~92 minutes. After the Moon and Venus it is the brightest object in the night sky.'
      : 'Orbita a unos 400 km de altura a ~28.000 km/h y da una vuelta a la Tierra cada ~92 minutos. Tras la Luna y Venus, es el objeto más brillante del cielo nocturno.';
    if (ISS.status !== 'ok') return { stats: [[t.nextPass, ISS.status === 'loading' ? t.issLoading : t.issOffline]], fact };
    if (issService(simDate()) !== 'ok') return { stats: [[S.lang === 'en' ? 'On this date' : 'En esta fecha', serviceText(issService(simDate()))]], fact };
    if (issNow) stats.push([t.height, `${fmtNum(issNow.height)} km`], [t.speed, `${fmtNum(issNow.speed)} km/h`], [t.dist, `${fmtNum(issNow.range)} km`], ['☀️', issNow.sunlit ? t.sunlit : t.shadow]);
    const next = issPasses().find(p => p.visible);
    stats.push([t.nextPass, next ? `${fmtTime(next.start)} · ${fmtNum(next.maxAlt)}° ${azName(next.maxAz)}` : t.noPass]);
  } else if (entry.kind === 'earth') {
    const en = S.lang === 'en';
    stats.push([en ? 'You are at' : 'Estás en', S.place.name.split(',')[0]], [en ? 'Latitude' : 'Latitud', `${fmtNum(Math.abs(S.place.lat), 2)}° ${S.place.lat >= 0 ? 'N' : 'S'}`], [en ? 'Longitude' : 'Longitud', `${fmtNum(Math.abs(S.place.lon), 2)}° ${S.place.lon >= 0 ? 'E' : (en ? 'W' : 'O')}`],
      [en ? 'Diameter' : 'Diámetro', '12.742 km'], [en ? 'Day' : 'Día', '23 h 56 min'], [en ? 'Speed around the Sun' : 'Velocidad alrededor del Sol', '107.000 km/h']);
    fact = en ? 'Our home: the only planet known to have life, with liquid water oceans covering 71 % of its surface. Open the 3D model to see where you are.'
      : 'Nuestro hogar: el único planeta conocido con vida, con océanos de agua líquida que cubren el 71 % de su superficie. Abre el modelo 3D para ver dónde estás.';
  } else if (entry.kind === 'sat') {
    const s = entry.ref, n = s.now, en = S.lang === 'en', date = simDate();
    const vis = SATS.visibility(n, date);
    const visTxt = { below: en ? 'Below the horizon' : 'Bajo el horizonte', shadow: en ? 'In Earth\'s shadow' : 'En la sombra de la Tierra', day: en ? 'Daylight: not visible' : 'De día: no se ve',
      eye: en ? '👁️ Visible to the naked eye' : '👁️ Se ve a simple vista', binoculars: en ? '🔭 With binoculars' : '🔭 Con prismáticos', telescope: en ? '🔭 Telescope only' : '🔭 Solo con telescopio' }[vis];
    if (!n && SATS.service(s, date) !== 'ok') stats.push([en ? 'On this date' : 'En esta fecha', serviceText(SATS.service(s, date))]);
    if (n) {
      stats.push([en ? 'Now' : 'Ahora', visTxt]);
      if (n.mag != null && n.alt > 0 && vis !== 'day') stats.push([t.mag, `≈ ${fmtNum(n.mag, 1)}`]);
      stats.push([en ? 'Orbit height' : 'Altura de vuelo', `${fmtNum(n.height)} km`], [t.speed, `${fmtNum(n.speed)} km/h`], [en ? 'One orbit' : 'Una vuelta', n.period > 1200 ? (en ? '1 day (geostationary)' : '1 día (geoestacionario)') : `${fmtNum(n.period)} min`]);
    }
    if (s.lanzamiento) stats.push([en ? 'Launched' : 'Lanzamiento', new Date(s.lanzamiento + 'T12:00:00Z').toLocaleDateString(S.lang, { day: 'numeric', month: 'short', year: 'numeric' })]);
    else if (s.anio && s.tipo === 'basura') stats.push([en ? 'Original satellite launched' : 'Satélite original lanzado en', `${s.anio}`]);
    else if (s.anio) stats.push([en ? 'Launched' : 'Lanzamiento', en ? `${s.anio} (launch #${s.lanzNo} of the year)` : `${s.anio} (lanzamiento nº ${s.lanzNo} del año)`]);
    if (s.tipo === 'basura') { // de qué suceso viene y cuántos trozos suyos siguen en órbita
      const o = SATS.debrisOrigin(s.nombre), ori = s.info.origenes?.[o], cnt = SATS.debrisCount()[o];
      if (ori) stats.push([en ? 'Origin' : 'Origen', `${o.replace(/(\S)(\S*)/g, (m, a, b) => a + b.toLowerCase())} · ${new Date(ori.fecha + 'T12:00:00Z').toLocaleDateString(S.lang, { day: 'numeric', month: 'short', year: 'numeric' })}`]);
      if (ori?.sat_es) stats.push([en ? 'Comes from' : 'Viene de', ori[en ? 'sat_en' : 'sat_es']]);
      if (ori?.masa) stats.push([en ? 'Original satellite mass' : 'Masa del satélite original', ori.masa]);
      if (cnt) stats.push([en ? 'Pieces still in orbit' : 'Trozos aún en órbita', fmtNum(cnt)]);
      const rcs = SATS.debrisRcs(s.norad); // eco de radar en m² → diámetro equivalente aproximado
      if (rcs > 0) {
        const cm = 200 * Math.sqrt(rcs / Math.PI), tam = cm >= 100 ? `${fmtNum(cm / 100, 1)} m` : `${fmtNum(Math.max(5, Math.round(cm / 5) * 5))} cm`;
        const cat = rcs < 0.1 ? (en ? 'Small' : 'Pequeño') : rcs < 1 ? (en ? 'Medium' : 'Mediano') : (en ? 'Large' : 'Grande');
        stats.push([en ? 'Size (by radar)' : 'Tamaño (por radar)', en ? `${cat} · about ${tam}` : `${cat} · unos ${tam}`]);
      } else stats.push([en ? 'Size' : 'Tamaño', en ? 'Over ~10 cm (tracked)' : 'Más de ~10 cm (rastreado)']);
    }
    if (s.tipo === 'starlink') stats.push([en ? 'Constellation' : 'Constelación', en ? `${fmtNum(SATS.starlinkCount())} Starlink in orbit` : `${fmtNum(SATS.starlinkCount())} Starlink en órbita`]);
    if (s.info.orbita === 'geo') stats.push([en ? 'In the sky' : 'En el cielo', en ? 'Always at the same spot' : 'Siempre en el mismo punto']);
    else if (s.path?.start && !s.path.now) stats.push([en ? 'Next pass' : 'Próximo paso', `${fmtTime(s.path.start)} · ${fmtNum(s.path.maxAlt)}°`]);
    else if (s.path?.now) stats.push([en ? 'Sets' : 'Se pone', fmtTime(s.path.end)]);
    const nv = SATS.nextVisiblePass(s, date, 36);
    if (s.info.orbita !== 'geo' && s.tipo !== 'basura' && SATS.service(s, date) === 'ok') stats.push([en ? 'Next naked-eye pass' : 'Próximo paso visible', nv ? `${fmtTime(nv.start)} · ${fmtNum(nv.maxAlt)}° ${azName(nv.maxAz)}` : (en ? 'None in 36 h' : 'Ninguno en 36 h')]);
    if (s.info.modelo) stats.push([en ? '3D model' : 'Modelo 3D', `NASA${s.info.modeloNota ? ` (${s.info.modeloNota})` : ''}`]);
    fact = s.info[en ? 'en_txt' : 'es_txt'];
    if (s.tipo === 'basura') { const ori = s.info.origenes?.[SATS.debrisOrigin(s.nombre)]; if (ori) fact = `${ori[en ? 'en' : 'es']} ${fact}`; if (s.info.material_es) fact += ` ${s.info[en ? 'material_en' : 'material_es']}`; }
  } else if (entry.kind === 'probe') {
    const en = S.lang === 'en', pr = probeAt(entry.ref, date), launch = new Date(entry.ref.launch + 'T12:00:00Z');
    fact = DESC[entry.id]?.[S.lang]?.texto?.[0] || '';
    if (!pr) stats.push([en ? 'On this date' : 'En esta fecha', en ? 'No position data for this date' : 'Sin datos de su posición para esta fecha']);
    else {
      const lt = pr.dist / 299792.458, h = Math.floor(lt / 3600), m = Math.round((lt % 3600) / 60);
      stats.push([t.dist, `${fmtNum(Math.round(pr.dist))} km`], // en directo: cambia en cada actualización de la ficha
        [en ? 'In AU' : 'En UA', `${fmtNum(pr.dist / 149597870.7, pr.dist > 1e10 ? 1 : 2)} UA`],
        [en ? 'Its signal takes' : 'Su señal tarda', h ? `${h} h ${m} min` : `${Math.round(lt / 60)} min`],
        [pr.v >= 0 ? (en ? 'Moving away from Earth' : 'Se aleja de la Tierra a') : (en ? 'Approaching Earth' : 'Se acerca a la Tierra a'), `${fmtNum(Math.abs(pr.v) * 3600)} km/h`],
        ...riseSetStats(riseSet(defineStar(pr.ra / 15, pr.dec)), aa ? aa.alt : -1));
    }
    stats.push([en ? 'Launched' : 'Lanzamiento', launch.toLocaleDateString(S.lang, { day: 'numeric', month: 'short', year: 'numeric' })], [en ? 'Travelling for' : 'De viaje', `${fmtNum((+date - launch) / (365.25 * 864e5), 1)} ${en ? 'years' : 'años'}`]);
  } else if (entry.kind === 'dso') {
    const o = entry.ref;
    fact = o.fact[S.lang === 'en' ? 1 : 0];
    stats.push([t.dist, fmtLy(o.ly)], ...riseSetStats(riseSet(defineStar(o.ra, o.dec)), aa.alt));
  } else if (entry.kind === 'star') {
    const [ra, dec, mag] = DATA.stars[entry.idx], r = starRow(entry.idx);
    stats.push([t.mag, fmtNum(mag, 2)]);
    if (r?.ly) stats.push([t.dist, `${fmtInt(r.ly)} ${S.lang === 'en' ? 'ly' : 'a.l.'}`]);
    stats.push(...riseSetStats(riseSet(defineStar(ra, dec)), aa.alt));
  } else if (entry.kind === 'con') {
    const c = entry.ref.center, ra = ((Math.atan2(c.x, c.z) * R2D + 360) % 360) / 15, dec = Math.asin(c.y) * R2D;
    stats.push(...riseSetStats(riseSet(defineStar(ra, dec)), aa.alt));
  }
  return { stats, fact };
}
function openInfo(entry) {
  seccion('ficha-' + ({ body: 'astro', planet: 'astro', earth: 'tierra', iss: 'iss', star: 'estrella', con: 'constelacion', dso: 'cielo-profundo', sat: 'satelite', probe: 'sonda' }[entry.kind] || entry.kind));
  track('ficha', { objeto: entry.kind === 'sat' && ['starlink', 'basura'].includes(entry.ref?.tipo) ? entry.ref.tipo : entry.id });
  SATS.hidePath();
  S.selected = entry;
  if (entry.kind === 'sat') { entry.ref.now = SATS.lookAt(entry.ref, simDate()); entry.ref.path = SATS.showPath(entry.ref, simDate()); } // posición ya y su recorrido por el cielo
  closeModals();
  $('infoName').textContent = entry.name();
  $('infoType').textContent = entry.sub();
  refreshInfo();
  renderHero(entry);
  renderInfoText(entry);
  renderInfoVideos(entry);
  $('infoVideo').href = videoUrl(entry);
  paintSeenBtn(entry);
  $('infoObject').hidden = !canObject(entry) && !(photoOnly(entry) && photosFor(entry).length);
  $('infoCal').hidden = !(entry.kind === 'iss' || (entry.kind === 'sat' && entry.ref.info.orbita !== 'geo'));
  $('infoCal').textContent = S.lang === 'en' ? '📅 Remind me' : '📅 Avisarme';
  $('infoObject').textContent = photoOnly(entry) ? (S.lang === 'en' ? '🖼️ View photos' : '🖼️ Ver fotos') : OBJ_ICON[entry.id] ? `${OBJ_ICON[entry.id]} ${S.lang === 'en' ? 'Object' : 'Objeto'}` : (S.lang === 'en' ? '🛰️ View in 3D' : '🛰️ Ver en 3D');
  $('infoCard').classList.add('open');
  hideNewVideo();
  $('infoCard').scrollTop = 0; // siempre desde arriba (nombre visible)
  updateViewOffset();
}
function refreshInfo() {
  if (!S.selected) return;
  const { stats, fact } = infoStats(S.selected);
  const grid = $('infoGrid');
  grid.replaceChildren(...stats.map(([k, v]) => {
    const d = document.createElement('div'); d.className = 'stat';
    const s = document.createElement('small'); s.textContent = k;
    const b = document.createElement('b'); b.textContent = v;
    d.append(s, b); return d;
  }));
  // Datos clave fijos de la ficha (diámetro, lunas, año…)
  const d = descFor(S.selected);
  $('infoKeyData').replaceChildren(...(d?.datos || []).map(([k, v]) => {
    const row = document.createElement('div'); const a = document.createElement('span'); a.textContent = k;
    const b = document.createElement('b'); b.textContent = v; row.append(a, b); return row;
  }));
  S.selected.shortFact = fact;
}
// Texto descriptivo: primer párrafo visible y el resto tras «Leer más»
// Mitología de las 88 constelaciones → fichas con «Leer más», como las de los planetas.
// Datos clave calculados: origen, estrella más brillante y mejor época para verla (cuando culmina hacia las 22 h).
function addMythology(MYTH) {
  if (!MYTH) return;
  const L = { es: ['Origen', 'Estrella más brillante', 'Mejor época para verla', 'hacia las 22 h'], en: ['Origin', 'Brightest star', 'Best time to see it', 'around 10 pm'] };
  for (const con of DATA.cons) {
    const my = MYTH[con.id];
    if (!my) continue;
    const ids = [...new Set(con.l.flat())];
    const bright = ids.reduce((a, b) => (DATA.stars[b][2] < DATA.stars[a][2] ? b : a), ids[0]);
    const nm = DATA.names.find(x => x[0] === bright);
    const c = con.center, ra = ((Math.atan2(c.x, c.z) * R2D + 360) % 360) / 15;
    const month = (8 + Math.round((ra + 2) / 2)) % 12; // culmina hacia las 22 h unos 2 meses por cada 4 h de ascensión recta
    const entry = {};
    for (const lg of ['es', 'en']) {
      const t = my[lg], mg = DATA.stars[bright][2].toLocaleString(lg, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      const star = nm ? `${lg === 'en' ? nm[2] : nm[1]} (mag ${mg})` : `mag ${mg}`;
      const mon = new Date(2026, month, 15).toLocaleDateString(lg, { month: 'long' });
      entry[lg] = { datos: [[L[lg][0], t.origen], [L[lg][1], star], [L[lg][2], `${mon} · ${L[lg][3]}`]], texto: [t.mito], curiosidades: [t.curiosidad] };
    }
    DESC['c:' + con.id] = entry;
  }
}
// Cabecera de fotos (carrusel deslizable con pie y crédito) y modo pantalla completa
function renderHero(entry) {
  const list = photosFor(entry), card = $('infoCard');
  card.classList.remove('full');
  $('infoExpand').textContent = '⤢';
  card.classList.toggle('hero', list.length > 0);
  $('infoHero').hidden = !list.length;
  if (!list.length) return;
  const strip = $('heroTrack'), token = ++heroToken;
  const drop = el => { if (token !== heroToken) return; el.remove(); if (!strip.children.length) { $('infoHero').hidden = true; card.classList.remove('hero'); } else paint(); };
  strip.replaceChildren(...list.map((f, i) => {
    if (f.draw) { // dibujo hecho en la app (mapa de una constelación): se ve entero, sin recortar
      const box = document.createElement('div'); box.className = 'heroTile loading'; box.dataset.i = i;
      const cv = Object.assign(document.createElement('canvas'), { className: 'fit', width: 1000, height: 540 }); box.append(cv);
      f.draw(cv.getContext('2d'), 1000, 540).then(() => box.classList.remove('loading'), () => drop(box));
      return box;
    }
    if (f.tile) { // teselas del cielo pintadas en un lienzo, centradas en la estrella; si falla la principal, la diapositiva desaparece
      const box = document.createElement('div'); box.className = 'heroTile loading'; box.dataset.i = i;
      if (f.tile.local) { // foto ya guardada en la app
        const im = Object.assign(document.createElement('img'), { className: 'sq', src: f.tile.local, alt: f[S.lang] || '', decoding: 'async' });
        im.onload = () => box.classList.remove('loading'); im.onerror = () => drop(box);
        box.append(im);
        if (f.mark) box.append(Object.assign(document.createElement('i'), { className: 'mk' }));
        return box;
      }
      const cv = document.createElement('canvas'); cv.className = 'sq'; cv.width = cv.height = 900; box.append(cv);
      if (f.mark) box.append(Object.assign(document.createElement('i'), { className: 'mk' }));
      const ctx = cv.getContext('2d'), k = 900 / f.tile.L;
      ctx.fillStyle = '#02040a'; ctx.fillRect(0, 0, 900, 900);
      for (const tl of f.tile.tiles) {
        const im = new Image();
        im.onload = () => { ctx.drawImage(im, tl.x * k, tl.y * k, 512 * k, 512 * k); if (tl.main) box.classList.remove('loading'); };
        if (tl.main) im.onerror = () => drop(box);
        im.src = tl.url;
      }
      return box;
    }
    const img = Object.assign(document.createElement('img'), { src: `img/fotos/${f.f}`, alt: f[S.lang] || '', loading: i ? 'lazy' : 'eager', decoding: 'async' });
    img.dataset.i = i;
    img.onerror = () => drop(img); // sin conexión
    return img;
  }));
  strip.scrollLeft = 0;
  // Pie de foto y puntos según las diapositivas que quedan (alguna puede no cargar)
  const paint = () => {
    const n = strip.children.length, k = Math.min(n - 1, Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth)));
    if ($('heroDots').children.length !== n) $('heroDots').replaceChildren(...Array.from({ length: n }, () => document.createElement('i')));
    $('heroDots').hidden = n < 2;
    const f = list[+(strip.children[k]?.dataset.i || 0)];
    $('heroCap').textContent = f[S.lang] || f.es || '';
    $('heroCredit').textContent = f.ia ? (S.lang === 'en' ? "🎨 Artist's impression (AI) · DarwinCaos" : '🎨 Recreación artística (IA) · DarwinCaos') : f.credito ? `📷 ${f.credito}` : '';
    [...$('heroDots').children].forEach((d, i) => d.classList.toggle('on', i === k));
  };
  strip.onscroll = paint; paint();
}
let heroToken = 0;
function setFull(on) {
  const card = $('infoCard');
  card.classList.toggle('full', on);
  $('infoExpand').textContent = on ? '⤡' : '⤢';
  if (on) { card.scrollTop = 0; track('ficha-completa', { objeto: S.selected?.id }); }
  const more = $('infoMore');
  if (on && more.dataset.open !== '1' && !more.hidden) more.onclick();
}
$('infoExpand').onclick = () => setFull(!$('infoCard').classList.contains('full'));
$('heroClose').onclick = () => closeInfo();
// Datos clave fijos de un satélite, con lo que ya sabemos de él (ficha, CelesTrak): quién lo opera, tamaño, órbita e identificadores
function satKeyData(s) {
  const en = S.lang === 'en', i = s.info || {}, out = [];
  if (i.agencia) out.push([en ? 'Operated by' : 'Lo opera', i.agencia]);
  const pais = { US: ['Estados Unidos', 'United States'], PRC: ['China', 'China'], ESA: ['Europa (ESA)', 'Europe (ESA)'], EUME: ['Europa (EUMETSAT)', 'Europe (EUMETSAT)'] }[s.propietario];
  if (pais) out.push([en ? 'Country' : 'País', pais[en ? 1 : 0]]);
  if (i.tam && s.tipo !== 'basura') out.push([en ? 'Size' : 'Tamaño', `${fmtNum(i.tam, i.tam % 1 ? 1 : 0)} m`]);
  const orb = { baja: ['Órbita baja (LEO)', 'Low Earth orbit (LEO)'], media: ['Órbita media (MEO)', 'Medium Earth orbit (MEO)'], geo: ['Geoestacionaria, a 35.786 km', 'Geostationary, at 35,786 km'], eliptica: ['Muy alargada (elíptica)', 'Highly elliptical'] }[i.orbita];
  if (orb) out.push([en ? 'Orbit' : 'Órbita', orb[en ? 1 : 0]]);
  if (s.cospar) out.push([en ? 'International ID' : 'Identificador internacional', s.cospar]);
  if (s.norad) out.push([en ? 'NORAD catalogue number' : 'Número del catálogo NORAD', String(s.norad)]);
  return out;
}
function descFor(entry) {
  if (entry.kind === 'sat') { const datos = satKeyData(entry.ref); return datos.length ? { datos } : DESC[entry.id]?.[S.lang]; }
  const d = DESC[entry.id]?.[S.lang];
  if (entry.kind !== 'star' || !STARDB) return d;
  const g = starTexts(entry);
  if (!g) return d;
  if (!d) return g;
  return { ...d, datos: [...(d.datos || []), ...g.datos.filter(([k]) => !(d.datos || []).some(([k2]) => k2 === k))], curiosidades: [...(d.curiosidades || []), ...g.curiosidades] };
}
function renderInfoText(entry) {
  const d = descFor(entry);
  const paras = d?.texto?.length ? d.texto : (entry.shortFact ? [entry.shortFact] : []);
  const box = $('infoText');
  box.replaceChildren(...paras.map((t, i) => { const p = document.createElement('p'); p.textContent = t; if (i > 0) p.hidden = true; return p; }));
  const cur = d?.curiosidades || (entry.kind === 'sat' ? entry.ref.info[`cur_${S.lang}`] : null) || [], curBox = $('infoCurio');
  const h = document.createElement('h4'); h.textContent = S.lang === 'en' ? '✨ Did you know?' : '✨ Curiosidades';
  const ul = document.createElement('ul'); ul.append(...cur.map(t => Object.assign(document.createElement('li'), { textContent: t })));
  curBox.replaceChildren(h, ul); curBox.hidden = true;
  const more = $('infoMore');
  more.hidden = paras.length < 2 && !(d?.datos?.length) && !cur.length;
  $('infoKeyData').hidden = true;
  more.textContent = T().readMore;
  more.onclick = () => {
    const open = more.dataset.open !== '1';
    more.dataset.open = open ? '1' : '';
    box.querySelectorAll('p').forEach((p, i) => { if (i > 0) p.hidden = !open; });
    $('infoKeyData').hidden = !open;
    curBox.hidden = !open || !cur.length;
    more.textContent = open ? T().readLess : T().readMore;
    if (open && $('infoCard').classList.contains('hero') && !$('infoCard').classList.contains('full')) setFull(true); // con fotos, «Leer más» abre la ficha a pantalla completa
  };
  more.dataset.open = '';
}
function closeInfo() { $('infoCard').classList.remove('full'); SATS.hidePath(); SATS.clearExtra(); S.selected = null; S.tracking = null; $('infoCard').classList.remove('open'); stopFinding(); updateViewOffset(); }
function startFinding(entry) {
  S.finding = entry; S.found = false;
  $('infoCard').classList.remove('open'); // la ficha se recoge en una pastilla para dejar ver el cielo
  $('findOpen').textContent = `🎯 ${entry.name()}`;
  $('findChip').classList.add('show');
  document.body.classList.add('finding');
  updateViewOffset();
}
function stopFinding() {
  S.finding = null;
  $('findChip').classList.remove('show'); $('finder').classList.remove('show', 'found');
  document.body.classList.remove('finding');
}
// En móvil la ficha ocupa la mitad inferior: subimos el centro de la vista para que el objeto quede visible.
function updateViewOffset() {
  const shift = S.selected && !S.finding && innerWidth < 900 ? Math.round(innerHeight * 0.22) : 0;
  if (shift) camera.setViewOffset(innerWidth, innerHeight, 0, shift, innerWidth, innerHeight); else camera.clearViewOffset();
  document.documentElement.style.setProperty('--cy', `calc(50% - ${shift}px)`);
}
// find: modo «Buscar» (pastilla + flecha). Se activa con «Apuntar» o siempre que se sigue el móvil (el cielo no puede girar solo).
function pointTo(entry, find = false) {
  const aa = entryAltAz(entry);
  if (!aa) return;
  if (aa.alt < 0) toast(`${entry.name()}: ${T().belowNow}`);
  if (find || (S.sensor && sensorReady)) startFinding(entry);
  if (S.sensor && sensorReady) return; // con el móvil, la flecha del centro guía hasta el objeto
  S.targetAz = aa.az; S.targetAlt = THREE.MathUtils.clamp(aa.alt, -85, 85);
  S.tracking = entry.kind === 'iss' || entry.kind === 'sat' ? entry : null; // la ISS y los satélites se mueven ~1°/s: los seguimos
}
function shareUrl(entry) {
  const u = new URL(location.href.split('?')[0]);
  u.searchParams.set('lat', S.place.lat.toFixed(4)); u.searchParams.set('lon', S.place.lon.toFixed(4));
  u.searchParams.set('name', S.place.name);
  if (S.place.tz) u.searchParams.set('tz', S.place.tz);
  if (Math.abs(S.offset) > 60e3) u.searchParams.set('t', simDate().toISOString());
  if (entry) u.searchParams.set('obj', entry.id);
  u.searchParams.set('lang', S.lang);
  return u.toString();
}
async function share(entry) {
  const url = shareUrl(entry), title = entry ? `${entry.name()} · Planetarium by DarwinCaos` : 'Planetarium by DarwinCaos';
  try {
    if (navigator.share) { await navigator.share({ title, url }); return; }
    await navigator.clipboard.writeText(url); toast(T().linkCopied);
  } catch { /* cancelado */ }
}

// ───────────── Las 8.878 estrellas: ficha de cualquier estrella ─────────────
// Datos reales del catálogo HYG (distancia, tipo espectral, luminosidad, designación) y foto real de su zona
// del cielo (DSS2, a través del servicio hips2fits del CDS). El texto se construye con esos datos.
let STARDB = null, NAMED_BY_IDX = null;
function loadStarDb() { return STARDB ? Promise.resolve(STARDB) : fetch(`data/estrellas.json?v=${APP_VERSION}`).then(r => r.json()).then(j => (STARDB = j.s)).catch(() => null); }
const starRow = idx => { const r = STARDB?.[idx]; return r ? { hip: r[0], hd: r[1], des: r[2], ly: r[3], sp: r[4] || '', lum: r[5], vr: r[6], proper: r[7], con: r[8] } : null; };
const conLabel = abbr => { const c = DATA.cons.find(x => x.id === abbr); return c ? (S.lang === 'en' ? c.en : c.es) : abbr; };
function starLabel(idx) {
  const r = starRow(idx);
  if (!r) return S.lang === 'en' ? 'Star' : 'Estrella';
  return r.des || (r.hd ? `HD ${r.hd}` : r.hip ? `HIP ${r.hip}` : (S.lang === 'en' ? 'Star' : 'Estrella'));
}
// Entrada de catálogo para cualquier estrella (si tiene nombre, la de siempre)
function anyStarEntry(idx) {
  NAMED_BY_IDX ||= new Map(CATALOG.filter(e => e.kind === 'star').map(e => [e.idx, e]));
  if (NAMED_BY_IDX.has(idx)) return NAMED_BY_IDX.get(idx);
  return { id: 'st:' + idx, kind: 'star', idx, generic: true, get names() { return [starLabel(idx)]; }, name: () => starLabel(idx),
    sub: () => { const r = starRow(idx); return `${T().star}${r?.con ? ` · ${T().inConst} ${conLabel(r.con)}` : ''}`; },
    world: () => DATA.starVec[idx].clone().multiplyScalar(R.stars).applyMatrix4(skyGroup.matrix) };
}
// Búsqueda por catálogo: «HD 11353», «HIP 8645», «ζ Cet» o «zeta cet»
// Genitivo latino de cada constelación (como se nombran las estrellas: «Úpsilon Andromedae», «Beta Pictoris»)
const CON_GEN = {"And": "andromedae", "Ant": "antliae", "Aps": "apodis", "Aql": "aquilae", "Aqr": "aquarii", "Ara": "arae", "Ari": "arietis", "Aur": "aurigae", "Boo": "bootis", "CMa": "canis majoris", "CMi": "canis minoris", "CVn": "canum venaticorum", "Cae": "caeli", "Cam": "camelopardalis", "Cap": "capricorni", "Car": "carinae", "Cas": "cassiopeiae", "Cen": "centauri", "Cep": "cephei", "Cet": "ceti", "Cha": "chamaeleontis", "Cir": "circini", "Cnc": "cancri", "Col": "columbae", "Com": "comae berenices", "CrA": "coronae australis", "CrB": "coronae borealis", "Crt": "crateris", "Cru": "crucis", "Crv": "corvi", "Cyg": "cygni", "Del": "delphini", "Dor": "doradus", "Dra": "draconis", "Equ": "equulei", "Eri": "eridani", "For": "fornacis", "Gem": "geminorum", "Gru": "gruis", "Her": "herculis", "Hor": "horologii", "Hya": "hydrae", "Hyi": "hydri", "Ind": "indi", "LMi": "leonis minoris", "Lac": "lacertae", "Leo": "leonis", "Lep": "leporis", "Lib": "librae", "Lup": "lupi", "Lyn": "lyncis", "Lyr": "lyrae", "Men": "mensae", "Mic": "microscopii", "Mon": "monocerotis", "Mus": "muscae", "Nor": "normae", "Oct": "octantis", "Oph": "ophiuchi", "Ori": "orionis", "Pav": "pavonis", "Peg": "pegasi", "Per": "persei", "Phe": "phoenicis", "Pic": "pictoris", "PsA": "piscis austrini", "Psc": "piscium", "Pup": "puppis", "Pyx": "pyxidis", "Ret": "reticuli", "Scl": "sculptoris", "Sco": "scorpii", "Sct": "scuti", "Ser": "serpentis", "Sex": "sextantis", "Sge": "sagittae", "Sgr": "sagittarii", "Tau": "tauri", "Tel": "telescopii", "TrA": "trianguli australis", "Tri": "trianguli", "Tuc": "tucanae", "UMa": "ursae majoris", "UMi": "ursae minoris", "Vel": "velorum", "Vir": "virginis", "Vol": "volantis", "Vul": "vulpeculae"};
let CON_WORDS = null; // nombre (latino, español, inglés o abreviatura) → abreviatura, sin acentos
const conWords = () => CON_WORDS ||= new Map([...Object.entries(CON_GEN).map(([k, v]) => [v, k]), ...DATA.cons.flatMap(c => [[fold(c.es).replace(/\s*\(.*\)/, ''), c.id], [fold(c.en), c.id], [c.id.toLowerCase(), c.id]])]);
// Otros nombres de algunas estrellas con nombre propio (los que usan los vídeos y las noticias)
const STAR_ALIASES = {
  4816: ['55 Cancri', '55 Cnc', '55 Cáncer', 'Rho1 Cancri', 'Lipperhey', 'Janssen', 'Galileo (planeta)', 'Brahe', 'Harriot'],
  574: ['Upsilon Andromedae', 'Úpsilon Andrómeda', 'Ípsilon Andrómeda', 'Upsilon Andromeda', 'Ups And', 'Saffar', 'Samh', 'Majriti'],
  4890: ['HD 218396', 'V342 Pegasi', 'HR 8799 e'],
  28: ['Beta Carinae', 'β Carinae', 'Beta Car', 'β Car'],
  2118: ['σ CrB', 'Sigma CrB', 'Sigma Corona Boreal', 'HD 146361', 'Sigma 1'],
};
const GREEK_NAMES = { ipsilon: 'υ', ypsilon: 'υ', ro: 'ρ', fi: 'φ', ji: 'χ', alfa: 'α', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', omicron: 'ο', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω' };
function starSearch(text) {
  if (!STARDB) return [];
  const q = text.trim().toLowerCase().replace(/\s+/g, ' ');
  const m = q.match(/^(hd|hip)\s*(\d+)$/);
  if (m) { const k = m[1] === 'hd' ? 1 : 0, n = +m[2]; const i = STARDB.findIndex(r => r && r[k] === n); return i >= 0 ? [i] : []; }
  let g = fold(q).replace(/^([a-z]+)(?=\s|\d)/, w => GREEK_NAMES[w] || w);
  const cm = g.match(/^(\S+?)(\d?) (.+)$/); // «υ andromedae», «alfa1 centauri» → «υ and», «α1 cen»
  if (cm) { const ab = conWords().get(cm[3].trim()); if (ab) g = `${cm[1]}${cm[2]} ${ab.toLowerCase()}`; }
  if (g.length < 3) return [];
  const sup = { '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  const plain = d => d.toLowerCase().replace(/[¹²³⁴⁵⁶⁷⁸⁹]/g, c => sup[c]);
  const out = [];
  for (let i = 0; i < STARDB.length && out.length < 10; i++) { const d = STARDB[i]?.[2]; if (d && (plain(d).startsWith(g) || plain(d).replace(/\d(?= )/, '').startsWith(g))) out.push(i); }
  return out;
}
// La estrella visible más cercana al dedo (las más brillantes ganan si hay varias juntas)
function pickStar(x, y) {
  const lim = starUniforms.uLimit.value - 0.2, v = new THREE.Vector3();
  let best = -1, bestS = Infinity;
  for (let i = 0; i < DATA.stars.length; i++) {
    const m = DATA.stars[i][2];
    if (m > lim) continue;
    v.copy(DATA.starVec[i]).multiplyScalar(R.stars).applyMatrix4(skyGroup.matrix).project(camera);
    if (v.z > 1) continue;
    const d = Math.hypot((v.x + 1) / 2 * innerWidth - x, (1 - v.y) / 2 * innerHeight - y);
    if (d > 26) continue;
    const s = d - (lim - m) * 3;
    if (s < bestS) { bestS = s; best = i; }
  }
  return best;
}
// Tipo espectral → clase, temperatura y tamaño
const SP_T = { O: [45000, 30000], B: [30000, 10000], A: [10000, 7400], F: [7400, 6000], G: [6000, 5300], K: [5300, 3900], M: [3900, 2400] };
function spectral(sp) {
  const s = (sp || '').trim();
  if (/^D/.test(s)) return { cls: 'D', T: 12000, lc: 'D' };
  const m = s.match(/([OBAFGKM])(\d(?:\.\d)?)?/);
  if (!m) return null;
  const [hi, lo] = SP_T[m[1]], sub = m[2] ? +m[2] : 5;
  const lcm = s.slice(m.index + m[0].length).match(/^\s*(Iab|Ia|Ib|III|II|IV|VI|V|I)/);
  return { cls: m[1], sub, T: Math.round(hi - (hi - lo) * sub / 10), lc: lcm ? lcm[1] : '' };
}
const ORBITS = [[83, 'Mercurio', 'Mercury'], [156, 'Venus', 'Venus'], [215, 'la Tierra', 'Earth'], [328, 'Marte', 'Mars'], [1118, 'Júpiter', 'Jupiter'], [2060, 'Saturno', 'Saturn']];
// Qué pasaba en la Tierra cuando salió la luz que vemos hoy (año aproximado)
const HISTORY = [
  [1969, 'el ser humano pisaba la Luna por primera vez', 'humans first walked on the Moon'], [1957, 'se lanzaba el Sputnik, el primer satélite artificial', 'Sputnik, the first artificial satellite, was launched'],
  [1939, 'empezaba la Segunda Guerra Mundial', 'the Second World War was beginning'], [1915, 'Einstein publicaba la relatividad general', 'Einstein was publishing general relativity'],
  [1903, 'los hermanos Wright hacían el primer vuelo en avión', 'the Wright brothers made the first powered flight'], [1876, 'se inventaba el teléfono', 'the telephone was being invented'],
  [1859, 'Darwin publicaba «El origen de las especies»', 'Darwin was publishing On the Origin of Species'], [1830, 'circulaba uno de los primeros trenes de pasajeros', 'one of the first passenger railways was opening'],
  [1789, 'estallaba la Revolución francesa', 'the French Revolution was breaking out'], [1776, 'se firmaba la independencia de Estados Unidos', 'the US Declaration of Independence was being signed'],
  [1687, 'Newton publicaba su ley de la gravitación', 'Newton was publishing his law of gravitation'], [1610, 'Galileo apuntaba por primera vez un telescopio al cielo', 'Galileo first turned a telescope to the sky'],
  [1605, 'se publicaba «El Quijote»', 'Don Quixote was being published'], [1543, 'Copérnico proponía que la Tierra gira alrededor del Sol', 'Copernicus proposed that Earth orbits the Sun'],
  [1492, 'Colón llegaba a América', 'Columbus was reaching the Americas'], [1450, 'Gutenberg inventaba la imprenta', 'Gutenberg was inventing the printing press'],
  [1347, 'la peste negra llegaba a Europa', 'the Black Death was reaching Europe'], [1271, 'Marco Polo partía hacia China', 'Marco Polo was setting off for China'],
  [1163, 'empezaba la construcción de Notre-Dame de París', 'construction of Notre-Dame de Paris was beginning'], [1054, 'se veía la supernova que creó la Nebulosa del Cangrejo', 'the supernova that created the Crab Nebula was seen'],
  [1000, 'los vikingos llegaban a América', 'the Vikings were reaching the Americas'], [800, 'Carlomagno era coronado emperador', 'Charlemagne was crowned emperor'],
  [711, 'comenzaba al-Ándalus en la península ibérica', 'al-Andalus was beginning in Iberia'], [632, 'se expandía el islam por Arabia', 'Islam was spreading across Arabia'],
  [476, 'caía el Imperio romano de Occidente', 'the Western Roman Empire was falling'], [325, 'se celebraba el Concilio de Nicea', 'the Council of Nicaea was being held'],
  [150, 'Ptolomeo escribía el «Almagesto», su catálogo de estrellas', 'Ptolemy was writing the Almagest, his star catalogue'], [79, 'el Vesubio sepultaba Pompeya', 'Vesuvius was burying Pompeii'],
  [0, 'comenzaba nuestra era', 'our calendar era was beginning'], [-44, 'asesinaban a Julio César', 'Julius Caesar was being assassinated'],
  [-218, 'Aníbal cruzaba los Alpes con sus elefantes', 'Hannibal was crossing the Alps with his elephants'], [-240, 'Eratóstenes medía el tamaño de la Tierra', 'Eratosthenes was measuring the size of the Earth'],
  [-332, 'Alejandro Magno fundaba Alejandría', 'Alexander the Great was founding Alexandria'], [-447, 'se construía el Partenón de Atenas', 'the Parthenon was being built in Athens'],
  [-585, 'Tales de Mileto predecía un eclipse de Sol', 'Thales of Miletus was predicting a solar eclipse'], [-776, 'se celebraban los primeros Juegos Olímpicos', 'the first Olympic Games were being held'],
  [-1000, 'reinaban los primeros reyes de Israel', 'the first kings of Israel were reigning'], [-1323, 'era enterrado el faraón Tutankamón', 'the pharaoh Tutankhamun was being buried'],
  [-1750, 'se escribía el Código de Hammurabi', 'the Code of Hammurabi was being written'], [-2500, 'se levantaba la Gran Pirámide de Guiza', 'the Great Pyramid of Giza was rising'],
  [-3000, 'se levantaba Stonehenge', 'Stonehenge was being raised'], [-3200, 'se inventaba la escritura en Mesopotamia', 'writing was being invented in Mesopotamia'],
  [-5000, 'se extendía la agricultura por Europa', 'farming was spreading across Europe'], [-9500, 'se construía Göbekli Tepe, el templo más antiguo conocido', 'Göbekli Tepe, the oldest known temple, was being built'],
  [-15000, 'se pintaban las cuevas de Altamira y Lascaux', 'the caves of Altamira and Lascaux were being painted'], [-20000, 'la Tierra vivía la última gran glaciación', 'Earth was in the depths of the last Ice Age'],
  [-40000, 'los neandertales aún vivían en Europa', 'Neanderthals still lived in Europe'], [-70000, 'nuestros antepasados empezaban a salir de África', 'our ancestors were beginning to leave Africa'],
  [-300000, 'aparecían los primeros Homo sapiens', 'the first Homo sapiens were appearing']];
// El hecho más cercano a ese año, solo si cae dentro del margen de error de la distancia
function historyAt(year, ly) { const win = Math.max(8, ly * 0.12); let best = null; for (const h of HISTORY) if (Math.abs(h[0] - year) <= win && (!best || Math.abs(h[0] - year) < Math.abs(best[0] - year))) best = h; return best; }
const NOW_Y = new Date().getFullYear();
const fmtInt = n => Math.round(n).toLocaleString(S.lang);
// Texto, datos y curiosidades de una estrella a partir de su catálogo
function starTexts(entry) {
  const en = S.lang === 'en', r = starRow(entry.idx), [, , mag] = DATA.stars[entry.idx];
  if (!r) return null;
  const sp = spectral(r.sp), label = entry.name(), con = conLabel(r.con);
  const colorEs = { O: 'azul', B: 'blanco-azulada', A: 'blanca', F: 'blanco-amarillenta', G: 'amarilla', K: 'naranja', M: 'roja', D: 'blanca' }, colorEn = { O: 'blue', B: 'blue-white', A: 'white', F: 'yellow-white', G: 'yellow', K: 'orange', M: 'red', D: 'white' };
  const giant = sp && /^(III|II)$/.test(sp.lc), sgiant = sp && /^I/.test(sp.lc) && !/^I[IV]/.test(sp.lc), dwarf = sp && /^(V|VI)$/.test(sp.lc);
  let kindEs = 'una estrella', kindEn = 'a star';
  if (sp) {
    const c = sp.cls;
    if (c === 'D') { kindEs = 'una enana blanca'; kindEn = 'a white dwarf'; }
    else if (sgiant) { kindEs = `una supergigante ${colorEs[c]}`; kindEn = `a ${colorEn[c]} supergiant`; }
    else if (giant) { kindEs = `una gigante ${colorEs[c]}`; kindEn = `a ${colorEn[c]} giant`; }
    else if (sp.lc === 'IV') { kindEs = `una subgigante ${colorEs[c]}`; kindEn = `a ${colorEn[c]} subgiant`; }
    else if (dwarf && (c === 'M' || c === 'K')) { kindEs = `una enana ${colorEs[c]}`; kindEn = `a ${colorEn[c]} dwarf`; }
    else { kindEs = `una estrella ${colorEs[c]}`; kindEn = `a ${colorEn[c]} star`; }
  }
  kindEn = kindEn.replace(/^a ([aeiou])/, 'an $1');
  const ly = r.ly, far = ly > 1000, lum = r.lum;
  const T = sp?.T, Rsun = T && lum ? Math.sqrt(lum) * (5778 / T) ** 2 : 0;
  const lumTxt = !lum ? '' : lum >= 1.5 ? (en ? `shines like ${fmtInt(lum)} Suns` : `brilla como ${fmtInt(lum)} soles`)
    : lum > 0.7 ? (en ? 'shines about as brightly as the Sun' : 'brilla más o menos como el Sol') : (en ? `gives off only ${fmtNum(lum * 100, lum < 0.1 ? 1 : 0)}% of the Sun's light` : `emite solo un ${fmtNum(lum * 100, lum < 0.1 ? 1 : 0)} % de la luz del Sol`);
  const p1 = en
    ? `${label} is ${kindEn}${sp ? ` (type ${r.sp.split(/[ +/]/)[0]})` : ''} in the constellation ${con}${ly ? `, about ${fmtInt(ly)} light-years away${far ? ' (an approximate distance)' : ''}` : ''}.${T ? ` Its surface is at about ${fmtInt(Math.round((T - 273) / 100) * 100)} °C` : ''}${T && lumTxt ? ` and it ${lumTxt}.` : T ? '.' : lumTxt ? ` It ${lumTxt}.` : ''}`
    : `${label} es ${kindEs}${sp ? ` (de tipo ${r.sp.split(/[ +/]/)[0]})` : ''} en la constelación de ${con}${ly ? `, a unos ${fmtInt(ly)} años luz${far ? ' (distancia aproximada)' : ''}` : ''}.${T ? ` Su superficie está a unos ${fmtInt(Math.round((T - 273) / 100) * 100)} °C` : ''}${T && lumTxt ? ` y ${lumTxt}.` : T ? '.' : lumTxt ? ` ${lumTxt[0].toUpperCase() + lumTxt.slice(1)}.` : ''}`;
  let p2 = '';
  if (sp) {
    const c = sp.cls;
    if (c === 'D') p2 = en ? 'A white dwarf is the exposed core of a dead star like the Sun: about the size of Earth, but with almost the mass of the Sun. A teaspoon of its material would weigh several tonnes.' : 'Una enana blanca es el núcleo desnudo de una estrella muerta como el Sol: del tamaño de la Tierra, pero con casi tanta masa como el Sol. Una cucharadita de su materia pesaría varias toneladas.';
    else if (sgiant) p2 = en ? 'Supergiants are the largest and most luminous stars. They live fast, only a few million years, and end their lives exploding as supernovae.' : 'Las supergigantes son las estrellas más grandes y luminosas. Viven deprisa, apenas unos millones de años, y terminan su vida estallando como supernovas.';
    else if (giant) p2 = en ? 'It is a star in old age: it has run out of hydrogen in its core and swollen up. Our Sun will become a giant like this in about 5 billion years.' : 'Es una estrella en su vejez: agotó el hidrógeno de su núcleo y se ha hinchado. Nuestro Sol se convertirá en una gigante así dentro de unos 5.000 millones de años.';
    else if (c === 'O' || c === 'B') p2 = en ? 'Blue stars like this are very massive and short-lived: they burn their fuel in tens of millions of years, a blink compared with the Sun.' : 'Las estrellas azules como esta son muy masivas y viven poco: queman su combustible en decenas de millones de años, un suspiro comparado con el Sol.';
    else if (c === 'A') p2 = en ? 'White A-type stars have between 1.5 and 3 times the mass of the Sun and often spin very fast, some so fast that they bulge at the equator.' : 'Las estrellas blancas de tipo A tienen entre 1,5 y 3 veces la masa del Sol y suelen girar muy deprisa; algunas tanto que se ensanchan por el ecuador.';
    else if (c === 'F') p2 = en ? 'F-type stars are a little larger and hotter than the Sun, and they stay stable for billions of years: good places to look for planets.' : 'Las estrellas de tipo F son algo más grandes y calientes que el Sol y se mantienen estables durante miles de millones de años: buenos lugares para buscar planetas.';
    else if (c === 'G') p2 = en ? 'It is the same type as our Sun: a yellow star that stays stable for about 10 billion years.' : 'Es del mismo tipo que nuestro Sol: una estrella amarilla que se mantiene estable unos 10.000 millones de años.';
    else if (c === 'K') p2 = en ? 'Orange dwarfs are smaller and cooler than the Sun and live longer, tens of billions of years; astronomers consider them among the best hosts for life.' : 'Las enanas naranjas son más pequeñas y frías que el Sol y viven más, decenas de miles de millones de años; los astrónomos las consideran de las mejores para albergar vida.';
    else if (c === 'M') p2 = en ? 'Red dwarfs are the most common stars in the galaxy and can live for trillions of years, far longer than the universe has existed.' : 'Las enanas rojas son las estrellas más comunes de la galaxia y pueden vivir billones de años, mucho más de lo que lleva existiendo el universo.';
  }
  const cur = [];
  if (ly) {
    const yr = NOW_Y - ly, h = historyAt(yr, ly), when = h ? (en ? `, when ${h[2]}` : `, cuando ${h[1]}`) : '';
    if (ly < 60) cur.push(en ? `Its light takes ${fmtInt(ly)} years to reach us: the light you see tonight left it in ${yr}${when}.` : `Su luz tarda ${fmtInt(ly)} años en llegar: la que ves esta noche salió de ella en ${yr}${when}.`);
    else cur.push(en ? `The light you see tonight left it around ${yr < 0 ? `${fmtInt(-yr)} BC` : `the year ${yr}`}${when}.` : `La luz que ves esta noche salió de ella hacia ${yr < 0 ? `el año ${fmtInt(-yr)} a. C.` : `el año ${yr}`}${when}.`);
    const msun = 4.83 + 5 * Math.log10(ly / 3.26156 / 10);
    cur.push(msun < 6 ? (en ? `From there, our Sun would look like just another star, of magnitude ${fmtNum(msun, 1)}, visible to the naked eye.` : `Desde allí, nuestro Sol se vería como una estrella más, de magnitud ${fmtNum(msun, 1)}, visible a simple vista.`)
      : (en ? `From there, our Sun would be invisible to the naked eye (magnitude ${fmtNum(msun, 1)}): you would need a telescope to find it.` : `Desde allí, nuestro Sol sería invisible a simple vista (magnitud ${fmtNum(msun, 1)}): haría falta un telescopio para encontrarlo.`));
    const years = ly * 17700;
    cur.push(en ? `Travelling as fast as the Voyager 1 probe (61,000 km/h), it would take about ${years >= 1e6 ? `${fmtNum(years / 1e6, 1)} million` : fmtInt(Math.round(years / 1000) * 1000)} years to get there.` : `Viajando tan rápido como la sonda Voyager 1 (61.000 km/h), tardaríamos unos ${years >= 1e6 ? `${fmtNum(years / 1e6, 1)} millones de` : fmtInt(Math.round(years / 1000) * 1000)} años en llegar.`);
  }
  if (Rsun >= 8 && sp?.cls !== 'D') {
    const orb = [...ORBITS].reverse().find(o => Rsun > o[0]);
    cur.push(orb ? (en ? `It is huge: about ${fmtInt(Rsun)} times wider than the Sun. Put in the Sun's place, it would reach beyond the orbit of ${orb[2]}.` : `Es enorme: unas ${fmtInt(Rsun)} veces más ancha que el Sol. Puesta en su lugar, llegaría más allá de la órbita de ${orb[1]}.`)
      : (en ? `It is about ${fmtInt(Rsun)} times wider than the Sun: some ${fmtInt(Number((Rsun ** 3).toPrecision(2)))} Suns would fit inside it.` : `Es unas ${fmtInt(Rsun)} veces más ancha que el Sol: dentro cabrían unos ${fmtInt(Number((Rsun ** 3).toPrecision(2)))} soles.`));
  } else if (Rsun > 0 && Rsun < 0.8 && sp?.cls !== 'D') cur.push(en ? `It is smaller than the Sun: about ${fmtNum(Rsun * 100, 0)}% of its size.` : `Es más pequeña que el Sol: alrededor del ${fmtNum(Rsun * 100, 0)} % de su tamaño.`);
  if (r.vr) cur.push(en ? 'It is a variable star: its brightness changes over time, so some nights it looks brighter than others.' : 'Es una estrella variable: su brillo cambia con el tiempo, así que unas noches se ve más brillante que otras.');
  cur.push(mag < 1.5 ? (en ? 'It is one of the brightest stars in the whole sky.' : 'Es una de las estrellas más brillantes de todo el cielo.')
    : mag < 4 ? (en ? 'You can see it with the naked eye even from towns with some light pollution.' : 'Se ve a simple vista incluso desde pueblos y ciudades con algo de contaminación lumínica.')
    : mag < 6 ? (en ? 'To see it with the naked eye you need a dark sky, away from city lights.' : 'Para verla a simple vista hace falta un cielo oscuro, lejos de las luces de la ciudad.')
    : (en ? 'It sits right at the limit of the naked eye: binoculars show it easily.' : 'Está justo al límite de la vista: con unos prismáticos se ve sin problema.'));
  const ids = [r.hip && `HIP ${r.hip}`, r.hd && `HD ${r.hd}`].filter(Boolean).join(' · ');
  if (ids) cur.push(en ? `In star catalogues it appears as ${ids}.` : `En los catálogos de estrellas aparece como ${ids}.`);
  const datos = [];
  if (r.sp) datos.push([en ? 'Spectral type' : 'Tipo espectral', r.sp.split(/[ +/]/)[0]]);
  if (T) datos.push([en ? 'Temperature' : 'Temperatura', `≈ ${fmtInt(Math.round((T - 273) / 100) * 100)} °C`]);
  if (lum) datos.push([en ? 'Luminosity' : 'Luminosidad', `${fmtNum(lum, lum < 10 ? 2 : 0)} × ${en ? 'Sun' : 'Sol'}`]);
  if (Rsun) datos.push([en ? 'Size (approx.)' : 'Tamaño (aprox.)', `${fmtNum(Rsun, Rsun < 10 ? 1 : 0)} × ${en ? 'Sun' : 'Sol'}`]);
  if (ly) datos.push([en ? 'Distance' : 'Distancia', `${fmtInt(ly)} ${en ? 'light-years' : 'años luz'}`]);
  if (r.des && r.des !== label) datos.push([en ? 'Designation' : 'Designación', r.des]);
  return { texto: [p1, p2].filter(Boolean), curiosidades: cur, datos };
}
// HEALPix (esquema NESTED): posición del cielo → tesela HiPS y píxel dentro de ella
function spread(v) { let r = 0; for (let b = 0; b < 16; b++) r += ((v >> b) & 1) * 2 ** (2 * b); return r; }
function ang2xyf(nside, raDeg, decDeg) {
  const z = Math.sin(decDeg * Math.PI / 180), za = Math.abs(z);
  let tt = ((raDeg % 360) + 360) % 360 / 90;
  let face, ix, iy;
  if (za <= 2 / 3) {
    const t1 = nside * (0.5 + tt), t2 = nside * z * 0.75;
    const jp = Math.floor(t1 - t2), jm = Math.floor(t1 + t2);
    const ifp = Math.floor(jp / nside), ifm = Math.floor(jm / nside);
    face = ifp === ifm ? (ifp | 4) : ifp < ifm ? ifp : ifm + 8;
    ix = jm & (nside - 1); iy = nside - (jp & (nside - 1)) - 1;
  } else {
    const ntt = Math.min(3, Math.floor(tt)), tp = tt - ntt, tmp = nside * Math.sqrt(3 * (1 - za));
    const jp = Math.min(nside - 1, Math.floor(tp * tmp)), jm = Math.min(nside - 1, Math.floor((1 - tp) * tmp));
    if (z >= 0) { face = ntt; ix = nside - jm - 1; iy = nside - jp - 1; } else { face = ntt + 8; ix = jp; iy = jm; }
  }
  return { face, ix, iy };
}
// Tesela de orden «order» (512 px) que contiene el punto, y su posición (0..1) dentro de la tesela
function hipsTile(order, raDeg, decDeg) {
  const nside = 2 ** (order + 9), { face, ix, iy } = ang2xyf(nside, raDeg, decDeg);
  const tx = Math.floor(ix / 512), ty = Math.floor(iy / 512), ntile = 2 ** order;
  const npix = face * ntile * ntile + spread(tx) + 2 * spread(ty);
  return { npix, px: ix % 512, py: iy % 512, face, tx, ty, ntile };
}
// Fotos reales de la zona de la estrella: teselas del Digitized Sky Survey en color (HiPS del CDS), recortadas
// y centradas en la estrella en el propio móvil. Son archivos fijos, más fiables que un servicio de recortes.
const TILE_DEG = o => 58.63 / 2 ** o; // lado aproximado de una tesela de orden o
const tileUrl = (o, n) => `https://alasky.cds.unistra.fr/DSS/DSSColor/Norder${o}/Dir${Math.floor(n / 10000) * 10000}/Npix${n}.jpg`;
// Recorte centrado en la estrella: se elige el orden con más detalle que abarque el campo con 1-4 teselas,
// y se calculan las teselas vecinas (de la misma cara HEALPix) que hacen falta para rellenarlo.
function starCrop(raDeg, dec, fov) {
  let o = 7;
  while (o > 3 && fov / TILE_DEG(o) > 1.1) o--;
  const t = hipsTile(o, raDeg, dec), L = Math.min(fov / TILE_DEG(o), 1.1) * 512;
  const gc = t.ty * 512 + t.py + 0.5, gr = t.tx * 512 + t.px + 0.5; // en la imagen, columnas = iy y filas = ix
  const c0 = gc - L / 2, r0 = gr - L / 2, tiles = [];
  for (let TY = Math.floor(c0 / 512); TY <= Math.floor((c0 + L) / 512); TY++)
    for (let TX = Math.floor(r0 / 512); TX <= Math.floor((r0 + L) / 512); TX++) {
      if (TX < 0 || TY < 0 || TX >= t.ntile || TY >= t.ntile) continue; // fuera de esta cara: queda en negro
      tiles.push({ url: tileUrl(o, t.face * t.ntile * t.ntile + spread(TX) + 2 * spread(TY)), x: TY * 512 - c0, y: TX * 512 - r0, main: TX === t.tx && TY === t.ty });
    }
  return { L, tiles };
}
let STAR_SAVED = new Set(); // estrellas con sus fotos guardadas en la app (img/estrellas)
function starPhotos(entry) {
  const [ra, dec, mag] = DATA.stars[entry.idx];
  const fov = Math.max(0.3, 2.4 * Math.pow(0.72, mag + 1));
  const cred = 'DSS2 (STScI / Caltech / Palomar) · CDS';
  const saved = STAR_SAVED.has(entry.idx) ? n => ({ local: `img/estrellas/${entry.idx}-${n}.webp` }) : null;
  return [{ tile: saved ? saved(1) : starCrop(ra * 15, dec, fov), es: `Foto real de ${entry.name()} tomada con telescopio (Digitized Sky Survey). Los destellos alrededor son efecto de la óptica.`, en: `A real telescope photo of ${entry.name()} (Digitized Sky Survey). The spikes and glow come from the optics.`, credito: cred },
    { tile: saved ? saved(2) : starCrop(ra * 15, dec, Math.min(fov * 5, 5)), es: 'Su vecindario: la estrella está en el centro del círculo.', en: 'Its neighbourhood: the star is in the centre of the circle.', credito: cred, mark: true }];
}
// Cabecera de las constelaciones: mapa de sus estrellas en sus posiciones reales (Hipparcos, líneas de Stellarium)
// y, si la tiene, la ilustración mitológica de Johan Meuris colocada encima con sus 3 estrellas ancla, como en el cielo.
function conCharts(con) {
  const c = con.center, e0 = new THREE.Vector3(0, 1, 0).cross(c);
  const e = (e0.lengthSq() < 1e-6 ? new THREE.Vector3(1, 0, 0) : e0).normalize(), n = c.clone().cross(e).normalize();
  const tan = v => { const d = v.dot(c); if (d < 0.25) return null; const p = v.clone().divideScalar(d); return [-p.dot(e), -p.dot(n)]; }; // visto desde dentro: el este a la izquierda, el norte arriba
  const ids = [...new Set(con.l.flat())], P = ids.map(i => tan(DATA.starVec[i])).filter(Boolean);
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const span = [Math.max(0.16, Math.max(...xs) - Math.min(...xs)), Math.max(0.12, Math.max(...ys) - Math.min(...ys))];
  const name = S.lang === 'en' ? con.en : con.es;
  const chart = withArt => (ctx, W, H) => new Promise((ok, fail) => {
    const s = Math.min(W * 0.86 / span[0], H * 0.66 / span[1]), at = v => { const p = tan(v); return p && [W / 2 + (p[0] - cx) * s, H * 0.42 + (p[1] - cy) * s]; }; // algo subido: abajo va el pie de foto
    const paint = img => {
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.7); g.addColorStop(0, '#0b1630'); g.addColorStop(1, '#02040a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (img) { // imagen (px) → lienzo con la misma transformación afín que en el cielo
        const A = con.art.a, Q = A.map(a => at(DATA.starVec[a[2]]));
        if (Q.every(Boolean)) {
          const M = new THREE.Matrix3().set(A[0][0], A[0][1], 1, A[1][0], A[1][1], 1, A[2][0], A[2][1], 1).invert();
          const X = new THREE.Vector3(Q[0][0], Q[1][0], Q[2][0]).applyMatrix3(M), Y = new THREE.Vector3(Q[0][1], Q[1][1], Q[2][1]).applyMatrix3(M);
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75;
          ctx.setTransform(X.x, Y.x, X.y, Y.y, X.z, Y.z); ctx.drawImage(img, 0, 0, con.art.w, con.art.h); ctx.restore();
        }
      }
      DATA.stars.forEach(([, , m], i) => { // estrellas de fondo hasta magnitud 5,5
        if (m > 5.5) return; const q = at(DATA.starVec[i]); if (!q || q[0] < 0 || q[1] < 0 || q[0] > W || q[1] > H) return;
        ctx.fillStyle = `rgba(203,213,225,${Math.max(0.25, 0.8 - m * 0.1)})`; ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(0.9, 3.2 - 0.5 * m) * W / 1000, 0, 7); ctx.fill();
      });
      ctx.strokeStyle = 'rgba(125,195,240,.75)'; ctx.lineWidth = 2.2 * W / 1000; ctx.lineCap = 'round';
      for (const poly of con.l) { ctx.beginPath(); poly.forEach((i, k) => { const q = at(DATA.starVec[i]); if (q) k ? ctx.lineTo(...q) : ctx.moveTo(...q); }); ctx.stroke(); }
      for (const i of ids) { // estrellas de la figura: tamaño según su brillo y color según su temperatura (índice B-V)
        const q = at(DATA.starVec[i]); if (!q) continue;
        const [, , m, bv] = DATA.stars[i], r = Math.max(2.2, 9 - 1.5 * m) * W / 1000, [R1, G1, B1] = bvToRgb(bv).map(v => Math.round(Math.min(1, v) * 255));
        const gl = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r * 3); gl.addColorStop(0, `rgba(${R1},${G1},${B1},.55)`); gl.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(q[0], q[1], r * 3, 0, 7); ctx.fill();
        ctx.fillStyle = `rgb(${R1},${G1},${B1})`; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill();
      }
      ctx.font = `600 ${Math.round(W / 42)}px system-ui, sans-serif`; ctx.fillStyle = 'rgba(226,232,240,.9)'; ctx.shadowColor = '#000'; ctx.shadowBlur = 4;
      for (const [i, es, en] of DATA.names) { // nombres propios de sus estrellas brillantes
        if (!ids.includes(i) || DATA.stars[i][2] > 3.6) continue; const q = at(DATA.starVec[i]); if (q) ctx.fillText(S.lang === 'en' ? en : es, q[0] + 12 * W / 1000, q[1] - 10 * W / 1000);
      }
      ctx.shadowBlur = 0; ok();
    };
    if (!withArt) return paint(null);
    const img = new Image(); img.onload = () => paint(img); img.onerror = fail; img.src = `img/constelaciones/${con.art.f}`;
  });
  const plain = { draw: chart(false), es: `Las estrellas de ${name} en sus posiciones reales. Las más grandes son las más brillantes y el color es el de cada estrella.`, en: `The stars of ${name} in their real positions. Bigger dots are brighter stars, coloured as each star really is.`, credito: 'Mapa DarwinCaos · estrellas: Hipparcos (ESA) · líneas: Stellarium' };
  return [...(con.art ? [{ draw: chart(true), es: `${name} con su figura mitológica, colocada sobre sus estrellas como en el cielo de la app.`, en: `${name} with its mythological figure, placed over its stars as in the app's sky.`, credito: 'Ilustración: Johan Meuris (Stellarium) · Licencia Arte Libre' }] : []), plain]; // primero la figura, que es la más vistosa
}

// ───────────── Selección por toque ─────────────
const selMarker = screenSprite(new THREE.SpriteMaterial({ map: ringTex, color: 0x38bdf8, transparent: true, depthTest: false, sizeAttenuation: false }), 40);
selMarker.renderOrder = 70;
scene.add(selMarker);
function pick(x, y) {
  let best = null, bestD = Infinity;
  const v = new THREE.Vector3();
  for (const e of CATALOG) {
    if (e.layer && !S.layers[e.layer]) continue;
    if (e.kind === 'star' && !S.layers.stars) continue;
    const w = e.world();
    if (!w) continue;
    v.copy(w).project(camera);
    if (v.z > 1) continue;
    const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight;
    let d = Math.hypot(sx - x, sy - y);
    const limit = e.kind === 'con' ? 70 : 34;
    if (d > limit) continue;
    if (e.kind === 'con') d += 40; // los objetos concretos tienen prioridad
    if (d < bestD) { bestD = d; best = e; }
  }
  // Doble toque sobre la Luna → modo Objeto
  // (se compara con el sitio del primer toque: al abrirse la ficha el cielo se desplaza y la Luna ya no está bajo el dedo)
  if ((!best || best.kind === 'con') && S.layers.debris) { const s = SATS.pickDebris(x, y, camera); if (s) best = satEntry(s); } // un trozo de basura espacial
  if ((!best || best.kind === 'con') && S.layers.starlink) { const s = SATS.pickStarlink(x, y, camera); if (s) best = satEntry(s); } // un Starlink suelto (antes que la constelación de fondo)
  if ((!best || best.kind === 'con') && STARDB && S.layers.stars) { const i = pickStar(x, y); if (i >= 0) best = anyStarEntry(i); } // cualquiera de las 8.878 estrellas
  lastPick = { id: best?.id || null, entry: best, t: performance.now(), x, y };
  if (best) openInfo(best); else closeInfo();
}
let lastPick = { id: null, t: 0 };
// El segundo toque puede caer sobre la ficha que abrió el primero: se escucha en toda la pantalla
addEventListener('pointerup', e => {
  if (!canObject(lastPick.entry) || OBJ?.active) return;
  const dt = performance.now() - lastPick.t;
  if (dt < 40 || dt > 450 || Math.hypot(e.clientX - lastPick.x, e.clientY - lastPick.y) > 45) return;
  const entry = lastPick.entry;
  lastPick = { id: null, t: 0 };
  e.stopPropagation(); e.preventDefault();
  ptrs.clear(); gesture = null; // el cielo no llega a ver este toque
  enterObject(entry);
}, true);

// ───────────── Cámara: arrastre, zoom y sensores ─────────────
const ptrs = new Map();
let gesture = null;
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) gesture = { kind: 'drag', x: e.clientX, y: e.clientY, az: S.viewAz, alt: S.viewAlt, t: performance.now(), moved: false };
  else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    gesture = { kind: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), fov: S.fov, moved: true };
  }
  S.targetAz = S.targetAlt = null;
  S.tracking = null;
});
canvas.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId) || !gesture) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (gesture.kind === 'pinch' && ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    setFov(gesture.fov * gesture.d / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)));
  } else if (gesture.kind === 'drag') {
    const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y;
    if (Math.hypot(dx, dy) > 6) gesture.moved = true;
    if (gesture.moved && (S.sensor || S.sensorPending) && !S.camera) { // el usuario quiere mover el cielo a mano
      const wasPending = S.sensorPending;
      S.sensorPending = false;
      if (S.sensor) setSensor(false); else $('btnSensor').classList.remove('active');
      Object.assign(gesture, { x: e.clientX, y: e.clientY, az: S.viewAz, alt: S.viewAlt });
      if (!wasPending) toast(T().manualMode);
      return;
    }
    if (gesture.moved && S.camera && S.sensor && ALIGN_ON) { // ✋ afinar la realidad aumentada con el dedo
      if (!gesture.fixing) { gesture.fixing = true; track('cuadrar-mano'); }
      dragFix(e.clientX - (gesture.lx ?? gesture.x), e.clientY - (gesture.ly ?? gesture.y));
      gesture.lx = e.clientX; gesture.ly = e.clientY;
      return;
    }
    if (!S.sensor && gesture.moved) {
      const k = S.fov / innerHeight;
      S.viewAz = (gesture.az - dx * k + 360) % 360;
      S.viewAlt = THREE.MathUtils.clamp(gesture.alt + dy * k, -89, 89);
    }
  }
});
const endPtr = e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (gesture?.kind === 'drag' && !gesture.moved && S.sensorPending) setSensor(true); // iOS: primer toque = permiso
  else if (gesture?.kind === 'drag' && !gesture.moved && performance.now() - gesture.t < 400) pick(e.clientX, e.clientY);
  if (ptrs.size === 0) gesture = null;
};
canvas.addEventListener('pointerup', endPtr);
canvas.addEventListener('pointercancel', endPtr);
canvas.addEventListener('wheel', e => { e.preventDefault(); setFov(S.fov * Math.exp(e.deltaY * 0.0015)); }, { passive: false });

function setFov(f) {
  S.fov = THREE.MathUtils.clamp(f, 0.25, 90);
  camera.fov = S.fov;
  camera.updateProjectionMatrix();
  const z = 62 / S.fov;
  $('zoomBtn').textContent = `${z < 10 ? z.toFixed(1) : Math.round(z)}x`;
  updateScreenSprites();
}
$('zoomBtn').onclick = () => setFov(62);
// Volver a la vista inicial tras mover el cielo o hacer zoom
$('homeBtn').onclick = () => { S.tracking = null; S.targetAz = S.home.az; S.targetAlt = S.home.alt; setFov(62); };
function updateHomeBtn() {
  if (!S.home) return;
  const moved = Math.abs(((S.viewAz - S.home.az + 540) % 360) - 180) > 6 || Math.abs(S.viewAlt - S.home.alt) > 6 || Math.abs(S.fov - 62) > 1;
  $('homeBtn').classList.toggle('show', moved && !S.sensor && !S.selected && S.targetAz == null);
}
$('zoomIn').onclick = () => setFov(S.fov / 1.8);
$('zoomOut').onclick = () => setFov(S.fov * 1.8);

// Orientación del dispositivo → cuaternión (brújula absoluta en Android, webkitCompassHeading en iOS)
const sensorQ = new THREE.Quaternion();
let sensorReady = false, compassOffset = null;
// 🎯 «Cuadrar con el cielo»: giro extra (sistema del mundo) que corrige el error de la brújula, medido con las estrellas de la cámara
const qFix = new THREE.Quaternion(), qTarget = new THREE.Quaternion();
let compassLocked = false;
const qBack = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
const zee = new THREE.Vector3(0, 0, 1), euler = new THREE.Euler(), qScreen = new THREE.Quaternion();
// Android/Chrome: «AbsoluteOrientationSensor» da directamente un cuaternión a 60 Hz respecto al Norte.
// Sin ángulos de Euler no hay bloqueo de cardán al sostener el móvil vertical (la causa de los «atascos»).
const qENUtoThree = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2); // Este-Norte-Arriba → escena
const qReading = new THREE.Quaternion();
let quatSensor = null, usingQuatSensor = false;
function startQuatSensor() {
  return new Promise(resolve => {
    if (!('AbsoluteOrientationSensor' in window)) return resolve(false);
    let done = false;
    const finish = ok => { if (!done) { done = true; resolve(ok); } };
    try {
      if (!quatSensor) {
        quatSensor = new AbsoluteOrientationSensor({ frequency: 60, referenceFrame: 'screen' });
        quatSensor.addEventListener('reading', () => {
          const q = quatSensor.quaternion;
          if (!q) return;
          qReading.set(q[0], q[1], q[2], q[3]);
          sensorQ.copy(qYaw.setFromAxisAngle(yAxis, -magDecl * D2R)).multiply(qENUtoThree).multiply(qReading); // norte geográfico; la cámara mira por la parte trasera (−z)
          usingQuatSensor = sensorReady = true;
          finish(true);
        });
        quatSensor.addEventListener('error', () => { usingQuatSensor = false; finish(false); });
      }
      quatSensor.start();
      setTimeout(() => finish(usingQuatSensor), 1200);
    } catch { finish(false); }
  });
}
let compassSamples = 0, compassOutliers = 0, lastOrient = null, compassRef = '';
const qRel = new THREE.Quaternion(), qYaw = new THREE.Quaternion(), vFwd = new THREE.Vector3(), vTop = new THREE.Vector3(), yAxis = new THREE.Vector3(0, 1, 0);
// Declinación magnética del lugar (modelo WMM): la brújula marca el norte magnético, el cielo usa el geográfico
let magDecl = 0;
function updateDeclination() { try { magDecl = window.Geomag ? window.Geomag.declination(S.place.lat, S.place.lon, new Date()) : 0; } catch { magDecl = 0; } }
function onOrientation(e) {
  if (usingQuatSensor || e.alpha == null) return;
  lastOrient = e;
  const orient = (screen.orientation?.angle ?? window.orientation ?? 0) * D2R;
  euler.set(e.beta * D2R, e.alpha * D2R, -e.gamma * D2R, 'YXZ');
  qRel.setFromEuler(euler).multiply(qBack).multiply(qScreen.setFromAxisAngle(zee, -orient));
  let yawOff = 0; // grados que hay que sumar al acimut para alinear con el norte geográfico
  if (typeof e.webkitCompassHeading === 'number') {
    // iOS: alpha es relativo. La brújula da el rumbo de la CÁMARA si el móvil está vertical y el de la PARTE DE ARRIBA si está plano.
    // Calculamos ese mismo rumbo con la orientación completa (no solo alpha: en vertical el giro se reparte entre alpha y gamma).
    vFwd.set(0, 0, -1).applyQuaternion(qRel); vTop.set(0, 1, 0).applyQuaternion(qRel);
    const hF = Math.hypot(vFwd.x, vFwd.z), hT = Math.hypot(vTop.x, vTop.z), ref = hF >= hT ? vFwd : vTop;
    compassRef = hF >= hT ? 'cámara' : 'parte de arriba';
    const h = e.webkitCompassHeading, acc = e.webkitCompassAccuracy;
    // Descartamos: brújula sin calibrar (−1), poca precisión y la zona ambigua (móvil inclinado ~45°)
    if (h >= 0 && !(acc < 0) && !(acc > 45) && Math.max(hF, hT) > 0.8) {
      const azRel = Math.atan2(ref.x, -ref.z) * R2D;
      const off = (((h - azRel) % 360) + 360) % 360;
      if (compassOffset == null) compassOffset = off;
      else if (compassLocked) { /* cuadrado con las estrellas: la brújula ya no manda */ }
      else {
        const diff = ((off - compassOffset + 540) % 360) - 180;
        if (Math.abs(diff) > 25) { // lectura suelta muy distinta: la ignoramos salvo que persista (recalibración real)
          if (++compassOutliers > 45) { compassOffset = off; compassOutliers = 0; }
        } else {
          compassOutliers = 0;
          compassOffset += diff * (compassSamples++ < 30 ? 0.15 : 0.03); // rápido al principio, luego muy suave
        }
      }
    }
    yawOff = (compassOffset ?? 0) + magDecl;
  } else if (e.absolute || e.type === 'deviceorientationabsolute') yawOff = magDecl; // Android: alpha ya es respecto al norte magnético
  // Girar el mundo alrededor de la vertical: +acimut = giro negativo sobre Y
  sensorQ.copy(qYaw.setFromAxisAngle(yAxis, -yawOff * D2R)).multiply(qRel);
  sensorReady = true;
}
let sensorBound = false;
async function enableSensor() {
  if (typeof DeviceOrientationEvent === 'undefined' && !('AbsoluteOrientationSensor' in window)) return false;
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    // iOS (y Chrome reciente) piden permiso. Solo abandonamos si el usuario lo deniega; si no llegan datos, setSensor lo detecta.
    try { if ((await DeviceOrientationEvent.requestPermission()) === 'denied') return false; } catch { /* seguimos intentándolo */ }
  }
  if (await startQuatSensor()) return true; // Android: sensor fino por cuaterniones
  if (!sensorBound) {
    sensorBound = true;
    // Android da el norte real en «deviceorientationabsolute»; iOS en «deviceorientation» + webkitCompassHeading.
    let gotAbsolute = false;
    addEventListener('deviceorientationabsolute', e => { if (e.alpha != null) { gotAbsolute = true; onOrientation(e); } });
    addEventListener('deviceorientation', e => { if (!gotAbsolute) onOrientation(e); });
  }
  return true;
}
let stream = null;
async function setSensor(on, silent = false) {
  S.sensorPending = false;
  if (on && !(await enableSensor())) { if (!silent) toast(T().sensorFail); on = false; }
  if (!on && S.camera) await setCamera(false);
  S.sensor = on;
  if (!on && quatSensor) { try { quatSensor.stop(); } catch { } usingQuatSensor = sensorReady = false; }
  if (!on) { qFix.identity(); compassLocked = false; }
  if (!on) { const d = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), aa = vecToAltAz(d); S.viewAz = aa.az; S.viewAlt = aa.alt; }
  $('btnSensor').classList.toggle('active', on);
  setTimeout(() => { if (S.sensor && !sensorReady) { if (!silent) toast(T().sensorFail); setSensor(false); } }, 4000);
}
// Al entrar, «Seguir el móvil» viene activado en móviles y tabletas.
// En iPhone el permiso exige un toque: el botón queda marcado y el primer toque en el cielo lo activa.
async function autoStartSensor() {
  if (!matchMedia('(pointer: coarse)').matches) return; // ordenador: sin sensores, modo manual
  // ¿Llegan ya datos de orientación sin pedir permiso? (Android) → activamos directamente
  const flowing = await new Promise(res => {
    const h = e => { if (e.alpha != null) { cleanup(); res(true); } };
    const cleanup = () => { removeEventListener('deviceorientation', h); removeEventListener('deviceorientationabsolute', h); };
    addEventListener('deviceorientation', h); addEventListener('deviceorientationabsolute', h);
    setTimeout(() => { cleanup(); res(false); }, 700);
  });
  if (flowing || 'AbsoluteOrientationSensor' in window) { S.sensorPending = false; return setSensor(true, true); }
  const needsTap = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
  if (needsTap) {
    let granted = false;
    try { granted = (await DeviceOrientationEvent.requestPermission()) === 'granted'; } catch { /* iOS: hace falta un toque */ }
    if (!granted) { S.sensorPending = true; $('btnSensor').classList.add('active'); return; }
  }
  setSensor(true, true);
}
async function setCamera(on) {
  if (on) {
    // iOS solo concede el permiso de sensores dentro del toque: lo pedimos ANTES que la cámara
    const sensorReq = S.sensor ? null : setSensor(true);
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      $('cameraFeed').srcObject = stream;
      await sensorReq;
      setFov(62);
    } catch { toast(T().camFail); on = false; }
  } else if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  S.camera = on;
  if (on) track('camara-ra');
  document.body.classList.toggle('camera', on);
  dome.visible = !on; ground.visible = !on;
  applyLayers();
  $('btnCamera').classList.toggle('active', on);
}
// Respuesta inmediata al toque: el botón se marca y late mientras arrancan la brújula o la cámara (en Android pueden tardar ~1 s)
const busyBtn = async (id, on, job) => { const b = $(id); b.classList.toggle('active', on); b.classList.add('busy'); try { await job(); } finally { b.classList.remove('busy'); } };
$('btnSensor').onclick = () => { if (!S.sensor) seccion('seguir-movil'); const on = S.sensorPending ? true : !S.sensor; busyBtn('btnSensor', on, () => setSensor(on)); }; // marcado pero pendiente (iOS) → activar
$('btnCamera').onclick = () => { if (!S.camera) seccion('camara'); const on = !S.camera; busyBtn('btnCamera', on, () => setCamera(on)); };

// ───────────── Interfaz ─────────────
let toastTimer;
function toast(msg) { const el = $('toast'); el.textContent = msg; el.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.style.opacity = 0), 2600); }
const MODALS = { modalRate: null, modalMe: 'dockMe', modalShot: 'dockShot', modalCal: 'dockCal', modalPlace: 'placeBtn', modalTime: 'timeBtn', modalSky: null, modalLayers: 'dockLayers', modalAbout: 'dockAbout' };
function closeModals() { Object.entries(MODALS).forEach(([m, b]) => { $(m).classList.remove('open'); if (b) $(b).classList.remove('active'); }); document.body.classList.remove('searching'); fitSearchToKeyboard(); }
function toggleModal(id) {
  const open = $(id).classList.contains('open');
  closeModals();
  if (open) return;
  closeInfo();
  $(id).classList.add('open'); if (MODALS[id]) $(MODALS[id]).classList.add('active');
  if (SECCION[id]) track('seccion', { nombre: SECCION[id] });
  if (id === 'modalSky') { renderSkyList($('search').value); document.body.classList.add('searching'); fitSearchToKeyboard(); } // la lista sale encima del buscador, sin taparlo
  if (id === 'modalLayers') renderLayers();
  if (id === 'modalPlace') renderCities();
  if (id === 'modalCal') renderCal();
  if (id === 'modalMe') renderMe();
  if (id === 'modalAbout') paintInstall();
}
Object.entries(MODALS).forEach(([m, b]) => { if (b) $(b).onclick = () => toggleModal(m); });
document.querySelectorAll('.modal .close').forEach(b => (b.onclick = closeModals));
$('infoClose').onclick = closeInfo;
$('infoPoint').onclick = () => S.selected && pointTo(S.selected, true);
$('infoShare').onclick = () => share(S.selected);
$('subscribeBtn').href = `${CHANNEL_URL}?sub_confirmation=1`;

$('dockRed').onclick = () => { S.red = !S.red; if (S.red) { track('modo-rojo'); seccion('modo-rojo'); } applyRed(); persist(); };
// Pantalla limpia (sobre todo para móvil): oculta los menús; quedan la brújula y el botón ☰ para recuperarlos
$('dockClean').onclick = () => { seccion('pantalla-limpia'); closeModals(); document.body.classList.add('clean'); };
$('uiBtn').onclick = () => document.body.classList.remove('clean');
function applyRed() { document.documentElement.classList.toggle('red', S.red); document.body.classList.toggle('red', S.red); $('dockRed').classList.toggle('active', S.red); }
$('dockLang').onclick = () => { S.lang = S.lang === 'es' ? 'en' : 'es'; seccion('idioma-' + S.lang); applyLanguage(); persist(); };
function applyLanguage() {
  SATS?.buildLabels();
  buildCardinals();
  const t = T();
  document.documentElement.lang = S.lang;
  $('dockLang').textContent = S.lang.toUpperCase();
  $('appVersion').textContent = `${S.lang === 'en' ? 'Version' : 'Versión'} ${APP_VERSION}`;
  document.querySelectorAll('[data-i18n]').forEach(el => { const v = t[el.dataset.i18n]; if (v) el.textContent = v; });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t[el.dataset.i18nPh]; });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t[el.dataset.i18nTitle].replace(/^\S+\s/, ''); });
  if (DATA) { buildLabels(); applyLayers(); }
  if (S.selected) openInfo(S.selected);
  if ($('modalLayers').classList.contains('open')) renderLayers();
  if ($('modalSky').classList.contains('open')) renderSkyList($('search').value);
  if ($('modalCal')?.classList.contains('open')) renderCal();
}

// Capas
function applyLayers() {
  const L = S.layers;
  bodiesGroup.visible = L.planets; linesGroup.visible = L.lines; artGroup.visible = L.art; conNameGroup.visible = L.conNames;
  starsGroup.visible = L.stars; starNameGroup.visible = L.starNames && L.stars; dsoGroup.visible = L.deep; eclipticGroup.visible = L.ecliptic; gridGroup.visible = L.grid;
  meteorGroup.visible = L.meteors;
  skylineGroup.visible = L.skyline && !S.camera; roseGroup.visible = L.rose; cardinalGroup.visible = L.cardinals;
}
function renderLayers() {
  const list = $('layerList'), t = T();
  list.replaceChildren();
  const q = document.createElement('div'); q.className = 'mini'; q.textContent = t.envTitle;
  const seg = document.createElement('div'); seg.className = 'chips';
  Object.entries(t.envOpts).forEach(([key, label]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (S.envMode === key ? ' on' : ''); b.textContent = label;
    b.onclick = () => { S.envMode = key; applyEnvironment(); persist(); renderLayers(); };
    seg.append(b);
  });
  const note = document.createElement('p'); note.className = 'note';
  note.textContent = S.place.env ? `${t.envDetected}: ${t.envNames[S.place.env]}${S.place.envInfo ? ` (${S.place.envInfo})` : ''}` : t.envDetecting;
  list.append(q, seg, note);
  // Brillo del cielo nocturno: de realista a muy visible
  const bt = document.createElement('div'); bt.className = 'mini'; bt.textContent = S.lang === 'en' ? '🌙 Night sky brightness' : '🌙 Brillo del cielo nocturno';
  const row = document.createElement('div'); row.className = 'brightRow';
  const lo = document.createElement('span'); lo.textContent = S.lang === 'en' ? 'Realistic' : 'Realista';
  const hi = document.createElement('span'); hi.textContent = S.lang === 'en' ? 'Very visible' : 'Muy visible';
  const rg = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 100, value: Math.round(S.nightBright * 100) });
  rg.oninput = () => { S.nightBright = rg.value / 100; };
  rg.onchange = () => persist();
  row.append(lo, rg, hi);
  list.append(bt, row);
  Object.entries(t.L).forEach(([key, label]) => {
    const row = document.createElement('div'); row.className = 'row';
    const name = document.createElement('span'); name.className = 'name'; name.textContent = label;
    const sw = document.createElement('button'); sw.type = 'button'; sw.className = 'switch' + (S.layers[key] ? ' on' : ''); sw.textContent = S.layers[key] ? 'ON' : 'OFF';
    sw.onclick = () => { S.layers[key] = !S.layers[key]; track('capa', { capa: key, activa: S.layers[key] }); applyLayers(); persist(); renderLayers(); };
    row.append(name, sw);
    list.append(row);
  });
}

// Lista "Qué hay en el cielo" + búsqueda unificada
function rowFor(entry, metaText, dim = false) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'row' + (dim ? ' dim' : '');
  const left = document.createElement('div');
  const n = document.createElement('div'); n.className = 'name'; n.textContent = entry.name();
  const m = document.createElement('div'); m.className = 'meta'; m.textContent = metaText;
  left.append(n, m);
  const arrow = document.createElement('span'); arrow.textContent = '›'; arrow.style.color = 'var(--accent)';
  b.append(left, arrow);
  b.onclick = () => { clearSearch(); openInfo(entry); pointTo(entry); };
  return b;
}
function section(title) { const d = document.createElement('div'); d.className = 'mini'; d.textContent = title; return d; }
function posText(aa) { return aa ? `${aa.alt >= 0 ? T().visibleNow : T().belowNow} · Alt ${fmtNum(aa.alt)}° · ${azName(aa.az)}` : ''; }
function renderSkyList(filter = '', list = $('skyList')) {
  const t = T(), q = fold(filter.trim());
  list.replaceChildren();
  if (q) {
    const lq = loose(filter);
    const hits = CATALOG.filter(e => e.names.some(n => fold(n).includes(q) || (lq.length > 2 && loose(n).includes(lq)))).slice(0, 30);
    for (const i of starSearch(filter)) { const e = anyStarEntry(i); if (!hits.includes(e)) hits.push(e); } // HD 1234, HIP 567, ζ Cet…
    const asWritten = e => { const main = fold(e.name()); if (fold(e.name()).includes(q)) return ''; // dice con qué otro nombre lo has encontrado
      const n = (e.names || []).find(n => fold(n) !== main && (fold(n).includes(q) || (lq.length > 2 && loose(n).includes(lq)))); return n ? `${n} · ` : ''; };
    hits.forEach(e => list.append(rowFor(e, `${asWritten(e)}${e.sub()} · ${posText(entryAltAz(e))}`)));
    if (!hits.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = t.noResults; list.append(p); }
    const city = document.createElement('button'); city.type = 'button'; city.className = 'btn ghost';
    city.textContent = `📍 ${t.searchCity}: “${filter.trim()}”`;
    city.onclick = () => { toggleModal('modalPlace'); $('cityInput').value = filter.trim(); searchCity(filter.trim()); };
    list.append(city);
    return;
  }
  // Lluvias de meteoros
  const { active, next } = showerStatus(simDate());
  list.append(section('☄️ ' + t.meteors));
  const shName = s => (S.lang === 'en' ? s.en : s.es);
  const note = document.createElement('p'); note.className = 'note';
  note.textContent = active && active.zhrNow > 2
    ? `${t.activeShower}: ${shName(active.sh)} (${t.peak} ${active.peak.toLocaleDateString(S.lang, { day: 'numeric', month: 'short' })}, ~${fmtNum(active.zhrNow)}/h)`
    : `${t.sporadic}. ${t.nextShower}: ${shName(next.sh)}, ${t.peak} ${next.peak.toLocaleDateString(S.lang, { day: 'numeric', month: 'long' })} (~${next.sh.zhr}/h)`;
  list.append(note);
  // Sistema solar
  list.append(section('🪐 ' + t.solar));
  CATALOG.filter(e => e.kind === 'body').map(e => [e, entryAltAz(e)]).sort((a, b) => b[1].alt - a[1].alt)
    .forEach(([e, aa]) => list.append(rowFor(e, `${e.sub()} · ${posText(aa)}`, aa.alt < 0)));
  // ISS
  list.append(section('🛰️ ' + t.satellites));
  const issEntry = CATALOG.find(e => e.id === 'iss');
  let issMeta = ISS.status === 'loading' ? t.issLoading : ISS.status === 'offline' ? t.issOffline : '';
  if (ISS.status === 'ok') { const p = issPasses().find(x => x.visible); issMeta = `${t.nextPass}: ${p ? `${fmtTime(p.start)} · ${fmtNum(p.maxAlt)}°` : t.noPass}`; }
  list.append(rowFor(issEntry, issMeta, !(issNow && issNow.alt > 0)));
  // Estrellas brillantes visibles
  list.append(section('✨ ' + t.stars));
  CATALOG.filter(e => e.kind === 'star').map(e => [e, entryAltAz(e)]).filter(([, aa]) => aa.alt > 5)
    .sort((a, b) => DATA.stars[a[0].idx][2] - DATA.stars[b[0].idx][2]).slice(0, 10)
    .forEach(([e, aa]) => list.append(rowFor(e, `${e.sub()} · mag ${fmtNum(DATA.stars[e.idx][2], 1)} · ${posText(aa)}`)));
  // Cielo profundo
  list.append(section('🌌 ' + t.deep));
  CATALOG.filter(e => e.kind === 'dso').map(e => [e, entryAltAz(e)]).sort((a, b) => b[1].alt - a[1].alt)
    .forEach(([e, aa]) => list.append(rowFor(e, `${e.sub()} · ${posText(aa)}`, aa.alt < 0)));
  // Constelaciones altas
  list.append(section('⭐ ' + t.consts));
  CATALOG.filter(e => e.kind === 'con').map(e => [e, entryAltAz(e)]).filter(([, aa]) => aa.alt > 20)
    .sort((a, b) => b[1].alt - a[1].alt).slice(0, 15)
    .forEach(([e, aa]) => list.append(rowFor(e, posText(aa))));
}
// Tras elegir un resultado, el buscador se vacía: así al volver no queda un texto «huérfano» sin su lista
function clearSearch() { const f = $('search'); f.value = ''; f.blur(); }
// Si al tocar el buscador aún tiene texto, se vuelve a abrir su lista de resultados
$('search').addEventListener('focus', e => { if (e.target.value.trim() && !$('modalSky').classList.contains('open')) toggleModal('modalSky'); });
$('search').addEventListener('input', e => {
  const open = $('modalSky').classList.contains('open');
  if (!open && e.target.value.trim()) toggleModal('modalSky'); // borrar el texto no abre la lista
  else if (open) renderSkyList(e.target.value);
  // Qué busca la gente: al dejar de escribir 2 s (mín. 3 letras). «resultados: 0» = algo que la app no tiene
  clearTimeout(searchTrack.t);
  const txt = e.target.value.trim().toLowerCase().slice(0, 40);
  if (txt.length >= 3) searchTrack.t = setTimeout(() => searchTrack(txt), 2000);
});
function searchTrack(txt) {
  if (txt === searchTrack.last) return;
  searchTrack.last = txt;
  track('busqueda', { texto: txt, resultados: $('skyList').querySelectorAll('.row').length });
}
$('search').addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const q = fold(e.target.value.trim());
  if (!q) return;
  const lq = loose(e.target.value), hit = CATALOG.find(x => x.names.some(n => fold(n) === q || loose(n) === lq)) || CATALOG.find(x => x.names.some(n => fold(n).includes(q) || (lq.length > 2 && loose(n).includes(lq)))) || (starSearch(e.target.value).length ? anyStarEntry(starSearch(e.target.value)[0]) : null);
  clearTimeout(searchTrack.t); searchTrack(e.target.value.trim().toLowerCase().slice(0, 40));
  if (hit) { clearSearch(); openInfo(hit); pointTo(hit); }
  else { toggleModal('modalPlace'); $('cityInput').value = e.target.value.trim(); searchCity(e.target.value.trim()); }
});

// Ubicación
let cityResults = [];
function renderCities() {
  const box = $('cityChips');
  box.replaceChildren();
  [...cityResults, ...PRESET_CITIES.filter(p => !cityResults.some(c => c.name === p.name))].forEach(c => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (S.place.name === c.name ? ' on' : ''); b.textContent = c.name;
    b.onclick = () => { setPlace(c); closeModals(); };
    box.append(b);
  });
}
function setPlace(p) {
  S.place = { name: p.name, lat: p.lat, lon: p.lon, tz: p.tz, pop: p.pop, gps: p.gps, env: p.env, envInfo: p.envInfo };
  if (!S.place.env) detectEnvironment(S.place);
  observer = new A.Observer(p.lat, p.lon, 0);
  updateDeclination();
  $('placeLabel').textContent = p.name;
  ISS.passes = null;
  updateSkyMatrix(simDate(), true); updateBodies(simDate(), true);
  persist();
  if (S.selected) refreshInfo();
}
async function searchCity(q) {
  if (!q) return;
  const btn = $('cityBtn'); btn.textContent = '…';
  try {
    const data = JSON.parse(await fetchText(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=${S.lang}&format=json`));
    cityResults = (data.results || []).map(r => ({ name: [...new Set([r.name, r.admin1, r.country].filter(Boolean))].join(', '), lat: r.latitude, lon: r.longitude, tz: r.timezone, pop: r.population || 0 }));
    if (cityResults[0]) setPlace(cityResults[0]);
  } catch { /* sin conexión */ }
  btn.textContent = T().search;
  renderCities();
}
$('cityBtn').onclick = () => searchCity($('cityInput').value.trim());
$('cityInput').addEventListener('keydown', e => { if (e.key === 'Enter') searchCity(e.target.value.trim()); });
// Nombre de la ciudad (y, sin coordenadas, ubicación aproximada por IP) con BigDataCloud, gratis y sin clave.
// ── Entorno automático ──
// Clasifica por la población de la localidad y, con GPS, por la distancia a su centro (lejos = campo/bosque).
const kmBetween = (a, b, c, d) => { const R6 = 6371, p1 = a * D2R, p2 = c * D2R, dl = (d - b) * D2R; return 2 * R6 * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2)); };
const envFromPop = pop => (pop >= 30000 ? 'city' : pop >= 1500 ? 'town' : 'country');
async function detectEnvironment(place) {
  let env = null, info = '';
  try {
    let pop = place.pop, dist = 0;
    if (!pop || place.gps) { // buscamos la localidad para conocer su población y su centro
      const q = place.name.split(',')[0].replace(/\(.*\)/, '').trim();
      const data = JSON.parse(await fetchText(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=${S.lang}&format=json`));
      const near = (data.results || []).map(r => ({ r, d: kmBetween(place.lat, place.lon, r.latitude, r.longitude) })).filter(x => x.d < 40).sort((a, b) => a.d - b.d)[0];
      if (near) { pop = near.r.population || 0; dist = near.d; }
    }
    if (pop) {
      env = envFromPop(pop);
      info = `${fmtNum(pop)} ${T().inhabitants}`;
      const radius = 1 + Math.sqrt(pop) / 120; // radio aproximado del casco urbano en km
      if (place.gps && dist > radius * 1.3) { env = 'country'; info += ` · ${T().farFromTown}`; }
    } else if (place.gps) env = 'country';
  } catch { /* sin conexión: dejamos el entorno por defecto */ }
  if (place !== S.place) return; // el usuario cambió de lugar mientras tanto
  S.place.env = env || 'town';
  S.place.envInfo = info;
  persist();
  applyEnvironment();
  if ($('modalLayers').classList.contains('open')) renderLayers();
}
const currentEnv = () => (S.envMode === 'auto' ? S.place.env || 'town' : S.envMode);
function applyEnvironment() { setSkyline(currentEnv()); }

async function locate(lat, lon) {
  const q = lat != null ? `latitude=${lat}&longitude=${lon}&` : '';
  const j = JSON.parse(await fetchText(`https://api.bigdatacloud.net/data/reverse-geocode-client?${q}localityLanguage=${S.lang}`));
  const name = [j.city || j.locality, j.countryName].filter(Boolean).join(', ');
  return { lat: lat ?? j.latitude, lon: lon ?? j.longitude, name };
}
async function useApproxLocation(reason) {
  try {
    const r = await locate();
    if (r.lat == null) throw new Error('sin datos');
    setPlace({ name: `${r.name || T().myLocation} (${T().approx})`, lat: r.lat, lon: r.lon, tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
    closeModals(); toast(`${reason} ${T().usedApprox}`);
  } catch { toast(`${reason} ${T().searchCityHint}`); }
}
// Pide la ubicación. Si iOS la tiene bloqueada (no llega ni a preguntar), explicamos cómo activarla.
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function showLocationHelp() {
  const h = $('locHelp');
  h.textContent = isIOS ? T().locHelpIOS : T().locHelpOther;
  h.hidden = false;
  if (!$('modalPlace').classList.contains('open')) toggleModal('modalPlace');
}
function requestLocation(quiet = false) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (!navigator.geolocation || !isSecureContext) return useApproxLocation(T().gpsFail + '.');
  $('locHelp').hidden = true;
  if (!quiet) toast(T().locating);
  navigator.geolocation.getCurrentPosition(async pos => {
    const { latitude: lat, longitude: lon } = pos.coords;
    let name = T().myLocation;
    try { const r = await locate(lat, lon); if (r.name) name = r.name; } catch { /* nos quedamos con «Mi ubicación» */ }
    setPlace({ name, lat, lon, tz, gps: true }); closeModals();
    toast(`📍 ${S.place.name}`);
  }, err => {
    if (err.code === 1 && !quiet) { showLocationHelp(); useApproxLocation(T().gpsDenied); return; } // permiso bloqueado: cómo activarlo
    useApproxLocation(err.code === 1 ? T().gpsDenied : T().gpsFail + '.');
  }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600e3 });
}
$('geoBtn').onclick = () => requestLocation(false);

// Tiempo
function setOffset(ms) {
  S.offset = ms;
  $('timeSlider').value = THREE.MathUtils.clamp(Math.round(ms / 60e3), -1440, 1440);
  const d = simDate(), local = new Date(d - d.getTimezoneOffset() * 60e3);
  $('dateInput').value = local.toISOString().slice(0, 16);
  ISS.passes = null;
}
$('timeSlider').addEventListener('input', e => setOffset(+e.target.value * 60e3));
document.querySelectorAll('[data-shift]').forEach(b => (b.onclick = () => setOffset(S.offset + +b.dataset.shift * 60e3)));
$('nowBtn').onclick = () => setOffset(0);
$('dateInput').addEventListener('change', e => { const t = Date.parse(e.target.value); if (!isNaN(t)) setOffset(t - Date.now()); });

// ───────────── Calendario: «Esta noche» y «Eventos» ─────────────
// Lo astronómico se calcula aquí mismo (siempre exacto para tu ubicación); vídeos, lanzamientos y noticias
// llegan en data/eventos.json, que un robot de GitHub Actions actualiza cada 6 horas.
let FEED = null;
// Solo se promocionan los vídeos largos del canal: los shorts se quitan de todas las listas y enlaces
const isShortVideo = v => !!v && (v.corto || /\/shorts\//.test(v.url || ''));
function onlyLongVideos(f) {
  f.videos = (f.videos || []).filter(v => !isShortVideo(v));
  for (const k of Object.keys(f.videosRelacionados || {})) { f.videosRelacionados[k] = f.videosRelacionados[k].filter(v => !isShortVideo(v)); if (!f.videosRelacionados[k].length) delete f.videosRelacionados[k]; }
  for (const key of ['videosPorObjeto', 'videosTemas']) for (const [k, v] of Object.entries(f[key] || {})) if (isShortVideo(v)) delete f[key][k];
}
async function loadFeed() {
  try { FEED = await (await fetch(`data/eventos.json?t=${Math.floor(Date.now() / 600e3)}`)).json(); } catch { FEED = null; }
  if (FEED) onlyLongVideos(FEED);
  // Si ya hay una ficha abierta (p. ej. al entrar por un enlace de un vídeo), se le añaden sus vídeos relacionados
  if (FEED && S.selected && $('infoCard').classList.contains('open')) { renderInfoVideos(S.selected); $('infoVideo').href = videoUrl(S.selected); }
}
const CAL_TXT = {
  es: {
    day: 'De día', night: 'Esta noche', sunrise: 'Amanecer', sunset: 'Atardecer', dark: 'Noche cerrada', dawn: 'Fin de la noche',
    phases: ['Luna nueva', 'Cuarto creciente', 'Luna llena', 'Cuarto menguante'], lit: 'iluminada', moonRise: 'sale', moonSet: 'se pone',
    moonDay: 'La Luna se ve de día', from: 'de', to: 'a', best: 'mejor a las', towards: 'hacia el', high: 'altura',
    planetsNight: 'Planetas visibles', noPlanets: 'Esta noche no hay planetas bien situados.', telescope: 'con telescopio', binoculars: 'con prismáticos',
    sunSpots: 'El Sol: con un filtro solar homologado se pueden ver sus manchas. Nunca lo mires sin protección.',
    venusDay: 'Venus es tan brillante que, con el cielo muy limpio, puede verse de día. Usa «Apuntar» para localizarlo.',
    issNight: 'Pasos visibles de la ISS', noIss: 'Sin pasos visibles esta noche.', meteorsNight: 'Estrellas fugaces',
    constNight: 'Constelaciones altas a las', tapToSee: 'Toca para verlo en el cielo',
    latestNews: '📰 Últimas noticias', newVideos: '▶ Nuevo en DarwinCaos', thisWeek: 'esta semana', filters: { all: 'Todo', sky: '🔭 Cielo', launch: '🚀 Lanzamientos', video: '▶ Vídeos', news: '📰 Noticias' },
    supermoon: 'Superluna', eclipseL: 'Eclipse lunar', eclipseS: 'Eclipse solar', kinds: { penumbral: 'penumbral', partial: 'parcial', total: 'total', annular: 'anular' },
    visibleHere: 'visible desde tu ubicación', notVisibleHere: 'no visible desde tu ubicación', covered: 'del Sol tapado',
    opposition: 'Oposición de', oppMore: 'el mejor momento del año para verlo: más cerca, más brillante y visible toda la noche',
    elong: 'Máxima elongación de', morning: 'al amanecer', evening: 'al anochecer', elongMore: 'el mejor momento para verlo, alejado del resplandor del Sol',
    moonNear: 'La Luna pasa junto a', conj: 'Conjunción de', and: 'y', sep: 'separación', peakOf: 'Pico de las', perHour: 'meteoros/h en cielo oscuro',
    seasons: { mar: 'Equinoccio', jun: 'Solsticio', sep: 'Equinoccio', dec: 'Solsticio' }, seasonNames: { spring: 'de primavera', summer: 'de verano', autumn: 'de otoño', winter: 'de invierno' },
    launch: 'Lanzamiento', noFeed: 'Vídeos y lanzamientos no disponibles ahora mismo.', updated: 'Actualizado',
    empty: 'No hay eventos en este filtro.', calculating: 'Calculando eventos del cielo…', goTo: 'Ver en el cielo', liveAt: 'Mostrando el cielo del',
  },
  en: {
    day: 'Daytime', night: 'Tonight', sunrise: 'Sunrise', sunset: 'Sunset', dark: 'Full darkness', dawn: 'Night ends',
    phases: ['New Moon', 'First quarter', 'Full Moon', 'Last quarter'], lit: 'illuminated', moonRise: 'rises', moonSet: 'sets',
    moonDay: 'The Moon is visible in daylight', from: 'from', to: 'to', best: 'best at', towards: 'towards', high: 'altitude',
    planetsNight: 'Visible planets', noPlanets: 'No well-placed planets tonight.', telescope: 'telescope', binoculars: 'binoculars',
    sunSpots: 'The Sun: with a certified solar filter you can see sunspots. Never look without protection.',
    venusDay: 'Venus is so bright that, with a very clear sky, it can be seen in daylight. Use “Point” to find it.',
    issNight: 'Visible ISS passes', noIss: 'No visible passes tonight.', meteorsNight: 'Shooting stars',
    constNight: 'Constellations high at', tapToSee: 'Tap to see it in the sky',
    latestNews: '📰 Latest news', newVideos: '▶ New on DarwinCaos', thisWeek: 'this week', filters: { all: 'All', sky: '🔭 Sky', launch: '🚀 Launches', video: '▶ Videos', news: '📰 News' },
    supermoon: 'Supermoon', eclipseL: 'Lunar eclipse', eclipseS: 'Solar eclipse', kinds: { penumbral: 'penumbral', partial: 'partial', total: 'total', annular: 'annular' },
    visibleHere: 'visible from your location', notVisibleHere: 'not visible from your location', covered: 'of the Sun covered',
    opposition: 'Opposition of', oppMore: 'the best time of the year to see it: closest, brightest and up all night',
    elong: 'Greatest elongation of', morning: 'at dawn', evening: 'at dusk', elongMore: 'the best time to see it, away from the Sun’s glare',
    moonNear: 'The Moon passes near', conj: 'Conjunction of', and: 'and', sep: 'separation', peakOf: 'Peak of the', perHour: 'meteors/h under dark skies',
    seasons: { mar: 'Equinox', jun: 'Solstice', sep: 'Equinox', dec: 'Solstice' }, seasonNames: { spring: '(spring)', summer: '(summer)', autumn: '(autumn)', winter: '(winter)' },
    launch: 'Launch', noFeed: 'Videos and launches unavailable right now.', updated: 'Updated',
    empty: 'No events for this filter.', calculating: 'Calculating sky events…', goTo: 'See in the sky', liveAt: 'Showing the sky on',
  },
};
const CT = () => CAL_TXT[S.lang];
S.calTab = 'now'; S.calFilter = 'all';
const bodyEntry = id => CATALOG.find(e => e.id === id);
const fmtDay = d => d.toLocaleDateString(S.lang, { weekday: 'short', day: 'numeric', month: 'short', ...tzOpt() });
const fmtHM = d => (d ? d.toLocaleTimeString(S.lang, { hour: '2-digit', minute: '2-digit', ...tzOpt() }) : '—');
const altAzAt = (body, date) => { const eq = A.Equator(body, date, observer, true, true); return A.Horizon(date, observer, eq.ra, eq.dec, 'normal'); };
const tryTime = f => { try { return f()?.date || null; } catch { return null; } };

// Viajar a un momento y apuntar a un objeto (desde el calendario)
function goToEvent(id, time) {
  closeModals();
  if (time) { setOffset(+time - Date.now()); updateSkyMatrix(simDate(), true); updateBodies(simDate(), true); toast(`${CT().liveAt} ${fmtDay(time)} ${fmtHM(time)} · 🕒 ${T().now}`); }
  if (S.sensor) setSensor(false);
  const e = id && bodyEntry(id);
  if (e) { openInfo(e); pointTo(e); }
}

const ytSmall = u => (u || '').replace(/\/(hq|sd|maxres)default\.jpg/, '/mqdefault.jpg'); // 320×180 en vez de 480×360
// Vídeo del canal para un evento: por tema («perseidas», «starship»…) o por astro («obj:mars»)
function topicVideo(topic) {
  if (!topic || !FEED) return null;
  if (topic.startsWith('obj:')) return relatedOf({ id: topic.slice(4) })[0] || null;
  return FEED.videosTemas?.[topic] || null;
}
function evRow({ ico, when, what, more, onClick, href, img, hl, box: thumbBox, video, cal }) {
  const el = document.createElement(href ? 'a' : onClick ? 'button' : 'div');
  el.className = 'ev' + (hl ? ' hl' : '');
  if (href) { el.href = href; el.target = '_blank'; el.rel = 'noopener'; }
  if (onClick) { el.type = 'button'; el.onclick = onClick; }
  const icoEl = () => Object.assign(document.createElement('span'), { className: 'ico' + (thumbBox || img ? ' thumb' : ''), textContent: ico || '▶' });
  if (img) { const i = document.createElement('img'); i.alt = ''; i.decoding = 'async'; i.width = 192; i.height = 108; i.src = ytSmall(img); i.onerror = () => i.replaceWith(icoEl()); el.append(i); }
  else el.append(icoEl()); // sin imagen: el icono ocupa el mismo recuadro que una miniatura (box)
  const box = document.createElement('div');
  for (const [cls, txt] of [['when', when], ['what', what], ['more', more]]) if (txt) { const d = document.createElement('div'); d.className = cls; d.textContent = txt; box.append(d); }
  if (cal) { // «📅 Añadir»: lo guarda en el calendario del móvil, con aviso previo
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vchip calchip';
    b.textContent = `📅 ${S.lang === 'en' ? 'Add to calendar' : 'Añadir al calendario'}`;
    b.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); addToCalendar(cal); };
    box.append(b);
  }
  if (video) { // «▶ Ver vídeo» del canal, sin abrir el evento
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vchip';
    b.textContent = `▶ ${S.lang === 'en' ? 'Watch video' : 'Ver vídeo'}`; b.title = video.titulo;
    b.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); track('youtube', { tipo: 'video', desde: 'evento' }); window.open(video.url, '_blank', 'noopener'); };
    box.append(b);
  }
  el.append(box);
  return el;
}

// ── Esta noche ──
function computeTonight() {
  const now = simDate(), out = { day: [], night: [] };
  const sunNow = altAzAt('Sun', now).altitude;
  // Ventana de noche: la próxima (si es de día) o la actual (si ya es de noche)
  const nightStart = sunNow > -1 ? tryTime(() => A.SearchRiseSet('Sun', observer, -1, now, 1)) : tryTime(() => A.SearchRiseSet('Sun', observer, -1, new Date(+now - 864e5), 1));
  const nightEnd = nightStart && tryTime(() => A.SearchRiseSet('Sun', observer, +1, nightStart, 1));
  const dark = nightStart && tryTime(() => A.SearchAltitude('Sun', observer, -1, nightStart, 1, -18));
  const dawn = dark && tryTime(() => A.SearchAltitude('Sun', observer, +1, dark, 1, -18));
  const dayStart = tryTime(() => A.SearchRiseSet('Sun', observer, +1, new Date(+(nightStart || now) - 864e5), 1));
  out.sun = { rise: dayStart, set: nightStart, dark, dawn, end: nightEnd };

  // Luna
  const ph = A.MoonPhase(now), illum = A.Illumination('Moon', now).phase_fraction;
  const phaseIdx = Math.round(ph / 90) % 4;
  const exact = Math.min(Math.abs(ph - phaseIdx * 90), 360 - Math.abs(ph - phaseIdx * 90)) < 12;
  const phaseName = exact ? CT().phases[phaseIdx] : (ph < 180 ? (S.lang === 'en' ? 'Waxing' : 'Creciente') : (S.lang === 'en' ? 'Waning' : 'Menguante'));
  const mRise = tryTime(() => A.SearchRiseSet('Moon', observer, +1, new Date(+(nightStart || now) - 6 * 3600e3), 1.2));
  const mSet = tryTime(() => A.SearchRiseSet('Moon', observer, -1, new Date(+(nightStart || now) - 6 * 3600e3), 1.2));
  out.moon = { name: phaseName, illum, rise: mRise, set: mSet, ph };

  // Planetas: muestreo cada 10 min durante la noche
  if (nightStart && nightEnd) {
    for (const b of BODIES.filter(b => !['sun', 'moon', 'pluto'].includes(b.id))) {
      let best = null, first = null, last = null;
      for (let t = +nightStart; t <= +nightEnd; t += 600e3) {
        const d = new Date(t), sunAlt = altAzAt('Sun', d).altitude;
        if (sunAlt > -8) continue;
        const h = altAzAt(b.body, d);
        if (h.altitude > 8) { first ??= d; last = d; if (!best || h.altitude > best.alt) best = { t: d, alt: h.altitude, az: h.azimuth }; }
      }
      if (best) {
        const mag = A.Illumination(b.body, best.t).mag;
        out.night.push({ kind: 'planet', b, best, first, last, mag });
      }
    }
  }
  // De día: Luna diurna y Venus
  if (dayStart && nightStart && dayStart < nightStart) {
    let mFirst = null, mLast = null;
    for (let t = +dayStart + 1800e3; t < +nightStart - 1800e3; t += 900e3) { const d = new Date(t); if (altAzAt('Moon', d).altitude > 10) { mFirst ??= d; mLast = d; } }
    if (mFirst && illum > 0.15) out.day.push({ kind: 'moonDay', from: mFirst, to: mLast });
    const venusMag = A.Illumination('Venus', now).mag, venusEl = A.Elongation('Venus', now).elongation;
    if (venusMag < -4.2 && venusEl > 25) out.day.push({ kind: 'venusDay' });
  }
  out.day.push({ kind: 'sunSpots' });
  // ISS, lluvias y constelaciones
  out.iss = ISS.status === 'ok' && nightStart ? issPasses().filter(p => p.visible && p.start < new Date(+nightEnd + 3600e3) && p.end > new Date(+nightStart - 3600e3)).slice(0, 4) : null;
  out.shower = showerStatus(now);
  const tC = new Date(+(dark || nightStart || now) + 2 * 3600e3);
  out.constTime = tC;
  out.consts = DATA.cons.map(con => {
    const c = con.center, ra = ((Math.atan2(c.x, c.z) * R2D + 360) % 360) / 15, dec = Math.asin(c.y) * R2D;
    return { con, alt: A.Horizon(tC, observer, ra, dec).altitude };
  }).filter(x => x.alt > 40 && x.con.art).sort((a, b) => b.alt - a.alt).slice(0, 6);
  return out;
}
// ───────────── Añadir al calendario (archivo .ics estándar: iPhone, Android y ordenador) ─────────────
// El aviso lo da el calendario del propio móvil: alertas sin necesidad de servidor.
// Enlace que abre la app justo en lo guardado: ese astro/satélite, a esa hora y desde ese lugar
function deepLink(objId, time) {
  const u = new URL(location.href.split('?')[0]);
  u.searchParams.set('lat', S.place.lat.toFixed(4)); u.searchParams.set('lon', S.place.lon.toFixed(4)); u.searchParams.set('name', S.place.name);
  if (S.place.tz) u.searchParams.set('tz', S.place.tz);
  if (objId) u.searchParams.set('obj', objId);
  if (time) u.searchParams.set('t', new Date(time).toISOString());
  u.searchParams.set('lang', S.lang);
  return u.toString();
}
function addToCalendar({ title, start, end, desc = '', alarm = 15, link }) {
  track('calendario', { evento: title.slice(0, 40) });
  link ||= deepLink(null, start);
  const ics = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = t => String(t).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DarwinCaos//Planetarium//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:${+start}-${Math.random().toString(36).slice(2)}@planetario-darwincaos`, `DTSTAMP:${ics(new Date())}`, `DTSTART:${ics(start)}`, `DTEND:${ics(end || new Date(+start + 30 * 60e3))}`,
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(`${desc}${desc ? '\n\n' : ''}${S.lang === 'en' ? 'See it in Planetarium by DarwinCaos' : 'Míralo en Planetarium by DarwinCaos'}: ${link}`)}`, `URL:${link}`, `LOCATION:${esc(S.place.name)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, `TRIGGER:-PT${alarm}M`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  if (isIOS) { location.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body); return; } // Safari abre «Añadir al calendario»
  if (/Android/i.test(navigator.userAgent)) { // Android no abre los .ics: lo mandamos a Google Calendar (app o web), con el evento ya relleno
    const g = new URL('https://calendar.google.com/calendar/render');
    g.searchParams.set('action', 'TEMPLATE'); g.searchParams.set('text', title);
    g.searchParams.set('dates', `${ics(start)}/${ics(end || new Date(+start + 30 * 60e3))}`);
    g.searchParams.set('details', `${desc}${desc ? '\n\n' : ''}${S.lang === 'en' ? 'See it in Planetarium by DarwinCaos' : 'Míralo en Planetarium by DarwinCaos'}: ${link}`);
    g.searchParams.set('location', S.place.name);
    window.open(g.toString(), '_blank', 'noopener');
    toast(S.lang === 'en' ? 'Tap "Save" in Google Calendar' : 'Pulsa «Guardar» en Google Calendar');
    return;
  }
  const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${title.replace(/[^\p{L}\p{N} ]+/gu, '').trim().slice(0, 40) || 'evento'}.ics` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 15000);
  toast(S.lang === 'en' ? 'Open the downloaded file to add it to your calendar' : 'Abre el archivo descargado para añadirlo a tu calendario');
}

// ───────────── «¿Se verá esta noche?»: previsión de nubes (Open-Meteo, gratis) + Luna + oscuridad ─────────────
const WX = { key: '', hourly: null, at: 0 };
async function loadWeather() {
  const key = `${S.place.lat.toFixed(2)},${S.place.lon.toFixed(2)}`;
  if (WX.key === key && WX.hourly && Date.now() - WX.at < 3600e3) return WX.hourly;
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${S.place.lat.toFixed(3)}&longitude=${S.place.lon.toFixed(3)}&hourly=cloud_cover,precipitation_probability&forecast_days=7&timezone=GMT`);
  if (!r.ok) throw new Error(r.status);
  const j = await r.json();
  Object.assign(WX, { key, hourly: j.hourly, at: Date.now() });
  return j.hourly;
}
function nightForecast(hourly, n) {
  const from = n.sun.set, to = n.sun.end;
  if (!from || !to) return null;
  const hours = [];
  hourly.time.forEach((t, i) => {
    const d = new Date(t + 'Z');
    if (d < new Date(+from - 1800e3) || d > to) return;
    const moonAlt = altAzAt('Moon', d).altitude, sunAlt = altAzAt('Sun', d).altitude;
    hours.push({ d, cloud: hourly.cloud_cover[i], rain: hourly.precipitation_probability?.[i] ?? 0, moonUp: moonAlt > 0, dark: sunAlt < -12 });
  });
  if (hours.length < 3) return null; // fecha fuera de la previsión
  const dark = hours.filter(h => h.dark), pool = dark.length ? dark : hours;
  const good = h => h.cloud <= 30 && h.rain < 30;
  const nGood = pool.filter(good).length, avg = pool.reduce((a, h) => a + h.cloud, 0) / pool.length;
  // Mejor tramo: la racha más larga de horas despejadas (y, a igualdad, sin Luna)
  let best = null, cur = null;
  for (const h of pool) {
    if (good(h)) { cur ||= { from: h.d, to: h.d, n: 0, moon: 0 }; cur.to = h.d; cur.n++; cur.moon += h.moonUp ? 1 : 0; if (!best || cur.n > best.n || (cur.n === best.n && cur.moon < best.moon)) best = { ...cur }; }
    else cur = null;
  }
  const level = nGood / pool.length >= 0.7 ? 'good' : nGood >= 2 ? 'mixed' : 'bad';
  return { hours, level, avg, best, rainy: pool.some(h => h.rain >= 50) };
}
function renderWeather(card, n) {
  const en = S.lang === 'en';
  card.replaceChildren(Object.assign(document.createElement('p'), { className: 'note', textContent: en ? 'Checking the cloud forecast…' : 'Consultando la previsión de nubes…' }));
  loadWeather().then(hourly => {
    const f = nightForecast(hourly, n);
    card.replaceChildren();
    if (!f) { card.append(Object.assign(document.createElement('p'), { className: 'note', textContent: en ? 'No cloud forecast for this date (only the next 7 days).' : 'No hay previsión de nubes para esta fecha (solo los próximos 7 días).' })); return; }
    const moonIllum = n.moon.illum, moonTxt = moonIllum > 0.5 ? (en ? `a bright Moon (${fmtNum(moonIllum * 100)} %) will wash out faint stars while it is up` : `la Luna (${fmtNum(moonIllum * 100)} %) aclarará el cielo mientras esté arriba`) : (en ? 'little moonlight' : 'apenas habrá luz de Luna');
    const head = { good: en ? '🟢 Good night for stargazing' : '🟢 Buena noche para observar', mixed: en ? '🟡 Some clear spells' : '🟡 Habrá claros', bad: f.rainy ? (en ? '🔴 Rain likely' : '🔴 Probable lluvia') : (en ? '🔴 Cloudy night' : '🔴 Noche nublada') }[f.level];
    const h = document.createElement('div'); h.className = 'wxHead'; h.textContent = head;
    const sub = document.createElement('p'); sub.className = 'note';
    sub.textContent = (f.best ? (en ? `Best time: ${fmtHM(f.best.from)}–${fmtHM(new Date(+f.best.to + 3600e3))}` : `Mejor momento: ${fmtHM(f.best.from)}–${fmtHM(new Date(+f.best.to + 3600e3))}`) + (f.best.moon === 0 ? (en ? ' (no Moon)' : ' (sin Luna)') : '') + ' · ' : '')
      + (en ? `clouds ${fmtNum(f.avg)} % on average · ${moonTxt}.` : `nubes ${fmtNum(f.avg)} % de media · ${moonTxt}.`);
    // Hora a hora con iconos que se entienden solos: ✨ despejado · ⛅ algunas nubes · ☁️ cubierto · 🌧️ lluvia; 🌙 = Luna en el cielo
    const lab = document.createElement('div'); lab.className = 'mini'; lab.textContent = en ? 'Hour by hour tonight' : 'Hora a hora esta noche';
    const strip = document.createElement('div'); strip.className = 'wxStrip';
    f.hours.forEach(x => {
      const kind = x.rain >= 50 ? 'r' : x.cloud <= 30 ? 'g' : x.cloud <= 65 ? 'm' : 'b';
      const c = document.createElement('div'); c.className = 'wxH ' + kind;
      c.title = `${fmtHM(x.d)} · ${en ? 'clouds' : 'nubes'} ${x.cloud} %`;
      c.innerHTML = `<i>${x.moonUp ? '🌙' : ''}</i><b>${{ g: '✨', m: '⛅', b: '☁️', r: '🌧️' }[kind]}</b><small>${fmtHM(x.d).slice(0, 2)}h</small>`;
      strip.append(c);
    });
    const legend = document.createElement('p'); legend.className = 'note wxLegend';
    legend.textContent = en ? '✨ clear · ⛅ some clouds · ☁️ overcast · 🌧️ rain · 🌙 Moon up (brightens the sky) — forecast: Open-Meteo'
      : '✨ despejado · ⛅ algunas nubes · ☁️ cubierto · 🌧️ lluvia · 🌙 Luna en el cielo (aclara el cielo) — previsión: Open-Meteo';
    card.append(h, sub, lab, strip, legend);
  }).catch(() => { card.replaceChildren(Object.assign(document.createElement('p'), { className: 'note', textContent: en ? 'Cloud forecast unavailable (no connection?).' : 'Previsión de nubes no disponible (¿sin conexión?).' })); });
}

function renderTonight(box) {
  const t = T(), c = CT(), n = computeTonight();
  const head = document.createElement('div'); head.className = 'sunbar';
  for (const [k, v] of [[c.sunset, fmtHM(n.sun.set)], [c.dark, fmtHM(n.sun.dark)], [c.sunrise, fmtHM(n.sun.end)]]) {
    const d = document.createElement('div'); d.className = 'stat';
    const sm = document.createElement('small'); sm.textContent = k; const b = document.createElement('b'); b.textContent = v; d.append(sm, b); head.append(d);
  }
  box.append(section('🌙 ' + c.night + ' · ' + S.place.name), head);
  // ¿Se verá esta noche?
  const wx = document.createElement('div'); wx.className = 'wxCard';
  box.append(section(S.lang === 'en' ? '🌤️ Will it be clear tonight?' : '🌤️ ¿Se verá esta noche?'), wx);
  renderWeather(wx, n);
  track('esta-noche');
  // Luna
  const moonE = bodyEntry('moon');
  box.append(evRow({ ico: n.moon.ph < 180 ? '🌒' : '🌘', what: `${n.moon.name} · ${fmtNum(n.moon.illum * 100)} % ${c.lit}`,
    more: `${c.moonRise} ${fmtHM(n.moon.rise)} · ${c.moonSet} ${fmtHM(n.moon.set)}`, onClick: () => goToEvent('moon', n.moon.rise && n.moon.rise > simDate() ? new Date(+n.moon.rise + 3600e3) : null) }));
  // Planetas
  box.append(section('🪐 ' + c.planetsNight));
  if (!n.night.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = c.noPlanets; box.append(p); }
  n.night.sort((a, b) => a.mag - b.mag).forEach(({ b, best, first, last, mag }) => {
    const aid = mag > 6 ? ` · ${c.telescope}` : mag > 5 ? ` · ${c.binoculars}` : '';
    box.append(evRow({ ico: '🪐', what: bodyName(b), when: +last - +first < 1800e3 ? `${S.lang === 'en' ? 'around' : 'hacia las'} ${fmtHM(best.t)}` : `${c.from} ${fmtHM(first)} ${c.to} ${fmtHM(last)}`,
      more: `${c.best} ${fmtHM(best.t)} · ${c.towards} ${azName(best.az)} · ${c.high} ${fmtNum(best.alt)}° · mag ${fmtNum(mag, 1)}${aid}`, onClick: () => goToEvent(b.id, best.t) }));
  });
  // ISS
  box.append(section('🛰️ ' + c.issNight));
  if (n.iss === null) { const p = document.createElement('p'); p.className = 'note'; p.textContent = ISS.status === 'loading' ? t.issLoading : t.issOffline; box.append(p); }
  else if (!n.iss.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = c.noIss; box.append(p); }
  else n.iss.forEach(p => box.append(evRow({ ico: '🛰️', what: `${fmtHM(p.start)} → ${fmtHM(p.end)}`, more: `${c.high} ${fmtNum(p.maxAlt)}° ${c.towards} ${azName(p.maxAz)}`, onClick: () => goToEvent('iss', p.maxTime),
    cal: { title: S.lang === 'en' ? '🛰️ ISS visible' : '🛰️ La ISS pasa sobre ti', start: p.start, end: p.end, desc: `${c.high} ${fmtNum(p.maxAlt)}° ${c.towards} ${azName(p.maxAz)} (${fmtHM(p.maxTime)})`, alarm: 10, link: deepLink('iss', p.maxTime) } })));
  // Lluvias
  const sh = n.shower, shName = s => (S.lang === 'en' ? s.en : s.es);
  box.append(section('☄️ ' + c.meteorsNight));
  box.append(evRow({ ico: '☄️', what: sh.active && sh.active.zhrNow > 2 ? `${shName(sh.active.sh)} · ~${fmtNum(sh.active.zhrNow)}/h` : t.sporadic,
    more: sh.next ? `${t.nextShower}: ${shName(sh.next.sh)} · ${fmtDay(sh.next.peak)}` : '' }));
  // Constelaciones
  if (n.consts.length) {
    box.append(section(`⭐ ${c.constNight} ${fmtHM(n.constTime)}`));
    const chips = document.createElement('div'); chips.className = 'chips';
    n.consts.forEach(({ con }) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = S.lang === 'en' ? con.en : con.es; b.onclick = () => goToEvent('c:' + con.id, n.constTime); chips.append(b); });
    box.append(chips);
  }
  // De día
  box.append(section('☀️ ' + c.day + ` · ${c.sunrise} ${fmtHM(n.sun.rise)} · ${c.sunset} ${fmtHM(n.sun.set)}`));
  n.day.forEach(d => {
    if (d.kind === 'moonDay') box.append(evRow({ ico: '🌗', what: c.moonDay, more: `${c.from} ${fmtHM(d.from)} ${c.to} ${fmtHM(d.to)}`, onClick: () => goToEvent('moon', d.from) }));
    if (d.kind === 'venusDay') box.append(evRow({ ico: '✨', what: 'Venus', more: c.venusDay, onClick: () => goToEvent('venus', null) }));
    if (d.kind === 'sunSpots') box.append(evRow({ ico: '☀️', what: bodyName(BODIES[0]), more: c.sunSpots }));
  });
}

// ── Eventos ──
// El cálculo es pesado (≈1 s en móvil): se hace por trozos, cediendo el control al navegador
// para que la ventana nunca se congele, se guarda en caché (memoria + localStorage) y se adelanta en segundo plano.
const EV_STORE = 'dc_eventos_cache_v3', EV_DAYS = 61; // dos meses vista
let eventsCache = { key: '', items: null }, eventsJob = null;
function eventsKey() { const d = new Date(simDate()); d.setHours(0, 0, 0, 0); return `${S.place.lat.toFixed(2)},${S.place.lon.toFixed(2)},${d.toDateString()},${S.lang}`; }
function eventsReady() { return eventsCache.key === eventsKey() ? eventsCache.items : null; }
function loadEventsStore(key) {
  try {
    const st = JSON.parse(localStorage.getItem(EV_STORE) || 'null');
    if (!st || st.key !== key) return null;
    return st.items.map(e => ({ ...e, date: new Date(e.date), action: e.action ? { ...e.action, time: e.action.time ? new Date(e.action.time) : null } : null }));
  } catch { return null; }
}
function getSkyEvents() { // promesa con los eventos; reutiliza el cálculo en curso
  const key = eventsKey();
  if (eventsCache.key === key) return Promise.resolve(eventsCache.items);
  const stored = loadEventsStore(key);
  if (stored) { eventsCache = { key, items: stored }; return Promise.resolve(stored); }
  if (eventsJob?.key === key) return eventsJob.promise;
  const job = { key };
  eventsJob = job; // se registra ANTES de empezar: un cálculo viejo se cancela, el nuevo nunca
  const promise = job.promise = computeSkyEvents(job).then(items => {
    if (eventsJob === job) eventsJob = null;
    eventsCache = { key, items };
    try { localStorage.setItem(EV_STORE, JSON.stringify({ key, items })); } catch { }
    return items;
  }, err => { if (eventsJob === job) eventsJob = null; throw err; });
  return promise;
}
async function computeSkyEvents(job) {
  let slice = performance.now();
  const breathe = async () => { if (performance.now() - slice > 8) { await new Promise(r => setTimeout(r, 0)); slice = performance.now(); } if (eventsJob !== job) throw new Error('cancelado'); };
  const start = new Date(simDate()); start.setHours(0, 0, 0, 0);
  const c = CT(), end = new Date(+start + EV_DAYS * 864e5), far = end, items = [];
  const push = (date, ico, what, more, action, hl, topic) => { if (date >= start && date <= far) items.push({ date, cat: 'sky', ico, what, more, action, hl, topic }); };
  const pname = id => bodyName(BODIES.find(b => b.id === id));
  try { // Fases de la Luna y superlunas
    let q = A.SearchMoonQuarter(start);
    while (q.time.date < end) {
      let what = c.phases[q.quarter], hl = false;
      if (q.quarter === 2) { const v = A.GeoMoon(q.time), km = Math.hypot(v.x, v.y, v.z) * 149597870.7; if (km < 360000) { what = `${c.supermoon} · ${what}`; hl = true; } }
      push(q.time.date, ['🌑', '🌓', '🌕', '🌗'][q.quarter], what, '', { id: 'moon', time: q.time.date }, hl, hl ? 'superluna' : null);
      q = A.NextMoonQuarter(q);
    }
  } catch { }
  await breathe();
  try { // Eclipses lunares (hasta 400 días)
    let e = A.SearchLunarEclipse(start);
    while (e.peak.date < far) {
      const alt = altAzAt('Moon', e.peak.date).altitude;
      push(e.peak.date, '🌘', `${c.eclipseL} ${c.kinds[e.kind] || e.kind}`, alt > 0 ? c.visibleHere : c.notVisibleHere, { id: 'moon', time: e.peak.date }, alt > 0, 'eclipse-lunar');
      e = A.NextLunarEclipse(e.peak);
    }
  } catch { }
  await breathe();
  try { // Eclipses solares visibles desde aquí (hasta 400 días)
    let e = A.SearchLocalSolarEclipse(start, observer);
    while (e.peak.time.date < far) {
      push(e.peak.time.date, '🌞', `${c.eclipseS} ${c.kinds[e.kind] || e.kind}`, `${c.visibleHere} · ${fmtNum(e.obscuration * 100)} % ${c.covered}`, { id: 'sun', time: e.peak.time.date }, true, 'eclipse-solar');
      e = A.NextLocalSolarEclipse(e.peak.time, observer);
    }
  } catch { }
  for (const id of ['mars', 'jupiter', 'saturn', 'uranus', 'neptune']) { // Oposiciones (hasta 400 días)
    const b = BODIES.find(x => x.id === id);
    const tt = tryTime(() => A.SearchRelativeLongitude(b.body, 0, start));
    if (tt) push(tt, '🪐', `${c.opposition} ${pname(id)}`, c.oppMore, { id, time: new Date(+tt) }, id !== 'neptune' && id !== 'uranus', 'obj:' + id);
  }
  for (const id of ['mercury', 'venus']) { // Máximas elongaciones
    let t0 = start;
    for (let k = 0; k < 4; k++) {
      try {
        const e = A.SearchMaxElongation(BODIES.find(x => x.id === id).body, t0);
        if (e.time.date > end) break;
        push(e.time.date, '✨', `${c.elong} ${pname(id)} (${fmtNum(e.elongation)}°)`, `${e.visibility === 'morning' ? c.morning : c.evening} · ${c.elongMore}`, { id, time: e.time.date });
        t0 = new Date(+e.time.date + 10 * 864e5);
      } catch { break; }
    }
  }
  // Conjunciones: Luna con planetas y estrellas brillantes; planetas entre sí
  const targets = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'].map(id => ({ id, body: BODIES.find(b => b.id === id).body, name: pname(id) }));
  const stars = ['Regulus', 'Spica', 'Antares', 'Aldebaran'].map(en => { const n = DATA.names.find(x => x[2] === en); if (!n) return null; const [ra, dec] = DATA.stars[n[0]]; const a = ra * 15 * D2R, d = dec * D2R; return { id: 's:' + en, vec: { x: Math.cos(d) * Math.cos(a), y: Math.cos(d) * Math.sin(a), z: Math.sin(d) }, name: S.lang === 'en' ? n[2] : n[1] }; }).filter(Boolean);
  const pairs = [];
  for (const tg of targets) pairs.push({ a: 'Moon', b: tg, thr: 3.5, moon: true });
  for (const st of stars) pairs.push({ a: 'Moon', b: st, thr: 1.5, moon: true });
  for (let i = 0; i < targets.length; i++) for (let j = i + 1; j < targets.length; j++) pairs.push({ a: targets[i], b: targets[j], thr: 2.2 });
  // Cada astro se calcula una sola vez por paso (antes se repetía en cada pareja: 5 veces más lento)
  const vecOf = (x, t, memo) => { const k = x === 'Moon' ? 'Moon' : x.id; if (!memo[k]) memo[k] = x === 'Moon' ? A.GeoVector('Moon', t, false) : x.vec ? new A.Vector(x.vec.x, x.vec.y, x.vec.z, t) : A.GeoVector(x.body, t, false); return memo[k]; };
  const hist = pairs.map(() => []);
  for (let t = +start; t <= +end; t += 3 * 3600e3) {
    await breathe();
    const tm = A.MakeTime(new Date(t)), sun = A.GeoVector('Sun', tm, false), memo = {};
    pairs.forEach((p, i) => {
      const va = vecOf(p.a, tm, memo), vb = vecOf(p.b, tm, memo), sep = A.AngleBetween(va, vb);
      const h = hist[i]; h.push([t, sep]); if (h.length > 3) h.shift();
      if (h.length === 3 && h[1][1] < h[0][1] && h[1][1] <= h[2][1] && h[1][1] < p.thr) {
        const when = new Date(h[1][0]), elong = A.AngleBetween(sun, vb);
        if (elong < 15) return; // demasiado cerca del Sol para verse
        const focus = p.moon ? p.b.id : p.a.id;
        const what = p.moon ? `${c.moonNear} ${p.b.name}` : `${c.conj} ${p.a.name} ${c.and} ${p.b.name}`;
        push(when, p.moon ? '🌙' : '🪐', what, `${c.sep} ${fmtNum(h[1][1], 1)}°`, { id: focus, time: when }, !p.moon && h[1][1] < 1, p.moon ? null : 'conjuncion');
      }
    });
  }
  for (const sh of SHOWERS) for (const y of [start.getFullYear(), start.getFullYear() + 1]) { // Lluvias de meteoros
    const peak = new Date(Date.UTC(y, sh.peak[0] - 1, sh.peak[1], 22));
    if (peak >= start && peak <= end) push(peak, '☄️', `${c.peakOf} ${S.lang === 'en' ? sh.en : sh.es}`, `~${sh.zhr} ${c.perHour}`, { time: peak }, sh.zhr >= 100, fold(sh.es).replace(/\s+/g, '-'));
  }
  const south = S.place.lat < 0; // Estaciones según el hemisferio
  for (const y of [start.getFullYear(), start.getFullYear() + 1]) {
    try {
      const s = A.Seasons(y);
      [['mar', s.mar_equinox, south ? 'autumn' : 'spring'], ['jun', s.jun_solstice, south ? 'winter' : 'summer'], ['sep', s.sep_equinox, south ? 'spring' : 'autumn'], ['dec', s.dec_solstice, south ? 'summer' : 'winter']]
        .forEach(([k, tt, season]) => { if (tt.date <= end) push(tt.date, k === 'jun' || k === 'dec' ? '☀️' : '🌍', `${c.seasons[k]} ${c.seasonNames[season]}`, '', null); });
    } catch { }
  }
  items.sort((a, b) => a.date - b.date);
  return items;
}
function feedEvents() {
  if (!FEED) return [];
  const now = simDate(), items = [];
  for (const l of FEED.lanzamientos || []) { if (l.relevante === false) continue; /* solo los relevantes */ const d = new Date(l.fecha); if (d > new Date(+now - 864e5) && d < new Date(+now + 45 * 864e5)) items.push({ date: d, cat: 'launch', ico: '🚀', topic: l.tema || null, what: l.nombre, more: [l.proveedor, l.lugar].filter(Boolean).join(' · '), href: l.enlace || null }); }
  return items;
}
// La pestaña Eventos se construye UNA vez (con todo) y se guarda; los filtros solo muestran u ocultan
// elementos, sin rehacer la lista ni recargar imágenes: así responden al instante en el iPhone.
let evDom = { key: '', el: null };
function applyEvFilter(wrap) {
  const f = S.calFilter;
  wrap.querySelectorAll('.chips .chip').forEach(b => b.classList.toggle('on', b.dataset.f === f));
  let any = false;
  wrap.querySelectorAll('.evgrp').forEach(g => {
    let vis;
    if (g.dataset.cat) vis = f === 'all' || f === g.dataset.cat;
    else { vis = false; g.querySelectorAll('[data-cat]').forEach(r => { const on = f === 'all' || f === r.dataset.cat; r.hidden = !on; vis ||= on; }); }
    g.hidden = !vis; any ||= vis;
  });
  const calc = wrap.querySelector('.calc');
  if (calc) calc.hidden = !(f === 'all' || f === 'sky');
  wrap.querySelector('.evempty').hidden = any || (calc && !calc.hidden);
}
function buildEvents(sky) {
  const c = CT(), wrap = document.createElement('div');
  wrap.className = 'evwrap';
  const grp = cat => { const g = document.createElement('div'); g.className = 'evgrp'; if (cat) g.dataset.cat = cat; wrap.append(g); return g; };
  // Filtros
  const chips = document.createElement('div'); chips.className = 'chips';
  Object.entries(c.filters).forEach(([k, label]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.f = k; b.textContent = label;
    b.onclick = () => { S.calFilter = k; applyEvFilter(wrap); $('calBody').scrollTop = 0; };
    chips.append(b);
  });
  wrap.append(chips);
  // Vídeos de la última semana
  const week = (FEED?.videos || []).filter(v => Date.parse(v.fecha) > Date.now() - 7 * 864e5);
  if (week.length) {
    const g = grp('video'); g.append(section(`${c.newVideos} · ${c.thisWeek}`));
    week.forEach(v => g.append(evRow({ img: v.miniatura, when: fmtDay(new Date(v.fecha)), what: v.titulo, href: v.url })));
  }
  // Últimas noticias: primero las tuyas (manuales), luego las automáticas relevantes
  const now = simDate();
  const mine = (FEED?.manuales || []).filter(m => { const d = new Date(m.fecha); return !isNaN(d) && d > new Date(+now - 7 * 864e5); }).sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  const auto = FEED?.noticiasPorIdioma?.[S.lang] || (FEED?.noticias || []).filter(n => !n.idioma || n.idioma === S.lang);
  if (mine.length || auto.length) {
    const g = grp('news'); g.append(section(c.latestNews));
    mine.forEach(m => g.append(evRow({ box: true, ico: '📌', when: `${fmtDay(new Date(m.fecha))} · DarwinCaos`, what: m.titulo, more: m.descripcion || '', href: m.enlace || null, hl: true })));
    auto.forEach(n => g.append(evRow({ box: true, img: n.mini || null, /* solo miniaturas ligeras: las originales pesan MB y bloqueaban el iPhone */ ico: '📰', when: `${fmtDay(new Date(n.fecha))} · ${n.fuente}${n.idioma === 'en' ? ' · EN' : ''}`, what: n.titulo, more: (n.resumen || '').slice(0, 140) + ((n.resumen || '').length > 140 ? '…' : ''), href: n.url })));
  }
  // Cielo y lanzamientos, por meses
  if (!sky) { const p = document.createElement('p'); p.className = 'note calc'; p.textContent = c.calculating; wrap.append(p); }
  const all = [...(sky || []), ...feedEvents()].sort((a, b) => a.date - b.date);
  let month = '', g = null;
  all.forEach(e => {
    const m = e.date.toLocaleDateString(S.lang, { month: 'long', year: 'numeric', ...tzOpt() });
    if (m !== month) { month = m; g = grp(null); g.append(section('📅 ' + m)); }
    const onClick = e.action ? () => goToEvent(e.action.id, e.action.time) : null;
    const row = evRow({ ico: e.ico, when: `${fmtDay(e.date)} · ${fmtHM(e.date)}`, what: e.what, more: e.more, onClick: e.href ? null : onClick, href: e.href, hl: e.hl, video: topicVideo(e.topic),
      cal: e.date > Date.now() ? { title: `${e.ico} ${e.what}`, start: e.date, end: new Date(+e.date + 3600e3), desc: e.more || '', alarm: e.cat === 'launch' ? 30 : 60, link: deepLink(e.action?.id || null, e.action?.time || e.date) } : null });
    row.dataset.cat = e.cat; g.append(row);
  });
  const empty = document.createElement('p'); empty.className = 'note evempty'; empty.textContent = FEED ? c.empty : c.noFeed; wrap.append(empty);
  if (FEED?.actualizado) { const p = document.createElement('p'); p.className = 'note'; p.textContent = `${c.updated}: ${new Date(FEED.actualizado).toLocaleString(S.lang, { dateStyle: 'short', timeStyle: 'short' })}`; wrap.append(p); }
  else if (!FEED) { const p = document.createElement('p'); p.className = 'note'; p.textContent = c.noFeed; wrap.append(p); }
  return wrap;
}
function renderEvents(box) {
  const sky = eventsReady(), key = `${eventsKey()}|${FEED?.actualizado || ''}|${!!sky}`;
  if (evDom.key !== key) evDom = { key, el: buildEvents(sky) };
  applyEvFilter(evDom.el);
  box.append(evDom.el);
  if (!sky) { // aún calculando: el resto ya se ve; los eventos del cielo se añaden al terminar
    const gen = calGen, again = () => gen === calGen && $('modalCal').classList.contains('open');
    const calc = evDom.el.querySelector('.calc');
    const run = tries => getSkyEvents().then(() => { if (again()) renderCal(true); })
      .catch(err => { if (!again()) return; if (/cancelado/.test(err.message) && tries < 3) run(tries + 1); else if (calc) calc.textContent = '⚠️ ' + err.message; });
    run(0);
  }
}
let calGen = 0;
function renderCal(keepScroll = false) {
  const box = $('calBody'), gen = ++calGen, top = box.scrollTop;
  box.replaceChildren();
  $('tabNow').classList.toggle('on', S.calTab === 'now');
  $('tabTonight').classList.toggle('on', S.calTab === 'tonight');
  $('tabEvents').classList.toggle('on', S.calTab === 'events');
  $('tabSocio')?.classList.toggle('on', S.calTab === 'socio');
  if (S.calTab === 'socio') { renderSocioAgenda(box); return; }
  if (S.calTab === 'events') { // ya construida o rápida de construir: sin esperas
    try { renderEvents(box); } catch (err) { console.error(err); const p = document.createElement('p'); p.className = 'note'; p.textContent = '⚠️ ' + err.message; box.append(p); }
    box.scrollTop = keepScroll ? top : 0;
    return;
  }
  const wait = document.createElement('p'); wait.className = 'note'; wait.textContent = S.lang === 'en' ? 'Calculating…' : 'Calculando…';
  box.append(wait);
  setTimeout(() => { // dejamos que se pinte «Calculando…» antes del cálculo
    if (gen !== calGen || !$('modalCal').classList.contains('open')) return; // cambiaste de pestaña o cerraste
    box.replaceChildren();
    try { S.calTab === 'now' ? renderSkyList('', box) : S.calTab === 'tonight' ? renderTonight(box) : renderEvents(box); }
    catch (err) { console.error(err); const p = document.createElement('p'); p.className = 'note'; p.textContent = '⚠️ ' + err.message; box.append(p); }
    box.scrollTop = keepScroll ? top : 0;
  }, 30);
}
$('tabNow').onclick = () => { S.calTab = 'now'; renderCal(); };
$('tabTonight').onclick = () => { S.calTab = 'tonight'; renderCal(); };
$('tabEvents').onclick = () => { S.calTab = 'events'; renderCal(); };

// Agenda propia del socio (la lee el robot de su web cada hora → data/socios/<id>-agenda.json)
const socioData = {};
function loadSocio(key) { // la copia de producción está siempre al día (la actualiza el robot); si no, la local
  if (socioData[key]) return Promise.resolve(socioData[key]);
  const url = SOCIO[key], abs = `https://darwincaos.com/${url}`;
  const get = u => fetch(`${u}?t=${Math.floor(Date.now() / 600000)}`).then(r => (r.ok ? r.json() : Promise.reject(r.status)));
  return get(abs).catch(() => get(url)).then(j => (socioData[key] = j)).catch(() => null);
}
const loadSocioAgenda = () => loadSocio('agenda');
function renderSocioAgenda(box) {
  const en = S.lang === 'en', head = document.createElement('div'); head.className = 'socio-head';
  head.innerHTML = `<img src="${SOCIO.logo}" alt="" /><div><b>${SOCIO.nombre}</b><span>${en ? 'Activities at the observatory' : 'Actividades en el observatorio'}</span></div>`;
  box.append(head);
  const wait = document.createElement('p'); wait.className = 'note'; wait.textContent = en ? 'Loading…' : 'Cargando…'; box.append(wait);
  loadSocioAgenda().then(j => {
    if (S.calTab !== 'socio') return;
    wait.remove();
    const now = Date.now(), evs = (j?.eventos || []).filter(e => e.fin * 1000 > now).sort((a, b) => a.inicio - b.inicio);
    if (!evs.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = en ? 'No activities announced yet.' : 'Aún no hay actividades anunciadas.'; box.append(p); }
    const fmt = t => new Date(t * 1000).toLocaleString(en ? 'en-GB' : 'es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: SOCIO.lugar.tz });
    for (const e of evs) {
      const row = evRow({ ico: '🔭', img: e.imagen, when: fmt(e.inicio), what: e.titulo, more: [e.aviso, e.lugar].filter(Boolean).join(' · '), href: e.url,
        cal: { title: e.titulo, start: new Date(e.inicio * 1000), end: new Date(e.fin * 1000), desc: e.resumen || '', alarm: 60, link: e.url } });
      row.addEventListener('click', () => track('socio-agenda', { evento: e.titulo.slice(0, 40) }));
      box.append(row);
    }
    const more = document.createElement('a'); more.className = 'socio-more'; more.href = SOCIO.agendaWeb; more.target = '_blank'; more.rel = 'noopener';
    more.textContent = en ? `Full agenda and bookings at ${SOCIO.nombre} ↗` : `Agenda completa y reservas en ${SOCIO.nombre} ↗`;
    box.append(more);
    renderSocioVideos(box);
  });
}
// Apartado «▶ Vídeos de AstroHita» (solo en su pestaña: en las fichas de los astros salen solo los vídeos de DarwinCaos)
const SOCIO_TEMA = { sun: ['☀️ Sol', '☀️ Sun'], moon: ['🌙 Luna', '🌙 Moon'], mercury: ['Mercurio', 'Mercury'], venus: ['Venus', 'Venus'], mars: ['Marte', 'Mars'],
  jupiter: ['Júpiter', 'Jupiter'], saturn: ['Saturno', 'Saturn'], uranus: ['Urano', 'Uranus'], neptune: ['Neptuno', 'Neptune'] };
function renderSocioVideos(box) {
  const en = S.lang === 'en', wrap = document.createElement('div'); wrap.className = 'socio-videos'; box.append(wrap);
  loadSocio('videos').then(j => {
    const vs = j?.videos || [];
    if (!vs.length || S.calTab !== 'socio') return;
    wrap.append(section(en ? `▶ ${SOCIO.nombre} videos` : `▶ Vídeos de ${SOCIO.nombre}`));
    const fmt = f => new Date(f + 'T12:00:00Z').toLocaleDateString(en ? 'en-GB' : 'es-ES', { month: 'short', year: 'numeric' });
    const add = v => {
      const url = `https://www.youtube.com/watch?v=${v.id}`;
      const temas = (v.temas || []).map(t => SOCIO_TEMA[t]?.[en ? 1 : 0]).filter(Boolean).join(' · ');
      const row = evRow({ img: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, when: [fmt(v.fecha), temas].filter(Boolean).join(' · '), what: v.titulo, href: url });
      row.addEventListener('click', () => track('socio-video', { video: v.id }));
      wrap.append(row);
    };
    vs.slice(0, 8).forEach(add);
    if (vs.length > 8) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'socio-more';
      b.textContent = en ? `See all ${vs.length} videos` : `Ver los ${vs.length} vídeos`;
      b.onclick = () => { b.remove(); vs.slice(8).forEach(add); wrap.append(chan); };
      wrap.append(b);
    }
    const chan = document.createElement('a'); chan.className = 'socio-more'; chan.href = SOCIO.canal; chan.target = '_blank'; chan.rel = 'noopener';
    chan.textContent = en ? `${SOCIO.nombre} YouTube channel ↗` : `Canal de YouTube de ${SOCIO.nombre} ↗`;
    if (vs.length <= 8) wrap.append(chan);
  });
}
if (SOCIO) {
  // Pestaña en el calendario
  const t = document.createElement('button'); t.id = 'tabSocio'; t.className = 'tab'; t.type = 'button'; t.textContent = '🔭 AstroHita';
  t.onclick = () => { S.calTab = 'socio'; renderCal(); };
  $('tabEvents').after(t);
  // Su logo en la brújula: el logo queda fijo y una marca roja en el borde sigue señalando el Norte
  const c = $('compass'); c.classList.add('socio');
  const img = Object.assign(document.createElement('img'), { src: SOCIO.logo, alt: SOCIO.nombre, className: 'socio-logo' });
  c.prepend(img);
  $('compassNeedle').innerHTML = '<polygon points="24,0.5 28,7.5 20,7.5" fill="#ef4444"/>';
  // Pantalla de inicio: «con la Fundación AstroHita»
  const by = document.querySelector('.splash-by');
  if (by) by.insertAdjacentHTML('afterend', `<div class="splash-socio"><span>${S.lang === 'en' ? 'with' : 'con la'}</span><img src="${SOCIO.logo}" alt="${SOCIO.nombre}" /></div>`);
  document.title = `Planetarium by DarwinCaos · ${SOCIO.nombre}`;
}

// ───────────── ✨ Mi cielo (versión 2.0): tu cumpleaños cósmico, tu estrella, pasaporte de observación y eclipses ─────────────
// Todo se guarda solo en el móvil del usuario (localStorage): ni la fecha de nacimiento ni lo observado salen de él.
const ME_KEY = 'dc_mi_cielo';
const ME = (() => { try { return Object.assign({ birth: null, name: '', seen: {}, nights: [] }, JSON.parse(localStorage.getItem(ME_KEY) || '{}')); } catch { return { birth: null, name: '', seen: {}, nights: [] }; } })();
const saveMe = () => { try { localStorage.setItem(ME_KEY, JSON.stringify(ME)); } catch { } };
S.meTab = 'birth';
const PLANET_YEAR = { mercury: 87.969, venus: 224.701, mars: 686.98, jupiter: 4332.59, saturn: 10759.22, uranus: 30688.5, neptune: 60182 };
const PL_ICON = { mercury: '🌑', venus: '🟡', mars: '🔴', jupiter: '🟠', saturn: '🪐', uranus: '🔵', neptune: '🔵' };
const birthDate = () => (ME.birth ? new Date(ME.birth + 'T12:00:00') : null);
let NEAR = null; // estrellas cercanas con su distancia (HYG / Hipparcos)
const loadNear = () => NEAR ? Promise.resolve(NEAR) : fetch(`data/estrellas-cercanas.json?v=${APP_VERSION}`).then(r => r.json()).then(d => (NEAR = d));
const GREEK_ES = { 'α': 'Alfa', 'β': 'Beta', 'γ': 'Gamma', 'δ': 'Delta', 'ε': 'Épsilon', 'ζ': 'Zeta', 'η': 'Eta', 'θ': 'Theta', 'ι': 'Iota', 'κ': 'Kappa', 'λ': 'Lambda', 'μ': 'Mu', 'ν': 'Nu', 'ξ': 'Xi', 'ο': 'Ómicron', 'π': 'Pi', 'ρ': 'Rho', 'σ': 'Sigma', 'τ': 'Tau', 'υ': 'Ípsilon', 'φ': 'Fi', 'χ': 'Ji', 'ψ': 'Psi', 'ω': 'Omega' };
// «36 de la Osa Mayor», «Alfa del Centauro», «Beta de Orión»: artículo delante de las constelaciones que son cosas o animales
const CON_LA = /^(Ballena|Brújula|Copa|Corona|Cruz|Escuadra|Flecha|Grulla|Hidra|Jirafa|Lira|Mesa|Mosca|Máquina|Osa|Paleta|Paloma|Popa|Quilla|Serpiente|Vela)\b/;
const CON_EL = /^(Ave|Águila|Altar|Bastón|Boyero|Caballito|Camaleón|Centauro|Cincel|Cisne|Cochero|Compás|Conejo|Cuervo|Delfín|Dragón|Erídano|Escudo|Escultor|Fénix|Horno|Indio|Lagarto|León|Lince|Lobo|Microscopio|Pavo|Pelo|Perro|Pez|Reloj|Retículo|Sextante|Telescopio|Triángulo|Tucán|Unicornio|Zorro)\b/;
const deCon = c => (c === 'Lebreles' ? 'de los Lebreles' : CON_LA.test(c) ? `de la ${c}` : CON_EL.test(c) ? `del ${c}` : `de ${c}`);
function nearName(st) {
  const con = NEAR.cons[st.c]?.[S.lang === 'en' ? 1 : 0] || st.c;
  if (st.pe || st.p) return { name: S.lang === 'en' ? (st.p || st.pe) : (st.pe || st.p), con };
  const g = st.g && (GREEK_ES[st.g[0]] ? `${GREEK_ES[st.g[0]]}${st.g.slice(1)}` : st.g);
  return { name: S.lang === 'en' ? `${g} ${con}` : `${g} ${deCon(con)}`, con };
}
// La estrella cuya luz salió el año en que naciste (su distancia en años luz ≈ tu edad); a igualdad, la más brillante
function birthdayStar(ageYears) {
  let best = null, bs = Infinity;
  for (const st of NEAR.estrellas) { const sc = Math.abs(st.ly - ageYears) + 0.04 * st.m; if (sc < bs) { bs = sc; best = st; } }
  return best;
}
// Entrada provisional del catálogo para poder apuntar a cualquier estrella por sus coordenadas
const starEntry = (st, label) => ({ id: 'near:' + st.ra, kind: 'near', names: [label], name: () => label, sub: () => '⭐', world: () => eqVec(st.ra, st.de, R.stars).applyMatrix4(skyGroup.matrixWorld) });

function cosmicAge(now = simDate()) {
  const b = birthDate(); if (!b) return null;
  const days = (now - b) / 864e5, orbits = days / 365.256;
  const next = {};
  for (const [p, y] of Object.entries(PLANET_YEAR)) { const n = Math.floor(days / y) + 1; next[p] = { n, date: new Date(+b + n * y * 864e5) }; }
  return { days, years: days / 365.2422, orbits, km: orbits * 939.95e6, galaxyKm: days * 86400 * 220, planets: Object.fromEntries(Object.entries(PLANET_YEAR).map(([p, y]) => [p, days / y])), next };
}
const bigNum = (n, en) => { // 44.800 millones de km · 331.000 millones
  const m = n / 1e6; return m >= 1000 ? `${fmtNum(Math.round(m / 100) * 100)} ${en ? 'million' : 'millones de'}` : `${fmtNum(Math.round(m))} ${en ? 'million' : 'millones de'}`;
};
function ageOn(v, en) { // edad en otro planeta en palabras
  if (v >= 2) return `${fmtNum(Math.floor(v))} ${en ? 'years' : 'años'}`;
  if (v >= 1) return en ? `${fmtNum(v, 1)} years` : `${fmtNum(v, 1)} años`;
  const months = Math.floor(v * 12); return months >= 2 ? `${fmtNum(months)} ${en ? 'months' : 'meses'}` : months === 1 ? (en ? '1 month' : '1 mes') : (en ? 'less than a month' : 'menos de un mes');
}

// ── Pasaporte de observación ──
const PASS = [
  { cat: 'luna', items: [['moon-cre', '🌒', 'Luna creciente', 'Waxing Moon'], ['moon-full', '🌕', 'Luna llena', 'Full Moon'], ['moon-men', '🌘', 'Luna menguante', 'Waning Moon']] },
  { cat: 'planetas', items: [['mercury', '🌑', 'Mercurio', 'Mercury'], ['venus', '🟡', 'Venus', 'Venus'], ['mars', '🔴', 'Marte', 'Mars'], ['jupiter', '🟠', 'Júpiter', 'Jupiter'], ['saturn', '🪐', 'Saturno', 'Saturn'], ['uranus', '🔵', 'Urano (con prismáticos)', 'Uranus (binoculars)']] },
  { cat: 'satelites', items: [['iss', '🛰️', 'Estación Espacial (ISS)', 'Space Station (ISS)'], ['sat:tiangong', '🛰️', 'Tiangong', 'Tiangong'], ['sat:hubble', '🔭', 'Hubble', 'Hubble'], ['starlink', '✨', 'Un Starlink', 'A Starlink']] },
  { cat: 'estrellas', items: [['s:Sirius', '⭐', 'Sirio', 'Sirius'], ['s:Vega', '⭐', 'Vega', 'Vega'], ['s:Polaris', '⭐', 'Estrella Polar', 'Polaris'], ['s:Betelgeuse', '⭐', 'Betelgeuse', 'Betelgeuse'], ['s:Arcturus', '⭐', 'Arturo', 'Arcturus'], ['s:Aldebaran', '⭐', 'Aldebarán', 'Aldebaran']] },
  { cat: 'constelaciones', items: [['c:Ori', '✨', 'Orión', 'Orion'], ['c:UMa', '✨', 'Osa Mayor', 'Great Bear'], ['c:Cas', '✨', 'Casiopea', 'Cassiopeia'], ['c:Sco', '✨', 'Escorpio', 'Scorpius'], ['c:Cyg', '✨', 'El Cisne', 'Cygnus'], ['c:Leo', '✨', 'Leo', 'Leo']] },
  { cat: 'profundo', items: [['m45', '💫', 'Las Pléyades', 'The Pleiades'], ['m31', '🌌', 'Galaxia de Andrómeda', 'Andromeda Galaxy'], ['m42', '🌫️', 'Nebulosa de Orión', 'Orion Nebula']] },
];
const PASS_CAT = { luna: ['🌙 La Luna', '🌙 The Moon'], planetas: ['🪐 Planetas', '🪐 Planets'], satelites: ['🛰️ Satélites', '🛰️ Satellites'], estrellas: ['⭐ Estrellas', '⭐ Stars'], constelaciones: ['✨ Constelaciones', '✨ Constellations'], profundo: ['🌌 Cielo profundo', '🌌 Deep sky'] };
const PASS_ALL = PASS.flatMap(c => c.items.map(i => i[0]));
const BADGES = [
  ['first', '🔭', 'Primera observación', 'First observation', s => Object.keys(s).length >= 1],
  ['planets', '🪐', 'Los cinco planetas', 'All five planets', s => ['mercury', 'venus', 'mars', 'jupiter', 'saturn'].every(k => s[k])],
  ['moon', '🌕', 'Ciclo lunar', 'Lunar cycle', s => ['moon-cre', 'moon-full', 'moon-men'].every(k => s[k])],
  ['stations', '🛰️', 'Cazador de estaciones', 'Station hunter', s => s.iss && s['sat:tiangong']],
  ['stars', '⭐', 'Estrellas brillantes', 'Bright stars', s => PASS[3].items.every(i => s[i[0]])],
  ['cons', '✨', 'Constelaciones', 'Constellations', s => PASS[4].items.every(i => s[i[0]])],
  ['deep', '🌌', 'Cielo profundo', 'Deep sky', s => PASS[5].items.every(i => s[i[0]])],
  ['streak3', '🔥', 'Tres noches seguidas', 'Three nights in a row', () => streak() >= 3],
  ['streak7', '🏆', 'Una semana observando', 'A week of stargazing', () => streak() >= 7],
  ['master', '👑', 'Maestro del cielo', 'Sky master', s => PASS_ALL.every(k => s[k])],
];
const nightKey = d => { const x = new Date(+d - 12 * 3600e3); return x.toISOString().slice(0, 10); }; // la noche cuenta con la fecha de la tarde
function streak() {
  const set = new Set(ME.nights); let n = 0, d = new Date();
  if (!set.has(nightKey(d))) d = new Date(+d - 864e5);
  while (set.has(nightKey(d))) { n++; d = new Date(+d - 864e5); }
  return n;
}
// ¿A qué casilla del pasaporte corresponde esta ficha? (la Luna según su fase de ahora)
function passIdFor(entry) {
  if (!entry) return null;
  if (entry.id === 'moon') { const now = simDate(), il = A.Illumination('Moon', now).phase_fraction, ph = A.MoonPhase(now); return il > 0.93 ? 'moon-full' : ph < 180 ? 'moon-cre' : 'moon-men'; }
  if (entry.kind === 'sat' && entry.ref?.tipo === 'starlink') return 'starlink';
  if (entry.id === SECRET[0] && albumDone()) return SECRET[0]; // el cromo secreto solo cuenta con el álbum completo
  return PASS_ALL.includes(entry.id) ? entry.id : null;
}
// Cromo secreto (nº 29): aparece al completar el álbum. M13 se ve con prismáticos desde España
const SECRET = ['m13', '💎', 'Cúmulo de Hércules (M13)', 'Hercules Cluster (M13)'];
const albumDone = () => PASS_ALL.every(k => ME.seen[k]);
// Álbum completo: se apunta una sola vez por dispositivo y se avisa a Umami (anónimo: cuántos, cuándo y desde dónde, no quién)
function checkAlbumDone(celebrate) {
  if (!albumDone() || ME.done) return;
  ME.done = new Date().toISOString(); saveMe();
  const first = Math.min(...PASS_ALL.map(k => +new Date(ME.seen[k].t)));
  track('album-completo', { dias: Math.round((Date.now() - first) / 864e5), noches: ME.nights.length, lugar: S.place.name.split(',')[0] });
  if (celebrate) albumParty();
}
function passItem(id) { for (const c of PASS) for (const i of c.items) if (i[0] === id) return i; return null; }
// Solo se puede marcar si de verdad se puede ver ahora: sobre el horizonte y con el cielo oscuro
function canSee(entry) {
  const aa = entryAltAz(entry); if (!aa || aa.alt < 3) return false;
  const sunAlt = altAzAt('Sun', simDate()).altitude;
  return entry.id === 'moon' || sunAlt < -4;
}
function markSeen(entry) {
  const id = passIdFor(entry); if (!id || ME.seen[id]) return;
  const before = BADGES.filter(b => b[4](ME.seen)).map(b => b[0]);
  ME.seen[id] = { t: new Date().toISOString(), place: S.place.name.split(',')[0] };
  track('pasaporte', { objeto: id });
  const nk = nightKey(new Date()); if (!ME.nights.includes(nk)) ME.nights.push(nk);
  saveMe();
  setTimeout(() => maybeAskRate('pasaporte'), 2500);
  if (id === SECRET[0]) track('cromo-secreto', { lugar: S.place.name.split(',')[0] });
  checkAlbumDone(true);
  const fresh = BADGES.filter(b => b[4](ME.seen) && !before.includes(b[0]));
  const en = S.lang === 'en';
  toast(fresh.length ? `${fresh[0][1]} ${en ? 'New badge' : 'Nueva insignia'}: ${fresh[0][en ? 3 : 2]}!` : `✅ ${en ? 'Added to your passport' : 'Añadido a tu pasaporte'}`);
  paintSeenBtn(entry);
}
function paintSeenBtn(entry) {
  const btn = $('infoSeen'), id = passIdFor(entry), en = S.lang === 'en';
  btn.hidden = !id;
  if (!id) return;
  if (ME.seen[id]) { btn.textContent = en ? '✅ In your passport' : '✅ En tu pasaporte'; btn.disabled = true; return; }
  const ok = canSee(entry);
  btn.disabled = !ok;
  btn.textContent = ok ? (en ? '👁️ I\'ve seen it' : '👁️ Lo he visto') : (en ? '👁️ Mark when visible at night' : '👁️ Márcalo cuando se vea de noche');
}

// ── Eclipses desde tu ciudad ──
const ECLIPSE_CITIES = [['Cádiz', 36.53, -6.29], ['Málaga', 36.72, -4.42], ['Sevilla', 37.39, -5.98], ['Granada', 37.18, -3.60], ['Almería', 36.84, -2.46], ['Córdoba', 37.88, -4.78], ['Huelva', 37.26, -6.95],
  ['Ceuta', 35.89, -5.32], ['Murcia', 37.99, -1.13], ['Valencia', 39.47, -0.38], ['Ciudad Real', 38.98, -3.93], ['Madrid', 40.42, -3.70], ['Toledo', 39.86, -4.02], ['Zaragoza', 41.65, -0.89], ['Barcelona', 41.39, 2.17],
  ['Bilbao', 43.26, -2.93], ['A Coruña', 43.36, -8.41], ['Palma', 39.57, 2.65], ['Las Palmas', 28.12, -15.43], ['Lisboa', 38.72, -9.14]];
function solarEclipses(n = 5) {
  const out = []; let e;
  try {
    e = A.SearchLocalSolarEclipse(simDate(), observer);
    for (let k = 0; k < n; k++) { out.push(e); e = A.NextLocalSolarEclipse(e.peak.time, observer); }
  } catch { }
  return out;
}
function totalityCities(peakDate) { // dónde será total ese eclipse (entre ciudades de referencia)
  const res = [];
  for (const [name, lat, lon] of ECLIPSE_CITIES) {
    try { const e = A.SearchLocalSolarEclipse(new Date(+peakDate - 2 * 864e5), new A.Observer(lat, lon, 0)); if (Math.abs(e.peak.time.date - peakDate) < 864e5 && e.kind === 'total') res.push(name); } catch { }
  }
  return res;
}

// ── Interfaz ──
function renderMe() {
  track('mi-cielo', { seccion: S.meTab });
  const box = $('meBody'), en = S.lang === 'en';
  ['Birth', 'Pass', 'Ecl'].forEach(k => $('meTab' + k).classList.toggle('on', S.meTab === { Birth: 'birth', Pass: 'pass', Ecl: 'ecl' }[k]));
  box.replaceChildren();
  if (S.meTab === 'birth') return renderBirth(box, en);
  if (S.meTab === 'pass') return renderPass(box, en);
  return renderEclipses(box, en);
}
function renderBirth(box, en) {
  if (!ME.birth || S.meEdit) {
    const f = document.createElement('div'); f.className = 'meForm';
    f.innerHTML = `<p class="note">${en ? 'Enter your date of birth to see your cosmic age and your birthday star. It is only stored on this device.' : 'Escribe tu fecha de nacimiento para ver tu edad cósmica y tu estrella de cumpleaños. Solo se guarda en este móvil.'}</p>
      <label class="mini">${en ? 'Date of birth' : 'Fecha de nacimiento'}</label><input id="meBirth" type="date" class="input" max="${new Date().toISOString().slice(0, 10)}" value="${ME.birth || ''}">
      <label class="mini">${en ? 'Your name (optional, for the card)' : 'Tu nombre (opcional, para la tarjeta)'}</label><input id="meName" type="text" class="input" maxlength="24" value="${ME.name || ''}">
      <button id="meSave" class="btn" type="button">✨ ${en ? 'Discover my cosmic age' : 'Descubrir mi edad cósmica'}</button>`;
    box.append(f);
    $('meSave').onclick = () => { track('cumpleanos-guardado'); const v = $('meBirth').value; if (!v) return toast(en ? 'Choose a date' : 'Elige una fecha'); ME.birth = v; ME.name = $('meName').value.trim(); S.meEdit = false; saveMe(); renderMe(); };
    return;
  }
  const a = cosmicAge(), b = birthDate(), now = simDate();
  const dfmt = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => d.toLocaleDateString(S.lang, o);
  // Portada: tu edad en vueltas al Sol sobre la Tierra real
  const hero = document.createElement('div'); hero.className = 'cosHero';
  hero.innerHTML = `<img src="img/planets/retratos/tierra.webp" alt=""><div><b>${fmtNum(a.orbits, 1)}</b><span>${en ? 'trips around the Sun' : 'vueltas al Sol'}${ME.name ? `, ${ME.name}` : ''}</span>
    <small>${en ? `${bigNum(a.km, en)} km travelled riding on the Earth` : `${bigNum(a.km, en)} km recorridos a lomos de la Tierra`}</small></div>`;
  box.append(hero);
  // Qué significa «vueltas al Sol»: un dibujo de la órbita con lo que llevas de la vuelta de este año
  const done = Math.floor(a.orbits), frac = a.orbits - done, ang = frac * 2 * Math.PI, R = 30, ex = 40 + R * Math.sin(ang), ey = 40 - R * Math.cos(ang);
  const lap = document.createElement('div'); lap.className = 'cosLap';
  lap.innerHTML = `<svg viewBox="0 0 80 80" width="80" height="80" aria-hidden="true"><circle cx="40" cy="40" r="${R}" fill="none" stroke="rgba(148,163,184,.3)" stroke-width="2" stroke-dasharray="2 3"/>
    <path d="M40 ${40 - R} A${R} ${R} 0 ${frac > 0.5 ? 1 : 0} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="40" cy="40" r="9" fill="#fbbf24"/><circle cx="40" cy="40" r="13" fill="#fbbf24" opacity=".25"/><circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="6" fill="#60a5fa" stroke="#fff" stroke-width="1.5"/><text x="40" y="${40 - R - 4}" text-anchor="middle" font-size="9">🎂</text></svg>
    <p>${en ? `Every year the Earth goes <b>once around the Sun</b>, and you ride on it: each birthday is one full lap. You have completed <b>${done}</b> and you are <b>${fmtNum(frac * 100)} %</b> of the way through lap ${done + 1}, which ends on your next birthday.`
      : `Cada año la Tierra da <b>una vuelta completa al Sol</b>, y tú viajas en ella: cada cumpleaños es una vuelta. Ya has completado <b>${done}</b> y llevas el <b>${fmtNum(frac * 100)} %</b> de la vuelta ${done + 1}, que terminará en tu próximo cumpleaños.`}</p>`;
  box.append(lap);
  // Cromos: tu edad en cada planeta, con fotos reales; tocar uno con 🎂 lo apunta en el calendario
  const nextEarth = (() => { const n = Math.floor(a.years) + 1, d = new Date(b); d.setFullYear(b.getFullYear() + n); return { n, date: d }; })();
  const PL = [['mercury', 'mercurio', 'Mercurio', 'Mercury'], ['venus', 'venus', 'Venus', 'Venus'], ['earth', 'tierra', 'Tierra', 'Earth'], ['mars', 'marte', 'Marte', 'Mars'],
    ['jupiter', 'jupiter', 'Júpiter', 'Jupiter'], ['saturn', 'saturno', 'Saturno', 'Saturn'], ['uranus', 'urano', 'Urano', 'Uranus'], ['neptune', 'neptuno', 'Neptuno', 'Neptune']];
  const yearTxt = p => { const d = p === 'earth' ? 365.256 : PLANET_YEAR[p]; return d < 1000 ? (en ? `its year: ${fmtNum(Math.round(d))} days` : `su año: ${fmtNum(Math.round(d))} días`) : (en ? `its year: ${fmtNum(d / 365.256, d > 20000 ? 0 : 1)} of ours` : `su año: ${fmtNum(d / 365.256, d > 20000 ? 0 : 1)} de los nuestros`); };
  const sec = document.createElement('div'); sec.className = 'cosSec';
  sec.innerHTML = `<div class="mini">${en ? '🪐 Your age on each planet' : '🪐 Tu edad en cada planeta'}</div>`;
  const grid = document.createElement('div'); grid.className = 'cosCards';
  for (const [p, f, es, enName] of PL) {
    const age = p === 'earth' ? a.years : a.planets[p], nx = p === 'earth' ? nextEarth : a.next[p];
    const soon = nx.date - now < 12 * 365.25 * 864e5, label = en ? enName : es;
    const c = document.createElement(soon ? 'button' : 'div'); c.className = 'cosCard' + (p === 'earth' ? ' me' : '');
    if (soon) c.type = 'button';
    c.innerHTML = `<img src="img/planets/retratos/${f}.webp" alt="" loading="lazy"><div><div class="n">${label}${p === 'earth' ? (en ? ' · you' : ' · tú') : ''}</div><div class="a">${ageOn(age, en)}</div>
      <div class="c">${soon ? `🎂 ${en ? `${nx.n} on ${dfmt(nx.date)}` : `${nx.n} el ${dfmt(nx.date)}`}` : yearTxt(p)}</div></div>`;
    if (soon) c.onclick = () => { const d = new Date(nx.date); const t = en ? `You turn ${nx.n} on ${label}` : `Cumples ${nx.n} años en ${label}`;
      addToCalendar({ title: `🎂 ${t}`, start: new Date(d.setHours(10, 0, 0, 0)), end: new Date(+d + 3600e3), alarm: 0, desc: en ? 'Your cosmic birthday — open Planetarium by DarwinCaos' : 'Tu cumpleaños cósmico — ábrelo en el Planetarium by DarwinCaos', link: p === 'earth' ? undefined : deepLink(p, d) }); };
    grid.append(c);
  }
  sec.append(grid);
  sec.insertAdjacentHTML('beforeend', `<p class="note">${en ? 'Tap a card with 🎂 to get a calendar reminder. ' : 'Toca un cromo con 🎂 y te lo apunto en el calendario. '}🌌 ${en ? `Riding with the Sun, you have also travelled about <b>${bigNum(a.galaxyKm, en)} km</b> around the centre of the Milky Way.` : `Con el Sol, además, has recorrido unos <b>${bigNum(a.galaxyKm, en)} km</b> alrededor del centro de la Vía Láctea.`}</p>`);
  box.append(sec);
  // Tu estrella de cumpleaños: el viaje de su luz como una línea del tiempo
  const sb = document.createElement('div'); sb.className = 'cosSec'; sb.innerHTML = `<p class="note">${en ? 'Finding your star…' : 'Buscando tu estrella…'}</p>`;
  box.append(sb);
  loadNear().then(() => {
    const st = birthdayStar(a.years), { name } = nearName(st);
    const left = new Date(+now - st.ly * 365.2422 * 864e5), diff = a.years - st.ly;
    const when = dfmt(left, { month: 'long', year: 'numeric' }), born = dfmt(b, { day: 'numeric', month: 'long', year: 'numeric' });
    const aa = vecToAltAz(eqVec(st.ra, st.de, 1).applyMatrix4(skyGroup.matrixWorld));
    const km = st.ly * 9.4607e12, kmTxt = en ? `${fmtNum(Math.round(km / 1e12))} trillion km` : `${fmtNum(Math.round(km / 1e12))} billones de km`;
    const ev = (w, t, cls = "") => `<div class="tev${cls}"><div class="w">${w}</div><p>${t}</p></div>`;
    const evLeft = ev(when, en ? 'The light you will see tonight leaves the star.' : 'Sale de la estrella la luz que verás esta noche.');
    const evBorn = ev(born, Math.abs(diff) < 1 / 12 ? (en ? 'You are born, almost at the same time.' : 'Naces, casi a la vez.') : diff < 0 ? (en ? `You are born. The light has been travelling for ${ageOn(-diff, en)}.` : `Naces. La luz lleva ${ageOn(-diff, en)} de viaje.`) : (en ? 'You are born.' : 'Naces.'));
    const steps = diff > 0 ? [evBorn, evLeft] : [evLeft, evBorn]; // en orden de fechas
    steps.push(ev(en ? 'While you grow up' : 'Mientras creces', en ? 'It travels at <b>300,000 km per second</b>: seven and a half times around the Earth every second.' : 'Viaja a <b>300.000 km por segundo</b>: siete vueltas y media a la Tierra cada segundo.'));
    steps.push(ev(en ? 'Tonight' : 'Esta noche', en ? `It reaches your eyes after <b>${fmtNum(st.ly, 1)} years</b> and ${kmTxt}.` : `Llega a tus ojos después de <b>${fmtNum(st.ly, 1)} años</b> y ${kmTxt}.`, ' now'));
    sb.innerHTML = `<div class="mini">⭐ ${en ? 'The journey of your star\'s light' : 'El viaje de la luz de tu estrella'}</div>
      <p class="cosStarName"><b>${name}</b>, ${en ? `${fmtNum(st.ly, 1)} light-years away` : `a ${fmtNum(st.ly, 1)} años luz`}. ${st.m <= 4.5 ? (en ? '👁️ Visible to the naked eye' : '👁️ Se ve a simple vista') : (en ? '🔭 Faint: best with binoculars' : '🔭 Débil: mejor con prismáticos')} · ${aa.alt > 0 ? (en ? `now ${fmtNum(aa.alt)}° high towards ${azName(aa.az)}` : `ahora a ${fmtNum(aa.alt)}° hacia el ${azName(aa.az)}`) : (en ? 'below the horizon right now' : 'ahora bajo el horizonte')}.</p>
      <div class="cosTl">${steps.join('')}</div>
      <div class="cosLy">📏 ${en ? '<b>A light-year</b> does not measure time, it measures <b>distance</b>: how far light travels in one year, about 9.5 trillion km. That is why looking far away means looking into the past.'
        : '<b>Un año luz</b> no mide tiempo, mide <b>distancia</b>: lo que recorre la luz en un año, unos 9,5 billones de km. Por eso, al mirar lejos, miramos al pasado.'}</div>`;
    const go = document.createElement('button'); go.type = 'button'; go.className = 'btn'; go.textContent = `🎯 ${en ? 'Find it in the sky' : 'Búscala en el cielo'}`;
    go.onclick = () => { closeModals(); const e = starEntry(st, `⭐ ${name}`); S.selected = null; pointTo(e, true); };
    sb.append(go);
    ME._star = { name, ly: st.ly, when };
  });
  const row = document.createElement('div'); row.className = 'btn-row';
  const share = document.createElement('button'); share.type = 'button'; share.className = 'btn'; share.textContent = `📤 ${en ? 'Share my card' : 'Compartir mi tarjeta'}`;
  share.onclick = () => shareCosmicCard();
  const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'btn ghost'; edit.textContent = `✏️ ${en ? 'Change date' : 'Cambiar fecha'}`;
  edit.onclick = () => { S.meEdit = true; renderMe(); };
  row.append(share, edit); box.append(row);
}
// ── Tarjetas para redes (formato historia 1080×1920) dibujadas en el propio móvil ──
const loadImg = src => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
function cardBase(g, W, H) {
  g.fillStyle = '#050a1c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 380; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.6})`; g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 2, 0, 7); g.fill(); }
}
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const txt = (g, s, x, y, size, color, weight = 700, align = 'left', spacing = 0) => {
  g.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`; g.fillStyle = color; g.textAlign = align;
  if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`; g.fillText(s, x, y); if ('letterSpacing' in g) g.letterSpacing = '0px';
};
const fitTxt = (g, s, x, y, size, color, weight, maxW, align = 'left') => { let k = size; do { g.font = `${weight} ${k}px system-ui, -apple-system, "Segoe UI", sans-serif`; k -= 2; } while (g.measureText(s).width > maxW && k > 10); txt(g, s, x, y, k + 2, color, weight, align); };
// Cromo: foto arriba recortada en círculo (o rellenando todo), degradado oscuro y los textos abajo
function drawCromo(g, im, x, y, w, h, { name, big, sub, gold, locked, full, nameSize = 24, bigSize = 42 }) {
  g.save(); rrect(g, x, y, w, h, 30); g.fillStyle = '#0f172a'; g.fill(); g.clip();
  if (im) {
    if (full) { const k = Math.max(w / im.width, h / im.height); g.drawImage(im, x + (w - im.width * k) / 2, y + (h - im.height * k) / 2, im.width * k, im.height * k); }
    else { const d = w * 1.06; g.save(); g.beginPath(); g.arc(x + w / 2, y + d / 2 - 18, d / 2, 0, 7); g.clip(); g.drawImage(im, x + w / 2 - d / 2, y - 18, d, d); g.restore(); }
  }
  if (locked) { g.fillStyle = 'rgba(5,10,28,.72)'; g.fillRect(x, y, w, h); }
  const gr = g.createLinearGradient(0, y + h * 0.4, 0, y + h * 0.82); gr.addColorStop(0, 'rgba(2,6,23,0)'); gr.addColorStop(1, 'rgba(2,6,23,.95)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.restore();
  rrect(g, x, y, w, h, 30); g.lineWidth = gold ? 5 : 2; g.strokeStyle = gold ? '#fde68a' : 'rgba(148,163,184,.3)'; g.stroke();
  const pad = 16 * w / 238;
  g.save(); rrect(g, x, y, w, h, 30); g.clip();
  if (sub) fitTxt(g, sub, x + pad, y + h - pad, Math.round(nameSize * 0.9), gold ? '#fde68a' : '#94a3b8', 700, w - 2 * pad);
  if (big) fitTxt(g, big, x + pad, y + h - pad - (sub ? nameSize + 8 : 0), bigSize, '#fff', 900, w - 2 * pad);
  fitTxt(g, name.toUpperCase(), x + pad, y + h - pad - (sub ? nameSize + 8 : 0) - (big ? bigSize + 6 : 0), nameSize, '#7dd3fc', 800, w - 2 * pad);
  g.restore();
}
// Pie con el logo de DarwinCaos
function cardFooter(g, W, H, line2) {
  const cx = 110, cy = H - 110, R = 62;
  if (logoImg.complete && logoImg.naturalWidth) { g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); const k = (2 * R) / (LOGO_CIRCLE * Math.min(logoImg.naturalWidth, logoImg.naturalHeight)); g.drawImage(logoImg, cx - logoImg.naturalWidth * k / 2, cy - logoImg.naturalHeight * k / 2, logoImg.naturalWidth * k, logoImg.naturalHeight * k); g.restore(); }
  g.strokeStyle = '#38bdf8'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  txt(g, 'Planetarium by DarwinCaos', cx + R + 30, cy - 6, 42, '#fff', 800);
  fitTxt(g, line2, cx + R + 30, cy + 42, 30, '#38bdf8', 700, W - cx - R - 70);
}
async function shareCard(c, file, title, text) {
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const f = new File([blob], file, { type: 'image/png' });
  try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title, text }); return; } } catch { return; }
  const u = URL.createObjectURL(blob); const l = Object.assign(document.createElement('a'), { href: u, download: file }); document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 15000);
}
const PLANET_CROMOS = [['mercury', 'mercurio'], ['venus', 'venus'], ['earth', 'tierra'], ['mars', 'marte'], ['jupiter', 'jupiter'], ['saturn', 'saturno'], ['uranus', 'urano'], ['neptune', 'neptuno']];
async function shareCosmicCard() {
  track('tarjeta-cosmica');
  const en = S.lang === 'en', a = cosmicAge(), W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (!ME._star) { try { await loadNear(); const st = birthdayStar(a.years); ME._star = { name: nearName(st).name, ly: st.ly, when: new Date(+simDate() - st.ly * 365.2422 * 864e5).toLocaleDateString(S.lang, { month: 'long', year: 'numeric' }) }; } catch { } }
  const ims = await Promise.all(PLANET_CROMOS.map(([, f]) => loadImg(`img/planets/retratos/${f}.webp`)));
  cardBase(g, W, H);
  // Portada: la Tierra asomando y tus vueltas al Sol
  const earth = ims[2];
  g.save(); g.beginPath(); g.rect(0, 0, W, 610); g.clip();
  g.shadowColor = 'rgba(125,211,252,.55)'; g.shadowBlur = 110;
  if (earth) { g.beginPath(); g.arc(W / 2, 220 + 540, 540, 0, 7); g.fillStyle = '#000'; g.fill(); g.shadowBlur = 0; g.save(); g.clip(); g.drawImage(earth, 0, 220, 1080, 1080); g.restore(); }
  g.shadowBlur = 0; const gr = g.createLinearGradient(0, 0, 0, 610); gr.addColorStop(0.1, '#050a1c'); gr.addColorStop(0.62, 'rgba(5,10,28,0)'); gr.addColorStop(0.86, 'rgba(5,10,28,0)'); gr.addColorStop(1, '#050a1c'); g.fillStyle = gr; g.fillRect(0, 0, W, 610);
  g.restore();
  txt(g, `${ME.name ? ME.name.toUpperCase() + ' · ' : ''}${en ? 'COSMIC AGE' : 'EDAD CÓSMICA'}`, 56, 96, 32, '#7dd3fc', 800, 'left', 4);
  txt(g, fmtNum(a.orbits, 1), 50, 270, 186, '#fde68a', 900);
  fitTxt(g, en ? 'trips around the Sun riding on the Earth' : 'vueltas al Sol a bordo de la Tierra', 56, 340, 44, '#fff', 700, W - 112);
  fitTxt(g, en ? `one per birthday · ${bigNum(a.km, en)} km travelled` : `una por cumpleaños · ${bigNum(a.km, en)} km recorridos`, 56, 392, 34, '#bae6fd', 600, W - 112);
  // Cromos de los 8 planetas
  const cw = 237, ch = 312, gx = 18, x0 = (W - 4 * cw - 3 * gx) / 2, y0 = 640;
  PLANET_CROMOS.forEach(([p], i) => {
    const age = p === 'earth' ? a.years : a.planets[p];
    drawCromo(g, ims[i], x0 + (i % 4) * (cw + gx), y0 + Math.floor(i / 4) * (ch + gx), cw, ch, { name: p === 'earth' ? (en ? 'Earth · me' : 'Tierra · yo') : bodyName(BODIES.find(x => x.id === p)), big: ageOn(age, en), gold: p === 'earth' });
  });
  // Tu estrella y el viaje de su luz
  if (ME._star) {
    const y = 1320, h = 330; g.save(); rrect(g, 36, y, W - 72, h, 40);
    g.fillStyle = '#0b1430'; g.fill(); g.clip();
    const sg = g.createRadialGradient(W - 110, y + 20, 0, W - 110, y + 20, 340); sg.addColorStop(0, 'rgba(253,230,138,.3)'); sg.addColorStop(1, 'rgba(253,230,138,0)'); g.fillStyle = sg; g.fillRect(36, y, W - 72, h);
    rrect(g, 36, y, W - 72, h, 40);
    g.lineWidth = 3; g.strokeStyle = 'rgba(253,230,138,.4)'; g.stroke(); g.restore();
    txt(g, `⭐ ${en ? 'MY BIRTHDAY STAR' : 'MI ESTRELLA DE CUMPLEAÑOS'}`, 80, y + 66, 28, '#fde68a', 800, 'left', 3);
    fitTxt(g, ME._star.name, 80, y + 130, 54, '#fff', 800, W - 160);
    const ly = y + 180, xs = [210, 540, 870];
    const lg = g.createLinearGradient(xs[0], 0, xs[2], 0); lg.addColorStop(0, '#fde68a'); lg.addColorStop(1, '#38bdf8'); g.fillStyle = lg; g.fillRect(xs[0], ly - 3, xs[2] - xs[0], 6);
    const b = birthDate(), km = ME._star.ly * 9.4607e12;
    const pts = [[ME._star.when, en ? 'its light leaves' : 'sale su luz'], [b.toLocaleDateString(S.lang, { month: 'long', year: 'numeric' }), en ? 'I am born' : 'nazco'], [en ? 'today' : 'hoy', en ? `it reaches me, ${fmtNum(Math.round(km / 1e12))} trillion km later` : `me llega, tras ${fmtNum(Math.round(km / 1e12))} billones de km`]];
    if (b < new Date(+simDate() - ME._star.ly * 365.2422 * 864e5)) [pts[0], pts[1]] = [pts[1], pts[0]];
    pts.forEach(([w, t], i) => {
      g.beginPath(); g.arc(xs[i], ly, 17, 0, 7); g.fillStyle = '#0b1430'; g.fill(); g.lineWidth = 6; g.strokeStyle = i === 2 ? '#38bdf8' : '#fde68a'; g.stroke();
      fitTxt(g, w, xs[i], ly + 62, 32, '#fde68a', 800, 300, 'center');
      const words = t.split(' '), lines = []; let cur = ''; for (const wd of words) { if ((cur + ' ' + wd).trim().length > 20) { lines.push(cur.trim()); cur = wd; } else cur += ' ' + wd; } lines.push(cur.trim());
      lines.slice(0, 2).forEach((l, k) => txt(g, l, xs[i], ly + 100 + k * 34, 28, '#cbd5e1', 600, 'center'));
    });
  }
  cardFooter(g, W, H, `darwincaos.com · ${en ? 'How old are you on Mars?' : '¿Cuántos años tienes en Marte?'}`);
  await shareCard(c, en ? 'my-cosmic-age.png' : 'mi-edad-cosmica.png', en ? 'My cosmic age' : 'Mi edad cósmica', en ? 'How old are you on Mars? Find out:' : '¿Cuántos años tienes en Marte? Descúbrelo:');
}
// Fotos reales de cada cromo del pasaporte
const PASS_IMG = {
  'moon-cre': 'fotos/moon-1.webp', 'moon-full': 'fotos/moon-1.webp', 'moon-men': 'fotos/moon-1.webp',
  mercury: 'planets/retratos/mercurio.webp', venus: 'planets/retratos/venus.webp', mars: 'planets/retratos/marte.webp', jupiter: 'planets/retratos/jupiter.webp', saturn: 'planets/retratos/saturno.webp', uranus: 'planets/retratos/urano.webp',
  iss: 'fotos/iss-1.webp', 'sat:tiangong': 'fotos/sat-tiangong-1.webp', 'sat:hubble': 'fotos/sat-hubble-1.webp', starlink: 'fotos/sat-starlink-1.webp',
  's:Sirius': 'fotos/st-sirius.webp', 's:Vega': 'fotos/st-vega.webp', 's:Polaris': 'fotos/st-polaris.webp', 's:Betelgeuse': 'fotos/st-betelgeuse.webp', 's:Arcturus': 'fotos/st-arcturus.webp', 's:Aldebaran': 'fotos/st-aldebaran.webp',
  'c:Ori': 'constelaciones/orion.webp', 'c:UMa': 'constelaciones/ursa-major.webp', 'c:Cas': 'constelaciones/cassiopeia.webp', 'c:Sco': 'constelaciones/scorpius.webp', 'c:Cyg': 'constelaciones/cygnus.webp', 'c:Leo': 'constelaciones/leo.webp',
  m45: 'fotos/m45-1.webp', m31: 'fotos/m31-1.webp', m42: 'fotos/m42-1.webp', m13: 'fotos/m13-1.webp',
};
const PASS_PHASE = { 'moon-cre': 'cre', 'moon-men': 'men' }; // la sombra de la fase se pinta encima de la foto de la Luna llena
const shortName = s => s.replace(/\s*\(.*\)$/, '');
const tinyName = s => ({ 'Estación Espacial (ISS)': 'ISS', 'Space Station (ISS)': 'ISS', 'Galaxia de Andrómeda': 'Andrómeda', 'Andromeda Galaxy': 'Andromeda', 'Nebulosa de Orión': 'Neb. Orión', 'Orion Nebula': 'Orion Neb.', 'Luna menguante': 'L. menguante', 'Luna creciente': 'L. creciente' }[s] || shortName(s)); // para los cromos pequeños de las tarjetas
function renderPass(box, en) {
  checkAlbumDone(false);
  const n = PASS_ALL.filter(k => ME.seen[k]).length, st = streak(), done = albumDone();
  const head = document.createElement('div'); head.className = 'albHead' + (done ? ' gold' : '');
  head.innerHTML = `<div class="albRing" style="--p:${(n / PASS_ALL.length * 100).toFixed(1)}%"><div><b>${n}</b><small>${en ? 'of' : 'de'} ${PASS_ALL.length}</small></div></div>
    <div><div class="cosHead">${done ? (en ? '👑 Album complete!' : '👑 ¡Álbum completo!') : (en ? 'Your sky album' : 'Tu álbum del cielo')}</div>
    <p class="note">${done ? (en ? `You are a <b>Sky master</b>: you have seen all ${PASS_ALL.length} with your own eyes.` : `Eres <b>Maestro del cielo</b>: has visto los ${PASS_ALL.length} con tus propios ojos.`) : en ? 'Open any object, find it in the real sky and tap «👁️ I\'ve seen it»: its card comes to life.' : 'Abre cualquier objeto, búscalo en el cielo real y pulsa «👁️ Lo he visto»: su cromo cobra vida.'}${st ? ` 🔥 ${en ? 'Streak' : 'Racha'}: ${st} ${st === 1 ? (en ? 'night' : 'noche') : (en ? 'nights' : 'noches')}.` : ''}</p>
    <div class="albBadges"></div></div>`;
  const bgs = head.querySelector('.albBadges');
  for (const [, ico, es, en2, ok] of BADGES) { const on = ok(ME.seen), d = document.createElement('button'); d.type = 'button'; d.className = on ? 'on' : ''; d.textContent = ico; d.title = en ? en2 : es; d.onclick = () => toast(`${ico} ${en ? en2 : es}${on ? ' ✅' : (en ? ' · not yet' : ' · aún no')}`); bgs.append(d); }
  box.append(head);
  if (done) { const dip = document.createElement('button'); dip.type = 'button'; dip.className = 'btn gold'; dip.textContent = `🏅 ${en ? 'My Sky master diploma' : 'Mi diploma de Maestro del cielo'}`; dip.onclick = () => shareDiplomaCard(); box.append(dip); }
  // Cromo secreto: con el álbum incompleto solo se ve el hueco con interrogación
  const sec = document.createElement('div'); sec.className = 'albSecret';
  if (done) {
    const seen = ME.seen[SECRET[0]];
    sec.innerHTML = `<button type="button" class="albCard${seen ? ' ok' : ''}"><img src="img/${PASS_IMG[SECRET[0]]}" alt=""><div><b>${en ? SECRET[3] : SECRET[2]}</b><small>${seen ? `✅ ${new Date(seen.t).toLocaleDateString(S.lang, { day: 'numeric', month: 'short' })}` : `🔒 ${en ? 'to discover' : 'por descubrir'}`}</small></div></button>
      <div><div class="mini">💎 ${en ? 'Secret card no. 29' : 'Cromo secreto nº 29'}</div><p class="note">${seen ? (en ? 'You found it too. Few people have seen it: <b>300,000 stars</b> in a ball, 25,000 light-years away.' : 'También lo has encontrado. Poca gente lo ha visto: <b>300.000 estrellas</b> en una bola, a 25.000 años luz.')
        : (en ? 'Your prize for completing the album: a ball of <b>300,000 stars</b>, 25,000 light-years away. Find it with binoculars in Hercules (best from spring to autumn) and tap «I\'ve seen it».' : 'Tu premio por completar el álbum: una bola de <b>300.000 estrellas</b> a 25.000 años luz. Búscala con prismáticos en Hércules (mejor de primavera a otoño) y pulsa «Lo he visto».')}</p></div>`;
    sec.querySelector('button').onclick = () => { const e = CATALOG.find(x => x.id === SECRET[0]); if (e) { closeModals(); openInfo(e); pointTo(e); } };
  } else sec.innerHTML = `<div class="albCard mystery"><span>?</span></div><div><div class="mini">💎 ${en ? 'Secret card no. 29' : 'Cromo secreto nº 29'}</div><p class="note">${en ? `Complete the album to discover it. ${PASS_ALL.length - n} to go.` : `Completa el álbum para descubrirlo. Te faltan ${PASS_ALL.length - n}.`}</p></div>`;
  for (const c of PASS) {
    const got = c.items.filter(i => ME.seen[i[0]]).length;
    box.append(Object.assign(document.createElement('div'), { className: 'mini', textContent: `${PASS_CAT[c.cat][en ? 1 : 0]} · ${got} ${en ? 'of' : 'de'} ${c.items.length}` }));
    const grid = document.createElement('div'); grid.className = 'albGrid';
    for (const [id, ico, es, en2] of c.items) {
      const seen = ME.seen[id];
      const r = document.createElement('button'); r.type = 'button'; r.className = 'albCard' + (seen ? ' ok' : '') + (PASS_PHASE[id] ? ' ' + PASS_PHASE[id] : '') + (PASS_IMG[id]?.startsWith('planets') ? ' disc' : '');
      r.innerHTML = `<img src="img/${PASS_IMG[id]}" alt="" loading="lazy"><i class="sh"></i><div><b>${shortName(en ? en2 : es)}</b><small>${seen ? `✅ ${new Date(seen.t).toLocaleDateString(S.lang, { day: 'numeric', month: 'short' })}${seen.place ? ` · ${seen.place}` : ''}` : `🔒 ${en ? 'to discover' : 'por descubrir'}`}</small></div>`;
      r.onclick = () => { const key = id.startsWith('moon') ? 'moon' : id === 'starlink' ? null : id; const e = key && CATALOG.find(x => x.id === key); if (e) { closeModals(); openInfo(e); pointTo(e); } else if (id === 'starlink') { S.layers.starlink = true; applyLayers(); closeModals(); toast(en ? 'Starlink layer on: tap a moving dot' : 'Capa Starlink activada: toca un punto que se mueva'); } };
      grid.append(r);
    }
    box.append(grid);
  }
  box.append(sec);
  const sh = document.createElement('button'); sh.type = 'button'; sh.className = 'btn'; sh.textContent = `📤 ${en ? 'Share my album' : 'Compartir mi álbum'}`;
  sh.onclick = () => shareAlbumCard(); box.append(sh);
}
async function shareAlbumCard() {
  track('tarjeta-album');
  const en = S.lang === 'en', W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const items = PASS.flatMap(cat => cat.items), n = PASS_ALL.filter(k => ME.seen[k]).length;
  const ims = await Promise.all(items.map(i => loadImg(`img/${PASS_IMG[i[0]]}`)));
  cardBase(g, W, H);
  txt(g, `${ME.name ? ME.name.toUpperCase() + ' · ' : ''}${en ? 'MY SKY ALBUM' : 'MI ÁLBUM DEL CIELO'}`, 56, 110, 32, '#7dd3fc', 800, 'left', 4);
  txt(g, `${n}`, 50, 300, 190, '#fde68a', 900); g.font = '900 190px system-ui, sans-serif'; const wN = g.measureText(`${n}`).width;
  txt(g, `/ ${PASS_ALL.length}`, 70 + wN, 300, 80, '#fff', 800);
  txt(g, en ? 'seen with my own eyes' : 'vistos con mis propios ojos', 56, 370, 44, '#fff', 700);
  const on = BADGES.filter(b => b[4](ME.seen)).map(b => b[1]).join(' ');
  if (on) txt(g, on, 56, 440, 48, '#fff', 400);
  const cols = 6, gx = 14, cw = (W - 72 - (cols - 1) * gx) / cols, chh = 216, y0 = 490;
  items.forEach(([id, , es, en2], i) => {
    const seen = !!ME.seen[id], x = 36 + (i % cols) * (cw + gx), y = y0 + Math.floor(i / cols) * (chh + gx);
    drawCromo(g, ims[i], x, y, cw, chh, { name: tinyName(en ? en2 : es), sub: seen ? '✅' : '🔒', gold: seen, locked: !seen, full: !PASS_IMG[id].startsWith('planets'), nameSize: 19 });
  });
  cardFooter(g, W, H, `darwincaos.com · ${en ? 'Start your own sky album' : 'Empieza tu álbum del cielo'}`);
  await shareCard(c, en ? 'my-sky-album.png' : 'mi-album-del-cielo.png', en ? 'My sky album' : 'Mi álbum del cielo', en ? 'How many have you seen with your own eyes?' : '¿Cuántos has visto tú con tus propios ojos?');
}
// Diploma de Maestro del cielo (1080×1920), dorado, con los 28 cromos
async function shareDiplomaCard() {
  track('tarjeta-diploma');
  const en = S.lang === 'en', W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const items = PASS.flatMap(cat => cat.items), secret = !!ME.seen[SECRET[0]];
  const ims = await Promise.all(items.map(i => loadImg(`img/${PASS_IMG[i[0]]}`)));
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#1a1405'); bg.addColorStop(0.5, '#0b1430'); bg.addColorStop(1, '#1a1405'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(253,230,138,${Math.random() * 0.5})`; g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 2, 0, 7); g.fill(); }
  const gold = g.createLinearGradient(0, 0, W, 0); gold.addColorStop(0, '#b45309'); gold.addColorStop(0.3, '#fde68a'); gold.addColorStop(0.5, '#fff7c2'); gold.addColorStop(0.7, '#fde68a'); gold.addColorStop(1, '#b45309');
  rrect(g, 30, 30, W - 60, H - 60, 44); g.lineWidth = 10; g.strokeStyle = gold; g.stroke();
  rrect(g, 52, 52, W - 104, H - 104, 32); g.lineWidth = 2; g.strokeStyle = 'rgba(253,230,138,.5)'; g.stroke();
  txt(g, '👑', W / 2, 220, 130, '#fff', 400, 'center');
  txt(g, en ? 'DIPLOMA' : 'DIPLOMA', W / 2, 300, 40, '#fde68a', 800, 'center', 14);
  g.fillStyle = gold; g.font = '900 96px system-ui, -apple-system, sans-serif'; g.textAlign = 'center'; g.fillText(en ? 'Sky master' : 'Maestro del cielo', W / 2, 410);
  fitTxt(g, ME.name || (en ? 'Sky observer' : 'Observador del cielo'), W / 2, 510, 70, '#fff', 800, W - 200, 'center');
  txt(g, en ? `has seen with their own eyes all ${PASS_ALL.length} objects` : `ha visto con sus propios ojos los ${PASS_ALL.length} objetos`, W / 2, 580, 38, '#e2e8f0', 600, 'center');
  txt(g, en ? 'of the Sky album' : 'del Álbum del cielo', W / 2, 628, 38, '#e2e8f0', 600, 'center');
  const when = new Date(ME.done || Date.now()).toLocaleDateString(S.lang, { day: 'numeric', month: 'long', year: 'numeric' });
  txt(g, `${when}${secret ? (en ? ' · 💎 + secret card' : ' · 💎 + cromo secreto') : ''}`, W / 2, 690, 34, '#fde68a', 700, 'center');
  const cols = 7, gx = 12, cw = (W - 140 - (cols - 1) * gx) / cols, chh = 214, y0 = 760;
  items.forEach(([id, , es, en2], i) => drawCromo(g, ims[i], 70 + (i % cols) * (cw + gx), y0 + Math.floor(i / cols) * (chh + gx), cw, chh, { name: tinyName(en ? en2 : es), gold: true, full: !PASS_IMG[id].startsWith('planets'), nameSize: 15 }));
  cardFooter(g, W, H - 40, `darwincaos.com · ${en ? 'Can you complete it?' : '¿Te atreves a completarlo?'}`);
  await shareCard(c, en ? 'sky-master-diploma.png' : 'diploma-maestro-del-cielo.png', en ? 'Sky master' : 'Maestro del cielo', en ? 'I have completed the Sky album of Planetarium by DarwinCaos. Can you?' : 'He completado el Álbum del cielo del Planetarium by DarwinCaos. ¿Te atreves?');
}
// Celebración al completar el álbum: lluvia de estrellas fugaces y el diploma
function albumParty() {
  const en = S.lang === 'en', d = document.createElement('div'); d.className = 'albParty';
  d.innerHTML = `${Array.from({ length: 14 }, (_, i) => `<i style="left:${Math.round(Math.random() * 100)}%;top:${Math.round(Math.random() * 50) - 10}%;animation-delay:${(i * 0.18).toFixed(2)}s"></i>`).join('')}
    <div class="box"><span>👑</span><b>${en ? 'Album complete!' : '¡Álbum completo!'}</b><p>${en ? `You are a <b>Sky master</b>. Your prize: the diploma and a <b>secret card</b> waiting in your album.` : `Eres <b>Maestro del cielo</b>. Tu premio: el diploma y un <b>cromo secreto</b> que te espera en el álbum.`}</p>
    <button type="button" class="btn gold">🏅 ${en ? 'See my diploma' : 'Ver mi diploma'}</button><button type="button" class="btn ghost">${en ? 'Go to my album' : 'Ir a mi álbum'}</button></div>`;
  const [dip, alb] = d.querySelectorAll('button');
  dip.onclick = e => { e.stopPropagation(); shareDiplomaCard(); };
  alb.onclick = e => { e.stopPropagation(); d.remove(); closeInfo?.(); S.meTab = 'pass'; if (!$('modalMe').classList.contains('open')) toggleModal('modalMe'); $('meBody').scrollTop = 0; renderMe(); };
  d.onclick = () => d.remove();
  document.body.append(d);
}
// Dibujo del Sol tapado por la Luna, con la proporción real del eclipse
function eclSun(e, size) {
  const ob = Math.max(0, Math.min(1, e.obscuration)), r = size / 2;
  let moon;
  if (e.kind === 'total') moon = `<i style="left:0;top:0;width:${size}px;height:${size}px"></i>`;
  else if (e.kind === 'annular') { const k = Math.sqrt(ob); moon = `<i style="left:${r * (1 - k)}px;top:${r * (1 - k)}px;width:${size * k}px;height:${size * k}px"></i>`; }
  else { let lo = 0, hi = 2; for (let i = 0; i < 40; i++) { const d = (lo + hi) / 2, f = (2 * Math.acos(d / 2) - d / 2 * Math.sqrt(4 - d * d)) / Math.PI; if (f > ob) lo = d; else hi = d; } const d = lo * r; moon = `<i style="left:${(d * 0.8).toFixed(1)}px;top:${(-d * 0.6).toFixed(1)}px;width:${size}px;height:${size}px"></i>`; }
  return `<div class="eSun${e.kind === 'total' ? ' total' : ''}" style="width:${size}px;height:${size}px">${moon}</div>`;
}
function renderEclipses(box, en) {
  const list = solarEclipses(6), now = simDate(), city = S.place.name.split(',')[0];
  const KIND = { total: en ? 'Total' : 'Total', annular: en ? 'Annular' : 'Anular', partial: en ? 'Partial' : 'Parcial' };
  const vis = list.filter(e => e.peak.altitude > 0);
  const big = list.find(e => e.peak.altitude > 0 && e.obscuration > 0.5);
  if (big) {
    const d = big.peak.time.date, days = Math.ceil((d - now) / 864e5);
    const card = document.createElement('div'); card.className = 'eclHero';
    card.innerHTML = `${eclSun(big, 96)}<div class="k">${en ? `NEXT BIG SOLAR ECLIPSE FROM ${city.toUpperCase()}` : `PRÓXIMO GRAN ECLIPSE DE SOL DESDE ${city.toUpperCase()}`}</div>
      <b class="d">${d.toLocaleDateString(S.lang, { day: 'numeric', month: 'long', year: 'numeric', ...tzOpt() })}</b>
      <p>${big.kind === 'total' ? (en ? 'The Moon will cover the <b>whole Sun</b>: a total eclipse!' : 'La Luna tapará <b>todo el Sol</b>: ¡eclipse total!') : big.kind === 'annular' ? (en ? `Annular: a ring of fire, <b>${fmtNum(big.obscuration * 100)} %</b> covered.` : `Anular: un anillo de fuego, <b>${fmtNum(big.obscuration * 100)} %</b> tapado.`) : (en ? `The Moon will cover <b>${fmtNum(big.obscuration * 100)} %</b> of the Sun.` : `La Luna tapará el <b>${fmtNum(big.obscuration * 100)} %</b> del Sol.`)}</p>
      <div class="cd"><div>${fmtNum(days)}<small>${en ? 'days' : 'días'}</small></div><div>${fmtHM(d)}<small>${en ? 'maximum' : 'máximo'}</small></div><div>${fmtNum(big.peak.altitude)}°<small>${en ? 'Sun height' : 'altura'}</small></div></div>
      <p class="where note">${en ? 'Checking where it will be total…' : 'Comprobando dónde será total…'}</p>`;
    box.append(card);
    const where = card.querySelector('.where');
    setTimeout(() => { const tc = totalityCities(d); where.textContent = big.kind === 'total' ? (en ? '🎉 It will be TOTAL where you are!' : '🎉 ¡Desde donde estás será TOTAL!') : tc.length ? (en ? `To see it total, travel to: ${tc.join(', ')}.` : `Para verlo total, viaja a: ${tc.join(', ')}.`) : (en ? 'It will not be total in any of our reference cities.' : 'No será total en ninguna de nuestras ciudades de referencia.'); }, 60);
    const row = document.createElement('div'); row.className = 'btn-row';
    const kind = KIND[big.kind].toUpperCase();
    const cal = document.createElement('button'); cal.type = 'button'; cal.className = 'btn'; cal.textContent = `📅 ${en ? 'Add to calendar' : 'Añadir al calendario'}`;
    cal.onclick = () => addToCalendar({ title: `🌑 ${en ? 'Solar eclipse' : 'Eclipse de Sol'} (${kind})`, start: big.partial_begin?.time.date || d, end: big.partial_end?.time.date || new Date(+d + 3600e3), alarm: 60 * 24, desc: en ? 'Never look at the Sun without certified eclipse glasses.' : 'Nunca mires al Sol sin gafas de eclipse homologadas.', link: deepLink('sun', d) });
    const sky = document.createElement('button'); sky.type = 'button'; sky.className = 'btn ghost'; sky.textContent = `🔭 ${en ? 'See it in the sky' : 'Verlo en el cielo'}`;
    sky.onclick = () => goToEvent('sun', d);
    row.append(cal, sky); box.append(row);
    const v = topicVideo('eclipse-solar'); if (v) { const a = Object.assign(document.createElement('a'), { className: 'btn yt', href: v.url, target: '_blank', rel: 'noopener', textContent: `▶ ${v.titulo}` }); a.style.textDecoration = 'none'; box.append(a); }
  }
  box.append(Object.assign(document.createElement('div'), { className: 'mini', textContent: en ? `☀️ Upcoming solar eclipses, as seen from ${city}` : `☀️ Próximos eclipses de Sol, tal como se verán desde ${city}` }));
  if (!vis.length) box.append(Object.assign(document.createElement('p'), { className: 'note', textContent: en ? 'None in the coming years.' : 'Ninguno en los próximos años.' }));
  vis.forEach(e => {
    const d = e.peak.time.date, r = document.createElement('button'); r.type = 'button'; r.className = 'eclRow';
    const alt = e.peak.altitude, hint = alt < 10 ? (en ? 'very low: find a clear horizon' : 'muy bajo: busca horizonte despejado') : '';
    r.innerHTML = `${eclSun(e, 52)}<div><div class="w">${d.toLocaleDateString(S.lang, { day: 'numeric', month: 'short', year: 'numeric', ...tzOpt() })} · ${fmtHM(d)}</div>
      <b>${KIND[e.kind]} · ${fmtNum(e.obscuration * 100)} % ${en ? 'covered' : 'tapado'}</b><small>☀️ ${en ? `Sun ${fmtNum(alt)}° high` : `Sol a ${fmtNum(alt)}° de altura`}${hint ? ` · ${hint}` : ''}</small></div>`;
    r.onclick = () => goToEvent('sun', d); box.append(r);
  });
  box.append(Object.assign(document.createElement('p'), { className: 'note eclWarn', textContent: en ? '⚠️ Never look at the Sun without certified eclipse glasses (ISO 12312-2), not even during a partial eclipse.' : '⚠️ Nunca mires al Sol sin gafas de eclipse homologadas (ISO 12312-2), ni siquiera durante un eclipse parcial.' }));
}

// ───────────── Guía de bienvenida (4 tarjetas, solo la primera vez) ─────────────
const TOUR_KEY = 'dc_guia_vista';
const tourDone = () => { try { return localStorage.getItem(TOUR_KEY) === '1'; } catch { return true; } };
const TOUR = [
  { target: '#compass', ico: '📱', es: ['Mueve el móvil', 'Apunta al cielo y verás lo que tienes delante, incluso lo que hay bajo tus pies.'], en: ['Move your phone', 'Point it at the sky to see what is in front of you — even what lies beneath your feet.'] },
  { target: '.bottom', ico: '👆', es: ['Toca cualquier astro', 'Descubre qué es, sus vídeos y míralo en 3D. También puedes buscarlo aquí.'], en: ['Tap anything in the sky', 'Find out what it is, watch its videos and see it in 3D. You can also search for it here.'] },
  { target: '#dockCal', ico: '🌤️', es: ['¿Qué ver esta noche?', 'Si estará despejado, los eventos y la ISS… y te avisamos en tu calendario.'], en: ['What to see tonight?', 'Whether it will be clear, events and the ISS… with reminders in your calendar.'] },
  { target: '#dockMe', ico: '✨', es: ['Tu cielo', 'Tu edad en otros planetas y la estrella cuya luz salió cuando naciste.'], en: ['Your sky', 'Your age on other planets and the star whose light left it when you were born.'] },
];
// Guía de novedades del sitio del socio: se abre con ?novedades (p. ej. fundacionastrohita.darwincaos.com/?novedades)
let tourSensor = null;
const zenithRect = () => { const d = Math.min(innerWidth, innerHeight) * 0.34; return { left: innerWidth / 2 - d / 2, top: innerHeight / 2 - d / 2, width: d, height: d, round: true }; };
const TOUR_SOCIO = SOCIO ? [
  { ico: '🔭', img: SOCIO.logo, es: [`Planetarium · ${SOCIO.nombre}`, `Esta es la versión del planetario de DarwinCaos para la ${SOCIO.nombre}: desde la pantalla de inicio sale «con la» y su logo. Te enseñamos lo nuevo en unos pasos.`],
    en: [`Planetarium · ${SOCIO.nombre}`, `This is DarwinCaos' planetarium for the ${SOCIO.nombre}: the start screen shows “with” and their logo. Here is what's new, step by step.`] },
  { target: '#placeBtn', ico: '📍', es: ['El cielo desde La Hita', 'La app se abre con el cielo tal como se ve desde el Complejo Astronómico La Hita. Aquí se puede cambiar a cualquier otro lugar.'],
    en: ['The sky from La Hita', 'The app opens with the sky as seen from the La Hita Astronomical Complex. You can change the place here.'] },
  { target: '#compass', ico: '🧭', es: ['Su logo en la brújula', 'La brújula lleva el logo de La Hita. La marca roja del borde sigue señalando el Norte y, al tocarla, el cielo gira para mirar al Norte.'],
    en: ['Their logo on the compass', 'The compass shows the La Hita logo. The red mark on the edge still points North; tap it to face North.'] },
  { rect: zenithRect, ico: '⬆️', prep: () => { tourSensor ??= S.sensor; if (S.sensor) setSensor(false); S.viewAz = 180; S.viewAlt = 89; }, wait: 900,
    es: ['Y en lo alto del cielo', 'Al mirar justo hacia arriba aparece la rosa de los vientos con el logo de La Hita en el centro, siempre derecho mires hacia donde mires.'],
    en: ['And straight overhead', 'Looking straight up you find the compass rose with the La Hita logo in the middle, always upright.'] },
  { target: '#dockCal', ico: '📅', prep: () => { S.viewAlt = 35; }, es: ['El calendario', 'Aquí están los eventos del cielo… y ahora también una pestaña propia de la fundación.'],
    en: ['The calendar', 'Sky events are here… and now also a tab of the foundation’s own.'] },
  { target: '#tabSocio', ico: '🗓️', modal: true, wait: 1400, prep: () => { if (!$('modalCal').classList.contains('open')) toggleModal('modalCal'); S.calTab = 'socio'; renderCal(); },
    es: ['Su agenda, siempre al día', 'Las actividades del observatorio salen de su propia web y se actualizan solas: fecha, hora, avisos como «aforo completo», enlace para reservar y botón para añadirla al calendario del móvil.'],
    en: ['Their agenda, always up to date', 'Observatory activities come straight from their website and update on their own, with booking links and “add to calendar”.'] },
  { target: '.socio-videos', ico: '▶️', modal: true, wait: 700, prep: () => { const v = document.querySelector('.socio-videos'); v?.scrollIntoView({ block: 'start' }); },
    es: ['Sus vídeos', 'Debajo están los vídeos de su canal de YouTube. Cuando suban uno nuevo, aparecerá aquí automáticamente.'],
    en: ['Their videos', 'Below are the videos from their YouTube channel. New uploads appear here automatically.'] },
  { ico: '✨', prep: () => { closeModals(); },
    es: ['Y todo el planetario', 'Lo demás sigue igual: más de 8.800 estrellas, planetas en 3D, la ISS, eclipses y los vídeos de DarwinCaos en cada astro. Gratis, sin registro y sin instalar nada.'],
    en: ['And the whole planetarium', 'Everything else stays: 8,800+ stars, 3D planets, the ISS, eclipses and DarwinCaos videos on every object. Free, no sign-up, nothing to install.'] },
] : null;
let tourStep = 0, tourList = TOUR;
function startTour(list = TOUR) {
  if (OBJ?.active) return;
  closeModals(); closeInfo(); hideNewVideo();
  tourList = list; tourStep = 0; $('tour').hidden = false; document.body.classList.add('touring'); paintTour();
  track('guia', { paso: 'inicio', guia: list === TOUR ? 'bienvenida' : 'novedades' });
}
function endTour(skipped) {
  $('tour').hidden = true; document.body.classList.remove('touring', 'tour-modal');
  if (tourList === TOUR) { try { localStorage.setItem(TOUR_KEY, '1'); } catch { } }
  else { closeModals(); if (tourSensor) setSensor(true); tourSensor = null; }
  track('guia', { paso: skipped ? 'saltada' : 'completa', guia: tourList === TOUR ? 'bienvenida' : 'novedades' });
}
let tourPaintGen = 0;
function paintTour() {
  const t = tourList[tourStep], gen = ++tourPaintGen;
  document.body.classList.toggle('tour-modal', !!t.modal);
  if (t.prep && !t.prepped) { t.prepped = true; t.prep(); $('tourRing').hidden = true; setTimeout(() => { if (gen === tourPaintGen) { paintTourNow(); t.prepped = false; } }, t.wait || 450); paintTourCard(t); return; }
  paintTourNow();
}
function paintTourCard(t) {
  const en = S.lang === 'en', [title, text] = t[en ? 'en' : 'es'], last = tourStep === tourList.length - 1;
  if (t.img) $('tourIco').replaceChildren(Object.assign(document.createElement('img'), { src: t.img, alt: '', style: 'height:64px;width:auto' }));
  else $('tourIco').textContent = t.ico;
  $('tourTitle').textContent = title; $('tourText').textContent = text;
  $('tourNext').textContent = last ? (en ? 'Start exploring' : 'Empezar a explorar') : (en ? 'Next' : 'Siguiente');
  $('tourSkip').textContent = en ? 'Skip' : 'Saltar';
  $('tourDots').replaceChildren(...tourList.map((_, i) => Object.assign(document.createElement('i'), { className: i === tourStep ? 'on' : '' })));
}
function paintTourNow() {
  const t = tourList[tourStep];
  paintTourCard(t);
  // Foco luminoso sobre el botón real
  const el = t.target ? document.querySelector(t.target) : null, r = t.rect ? t.rect() : el?.getBoundingClientRect();
  const ring = $('tourRing');
  if (r && r.width) { const pad = 8; Object.assign(ring.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px`, borderRadius: r.round ? '50%' : (el && getComputedStyle(el).borderRadius) || '16px' }); ring.hidden = false; }
  else ring.hidden = true;
  // La tarjeta se coloca lejos del botón señalado
  $('tourCard').classList.toggle('up', !!t.modal || (!!r && r.top > innerHeight * 0.55));
}
$('tourNext').onclick = () => { if (tourStep < tourList.length - 1) { tourStep++; paintTour(); } else endTour(false); };
$('tourSkip').onclick = () => endTour(true);
{ let x0 = null; const t = $('tour');
  t.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  t.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (dx < -50 && tourStep < tourList.length - 1) { tourStep++; paintTour(); } else if (dx > 50 && tourStep > 0) { tourStep--; paintTour(); } }); }
addEventListener('resize', () => { if (!$('tour').hidden) paintTourNow(); });
$('tourAgain').onclick = () => { closeModals(); setTimeout(() => startTour(), 200); };

// Quien probó el diseño de pruebas (eliminado) vuelve al de siempre
try { localStorage.removeItem('dc_ui'); } catch { }

// ───────────── Opinión de los usuarios ─────────────
// Tarjeta con 1-5 estrellas y comentario opcional, anónima (sin correo ni nombre). Sale una sola vez, en un buen momento (a partir de la 3.ª visita,
// al salir del modo Objeto o tras marcar algo como visto), y también desde «Acerca de». Cada opinión se envía a la
// hoja de Google del equipo (FEEDBACK_URL) y la nota, además, a Umami. Si aún no hay hoja o no hay conexión, se guarda
// en el móvil y se reintenta al abrir la app.
const FEEDBACK_URL = 'https://script.google.com/macros/s/AKfycby4PkQrnHXDPvCXvL5XBqamP6wlN9UdDNbhUCumE-n8l9DWjoKHH3I4Ix8PWzNCgWJM6A/exec'; // dirección de la «aplicación web» de Google Apps Script que guarda en la hoja
const USE_KEY = 'dc_uso', RATE_KEY = 'dc_opinion';
const USE = (() => { try { return Object.assign({ first: Date.now(), visits: 0, lastVisit: 0, objeto: 0 }, JSON.parse(localStorage.getItem(USE_KEY) || '{}')); } catch { return { first: Date.now(), visits: 0, lastVisit: 0, objeto: 0 }; } })();
const RATE = (() => { try { return Object.assign({ sent: 0, asked: 0, queue: [], uid: null }, JSON.parse(localStorage.getItem(RATE_KEY) || '{}')); } catch { return { sent: 0, asked: 0, queue: [], uid: null }; } })();
RATE.uid ||= (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)); // identificador anónimo de este móvil
const saveUse = () => { try { localStorage.setItem(USE_KEY, JSON.stringify(USE)); } catch { } };
const saveRate = () => { try { localStorage.setItem(RATE_KEY, JSON.stringify(RATE)); } catch { } };
if (Date.now() - USE.lastVisit > 30 * 60e3) { USE.visits++; } USE.lastVisit = Date.now(); saveUse(); // una visita = abrir la app tras 30 min sin usarla
let rateScore = 0;
const RATE_TXT = {
  es: { title: '💬 ¿Qué te parece Planetarium by DarwinCaos?', lead: 'Tu opinión nos ayuda a mejorarlo. Solo te llevará un momento.', hints: ['', 'No me gusta', 'Mejorable', 'Está bien', 'Me gusta', '¡Me encanta!'],
    ph: '¿Qué es lo que más te gusta? ¿Qué echas en falta o qué mejorarías? (opcional)', send: 'Enviar', later: 'Ahora no',
    legal: 'Tu opinión es anónima: guardamos tu valoración, tu comentario y datos de uso de la app, solo para mejorarla. Se conservan como máximo 2 años.', thanks: '🙏 ¡Gracias por tu opinión!' },
  en: { title: '💬 What do you think of Planetarium by DarwinCaos?', lead: 'Your feedback helps us improve it. It only takes a moment.', hints: ['', "I don't like it", 'Could be better', "It's OK", 'I like it', 'I love it!'],
    ph: 'What do you like most? What is missing or what would you improve? (optional)', send: 'Send', later: 'Not now',
    legal: 'Your feedback is anonymous: we store your rating, your comment and app usage data, only to improve it. Kept for up to 2 years.', thanks: '🙏 Thanks for your feedback!' } };
function paintRate() {
  const t = RATE_TXT[S.lang === 'en' ? 'en' : 'es'];
  $('rateTitle').textContent = t.title; $('rateLead').textContent = t.lead; $('rateText').placeholder = t.ph;
  $('rateSend').textContent = t.send; $('rateLater').textContent = t.later; $('rateLegal').textContent = t.legal;
  $('rateStars').replaceChildren(...[1, 2, 3, 4, 5].map(n => { const b = document.createElement('button'); b.type = 'button'; b.textContent = '★'; b.className = n <= rateScore ? 'on' : ''; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', n === rateScore); b.setAttribute('aria-label', `${n} / 5`); b.onclick = () => { rateScore = n; paintRate(); }; return b; }));
  $('rateHint').textContent = t.hints[rateScore];
  $('rateSend').disabled = !rateScore;
}
function openRate(origen) {
  rateScore = 0; $('rateText').value = ''; $('rateHp').value = '';
  paintRate();
  $('modalRate').dataset.origen = origen;
  if (!$('modalRate').classList.contains('open')) toggleModal('modalRate');
  RATE.asked = Date.now(); saveRate();
  track('opinion-abierta', { origen });
}
// ¿Es buen momento para pedir opinión? Solo una vez (o de nuevo a los 90 días si se cerró sin contestar)
function maybeAskRate(motivo) {
  if (RATE.sent || USE.visits < 3 || Date.now() - USE.first < 2 * 864e5) return;
  if (RATE.asked && Date.now() - RATE.asked < 90 * 864e5) return;
  if (document.querySelector('.modal.open') || $('infoCard').classList.contains('open') || OBJ?.active || document.body.classList.contains('touring')) return;
  setTimeout(() => { if (!document.querySelector('.modal.open') && !OBJ?.active) openRate(motivo); }, 1200);
}
function feedbackPayload() {
  const t = new Date();
  return { app: 'planetario', fecha: t.toISOString(), nota: rateScore, comentario: $('rateText').value.trim().slice(0, 1000), correo: '',
    origen: $('modalRate').dataset.origen || '', version: APP_VERSION, idioma: S.lang, plataforma: isStandalone() ? 'app-instalada' : 'navegador',
    sistema: /iPhone|iPad/.test(navigator.userAgent) ? 'iOS' : /Android/.test(navigator.userAgent) ? 'Android' : /Mac/.test(navigator.userAgent) ? 'Mac' : /Windows/.test(navigator.userAgent) ? 'Windows' : 'otro',
    dias_uso: Math.floor((Date.now() - USE.first) / 864e5), visitas: USE.visits, modo_objeto: USE.objeto, vistos_pasaporte: Object.keys(ME.seen).length, usuario: RATE.uid };
}
// Envío a la hoja: «no-cors» con texto plano (Apps Script no responde a la comprobación previa del navegador)
function flushFeedback() {
  if (!FEEDBACK_URL || !RATE.queue.length || !navigator.onLine) return;
  const item = RATE.queue[0];
  fetch(FEEDBACK_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(item) })
    .then(() => { RATE.queue.shift(); saveRate(); if (RATE.queue.length) setTimeout(flushFeedback, 800); })
    .catch(() => { });
}
$('rateSend').onclick = () => {
  if (!rateScore) return;
  if ($('rateHp').value) { closeModals(); return; } // relleno por un robot
  const p = feedbackPayload();
  track('valoracion', { nota: rateScore, origen: p.origen, comentario: p.comentario ? 'si' : 'no' });
  RATE.queue.push(p); RATE.sent = Date.now(); saveRate();
  flushFeedback();
  closeModals(); showThanks();
};
// Cartel de agradecimiento: se cierra con ✕ o solo a los 5 segundos
let thanksTimer = 0;
function showThanks() {
  const en = S.lang === 'en', c = $('thanksCard');
  $('thanksTitle').textContent = en ? 'Thank you for your feedback!' : '¡Gracias por tu opinión!';
  $('thanksText').textContent = en ? 'It helps us improve Planetarium by DarwinCaos. We read every comment.' : 'Nos ayuda a mejorar Planetarium by DarwinCaos. Leemos todos los comentarios.';
  $('thanksClose').setAttribute('aria-label', en ? 'Close' : 'Cerrar');
  c.classList.remove('out'); c.hidden = false;
  clearTimeout(thanksTimer); thanksTimer = setTimeout(hideThanks, 5000);
}
function hideThanks() { const c = $('thanksCard'); if (c.hidden) return; clearTimeout(thanksTimer); c.classList.add('out'); setTimeout(() => { c.hidden = true; c.classList.remove('out'); }, 350); }
$('thanksClose').onclick = hideThanks;
$('rateLater').onclick = () => { track('opinion-cerrada', { origen: $('modalRate').dataset.origen || '' }); closeModals(); };
$('rateAgain').onclick = () => { closeModals(); setTimeout(() => openRate('acerca-de'), 150); };
addEventListener('online', flushFeedback);
setTimeout(flushFeedback, 5000);
setTimeout(() => maybeAskRate('visitas'), 60e3); // en una visita normal, tras un minuto usando la app

// ───────────── Llegadas desde los vídeos del canal ─────────────
// Los enlaces de las descripciones llevan utm_source/utm_medium/utm_campaign (Umami los reconoce solo, en su
// informe UTM). Además se registra un evento «llegada» con el vídeo, y a los pocos segundos se limpian esas
// etiquetas de la dirección (para que no se copien al compartir), una vez que Umami ya ha contado la visita.
if (params.get('utm_source')) {
  const origen = { origen: params.get('utm_source'), medio: params.get('utm_medium') || '', video: params.get('utm_campaign') || '', lugar: params.get('utm_content') || '', abre: params.get('obj') || 'inicio' };
  setTimeout(() => {
    track('llegada', origen);
    const u = new URL(location.href);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(k => u.searchParams.delete(k));
    history.replaceState(history.state, '', u.pathname + (u.search || '') + u.hash);
  }, 5000);
}

// ?no-contar / ?contar (el aviso a Umami ya lo hace index.html antes de cargar Umami): confirmación y dirección limpia
if (params.has('no-contar') || params.has('contar')) {
  const off = params.has('no-contar');
  setTimeout(() => toast(off ? (S.lang === 'en' ? '📊 This device no longer counts in the statistics' : '📊 Este dispositivo ya no cuenta en las estadísticas')
    : (S.lang === 'en' ? '📊 This device counts in the statistics again' : '📊 Este dispositivo vuelve a contar en las estadísticas')), 1500);
  const u = new URL(location.href); u.searchParams.delete('no-contar'); u.searchParams.delete('contar');
  history.replaceState(history.state, '', u.pathname + (u.search || '') + u.hash);
}

// ───────────── Teclado del móvil ─────────────
// En iPhone, al abrirse el teclado la pantalla no se reduce: un panel anclado abajo queda detrás del teclado.
// Mientras el teclado esté abierto, el panel abierto se coloca en la zona visible (visualViewport) y el campo
// en el que se escribe se desplaza a la vista.
function fitModalToKeyboard() {
  const vv = window.visualViewport, m = document.querySelector('.modal.open');
  document.querySelectorAll('.modal.kb').forEach(x => { if (x !== m) { x.classList.remove('kb'); x.style.top = x.style.maxHeight = ''; } });
  if (!vv || !m) return;
  const kb = innerHeight - vv.height - vv.offsetTop, typing = m.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if (kb > 80 && typing) {
    m.classList.add('kb');
    m.style.top = `${Math.round(vv.offsetTop + 8)}px`; m.style.maxHeight = `${Math.round(vv.height - 16)}px`;
    setTimeout(() => document.activeElement?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }), 60);
  } else if (m.classList.contains('kb')) { m.classList.remove('kb'); m.style.top = m.style.maxHeight = ''; }
}
// Buscador en el móvil: con el teclado abierto, la barra se queda justo encima del teclado y los resultados encima de ella
function fitSearchToKeyboard() {
  const vv = window.visualViewport, bar = document.querySelector('.bottom'), list = $('modalSky');
  if (!bar || !list) return;
  const kb = vv ? innerHeight - vv.height - vv.offsetTop : 0, typing = document.activeElement === $('search');
  if (vv && kb > 80 && typing) {
    const h = bar.offsetHeight, top = vv.offsetTop + vv.height - h - 8;
    bar.style.top = `${Math.round(top)}px`; bar.style.bottom = 'auto';
    list.style.top = `${Math.round(vv.offsetTop + 8)}px`; list.style.bottom = 'auto'; list.style.maxHeight = `${Math.max(120, Math.round(top - vv.offsetTop - 16))}px`;
  } else { bar.style.top = bar.style.bottom = ''; list.style.top = list.style.bottom = list.style.maxHeight = ''; }
}
window.visualViewport?.addEventListener('resize', fitSearchToKeyboard);
window.visualViewport?.addEventListener('scroll', fitSearchToKeyboard);
$('search').addEventListener('focus', () => { fitSearchToKeyboard(); setTimeout(fitSearchToKeyboard, 350); });
$('search').addEventListener('blur', () => setTimeout(fitSearchToKeyboard, 350));
window.visualViewport?.addEventListener('resize', fitModalToKeyboard);
window.visualViewport?.addEventListener('scroll', fitModalToKeyboard);
addEventListener('focusin', () => setTimeout(fitModalToKeyboard, 350));
addEventListener('focusout', () => setTimeout(fitModalToKeyboard, 350));

// ───────────── Música del cielo ─────────────
// Suena por defecto (se puede apagar con 🔊 bajo la brújula o en «Más»). Los navegadores solo dejan
// empezar el sonido tras un toque, así que arranca con el primero. En el modo Objeto suena su propia música.
const SKY_MUSIC = new SkyMusic(), SKY_KEY = 'dc_cielo_musica';
let skyMusicOn = (() => { try { return localStorage.getItem(SKY_KEY) !== 'off'; } catch { return true; } })();
function paintSkyMusic() {
  const b = $('musicBtn'); if (!b) return;
  b.textContent = skyMusicOn ? '🔊' : '🔇';
  b.title = S.lang === 'en' ? (skyMusicOn ? 'Mute music' : 'Play music') : (skyMusicOn ? 'Silenciar música' : 'Poner música');
  b.setAttribute('aria-label', b.title);
}
function skyMusicWanted() { return skyMusicOn && !OBJ?.active && !document.hidden; }
function syncSkyMusic() { if (skyMusicWanted()) SKY_MUSIC.start(); else SKY_MUSIC.stop(0.6); }
function toggleSkyMusic() {
  skyMusicOn = !skyMusicOn;
  try { localStorage.setItem(SKY_KEY, skyMusicOn ? 'on' : 'off'); } catch { }
  paintSkyMusic(); syncSkyMusic();
  track('musica', { on: skyMusicOn });
}
$('musicBtn').onclick = e => { e.stopPropagation(); toggleSkyMusic(); };
// Cada toque sirve para arrancar (o reanudar en iPhone tras una llamada o al volver a la app)
for (const ev of ['pointerup', 'touchend', 'click']) addEventListener(ev, () => { if (skyMusicWanted() && (!SKY_MUSIC.on || SKY_MUSIC.ctx?.state !== 'running')) SKY_MUSIC.start(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) SKY_MUSIC.stop(0.3); else if (skyMusicWanted()) SKY_MUSIC.start(); });
paintSkyMusic();

// ───────────── Bucle principal ─────────────
const belowEl = $('belowTag'), banner = $('focusBanner'), timeLabel = $('timeLabel');
const camDir = new THREE.Vector3();
const compassNeedle = $('compassNeedle');
$('compass').onclick = () => { // tocar la brújula: mirar al Norte
  if (S.sensor) { toast(`${T().turnTo} ${T().N}`); return; }
  S.tracking = null; S.targetAz = 0; S.targetAlt = 12;
};
let last = performance.now(), slowTick = 0, focused = null;
// Si el móvil no llega a ~40 fps, bajamos la resolución para que el movimiento sea fluido
let perfFrames = 0, perfStart = 0, pixelRatio = renderer.getPixelRatio();
function adaptQuality(now) {
  if (!perfStart) perfStart = now;
  perfFrames++;
  if (now - perfStart < 2000) return;
  const fps = perfFrames * 1000 / (now - perfStart);
  perfFrames = 0; perfStart = now;
  if (fps < 40 && pixelRatio > 1) {
    pixelRatio = Math.max(1, pixelRatio - 0.25);
    renderer.setPixelRatio(pixelRatio);
    starUniforms.uPx.value = pixelRatio;
  }
}
const calOpenEl = $('modalCal'); let calSkip = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (!document.hidden) adaptQuality(now);
  if (OBJ?.active) { OBJ.render(Math.min(0.1, (now - last) / 1000)); last = now; return; } // modo Objeto: solo el modelo 3D
  if (calOpenEl.classList.contains('open') && (++calSkip % 30)) return; // con el calendario abierto (tapa el cielo) casi no pintamos: el iPhone queda libre para la lista
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const date = simDate();
  updateSkyMatrix(date);
  updateBodies(date);
  if (S.layers.iss) updateISS(date); else ISS.group.visible = false;
  SATS.update(date, S.fov, S.layers.sats, S.selected?.kind === 'sat' ? S.selected.ref.id : null, S.layers.starlink, S.layers.debris);
  updateProbes(date);
  // Viaje en el tiempo con la capa Starlink activa: aviso de por qué desaparecen (solo al cambiar de situación)
  const slr = S.layers.starlink ? SATS.starlinkRange(date) : 'ok';
  if (slr !== S.slRange) {
    if (slr !== 'ok') toast(S.lang === 'en' ? (slr === 'prelaunch' ? 'Starlink: the first ones were launched in May 2019' : "Starlink: their orbits can't be predicted this far from today")
      : (slr === 'prelaunch' ? 'Starlink: los primeros se lanzaron en mayo de 2019' : 'Starlink: sus órbitas no se pueden predecir tan lejos de hoy'));
    S.slRange = slr;
  }

  // Cámara
  if (S.sensor && sensorReady) camera.quaternion.slerp(qTarget.multiplyQuaternions(qFix, sensorQ), 1 - Math.exp(-dt * (usingQuatSensor ? 22 : 14))); // suavizado independiente de los fps
  else {
    const tr = S.tracking && S.targetAz == null && entryAltAz(S.tracking);
    if (tr) { S.viewAz = tr.az; S.viewAlt = THREE.MathUtils.clamp(tr.alt, -89, 89); }
    if (S.targetAz != null) {
      if (S.tracking) { const t = entryAltAz(S.tracking); if (t) { S.targetAz = t.az; S.targetAlt = t.alt; } }
      const dAz = ((S.targetAz - S.viewAz + 540) % 360) - 180;
      const f = 1 - Math.exp(-dt * 7); // ~0,5 s hasta el objetivo, independiente de los fps
      S.viewAz = (S.viewAz + dAz * f + 360) % 360;
      S.viewAlt += (S.targetAlt - S.viewAlt) * f;
      const tol = S.tracking ? 1.5 : 0.05; // al seguir la ISS nos "enganchamos" en cuanto estamos cerca
      if (Math.abs(dAz) < tol && Math.abs(S.targetAlt - S.viewAlt) < tol) S.targetAz = S.targetAlt = null;
    }
    camera.lookAt(altAzVec(S.viewAz, S.viewAlt));
  }
  camera.getWorldDirection(camDir);
  updateAlignMarks(); if (tapAlign) updateTapRing();
  const view = vecToAltAz(camDir);
  { // al bajar la vista, el suelo se aclara poco a poco (y vuelve a ser sólido al subirla)
    const target = THREE.MathUtils.smoothstep(-view.alt, 2, 14) * (S.camera ? 0 : 1);
    S.see = (S.see || 0) + (target - (S.see || 0)) * Math.min(1, dt * 4);
    groundMat.uniforms.uSee.value = S.see;
  }

  // Atmósfera según el Sol
  const sun = BODIES[0], sunW = sun.holder.getWorldPosition(new THREE.Vector3()).normalize(), sunAlt = Math.asin(sunW.y) * R2D;
  const atm = S.layers.atmosphere;
  const [zen, hor] = skyColorsFor(atm ? sunAlt : -90);
  { const e = ENV[currentEnv()], k = atm ? THREE.MathUtils.clamp((-sunAlt - 6) / 6, 0, 1) : 1; zen.lerp(new THREE.Color(e.zen), k); hor.lerp(new THREE.Color(e.hor), k); }
  { // brillo nocturno elegido por el usuario (Capas): de realista a muy visible
    const night = atm ? THREE.MathUtils.clamp((-sunAlt - 6) / 6, 0, 1) : 1, b = S.nightBright ?? 0.5;
    const lift = 1 + night * (b - 0.35) * 1.4; zen.multiplyScalar(Math.max(0.5, lift)); hor.multiplyScalar(Math.max(0.5, lift));
    domeMat.uniforms.uNight.value = night * (0.5 + b);
    domeMat.uniforms.uGlow.value.set(ENV[currentEnv()].glow);
    const moonUp = BODIES[1].holder.getWorldPosition(new THREE.Vector3()).y > 0;
    groundMat.uniforms.uMoon.value = night * (moonUp ? moonIllum : 0); // la Luna ilumina el paisaje
    groundMat.uniforms.uCol.value.set('#2a3546').multiplyScalar(0.55 + b * 0.9);
  }
  domeMat.uniforms.uZenith.value.copy(zen); domeMat.uniforms.uHorizon.value.copy(hor);
  domeMat.uniforms.uSunDir.value.copy(sunW); domeMat.uniforms.uSunGlow.value = atm ? THREE.MathUtils.clamp((sunAlt + 8) / 10, 0, 1) : 0;
  const realFade = THREE.MathUtils.clamp((-sunAlt - 1) / 11, 0, 1);
  // Por defecto se ven estrellas y constelaciones también de día (como en un planetario); «Día realista» las oculta.
  const starFade = S.camera || !atm ? 1 : S.layers.realDay ? realFade : Math.max(realFade, 0.9);
  starUniforms.uFade.value = starFade;
  starUniforms.uScale.value = Math.min(2.2, Math.pow(62 / S.fov, 0.3));
  starUniforms.uLimit.value = ENV[currentEnv()].limit + Math.log10(62 / S.fov) * 1.5 - (1 - starFade) * 2;
  const lineFade = 0.35 + 0.65 * starFade;
  const artFade = starFade * THREE.MathUtils.clamp((S.fov - 6) / 20, 0, 1); // sin ilustraciones de día ni con mucho zoom

  // Tamaño aparente de los astros: exagerado con poco zoom, real con mucho zoom
  for (const b of BODIES) {
    if (b.id !== 'sun') b.sphere.material.uniforms.uLight.value.copy(b.lightEq).transformDirection(skyGroup.matrix);
    const k = Math.max(1, Math.pow(S.fov / b.ref, 0.55)); // al ampliar, el disco crece en pantalla hasta su tamaño real
    b.scaled.scale.setScalar(k);
    const discPx = (b.radius * k / R.body) / Math.tan(S.fov * D2R / 2) * innerHeight / 2;
    b.glow.material.opacity = THREE.MathUtils.clamp(1.2 - discPx / 14, 0, b.id === 'sun' ? 0.9 : 0.7);
    if (b.label) b.label.center.y = 1.15 + discPx * (b.ring ? 2.3 : 1) / 18; // la etiqueta queda bajo el disco
  }
  ISS.scaled.scale.setScalar(R.iss * Math.tan(0.03 * D2R) * Math.max(1, Math.pow(S.fov / 0.5, 0.55)));
  if (ISS.label) ISS.label.center.y = 1.15 + (ISS.scaled.scale.x * 0.5 / R.iss) / Math.tan(S.fov * D2R / 2) * innerHeight / 2 / 17;

  // Constelación enfocada
  let best = null, bestAng = 22;
  if (DATA && (S.layers.lines || S.layers.art || S.layers.conNames)) {
    for (const con of DATA.cons) {
      const w = con.center.clone().applyMatrix4(skyGroup.matrix);
      const ang = w.angleTo(camDir) * R2D;
      if (ang < bestAng) { bestAng = ang; best = con; }
    }
  }
  if (best !== focused) {
    focused = best;
    hiLines.geometry.dispose();
    hiLines.geometry = new THREE.BufferGeometry().setFromPoints(best ? conSegments(best, R.lines - 1) : []);
  }
  if (DATA) for (const con of DATA.cons) {
    if (con.artMat) con.artMat.opacity += (((con === focused ? 0.5 : 0.14) * artFade) - con.artMat.opacity) * 0.08;
    if (con.label) con.label.material.opacity = (con === focused ? 0.95 : 0.55) * lineFade;
  }
  lineMat.opacity = 0.3 * lineFade; hiLineMat.opacity = 0.85 * lineFade;
  const nameMag = S.fov < 15 ? 3.5 : S.fov < 35 ? 2.6 : 1.7; // con más zoom, más nombres
  starNameGroup.children.forEach(l => (l.visible = l.userData.mag < nameMag));
  banner.textContent = focused ? (S.lang === 'en' ? focused.en : focused.es) : '';
  banner.style.opacity = focused && bestAng < 15 && S.layers.lines ? 1 : 0;

  // Flecha guía hacia el objeto seleccionado si está fuera de la pantalla
  updateGuide();
  if (S.finding) updateFinder(view); else finderEl.classList.remove('show');
  // Marcador del objeto seleccionado
  const target = S.finding || S.selected, selW2 = target?.world();
  selMarker.visible = !!selW2 && S.fov > 3;
  if (selW2) { selMarker.position.copy(selW2); selMarker.material.opacity = S.finding && S.found ? 0.55 + 0.45 * Math.sin(now / 180) : 1; }

  updateMeteors(dt, starFade, date);

  // HUD (4 veces por segundo)
  compassNeedle.style.transform = `rotate(${-view.az}deg)`;
  if (now - slowTick > 250) {
    slowTick = now;
    belowEl.classList.toggle('show', view.alt < -2 && !S.camera); // solo avisamos cuando miras bajo el horizonte
    updateHomeBtn();
    timeLabel.textContent = date.toLocaleString(S.lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', ...tzOpt() });
    $('timeBtn').classList.toggle('shifted', Math.abs(S.offset) > 60e3);
    if (S.selected && (now % 2000 < 260 || (S.selected.kind === 'probe' && now % 1000 < 140))) refreshInfo();
    const { active } = showerStatus(date), sb = $('showerBanner');
    if (active && active.zhrNow >= 10 && S.layers.meteors) {
      const rad = eqVec(active.sh.ra, active.sh.dec).applyMatrix4(skyGroup.matrix);
      sb.textContent = `☄️ ${S.lang === 'en' ? active.sh.en : active.sh.es} · ~${fmtNum(active.zhrNow)}/h${rad.y < 0 ? ` · ${T().radiantBelow}` : ''}`;
      sb.style.display = 'block';
    } else sb.style.display = 'none';
  }
  renderer.render(scene, camera);
}

const guideEl = $('guide'), guideTmp = new THREE.Vector3();
const finderEl = $('finder'), finderArrow = $('finderArrow'), finderText = $('finderText');
$('findOpen').onclick = () => { const e = S.finding; stopFinding(); if (e) openInfo(e); };
$('findClose').onclick = () => closeInfo();
// Flecha grande en el centro: gira hacia el objeto y dice cuánto falta («→ 40° · ↑ 20°»)
function updateFinder(view) {
  const e = S.finding, w = e?.world();
  if (!w) { finderEl.classList.remove('show'); return; }
  const aa = vecToAltAz(w), dAz = ((aa.az - view.az + 540) % 360) - 180, dAlt = aa.alt - view.alt;
  const c = guideTmp.copy(w).applyMatrix4(camera.matrixWorldInverse), ndc = w.clone().project(camera);
  const inView = c.z < 0 && Math.abs(ndc.x) < 0.75 && Math.abs(ndc.y) < 0.75;
  finderEl.classList.add('show');
  if (inView) {
    if (!S.found) { S.found = true; navigator.vibrate?.(60); }
    finderEl.classList.add('found');
    finderText.textContent = `✔ ${e.name()}`;
  } else {
    finderEl.classList.remove('found');
    finderArrow.style.transform = `rotate(${-Math.atan2(c.y, c.x)}rad)`;
    const h = Math.abs(dAz) >= 2 ? `${dAz > 0 ? '→' : '←'} ${fmtNum(Math.abs(dAz))}°` : '';
    const v = Math.abs(dAlt) >= 2 ? `${dAlt > 0 ? '↑' : '↓'} ${fmtNum(Math.abs(dAlt))}°` : '';
    finderText.textContent = [h, v].filter(Boolean).join(' · ') || e.name();
  }
}
function updateGuide() {
  if (S.finding) { guideEl.style.display = 'none'; return; } // en modo «Buscar» guía la flecha central
  const w = S.selected?.world();
  if (!w) { guideEl.style.display = 'none'; return; }
  const c = guideTmp.copy(w).applyMatrix4(camera.matrixWorldInverse);
  const ndc = w.clone().project(camera);
  if (c.z < 0 && Math.abs(ndc.x) < 0.92 && Math.abs(ndc.y) < 0.92) { guideEl.style.display = 'none'; return; }
  const a = Math.atan2(c.y, c.x), rx = innerWidth / 2 - 60, ry = innerHeight / 2 - 130;
  const k = Math.min(rx / Math.abs(Math.cos(a) || 1e-6), ry / Math.abs(Math.sin(a) || 1e-6));
  guideEl.style.display = 'flex';
  guideEl.style.left = `${innerWidth / 2 + Math.cos(a) * k}px`;
  guideEl.style.top = `${innerHeight / 2 - Math.sin(a) * k}px`;
  guideEl.firstElementChild.style.transform = `rotate(${-a}rad)`;
  guideEl.lastElementChild.textContent = S.selected.name();
}

// ───────────── Compartir el cielo: imagen con la marca del canal ─────────────
const SHOT_FORMATS = { square: [1080, 1080], story: [1080, 1920], wide: [1920, 1080] };
S.shotFormat = 'square';
let shotBlob = null, shotUrl = null;
const logoImg = new Image();
logoImg.src = `img/logo.png?v=${APP_VERSION}`;

// Qué se ve: el objeto seleccionado o los astros dentro del encuadre + la constelación enfocada
function shotCaption() {
  if (S.selected) return S.selected.name();
  const v = new THREE.Vector3(), names = [];
  for (const b of BODIES) {
    v.copy(b.holder.getWorldPosition(new THREE.Vector3())).project(camera);
    if (v.z < 1 && Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.9 && vecToAltAz(b.holder.getWorldPosition(new THREE.Vector3())).alt > -2) names.push(bodyName(b));
  }
  if (focused) names.push(S.lang === 'en' ? focused.en : focused.es);
  return names.slice(0, 4).join(' · ');
}
// Renderiza el cielo al tamaño pedido (sin menús) y le añade el pie con logo, qué se ve, lugar y fecha
function renderShot(w, h) {
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const ctx = out.getContext('2d');
  // Render 3D al tamaño de la imagen, sin tocar lo que ve el usuario
  const prev = { pr: renderer.getPixelRatio(), aspect: camera.aspect, px: starUniforms.uPx.value, size: renderer.getSize(new THREE.Vector2()) };
  const view = camera.view ? { ...camera.view } : null;
  camera.clearViewOffset();
  renderer.setPixelRatio(1); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  starUniforms.uPx.value = h / innerHeight; // estrellas con el mismo tamaño relativo que en pantalla
  if (S.camera && $('cameraFeed').videoWidth) { // en modo cámara, la foto real de fondo
    const vid = $('cameraFeed'), k = Math.max(w / vid.videoWidth, h / vid.videoHeight);
    ctx.drawImage(vid, (w - vid.videoWidth * k) / 2, (h - vid.videoHeight * k) / 2, vid.videoWidth * k, vid.videoHeight * k);
  }
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0, w, h);
  // Restaurar la vista de la pantalla
  renderer.setPixelRatio(prev.pr); renderer.setSize(prev.size.x, prev.size.y, false);
  camera.aspect = prev.aspect; starUniforms.uPx.value = prev.px;
  if (view?.enabled) camera.setViewOffset(view.fullWidth, view.fullHeight, view.offsetX, view.offsetY, view.width, view.height); else camera.updateProjectionMatrix();

  drawShotFooter(ctx, w, h, S.shotCap || T().shotDefault, S.shotExtra);
  return out;
}
// Pie de foto: logo, qué se ve, lugar y fecha y el canal (también lo usa «¿Qué estoy viendo?»)
function drawShotFooter(ctx, w, h, caption, extra) {
  const u = Math.min(w, h) / 1080, band = (extra ? 240 : 190) * u, y0 = h - band;
  const g = ctx.createLinearGradient(0, y0 - 80 * u, 0, h);
  g.addColorStop(0, 'rgba(2,6,18,0)'); g.addColorStop(0.45, 'rgba(2,6,18,0.82)'); g.addColorStop(1, 'rgba(2,6,18,0.95)');
  ctx.fillStyle = g; ctx.fillRect(0, y0 - 80 * u, w, band + 80 * u);
  const R = 62 * u, cx = 44 * u + R, cy = h - band / 2;
  if (logoImg.complete && logoImg.naturalWidth) { // logo recortado por su círculo azul
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    const k = (2 * R) / (LOGO_CIRCLE * Math.min(logoImg.naturalWidth, logoImg.naturalHeight));
    ctx.drawImage(logoImg, cx - logoImg.naturalWidth * k / 2, cy - logoImg.naturalHeight * k / 2, logoImg.naturalWidth * k, logoImg.naturalHeight * k);
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(56,189,248,0.9)'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  const tx = cx + R + 28 * u, maxW = w - tx - 40 * u;
  const fit = (txt, size, weight) => { let s = size; do { ctx.font = `${weight} ${s * u}px system-ui, -apple-system, "Segoe UI", sans-serif`; s -= 2; } while (ctx.measureText(txt).width > maxW && s > 16); };
  // textAlign: la foto con nombres deja a veces «center» (nombres de constelaciones) y el texto se montaba encima del logo
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 8 * u;
  const date = simDate();
  const when = date.toLocaleString(S.lang, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', ...tzOpt() });
  const y1 = extra ? cy - 46 * u : cy - 22 * u;
  fit(caption, 44, 800); ctx.fillStyle = '#f8fafc'; ctx.fillText(caption, tx, y1);
  fit(`📍 ${S.place.name} · ${when}`, 28, 600); ctx.fillStyle = '#bae6fd'; ctx.fillText(`📍 ${S.place.name} · ${when}`, tx, y1 + 40 * u);
  if (extra) { fit(extra, 26, 500); ctx.fillStyle = '#e2e8f0'; ctx.fillText(extra, tx, y1 + 76 * u); }
  fit('DarwinCaos · youtube.com/@darwincaos', 26, 700); ctx.fillStyle = '#38bdf8'; ctx.fillText('DarwinCaos · youtube.com/@darwincaos', tx, y1 + (extra ? 112 : 76) * u);
  ctx.shadowBlur = 0;
}
function makeShot() {
  const [w, h] = SHOT_FORMATS[S.shotFormat];
  const c = renderShot(w, h);
  return new Promise(res => c.toBlob(b => res(b), 'image/jpeg', 0.92));
}
S.shotMode = 'now';
async function openShot() {
  S.shotCap = shotCaption(); S.shotEntry = S.selected; S.shotExtra = ''; // antes de que la ventana cierre la ficha
  S.shotMode = 'now'; S.postal = null;
  toggleModal('modalShot');
  const modes = $('shotModes'); modes.replaceChildren();
  [['now', T().shotNow], ['special', T().shotSpecial]].forEach(([k, label]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (S.shotMode === k ? ' on' : ''); b.textContent = label;
    b.onclick = () => {
      S.shotMode = k; modes.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b));
      $('shotForm').hidden = k !== 'special';
      if (k === 'now') { S.postal = null; S.shotCap = shotCaption(); S.shotExtra = ''; openShot.refresh(); }
      else { $('postPlace').textContent = `📍 ${(S.postPlace || S.place).name}`; if (!$('postDate').value) $('postDate').value = '1990-03-14T03:20'; }
    };
    modes.append(b);
  });
  $('shotForm').hidden = true;
  const box = $('shotFormats'); box.replaceChildren();
  Object.entries(T().shotFormats).forEach(([k, label]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (S.shotFormat === k ? ' on' : ''); b.textContent = label;
    b.onclick = () => { S.shotFormat = k; openShot.refresh(); box.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); };
    box.append(b);
  });
  await openShot.refresh();
}
openShot.refresh = async () => {
  shotBlob = S.postal ? await makePostal() : await makeShot();
  if (shotUrl) URL.revokeObjectURL(shotUrl);
  shotUrl = URL.createObjectURL(shotBlob);
  $('shotImg').src = shotUrl;
};
const shotName = () => `darwincaos-cielo-${(S.postal ? S.postal.date : simDate()).toISOString().slice(0, 16).replace(/[:T]/g, '-')}.jpg`;

// ── Postal «El cielo de una fecha especial»: reconstruye el cielo de cualquier fecha, hora y lugar ──
// Hora local del lugar elegido → instante UTC (respeta su zona horaria, incluso en fechas antiguas)
function zonedToUtc(str, tz) {
  const [d, t = '00:00'] = str.split('T'), [y, mo, da] = d.split('-').map(Number), [h, mi] = t.split(':').map(Number);
  if (!tz) return new Date(y, mo - 1, da, h, mi);
  const want = Date.UTC(y, mo - 1, da, h, mi);
  let guess = want;
  for (let i = 0; i < 3; i++) {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(guess));
    const g = k => +p.find(x => x.type === k).value;
    guess += want - Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'));
  }
  return new Date(guess);
}
async function makePostal() {
  track('postal-fecha-especial');
  const P = S.postal, keep = { place: S.place, offset: S.offset, q: camera.quaternion.clone(), fov: S.fov, sel: S.selected };
  // Cielo de ese momento y lugar (sin guardar nada: al terminar se restaura todo)
  S.place = P.place; observer = new A.Observer(P.place.lat, P.place.lon, 0);
  S.offset = +P.date - Date.now(); S.selected = null;
  updateSkyMatrix(simDate(), true); updateBodies(simDate(), true);
  // Dato curioso: fase de la Luna y astros sobre el horizonte
  const t = T(), ph = A.MoonPhase(P.date), ill = A.Illumination('Moon', P.date).phase_fraction;
  const moonName = Math.min(Math.abs(ph - 180), 360 - Math.abs(ph - 180)) < 12 ? t.phFull : Math.min(ph, 360 - ph) < 12 ? t.phNew : ph < 180 ? t.phWax : t.phWan;
  const up = BODIES.filter(b => !['sun', 'moon', 'pluto', 'neptune', 'uranus'].includes(b.id) && vecToAltAz(b.holder.getWorldPosition(new THREE.Vector3())).alt > 3);
  const sunAlt = vecToAltAz(BODIES[0].holder.getWorldPosition(new THREE.Vector3())).alt;
  S.shotExtra = `🌙 ${moonName} (${fmtNum(ill * 100)} %)` + (up.length ? ` · ✨ ${up.map(bodyName).join(', ')}` : '') + (sunAlt > 0 ? ` · ☀️ ${t.dayTime}` : '');
  S.shotCap = P.title || t.postDefault;
  // Encuadre: hacia el astro brillante más alto, o al sur (al norte en el hemisferio sur), con campo amplio
  const best = up.concat(BODIES.filter(b => b.id === 'moon')).map(b => vecToAltAz(b.holder.getWorldPosition(new THREE.Vector3()))).filter(a => a.alt > 5).sort((a, b) => b.alt - a.alt)[0];
  const az = best ? best.az : (P.place.lat >= 0 ? 180 : 0), alt = best ? THREE.MathUtils.clamp(best.alt, 25, 60) : 40;
  camera.lookAt(altAzVec(az, alt)); setFov(80);
  const issVis = ISS.group.visible; ISS.group.visible = false; selMarker.visible = false; // la ISS y el marcador son de hoy, no de esa fecha
  const blob = await makeShot();
  ISS.group.visible = issVis;
  // Restaurar
  S.place = keep.place; observer = new A.Observer(keep.place.lat, keep.place.lon, 0); S.offset = keep.offset; S.selected = keep.sel;
  camera.quaternion.copy(keep.q); setFov(keep.fov);
  updateSkyMatrix(simDate(), true); updateBodies(simDate(), true);
  return blob;
}
$('postCityBtn').onclick = async () => {
  const q = $('postCity').value.trim();
  if (!q) return;
  try {
    const r = (JSON.parse(await fetchText(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=${S.lang}&format=json`)).results || [])[0];
    if (r) { S.postPlace = { name: [...new Set([r.name, r.admin1, r.country].filter(Boolean))].join(', '), lat: r.latitude, lon: r.longitude, tz: r.timezone }; $('postPlace').textContent = `📍 ${S.postPlace.name}`; }
    else $('postPlace').textContent = T().noResults;
  } catch { $('postPlace').textContent = T().gpsFail; }
};
$('postMake').onclick = async () => {
  const v = $('postDate').value;
  if (!v) return;
  const place = S.postPlace || S.place;
  S.postal = { title: $('postTitle').value.trim(), place, date: zonedToUtc(v, place.tz) };
  $('postMake').textContent = '…';
  await openShot.refresh();
  $('postMake').textContent = T().postMake;
  S.shotEntry = null;
};
function saveShot() {
  track('foto-cielo', { accion: 'guardar' });
  const a = document.createElement('a'); a.href = shotUrl; a.download = shotName(); document.body.append(a); a.click(); a.remove();
}
$('infoShot').onclick = () => openShot();
$('dockShot').onclick = () => ($('modalShot').classList.contains('open') ? closeModals() : openShot());
$('shotSave').onclick = saveShot;
$('shotShare').onclick = async () => {
  if (!shotBlob) return;
  track('foto-cielo', { accion: 'compartir' });
  const file = new File([shotBlob], shotName(), { type: 'image/jpeg' });
  const text = S.postal ? `${S.shotCap} · ${S.postal.place.name} · ${T().shotText} ${location.href.split('?')[0]}` : `${S.shotCap || T().shotDefault} · ${T().shotText} ${shareUrl(S.shotEntry)}`;
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Planetarium by DarwinCaos', text });
    else { saveShot(); toast(T().shotSaved); }
  } catch { /* el usuario canceló */ }
};

// ───────────── 📸 ¿Qué estoy viendo? (foto con nombres, en foto.js) ─────────────
let starEntryByIdx = null;
function photoCollect() {
  starEntryByIdx ||= new Map(CATALOG.filter(e => e.kind === 'star').map(e => [e.idx, e]));
  const items = [], cons = [], up = w => vecToAltAz(w).alt;
  const sunAlt = up(BODIES[0].holder.getWorldPosition(new THREE.Vector3())), magMax = sunAlt > 0 ? 1 : sunAlt > -6 ? 2.5 : 4.5; // en el crepúsculo solo las más brillantes
  BODIES.forEach(b => {
    const w = b.holder.getWorldPosition(new THREE.Vector3());
    if (up(w) < -1) return;
    const kind = b.id === 'sun' ? 'sun' : b.id === 'moon' ? 'moon' : 'planet';
    items.push({ kind, w, mag: kind === 'planet' ? -2 : -10, faint: !!b.dwarf || ['uranus', 'neptune', 'pluto'].includes(b.id), name: bodyName(b), entry: bodyEntry(b.id), sub: bodyEntry(b.id)?.sub() });
  });
  if (issNow && issNow.alt > 0) { const e = bodyEntry('iss'); items.push({ kind: 'iss', w: altAzVec(issNow.az, issNow.alt, R.iss), mag: -3, name: 'ISS', entry: e, sub: e?.sub() }); }
  DATA.stars.forEach(([, , m], i) => {
    if (m > magMax) return;
    const w = DATA.starVec[i].clone().multiplyScalar(R.stars).applyMatrix4(skyGroup.matrix);
    if (up(w) < 0) return;
    const e = starEntryByIdx.get(i);
    items.push({ kind: 'star', w, mag: m, name: e ? e.name() : null, entry: e || null, sub: e?.sub() });
  });
  CATALOG.filter(e => e.kind === 'dso').forEach(e => { const w = e.world(); if (w && up(w) > 0) items.push({ kind: 'dso', w, mag: 5, eye: !!e.ref.eye, name: e.name(), entry: e, sub: e.sub() }); });
  DATA.cons.forEach(con => {
    const w = con.center.clone().multiplyScalar(R.lines).applyMatrix4(skyGroup.matrix);
    if (up(w) < -15) return;
    const v = conSegments(con, R.lines).map(p => p.applyMatrix4(skyGroup.matrix)), seg = [];
    for (let i = 0; i < v.length; i += 2) seg.push([v[i], v[i + 1]]);
    const e = bodyEntry('c:' + con.id);
    cons.push({ name: S.lang === 'en' ? con.en : con.es, w, seg, entry: e, sub: e?.sub() });
  });
  return { items, cons };
}
const PHOTO = createPhotoId({
  THREE, camera, video: $('cameraFeed'), lang: () => S.lang, collect: photoCollect, footer: drawShotFooter, track, toast,
  openEntry: e => { if (e) openInfo(e); },
  shareText: () => `${S.lang === 'en' ? 'Identified with' : 'Identificado con'} Planetarium by DarwinCaos: https://darwincaos.com/?utm_source=foto&utm_medium=compartir&utm_campaign=que-estoy-viendo`,
});
// 🎯 Cuadrar con el cielo: foto interna → estrellas reconocidas → giro que corrige la realidad aumentada en directo
let alignMarks = null;
function alignSky(src) {
  const btn = $('idShutter');
  if (btn.disabled) return;
  btn.disabled = true; toast(T().alignBusy);
  setTimeout(() => { // que se vea el aviso antes de calcular
    let r;
    try { r = PHOTO.align(src); } catch { r = { fail: 'nomatch' }; }
    btn.disabled = false;
    track('cuadrar', { ok: r.fail ? 0 : 1, motivo: r.fail ? r.fail + (r.info ? '-' + r.info.paso : '') : '', grados: r.deg ? Math.round(r.deg) : 0, astros: r.n || 0, puntos: r.info?.pts ?? 0 });
    if (r.fail) { toast(r.fail === 'video' ? T().alignNoVideo : r.fail === 'few' ? T().alignFew : r.info && r.info.pts >= 2 ? T().alignNoFit(r.info.pts, r.info.top) : T().alignNo); return; }
    qFix.premultiply(r.q); compassLocked = true;
    if (!S.sensor) camera.quaternion.premultiply(r.q); // sin sensores (pruebas): giramos la vista directamente
    const list = r.names.length > 1 ? `${r.names.slice(0, -1).join(', ')} ${S.lang === 'en' ? 'and' : 'y'} ${r.names.at(-1)}` : r.names[0] || `${r.n} ${S.lang === 'en' ? 'stars' : 'estrellas'}`;
    toast(T().alignOk(list, Math.round(r.deg)));
    navigator.vibrate?.(40);
    showAlignMarks(r.marks);
  }, 60);
}
function showAlignMarks(ws) {
  const box = $('alignMarks');
  box.replaceChildren(...ws.map(() => { const d = document.createElement('i'); return d; }));
  alignMarks = { ws, until: performance.now() + 2600 };
  box.hidden = false;
}
const markV = new THREE.Vector3();
function updateAlignMarks() {
  if (!alignMarks) return;
  const box = $('alignMarks');
  if (performance.now() > alignMarks.until || !S.camera) { alignMarks = null; box.hidden = true; return; }
  camera.updateMatrixWorld();
  [...box.children].forEach((el, i) => {
    markV.copy(alignMarks.ws[i]).project(camera);
    const ok = markV.z < 1 && Math.abs(markV.x) < 1.1 && Math.abs(markV.y) < 1.1;
    el.style.display = ok ? '' : 'none';
    if (ok) el.style.transform = `translate(${(markV.x + 1) / 2 * innerWidth}px, ${(1 - markV.y) / 2 * innerHeight}px)`;
  });
}
// 👆 «Cuadrar con un toque»: la app propone lo más brillante que hay en el cielo (Luna, un planeta, una estrella brillante
// o, de día, el Sol); el usuario toca dónde lo ve en la imagen de la cámara y se corrige el desvío de la brújula.
// Si no lo ve, «No lo veo» pasa al siguiente. Plan B del 🎯 automático, que en ciudad puede no encontrar estrellas.
let tapAlign = null; // { list, i }
const TAP_MAX_DEG = 35; // más lejos que esto, seguramente ha tocado otra cosa
function tapCandidates() {
  const d = simDate(), en = S.lang === 'en', out = [];
  const sunAlt = entryAltAz(CATALOG.find(e => e.id === 'sun'))?.alt ?? -90, day = sunAlt > -4;
  for (const e of CATALOG) {
    const aa = (e.kind === 'body' || e.kind === 'star') && entryAltAz(e);
    if (!aa) continue;
    let mag;
    if (e.kind === 'body') { if (e.id === 'sun') mag = -26.7; else try { mag = A.Illumination(e.ref.body, d).mag; } catch { continue; } }
    else mag = DATA.stars[e.idx][2];
    const ok = e.id === 'sun' ? aa.alt > 2 : e.id === 'moon' ? aa.alt > 3 : day ? false : e.kind === 'body' ? mag < 1.6 && aa.alt > 5 && e.id !== 'mercury' : mag < 1.3 && aa.alt > 10;
    if (ok) out.push({ e, mag, aa });
  }
  return out.sort((a, b) => a.mag - b.mag).slice(0, 8);
}
const inView = w => { markV.copy(w).project(camera); return markV.z < 1 && Math.abs(markV.x) < 0.95 && Math.abs(markV.y) < 0.9; };
const tapName = e => S.lang === 'en' ? (['moon', 'sun'].includes(e.id) ? 'the ' + e.name() : e.name()) : ({ moon: 'la Luna', sun: 'el Sol' }[e.id] || e.name());
function tapPaint() {
  const c = tapAlign?.list[tapAlign.i], en = S.lang === 'en', box = $('tapAlign');
  if (!c) return;
  const DIR = en ? ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'] : ['el norte', 'el noreste', 'el este', 'el sureste', 'el sur', 'el suroeste', 'el oeste', 'el noroeste'];
  const aa = entryAltAz(c.e), dir = DIR[Math.round(aa.az / 45) % 8], h = aa.alt < 20 ? (en ? 'low in the sky' : 'bajo, cerca del horizonte') : aa.alt < 55 ? (en ? 'halfway up' : 'a media altura') : (en ? 'high up' : 'alto');
  const what = c.e.id === 'moon' ? '' : c.e.id === 'sun' ? '' : c.e.kind === 'body' ? (en ? ', a bright steady dot' : ', un punto brillante que no parpadea') : (en ? ', one of the brightest stars' : ', una de las estrellas más brillantes');
  const seen = inView(c.e.world()), nm = tapName(c.e);
  $('tapText').textContent = seen
    ? (en ? `Put ${nm}${what}${what ? ',' : ''} in the centre of the crosshair and press «It's in the centre» (or tap it on the screen). It should be inside the yellow circle.` : `Pon ${nm}${what}${what ? ',' : ''} en el centro de la mirilla y pulsa «Ya está en el centro» (o tócalo en la pantalla). Debería estar dentro del círculo amarillo.`)
    : (en ? `Look for ${nm} towards the ${dir}, ${h}${what}. Turn until it appears on screen and tap it.` : `Busca ${nm} hacia ${dir}, ${h}${what}. Gira hasta que salga en la pantalla y tócalo.`);
  $('tapWarn').hidden = c.e.id !== 'sun';
  $('tapNext').textContent = en ? "I can't see it" : 'No lo veo';
  $('tapCenter').textContent = en ? "🎯 It's in the centre" : '🎯 Ya está en el centro';
  box.hidden = false;
}
function startTapAlign() {
  const list = tapCandidates();
  if (!list.length) return toast(S.lang === 'en' ? 'There is nothing bright enough above the horizon right now to line up with.' : 'Ahora no hay nada brillante sobre el horizonte para cuadrar.');
  // primero lo que ya sale en pantalla
  list.sort((a, b) => (inView(b.e.world()) - inView(a.e.world())) || a.mag - b.mag);
  tapAlign = { list, i: 0 };
  document.body.classList.add('tapping');
  track('cuadrar-toque', { paso: 'empezar', astro: list[0].e.id });
  tapPaint();
}
function stopTapAlign() { tapAlign = null; document.body.classList.remove('tapping'); $('tapAlign').hidden = true; $('tapRing').hidden = true; }
$('tapNext').onclick = () => {
  if (!tapAlign) return;
  if (++tapAlign.i >= tapAlign.list.length) { stopTapAlign(); toast(S.lang === 'en' ? 'Nothing visible to line up with right now (clouds or too much light?). The compass may be off by a few degrees.' : 'Ahora no se ve nada para cuadrar (¿nubes o mucha luz?). La brújula puede desviarse unos grados.'); return; }
  tapPaint();
};
$('tapCancel').onclick = stopTapAlign;
// t = dirección (en el mundo) donde el usuario ve el astro: donde lo ha tocado o el centro de la mirilla
function tapApply(t, how) {
  const c = tapAlign?.list[tapAlign.i];
  if (!c) return;
  const w = c.e.world().clone().normalize(), deg = t.angleTo(w) * R2D, en = S.lang === 'en';
  if (deg > TAP_MAX_DEG) { toast(en ? `That is ${Math.round(deg)}° from where ${tapName(c.e)} should be. Is it really ${tapName(c.e)}? Try again or tap «I can't see it».` : `Eso está a ${Math.round(deg)}° de donde debería estar ${tapName(c.e)}. ¿Seguro que es? Prueba otra vez o pulsa «No lo veo».`); return; }
  const q = new THREE.Quaternion().setFromUnitVectors(t, w); // gira la vista para que el astro dibujado caiga donde lo ves
  qFix.premultiply(q); compassLocked = true;
  if (!S.sensor) camera.quaternion.premultiply(q);
  track('cuadrar-toque', { paso: 'hecho', astro: c.e.id, grados: Math.round(deg), como: how });
  stopTapAlign();
  toast(en ? `✓ Lined up with ${tapName(c.e)}${deg >= 1 ? ` (corrected ${Math.round(deg)}°)` : ''}` : `✓ Cuadrado con ${tapName(c.e)}${deg >= 1 ? ` (corregidos ${Math.round(deg)}°)` : ''}`);
  navigator.vibrate?.(40);
  showAlignMarks([c.e.world().clone()]);
  if (!S.dragHinted) { S.dragHinted = true; setTimeout(() => toast(en ? 'If it is still a little off, drag the sky with your finger to fine-tune it.' : 'Si aún queda un poco desviado, arrastra el cielo con el dedo para afinarlo.'), 2600); }
}
$('tapLayer').addEventListener('pointerdown', ev => {
  if (!tapAlign) return;
  ev.preventDefault();
  camera.updateMatrixWorld();
  tapApply(new THREE.Vector3(ev.clientX / innerWidth * 2 - 1, 1 - ev.clientY / innerHeight * 2, 0.5).unproject(camera).sub(camera.position).normalize(), 'toque');
});
$('tapCenter').onclick = () => { camera.updateMatrixWorld(); tapApply(new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), 'mirilla'); };
// ✋ Ajuste a mano en la realidad aumentada: arrastrar el cielo dibujado hasta que encaje con el real.
// El giro se suma a la corrección de la brújula (qFix), igual que el 🎯 y el 👆. Solo donde está el cuadrar (ALIGN_ON).
const qDrag = new THREE.Quaternion(), vRight = new THREE.Vector3(), Y_UP = new THREE.Vector3(0, 1, 0);
function dragFix(dx, dy) {
  const k = S.fov / innerHeight * Math.PI / 180;
  qDrag.setFromAxisAngle(Y_UP, dx * k); qFix.premultiply(qDrag); // horizontal: el cielo sigue al dedo
  vRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
  qDrag.setFromAxisAngle(vRight, dy * k); qFix.premultiply(qDrag); // vertical
  compassLocked = true;
}
// Círculo de «debería estar por aquí» (~11°, lo que suele desviarse una brújula de móvil) alrededor del astro propuesto
function updateTapRing() {
  const ring = $('tapRing'), c = tapAlign?.list[tapAlign.i];
  if (!c || !S.camera) { if (tapAlign && !S.camera) stopTapAlign(); return; }
  camera.updateMatrixWorld();
  const seen = inView(c.e.world());
  if (seen !== tapAlign.seen) { tapAlign.seen = seen; tapPaint(); }
  ring.hidden = !seen; if (!seen) return;
  const r = Math.min(innerHeight * 0.3, 11 / S.fov * innerHeight);
  ring.style.width = ring.style.height = `${2 * r}px`;
  ring.style.transform = `translate(${(markV.x + 1) / 2 * innerWidth - r}px, ${(1 - markV.y) / 2 * innerHeight - r}px)`;
}
if (ALIGN_ON) { $('idShutter').onclick = () => { seccion('cuadrar'); alignSky(); }; $('idTap').onclick = () => (tapAlign ? stopTapAlign() : (seccion('cuadrar-toque'), startTapAlign())); }
else { $('idShutter').remove(); $('idTap').remove(); document.body.classList.add('no-align'); }
$('idSnap').onclick = () => { seccion('foto-nombres'); PHOTO.capture(); };
if (params.has('fotoprueba')) Object.assign(window, { alignSky, qFix, PHOTO, __app: { S, setFov, camera, renderer, SATS, pick, scene } }); // pruebas automáticas

// Ajuste del lienzo al tamaño real de la pantalla. En iPhone, al abrir y cerrar el teclado del buscador
// la página se encoge, se desplaza o se amplía y a veces NO avisa al volver: el cielo quedaba deformado
// hasta recargar. Por eso, además del aviso, lo comprobamos nosotros mismos varias veces por segundo.
let fitW = innerWidth, fitH = innerHeight;
function fitRenderer(force = false) {
  const w = innerWidth, h = innerHeight;
  if (!force && w === fitW && h === fitH) return;
  fitW = w; fitH = h;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false); // el CSS ya ocupa toda la pantalla; no fijamos píxeles en el estilo
  updateViewOffset();
  updateScreenSprites();
}
addEventListener('resize', () => fitRenderer());
addEventListener('orientationchange', () => setTimeout(() => fitRenderer(true), 300));
window.visualViewport?.addEventListener('resize', () => fitRenderer());
setInterval(() => fitRenderer(), 500);
// Al cerrar el teclado, devolvemos la página a su sitio (iOS la deja desplazada) y reajustamos
document.addEventListener('focusout', e => {
  if (!e.target.matches?.('input, textarea')) return;
  setTimeout(() => { if (scrollX || scrollY) scrollTo(0, 0); fitRenderer(true); }, 250);
});

// ───────────── App instalable ─────────────
// El «ayudante» (sw.js) guarda la app en el móvil: abre al instante y funciona sin cobertura.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
addEventListener('load', () => setTimeout(() => { if (isStandalone()) track('abierta-como-app'); }, 3000));
// Cualquier enlace a YouTube (vídeos relacionados, aviso de estreno, «Ver en el canal», «Suscríbete»): el dato clave de rentabilidad
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href*="youtube.com"], a[href*="youtu.be"]');
  if (!a) return;
  const desde = a.closest('#infoCard') ? 'ficha' : a.closest('#newVideo') ? 'aviso-estreno' : a.closest('#objCard') ? 'lugar-3d' : a.closest('#modalAbout') ? 'acerca-de' : a.closest('#modalMe') ? 'mi-cielo' : a.closest('#calBody') ? 'calendario' : 'otro';
  track('youtube', { tipo: /sub_confirmation/.test(a.href) ? 'suscribirse' : /\/watch\b/.test(a.href) ? 'video' : 'canal', desde });
}, true);
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; paintInstall(); installNudge(); }); // Android/Chrome: lo instalamos con nuestro botón
addEventListener('appinstalled', () => { track('app-instalada'); installEvt = null; paintInstall(); hideInstallCard(); toast(S.lang === 'en' ? 'Installed ✔' : 'Instalada ✔'); });
// Aviso «Instala Planetarium» solo en Android (Chrome, Samsung Internet…: los que instalan con un toque).
// Desde la 2.ª visita, o tras 90 s de uso en la 1.ª; nunca encima de la pantalla de inicio, la guía, otro aviso o una ventana.
// «Ahora no» → 14 días sin verlo; tras 3 «Ahora no», no vuelve.
const IC_KEY = 'dc_aviso_instalar', isAndroid = /Android/i.test(navigator.userAgent);
const icState = () => { try { return Object.assign({ no: 0, hasta: 0 }, JSON.parse(localStorage.getItem(IC_KEY) || '{}')); } catch { return { no: 0, hasta: 0 }; } };
let icShown = false, icTimer = 0;
const icStart = Date.now();
function hideInstallCard() { $('installCard').hidden = true; nvSpace(); }
// En producción y AstroHita no sale (orden del dueño: cuando la app esté publicada en Google Play pasará a ser «Descárgala en Google Play»)
const INSTALL_NUDGE_ON = !/^(www\.)?darwincaos\.com$|^fundacionastrohita\.darwincaos\.com$/.test(location.hostname);
// «Descárgala en Google Play» (Android 1.0.3): sustituye al aviso de instalar. En pruebas sale ya; en producción y AstroHita,
// cuando la app sea pública en Google Play: poner PLAY_PUBLICA = true aquí y en descargar/index.html.
const PLAY_PUBLICA = false;
const PLAY_ON = PLAY_PUBLICA || INSTALL_NUDGE_ON;
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.darwincaos.planetarium&referrer=utm_source%3Dweb%26utm_medium%3Daviso';
// Dentro de la app de Google Play (carcasa TWA) no se ofrece descargarla: entra con ?app=1 y Chrome pone android-app:// como origen
const inPlayApp = (() => {
  const es = params.get('app') === '1' || /^android-app:\/\/com\.darwincaos\.planetarium/.test(document.referrer);
  try { if (es) sessionStorage.setItem('dc_en_app', '1'); return es || sessionStorage.getItem('dc_en_app') === '1'; } catch { return es; }
})();
function installNudge() {
  clearTimeout(icTimer);
  if (!PLAY_ON || icShown || !isAndroid || inPlayApp || isStandalone()) return;
  const st = icState();
  if (st.no >= 3 || Date.now() < st.hasta) return;
  const wait = USE.visits >= 2 ? 0 : 90e3 - (Date.now() - icStart);
  const busy = !nvSplash || (!nvDone && Date.now() - icStart < 30e3) || document.body.classList.contains('touring') || document.body.classList.contains('clean') || !$('newVideo').hidden
    || document.querySelector('.modal.open') || $('infoCard').classList.contains('open');
  if (wait > 0 || busy) { icTimer = setTimeout(installNudge, Math.max(wait, 4000)); return; }
  icShown = true;
  const en = S.lang === 'en';
  $('icHead').textContent = en ? '▶️ Get it on Google Play' : '▶️ Descárgala en Google Play';
  $('icBody').textContent = en ? 'The Android app opens full screen, without the browser bar.' : 'La app de Android se ve a pantalla completa, sin la barra del navegador.';
  $('icYes').textContent = en ? 'Download' : 'Descargar';
  $('icNo').textContent = en ? 'Not now' : 'Ahora no';
  $('icYes').onclick = () => {
    hideInstallCard();
    track('aviso-instalar', { resultado: 'google-play' });
    window.open(PLAY_URL, '_blank', 'noopener');
  };
  $('icNo').onclick = () => {
    hideInstallCard();
    const st = icState(); st.no++; st.hasta = Date.now() + 14 * 864e5;
    try { localStorage.setItem(IC_KEY, JSON.stringify(st)); } catch { }
    track('aviso-instalar', { resultado: 'ahora-no' });
  };
  $('installCard').hidden = false; nvSpace();
  track('aviso-instalar', { resultado: 'visto' });
}
// Aviso del ordenador (Android 1.0.3): la app está pensada para el móvil (brújula, giroscopio y cámara).
// Solo en equipos con ratón y sin pantalla táctil, después de «Empezar», hasta que se pulse «Entendido».
const PC_KEY = 'dc_aviso_ordenador';
const isDesktop = !isAndroid && !isIOS && matchMedia('(pointer: fine)').matches && !matchMedia('(any-pointer: coarse)').matches;
let pcTimer = 0;
function pcNudge() {
  clearTimeout(pcTimer);
  try { if (localStorage.getItem(PC_KEY)) return; } catch { }
  if (!isDesktop || !$('pcCard').hidden) return;
  const busy = !nvSplash || document.body.classList.contains('touring') || document.querySelector('.modal.open') || $('infoCard').classList.contains('open');
  if (busy) { pcTimer = setTimeout(pcNudge, 4000); return; }
  const en = S.lang === 'en';
  $('pcHead').textContent = en ? '📱 Made for your phone' : '📱 Pensada para el móvil';
  $('pcBody').textContent = en ? 'Point your phone at the sky and it tells you what you are seeing, with compass and camera. On a computer it works with the mouse, without those features.'
    : 'Apunta el móvil al cielo y te dirá qué estás viendo, con brújula y cámara. En el ordenador funciona con el ratón, pero sin esas funciones.';
  $('pcScan').textContent = en ? 'Scan the code with your phone to open it there.' : 'Escanea el código con tu móvil para abrirla allí.';
  $('pcOk').textContent = en ? 'Got it' : 'Entendido';
  $('pcOk').onclick = () => { $('pcCard').hidden = true; try { localStorage.setItem(PC_KEY, '1'); } catch { } track('aviso-ordenador', { resultado: 'entendido' }); };
  $('pcCard').hidden = false;
  track('aviso-ordenador', { resultado: 'visto' });
}
if (isDesktop) pcTimer = setTimeout(pcNudge, 6000);
if (isAndroid && PLAY_ON && !inPlayApp) icTimer = setTimeout(installNudge, 6000);
function paintInstall() {
  const en = S.lang === 'en', btn = $('installBtn'), help = $('installHelp');
  help.hidden = true;
  if (isStandalone()) { btn.textContent = en ? '✅ Installed as an app' : '✅ Ya la usas como app'; btn.disabled = true; return; }
  btn.disabled = false;
  btn.textContent = en ? '📲 Install as an app' : '📲 Instalar como app';
  btn.onclick = async () => {
    track('instalar-boton', { sistema: isIOS ? 'ios' : 'otro' });
    if (installEvt) { installEvt.prompt(); await installEvt.userChoice.catch(() => { }); installEvt = null; paintInstall(); return; }
    help.hidden = false; // iPhone (y navegadores sin instalación automática): explicamos los pasos
    help.textContent = isIOS
      ? (en ? 'On iPhone: tap Share (the square with an arrow) at the bottom of Safari → "Add to Home Screen" → Add. It will open full screen, like an app, and work without signal.'
            : 'En iPhone: pulsa Compartir (el cuadrado con la flecha) abajo en Safari → «Añadir a pantalla de inicio» → Añadir. Se abrirá a pantalla completa, como una app, y funcionará sin cobertura.')
      : (en ? 'Open your browser menu (⋮) and choose "Install app" or "Add to Home screen".' : 'Abre el menú del navegador (⋮) y elige «Instalar aplicación» o «Añadir a pantalla de inicio».');
  };
}

// ───────────── Modo Objeto (prototipo: la Luna) ─────────────
const OBJECT_IDS = new Set(['proxima', 'moon', 'mars', 'sun', 'mercury', 'venus', 'earth', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']);
const OBJ_ICON = { proxima: '🔴', moon: '🌕', mars: '🔴', sun: '☀️', mercury: '🌑', venus: '🟡', earth: '🌍', jupiter: '🟠', saturn: '🪐', uranus: '🔵', neptune: '🔵', pluto: '⚪' };
const photoOnly = e => e?.kind === 'sat' && !e.ref.info.modelo; // satélites sin modelo 3D fiel: en vez de una maqueta, sus fotos a pantalla completa
const canObject = e => !!e && (OBJECT_IDS.has(e.id) || (e.kind === 'sat' && !photoOnly(e)) || e.kind === 'iss');
const photosFor = e => [...(FOTOS[e.id] || (e.kind === 'sat' && e.ref.tipo === 'basura' ? FOTOS['basura:' + SATS.debrisOrigin(e.ref.nombre)] : null) || (e.kind === 'sat' ? FOTOS['sat:' + e.ref.tipo] : null) || []), ...(e.kind === 'star' && STARDB ? starPhotos(e) : []), ...(e.kind === 'con' ? conCharts(e.ref) : []), // basura: fotos del suceso del que sale
  ...(e.kind === 'dso' && e.ref.dss ? [{ tile: starCrop((e.ref.dssAt?.[0] ?? e.ref.ra) * 15, e.ref.dssAt?.[1] ?? e.ref.dec, e.ref.dss), mark: true, credito: 'DSS2 (STScI / Caltech / Palomar) · CDS',
    es: `Foto real de telescopio: ${e.name()} es el puntito del centro del círculo. A esta distancia, hasta lo más brillante del universo se ve diminuto.`, en: `A real telescope photo: ${e.name()} is the dot in the centre of the circle. At this distance, even the brightest thing in the universe looks tiny.` }] : [])];
// Lunas que giran alrededor de su planeta en el modo 3D: tamaño real respecto al planeta, distancias acortadas para que quepan; 4 s = 1 día (negativo = gira al revés)
// Lunas con mapa real (NASA/JPL) y sus lugares: se pueden abrir de cerca en el modo 3D (img/planets/lunas, data/lunas)
const MOON_TEX = new Set(['io', 'europa', 'ganimedes', 'calisto', 'mimas', 'encelado', 'tetis', 'dione', 'rea', 'titan', 'japeto', 'miranda', 'ariel', 'umbriel', 'titania', 'oberon', 'triton', 'caronte']);
const moon3d = (id, es, en, a, r, days, color, phase, meta_es, meta_en, txt_es, txt_en) => ({ id, a, r, minR: 0.012, period: days * 4, phase, color, tipo: 'luna',
  ...(MOON_TEX.has(id) ? { map: () => loadTex(`img/planets/lunas/${id}.jpg`), close: true } : {}),
  label: { id, es, en, meta_es: r < 0.012 ? meta_es + ' · dibujada más grande para que se vea' : meta_es, meta_en: r < 0.012 ? meta_en + ' · drawn larger so you can see it' : meta_en, txt_es, txt_en } });
// Etiqueta fija sobre un anillo (sin bola): a = radio del anillo en radios del planeta, phase = en qué punto del anillo sale
const ring3d = (id, es, en, a, phase, meta_es, meta_en, txt_es, txt_en) => ({ id, a, phase, period: Infinity, ghost: true, tipo: 'luna', label: { id, es, en, meta_es, meta_en, txt_es, txt_en } });
// Anillos finos (Júpiter, Urano, Neptuno): radios reales; [desde, hasta, opacidad, color]; los muy finos se dibujan de 2 px para que se vean
const thinRingTex = (inner, outer, bands) => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 4; const g = c.getContext('2d');
  for (const [r0, r1, op, col = '205,200,190'] of bands) { const x0 = (r0 - inner) / (outer - inner) * 1024, x1 = Math.max(x0 + 2, (r1 - inner) / (outer - inner) * 1024); g.fillStyle = `rgba(${col},${op})`; g.fillRect(x0, 0, x1 - x0, 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const MOONS3D = {
  jupiter: [
    moon3d('io', 'Ío', 'Io', 2.05, 0.026, 1.77, 0xd9c27a, 0.4, 'Luna · 3.643 km · una vuelta en 1,8 días', 'Moon · 3,643 km · one orbit in 1.8 days',
      'El lugar con más volcanes del Sistema Solar: tiene cientos activos y algunos lanzan material a 300 km de altura. Lo calienta el tirón de Júpiter, que la estruja como una pelota antiestrés. Galileo descubrió esta luna y las otras tres grandes en enero de 1610.',
      'The most volcanic place in the Solar System: it has hundreds of active volcanoes, some throwing material 300 km high. It is heated by Jupiter\'s pull, which squeezes it like a stress ball. Galileo discovered this moon and the other three big ones in January 1610.'),
    moon3d('europa', 'Europa', 'Europa', 2.35, 0.022, 3.55, 0xd8c8ad, 2.1, 'Luna · 3.122 km · una vuelta en 3,6 días', 'Moon · 3,122 km · one orbit in 3.6 days',
      'Bajo su corteza de hielo hay un océano de agua salada con más agua que todos los océanos de la Tierra juntos. Es uno de los mejores sitios para buscar vida. La nave Europa Clipper, lanzada en 2024, llegará en 2030.',
      'Beneath its ice crust lies a salty ocean holding more water than all of Earth\'s oceans combined. It is one of the best places to look for life. The Europa Clipper spacecraft, launched in 2024, arrives in 2030.'),
    moon3d('ganimedes', 'Ganímedes', 'Ganymede', 2.7, 0.038, 7.15, 0xa09382, 4.0, 'Luna · 5.268 km · una vuelta en 7,2 días', 'Moon · 5,268 km · one orbit in 7.2 days',
      'La luna más grande del Sistema Solar: es más grande que el planeta Mercurio. Es la única luna con su propio campo magnético y también esconde un océano bajo el hielo. La nave JUICE, de la ESA, llegará en 2031.',
      'The largest moon in the Solar System: bigger than the planet Mercury. It is the only moon with its own magnetic field, and it also hides an ocean under the ice. ESA\'s JUICE spacecraft arrives in 2031.'),
    moon3d('calisto', 'Calisto', 'Callisto', 3.1, 0.034, 16.69, 0x6e6156, 5.4, 'Luna · 4.821 km · una vuelta en 16,7 días', 'Moon · 4,821 km · one orbit in 16.7 days',
      'La superficie con más cráteres del Sistema Solar: casi no ha cambiado en 4.000 millones de años. Su gran cráter Valhalla está rodeado de anillos de hasta 1.900 km, como las ondas de una piedra en un estanque helado.',
      'The most cratered surface in the Solar System: it has barely changed in 4 billion years. Its great crater Valhalla is ringed by ripples up to 1,900 km across, like a stone dropped in a frozen pond.'),
    ring3d('anillo_j', 'Anillos de Júpiter', "Jupiter's rings", 1.76, 4.3, 'Anillos de polvo · descubiertos por Voyager 1 en 1979', 'Dust rings · discovered by Voyager 1 in 1979',
      'Júpiter también tiene anillos, pero son tan finos y oscuros que casi no se ven: no son de hielo, como los de Saturno, sino de polvo que sueltan sus lunas pequeñas (Metis, Adrastea, Amaltea y Tebe) al recibir choques de micrometeoritos. Los descubrió la Voyager 1 en 1979.',
      "Jupiter has rings too, but they are so faint and dark they are hard to see: not ice like Saturn's, but dust knocked off its small moons (Metis, Adrastea, Amalthea and Thebe) by micrometeorite impacts. Voyager 1 discovered them in 1979."),
  ],
  saturn: [
    ring3d('anillo_c', 'Anillo C', 'C Ring', 1.38, 3.75, 'Anillo interior · el más oscuro y transparente', 'Inner ring · the darkest and most transparent',
      'El anillo C es el más interior de los principales y casi transparente: desde la Tierra se le llama «anillo de crespón» por parecer un velo.',
      "The C Ring is the innermost of the main rings and nearly transparent: it is nicknamed the 'crepe ring' because it looks like a veil."),
    ring3d('anillo_b', 'Anillo B', 'B Ring', 1.75, 4.15, 'El anillo más brillante y pesado · unos 25.500 km de ancho', 'The brightest, heaviest ring · about 25,500 km wide',
      'El anillo B es el más brillante y el que más material tiene. Cassini vio en él «radios» oscuros, manchas de polvo levantado por la electricidad que aparecen y desaparecen en horas.',
      "The B Ring is the brightest and holds the most material. Cassini saw dark 'spokes' in it: smudges of dust lifted by electric charges that come and go within hours."),
    ring3d('cassini_div', 'División de Cassini', 'Cassini Division', 1.99, 4.55, 'Hueco de unos 4.800 km', 'A gap about 4,800 km wide',
      'El gran hueco oscuro entre los anillos B y A. Lo vio Giovanni Cassini en 1675. No está vacío del todo: la luna Mimas, con su tirón regular, aparta de aquí la mayoría de las partículas.',
      'The big dark gap between the B and A rings, seen by Giovanni Cassini in 1675. It is not completely empty: the moon Mimas, with its regular tug, clears most particles out of here.'),
    ring3d('anillo_a', 'Anillo A', 'A Ring', 2.15, 4.95, 'Anillo exterior · con la división de Encke', 'Outer ring · with the Encke Gap',
      'El anillo A es el exterior de los grandes. Dentro tiene la división de Encke, un hueco de 325 km que mantiene limpio la lunita Pan, de solo 28 km, que tiene forma de raviolo. Más allá está el fino anillo F, vigilado por dos lunas «pastoras».',
      "The A Ring is the outermost of the big rings. Inside it is the Encke Gap, 325 km wide, kept clear by tiny Pan, just 28 km across and shaped like a ravioli. Beyond lies the thin F Ring, herded by two 'shepherd' moons."),
    moon3d('mimas', 'Mimas', 'Mimas', 2.42, 0.0034, 0.94, 0xbfbab3, 0.3, 'Luna · 396 km · una vuelta en 23 horas', 'Moon · 396 km · one orbit in 23 hours',
      'Tiene un cráter, Herschel, de 139 km: un tercio de toda la luna. Por eso se parece a la Estrella de la Muerte de La guerra de las galaxias. El choque que lo hizo casi la rompe.',
      'It has a crater, Herschel, 139 km wide: a third of the whole moon. That is why it looks like the Death Star from Star Wars. The impact that made it almost broke it apart.'),
    moon3d('encelado', 'Encélado', 'Enceladus', 2.58, 0.0043, 1.37, 0xf1f5f9, 2.0, 'Luna · 504 km · una vuelta en 1,4 días', 'Moon · 504 km · one orbit in 1.4 days',
      'La más blanca del Sistema Solar. Cassini descubrió que por unas grietas de su polo sur, las «rayas de tigre», salen chorros de agua de un océano escondido bajo el hielo. Ese agua forma el anillo E de Saturno. Es de los mejores sitios para buscar vida.',
      "The whitest world in the Solar System. Cassini found jets of water shooting out of cracks at its south pole, the 'tiger stripes', from an ocean hidden under the ice. That water makes up Saturn's E Ring. It is one of the best places to look for life."),
    moon3d('tetis', 'Tetis', 'Tethys', 2.74, 0.0091, 1.89, 0xd6d3cd, 3.7, 'Luna · 1.062 km · una vuelta en 1,9 días', 'Moon · 1,062 km · one orbit in 1.9 days',
      'Está hecha casi solo de hielo de agua. La cruza un cañón enorme, Ithaca Chasma, de unos 2.000 km de largo: tres cuartas partes de la vuelta a la luna.',
      'It is made almost entirely of water ice. A huge canyon, Ithaca Chasma, about 2,000 km long, runs three quarters of the way around it.'),
    moon3d('dione', 'Dione', 'Dione', 2.9, 0.0096, 2.74, 0xc9c5bf, 5.1, 'Luna · 1.123 km · una vuelta en 2,7 días', 'Moon · 1,123 km · one orbit in 2.7 days',
      'En una de sus caras tiene líneas brillantes que parecían nubes: Cassini vio que son acantilados de hielo de cientos de metros de alto.',
      'One side is streaked with bright lines that looked like wisps: Cassini found they are ice cliffs hundreds of metres tall.'),
    moon3d('rea', 'Rea', 'Rhea', 3.1, 0.013, 4.52, 0xbdb8b1, 0.9, 'Luna · 1.527 km · una vuelta en 4,5 días', 'Moon · 1,527 km · one orbit in 4.5 days',
      'La segunda luna más grande de Saturno: una bola de hielo y roca llena de cráteres, con una atmósfera finísima de oxígeno que detectó Cassini.',
      "Saturn's second-largest moon: a cratered ball of ice and rock, with a wisp of oxygen atmosphere detected by Cassini."),
    moon3d('titan', 'Titán', 'Titan', 3.35, 0.044, 15.95, 0xd29a4a, 1.2, 'Luna · 5.150 km · una vuelta en 16 días', 'Moon · 5,150 km · one orbit in 16 days',
      'La única luna con una atmósfera gruesa, más densa que la de la Tierra. Llueve metano y tiene ríos, lagos y mares de metano y etano líquidos. La sonda Huygens se posó allí en 2005, el aterrizaje más lejano de la historia. En 2034 llegará el dron Dragonfly de la NASA.',
      'The only moon with a thick atmosphere, denser than Earth\'s. It rains methane, and there are rivers, lakes and seas of liquid methane and ethane. The Huygens probe landed there in 2005, the most distant landing ever. NASA\'s Dragonfly drone arrives in 2034.'),
    moon3d('japeto', 'Jápeto', 'Iapetus', 3.75, 0.0126, 79.3, 0x8a7a68, 2.6, 'Luna · 1.469 km · una vuelta en 79 días', 'Moon · 1,469 km · one orbit in 79 days',
      'Tiene dos caras de colores opuestos: una casi negra como el carbón y otra blanca como la nieve. Además, una cresta de montañas de hasta unos 20 km de alto recorre su ecuador, como la costura de una nuez.',
      'Its two sides are opposite colours: one almost coal-black, the other snow-white. And a ridge of mountains up to about 20 km high runs around its equator, like the seam of a walnut.'),
  ],
  uranus: [
    ring3d('anillos_u', 'Anillos de Urano', "Uranus's rings", 1.75, 4.4, '13 anillos · descubiertos en 1977', '13 rings · discovered in 1977',
      'Urano tiene 13 anillos finísimos y oscuros como el carbón. Se descubrieron en 1977 de forma curiosa: al pasar Urano por delante de una estrella, la estrella parpadeó varias veces antes y después, una por cada anillo.',
      'Uranus has 13 very thin rings, dark as coal. They were found in 1977 in a curious way: as Uranus passed in front of a star, the star blinked several times before and after, once for each ring.'),
    ring3d('epsilon', 'Anillo épsilon', 'Epsilon ring', 2.0, 5.1, 'El más brillante · hasta unos 100 km de ancho', 'The brightest · up to about 100 km wide',
      'El anillo exterior y más brillante de los principales. Lo mantienen en su sitio dos lunitas «pastoras», Cordelia y Ofelia, que lo vigilan una por dentro y otra por fuera.',
      "The outermost and brightest of the main rings. Two little 'shepherd' moons, Cordelia and Ophelia, keep it in place, one inside and one outside."),
    moon3d('miranda', 'Miranda', 'Miranda', 2.25, 0.0093, 1.41, 0xb0aca6, 0.5, 'Luna · 472 km · una vuelta en 1,4 días', 'Moon · 472 km · one orbit in 1.4 days',
      'Parece hecha de trozos pegados. Tiene Verona Rupes, el acantilado más alto conocido: unos 20 km. Con su gravedad tan débil, una piedra tardaría unos 12 minutos en caer hasta abajo.',
      'It looks stitched together from pieces. It has Verona Rupes, the tallest cliff known: about 20 km. With its feeble gravity, a rock would take about 12 minutes to fall to the bottom.'),
    moon3d('ariel', 'Ariel', 'Ariel', 2.5, 0.023, 2.52, 0xbdb8b0, 2.4, 'Luna · 1.158 km · una vuelta en 2,5 días', 'Moon · 1,158 km · one orbit in 2.5 days',
      'La más brillante de las lunas de Urano, con una superficie joven llena de cañones. Las lunas de Urano llevan nombres de personajes de Shakespeare y de Alexander Pope.',
      'The brightest of Uranus\'s moons, with a young surface full of canyons. Uranus\'s moons are named after characters by Shakespeare and Alexander Pope.'),
    moon3d('umbriel', 'Umbriel', 'Umbriel', 2.75, 0.023, 4.14, 0x6f6a66, 3.2, 'Luna · 1.169 km · una vuelta en 4,1 días', 'Moon · 1,169 km · one orbit in 4.1 days',
      'La más oscura de las grandes lunas de Urano. En su borde tiene un anillo brillante misterioso, en el cráter Wunda, que parece un donut de escarcha.',
      "The darkest of Uranus's big moons. On its edge is a mysterious bright ring in the crater Wunda, which looks like a frosted doughnut."),
    moon3d('titania', 'Titania', 'Titania', 3.05, 0.031, 8.71, 0xa69b90, 4.1, 'Luna · 1.577 km · una vuelta en 8,7 días', 'Moon · 1,577 km · one orbit in 8.7 days',
      'La luna más grande de Urano. La recorre un cañón de unos 1.500 km, Messina Chasma. La descubrió William Herschel en 1787, seis años después de descubrir el propio Urano.',
      'Uranus\'s largest moon. A canyon about 1,500 km long, Messina Chasma, runs across it. William Herschel discovered it in 1787, six years after discovering Uranus itself.'),
    moon3d('oberon', 'Oberón', 'Oberon', 3.35, 0.030, 13.46, 0x8f8279, 5.6, 'Luna · 1.523 km · una vuelta en 13,5 días', 'Moon · 1,523 km · one orbit in 13.5 days',
      'La más lejana de las cinco grandes lunas de Urano: oscura y llena de cráteres, con una montaña de unos 11 km. Herschel la descubrió la misma noche que a Titania.',
      'The farthest of Uranus\'s five big moons: dark and cratered, with a mountain about 11 km high. Herschel discovered it the same night as Titania.'),
  ],
  neptune: [
    ring3d('adams', 'Anillo Adams y sus arcos', 'Adams ring and its arcs', 2.54, 4.4, 'Anillo exterior · con arcos de polvo', 'Outer ring · with dust arcs',
      'El anillo exterior de Neptuno tiene trozos más gruesos, como grumos, que no se reparten: son los arcos Libertad, Igualdad, Fraternidad y Valor. La lunita Galatea los mantiene juntos con su tirón.',
      "Neptune's outer ring has thicker clumps that don't spread out: the arcs Liberty, Equality, Fraternity and Courage. The little moon Galatea holds them together with its pull."),
    ring3d('leverrier', 'Anillo Le Verrier', 'Le Verrier ring', 2.15, 5.0, 'Anillo fino · descubierto por Voyager 2 en 1989', 'Thin ring · discovered by Voyager 2 in 1989',
      'Neptuno tiene cinco anillos de polvo oscuro con nombres de los astrónomos de su descubrimiento: Galle, Le Verrier, Lassell, Arago y Adams. El telescopio James Webb los fotografió en 2022, la mejor imagen desde Voyager 2.',
      'Neptune has five dark dust rings named after astronomers linked to its discovery: Galle, Le Verrier, Lassell, Arago and Adams. The James Webb telescope photographed them in 2022, the best view since Voyager 2.'),
    moon3d('proteo', 'Proteo', 'Proteus', 2.85, 0.0085, 1.12, 0x5f5a56, 2.4, 'Luna · unos 420 km · una vuelta en 27 horas', 'Moon · about 420 km · one orbit in 27 hours',
      'Una de las lunas más oscuras que se conocen y casi del tamaño máximo que puede tener algo sin hacerse redondo por su gravedad: tiene forma de caja abollada. No se vio hasta que llegó la Voyager 2.',
      "One of the darkest moons known, and close to the largest size an object can have without its gravity pulling it round: it is shaped like a dented box. It was not seen until Voyager 2 arrived."),
    moon3d('triton', 'Tritón', 'Triton', 3.25, 0.055, -5.88, 0xd9c6c0, 1.0, 'Luna · 2.707 km · una vuelta en 5,9 días, al revés', 'Moon · 2,707 km · one orbit in 5.9 days, backwards',
      'Gira alrededor de Neptuno en sentido contrario al planeta: seguramente era un objeto del cinturón de Kuiper que Neptuno capturó. A −235 °C es de lo más frío del Sistema Solar, y aun así Voyager 2 vio géiseres de nitrógeno de 8 km de alto. Poco a poco se acerca a Neptuno y dentro de unos 3.600 millones de años se romperá.',
      'It orbits Neptune in the opposite direction to the planet\'s spin: it was probably a Kuiper Belt object that Neptune captured. At −235 °C it is one of the coldest places in the Solar System, yet Voyager 2 saw nitrogen geysers 8 km high. It is slowly spiralling in and in about 3.6 billion years it will break apart.'),
  ],
  pluto: [
    moon3d('caronte', 'Caronte', 'Charon', 2.3, 0.51, 6.39, 0x9c9792, 0, 'Luna · 1.212 km · una vuelta en 6,4 días', 'Moon · 1,212 km · one orbit in 6.4 days',
      'Mide la mitad que Plutón: son casi un planeta doble. Los dos se miran siempre con la misma cara, porque Caronte da una vuelta en lo mismo que tarda Plutón en girar sobre sí mismo. Su polo norte es rojizo: lo tiñe el gas que se escapa de Plutón.',
      'It is half the size of Pluto: they are almost a double planet. Both always show each other the same face, because Charon orbits in the same time Pluto takes to spin once. Its north pole is reddish, stained by gas escaping from Pluto.'),
    moon3d('nix', 'Nix', 'Nix', 3.0, 0.017, 24.9, 0xd4d0cb, 3.4, 'Luna · unos 50 km · una vuelta en 25 días', 'Moon · about 50 km · one orbit in 25 days',
      'Una luna pequeña y alargada que no gira de forma regular: da tumbos, empujada por Plutón y Caronte, que giran el uno alrededor del otro. En Nix, el Sol saldría por sitios distintos cada día.',
      'A small, elongated moon that does not spin steadily: it tumbles, pushed around by Pluto and Charon circling each other. On Nix the Sun would rise in a different place each day.'),
    moon3d('hidra', 'Hidra', 'Hydra', 3.35, 0.016, 38.2, 0xcfcbc6, 5.2, 'Luna · unos 50 km · una vuelta en 38 días', 'Moon · about 50 km · one orbit in 38 days',
      'La más lejana de las cinco lunas de Plutón. Está cubierta de hielo de agua muy limpio. Nix e Hidra se descubrieron en 2005 con el telescopio Hubble; después aparecieron Cerbero y Estigia, aún más pequeñas.',
      "The farthest of Pluto's five moons, covered in very clean water ice. Nix and Hydra were discovered in 2005 with the Hubble telescope; Kerberos and Styx, even smaller, came later."),
  ],
};
MOONS3D.neptune.find(m => m.id === 'triton').incl = 0.4; // Tritón: órbita inclinada unos 23° y al revés (retrógrada)
let OBJ = null, objPrev = null;
// Cada luna con mapa, como un astro más del modo 3D: su superficie, sus lugares y su ficha. Las de Urano miran con el sur delante (lo único que fotografió Voyager 2)
const MOON_FACE = { miranda: [-35, 0], ariel: [-35, 0], umbriel: [-35, 0], titania: [-35, 0], oberon: [-35, 0], triton: [-25, 20], encelado: [20, 20], mimas: [0, -112], tetis: [20, -128], japeto: [0, -60], caronte: [30, 30] };
const moonBodies = () => Object.fromEntries(Object.entries(MOONS3D).flatMap(([planet, list]) => list.filter(m => m.close).map(m => [m.id,
  { material: () => planetMaterial(m.map()), places: `data/lunas/${m.id}-lugares.json`, parent: planet, face: MOON_FACE[m.id], label: m.label }])));
function getObj() {
  OBJ ||= createObjectView({
    THREE, renderer, lang: () => S.lang,
    makeMaterial: () => moonMaterial(loadTex('img/planets/luna.jpg')),
    hiResMap: cb => texLoader.load('img/planets/luna_4k.jpg', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); cb(t); }),
    bodies: {
      ...moonBodies(),
      mars: { material: () => planetMaterial(loadTex('img/planets/marte.jpg')), places: 'data/marte-lugares.json', face: [5, -70], tilt: [-25.2, 0] }, // de cara: Valles Marineris y Tharsis
      mercury: { material: () => planetMaterial(loadTex('img/planets/2k/2k_mercury.jpg')), places: 'data/mercurio-lugares.json', face: [20, 120] },
      venus: { material: () => planetMaterial(loadTex('img/planets/2k/2k_venus_atmosphere.jpg')), altMaterial: () => planetMaterial(loadTex('img/planets/2k/2k_venus_surface.jpg')),
        places: 'data/venus-lugares.json', labelsWhenAlt: true, face: [20, 0], toggle: { es: ['🌋 Ver superficie', '☁️ Ver nubes'], en: ['🌋 Show surface', '☁️ Show clouds'] } },
      earth: { material: () => planetMaterial(loadTex('img/planets/2k/2k_earth_daymap.jpg')), clouds: () => loadTex('img/planets/2k/2k_earth_clouds.jpg', false), places: 'data/tierra-lugares.json',
        face: () => [S.place.lat, S.place.lon], toggle: { es: ['☁️ Quitar nubes', '☁️ Ver nubes'], en: ['☁️ Hide clouds', '☁️ Show clouds'] },
        extraPlaces: () => [{ id: 'aqui', tipo: 'aqui', nivel: 1, lat: S.place.lat, lon: S.place.lon, es: `📍 ${S.place.name.split(',')[0]}`, en: `📍 ${S.place.name.split(',')[0]}`, txt_es: 'Estás aquí. Desde este punto calculamos todo el cielo que ves en el planetario.', txt_en: 'You are here. The whole sky in the planetarium is calculated from this spot.' }] },
      jupiter: { material: () => planetMaterial(loadTex('img/planets/jupiter.jpg')), places: 'data/jupiter-lugares.json', face: [-15, -45], tilt: [-3.1, 14],
        orbiters: MOONS3D.jupiter, orbitTilt: 0, orbitColor: 0xcbd5e1, extent: 2.3,
        rings: { inner: 1.29, outer: 2.55, map: () => thinRingTex(1.29, 2.55, [[1.29, 1.71, 0.06], [1.71, 1.81, 0.4, '190,170,150'], [1.81, 2.55, 0.05]]) } }, // halo, anillo principal y anillos de gasa
      saturn: { material: () => planetMaterial(loadTex('img/planets/2k/2k_saturn.jpg')), places: 'data/saturno-lugares.json', tilt: [-26.7, 24], extent: 2.6, orbiters: MOONS3D.saturn, orbitTilt: 0, orbitColor: 0xcbd5e1,
        rings: { inner: 1.24, outer: 2.27, map: () => loadTex('img/planets/2k/2k_saturn_ring_alpha.png') } },
      uranus: { material: () => planetMaterial(loadTex('img/planets/2k/urano_realce.jpg')), places: 'data/urano-lugares.json', face: [20, -90], tilt: [-97.8, 55], orbiters: MOONS3D.uranus, orbitTilt: 0, orbitColor: 0xcbd5e1, extent: 2.25,
        rings: { inner: 1.62, outer: 2.02, map: () => thinRingTex(1.62, 2.02, [[1.637, 1.64, 0.55], [1.652, 1.655, 0.55], [1.666, 1.669, 0.55], [1.75, 1.753, 0.6], [1.787, 1.79, 0.6], [1.846, 1.848, 0.45], [1.863, 1.866, 0.6], [1.89, 1.893, 0.6], [1.957, 1.959, 0.4], [1.997, 2.003, 0.9]]) } }, // tumbado y con el polo norte hacia nosotros, como se ve hoy (solsticio en 2028); sus lunas giran en su ecuador: como una diana
      neptune: { material: () => planetMaterial(loadTex('img/planets/2k/2k_neptune.jpg')), places: 'data/neptuno-lugares.json', face: [-18, 20], tilt: [-28.3, 18], orbiters: MOONS3D.neptune, orbitTilt: 0, orbitColor: 0xcbd5e1, extent: 2.65,
        rings: { inner: 1.6, outer: 2.6, map: () => thinRingTex(1.6, 2.6, [[1.62, 1.77, 0.12], [2.146, 2.151, 0.55], [2.15, 2.31, 0.07], [2.31, 2.314, 0.35], [2.539, 2.543, 0.7]]) } }, // Tritón: órbita inclinada 23° y al revés
      pluto: { material: () => planetMaterial(loadTex('img/planets/pluton.jpg')), places: 'data/pluton-lugares.json', face: [15, -3], tilt: [-57.5, 0], orbiters: MOONS3D.pluto, orbitTilt: 0, orbitColor: 0xcbd5e1, extent: 2.5 },
      sun: { map: () => loadTex('img/planets/sol.jpg'), places: 'data/sol-lugares.json', spots: [[17, 13, 3.4], [19, 24, 2.3], [18, 20.5, 1.1], [20.5, 27.5, 1.0], [-13, -45, 2.7], [-15, -37, 1.8], [-14, -40.5, 0.8], [9, 68, 1.3]], plage: [-14, -41, 11] }, // grupos de manchas de ejemplo (una grande delante y otras detrás), en las franjas donde salen de verdad
      proxima: { star: true, red: 1, map: () => loadTex('img/planets/sol.jpg'), places: 'data/proxima-lugares.json', extent: 2.25, // enana roja: el mismo plasma del Sol, más frío, rojo y con manchas
        spots: [[70, 10, 16], [22, -28, 13], [-30, 35, 9], [-14, 150, 12]], plage: [8, 22, 9], // las manchas con nombre (data/proxima-lugares.json): latitud, longitud, tamaño
        // Sus dos planetas confirmados: tamaño real respecto a la estrella; distancias acortadas (de verdad están a 40 y 68 radios); 4 s = 1 día
        orbiters: [
          { id: 'proxd', a: 1.45, r: 0.048, period: 20.5, phase: 2.2, color: 0xa39388, label: { id: 'proxd', es: 'Próxima d', en: 'Proxima d',
            meta_es: 'Planeta · descubierto en 2022 · un año = 5 días', meta_en: 'Planet · found in 2022 · one year = 5 days',
            txt_es: 'El planeta más cercano a la estrella: tiene solo una cuarta parte de la masa de la Tierra y da una vuelta en 5 días. Está demasiado cerca para tener agua líquida. Se descubrió en 2022 con el instrumento ESPRESSO del telescopio VLT, en Chile.',
            txt_en: "The planet closest to the star: only a quarter of Earth's mass, it orbits in 5 days. It is too close to hold liquid water. It was found in 2022 with the ESPRESSO instrument on the VLT telescope in Chile." } },
          { id: 'proxb', a: 2.15, r: 0.065, period: 44.8, phase: 0.6, color: 0x9a6b55, label: { id: 'proxb', es: 'Próxima b', en: 'Proxima b',
            meta_es: 'Planeta en la zona habitable · descubierto en 2016 · un año = 11 días', meta_en: 'Habitable-zone planet · found in 2016 · one year = 11 days',
            txt_es: 'Un planeta algo más grande que la Tierra (al menos 1,07 veces su masa) en la zona habitable, donde podría haber agua líquida. Seguramente muestra siempre la misma cara a su estrella, así que tendría un lado de día eterno y otro de noche eterna. El gran problema: las llamaradas de Próxima lo bañan en rayos X cientos de veces más que el Sol a la Tierra.',
            txt_en: "A planet a little bigger than Earth (at least 1.07 times its mass) in the habitable zone, where liquid water could exist. It probably always shows the same face to its star, with one side in endless day and the other in endless night. The big problem: Proxima's flares bathe it in hundreds of times more X-rays than the Sun gives Earth." } },
        ] },
    },
    onSub: b => track('objeto-3d', { astro: b }), // una luna abierta desde su planeta
    onExit: () => { setTimeout(syncSkyMusic, 50); USE.objeto++; saveUse(); maybeAskRate('modo-objeto'); if (objPrev) { setFov(objPrev.fov); S.viewAz = objPrev.az; S.viewAlt = objPrev.alt; S.tracking = null; S.targetAz = null; } },
  });
  return OBJ;
}
// Luz real (fase de hoy) vista desde la Tierra, en ejes de la vista: x derecha, y norte celeste, z hacia nosotros
function moonPhaseView() {
  const b = BODIES.find(x => x.id === 'moon'), f = b.dir.clone().normalize(), L = b.lightEq.clone().normalize();
  const right = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, f).normalize();
  return new THREE.Vector3(L.dot(right), L.dot(up), -L.dot(f)).normalize();
}
function enterObject(entry) {
  track('objeto-3d', { astro: entry.kind === 'sat' && ['starlink', 'basura'].includes(entry.ref?.tipo) ? entry.ref.tipo : entry.id });
  const o = getObj();
  objPrev = { fov: S.fov, az: S.viewAz, alt: S.viewAlt };
  const card = entry.kind === 'sat' || entry.kind === 'iss' ? objCardFor(entry) : null;
  closeInfo(); hideNewVideo();
  if (S.sensor) setSensor(false);
  SKY_MUSIC.stop(0.5); // el modo Objeto tiene su propia música
  o.startMusic(); // dentro del toque: iPhone solo deja sonar si empieza aquí
  if (entry.kind === 'sat' || entry.kind === 'iss') { // satélites e ISS: su modelo 3D, quieto y a pantalla completa (seguirlos por el cielo con zoom es casi imposible)
    const inf = entry.kind === 'iss' ? { modelo: 'iss.glb' } : entry.ref.info;
    SATS.buildModel(inf).then(m => o.enter({ model: m, name: `🛰️ ${entry.name()}`, card }));
    return;
  }
  // Vuelo: el cielo se acerca a la Luna y entonces se abre el modelo
  const aa = entryAltAz(entry);
  if (aa) { S.tracking = entry; S.targetAz = null; }
  const f0 = S.fov, t0 = performance.now(), D = 750;
  const step = () => {
    const k = Math.min(1, (performance.now() - t0) / D), e = k * k * (3 - 2 * k);
    setFov(f0 * Math.pow(1.2 / f0, e));
    if (k < 1) requestAnimationFrame(step); else o.enter({ body: entry.id, phaseDir: entry.id === 'moon' ? moonPhaseView() : null, name: `${OBJ_ICON[entry.id]} ${entry.name()}`, card: entry.id === 'proxima' ? proximaCard() : entry.id === 'sun' ? sunCard() : entry.id === 'moon' ? null : planetCard(entry) });
  };
  requestAnimationFrame(step);
}
$('infoObject').onclick = () => S.selected && (photoOnly(S.selected) ? setFull(true) : enterObject(S.selected));
$('infoSeen').onclick = () => S.selected && markSeen(S.selected);
$('meTabBirth').onclick = () => { S.meTab = 'birth'; $('meBody').scrollTop = 0; renderMe(); };
$('meTabPass').onclick = () => { S.meTab = 'pass'; $('meBody').scrollTop = 0; renderMe(); };
$('meTabEcl').onclick = () => { S.meTab = 'ecl'; $('meBody').scrollTop = 0; renderMe(); };
// «📅 Avisarme»: el próximo paso VISIBLE de la ISS o del satélite, al calendario del móvil
$('infoCal').onclick = () => {
  const e = S.selected; if (!e) return;
  const en = S.lang === 'en';
  const p = e.kind === 'iss' ? issPasses().find(x => x.visible) : SATS.nextVisiblePass(e.ref, simDate(), 72);
  if (!p) { toast(en ? 'No naked-eye pass in the next days' : 'No hay pasos visibles a simple vista en los próximos días'); return; }
  const az = azName(p.maxAz), name = e.name();
  addToCalendar({ title: `🛰️ ${name} ${en ? 'visible' : 'pasa sobre ti'}`, start: p.start, end: p.end || new Date(+p.start + 6 * 60e3), alarm: 10, link: deepLink(e.id, p.maxTime || p.maxT),
    desc: en ? `Highest at ${fmtHM(p.maxTime || p.maxT)} · ${fmtNum(p.maxAlt)}° towards ${az}` : `Punto más alto a las ${fmtHM(p.maxTime || p.maxT)} · ${fmtNum(p.maxAlt)}° hacia el ${az}` });
};
// Ficha de un planeta en el modo Objeto: sus datos clave y el primer párrafo de su descripción
function planetCard(entry) {
  if (entry.id === 'earth') return { title: entry.name(), meta: S.lang === 'en' ? 'Our planet · 4,540 million years old' : 'Nuestro planeta · 4.540 millones de años', text: infoStats(entry).fact };
  const d = DESC[entry.id]?.[S.lang];
  if (!d) return null;
  return { title: entry.name(), meta: (d.datos || []).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(' · '), text: d.texto?.[0] || '' };
}
// Ficha del Sol en el modo Objeto (con la foto de hoy de la NASA, si ha llegado)
function sunCard() {
  const en = S.lang === 'en';
  return { title: en ? 'The Sun' : 'El Sol', meta: en ? 'G-type star · 4,600 million years old' : 'Estrella de tipo G · 4.600 millones de años',
    text: (en ? '109 times wider than Earth: about 1.3 million Earths would fit inside. Its surface is at about 5,500 °C and its light takes 8 minutes 20 seconds to reach us.'
      : 'Es 109 veces más ancho que la Tierra: dentro cabrían 1,3 millones de Tierras. Su superficie está a unos 5.500 °C y su luz tarda 8 minutos y 20 segundos en llegarnos.')
 };
}
function proximaCard() {
  const en = S.lang === 'en';
  return { title: en ? 'Proxima Centauri' : 'Próxima Centauri', meta: en ? 'Red dwarf (M5.5) · 4.25 light-years' : 'Enana roja (M5,5) · 4,25 años luz',
    text: en ? 'Only 1.5 times wider than Jupiter and about 2,800 °C at the surface, half as hot as the Sun. It is covered in huge starspots and often erupts in violent flares.'
      : 'Solo 1,5 veces más ancha que Júpiter y a unos 2.800 °C en la superficie, la mitad que el Sol. Está cubierta de enormes manchas y a menudo estalla en violentas llamaradas.' };
}
// Ficha corta que acompaña al modelo 3D en el modo Objeto
function objCardFor(entry) {
  const en = S.lang === 'en', { fact } = infoStats(entry);
  if (entry.kind === 'iss') return { title: 'ISS', meta: en ? 'NASA · Roscosmos · ESA · JAXA · CSA — NASA 3D model' : 'NASA · Roscosmos · ESA · JAXA · CSA — modelo 3D de la NASA', text: fact };
  const s = entry.ref, inf = s.info;
  const when = s.lanzamiento ? new Date(s.lanzamiento + 'T12:00:00Z').toLocaleDateString(S.lang, { day: 'numeric', month: 'short', year: 'numeric' }) : s.anio ? String(s.anio) : '';
  const model = inf.modelo ? (en ? 'NASA 3D model' : 'modelo 3D de la NASA') : (en ? 'approximate shape' : 'forma aproximada');
  return { title: entry.name(), meta: [inf.agencia, when && (en ? `launched ${when}` : `lanzado el ${when}`), model].filter(Boolean).join(' · '), text: fact };
}

// ───────────── Aviso de vídeo largo nuevo ─────────────
// Nada más entrar: el vídeo LARGO más reciente del último mes, si no lo has cerrado (✕) ni abierto.
// Se queda hasta que lo cierras; ese ya no vuelve, pero cada vídeo nuevo que se publique sí aparece.
const NV_KEY = 'dc_nuevo_video';
let nvSplash = false, nvFeed = false, nvTimer = 0, nvDone = false;
const nvSeen = () => { try { return JSON.parse(localStorage.getItem(NV_KEY) || '{}'); } catch { return {}; } };
const nvMark = (id, v) => { try { const m = nvSeen(); m[id] = v; localStorage.setItem(NV_KEY, JSON.stringify(m)); } catch { } };
// Mientras se ve el aviso, «Vista inicial» y «Bajo el horizonte» suben por encima para que no se tapen
function nvSpace() { const nv = $('newVideo').hidden ? $('installCard') : $('newVideo'), on = !nv.hidden; document.body.classList.toggle('nv-on', on); // también el aviso de instalar
  if (on) document.body.style.setProperty('--nvH', `${nv.offsetHeight + 8}px`); }
addEventListener('resize', nvSpace);
function hideNewVideo() { $('newVideo').hidden = true; clearTimeout(nvTimer); nvSpace(); if (typeof installNudge === 'function') setTimeout(installNudge, 3000); }
function showNewVideo() {
  if (nvDone || !nvSplash || !nvFeed || !FEED?.videos) return;
  if (document.body.classList.contains('touring')) { setTimeout(showNewVideo, 2000); return; } // primero la guía de bienvenida
  nvDone = true; // una vez por apertura
  const v = FEED.videos.filter(x => !x.corto && Date.now() - Date.parse(x.fecha) < 31 * 864e5).sort((a, b) => Date.parse(b.fecha) - Date.parse(a.fecha))[0];
  if (!v || nvSeen()[v.id] === 'x') return;
  $('nvHead').textContent = S.lang === 'en' ? '🎬 New on DarwinCaos' : '🎬 Nuevo en DarwinCaos';
  $('nvTitle').textContent = v.titulo;
  const img = $('nvImg'); img.hidden = false; img.onerror = () => { img.hidden = true; }; img.src = ytSmall(v.miniatura);
  $('nvLink').href = v.url;
  $('nvLink').onclick = () => { nvMark(v.id, 'x'); hideNewVideo(); };
  $('nvClose').onclick = () => { nvMark(v.id, 'x'); hideNewVideo(); };
  if (!$('installCard').hidden) { $('installCard').hidden = true; icShown = false; } // el vídeo nuevo tiene prioridad; el de instalar vuelve después
  $('newVideo').hidden = false; nvSpace();
  track('aviso-video', { video: v.id });
}
function splashGone() { nvSplash = true; setTimeout(showNewVideo, 700); }
function feedReady() { nvFeed = true; setTimeout(showNewVideo, 300); }

// ───────────── Arranque ─────────────
async function init() {
  applyLanguage();
  applyRed();
  $('placeLabel').textContent = S.place.name;
  setOffset(S.offset);
  let MYTH;
  [DATA, DESC, MYTH] = await Promise.all([fetch(`data/cielo.json?v=${APP_VERSION}`).then(r => r.json()), fetch(`data/descripciones.json?v=${APP_VERSION}`).then(r => r.json()).catch(() => ({})),
    fetch(`data/mitologia.json?v=${APP_VERSION}`).then(r => r.json()).catch(() => ({}))]);
  fetch(`data/fotos.json?v=${APP_VERSION}`).then(r => r.json()).then(j => { FOTOS = j; if (S.selected && $('infoCard').classList.contains('open')) renderHero(S.selected); }).catch(() => {}); // enlace directo: la ficha se abre antes de que lleguen las fotos
  loadStarDb();
  fetch(`data/sondas.json?t=${Math.floor(Date.now() / 3600e3)}`).then(r => r.json()).then(j => { PROBE_DATA = j.sondas; updateProbes(simDate()); }).catch(() => {});
  fetch(`data/estrellas-fotos.json?v=${APP_VERSION}`).then(r => r.json()).then(j => { STAR_SAVED = new Set(j.i); }).catch(() => {});
  buildStars();
  buildConstellations();
  addMythology(MYTH);
  buildBodies();
  buildDSO();
  buildProbes();
  buildLabels();
  buildCatalog();
  applyLayers();
  if (!S.place.env) detectEnvironment(S.place);
  applyEnvironment();
  updateSkyMatrix(simDate(), true);
  updateBodies(simDate(), true);
  setFov(S.fov);
  // Vista inicial: objeto del enlace compartido, o el planeta brillante más alto, o el sur
  const fromUrl = params.get('obj') && CATALOG.find(e => e.id === params.get('obj'));
  const start = fromUrl || CATALOG.filter(e => e.kind === 'body' && e.id !== 'sun').map(e => [e, entryAltAz(e)]).filter(([, aa]) => aa.alt > 10).sort((a, b) => b[1].alt - a[1].alt)[0]?.[0];
  const aim = e => { const aa = e && entryAltAz(e); if (aa) { S.viewAz = aa.az; S.viewAlt = THREE.MathUtils.clamp(aa.alt, -30, 70); } };
  aim(start);
  S.home = { az: S.viewAz, alt: S.viewAlt };
  if (fromUrl) openInfo(fromUrl);
  else if (/^st:\d+$/.test(params.get('obj') || '')) loadStarDb().then(() => { const i = +params.get('obj').slice(3); if (DATA.stars[i]) { const e = anyStarEntry(i); aim(e); openInfo(e); } }); // enlace a una estrella sin nombre
  requestAnimationFrame(frame);
  // Bienvenida: la primera vez espera al botón «Empezar» (en iPhone ese toque concede los sensores); después se desvanece sola
  const firstVisit = !saved.welcomed;
  // Los sensores se activan al cerrar la bienvenida (no mientras está en pantalla)
  const startSensors = byUser => {
    const iosPermission = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
    if (byUser && iosPermission && matchMedia('(pointer: coarse)').matches) setSensor(true, true); // iPhone: el toque concede el permiso
    else autoStartSensor();
  };
  if (!window.__splash) { startSensors(false); splashGone(); }
  // iPhone: los sensores solo se pueden pedir tras un toque, y Safari a menudo olvida el permiso entre visitas.
  // Si hace falta pedirlo (o es la primera visita), la presentación espera al botón «Empezar»: ese toque lo concede al instante.
  const iosPerm = isIOS && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function'; // solo iPhone/iPad: Chrome también tiene la función, pero no la necesita
  let needTap = firstVisit;
  if (!needTap && iosPerm) {
    const st = await Promise.race([DeviceOrientationEvent.requestPermission().catch(() => 'need'), new Promise(r => setTimeout(() => r('need'), 900))]);
    needTap = st !== 'granted';
  }
  window.__splash?.ready(needTap, byUser => {
    startSensors(byUser);
    splashGone();
    if (TOUR_SOCIO && params.has('novedades')) setTimeout(() => startTour(TOUR_SOCIO), 1200); // guía de novedades del socio (enlace para enseñarla)
    else if (!tourDone()) setTimeout(() => startTour(), byUser && firstVisit ? 1600 : 900); // guía de bienvenida, solo la primera vez (tras los avisos de permisos)
    if (byUser && firstVisit && !saved.place && !urlPlace && !params.has('novedades')) requestLocation(true); // primera visita: «Empezar» pide también la ubicación
    if (!saved.hinted && !urlPlace && tourDone()) setTimeout(() => toast(T().hintPlace), 1400);
    try { const st = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); st.welcomed = true; localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch { }
  });
  persist();
  updateDeclination();
  loadFeed().then(() => { if ($('modalCal').classList.contains('open')) renderCal(); feedReady(); });
  // Adelantamos el cálculo de eventos en segundo plano para que el calendario abra al instante
  setTimeout(() => (window.requestIdleCallback || (f => f()))(() => getSkyEvents().catch(() => { })), 6000);
  SATS.load().then(() => { satEntries(); if (fromUrl === undefined && params.get('obj')?.startsWith('sat:')) { const e = CATALOG.find(c => c.id === params.get('obj')); if (e) { openInfo(e); pointTo(e); } } }); // enlace del calendario: abre y apunta al satélite
  loadISS().then(() => {
    updateISS(simDate());
    if (fromUrl?.kind === 'iss') aim(fromUrl); // la ISS solo tiene posición cuando llega su órbita
    if (S.selected?.kind === 'iss') refreshInfo();
  });
}
init();

// Exponer para depuración
window.__planetario = { pointTo: (...a) => pointTo(...a), SATS, scene, setSensor: (...a) => setSensor(...a), sensorState: () => ({ sensorReady, usingQuatSensor, sensorBound, compassOffset }), S, CATALOG: () => CATALOG, BODIES, setOffset, setFov, openInfo, pick, camera, skyGroup, ISS, issAt, A, albumParty };
