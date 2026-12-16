#!/usr/bin/env bash
# Publica la rama actual (normalmente wip/fotos) en un sitio que NO es producción:
#
#   scripts/publicar-sitio.sh pruebas    → https://entorno-pruebas.darwincaos.com   (privado: solo con el enlace secreto)
#   scripts/publicar-sitio.sh astrohita  → https://fundacionastrohita.darwincaos.com (versión para la Fundación AstroHita)
#
# Producción (darwincaos.com) no se toca: solo pasa a producción lo que el dueño aprueba (merge a main).
# En los dos: sin los robots de .github de este repositorio, «noindex» (Google no los muestra) y robots.txt cerrado.
# AstroHita lleva su propio robot: cada hora copia de darwincaos.com los datos (vídeos, agenda, noticias, satélites).
# Pruebas además: sin Umami, etiqueta «PRUEBAS» y candado con llave (se guarda en el móvil tras abrir el enlace secreto).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
SITIO="${1:?Uso: scripts/publicar-sitio.sh pruebas|astrohita}"
case "$SITIO" in
  pruebas)   DOMINIO=entorno-pruebas.darwincaos.com;    REPO=darwincaos-pruebas ;;
  astrohita) DOMINIO=fundacionastrohita.darwincaos.com; REPO=darwincaos-astrohita ;;
  *) echo "Sitio desconocido: $SITIO" >&2; exit 1 ;;
esac
REMOTO="${SITIO_REMOTO:-https://github.com/raulimbernonortega-tech/$REPO.git}"
RAMA="$(git rev-parse --abbrev-ref HEAD)"
COMMIT="$(git rev-parse --short HEAD)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

git archive HEAD | tar -x -C "$TMP"
rm -rf "$TMP/.github" "$TMP/node_modules"
if [ "$SITIO" = astrohita ]; then
  mkdir -p "$TMP/.github/workflows"
  cat > "$TMP/.github/workflows/datos.yml" <<'YML'
# Cada hora copia de darwincaos.com (repositorio darwincaos, rama main) los datos que actualiza su robot:
# vídeos, miniaturas, agenda (también la de AstroHita), noticias, satélites y basura espacial. La app no se toca.
name: Datos de darwincaos.com
on:
  schedule:
    - cron: '41 * * * *'
  workflow_dispatch:
permissions:
  contents: write
concurrency:
  group: datos
jobs:
  copiar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Copiar datos
        run: |
          git clone -q --depth 1 --filter=blob:none --sparse https://github.com/raulimbernonortega-tech/darwincaos.git /tmp/src
          git -C /tmp/src sparse-checkout set data
          for f in eventos.json videos-info.json satelites.json basura-info.json sondas.json; do
            if [ -f "/tmp/src/data/$f" ]; then cp "/tmp/src/data/$f" "data/$f"; fi
          done
          for d in miniaturas socios; do
            if [ -d "/tmp/src/data/$d" ]; then rm -rf "data/$d"; cp -r "/tmp/src/data/$d" "data/$d"; fi
          done
          git config user.name "DarwinCaos (robot)"
          git config user.email "noreply@darwincaos.com"
          git add -A data
          git diff --cached --quiet || { git commit -qm "Datos al día desde darwincaos.com"; git push -q; }
YML
fi
echo "$DOMINIO" > "$TMP/CNAME"
printf 'User-agent: *\nDisallow: /\n' > "$TMP/robots.txt"
# Icono de la app instalada: en la web de AstroHita, el icono combinado DarwinCaos + La Hita (opción C2: en diagonal, La Hita arriba)
if [ "$SITIO" = astrohita ] || [ "${ICONO_SOCIO:-}" = astrohita ]; then
  cp "$TMP"/img/socios/astrohita-icons/*.png "$TMP/img/icons/"
  python3 - "$TMP/manifest.webmanifest" <<'PY'
import json, sys
p = sys.argv[1]; m = json.load(open(p, encoding='utf-8'))
m['description'] = 'El cielo real desde el Complejo Astronómico La Hita y desde cualquier lugar: planetas, Luna, estrellas, constelaciones, satélites y la agenda de la Fundación AstroHita.'
json.dump(m, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
PY
fi

python3 - "$TMP/index.html" "$SITIO" "$DOMINIO" "$RAMA" "$COMMIT" <<'PY'
import re, sys
p, sitio, dominio, rama, commit = sys.argv[1:]
s = open(p, encoding='utf-8').read()
s = s.replace('<title>', '<meta name="robots" content="noindex, nofollow" />\n  <title>', 1)
if sitio == 'pruebas':
    s, n = re.subn(r'\s*<script[^>]*cloud\.umami\.is[^>]*></script>', '', s)
    assert n == 1, 'no encuentro el script de Umami'
    s = s.replace('<title>', '<title>[PRUEBAS] ', 1)
    # Candado: sin la llave guardada (o en ?llave=) la página se queda en «Página privada» y no se carga nada más.
    # Solo se publica la huella de la llave, nunca la llave.
    HUELLA = 'a5el81rc76.o07crww24e'
    gate = ('<script>(function(){var H="' + HUELLA + '",K="dc_llave";'
            'function c(s,e){var a=3735928559^e,b=1103547991^e;for(var i=0;i<s.length;i++){var x=s.charCodeAt(i);a=Math.imul(a^x,2654435761);b=Math.imul(b^x,1597334677)}'
            'a=Math.imul(a^a>>>16,2246822507);a^=Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507);b^=Math.imul(a^a>>>13,3266489909);'
            'return(4294967296*(2097151&b)+(a>>>0)).toString(36)}'
            'function ok(k){return !!k&&c(k,7)+"."+c(k,91)===H}'
            'var q=new URLSearchParams(location.search).get("llave"),g=null;try{g=localStorage.getItem(K)}catch(e){}'
            'if(ok(q)){try{localStorage.setItem(K,q)}catch(e){}history.replaceState(null,"",location.pathname);return}'
            'if(ok(g))return;'
            'document.write(\'<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#020617;color:#94a3b8;font:16px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh">P\\u00e1gina privada<\\/body><plaintext style="display:none">\')'
            '})();</script>')
    s = re.sub(r'(<head[^>]*>)', lambda m: m.group(1) + '\n  ' + gate, s, count=1)
    badge = ('<div style="position:fixed;left:50%;top:max(4px,env(safe-area-inset-top));transform:translateX(-50%);z-index:9999;'
             'background:#f59e0b;color:#111;font:700 11px/1.6 system-ui,sans-serif;padding:0 8px;border-radius:6px;pointer-events:none">'
             f'PRUEBAS · {rama} · {commit}</div>')
    i = s.rindex('</body>'); s = s[:i] + badge + '\n' + s[i:]
else:
    # Umami: que también cuente las visitas de este dominio (se distinguen por el dominio y por «sitio» en los eventos)
    s, n = re.subn(r'(data-domains="[^"]*)"', lambda m: m.group(1) + ',' + dominio + '"', s, count=1)
    assert n == 1, 'no encuentro data-domains de Umami'
open(p, 'w', encoding='utf-8').write(s)
PY

cd "$TMP"
git init -q -b main
git add -A
git -c user.name="$(git -C "$OLDPWD" config user.name || echo DarwinCaos)" -c user.email="$(git -C "$OLDPWD" config user.email || echo noreply@darwincaos.com)" \
  commit -qm "$SITIO: $RAMA @ $COMMIT"
git push -q -f "$REMOTO" main
echo "Publicado en https://$DOMINIO ($RAMA @ $COMMIT). GitHub tarda 1-2 minutos."
