#!/usr/bin/env bash
# Revisión antes de subir una versión: la nueva debe tener todo lo de la anterior más lo nuevo.
#   scripts/revision/revisar.sh            → foto de la versión actual, la compara con la referencia y pasa las pruebas
#   scripts/revision/revisar.sh --aceptar  → además guarda esta foto como nueva referencia (solo si no falta nada)
set -u
cd "$(dirname "$0")/../.."
R=scripts/revision PORT=8790 TMP=$(mktemp -d)
python3 -m http.server $PORT >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null; rm -rf "${TMP:?}"' EXIT
sleep 1
echo "📸 Haciendo la foto de la app…"
node $R/foto.js "http://localhost:$PORT/" "$TMP/nueva.json" || exit 2
node $R/comparar.js $R/foto-referencia.json "$TMP/nueva.json"; OK=$?
echo "🧪 Pruebas de funcionamiento…"
BASE="http://localhost:$PORT/" node $R/pruebas.js > "$TMP/pruebas.txt" 2>&1
grep -E "✅|❌" "$TMP/pruebas.txt" | grep -c "✅" | xargs -I{} echo "   {} pruebas correctas"
if grep -q "❌" "$TMP/pruebas.txt"; then grep "❌" "$TMP/pruebas.txt"; OK=1; fi
if [ $OK -ne 0 ]; then echo "⛔ NO SUBIR: hay algo roto o que falta."; exit 1; fi
echo "✅ Todo bien: se puede subir."
if [ "${1:-}" = "--aceptar" ]; then cp "$TMP/nueva.json" $R/foto-referencia.json; echo "📌 Guardada como nueva referencia."; fi
