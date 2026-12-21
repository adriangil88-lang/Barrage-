#!/bin/bash
N=${N:-9}; D=/tmp/mut4; rm -rf $D; mkdir -p $D
run(){ cp -r /home/claude/barrage/engine $D/e; (cd $D/e && python3 - "$2" "$3" <<'PY'
import sys;s=open('core.js').read();a,b=sys.argv[1],sys.argv[2];assert a in s,a;open('core.js','w').write(s.replace(a,b,1))
PY
); (cd $D/e && ENGINE=$D/e node /home/claude/barrage/audit/oracle4.js $N medium 0 | python3 -c "import json,sys;d=json.load(sys.stdin);print('$1',sum(v['n'] for v in d['violaciones'].values()),list(d['violaciones']))"); rm -rf $D/e; }
run W1-no-devuelve-mix "p.exc += last.exc; p.mix += last.mix;" "p.exc += last.exc;"
run W3-rueda-5seg "function newWheel() { return Array.from({ length: 6 }" "function newWheel() { return Array.from({ length: 5 }"
run W4-tecnologia-perdida "if (last.tech) p.techs.push(last.tech);" ""
# W2: la construcción no gira la rueda (se salta la rotación de 1 segmento tras colocar la maquinaria)
cp -r /home/claude/barrage/engine $D/e; (cd $D/e && python3 - <<'PY'
s=open('core.js').read(); i=s.index('rotateWheel(S, p, 1);'); open('core.js','w').write(s[:i]+'/*mut*/'+s[i+len('rotateWheel(S, p, 1);'):])
PY
); (cd $D/e && ENGINE=$D/e node /home/claude/barrage/audit/oracle4.js $N medium 0 | python3 -c "import json,sys;d=json.load(sys.stdin);print('W2-sin-giro-al-construir',sum(v['n'] for v in d['violaciones'].values()),list(d['violaciones']))"); rm -rf $D/e
