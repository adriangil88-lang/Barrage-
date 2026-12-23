// ORÁCULO 53 (independiente): pasada frase a frase nº6 — hallazgo del oráculo 49: «Elevación directa en un hueco vacío» solo existe para JAPÓN.
// Fuentes: reglamento Far Companies (ocr3 l.159-172: «Elevations without a Base… Japanese company») y texto de la ficha de Wilhelm Adler en el mod: «Your Bases always cost 3 Excavators, regardless of where you build them.» (solo coste de Base).
// Frase del apéndice de Far (ocr3 l.325): «Wilhelm Adler: The cost of Elevations remains unchanged even if they are placed directly on the board» = interacción Japón+Adler, no una habilidad nueva de Adler.
// AD1 ninguna compañía que no sea Japón construye nunca una presa «sin base» (jonly) ni se le ofrece «Elevación sin Base»  AD3 cobertura: hay partidas con Adler no japonés y Japón sí construye elevaciones sin base  AD4 a Adler no japonés nunca se le ofrece «Elevación sin Base»
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/'; const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' obtenido ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const mkr = (seed) => { let g = seed; return () => (g = (g * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; };
const cfgs = [{ np: 2, map: 'base' }, { np: 3, map: 'base', exp: { lee: 1 } }, { np: 4, map: 'base', exp: { far: 1 } }, { np: 3, map: 'base', exp: { far: 1, geo: 1 } }, { np: 4, map: 'base', exp: { far: 1, lee: 1, promo: 1 } }, { np: 3, map: 'colorado', exp: { far: 1 } }];
let adlerGames = 0, japanElev = 0, adlerBase = 0, adlerElevOpts = 0, steps = 0;
for (let gi = 0; gi < 90; gi++) { const c = cfgs[gi % cfgs.length]; const S = B.newGame(Object.assign({ seed: 3300 + gi, exp: {} }, c)); const r = mkr(gi + 5); let g = 0; let hasAdler = false;
  while (S.pending && !S.over && g++ < 4000) { steps++; const pd = S.pending;
    for (const p of S.P.filter(Boolean)) { if (p.off === 'adler' && p.co !== 'Japan') hasAdler = true; }
    for (const d of Object.values(S.map.dams)) if (d.jonly) { const o = S.P[d.owner]; ck('AD1', 'presa «sin base» ' + d.id + ' solo de Japón (compañía ' + (o && o.co) + ', oficial ' + (o && o.off) + ')', o && o.co, 'Japan'); if (o && o.co === 'Japan') japanElev++; }
    for (const o of pd.opts || []) if (/Elevaci[oó]n sin Base/i.test(o.txt || '')) { const p = S.P[pd.pl]; ck('AD1', 'opción «Elevación sin Base» ofrecida a ' + (p && p.co), p && p.co, 'Japan'); if (p && p.off === 'adler') adlerElevOpts++; }
    if (pd.kind === 'info') { B.choose(S, 0); continue; }
    const bi = pd.opts.map((o, i) => /^Construir|Elevaci|Base/.test(o.txt || '') ? i : -1).filter(i => i >= 0);
    B.choose(S, bi.length && r() < 0.85 ? bi[Math.floor(r() * bi.length)] : Math.floor(r() * pd.opts.length)); }
  if (hasAdler) adlerGames++; }
ck('AD3', 'partidas con Adler no japonés jugadas (cobertura)', adlerGames >= 3, true);
ck('AD3', 'Japón construyó elevaciones sin base alguna vez (cobertura)', japanElev > 0, true);
ck('AD4', 'a Adler no japonés nunca se le ofreció «Elevación sin Base»', adlerElevOpts, 0);
const k = Object.keys(V); console.log('oráculo 53 (Elevación sin Base solo Japón): ' + steps + ' pasos; partidas con Adler ' + adlerGames + '; presas sin base de Japón vistas ' + japanElev + '; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
