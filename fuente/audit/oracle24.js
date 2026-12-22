// ORÁCULO 24 (independiente): Japón — «Sistemas conectados» (Far Companies) y producción encadenada.
// Fuente: reglamento Far Companies (ocr3): con la habilidad activada (3.ª central) la producción puede tomar como presa de origen una (propia o neutral) conectada a la central activada por un conducto (propio o neutral)
// o por una cadena de sistemas conectados. Cadena = 2+ sistemas; para estar «conectados» la central del sistema aguas arriba debe estar en la misma cuenca que la presa del siguiente (vierte directo a ella). Si otro jugador (o una presa neutral)
// construye una presa en el espacio superior de esa cuenca, deja de estar conectado. Presa del primer sistema: propia o neutral. Centrales y presas que conectan: propias. Valor = gotas × suma de los valores de TODOS los conductos cruzados.
// Pago: 1 crédito por gota y por conducto ajeno (ejemplo del reglamento: 2 gotas, 2 monedas).
// Método: DFS hacia ABAJO desde cada presa de origen (el motor construye la cadena hacia ARRIBA) sobre configuraciones aleatorias; compara el conjunto completo de candidatos y su valor/coste.
//  JC1 conjunto de candidatos exacto (cadena de 1 o más conductos) con Japón y ≥3 centrales; JC2 sin la 3.ª central o sin ser Japón solo existen los directos; JC3 valor de producción = suma de conductos; JC4 conductos ajenos a pagar; JC5 máximo de gotas = min(agua, créditos/ajenos).
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
let r = 12345; const rnd = () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; const pick = (a) => a[Math.floor(rnd() * a.length)];
function expected(S, p) {
  const dams = Object.values(S.map.dams), phs = Object.values(S.map.phs), conds = Object.values(S.map.cond), out = new Set();
  const topBlocked = (b, d) => dams.some(z => z.basin === b && z.idx < d.idx && z.owner !== null && z.owner !== p.i);
  const walk = (d0, d, chain, seen) => {
    for (const c of conds) { if (c.from !== d.basin || c.owner === null) continue;
      for (const ph of phs) { if (ph.basin !== c.to || ph.owner !== p.i) continue;
        const ch = chain.concat([c.id]); out.add(ph.id + '|' + d0.id + '|' + ch.join('>'));
        if (seen.includes(ph.id)) continue;
        for (const d1 of dams) if (d1.basin === ph.basin && d1.owner === p.i && !topBlocked(ph.basin, d1)) walk(d0, d1, ch, seen.concat([ph.id]));
      } }
  };
  for (const d0 of dams) if ((d0.owner === p.i || d0.owner === -1) && d0.water > 0) walk(d0, d0, [], []);
  return out;
}
let configs = 0, chains = 0;
for (let it = 0; it < 500; it++) {
  const S = B.newGame({ np: 3, seed: 1 + (it % 9), exp: { far: true }, map: 'base' }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 9) B.choose(S, 0); const p = S.P[0];
  for (const d of Object.values(S.map.dams)) { d.owner = pick([null, null, 0, 0, 1, 2, -1]); d.water = Math.floor(rnd() * 4); d.elev = 0; }
  { const seen = {}; for (const d of Object.values(S.map.dams)) if (d.owner >= 0) { const k = d.basin + ':' + d.owner; if (seen[k]) d.owner = null; seen[k] = 1; } }   // estado legal: como mucho una presa propia por cuenca
  for (const x of Object.values(S.map.phs)) x.owner = pick([null, 0, 0, 0, 1, 2]);
  for (const c of Object.values(S.map.cond)) c.owner = pick([null, 0, 0, 1, 2, -1]);
  const mode = it % 6; // 0..2 Japón con 3+ centrales; 3 Japón con 2 centrales; 4 no es Japón; 5 no es Japón pero copia la habilidad (copiedJapan, p. ej. por Sekibo) con 3+ centrales
  p.co = mode >= 4 ? 'USA' : 'Japan'; p.copiedJapan = mode === 5; p.built.ph = mode === 3 ? 2 : 3 + (it % 2); p.credits = Math.floor(rnd() * 6);
  const got = new Set(B.prodCandidates(S, p, null).map(x => x.ph + '|' + x.dam + '|' + (x.chain || [x.cond]).join('>')));
  const arr = B.prodCandidates(S, p, null).map(x => x.ph + '|' + x.dam + '|' + (x.chain || [x.cond]).join('>')); ck('JC6', 'sin candidatos duplicados', arr.length, new Set(arr).size);
  let want = expected(S, p);
  if (mode === 3 || mode === 4) want = new Set([...want].filter(k => k.split('|')[2].split('>').length === 1));
  configs++; for (const k of want) if (k.split('|')[2].includes('>')) chains++;
  ck('JC1' + (mode === 3 || mode === 4 ? 'b' : ''), 'candidatos de producción (modo ' + mode + ')', [...got].sort(), [...want].sort());
  // valor, pago y límite de gotas de cada candidato del motor
  for (const x of B.prodCandidates(S, p, null)) {
    const ids = x.chain || [x.cond], cs = ids.map(id => S.map.cond[id]), c = B.xc(S, p, x);
    ck('JC3', 'valor = suma de conductos cruzados', c.v - (B.RULES.condBonus ? cs.reduce((a, q) => a + B.RULES.condBonus(S, q), 0) : 0), cs.reduce((a, q) => a + q.v, 0));
    const foreign = cs.filter(q => q.owner !== p.i && q.owner >= 0).length; ck('JC4', 'conductos ajenos a pagar', c.foreign.length, foreign);
    ck('JC5', 'máximo de gotas', B.maxDrops(S, p, x), foreign ? Math.min(S.map.dams[x.dam].water, Math.floor(p.credits / foreign)) : S.map.dams[x.dam].water);
  }
}
ck('JC0', 'se ejercitaron cadenas', chains > 50, true);
console.log(JSON.stringify({ violaciones: V, comprobaciones: cnt, configuraciones: configs, cadenas: chains }));
