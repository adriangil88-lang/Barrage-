#!/bin/bash
# Mutaciones para el oráculo 2: cada una rompe una regla; el oráculo 2 debe detectarla.
SRC=/home/claude/barrage/engine; T=/tmp/eng_m2
run(){ rm -rf $T; cp -r $SRC $T; python3 - "$1" "$2" "$3" <<'P'
import sys
f,a,b=sys.argv[1:4]; p='/tmp/eng_m2/'+f; s=open(p).read()
assert a in s, 'patrón no encontrado: '+a
open(p,'w').write(s.replace(a,b,1))
P
 echo "== $4"; (cd $T && ENGINE=$T node /home/claude/barrage/audit/oracle2.js ${N:-10} medium 0 2>&1 | grep -A8 violaciones | grep -E '^  "' | head -3); }
run core.js "if (pos >= +k && +k > bk)" "if (pos >= +k && v > c)" "M1 créditos por posición = máximo valor (bug 15 original)"
run core.js "4 * behind" "3 * behind" "M2 penalización de bonus por sección 3 en vez de 4"
run core.js "idx(b) - idx(a)" "idx(a) - idx(b)" "M3 empate de orden de turno sin invertir"
run core.js "Math.floor((p.credits + p.exc + p.mix) / 5)" "Math.floor((p.credits + p.exc + p.mix) / 4)" "M4 1 PV cada 4 recursos"
run core.js "d.water < damCap(S, d)) { d.water++; if (RULES.damCatch) RULES.damCatch(S, d); return; }" "d.water < damCap(S, d) + 1) { d.water++; if (RULES.damCatch) RULES.damCatch(S, d); return; }" "M5 presa admite una gota más"
run core.js "const v = Math.ceil((DATA.energy.first + DATA.energy.second) / first.length)" "const v = Math.floor((DATA.energy.first + DATA.energy.second) / first.length)" "M6 empate de 1º redondea abajo"
run core.js "if (S.round <= 4) for (const h of Object.keys(S.map.hs))" "if (S.round <= 5) for (const h of Object.keys(S.map.hs))" "M7 cabeceras también en la ronda 5"
