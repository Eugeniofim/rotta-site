#!/bin/bash
# Roda todos os testes de navegador e do carteiro e mostra uma linha por teste.
# uso: bash roda-testes.sh /pasta/dos/testes        (padrão: a pasta "fonte" do app publicado)
# Os testes são os arquivos teste-*.js (navegador, Playwright) e teste-carteiro-*.mjs (regras do carteiro).
D="${1:-/home/user/rotta-site/anirvana/fonte}"
cd "$D" || exit 1
falhou=0
for t in teste-*.js; do
  out=$(timeout 400 node "$t" 2>&1); fim=$(echo "$out" | tail -4 | tr '\n' ' ' | cut -c1-220)
  if echo "$out" | grep -qE '(^| )0 falhas|FALHAS \[\]|FALHAS: 0|PROBLEMAS \[\]'; then echo "ok   $t"; else echo "FALHA $t :: $fim"; falhou=1; fi
done
for t in teste-carteiro*.mjs; do
  out=$(node --experimental-strip-types "$t" 2>&1 | grep -v ExperimentalWarning); fim=$(echo "$out" | tail -2 | tr '\n' ' ' | cut -c1-220)
  if echo "$out" | grep -qE ' 0 falhas|FALHAS \[\]'; then echo "ok   $t"; else echo "FALHA $t :: $fim"; falhou=1; fi
done
exit $falhou
