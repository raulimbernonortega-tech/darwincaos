#!/usr/bin/env bash
# Publica la rama actual (normalmente wip/fotos) en la web de PRUEBAS: https://pruebas.darwincaos.com
# Producción (darwincaos.com) no se toca. Solo se pasa a producción cuando el dueño lo aprueba.
#
# Diferencias con producción:
#   - CNAME pruebas.darwincaos.com
#   - sin estadísticas de Umami (no mezcla visitas) y con «noindex» (Google no la muestra)
#   - una etiqueta «PRUEBAS» visible en pantalla
#   - sin los robots de .github (el robot del calendario solo corre en producción)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
REMOTO="${PRUEBAS_REMOTO:-https://github.com/raulimbernonortega-tech/darwincaos-pruebas.git}"
RAMA="$(git rev-parse --abbrev-ref HEAD)"
COMMIT="$(git rev-parse --short HEAD)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

git archive HEAD | tar -x -C "$TMP"
rm -rf "$TMP/.github" "$TMP/node_modules"
echo "pruebas.darwincaos.com" > "$TMP/CNAME"

python3 - "$TMP/index.html" "$RAMA" "$COMMIT" <<'EOF'
import re, sys
p, rama, commit = sys.argv[1:]
s = open(p, encoding='utf-8').read()
s, n = re.subn(r'\s*<script[^>]*cloud\.umami\.is[^>]*></script>', '', s)
assert n == 1, 'no encuentro el script de Umami'
s = s.replace('<title>', '<meta name="robots" content="noindex, nofollow" />\n  <title>[PRUEBAS] ', 1)
badge = ('<div style="position:fixed;left:50%;top:max(4px,env(safe-area-inset-top));transform:translateX(-50%);z-index:9999;'
         'background:#f59e0b;color:#111;font:700 11px/1.6 system-ui,sans-serif;padding:0 8px;border-radius:6px;pointer-events:none">'
         f'PRUEBAS · {rama} · {commit}</div>')
s = s.replace('</body>', badge + '\n</body>', 1)
open(p, 'w', encoding='utf-8').write(s)
EOF
printf 'User-agent: *\nDisallow: /\n' > "$TMP/robots.txt"

cd "$TMP"
git init -q -b main
git add -A
git -c user.name="$(git -C "$OLDPWD" config user.name || echo DarwinCaos)" -c user.email="$(git -C "$OLDPWD" config user.email || echo noreply@darwincaos.com)" \
  commit -qm "Pruebas: $RAMA @ $COMMIT"
git push -q -f "$REMOTO" main
echo "Publicado en pruebas: $RAMA @ $COMMIT → https://pruebas.darwincaos.com (GitHub tarda 1-2 minutos)"
