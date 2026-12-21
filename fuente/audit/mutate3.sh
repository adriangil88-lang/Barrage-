#!/bin/bash
# Mutaciones del oráculo 3 (N=partidas). Uso: bash mutate3.sh
N=${N:-9}; D=/tmp/mut3; rm -rf $D; mkdir -p $D
run(){ cp -r /home/claude/barrage/engine $D/e; (cd $D/e && python3 - "$2" "$3" <<'PY'
import sys;s=open('core.js').read();a,b=sys.argv[1],sys.argv[2];assert a in s;open('core.js','w').write(s.replace(a,b,1))
PY
); (cd $D/e && ENGINE=$D/e node /home/claude/barrage/audit/oracle3.js $N medium 0 | python3 -c "import json,sys;d=json.load(sys.stdin);print('$1',sum(v['n'] for v in d['violaciones'].values()),list(d['violaciones']))"); rm -rf $D/e; }
run M1-presa-ajena "(d.owner === p.i || d.owner === -1) && d.water > 0) out.push" "d.owner !== null && d.water > 0) out.push"
run M2-base-doble "d.owner !== null || mine.has(d.basin)) continue;" "d.owner !== null) continue;"
run M3-elev-max3 "d.elev < 2 && plans" "d.elev < 3 && plans"
run M4-cond-ocupado "if (c.owner === null && plans(S, p, s, c, eff, feeSpace).length) out.push(c);" "if (plans(S, p, s, c, eff, feeSpace).length) out.push(c);"
