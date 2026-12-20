# App de Android (Google Play) · Planetarium by DarwinCaos

Carcasa TWA (Trusted Web Activity) creada con Bubblewrap: abre https://darwincaos.com a pantalla completa.
Las novedades de la web y del robot llegan solas; solo hay que volver a subir la app si cambia esta carpeta
(y una vez al año, para subir `targetSdkVersion` a lo que pida Google Play).

- Identificador: `com.darwincaos.planetarium`
- Entrada: `/?app=1&utm_source=google-play&utm_medium=app` (Umami distingue las visitas de la app)
- Verificación del dominio: `/.well-known/assetlinks.json` (huella de la llave de subida y, cuando exista, la de Google Play)
- La llave de firma (`subida.keystore`) NO está en el repositorio: la guarda el dueño.

Compilar: `ANDROID_HOME=… ./gradlew bundleRelease` y firmar el .aab con `jarsigner` y la llave de subida.
Antes de cada nueva subida, aumentar `appVersionCode` (twa-manifest.json y app/build.gradle).

## Icono (v1.0.1)
Observatorio con la Vía Láctea y la cabeza de DarwinCaos recortada por el aro. Fuentes en `android/icono/`
(`icon-512.png` = icono de la tienda; `maskable-512.png` = icono adaptable de Android). La web conserva su icono.

## Pendiente para la próxima versión de Android (cuando haya que subir una por otro motivo)
- Arranque unificado: la pantalla de Android (`res/drawable-*/splash.png`) debe mostrar el mismo logo que la portada
  de la web (`img/logo.png`, redondo, pequeño y centrado como en la portada) sobre el fondo `#030712`, sin el cuadrado
  más claro que tiene ahora. Así el paso a la portada parece una sola pantalla.
