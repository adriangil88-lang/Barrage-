// ORÁCULO 32 (independiente): agua — fase de flujo, acciones de agua (W1 inmediata, W2 repartida) y fase de cabeceras.
// Texto del reglamento (ocr1, «Water Management» y «Water Flow»): W2: «coloca 2 gotas en una o dos fichas de Cabecera; también puedes colocar solo una; fluirán en la Fase de flujo»;
// W1: «coloca 1 gota en una cabecera; fluye inmediatamente según las reglas de flujo»; sin límite de gotas por cabecera. Fase de flujo: todas las gotas de las cabeceras bajan por ríos y cuencas,
// una a una, llenando las presas (una presa llena deja pasar la siguiente); termina cuando todas se han colocado o han salido por la cuenca inferior. Ronda 5: no se colocan gotas de cabecera.
//  WF1 tras la fase de flujo cada presa tiene el agua que resulta de recorrer los ríos del mapa impreso (independiente: el resultado no depende del orden de las cabeceras), las cabeceras quedan a 0 y la energía de USA coincide;
//  WF2 W1: la gota fluye ya (presas = recorrido de 1 gota desde la cabecera elegida), la cabecera no acumula; WF3 W2: todas las combinaciones de 2 gotas (una o dos cabeceras, también 1 sola) y ninguna fluye al instante;
//  WF4 la fase de cabeceras en ronda 5 no añade gotas; en rondas 1–4 añade exactamente la tabla de la ficha de esa ronda.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const RIVER = { M1: 'P1', M2: 'H1', M3: 'H2', M4: 'H3', H1: 'P2', H2: 'P3', H3: 'P3', P1: 'B1', P2: 'B1', P3: 'B2', B1: null, B2: null };
let s = 99; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n);
function mk(seed) { const S = B.newGame({ np: 3, seed, companies: ['USA', 'Italy', 'Germany'], map: 'base' }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 30) B.choose(S, 0); g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 3000) B.choose(S, 0); S.opts.humans = []; S.P.forEach(p => { p.off = null; p.built.ph = 1 + ri(4); }); return S; }
function randomize(S) { const dams = Object.values(S.map.dams), phs = Object.values(S.map.phs);
  for (const d of dams) { d.owner = rnd() < .65 ? ri(3) : null; d.elev = ri(3); d.water = d.owner === null ? 0 : ri(2 + d.elev); } for (const h of phs) h.owner = rnd() < .5 ? ri(3) : null; }
// recorrido independiente de una gota desde una cuenca
function flow(S, st, basin) { let b = basin; while (b) { const ds = Object.values(S.map.dams).filter(d => d.basin === b).sort((x, y) => x.idx - y.idx); for (const d of ds) if (d.owner !== null && st.w[d.id] < 1 + d.elev) { st.w[d.id]++; return; }
    for (const h of Object.values(S.map.phs)) if (h.basin === b && h.owner !== null) { const o = S.P[h.owner]; if (o.co === 'USA' && o.built.ph >= 3) st.e[h.owner]++; } b = RIVER[b]; } }
let N = 0;
const HB = (S) => B.DATA.map.headstreams;   // cabecera → cuenca (verificada en el oráculo 17)
for (let it = 0; it < 600; it++) {
  const S = mk(1 + ri(8)); randomize(S); N++; const hsb = HB(S);
  for (const h of Object.keys(S.map.hs)) S.map.hs[h] = ri(5);
  const st = { w: {}, e: S.P.map(p => p.energy) }; Object.values(S.map.dams).forEach(d => st.w[d.id] = d.water);
  const order = Object.keys(S.map.hs).sort(() => rnd() - .5); for (const h of order) for (let k = 0; k < S.map.hs[h]; k++) flow(S, st, hsb[h]);   // orden aleatorio distinto del del motor
  const hs0 = JSON.stringify(S.map.hs); S.phase = 'x'; S.pending = null; S.q.length = 0; S.q.push({ t: 'turn' }, { t: 'water' }); S.q.length = 0; S.q.push({ t: 'water' }); B.run(S);
  ck('WF1', 'agua por presa tras la fase de flujo (cabeceras ' + hs0 + ')', Object.fromEntries(Object.values(S.map.dams).map(d => [d.id, d.water])), st.w);
  ck('WF1', 'cabeceras vacías', Object.values(S.map.hs).every(x => x === 0), true); ck('WF1', 'energía USA', S.P.map(p => p.energy), st.e);
}
// W1 / W2 desde el tablero de gestión
for (let it = 0; it < 150; it++) {
  const base = mk(1 + ri(8)); randomize(base); const hsb = HB(base); const heads = Object.keys(base.map.hs); const pl = base.pending.pl, p = base.P[pl]; p.eng = 12; p.credits = 30; p.off = null; base.mg && Object.keys(base.mg).forEach(r => { base.mg[r].L = null; base.mg[r].R = null; });
  for (const h of heads) base.map.hs[h] = ri(3);
  base.pending = null; base.q.length = 0; base.q.push({ t: 'turn' }); B.run(base);
  for (const row of ['W1', 'W2']) {
    const idx = base.pending.opts.findIndex(o => o.a === 'mg' && o.row === row && o.side === 'L'); if (idx < 0) continue; N++;
    // enumerar todas las secuencias de decisiones
    const results = new Set(); let guard = 0;
    const rec = (S0) => { if (guard++ > 4000) return; const S = B.clone(S0); let g = 0; while (S.pending && S.pending.kind !== 'turn' && S.pending.kind !== 'hsdrop' && g++ < 20) B.choose(S, 0);
      if (!S.pending || S.pending.kind === 'turn') { results.add(JSON.stringify([S.map.hs, Object.values(S.map.dams).map(d => d.water), S.P.map(q => q.energy)])); return; }
      for (let i = 0; i < S.pending.opts.length; i++) { const T = B.clone(S); B.choose(T, i); rec(T); } };
    const A = B.clone(base); B.choose(A, idx); rec(A);
    // esperado independiente
    const exp = new Set(); const hs0 = base.map.hs, w0 = Object.fromEntries(Object.values(base.map.dams).map(d => [d.id, d.water])), e0 = base.P.map(q => q.energy);
    if (row === 'W1') for (const h of heads) { const st = { w: { ...w0 }, e: e0.slice() }; flow(base, st, hsb[h]); exp.add(JSON.stringify([hs0, Object.values(base.map.dams).map(d => st.w[d.id]), st.e])); }
    else { const add = (hh) => { const x = { ...hs0 }; hh.forEach(h => x[h]++); return x; }; const dw = Object.values(base.map.dams).map(d => w0[d.id]);
      for (const h of heads) exp.add(JSON.stringify([add([h]), dw, e0]));   // una sola gota
      for (let a = 0; a < heads.length; a++) for (let b2 = a; b2 < heads.length; b2++) exp.add(JSON.stringify([add([heads[a], heads[b2]]), dw, e0])); }
    ck('WF' + (row === 'W1' ? 2 : 3), row + ' conjunto de resultados posibles', [...results].sort(), [...exp].sort());
  }
}
// fase de cabeceras por ronda
for (const rd of [1, 2, 3, 4, 5]) for (let k = 0; k < 4; k++) { const S = mk(1 + k); S.round = rd; for (const h of Object.keys(S.map.hs)) S.map.hs[h] = 0; S.pending = null; S.q.length = 0; S.q.push({ t: 'hsdrops' }); B.run(S); const tot = Object.values(S.map.hs).reduce((a, b) => a + b, 0); N++;
  const tiles = B.DATA.headstreams.base; ck('WF4', 'ronda ' + rd + ': total de gotas de cabecera', tot, rd === 5 ? 0 : S.hsw ? Object.values(S.hsw).reduce((a, w) => a + w[rd - 1], 0) + Object.values(B.DATA.map.hsExtra || {}).reduce((a, b) => a + b, 0) : -1); }
// las 4 fichas de cabecera son 4 fichas distintas del conjunto impreso y cada cabecera recibe el valor de SU ficha en la ronda
{ const S = mk(2); const tiles = B.DATA.headstreams.base.map(t => JSON.stringify(t.w)); const used = Object.values(S.hsw).map(w => JSON.stringify(w)); ck('WF4', 'las fichas de cabecera existen', used.every(u => tiles.includes(u)), true); ck('WF4', 'hay 4 cabeceras', used.length, 4);
  for (const rd of [1, 2, 3, 4]) { S.round = rd; for (const h of Object.keys(S.map.hs)) S.map.hs[h] = 0; S.pending = null; S.q.length = 0; S.q.push({ t: 'hsdrops' }); B.run(S); ck('WF4', 'por cabecera ronda ' + rd, Object.keys(S.map.hs).map(h => S.map.hs[h]), Object.keys(S.map.hs).map(h => S.hsw[h][rd - 1])); } }
const k = Object.keys(V); console.log('oráculo 32 (agua): ' + N + ' escenarios; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex.slice(0, 400))); process.exit(k.length ? 1 : 0);
