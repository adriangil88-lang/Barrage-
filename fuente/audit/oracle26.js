// ORÁCULO 26 (independiente): USA — «si una gota de agua fluye naturalmente por una de tus centrales, avanza 1 paso en energía» (tablero USA, Apéndice 2 del reglamento).
// Texto: la gota llega a la cuenca, se detiene en una presa con hueco; «si la presa está llena, la gota pasa y continúa su curso»; ejemplo: «la presa blanca no podrá recogerlas
// y pasarán por la central roja, activando su habilidad». No se activa si la gota llega a la central por un conducto en una producción propia o de otro jugador con central en esa cuenca.
// Habilidad activa solo con la 3.ª central. Recorrido de ríos recalculado aquí desde la tabla del mapa impresa (sin reutilizar flowDrop).
//  US1 energía de cada jugador tras soltar una gota en una cuenca cualquiera = recorrido independiente (presa con hueco la retiene ANTES de la central; solo pasa si todas las presas de la cuenca están llenas);
//  US2 la gota queda en la presa esperada (agua +1 solo en esa) o sale del mapa; US3 solo la USA con ≥3 centrales cobra; US4 con skipPh (suelta tras producir) la primera cuenca no activa centrales;
//  US5 varias centrales USA en la misma cuenca cobran 1 cada una (una por central).
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const RIVER = { M1: 'P1', M2: 'H1', M3: 'H2', M4: 'H3', H1: 'P2', H2: 'P3', H3: 'P3', P1: 'B1', P2: 'B1', P3: 'B2', B1: null, B2: null };   // mapa base impreso
let s = 12345; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n);
let N = 0;
for (let it = 0; it < 4000; it++) {
  const seed = 1 + (it % 6), co = [['USA', 'Italy', 'Germany'], ['Italy', 'USA', 'France'], ['USA', 'USA2', 'Germany']][it % 3].map(x => x === 'USA2' ? 'France' : x);
  const S = B.newGame({ np: 3, seed, companies: co, map: 'base' }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 30) B.choose(S, 0);
  S.P.forEach(p => { p.off = null; p.built.ph = ri(5); p.energy = 5; });
  const dams = Object.values(S.map.dams), phs = Object.values(S.map.phs);
  for (const d of dams) { d.owner = rnd() < .6 ? ri(3) : null; d.elev = ri(3); d.water = d.owner === null ? 0 : ri(2 + d.elev); }
  for (const h of phs) h.owner = rnd() < .5 ? ri(3) : null;
  const start = Object.keys(RIVER)[ri(12)], skip = rnd() < .3;
  // —— oráculo: recorrido propio ——
  const en = S.P.map(p => p.energy), wat = {}; dams.forEach(d => wat[d.id] = d.water);
  let b = start, first = true, caught = null;
  while (b && !caught) {
    const ds = dams.filter(d => d.basin === b).sort((x, y) => x.idx - y.idx);
    for (const d of ds) if (d.owner !== null && wat[d.id] < 1 + d.elev) { wat[d.id]++; caught = d.id; break; }
    if (caught) break;
    if (!(first && skip)) for (const h of phs.filter(x => x.basin === b && x.owner !== null)) { const o = S.P[h.owner]; if (o.co === 'USA' && o.built.ph >= 3) en[h.owner] += 1; }
    first = false; b = RIVER[b];
  }
  const before = S.P.map(p => p.energy);
  B.flowDrop(S, start, skip ? { skipPh: true } : {}); N++;
  S.P.forEach((p, i) => ck('US1', 'energía J' + i + ' (' + p.co + ',ph' + p.built.ph + ') gota en ' + start + (skip ? ' skip' : ''), p.energy, en[i]));
  ck('US2', 'agua de presas', Object.fromEntries(dams.map(d => [d.id, d.water])), wat);
  S.P.forEach((p, i) => { if (p.co !== 'USA' || p.built.ph < 3) ck('US3', 'solo USA con 3 centrales cobra', p.energy, before[i]); });
}
const k = Object.keys(V); console.log('oráculo 26 (USA, flujo natural): ' + N + ' gotas; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
