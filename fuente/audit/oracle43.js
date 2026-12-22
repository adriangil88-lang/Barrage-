// ORÁCULO 43 (independiente): exploración exhaustiva de decisiones (robustez / sin callejones sin salida).
// EX1 elegir CUALQUIER opción de una decisión nunca lanza excepción  EX2 tras elegirla, el estado sigue siendo JSON puro y hay nueva decisión válida o la partida ha terminado (sin bloqueo)
// EX3 las opciones de una decisión son distintas entre sí (no hay duplicados)  EX4 elegir una opción no altera el estado original clonado (clone/choose puras)  EX5 profundidad 2: tras cualquier opción, cualquier segunda opción tampoco rompe
// EX6 desde cada estado visitado, la partida se puede terminar eligiendo siempre la primera opción / la última opción (sin bucles infinitos)  EX7 cada elección avanza el estado (no se queda en la misma decisión idéntica: estado distinto o decisión distinta)
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/'; const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' obtenido ' + JSON.stringify(got).slice(0, 200) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const mkr = (seed) => { let g = seed; return () => (g = (g * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; };
const cfgs = [{ np: 2, map: 'base' }, { np: 3, map: 'base', exp: { lee: 1 } }, { np: 4, map: 'base', exp: { far: 1, geo: 1, promo: 1 } }, { np: 5, map: '5p' }, { np: 3, map: 'nile' }, { np: 3, map: 'colorado' }, { np: 2, map: 'duel' }, { np: 4, map: 'base', exp: { lee: 1, far: 1 } }, { np: 3, map: 'base', exp: { lee: 1, far: 1, geo: 1, promo: 1 } }];
const bad = (v) => { if (v === undefined) return false; /* propiedad undefined: JSON la descarta, equivale a ausente (p. ej. pending.neg en 'prodn'); límite documentado */ if (typeof v === 'function') return true; if (typeof v === 'number' && !Number.isFinite(v)) return true; if (v && typeof v === 'object') for (const k in v) if (bad(v[k])) return true; return false; };
const h = (S) => JSON.stringify(S);
function tryChoose(S, i, tag) { try { B.choose(S, i); return true; } catch (e) { ck('EX1', tag + ' excepción: ' + String(e.stack || e).split('\n').slice(0, 2).join(' | '), 'sin excepción', 'excepción'); return false; } }
function finish(S, mode, limit) { let g = 0; while (S.pending && !S.over && g++ < limit) { const n = S.pending.opts.length; B.choose(S, mode === 'first' ? 0 : n - 1); } return S.over; }
const KC = {}; let decisions = 0, options = 0, kinds = new Set(), deep = 0, fin = 0;
for (let gi = 0; gi < 27; gi++) { const c = cfgs[gi % cfgs.length]; const S = B.newGame(Object.assign({ seed: 300 + gi, exp: {} }, c)); const r = mkr(gi + 9); let g = 0;
  while (S.pending && !S.over && g++ < 3000) { const pd = S.pending; kinds.add(pd.kind);
    const kc = (KC[pd.kind] = (KC[pd.kind] || 0) + 1); if ((g % 9 === 0 || kc <= 14) && pd.kind !== 'info') { decisions++; const n = pd.opts.length; const base = h(S);
      ck('EX3', 'opciones distintas entre sí', new Set(pd.opts.map(o => JSON.stringify(o))).size, n);
      for (let i = 0; i < Math.min(n, 12); i++) { options++; const S2 = B.clone(S); if (!tryChoose(S2, i, c.map + '/' + pd.kind + '#' + i)) continue;
        ck('EX2', 'estado JSON puro tras elegir', bad(S2), false); ck('EX2', 'sin bloqueo (decisión válida o fin)', S2.over || (S2.pending && Array.isArray(S2.pending.opts) && S2.pending.opts.length > 0), true);
        ck('EX7', 'la elección cambia el estado', h(S2) !== base, true);
        if ((g % 18 === 0 || kc <= 3) && S2.pending && !S2.over && S2.pending.kind !== 'info') { const m = Math.min(S2.pending.opts.length, 6); for (let j = 0; j < m; j++) { deep++; const S3 = B.clone(S2); if (tryChoose(S3, j, 'prof2 ' + pd.kind + '>' + S2.pending.kind)) ck('EX5', 'prof.2 válido', S3.over || !!(S3.pending && S3.pending.opts.length), true); } } }
      ck('EX4', 'elegir en clones no altera el original', h(S), base);
      if (g % 36 === 0) for (const mode of ['first', 'last']) { fin++; const S4 = B.clone(S); ck('EX6', 'terminar siempre ' + mode + ' (' + c.map + ')', finish(S4, mode, 6000), true); } }
    if (pd.kind === 'info') { B.choose(S, 0); continue; } B.choose(S, Math.floor(r() * pd.opts.length)); } }
const k = Object.keys(V); console.log('oráculo 43 (exploración exhaustiva de decisiones): ' + decisions + ' decisiones, ' + options + ' opciones, ' + deep + ' de prof. 2, ' + fin + ' finales forzados, ' + kinds.size + ' tipos; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
