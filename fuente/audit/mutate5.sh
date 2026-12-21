#!/bin/bash
N=${N:-9}; D=/tmp/mut5; rm -rf $D; mkdir -p $D
run(){ cp -r /home/claude/barrage/engine $D/e; (cd $D/e && python3 - "$2" "$3" <<'PY'
import sys;s=open('core.js').read();a,b=sys.argv[1],sys.argv[2];assert a in s,a;open('core.js','w').write(s.replace(a,b,1))
PY
); (cd $D/e && ENGINE=$D/e timeout 100 node /home/claude/barrage/audit/oracle5.js $N medium 0 | python3 -c "import json,sys;d=json.loads(sys.stdin.read());print('$1',sum(v['n'] for v in d['violaciones'].values()),list(d['violaciones']))"); rm -rf $D/e; }
run M1-rotar-da-maquinaria-a-otro "    p.exc += last.exc; p.mix += last.mix;" "    p.exc += last.exc; p.mix += last.mix; if (S.P[(p.i + 1) % S.np] && last.exc) S.P[(p.i + 1) % S.np].exc += 1;"
run M2-Math.random "function rnd(S) {" "function rnd(S) { if (Math.random() < 0.3) S.rng++;"
run M3-Set-en-estado "const p = { i, co, off," "const p = { hid: new Set([1]), i, co, off,"
run M4-PV-fraccion "log(S, p.co + ' cumple contrato ' + cc.need);" "log(S, p.co + ' cumple contrato ' + cc.need); p.vp += 0.5;"
run M5-estado-global "function rnd(S) {" "let _g = 0; function rnd(S) { _g++; if (_g % 977 === 0) S.rng += 3;"
run M6-presa-cambia-dueno "d.water -= o.n;" "d.water -= o.n; if (S.round > 2 && d.owner >= 0 && d.owner !== p.i && Math.random) d.owner = p.i;"
