// Pruebas dirigidas para los mutantes antes "equivalentes" (Sekibo+Gennaro, tasa de Sekibo, límite de Luciani, Fiesler+Octavius). Uso: cd engine && node ../audit/directed2_test.js
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
let ok = 0, bad = 0; const t = (n, c, m) => { if (c) ok++; else { bad++; console.log('FALLA', n, m || ''); } };
function fresh(np, exp) { const S = B.newGame({ np, seed: 77, exp: exp || {}, map: 'base' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 400) B.choose(S, 0); return S; }
// 1) Gennaro propio: el espacio extra cuesta 2 ingenieros (con 1 no se ofrece); copiado por Sekibo cuesta 1 (con 1 sí, y se gasta 1)
{ const S = fresh(3), p = S.P[S.order[S.cur]]; p.off = 'gennaro'; p.copied = null; p.genUsed = 0; p.eng = 1;
  t('Gennaro propio con 1 ing: sin espacio extra', !B.turnOptions(S, p).some(o => o.gen), '');
  p.eng = 2; const g2 = B.turnOptions(S, p).filter(o => o.gen); t('Gennaro propio con 2 ing: ofrece espacio extra', g2.length > 0, '');
  p.off = 'sekibo'; p.copied = 'gennaro'; p.eng = 1; const g1 = B.turnOptions(S, p).filter(o => o.gen); t('Sekibo copiando a Gennaro con 1 ing: ofrece espacio extra', g1.length > 0, '');
  p.eng = 0; t('con 0 ing: no', !B.turnOptions(S, p).some(o => o.gen), '');
  // coste real: 1 ingeniero al copiar, 2 propio
  p.eng = 5; const o = B.turnOptions(S, p).find(x => x.gen); const T = B.clone(S); const q = T.P[p.i]; T.pending = null; const i = S.pending.opts.findIndex(x => x.gen && x.txt === o.txt && x.s === o.s); { const U = B.clone(S); U.P[p.i].off = 'sekibo'; U.P[p.i].copied = 'gennaro'; U.P[p.i].eng = 5; U.P[p.i].genUsed = 0; U.pending.opts = B.turnOptions(U, U.P[p.i]); const j = U.pending.opts.findIndex(x => x.gen); B.choose(U, j); for (let k = 0; k < 20 && U.pending && U.pending.kind !== 'turn' && !U.over; k++) B.choose(U, 0); t('copiado: gasta 1 ing', U.P[p.i].eng === 4, U.P[p.i].eng);
    const V2 = B.clone(S); V2.P[p.i].off = 'gennaro'; V2.P[p.i].copied = null; V2.P[p.i].eng = 5; V2.P[p.i].genUsed = 0; V2.pending.opts = B.turnOptions(V2, V2.P[p.i]); const j2 = V2.pending.opts.findIndex(x => x.gen); B.choose(V2, j2); for (let k = 0; k < 20 && V2.pending && V2.pending.kind !== 'turn' && !V2.over; k++) B.choose(V2, 0); t('propio: gasta 2 ing', V2.P[p.i].eng === 3, V2.P[p.i].eng); }
}
// 2) Sekibo: la 1.ª copia es gratis; desde la 2.ª cuesta 3 créditos (y hay que tenerlos)
{ const S = fresh(3), p = S.P[S.order[S.cur]]; p.off = 'sekibo'; p.copied = null; p.eng = 12;
  p.sekN = 0; p.credits = 0; t('1.ª copia gratis con 0 créditos', B.turnOptions(S, p).some(o => o.a === 'sek'), '');
  p.sekN = 1; p.credits = 2; t('2.ª copia con 2 créditos: no', !B.turnOptions(S, p).some(o => o.a === 'sek'), '');
  p.credits = 3; t('2.ª copia con 3 créditos: sí', B.turnOptions(S, p).some(o => o.a === 'sek'), '');
  const U = B.clone(S), pu = U.P[p.i]; U.pending.opts = B.turnOptions(U, pu); const j = U.pending.opts.findIndex(o => o.a === 'sek'); B.choose(U, j); t('2.ª copia cobra 3 créditos y cuenta', U.P[p.i].credits === 0 && U.P[p.i].sekN === 2, U.P[p.i].credits + '/' + U.P[p.i].sekN); }
// 3) Luciani: 4 contratos abiertos permitidos (3 el resto); con 5 descarta
for (const [off, n, esperaDescarte] of [['luciani', 4, false], ['luciani', 5, true], ['adler', 3, false], ['adler', 4, true]]) {
  const S = fresh(3, { lee: true }), p = S.P[S.order[S.cur]]; p.off = off; p.contracts = []; const ids = Object.values(S.cdeck).flat().slice(0, n);
  ids.forEach(id => p.contracts.push({ id, done: false })); S.pending = null; S.q = [{ t: 'endturn', pl: p.i }]; const x = S.q.pop(); B.TASK.endturn(S, x);
  t('descarte ' + off + ' con ' + n, !!(S.pending && S.pending.kind === 'discard') === esperaDescarte, S.pending && S.pending.kind); }
// 4) Luciani (Francia, central 3: necesidad -3): con E=3 cumple un contrato de 5 (necesidad 2, sobra 1) y puede cumplir otro de necesidad 4 (=1) -> se ofrece la 2.ª; con otro oficial no
for (const [off, esp] of [['luciani', true], ['adler', false]]) {
  const S = fresh(3, { lee: true }), p = S.P[S.order[S.cur]]; p.off = off; p.co = 'France'; p.built.ph = 3; p.contracts = [{ id: 'b03ec4', done: false }, { id: '6ed2ca', done: false }]; S.nat = [];
  S.pending = null; S.q = [{ t: 'ctr', pl: p.i, E: 3 }]; const x = S.q.pop(); B.TASK.ctr(S, x); const i = S.pending.opts.findIndex(o => o.id === 'b03ec4'); B.choose(S, i);
  let g = 0; while (S.pending && S.pending.kind !== 'ctr' && S.pending.kind !== 'turn' && g++ < 30) B.choose(S, 0);
  t('Luciani 2.º contrato con sobrante exacto 1 (' + off + ')', !!(S.pending && S.pending.kind === 'ctr' && S.pending.opts.some(o => o.id === '6ed2ca')) === esp, S.pending && S.pending.kind); }

// 5) Construcción gratis: coste rojo (3 créditos) solo en Base/Central rojas; Elevación y Conducto gratis; una Base por cuenca; sin presas ocupadas
function freeRun(S, p, s, pick) { S.pending = null; S.q = []; B.TASK.freebuild(S, { pl: p.i, s, note: '' }); const o = S.pending.opts.filter(x => x.loc); const i = S.pending.opts.findIndex(x => x.loc && pick(x)); if (i < 0) return null; B.choose(S, i); return o; }
{ let S = fresh(3), p = S.P[S.order[S.cur]]; p.credits = 5; freeRun(S, p, 'base', x => S.map.dams[x.loc].red); t('Base gratis en casilla roja cuesta 3', p.credits === 2, p.credits);
  S = fresh(3); p = S.P[S.order[S.cur]]; p.credits = 5; freeRun(S, p, 'base', x => !S.map.dams[x.loc].red); t('Base gratis en casilla normal cuesta 0', p.credits === 5, p.credits);
  S = fresh(3); p = S.P[S.order[S.cur]]; p.credits = 5; freeRun(S, p, 'ph', x => S.map.phs[x.loc].red); t('Central gratis en casilla roja cuesta 3', p.credits === 2, p.credits);
  S = fresh(3); p = S.P[S.order[S.cur]]; p.credits = 5; freeRun(S, p, 'base', x => !S.map.dams[x.loc].red); const dm = Object.values(S.map.dams).find(d => d.owner === p.i); p.credits = 5;
  freeRun(S, p, 'elev', x => x.loc === dm.id); t('Elevación gratis sin coste (aunque la presa sea roja)', p.credits === 5, p.credits);
  S = fresh(3); p = S.P[S.order[S.cur]]; p.credits = 5; freeRun(S, p, 'cond', x => true); t('Conducto gratis sin coste', p.credits === 5, p.credits);
  S = fresh(3); p = S.P[S.order[S.cur]]; p.credits = 9; freeRun(S, p, 'base', x => !S.map.dams[x.loc].red); const own = Object.values(S.map.dams).find(d => d.owner === p.i); S.pending = null; S.q = []; B.TASK.freebuild(S, { pl: p.i, s: 'base', note: '' });
  const offered = S.pending.opts.filter(x => x.loc).map(x => S.map.dams[x.loc]); t('Base gratis: ninguna presa con dueño ni en cuenca propia', offered.every(d => d.owner === null && d.basin !== own.basin), offered.length); }

// 6) Franz: al final de ronda la energía se conserva hasta r×6 (r=2: 13 → 12; 9 → 9); sin Franz se reinicia a 0
for (const [off, e0, r, esp] of [['franz', 13, 2, 12], ['franz', 9, 2, 9], ['franz', 12, 2, 12], ['franz', 40, 1, 6], ['adler', 13, 2, 0]]) {
  const S = fresh(3), p = S.P[0]; p.off = off; S.round = r; S.P.forEach(q => { q.energy = 0; }); p.energy = e0; S.pending = null; S.q = []; B.TASK.endround(S, { ok: true });
  t('Franz fin de ronda ' + off + ' E' + e0 + ' r' + r, p.energy === esp, p.energy); }
// 7) Acción de agua: W2 coloca exactamente 2 gotas, W1 exactamente 1 (ni una más)
for (const [drops, now] of [[2, false], [1, true], [3, false]]) {
  const S = fresh(3), p = S.P[S.order[S.cur]]; S.pending = null; S.q = [{ t: 'wm', pl: p.i, left: drops, now, first: true }]; let asked = 0, g = 0;
  while (g++ < 30) { const x = S.q.pop(); if (!x) break; B.TASK[x.t](S, x); if (S.pending) { asked++; const pd = S.pending; S.pending = null; const i = pd.opts.findIndex(o => !o.skip); B.HANDLE[pd.kind](S, pd, pd.opts[i < 0 ? 0 : i]); } }
  t('agua: ' + drops + ' gotas = ' + drops + ' decisiones', asked === drops, asked); }
console.log('directed2_test: ' + ok + ' ok, ' + bad + ' fallos'); process.exit(bad ? 1 : 0);
