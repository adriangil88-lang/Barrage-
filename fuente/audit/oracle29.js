// ORÁCULO 29 (independiente): oficiales de Leeghwater — Tommaso Battista, Simone Luciani, Margot Fouché, Leslie Spencer y su copia por Mahiri Sekibo.
// Fuente: Leeghwater, Apéndice 4 «New Executive Officers» (ocr2): Tommaso: el Arquitecto (ingeniero especial) en un espacio de UN ingeniero → turno extra inmediato; con varios ingenieros no.
//  Luciani: hasta 4 contratos; varios contratos con una producción (si la energía total ≥ suma de necesidades). Margot: espacio personal para repetir la acción de un Edificio privado activado.
//  Leslie: loseta especial en la Obra externa: la maquinaria va a la rueda con la loseta y se gira 1 segmento. Sekibo con los nuevos oficiales:
//  Leslie: copiar sin la loseta (maquinaria en el segmento abierto, girar 1); Margot: acción de un Edificio privado colocando 1 ingeniero en el Banco SIN recibir créditos; Luciani: Oficina de contratos → límite temporal
//  de 4 hasta cumplir uno (luego 3); Estación de turbinas → varios contratos con esa producción; Tommaso: usar uno de tus ingenieros como el Arquitecto.
//  LT1 Arquitecto solo en acciones de 1 ingeniero y turno extra del mismo jugador (no en las de 2–3); LT2 una vez por ronda (propio) y copiado por Sekibo (solo con la copia activa)
//  LL1 contratos abiertos permitidos 4 (Luciani/Sekibo→Luciani) y 3 el resto; con Sekibo el límite vuelve a 3 tras cumplir uno; LL2 segundo contrato por la misma producción solo con Luciani (Sekibo→Luciani solo en la Estación de turbinas)
//  LM1 Margot propio: acción del PB, 1 ingeniero, 1 vez por ronda; LM2 Sekibo→Margot: 1 ingeniero, sin créditos del Banco, sin límite de ronda propio; LS1 Leslie propio/copiado: -2 ingenieros, maquinaria a la rueda y giro (maquinaria conservada); la copia no deja loseta.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
function fresh(seed) {
  const S = B.newGame({ np: 3, seed, exp: { lee: true } }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 30) B.choose(S, 0);
  g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 3000) B.choose(S, 0); S.opts.humans = []; return S;
}
const drive = (S, max = 40) => { let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < max) B.choose(S, Math.max(0, S.pending.opts.findIndex(o => o.skip))); };
const redo = (S) => { S.pending = null; S.q.length = 0; S.q.push({ t: 'turn' }); B.run(S); return S; };
let N = 0;
for (const seed of [1, 2, 3, 4, 5, 6]) {
  // ---------- Tommaso y Sekibo→Tommaso ----------
  for (const mode of ['own', 'copy', 'none', 'otherofficer']) {
    const S = fresh(seed); const pl = S.pending.pl, p = S.P[pl]; N++;
    p.eng = 12; p.credits = 20; p.archUsed = false;
    if (mode === 'own') { p.off = 'tommaso'; p.copied = null; } else if (mode === 'copy') { p.off = 'sekibo'; p.copied = 'tommaso'; } else if (mode === 'none') { p.off = 'sekibo'; p.copied = null; } else { p.off = 'adler'; p.copied = null; }
    redo(S); const opts = S.pending.opts, can = mode === 'own' || mode === 'copy';
    const eng1 = opts.filter(o => o.eng1 && !o.arch), arch = opts.filter(o => o.arch);
    ck('LT1', 'twins de Arquitecto (' + mode + ')', arch.length, can ? eng1.length : 0);
    ck('LT1', 'ninguna opción de >1 ingeniero tiene gemelo', opts.filter(o => o.arch && !o.eng1).length, 0);
    if (can && arch.length) {
      const i = opts.indexOf(arch[0]); const o = arch[0]; B.choose(S, i); drive(S);
      ck('LT1', 'turno extra: vuelve a decidir el mismo jugador (' + mode + ')', S.pending && S.pending.kind === 'turn' && S.pending.pl === pl && S.pending.opts.length > 0, true);
      if (mode === 'own') ck('LT2', 'solo una vez por ronda (propio)', S.pending.opts.filter(x => x.arch).length, 0);
      if (mode === 'copy') ck('LT2', 'la copia se pierde tras el turno', S.P[pl].copied, null);
    }
    if (can && eng1.length) { const S2 = fresh(seed); const pl2 = S2.pending.pl; const p2 = S2.P[pl2]; p2.eng = 12; p2.credits = 20; p2.off = mode === 'own' ? 'tommaso' : 'sekibo'; p2.copied = mode === 'copy' ? 'tommaso' : null; redo(S2); const j = S2.pending.opts.findIndex(o => o.eng1 && !o.arch); B.choose(S2, j); drive(S2); ck('LT1', 'sin Arquitecto pasa el turno', S2.pending && S2.pending.pl !== pl2, true); }
  }
  // ---------- Margot / Sekibo→Margot ----------
  for (const mode of ['own', 'copy', 'none']) {
    const S = fresh(seed); const pl = S.pending.pl, p = S.P[pl]; N++;
    p.eng = 12; p.credits = 20; p.energy = 3; p.off = mode === 'own' ? 'margot' : 'sekibo'; p.copied = mode === 'copy' ? 'margot' : null; p.margotUsed = false;
    S.pb[0].id = '222292'; p.pbs = [0]; p.pbUsed = {}; redo(S);
    const m = S.pending.opts.filter(o => o.a === 'margot'), want = mode !== 'none' ? 1 : 0;
    ck('LM1', 'opciones Margot (' + mode + ')', m.length, want);
    if (m.length) { const e1 = p.eng, c1 = p.credits, en1 = p.energy; B.choose(S, S.pending.opts.indexOf(m[0])); drive(S, 10);
      ck('LM1', 'ingenieros gastados', e1 - p.eng, 1); ck('LM1', 'Relay: -1 crédito (coste) y sin créditos del Banco', c1 - p.credits, 1); ck('LM1', 'Relay: +4 energía', p.energy - en1, 4);
      ck('LM2', 'margotUsed solo con Margot propio', !!p.margotUsed, mode === 'own'); }
    if (mode === 'own') { const T = fresh(seed); const q = T.P[T.pending.pl]; q.eng = 12; q.credits = 20; q.off = 'margot'; q.margotUsed = true; T.pb[0].id = '222292'; q.pbs = [0]; q.pbUsed = {}; redo(T); ck('LM1', 'Margot ya usada en la ronda → no se ofrece', T.pending.opts.filter(o => o.a === 'margot').length, 0); }
  }
  // ---------- Leslie / Sekibo→Leslie ----------
  for (const mode of ['own', 'copy', 'none']) {
    const S = fresh(seed); const pl = S.pending.pl, p = S.P[pl]; N++;
    p.eng = 12; p.credits = 20; p.exc = 8; p.mix = 6; p.xm = 0; p.wheel.forEach((w, k) => { w.tech = null; w.exc = k === 5 ? 1 : 0; w.mix = k === 5 ? 1 : 0; w.xm = 0; });
    p.off = mode === 'own' ? 'leslie' : 'sekibo'; p.copied = mode === 'copy' ? 'leslie' : null; p.techs = p.techs.filter(t => t.id !== 'leslie'); if (mode === 'own') p.techs.push({ id: 'leslie', type: 'L', adv: false }); redo(S);
    const ew = S.pending.opts.filter(o => o.a === 'ew' && o.leslie && !B.EXT.find(e => e.id === o.id).fx.some(f => ['rot', 'mach', 'tech', 'wheel'].includes(f.t)));
    ck('LS1', 'obra externa con Leslie (' + mode + ')', ew.length > 0, mode !== 'none');
    if (ew.length) { const o = ew[0], exc0 = p.exc, mix0 = p.mix, eng0 = p.eng, W = JSON.parse(JSON.stringify(p.wheel)), techs0 = p.techs.length; B.choose(S, S.pending.opts.indexOf(o));
      const ex = B.EXT.find(e => e.id === o.id);
      ck('LS1', 'ingenieros', eng0 - p.eng, 2);
      const back = W[5], paidE = ex.exc, paidM = ex.mix; // coste impreso de la obra externa
      ck('LS1', 'reserva: pago de la obra y devolución del último segmento', [p.exc, p.mix], [exc0 - paidE + back.exc, mix0 - paidM + back.mix]);
      ck('LS1', 'rueda: segmento nuevo vacío y el pagado queda en el 2.º', [p.wheel[0].exc, p.wheel[0].mix, !!p.wheel[0].tech, p.wheel[1].exc, p.wheel[1].mix], [0, 0, false, paidE, paidM]);
      ck('LS1', 'tecnología: ' + (mode === 'own' ? 'la loseta Leslie viaja a la rueda' : 'la copia no deja loseta'), [!!p.wheel[1].tech, p.wheel.filter(w => w.tech).length], mode === 'own' ? [true, 1] : [false, 0]);
      ck('LS1', 'resto de la rueda se desplaza un segmento', p.wheel.slice(2).map(w => [w.exc, w.mix]), W.slice(1, 5).map(w => [w.exc, w.mix]));
    }
  }
}
// ---------- Luciani / Sekibo→Luciani: límite de contratos y contratos múltiples ----------
const ids = B.DATA.contracts.filter(c => c.tier !== 'national').sort((a, b) => a.need - b.need).map(c => c.id);
for (const seed of [1, 2, 3, 4]) for (const mode of ['own', 'copy', 'none']) for (const open of [3, 4, 5]) {
  const S = fresh(seed); const pl = S.pending.pl, p = S.P[pl]; N++; p.off = mode === 'own' ? 'luciani' : 'sekibo'; p.copied = mode === 'copy' ? 'luciani' : null; p.lucTemp = false;
  p.contracts = ids.slice(0, open).map(id => ({ id, done: false })); S.pending = null; S.q.length = 0; S.q.push({ t: 'endturn', pl }); B.run(S);
  const lim = mode === 'own' ? 4 : mode === 'copy' ? 4 : 3, disc = open > lim;
  ck('LL1', 'descarte con ' + open + ' contratos (' + mode + ')', !!S.pending && S.pending.kind === 'discard', disc);
  if (mode === 'copy') { // tras terminar el turno con 4 abiertos el límite sigue siendo 4 hasta cumplir uno
    const T = fresh(seed); const q = T.P[T.pending.pl]; q.off = 'sekibo'; q.copied = 'luciani'; q.contracts = ids.slice(0, 4).map(id => ({ id, done: false })); T.pending = null; T.q.length = 0; T.q.push({ t: 'endturn', pl: q.i }); B.run(T);
    ck('LL1', 'con 4 abiertos y copia no descarta', !!T.pending && T.pending.kind === 'discard', false);
    q.copied = null; T.pending = null; T.q.length = 0; T.q.push({ t: 'endturn', pl: q.i }); B.run(T); ck('LL1', 'el límite temporal persiste hasta cumplir uno', !!T.pending && T.pending.kind === 'discard', false);
    q.contracts[0].done = true; q.contracts.push({ id: ids[10], done: false }); q.contracts.push({ id: ids[11], done: false }); // 5 abiertos tras cumplir: debe aplicar 3 de nuevo
    B.clone(T); const U = fresh(seed); const r = U.P[U.pending.pl]; r.off = 'sekibo'; r.copied = 'luciani'; r.lucTemp = true; r.contracts = ids.slice(0, 4).map(id => ({ id, done: false }));
    U.pending = null; U.q.length = 0; U.q.push({ t: 'ctr', pl: r.i, E: 99, prod: true }); B.run(U); const ci = U.pending && U.pending.kind === 'ctr' ? U.pending.opts.findIndex(o => o.id) : -1; if (ci >= 0) { B.choose(U, ci); ck('LL1', 'cumplir un contrato restablece el límite a 3', !!U.P[r.i].lucTemp, false); }
  }
}
for (const seed of [1, 2, 3, 4]) for (const mode of ['own', 'copyTurbine', 'copyOther', 'none']) {
  const S = fresh(seed); const pl = S.pending.pl, p = S.P[pl]; N++; p.off = mode === 'own' ? 'luciani' : 'sekibo'; p.copied = mode.startsWith('copy') ? 'luciani' : null; p.turbine = mode === 'copyTurbine';
  p.contracts = ids.slice(0, 3).map(id => ({ id, done: false })); const need = B.contractById(ids[0]).need;
  S.pending = null; S.q.length = 0; S.q.push({ t: 'ctr', pl, E: need + B.contractById(ids[1]).need, prod: true, fromProd: true }); B.run(S);
  if (!S.pending || S.pending.kind !== 'ctr') { ck('LL2', 'se ofrece contrato', S.pending && S.pending.kind, 'ctr'); continue; }
  const i = S.pending.opts.findIndex(o => o.id === ids[0] && !o.nat && !o.disp); B.choose(S, i); const more = !!(S.pending && S.pending.kind === 'ctr' && S.pending.opts.some(o => o.id === ids[1]));
  ck('LL2', 'segundo contrato con la misma producción (' + mode + ')', more, mode === 'own' || mode === 'copyTurbine');
}
// Estación de turbinas real: Sekibo→Luciani permite varios contratos con esa producción; Sekibo sin copia, no
for (const seed of [1, 2, 3, 4, 5, 6]) for (const mode of ['copy', 'none']) {
  const S = fresh(seed); const pl = S.pending.pl, p = S.P[pl]; N++; p.off = 'sekibo'; p.copied = mode === 'copy' ? 'luciani' : null; p.eng = 12; p.credits = 30; p.built.ph = 1;
  for (const x of Object.values(S.map.dams)) { x.owner = null; x.water = 0; x.elev = 0; } for (const x of Object.values(S.map.phs)) x.owner = null; for (const x of Object.values(S.map.cond)) x.owner = null;
  const c = Object.values(S.map.cond).find(x => x.v >= 3 && Object.values(S.map.phs).some(h => h.basin === x.to) && Object.values(S.map.dams).some(d => d.basin === x.from)); const h = Object.values(S.map.phs).find(h => h.basin === c.to), d = Object.values(S.map.dams).find(d => d.basin === c.from);
  h.owner = pl; c.owner = pl; d.owner = pl; d.elev = 2; d.water = 3; p.contracts = ids.slice(0, 3).map(id => ({ id, done: false })); redo(S);
  const t = S.pending.opts.findIndex(o => o.a === 'mg' && o.row === 'T0' && o.side === 'L'); if (t < 0) continue; B.choose(S, t);
  let g = 0; while (S.pending && S.pending.kind !== 'ctr' && S.pending.kind !== 'turn' && g++ < 10) { const pd = S.pending; B.choose(S, pd.kind === 'prodn' ? pd.opts.length - 1 : 0); }
  if (!S.pending || S.pending.kind !== 'ctr') { ck('LL2', 'se ofrece contrato tras la Estación de turbinas', S.pending && S.pending.kind, 'ctr'); continue; }
  const E1 = S.pending.E, n0 = B.contractById(ids[0]).need, n1 = B.contractById(ids[1]).need; if (E1 < n0 + n1) continue;
  B.choose(S, S.pending.opts.findIndex(o => o.id === ids[0] && !o.nat)); const more = !!(S.pending && S.pending.kind === 'ctr' && S.pending.opts.some(o => o.id === ids[1]));
  ck('LL2', 'Estación de turbinas real: segundo contrato (' + mode + ')', more, mode === 'copy');
}
// Leslie copiada exige 2 ingenieros (espacio de Obras externas) y la rueda abierta
{ const S = fresh(1); const p = S.P[S.pending.pl]; p.off = 'sekibo'; p.copied = 'leslie'; p.eng = 1; p.exc = 9; p.mix = 9; redo(S); ck('LS1', 'Leslie copiada con 1 ingeniero no puede', S.pending.opts.filter(o => o.a === 'ew').length, 0); }
const k = Object.keys(V); console.log('oráculo 29 (oficiales de Leeghwater y copia de Sekibo): ' + N + ' escenarios; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
