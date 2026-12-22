// ORÁCULO 23 (independiente): Brasil (Far Companies) — orden de construcción libre y pérdida permanente de maquinaria.
// Fuente: reglamento Far Companies (ocr3): «Additional Construction Cost: to build Bases, Elevations and Conduits from the third, fourth and fifth column ... it is necessary to return to the reserve (and therefore lose permanently) ...: 3.ª columna 1 excavadora; 4.ª 1 hormigonera; 5.ª 1 excavadora y 1 hormigonera»; el coste se paga además del normal y también en construcciones por efectos.
// Comprueba, ramificando cada columna ofrecida desde estados con maquinaria limitada y columnas ya usadas:
//  BZ1 las columnas ofrecidas son solo columnas libres (nunca una usada); BZ2 toda columna ofrecida es pagable (coste normal mínimo + pérdida);
//  BZ3 tras construir en la columna c, esa columna queda usada y built[s]+1 (las demás intactas);
//  BZ4 pérdida permanente: variación del total de maquinaria (reserva+rueda) = −pérdida(c) + maquinaria del ingreso de la casilla (tabla verificada en oracle15);
//  BZ5 con maquinaria insuficiente para toda columna, no se ofrece la construcción (y nunca lanza excepción).
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const LOSS = [[0, 0], [0, 0], [1, 0], [0, 1], [1, 1]];                       // [excavadoras, hormigoneras] perdidas por columna
const MININC = { base: { 4: 1 }, elev: { 3: 1 }, cond: { 0: 1 } };            // maquinaria ganada por el ingreso de la casilla (base col5 mach, elev col4 exc, cond col1 mach)
const MINCOST = { base: [3, 0], elev: [0, 2], cond: [1, 0] };                 // coste normal mínimo [exc, mix] (llanura / conducto de valor 1 según reglamento)
const total = (p) => p.exc + p.mix + (p.xm || 0) + p.wheel.reduce((a, w) => a + w.exc + w.mix + (w.xm || 0), 0);
function brazilTurn(seed) {
  const S = B.newGame({ np: 3, seed, exp: { far: true }, map: 'base' }); let g = 0;
  while (S.pending && S.pending.kind === 'draft' && g++ < 9) { let bi = 0; S.pending.opts.forEach((o, k) => { if (o.pair.co === 'Brazil') bi = k; }); B.choose(S, bi); }
  g = 0; while (S.pending && !(S.pending.kind === 'turn' && S.P[S.pending.pl].co === 'Brazil') && g++ < 3000) B.choose(S, 0);
  if (!S.pending || S.pending.kind !== 'turn') return null; S.opts.humans = []; return S;
}
function reoffer(S) { S.pending = null; S.q.push({ t: 'turn' }); B.run(S); return S; }
let explored = 0;
for (const seed of [1, 3, 5, 6, 8, 9]) {
  const base = brazilTurn(seed); if (!base) continue;
  for (const s of ['base', 'elev', 'cond']) for (const used of [[], [2], [0, 1, 4], [2, 3], [2, 3, 4], [1, 2, 3, 4]]) for (const [ex, mx] of [[0, 0], [3, 0], [4, 0], [3, 1], [4, 1], [5, 1], [5, 2], [8, 8]]) {
    const S0 = B.clone(base); const p = S0.P[S0.pending.pl];
    p.exc = ex; p.mix = mx; p.xm = 0; p.wheel.forEach(w => { w.exc = 0; w.mix = 0; w.xm = 0; }); p.credits = 40; p.eng = 8; p.bzSel = {};
    p.bz = { base: [], elev: [], cond: [] }; for (const c of used) p.bz[s][c] = true; p.built[s] = used.length;
    let S1; try { S1 = reoffer(B.clone(S0)); } catch (e) { ck('BZ5', 'sin excepción al ofrecer turno', e.message, 'ok'); continue; }
    if (!S1.pending || S1.pending.kind !== 'turn') continue;
    const bl = S1.pending.opts.map((o, k) => ({ o, k })).filter(x => x.o.a === 'build' && x.o.s === s && !x.o.gen && !x.o.free && x.o.tech !== false);
    const mn = MINCOST[s]; const pr = S1.P[S1.pending.pl]; const anyAfford = [0, 1, 2, 3, 4].some(c => !used.includes(c) && ex >= mn[0] + LOSS[c][0] && mx >= mn[1] + LOSS[c][1]);
    if (!anyAfford) ck('BZ5', s + ' used=' + used + ' exc=' + ex + ' mix=' + mx + ': sin maquinaria para ninguna columna no se ofrece construir', bl.length, 0);
    if (s === 'base' && anyAfford && used.length < 5) ck('BZ6', 'base used=' + used + ' exc=' + ex + ' mix=' + mx + ': si alguna columna libre es pagable se ofrece construir (orden libre)', bl.length > 0, true);
    for (const { k } of bl.slice(0, 3)) {
      const S2 = B.clone(S1); const T0 = total(S2.P[S2.pending.pl]); const pl = S2.pending.pl;
      try { B.choose(S2, k); } catch (e) { ck('BZ5', s + ' used=' + used + ' exc=' + ex + ' mix=' + mx + ': elegir construir no lanza excepción', e.message, 'ok'); continue; }
      let g = 0; const cols = [];
      if (S2.pending && S2.pending.kind === 'bzcol') {
        for (const o of S2.pending.opts) cols.push(o.col);
        ck('BZ1', 'columnas ofrecidas no usadas (' + s + ' usadas ' + used + ')', cols.filter(c => used.includes(c)), []);
        for (const c of cols) ck('BZ2', s + ' col ' + (c + 1) + ' pagable con exc=' + ex + ' mix=' + mx, ex >= mn[0] + LOSS[c][0] && mx >= mn[1] + LOSS[c][1], true);
        // ramificar cada columna
        for (const o of S2.pending.opts.map((o, i) => ({ o, i }))) {
          const S3 = B.clone(S2); let ok = true; try { B.choose(S3, o.i); } catch (e) { ck('BZ5', 'elegir columna no lanza', e.message, 'ok'); continue; }
          g = 0; while (S3.pending && S3.pending.kind !== 'turn' && S3.pending.pl === pl && g++ < 12) { try { B.choose(S3, 0); } catch (e) { ck('BZ5', 'resolver construcción', e.message, 'ok'); ok = false; break; } }
          if (!ok) continue; explored++;
          const q = S3.P[pl], c = o.o.col, want = used.concat([c]).sort();
          ck('BZ3', s + ' col ' + (c + 1) + ' usada', Object.keys(q.bz[s]).filter(x => q.bz[s][x]).map(Number).sort(), want);
          ck('BZ3b', s + ' built+1', q.built[s], used.length + 1);
          const dT = total(q) - T0, inc = (MININC[s] || {})[c] || 0, lo = -(LOSS[c][0] + LOSS[c][1]);
          const okT = s === 'cond' && c === 0 ? (dT === lo || dT === lo + 1) : dT === lo + inc;
          ck('BZ4', s + ' col ' + (c + 1) + ' pérdida permanente (ΔT=' + dT + ', pérdida ' + (-lo) + ', ingreso ' + inc + ')', okT, true);
        }
      }
    }
  }
}
// ---- construcción gratuita (efectos de contratos/técnicas): el coste adicional es obligatorio y no se puede evitar
for (const seed of [1, 3, 5, 6, 8, 9]) {
  const base = brazilTurn(seed); if (!base) continue;
  for (const s of ['base', 'cond']) for (const used of [[], [2], [0, 1], [2, 3, 4]]) for (const [ex, mx] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 2], [5, 5]]) {
    const S0 = B.clone(base); const pl = S0.pending.pl, p = S0.P[pl];
    p.exc = ex; p.mix = mx; p.xm = 0; p.wheel.forEach(w => { w.exc = 0; w.mix = 0; w.xm = 0; }); p.credits = 40; p.eng = 8; p.bzSel = {};
    p.bz = { base: [], elev: [], cond: [] }; for (const c of used) p.bz[s][c] = true; p.built[s] = used.length;
    const free = [0, 1, 2, 3, 4].filter(c => !used.includes(c)), pay = free.filter(c => ex >= LOSS[c][0] && mx >= LOSS[c][1]);
    const T0 = total(p); let S1 = B.clone(S0); S1.pending = null; S1.q.push({ t: 'turn' }); S1.q.push({ t: 'freebuild', pl, s, note: '' });   // 'turn' debajo: al acabar la construcción gratis vuelve el turno (si no, seguiría el fin de ronda e ingresos)
    try { B.run(S1); } catch (e) { ck('BZ9', 'construcción gratis Brasil no lanza excepción', e.message, 'ok'); continue; }
    const pd = S1.pending;
    if (pd && pd.kind === 'bzfcol') { ck('BZ7', s + ' gratis usadas=' + used + ' exc=' + ex + ' mix=' + mx + ': columnas ofrecidas = libres y pagables', pd.opts.map(o => o.col), pay); }
    else if (pd && pd.kind === 'freeloc') { ck('BZ7', s + ' gratis: una sola columna pagable ⇒ no se pregunta', pay.length, 1); }
    else { ck('BZ7', s + ' gratis usadas=' + used + ' exc=' + ex + ' mix=' + mx + ': sin columna pagable no se construye', pay.length, 0); continue; }
    const sub = pd.kind === 'bzfcol' ? pd.opts.map((o, i) => ({ c: o.col, i })) : [{ c: pay[0], i: -1 }];
    for (const { c, i } of sub) {
      const S2 = B.clone(S1); let g = 0, ok = true;
      try { if (i >= 0) B.choose(S2, i); while (S2.pending && S2.pending.pl === pl && S2.pending.kind !== 'turn' && g++ < 12) B.choose(S2, 0); } catch (e) { ck('BZ9', 'resolver construcción gratis', e.message, 'ok'); ok = false; }
      if (!ok) continue; const q = S2.P[pl], dT = total(q) - T0, lo = -(LOSS[c][0] + LOSS[c][1]), inc = (MININC[s] || {})[c] || 0;
      ck('BZ8', s + ' gratis col ' + (c + 1) + ': columna usada y built+1', [Object.keys(q.bz[s]).filter(x => q.bz[s][x]).map(Number).sort().join(), q.built[s]], [used.concat([c]).sort().join(), used.length + 1]);
      ck('BZ8b', s + ' gratis col ' + (c + 1) + ' pérdida obligatoria (ΔT=' + dT + ', pérdida ' + (-lo) + ', ingreso ' + inc + ')', s === 'cond' && c === 0 ? (dT === lo || dT === lo + 1) : dT === lo + inc, true);
    }
  }
}
// ---- Colorado: Elevación gratuita (TASK colelev) para Brasil: mismo coste adicional obligatorio y columna elegida por el jugador
//  BZ10 columnas ofrecidas = libres y pagables; BZ11 columna usada + built+1; BZ12 pérdida permanente = −pérdida(col) + ingreso (elev col4: 1 excavadora)
for (const seed of [1, 3, 5, 6, 8, 9]) {
  const base = brazilTurn(seed); if (!base) continue;
  for (const used of [[], [2], [0, 1], [2, 3, 4], [0, 1, 2, 3]]) for (const [ex, mx] of [[0, 0], [1, 0], [0, 1], [1, 1], [5, 5]]) {
    const S0 = B.clone(base); const pl = S0.pending.pl, p = S0.P[pl];
    const d = Object.values(S0.map.dams)[0]; d.owner = pl; d.elev = 0; d.jonly = false; d.bridge = false;
    p.exc = ex; p.mix = mx; p.xm = 0; p.wheel.forEach(w => { w.exc = 0; w.mix = 0; w.xm = 0; }); p.bzSel = {};
    p.bz = { base: [], elev: [], cond: [] }; for (const c of used) p.bz.elev[c] = true; p.built.elev = used.length;
    const free = [0, 1, 2, 3, 4].filter(c => !used.includes(c)), pay = free.filter(c => ex >= LOSS[c][0] && mx >= LOSS[c][1]);
    const T0 = total(p); const S1 = B.clone(S0); S1.pending = null; S1.q.push({ t: 'turn' }); S1.q.push({ t: 'colelev', pl });
    try { B.run(S1); } catch (e) { ck('BZ13', 'colelev Brasil no lanza excepción', e.message, 'ok'); continue; }
    const pd = S1.pending;
    if (!pay.length) { ck('BZ10', 'colelev usadas=' + used + ' exc=' + ex + ' mix=' + mx + ': sin columna pagable no se construye', pd && pd.kind, 'turn'); continue; }
    if (pay.length > 1) ck('BZ10', 'colelev usadas=' + used + ' exc=' + ex + ' mix=' + mx + ': el jugador elige columna entre las libres y pagables', pd && pd.kind === 'bzfcol' ? pd.opts.map(o => o.col) : (pd && pd.kind), pay);
    else ck('BZ10', 'colelev una sola columna pagable (' + pay[0] + ') ⇒ se construye sin preguntar', pd && pd.kind, 'colelev');
    const sub = pd && pd.kind === 'bzfcol' ? pd.opts.map((o, i) => ({ c: o.col, i })) : [{ c: pay[0], i: -1 }];
    for (const { c, i } of sub) {
      const S2 = B.clone(S1); let g = 0, ok = true;
      try { if (i >= 0) B.choose(S2, i); while (S2.pending && S2.pending.pl === pl && S2.pending.kind !== 'turn' && g++ < 12) B.choose(S2, 0); } catch (e) { ck('BZ13', 'resolver colelev', e.message, 'ok'); ok = false; }
      if (!ok) continue; const q = S2.P[pl], dT = total(q) - T0, lo = -(LOSS[c][0] + LOSS[c][1]), inc = c === 3 ? 1 : 0;
      ck('BZ11', 'colelev col ' + (c + 1) + ': columna usada y built+1', [Object.keys(q.bz.elev).filter(x => q.bz.elev[x]).map(Number).sort().join(), q.built.elev, q.bzSel && q.bzSel.elev], [used.concat([c]).sort().join(), used.length + 1, undefined]);
      ck('BZ12', 'colelev col ' + (c + 1) + ' pérdida permanente (ΔT=' + dT + ', pérdida ' + (-lo) + ', ingreso ' + inc + ')', dT, lo + inc);
    }
  }
}
console.log(JSON.stringify({ violaciones: V, comprobaciones: cnt, ramas: explored }));
