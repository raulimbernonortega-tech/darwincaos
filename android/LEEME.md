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

## Icono (desde la próxima versión, 1.0.3)
Logo de DarwinCaos en negativo (cabeza blanca) mirando a Saturno, con el aro en blanco, sobre azul noche.
Pocas cosas a propósito para que se distinga en pequeño. Fuentes en `android/icono/`:
`icono-1024.png` (original), `icon-512.png` = icono de la tienda (igual que `store_icon.png`),
`maskable-512.png` = icono adaptable de Android (aro dentro de la zona segura). Ya copiado a `app/src/main/res/mipmap-*`.
Saturno sale de un fondo hecho con IA (Recreación artística (IA) · DarwinCaos). Scripts: `cabeza-negativo.py`,
`recortar-saturno.py`, `hacer-icono-saturno.py`. La web conserva su icono.
En Play Console hay que subir también `icon-512.png` como «Icono de la aplicación» de la ficha.

## Versión 1.0.3
- Icono nuevo (arriba).
- Arranque unificado: `res/drawable-*/splash.png` es el logo redondo de la portada de la web (`img/logo.png`, 96 dp,
  con su aro y brillo azul) centrado sobre el mismo fondo que la portada, `#01030a` (`backgroundColor`).
  Script: `icono/hacer-splash.py` (vuelve a crear las cinco densidades).
- Barra de botones de Android en lila/blanco en vez de negro (Android 15+ con tres botones): es un fallo de Chrome
  (versiones 153–155) que afecta a todas las apps TWA; Google lo arregló en Chrome 156. La app ya pide `#030712`
  (`navigationColor`), así que no hay nada que cambiar aquí: basta con tener Chrome actualizado.
  Referencia: https://github.com/GoogleChrome/android-browser-helper/issues/636
- En la web (no en esta carpeta): aviso «Descárgala en Google Play» para quien abre la web en un Android y aviso del
  ordenador con QR a `darwincaos.com/descargar`. Cuando la app sea pública, poner `PLAY_PUBLICA = true` en `app.js`
  y en `descargar/index.html`.

## Versión 1.0.4
- Se abre siempre a pantalla completa («modo inmersivo» que vuelve solo): sin la barra de arriba (hora, batería)
  ni la de los botones de Android. Deslizando desde arriba o desde abajo salen un momento y se esconden solas.
  Ajuste: `DISPLAY_MODE = sticky-immersive` en `AndroidManifest.xml` y `"display": "fullscreen"` en `twa-manifest.json`.
  Sustituye a la 1.0.3 en la prueba cerrada (lleva también todo lo de la 1.0.3).
