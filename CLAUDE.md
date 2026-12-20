# Planetarium by DarwinCaos

App web de planetario (three.js) del canal de YouTube DarwinCaos. Publicada en https://darwincaos.com (GitHub Pages).

## Forma de trabajar
- El dueño escribe en español y prueba en iPhone. Respuestas y textos de la app en español (la app también tiene inglés).
- Se trabaja en la rama `wip/fotos`; al terminar se fusiona en `main` y se sube (GitHub Pages publica solo).
- Al cambiar app.js, objeto.js, satelites.js, musica.js o index.html, subir la versión (`APP_VERSION` en app.js, `VERSION` en sw.js y los `?v=` de index.html y app.js).
- Datos reales siempre. Las imágenes hechas con IA llevan `"ia": true` y el crédito «Recreación artística (IA) · DarwinCaos».
- Nombre de la app en todas partes: «Planetarium by DarwinCaos».
- **Los arreglos de errores (fix) se suben SIEMPRE en modo urgente**: directos a `main` (producción), solo el arreglo, sin esperar al resto de cambios. Después se lleva también a `wip/fotos`.

## Revisión antes de cada subida (norma del dueño)
- **Antes de subir cualquier versión** (a pruebas, producción o AstroHita, también los arreglos urgentes) hay que pasar
  `scripts/revision/revisar.sh`. Hace una «foto» de toda la app (las 512 fichas con sus fotos, textos, datos, curiosidades
  y botones; el modo 3D; menús y paneles; Mi cielo; buscador; inglés; archivos) y la compara con `scripts/revision/foto-referencia.json`.
- La versión nueva tiene que tener **todo lo de la anterior más lo nuevo**. Si sale ❌ (falta algo) o falla alguna de las
  40 pruebas, **no se sube** hasta arreglarlo. Los ⚠️ se revisan uno a uno y se explican al dueño.
- Cuando el dueño aprueba la versión y se sube a producción, se guarda la foto nueva como referencia:
  `scripts/revision/revisar.sh --aceptar` (y se sube `foto-referencia.json` con el resto).
- Si algo se quita a propósito, se dice al dueño antes y se acepta la nueva referencia.

## Enlaces de los vídeos (norma del dueño)
- **Quien llega desde un vídeo entra SIEMPRE por la pantalla de inicio de la app**, nunca directo a un astro o una estrella.
  Las UTM (`utm_source=youtube&utm_medium=video&utm_campaign=<vídeo>&utm_content=descripcion|comentario`) son las que
  dicen a Umami de qué vídeo viene. No añadir `obj=` a esos enlaces.
- Enlace corto por vídeo: `https://planetarium.darwincaos.com/v/<nombre>` (descripción) y `…/v/<nombre>?c` (comentario fijado).
  Los genera el robot (`scripts/actualizar-calendario.mjs` → carpeta `v/` y `enlaces-videos.csv`).
  El nombre se fija a mano en `data/videos-asignados.json` → `cortos`.
- Solo se promocionan vídeos largos; los shorts no salen en la app.
- Los vídeos sí aparecen dentro de las fichas de los astros de los que hablan (`asignar` en `data/videos-asignados.json`).

## «Cuadrar con el cielo» (botón 🎯 en la cámara)
- En darwincaos.com y AstroHita el botón no existe (`ALIGN_ON` en app.js). En el entorno de pruebas tampoco sale por defecto
  (lo usan los probadores de Android): el dueño lo activa en su móvil con `?cuadrar` (queda recordado) y lo quita con `?cuadrar=0`. En local sale siempre.
  No se activa en producción hasta que el dueño lo pruebe en la calle y dé permiso.
- El botón 👆 «Cuadrar con un toque» (Luna, planeta, estrella brillante o Sol: el usuario lo toca donde lo ve) va junto al 🎯 y sigue la misma regla (`ALIGN_ON`).

## Estadísticas (Umami)
- `darwincaos.com/?no-contar` → ese dispositivo deja de contar en Umami (para el dueño y su equipo); `?contar` lo vuelve a activar.
  Va por dominio: hay que abrirlo también en `fundacionastrohita.darwincaos.com`. El entorno de pruebas no lleva Umami.

## Robot
- `.github/workflows/actualizar-calendario.yml`: programado cada hora (GitHub se salta muchas ejecuciones), y también al guardar
  `data/videos-asignados.json` o `data/eventos-manuales.json` en `main`, o a mano.
