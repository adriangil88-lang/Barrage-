/* Barrage: The Nile Affair — mapa del Nilo (2-4 jugadores), Irrigación (acción, losetas, puntuación), contratos/bonus/objetivo Nile. */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE, DATA } = B; const ask = B.ask;
/* ---------- mapa (leído de la imagen 2efd6437) ---------- */
const bs = (...r) => r.map(x => ({ red: !!x }));
const M = { areas: DATA.map.areas, basins: {}, headstreams: { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'M4' }, hsExtra: { HS2: 2 }, river: {}, conduits: {} };
for (let i = 1; i <= 4; i++) M.basins['M' + i] = { area: 'M', bases: bs(1, 0), ph: [] };
for (let i = 1; i <= 3; i++) M.basins['H' + i] = { area: 'H', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.P1 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0) }; M.basins.P2 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0, 0) }; M.basins.P3 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.B1 = { area: 'B', bases: [], ph: bs(1, 0, 0) }; M.basins.B2 = { area: 'B', bases: [], ph: bs(1, 1, 0, 1) };
Object.assign(M.river, { M1: 'H1', M2: 'H2', M3: 'H3', M4: 'H3', H1: 'P1', H2: 'P2', H3: 'P3', P1: 'B1', P2: 'B1', P3: 'B2', B1: null, B2: null });
const C = (id, from, to, v) => { M.conduits[id] = { from, to, v }; };
C('M1L', 'M1', 'P1', 3); C('M1R', 'M1', 'H2', 4); C('M2L', 'M2', 'H1', 2); C('M2R', 'M2', 'H3', 3); C('M3L', 'M3', 'P2', 4); C('M3R', 'M3', 'H2', 3); C('M4L', 'M4', 'H3', 3); C('M4R', 'M4', 'P3', 5);
C('H1L', 'H1', 'B1', 5); C('H1R', 'H1', 'P1', 4); C('H2L', 'H2', 'H1', 3); C('H2R', 'H2', 'P3', 2); C('H3L', 'H3', 'P2', 3); C('H3R', 'H3', 'B2', 4);
C('P1L', 'P1', 'B1', 3); C('P1R', 'P1', 'B2', 2); C('P2L', 'P2', 'P1', 2); C('P2R', 'P2', 'B2', 1); C('P3L', 'P3', 'B1', 1); C('P3R', 'P3', 'B2', 3);
DATA.maps = DATA.maps || { base: DATA.map }; DATA.maps.nile = M;
const hn = DATA.headstreams.nile; if (!hn.find(h => h.id === 'de91b3')) hn.push({ id: 'de91b3', w: [0, 0, 2, 2] });
const IRR = { M: ['M2', 'M3'], H: ['H1', 'H2'], P: ['P2', 'P3'] };
const ANAME = { M: 'Montañas', H: 'Colinas', P: 'Llanuras' };
const BUILD_AREAS = { P: ['P', 'B'], H: ['P', 'H', 'B'], M: ['M', 'H', 'P', 'B'] };
const on = (S) => S.opts.map === 'nile';
/* ---------- losetas de irrigación: [Llanuras, Colinas, Montañas] ---------- */
const PTS = { P: [1, 2, 1, 1, 1, 1, 1, 2], H: [1, 2, 2, 1, 1, 1, 1, 2], M: [1, 2, 2, 2, 1, 1, 1, 2] };
const TXT = (ty, k) => {
  const i = { P: 0, H: 1, M: 2 }[ty];
  return [
    ['Recibir 2 excavadoras', 'Recibir 1 excavadora y 1 hormigonera', 'Recibir 2 hormigoneras'][i],
    ['Recibir 3 créditos', 'Recibir 4 créditos', 'Recibir 5 créditos'][i],
    ['Colocar 2 gotas (fluyen de inmediato)', 'Colocar 2 gotas (fluyen de inmediato)', 'Colocar 3 gotas (fluyen de inmediato)'][i],
    ['Girar la rueda 1 segmento', 'Girar la rueda 2 segmentos', 'Girar la rueda 2 segmentos'][i],
    ['Cumplir un contrato de tu reserva de ≤4 energía (sin producir)', 'Cumplir un contrato de tu reserva de ≤6 energía (sin producir)', 'Cumplir un contrato de tu reserva de ≤8 energía (sin producir)'][i],
    ['Producción +0', 'Producción +1', 'Producción +2'][i],
    ['Construcción sin ingenieros (solo Llanuras)', 'Construcción sin ingenieros (Llanuras o Colinas)', 'Construcción sin ingenieros (Montañas, Colinas o Llanuras)'][i],
    ['Mover energía 3 (no sirve para contratos)', 'Mover energía 4 (no sirve para contratos)', 'Mover energía 5 (no sirve para contratos)'][i],
  ][k];
};
const tname = (ty, k) => ANAME[ty] + ' · ' + TXT(ty, k) + ' [' + PTS[ty][k] + ' pto riego]';
B.irrName = tname;
const ensure = (p) => { if (!p.irr) { p.irr = []; p.irrSc = []; p.irrBonus = 0; } return p; };
function setupNile(S) {
  if (!on(S)) return;
  S.irr = { areas: {}, sc: [1, 2, 3, 4, 5].map(r => ({ r, mal: r <= 2 ? -1 : r <= 4 ? -2 : 0 })), disc: [] };
  for (const a of ['M', 'H', 'P']) { const k = B.shuffle(S, [0, 1, 2, 3, 4, 5, 6, 7]); S.irr.areas[a] = { piles: [[k[0], k[1]], [k[2], k[3]], [k[4], k[5]], [k[6], k[7]]] }; }
  S.tser = 0;
}
RULES.setups = RULES.setups || []; RULES.setups.push(setupNile);
const vis = (S, a) => S.irr.areas[a].piles.map((pl, i) => pl.length ? { a, pile: i, k: pl[pl.length - 1] } : null).filter(Boolean);
const visibleVP = (S) => ['M', 'H', 'P'].reduce((n, a) => n + S.irr.areas[a].piles.filter(pl => !pl.length).length, 0);
function takeTile(S, p, a, pile) { ensure(p); const k = S.irr.areas[a].piles[pile].pop(); p.irr.push({ ty: a, k, on: true }); B.log(S, p.co + ' toma loseta de irrigación (' + ANAME[a] + ')'); }
/* ---------- filas de acción de riego ---------- */
const rows = DATA.mgmt.rows;
for (const a of ['M', 'H', 'P']) if (!rows.find(r => r.id === 'IR-' + a)) rows.push({ id: 'IR-' + a, sec: 'irrigation', onlyMap: 'nile', act: { type: 'irrig', area: a }, L: { eng: 1 }, R: { eng: 1, fee: 3 } });
const myDams = (S, p, a) => Object.values(S.map.dams).filter(d => d.owner === p.i && IRR[a].includes(d.basin) && d.water >= 1);
const prevFeas = RULES.rowFeasible;
RULES.rowFeasible = (S, p, r) => {
  if (r.act.type === 'irrig') { const a = r.act.area; return !!(S.irr && vis(S, a).length && myDams(S, p, a).length); }
  return prevFeas ? prevFeas(S, p, r) : true;
};
const prevMg = RULES.mgmt;
RULES.mgmt = (S, p, a, r, o) => { if (a.type === 'irrig') { S.q.push({ t: 'irr', pl: p.i, a: a.area }); return; } if (prevMg) return prevMg(S, p, a, r, o); throw new Error('mg ' + a.type); };
TASK.irr = (S, t) => {
  const p = S.P[t.pl], ds = myDams(S, p, t.a);
  if (!ds.length || !vis(S, t.a).length) return;
  if (ds.length === 1) { HANDLE.irrd(S, { pl: t.pl, a: t.a }, { dam: ds[0].id }); return; }
  ask(S, t.pl, 'irrd', ds.map(d => ({ dam: d.id, txt: 'Quitar 1 gota de tu presa ' + d.id + ' (' + d.water + ' gotas)' })), { a: t.a });
};
HANDLE.irrd = (S, pd, o) => {
  const d = S.map.dams[o.dam]; d.water--; const p = S.P[pd.pl];
  const v = vis(S, pd.a);
  if (v.length === 1) { takeTile(S, p, pd.a, v[0].pile); return; }
  ask(S, pd.pl, 'irrt', v.map(x => ({ pile: x.pile, txt: tname(x.a, x.k) })), { a: pd.a });
};
HANDLE.irrt = (S, pd, o) => { takeTile(S, S.P[pd.pl], pd.a, o.pile); };
/* ---------- activar una loseta (acción adicional, 1 por turno, antes o después de la acción principal) ---------- */
function tileOk(S, p, t) {
  const k = t.k;
  if (k === 4) { const N = [4, 6, 8][{ P: 0, H: 1, M: 2 }[t.ty]]; return p.contracts.some(c => !c.done && B.needOf(S, p, B.contractById(c.id)) <= N); }
  if (k === 5) return B.canProduce(S, p, { P: 0, H: 1, M: 2 }[t.ty], null, false);
  if (k === 6) return B.freeBuildOptions(S, p, BUILD_AREAS[t.ty]).length > 0;
  return true;
}
function pushEffect(S, p, t) {
  const i = { P: 0, H: 1, M: 2 }[t.ty], k = t.k;
  switch (k) {
    case 0: S.q.push({ t: 'fx', pl: p.i, i: 0, list: [[{ t: 'exc', n: 2 }], [{ t: 'exc', n: 1 }, { t: 'mix', n: 1 }], [{ t: 'mix', n: 2 }]][i] }); break;
    case 1: S.q.push({ t: 'fx', pl: p.i, i: 0, list: [{ t: 'c', n: [3, 4, 5][i] }] }); break;
    case 2: S.q.push({ t: 'fx', pl: p.i, i: 0, list: [{ t: 'now', n: [2, 2, 3][i] }] }); break;
    case 3: S.q.push({ t: 'fx', pl: p.i, i: 0, list: [{ t: 'rot', n: [1, 2, 2][i] }] }); break;
    case 4: S.q.push({ t: 'ctr', pl: p.i, E: [4, 6, 8][i], noNat: true }); break;
    case 5: S.q.push({ t: 'prod', pl: p.i, bonus: i }); break;
    case 6: S.q.push({ t: 'irrb', pl: p.i, areas: BUILD_AREAS[t.ty] }); break;
    case 7: S.q.push({ t: 'fx', pl: p.i, i: 0, list: [{ t: 'e', n: [3, 4, 5][i] }] }); break;
  }
}
TASK.irrb = (S, t) => {
  const p = S.P[t.pl]; const o = B.freeBuildOptions(S, p, t.areas);
  if (o.length) ask(S, t.pl, 'irrbuild', o, {});
};
HANDLE.irrbuild = (S, pd, o) => { B.startBuild(S, S.P[pd.pl], o); };
const activeTiles = (S, p) => (p.irr || []).map((t, ix) => ({ t, ix })).filter(x => x.t.on && tileOk(S, p, x.t));
const prevTE = RULES.turnExtra;
RULES.turnExtra = (S, p, o) => {
  if (prevTE) prevTE(S, p, o);
  if (!on(S) || !p.irr || p.irrT === S.tser) return;
  for (const x of activeTiles(S, p)) o.push({ a: 'irrx', ix: x.ix, txt: 'Activar loseta de irrigación (antes de la acción): ' + tname(x.t.ty, x.t.k), free: true });
};
const prevTH = RULES.turnHandle;
RULES.turnHandle = (S, p, o) => {
  if (o.a === 'irrx') { const t = p.irr[o.ix]; t.on = false; p.irrT = S.tser; S.q.push({ t: 'turn' }); pushEffect(S, p, t); return true; }
  return prevTH ? prevTH(S, p, o) : false;
};
const baseEnd = TASK.endturn;
TASK.endturn = (S, t) => {
  if (on(S)) {
    const p = S.P[t.pl];
    if (p.irr && p.irrT !== S.tser && !t.irrAsk) {
      const l = activeTiles(S, p);
      if (l.length) { t.irrAsk = true; p.irrT = S.tser; S.q.push(t); ask(S, t.pl, 'irrpost', l.map(x => ({ ix: x.ix, txt: 'Activar loseta de irrigación (tras la acción): ' + tname(x.t.ty, x.t.k) })).concat([{ skip: true, txt: 'No activar ninguna' }]), {}); return; }
    }
  }
  baseEnd(S, t);
  const top = S.q[S.q.length - 1];
  if (!(top && top.t === 'endturn' && top.pl === t.pl)) S.tser = (S.tser || 0) + 1;
};
HANDLE.irrpost = (S, pd, o) => {
  const p = S.P[pd.pl]; S.q.push({ t: 'endturn', pl: pd.pl, irrAsk: true });
  if (o.skip) return; const t = p.irr[o.ix]; t.on = false; pushEffect(S, p, t);
};
const baseTurn = TASK.turn;
TASK.turn = (S, t) => { baseTurn(S, t); if (on(S)) { const p = S.P[S.order[S.cur]]; if (p && p.passed) S.tser = (S.tser || 0) + 1; } };
/* ---------- puntuación de irrigación (tras la fase de puntuación) ---------- */
const irrCount = (S, p) => ensure(p).irr.reduce((n, t) => n + PTS[t.ty][t.k], 0) + p.irrSc.reduce((n, s) => n + s.mal, 0) + (p.irrBonus || 0);
RULES.afterScoring = ((prev) => (S) => { if (prev) prev(S); if (on(S)) S.q.push({ t: 'irrscore' }); })(RULES.afterScoring);
TASK.irrscore = (S, t) => {
  const P = S.P, V = visibleVP(S), r = S.round;
  const val = P.map(p => ({ p, v: irrCount(S, p) }));
  const mx = Math.max(...val.map(x => x.v)), mn = Math.min(...val.map(x => x.v));
  const hum = (S.opts.humans || [])[0];
  const lines = val.map(x => x.p.co + ': ' + x.v).join(' · ');
  if (hum !== undefined && B.inform(S, t, hum, 'Puntuación de irrigación (ronda ' + r + '). Puntos de riego → ' + lines + '. PV visibles en el mapa: ' + V + '.')) return;
  B.log(S, 'Irrigación ronda ' + r + ': ' + lines + ' (PV visibles ' + V + ')');
  if (mx === mn) { S.irr.disc.push(S.irr.sc[r - 1]); return; }
  const tops = val.filter(x => x.v === mx);
  const half = Math.floor(V / 2);
  if (tops.length === 1) {
    const w = tops[0].p; w.vp += 3 + V; w.irrSc.push(S.irr.sc[r - 1]);
    const rest = val.filter(x => x.v < mx); const m2 = Math.max(...rest.map(x => x.v));
    for (const x of rest) if (x.v === m2) x.p.vp += half;
  } else { for (const x of tops) x.p.vp += half; S.irr.disc.push(S.irr.sc[r - 1]); }
  for (const x of val) if (x.v === mn) x.p.vp -= 2;
};
/* ---------- contratos Nile, bonus y objetivo ---------- */
const setFx = (id, a, vp) => { const c = DATA.contracts.find(x => x.id === id); if (c) c.fx = [{ t: 'irrTake', a, vp }]; };
setFx('3bca58', ['P'], 3); setFx('63f9c8', ['P', 'H'], 5); setFx('32db4f', ['M', 'H', 'P'], 7);
const prevFx = RULES.fx;
RULES.fx = (S, t, f) => {
  if (f.t === 'irrTake') {
    t.i++; S.q.push(t); const p = S.P[t.pl]; const o = [];
    for (const a of f.a) for (const x of vis(S, a)) o.push({ a, pile: x.pile, txt: 'Tomar gratis: ' + tname(a, x.k) });
    o.push({ vp: f.vp, txt: 'Recibir ' + f.vp + ' PV' });
    ask(S, t.pl, 'irrfree', o, {}); return true;
  }
  return prevFx ? prevFx(S, t, f) : false;
};
HANDLE.irrfree = (S, pd, o) => { const p = S.P[pd.pl]; if (o.vp) p.vp += o.vp; else takeTile(S, p, o.a, o.pile); };
const prevOV = RULES.objValue;
RULES.objValue = (S, p, id) => {
  if (id === '1b9220') { let n = 0; for (const d of Object.values(S.map.dams)) if (d.owner === p.i && ['M2', 'M3', 'H1', 'H2', 'P2', 'P3'].includes(d.basin)) n += 1 + d.elev; return n; }
  return prevOV ? prevOV(S, p, id) : 0;
};
const prevBV = RULES.bonusValue;
RULES.bonusValue = (S, p, id) => id === '3986fd' ? 2 * (p.irr || []).length : (prevBV ? prevBV(S, p, id) : 0);

/* ---------- Nile + Leeghwater: Estación de Bombeo (edificio privado) y 3 obras externas ---------- */
B.PB.nilepump = { name: 'Pump Station', only: 'nile', cE: 1, cM: 3, vp: 4, L: 1, R: 1, fee: 3, cost: 0, act: 'pump' };
const NEXT = [{ id: 'nile-e1', only: 'nile', tier: 'A', exc: 2, mix: 0, fx: [{ t: 'now', n: 2 }, { t: 'nlPerm' }] }, { id: 'nile-e2', only: 'nile', tier: 'B', exc: 2, mix: 2, fx: [{ t: 'nlFlip' }, { t: 'e', n: 4 }] }, { id: 'nile-e3', only: 'nile', tier: 'C', exc: 2, mix: 3, fx: [{ t: 'nlVis' }] }];
for (const e of NEXT) if (!B.EXT.find(x => x.id === e.id)) B.EXT.push(e);
RULES.setups.push((S) => { if (on(S)) B.addExtSet(S, NEXT.map(e => e.id)); });
const pumpOpts = (S, p) => Object.values(S.map.dams).filter(d => d.owner === p.i && d.water >= 1).map(d => { const a = Object.keys(IRR).find(k => IRR[k].includes(d.basin)); return a && vis(S, a).length ? { dam: d.id, a, txt: 'Quitar 1 gota de tu presa ' + d.id + ' (' + d.water + ') → riego ' + ANAME[a] } : null; }).filter(Boolean);
const prevPF = RULES.pbFeasible;
RULES.pbFeasible = (S, p, d, cr) => d.act === 'pump' ? pumpOpts(S, p).length > 0 : (prevPF ? prevPF(S, p, d, cr) : true);
const basePb = TASK.pbact;
TASK.pbact = (S, t) => { const d = B.PB[S.pb[t.ix].id]; if (d.act === 'pump') { S.q.push({ t: 'pump', pl: t.pl, first: true }); return; } basePb(S, t); };
TASK.pump = (S, t) => {
  const p = S.P[t.pl]; let o = pumpOpts(S, p);
  if (t.dam) o = o.filter(x => x.dam === t.dam);
  if (!o.length) return;
  if (!t.first) o.push({ skip: true, txt: 'No realizar la segunda acción de riego' });
  if (o.length === 1 && t.first) { HANDLE.pumpd(S, { pl: t.pl, first: true }, o[0]); return; }
  ask(S, t.pl, 'pumpd', o, { first: !!t.first });
};
HANDLE.pumpd = (S, pd, o) => {
  if (o.skip) return;
  const d = S.map.dams[o.dam]; if (pd.first) S.q.push({ t: 'pump', pl: pd.pl, dam: d.id }); /* máx. 2 acciones de riego: la 2.ª solo desde la misma presa */
  HANDLE.irrd(S, { pl: pd.pl, a: o.a }, { dam: d.id });
};
RULES.fx = ((prev) => (S, t, f) => {
  if (f.t === 'nlPerm') { t.i++; S.q.push(t); ensure(S.P[t.pl]).irrBonus = (S.P[t.pl].irrBonus || 0) + 2; B.log(S, S.P[t.pl].co + ': +2 permanente a los puntos de riego'); return true; }
  if (f.t === 'nlFlip') { t.i++; S.q.push(t); S.q.push({ t: 'nlflip', pl: t.pl, left: 2 }); return true; }
  if (f.t === 'nlVis') { t.i++; S.q.push(t); S.P[t.pl].vp += 3 + visibleVP(S); return true; }
  return prev ? prev(S, t, f) : false;
})(RULES.fx);
TASK.nlflip = (S, t) => {
  const p = ensure(S.P[t.pl]); if (t.left <= 0) return;
  const o = p.irr.map((x, ix) => ({ ix, txt: 'Girar de nuevo: ' + tname(x.ty, x.k) })).filter(x => !p.irr[x.ix].on);
  if (!o.length) return; t.left--; S.q.push(t); o.push({ skip: true, txt: 'No girar más' });
  ask(S, t.pl, 'nlflip', o, {});
};
HANDLE.nlflip = (S, pd, o) => { if (o.skip) { const top = S.q[S.q.length - 1]; if (top && top.t === 'nlflip') S.q.pop(); return; } S.P[pd.pl].irr[o.ix].on = true; };
})(typeof window !== 'undefined' ? window : globalThis);
