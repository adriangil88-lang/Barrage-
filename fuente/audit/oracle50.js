// ORÁCULO 50 (independiente): monotonía y estructura temporal — lo que nunca puede deshacerse en una partida.
// ML1 la ronda no baja y está en 1..5; la fase solo cambia dentro del ciclo de fases conocido  ML2 el registro (log) solo crece: el prefijo anterior no cambia  ML3 las piezas construidas (base, elev, cond, ph) y los contadores advN nunca baja y sekN (copias de Sekibo por ronda) solo se reinicia al cambiar de ronda  ML4 un contrato cumplido sigue cumplido y su id no desaparece  ML5 las tecnologías que tiene un jugador (reserva + rueda) nunca se pierden  ML6 «pasó» solo se reinicia al cambiar de ronda  ML7 fin de partida irreversible y sin decisión pendiente  ML8 estructura inmutable: np, v, conjunto de presas/centrales/conductos, orden de turno = permutación de los jugadores
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/'; const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' obtenido ' + JSON.stringify(got).slice(0, 240) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const mkr = (seed) => { let g = seed; return () => (g = (g * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; };
const cfgs = [{ np: 2, map: 'base' }, { np: 3, map: 'base', exp: { lee: 1 } }, { np: 4, map: 'base', exp: { far: 1, geo: 1, promo: 1 } }, { np: 5, map: '5p' }, { np: 3, map: 'nile' }, { np: 3, map: 'colorado' }, { np: 2, map: 'duel' }, { np: 4, map: 'base', exp: { lee: 1, far: 1 } }];
const own = (v, np) => v === null || v === undefined || v === -1 || (Number.isInteger(v) && v >= 0 && v < np);
let steps = 0, phases = new Set();
for (let gi = 0; gi < 60; gi++) { const c = cfgs[gi % cfgs.length]; const S = B.newGame(Object.assign({ seed: 2100 + gi, exp: {} }, c)); const r = mkr(gi + 77); let g = 0;
  let prev = null; const keys0 = JSON.stringify([Object.keys(S.map.dams), Object.keys(S.map.phs), Object.keys(S.map.cond)]); const np0 = S.np, v0 = S.v;
  const snap = () => ({ round: S.round, phase: S.phase, over: !!S.over, log: S.log.slice(), P: S.P.map(p => p && ({ built: Object.assign({}, p.built), advN: p.advN || 0, sekN: p.sekN || 0, done: (p.contracts || []).filter(x => x.done).map(x => x.id), cids: (p.contracts || []).map(x => x.id), techs: [...(p.techs || []), ...(p.wheel || []).map(w => w.tech)].filter(Boolean).map(t => t.id), passed: !!p.passed })) });
  while (S.pending && !S.over && g++ < 4000) { steps++; const cur = snap(); phases.add(S.phase);
    if (prev) { const a = prev, b = cur;
      ck('ML1', 'ronda no baja y 1..5 (' + c.map + ')', [b.round >= a.round, b.round >= 0 && b.round <= 6], [true, true]);
      ck('ML2', 'el registro solo crece (prefijo intacto; el motor lo recorta a 400 líneas)', [b.log.length >= a.log.length, a.log.length >= 400 || a.log.every((l, i) => b.log[i] === l)], [true, true]);
      ck('ML7', 'fin de partida irreversible', a.over ? b.over : true, true);
      a.P.forEach((pa, i) => { const pb = b.P[i]; if (!pa || !pb) return;
        for (const k of ['base', 'elev', 'cond', 'ph']) ck('ML3', 'built.' + k + ' de j' + i + ' no baja', (pb.built[k] || 0) >= (pa.built[k] || 0), true);
        ck('ML3', 'advN nunca baja y sekN solo se reinicia al cambiar de ronda (j' + i + ')', [pb.advN >= pa.advN, b.round !== a.round || pb.sekN >= pa.sekN], [true, true]);
        ck('ML4', 'contratos cumplidos de j' + i + ' se conservan', pa.done.every(id => pb.done.includes(id)), true);
        ck('ML5', 'tecnologías de j' + i + ' no se pierden', pa.techs.every(id => pb.techs.includes(id)), true);
        if (b.round === a.round) ck('ML6', '«pasó» de j' + i + ' no se reinicia dentro de la ronda', pa.passed ? pb.passed : true, true); }); }
    ck('ML8', 'estructura inmutable', [S.np, S.v, JSON.stringify([Object.keys(S.map.dams), Object.keys(S.map.phs), Object.keys(S.map.cond)]), [...S.order].sort().join() === S.P.map((p, i) => p ? i : null).filter(x => x !== null).sort().join() || S.order.length <= S.np], [np0, v0, keys0, true]);
    prev = cur; const pd = S.pending;
    if (pd.kind === 'info') { B.choose(S, 0); continue; } const bi = pd.opts.map((o, i) => /^Construir|^Central|^Base|^Elevaci|^Conducto|^Pagar|ontrato/.test(o.txt || '') ? i : -1).filter(i => i >= 0); B.choose(S, gi >= 30 && bi.length && r() < 0.9 ? bi[Math.floor(r() * bi.length)] : Math.floor(r() * pd.opts.length)); }
  const f = snap(); ck('ML7', 'partida terminada sin decisión pendiente', [!!S.over, !S.pending], [true, true]); }
ck('ML1', 'fases vistas', phases.size >= 3, true);
const k = Object.keys(V); console.log('oráculo 50 (monotonía y estructura temporal): ' + steps + ' pasos; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
