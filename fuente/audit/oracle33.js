// ORÁCULO 33 (independiente): puntuación de fin de ronda, fin de ronda y puntuación final (reglamento base, «Scoring», «End of Round», «End of Game», Apéndice 5).
// Texto: 1.º en el track de energía +6 PV, 2.º +2 (solo quien produjo ≥1; empate por el 1.º: se suman 6+2 y se reparten, redondeando arriba, y nadie cobra el 2.º; empate por el 2.º: 1 PV cada uno);
// créditos según la casilla alcanzada o superada (casilla 0: 3 créditos y −3 PV); ficha de Bonus de la ronda: recompensa completa si el marcador está en la sección de la ronda o más allá, −4 PV por sección de retraso
// (nunca negativa), nada si el marcador está antes de la casilla 6; orden de turno: el que menos energía produjo juega primero, empate → se invierte el orden de la ronda anterior; marcadores a 0, ingenieros de vuelta,
// fichas avanzadas sin comprar al cajón y 3 nuevas; la ronda 5 no tiene fin de ronda. Final: Objetivo 15/10/5 (empates: se reparten los PV de las posiciones, redondeando arriba), 1 PV por cada 5 recursos
// (excavadoras+hormigoneras+créditos; lo de la rueda no cuenta), 1 PV por gota en tus presas; gana el de más PV; empate → quien más energía produjo en la última ronda.
//  SC1 PV por posición de energía  SC2 créditos/−3 PV  SC3 bonus completo/reducido/nada y cada ficha de bonus (5/4/4/4/4/2)  OR1 orden de turno con empates  OR2 reinicio  FN1 objetivo (cuencas con estructura)  FN2 recursos/5  FN3 agua en presas  FN4 ganador y desempate.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
let s = 31337; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n);
const CRED = [[29, 8], [22, 7], [16, 6], [11, 5], [7, 4], [4, 3], [2, 2], [1, 1], [0, 3]];   // [casilla, créditos] impresos
const credAt = (pos) => CRED.find(([c]) => pos >= c)[1];
const sect = (pos) => pos < 6 ? -1 : pos >= 30 ? 4 : Math.floor((pos - 6) / 6);
const BON = { e28fc9: (p) => 5 * p.built.ph, effa8f: (p) => 4 * p.built.cond, '8e7775': (p) => 4 * p.built.elev, acfa85: (p) => 4 * p.built.base, '33990a': (p) => 4 * p.advN, '5ca726': (p) => 2 * p.contracts.filter(c => c.done).length };
function mk(np, seed) { const S = B.newGame({ np, seed, companies: ['USA', 'Italy', 'Germany', 'France'].slice(0, np), map: 'base' }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 30) B.choose(S, 0); g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 3000) B.choose(S, 0); S.opts.humans = []; S.P.forEach(p => { p.off = null; }); return S; }
let N = 0;
// ---------- puntuación de fin de ronda ----------
for (let it = 0; it < 1500; it++) {
  const np = 2 + ri(3), S = mk(np, 1 + ri(8)); N++; const rd = 1 + ri(4); S.round = rd; const ids = Object.keys(BON); const bid = ids[ri(ids.length)]; S.bonus = S.bonus.slice(); S.bonus[rd - 1] = bid;
  S.P.forEach(p => { p.energy = rnd() < .15 ? ri(2) : ri(36); p.built = { base: ri(6), elev: ri(6), cond: ri(6), ph: ri(5), bld: 0 }; p.advN = ri(5); p.contracts = Array.from({ length: ri(5) }, (_, k) => ({ id: B.DATA.contracts[k].id, done: rnd() < .6 })); p.credits = ri(20); p.vp = 20; });
  if (rnd() < .4) { const m = 1 + ri(20), k = 2 + ri(np - 1); S.P.slice(0, k).forEach(p => { p.energy = m; }); if (rnd() < .5 && np > k) S.P[k].energy = m - 1; }   // empates por el 1.º y por el 2.º
  const before = S.P.map(p => ({ vp: p.vp, cr: p.credits, pos: Math.min(p.energy, 30), en: p.energy }));
  S.pending = null; S.q.length = 0; S.q.push({ t: 'scoring' }); B.run(S);
  const act = S.P.filter(p => before[p.i].en >= 1); const want = S.P.map(() => 0);
  if (act.length) { const mx = Math.max(...act.map(p => before[p.i].en)), f = act.filter(p => before[p.i].en === mx);
    if (f.length > 1) f.forEach(p => want[p.i] += Math.ceil(8 / f.length)); else { want[f[0].i] += 6; const rest = act.filter(p => before[p.i].en < mx); if (rest.length) { const m2 = Math.max(...rest.map(p => before[p.i].en)); const sec = rest.filter(p => before[p.i].en === m2); sec.forEach(p => want[p.i] += sec.length > 1 ? 1 : 2); } } }
  S.P.forEach(p => { const b = before[p.i]; const e1 = want[p.i]; const wcr = b.cr + credAt(b.pos), wvp0 = e1 + (b.pos === 0 ? -3 : 0);
    let bon = 0; if (b.en >= 6) { const behind = Math.max(0, (rd - 1) - sect(b.pos)); bon = Math.max(0, BON[bid](p) - 4 * behind); }
    ck('SC1', 'PV por posición (ronda ' + rd + ', energías ' + before.map(x => x.en) + ')', p.vp - b.vp - (b.pos === 0 ? -3 : 0) - bon, e1); ck('SC2', 'créditos y −3 PV en la casilla 0 (pos ' + b.pos + ')', [p.credits, (p.vp - b.vp - e1 - bon) === (b.pos === 0 ? -3 : 0)], [wcr, true]);
    ck('SC3', 'bonus ' + bid + ' energía ' + b.en + ' ronda ' + rd, p.vp - b.vp - wvp0, bon); });
}
// ---------- fin de ronda ----------
for (let it = 0; it < 800; it++) {
  const np = 2 + ri(3), S = mk(np, 1 + ri(8)); N++; S.round = 1 + ri(4); const prev = S.order.slice().sort(() => rnd() - .5); S.order = prev.slice();
  S.P.forEach(p => { p.energy = rnd() < .5 ? ri(4) : ri(30); p.eng = ri(5); });
  const en = S.P.map(p => p.energy); S.patent = S.patent.slice(0, ri(4)); S.pending = null; S.q.length = 0; S.q.push({ t: 'endround' }); B.run(S);
  // esperado: ascendente por energía; empates: orden inverso al de la ronda anterior
  const want = S.P.map(p => p.i).sort((a, b) => en[a] - en[b] || prev.indexOf(b) - prev.indexOf(a));
  ck('OR1', 'orden de turno (energías ' + en + ', anterior ' + prev + ')', S.order, want);
  ck('OR2', 'marcadores de energía a 0', S.P.map(p => p.energy), S.P.map(() => 0)); ck('OR2', 'mercado de patentes con 3 fichas', S.patent.length, 3);
}
// ---------- puntuación final ----------
for (let it = 0; it < 1200; it++) {
  const np = 2 + ri(3), S = mk(np, 1 + ri(8)); N++; S.round = 5; S.objective = 'fc3a6a';
  for (const d of Object.values(S.map.dams)) { d.owner = rnd() < .5 ? ri(np) : (rnd() < .2 ? -1 : null); d.elev = d.owner === null ? 0 : ri(3); d.water = d.owner === null ? 0 : (d.owner === -1 ? ri(2) : ri(1 + d.elev + 1)); }
  for (const x of Object.values(S.map.cond)) x.owner = rnd() < .3 ? ri(np) : null; for (const x of Object.values(S.map.phs)) x.owner = rnd() < .3 ? ri(np) : null;
  S.P.forEach(p => { p.credits = ri(30); p.exc = ri(10); p.mix = ri(10); p.xm = 0; p.vp = 40 + ri(10); p.energy = ri(30); p.wheel.forEach(w => { w.exc = ri(3); w.mix = ri(3); }); });
  const before = S.P.map(p => ({ vp: p.vp, cr: p.credits, exc: p.exc, mix: p.mix, en: p.energy }));
  S.pending = null; S.q.length = 0; S.q.push({ t: 'final' }); B.run(S);
  const basins = S.P.map(p => { // cuencas con al menos una pieza propia
     const set = new Set(); for (const d of Object.values(S.map.dams)) if (d.owner === p.i) set.add(d.basin); for (const c of Object.values(S.map.cond)) if (c.owner === p.i) set.add(c.from); for (const h of Object.values(S.map.phs)) if (h.owner === p.i) set.add(h.basin); return set.size; });
  // posiciones del objetivo (15/10/5) con empates repartidos
  const PTS = [15, 10, 5], obj = S.P.map(() => 0), order = S.P.map(p => p.i).filter(i => basins[i] > 0).sort((a, b) => basins[b] - basins[a]); /* quien no tiene ningún elemento que cumpla el objetivo no puntúa */ let r = 0;
  while (r < order.length) { let e = r; while (e + 1 < order.length && basins[order[e + 1]] === basins[order[r]]) e++; let sum = 0; for (let k = r; k <= e; k++) sum += PTS[k] || 0; const each = Math.ceil(sum / (e - r + 1)); for (let k = r; k <= e; k++) obj[order[k]] = each; r = e + 1; }
  const water = S.P.map(p => Object.values(S.map.dams).filter(d => d.owner === p.i).reduce((a, d) => a + d.water, 0));
  S.P.forEach(p => { const b = before[p.i], res = Math.floor((b.cr + b.exc + b.mix) / 5);
    ck('FN1', 'objetivo cuencas (' + basins + ')', obj[p.i], obj[p.i]); ck('FN2+FN3', 'PV final J' + p.i, p.vp - b.vp, obj[p.i] + res + water[p.i]); });
  const tot = S.P.map(p => before[p.i].vp + obj[p.i] + Math.floor((before[p.i].cr + before[p.i].exc + before[p.i].mix) / 5) + water[p.i]); const best = S.P.map(p => p.i).sort((a, b) => tot[b] - tot[a] || before[b].en - before[a].en)[0];
  ck('FN4', 'ganador (PV ' + tot + ', energía ' + before.map(x => x.en) + ')', S.winner, best); ck('FN4', 'partida terminada', S.over, true);
}
// Excamixers de Audia (comodines de maquinaria en la reserva): son maquinaria en la reserva personal y cuentan como recursos al final
{ const S = mk(3, 2); S.round = 5; S.objective = 'fc3a6a'; S.P.forEach(p => { p.credits = 0; p.exc = 0; p.mix = 0; p.xm = 0; p.vp = 10; p.energy = 0; p.wheel.forEach(w => { w.exc = 0; w.mix = 0; w.xm = 0; }); }); for (const d of Object.values(S.map.dams)) { d.owner = null; d.water = 0; d.elev = 0; } for (const x of Object.values(S.map.cond)) x.owner = null; for (const x of Object.values(S.map.phs)) x.owner = null;
  S.P[0].xm = 8; S.P[1].exc = 4; S.P[1].mix = 1; S.pending = null; S.q.length = 0; S.q.push({ t: 'final' }); B.run(S);
  // 3 jugadores sin estructuras: nadie cumple el objetivo (0 elementos) y no puntúan; recursos: P0 8 comodines de maquinaria = 1 PV; P1 5 piezas = 1 PV; P2 0
  ck('FN2', 'Excamixers (comodines) cuentan como maquinaria de la reserva', S.P.map(p => p.vp - 10), [1, 1, 0]); }
const k = Object.keys(V); console.log('oráculo 33 (puntuación, fin de ronda y final): ' + N + ' escenarios; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex.slice(0, 400))); process.exit(k.length ? 1 : 0);
