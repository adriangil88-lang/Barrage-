#!/bin/bash
# Prueba de mutación: rompe una regla en una copia del motor y comprueba que el oráculo la detecta.
SRC=/home/claude/barrage/engine
run(){ id="$1"; shift; rm -rf /tmp/mut_engine; cp -r $SRC /tmp/mut_engine
  python3 - "$@" <<'PY'
import sys
f,old,new=sys.argv[1:4]
p='/tmp/mut_engine/'+f;s=open(p).read()
assert old in s,('no encontrado',old)
open(p,'w').write(s.replace(old,new,1))
PY
  r=$(ENGINE=/tmp/mut_engine timeout 280 node oracle.js 12 medium 0 2>&1 | python3 -c "
import sys,json
d=json.loads(sys.stdin.read());print(','.join(sorted(set(k.split(' ')[0] for k in d['violaciones']))) or 'NO DETECTADA')")
  echo "$id => $r"; }
run "M1 base plains 4 exc" core.js "{ P: 3, H: 4, M: 5, B: 3 }" "{ P: 4, H: 4, M: 5, B: 3 }"
run "M2 elev hills 2 mix" core.js "AREA_MIX = { P: 2, H: 3, M: 4, B: 2 }" "AREA_MIX = { P: 2, H: 2, M: 4, B: 2 }"
run "M3 ph cost +1" core.js "M: 2 + p.built.ph, A: 0" "M: 3 + p.built.ph, A: 0"
run "M4 cond cost" core.js "let e = 2 * loc.v;" "let e = 2 * loc.v + 1;"
run "M5 first 5VP" core.js "first[0].vp += DATA.energy.first;" "first[0].vp += DATA.energy.first - 1;"
run "M6 bonus -3 per section" core.js "bonusValue(S, p, bid) - 4 * behind" "bonusValue(S, p, bid) - 3 * behind"
run "M7 leftover per 4" core.js "Math.floor((p.credits + p.exc + p.mix) / 5)" "Math.floor((p.credits + p.exc + p.mix) / 4)"
run "M8 water VP" core.js "S.P[d.owner].vp += d.water;" "S.P[d.owner].vp += d.water + (d.water>1?1:0);"
run "M9 turn order tie" core.js "S.P[a].energy - S.P[b].energy || idx(b) - idx(a)" "S.P[a].energy - S.P[b].energy || idx(a) - idx(b)"
run "M10 credits track" core.js "pos === 0) p.vp += DATA.energy.vpAt0" "pos === 0) p.vp += 0"
run "M11 water cap" core.js "d.owner !== null && d.water < damCap(S, d)) { d.water++;" "d.owner !== null && d.water <= damCap(S, d)) { d.water++;"
run "M12 foreign conduit VP" core.js "S.P[ow].vp += o.n;" "S.P[ow].vp += 0;"
run "M14 geo eq coste" exp_geo.js "E: loc.v + 1, M: loc.v + 1, A: 0 }" "E: loc.v, M: loc.v, A: 0 }"
run "M15 nacionales" core.js ".slice(0, S.np - 1);" ".slice(0, Math.min(S.np - 1, 3));"
run "M16 patente coste" core.js "p.eng -= PT.eng; p.credits -= PT.cost;" "p.eng -= PT.eng; p.credits -= PT.cost - 1;"
run "M17 Brasil sin perdida" core.js "w.exc = Math.max(0, w.exc - ex.E); w.mix = Math.max(0, w.mix - ex.M); p.brPaid = true;" "p.brPaid = true;"
run "M18 Japon elev paga rojo" core.js "if (!(s === 'base' || s === 'ph')) return 0;" "if (!(s === 'base' || s === 'ph' || (s === 'elev' && loc.owner === null))) return 0;"
run "M19 Francia -3 contratos" core.js "p.built.ph >= 3 ? 3 : 0)); }" "p.built.ph >= 3 ? 2 : 0)); }"
run "M20 ingreso USA hs" data.js '"base": {"1": {"hs": 2}' '"base": {"1": {"hs": 1}'
run "M21 K3 coste" data.js '"type": "rotate", "n": 3, "cost": 5' '"type": "rotate", "n": 3, "cost": 4'
run "M22 Paises Bajos presa usada" exp_lee.js "d.id !== t.dam && d.water" "d.water"
run "M23 geo free cost" exp_geo.js "if (g.eq) { E = loc.v + 1; M = loc.v + 1; }" "if (g.eq) { E = 0; M = 0; }"
echo "M13 desempate => ver tie_test.js (detecta mutación)"
