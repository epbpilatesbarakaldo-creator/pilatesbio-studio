#!/usr/bin/env bash
# Ejecuta todos los tests de tests/*.test.ts; falla si alguno falla.
set -e
mkdir -p .tmp
for t in tests/*.test.ts; do
  echo "== $t"
  npx esbuild "$t" --bundle --platform=node --loader:.json=json --outfile=.tmp/t.cjs --log-level=error
  node .tmp/t.cjs > .tmp/salida.txt || { cat .tmp/salida.txt; echo "FALLA: $t"; exit 1; }
  tail -2 .tmp/salida.txt
done
echo "Todos los tests OK"
