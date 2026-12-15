# Planetarium by DarwinCaos

App web de planetario (three.js) del canal de YouTube DarwinCaos. Publicada en https://darwincaos.com (GitHub Pages).

## Forma de trabajar
- El dueño escribe en español y prueba en iPhone. Respuestas y textos de la app en español (la app también tiene inglés).
- Se trabaja en la rama `wip/fotos`; al terminar se fusiona en `main` y se sube (GitHub Pages publica solo).
- Al cambiar app.js, objeto.js, satelites.js, musica.js o index.html, subir la versión (`APP_VERSION` en app.js, `VERSION` en sw.js y los `?v=` de index.html y app.js).
- Datos reales siempre. Las imágenes hechas con IA llevan `"ia": true` y el crédito «Recreación artística (IA) · DarwinCaos».
- Nombre de la app en todas partes: «Planetarium by DarwinCaos».
- **Los arreglos de errores (fix) se suben SIEMPRE en modo urgente**: directos a `main` (producción), solo el arreglo, sin esperar al resto de cambios ni a congelaciones. Después se lleva también a `wip/fotos`.

## 🔒 Congelado (desde el 15 dic 2026, hasta que el dueño diga lo contrario)
- La Fundación AstroHita está probando https://fundacionastrohita.darwincaos.com (versión 2.9.14).
  **No publicar en AstroHita** (`scripts/publicar-sitio.sh astrohita` está bloqueado) **ni fusionar `wip/fotos` en `main`** sin permiso expreso del dueño.
- El entorno de pruebas sí se puede seguir usando. El robot de datos sigue funcionando (solo refresca datos: agenda, vídeos, Starlink).

## Enlaces de los vídeos (norma del dueño)
- **Quien llega desde un vídeo entra SIEMPRE por la pantalla de inicio de la app**, nunca directo a un astro o una estrella.
  Las UTM (`utm_source=youtube&utm_medium=video&utm_campaign=<vídeo>&utm_content=descripcion|comentario`) son las que
  dicen a Umami de qué vídeo viene. No añadir `obj=` a esos enlaces.
- Enlace corto por vídeo: `https://planetarium.darwincaos.com/v/<nombre>` (descripción) y `…/v/<nombre>?c` (comentario fijado).
  Los genera el robot (`scripts/actualizar-calendario.mjs` → carpeta `v/` y `enlaces-videos.csv`).
  El nombre se fija a mano en `data/videos-asignados.json` → `cortos`.
- Solo se promocionan vídeos largos; los shorts no salen en la app.
- Los vídeos sí aparecen dentro de las fichas de los astros de los que hablan (`asignar` en `data/videos-asignados.json`).

## Estadísticas (Umami)
- `darwincaos.com/?no-contar` → ese dispositivo deja de contar en Umami (para el dueño y su equipo); `?contar` lo vuelve a activar.
  Va por dominio: hay que abrirlo también en `fundacionastrohita.darwincaos.com`. El entorno de pruebas no lleva Umami.

## Robot
- `.github/workflows/actualizar-calendario.yml`: programado cada hora (GitHub se salta muchas ejecuciones), y también al guardar
  `data/videos-asignados.json` o `data/eventos-manuales.json` en `main`, o a mano.
