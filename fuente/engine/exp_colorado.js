/* Barrage: The Colorado Connection — mapa Colorado (2-4J), Puentes, Asentamientos productivos, contratos/bonus/objetivo Colorado. */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE, DATA } = B; const ask = B.ask; const addEnergy = B.addEnergy || ((S, p, n) => { p.energy += n; });
/* ---------- mapa (leído de la imagen eb1af2dd; ph de H/P/B y conductos trazados sobre el tablero) ---------- */
const bs = (...r) => r.map(x => ({ red: !!x }));
const M = { areas: DATA.map.areas, basins: {}, headstreams: { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'M4' }, river: {}, conduits: {} };
for (let i = 1; i <= 4; i++) M.basins['M' + i] = { area: 'M', bases: bs(1, 0), ph: [] };
for (let i = 1; i <= 3; i++) M.basins['H' + i] = { area: 'H', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.P1 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0, 0) }; M.basins.P2 = { area: 'P', bases: bs(1, 0), ph: bs(1, 1, 0) }; M.basins.P3 = { area: 'P', bases: bs(1, 0), ph: bs(1, 1, 0) };
M.basins.B1 = { area: 'B', bases: [], ph: bs(1, 1, 0) }; M.basins.B2 = { area: 'B', bases: [], ph: bs(1, 0, 0) }; M.basins.B3 = { area: 'B', bases: [], ph: bs(1, 1, 0) };
Object.assign(M.river, { M1: 'H1', M2: 'H2', M3: 'H3', M4: 'H3', H1: 'P1', H2: 'P2', H3: 'P3', P1: 'B1', P2: 'B2', P3: 'B3', B1: null, B2: null, B3: null });
const C = (id, from, to, v) => { M.conduits[id] = { from, to, v }; };
C('M1L', 'M1', 'H1', 2); C('M1R', 'M1', 'H2', 4); C('M2L', 'M2', 'H1', 3); C('M2R', 'M2', 'H3', 5); C('M3L', 'M3', 'H1', 4); C('M3R', 'M3', 'H2', 3); C('M4L', 'M4', 'H3', 3); C('M4R', 'M4', 'P3', 5);
C('H1L', 'H1', 'B1', 5); C('H1R', 'H1', 'P2', 4); C('H2L', 'H2', 'P1', 3); C('H2R', 'H2', 'P3', 2); C('H3L', 'H3', 'P2', 3); C('H3R', 'H3', 'B2', 4);
C('P1L', 'P1', 'B1', 3); C('P1R', 'P1', 'B2', 1); C('P2L', 'P2', 'P1', 2); C('P2R', 'P2', 'B3', 3); C('P3L', 'P3', 'B2', 2); C('P3R', 'P3', 'B3', 1);
DATA.maps = DATA.maps || { base: DATA.map }; DATA.maps.colorado = M;
const on = (S) => S.opts.map === 'colorado';
const AN = { M: 'Montañas', H: 'Colinas', P: 'Llanuras' };
/* orden de cuencas cruzadas desde la Obra (M y P de izq. a der.; H de der. a izq.) */
const CROSS = { M: ['M1', 'M2', 'M3', 'M4'], H: ['H3', 'H2', 'H1'], P: ['P1', 'P2', 'P3'] };
/* espacios de asentamiento: id, área, posición k (nº de cuencas), letra, ingenieros */
const SPACES = [
  ['M', 1, 'A', 1], ['M', 2, 'B', 1], ['M', 3, 'C', 2], ['M', 4, 'C', 1],
  ['H', 1, 'A', 1], ['H', 2, 'B', 2], ['H', 3, 'C', 2],
  ['P', 1, 'A', 2], ['P', 2, 'B', 2], ['P', 3, 'C', 2]].map(([a, k, L, e]) => ({ id: 'ST-' + a + k, area: a, k, L, eng: e }));
/* ---------- textos de losetas ---------- */
const BRT = ['Girar la rueda 2 segmentos', 'Mover 5 de energía', 'Recibir 5 créditos', 'Colocar hasta 3 gotas (no fluyen)', 'Colocar hasta 2 gotas que fluyen de inmediato', 'Tomar 2 contratos privados disponibles', 'Recibir 2 excavadoras', 'Recibir 3 PV', 'Recibir 1 hormigonera y 2 créditos', 'Activar una producción (bonus 0)'];
const STT = {
  A: ['Girar la rueda 2 segmentos', 'Recibir 2 excavadoras', 'Recibir 5 créditos', 'Mover 5 de energía', 'Recuperar 1 maquinaria de cada segmento de la rueda', 'Repetir el efecto de uno de tus Puentes', 'Cumplir 1 contrato privado verde (sin energía)', 'Colocar hasta 2 gotas que fluyen de inmediato'],
  B: ['Recibir 2 maquinarias a elegir', 'Acción de construcción sin ingenieros', '1 gota en cada una de tus presas que pueda contenerla', 'Mover X de energía (X = suma de valores de tus conductos)', 'Recibir 2X créditos (X = gotas en tus presas)', '1 PV por contrato cumplido', 'Cumplir 1 contrato privado amarillo (sin energía)', 'Mover 3 de energía por central construida (sirve para contratos)'],
  C: ['1 PV por cada 2 créditos', 'Recibir 3 maquinarias a elegir', 'Acción de producción +3', 'Construir gratis un conducto de valor ≤4', '1 PV por cada 2 maquinarias de tu reserva personal', '3 PV por cada Puente construido', 'Cumplir 1 contrato privado rojo (sin energía)', '2 PV por sección de la pista de energía alcanzada'],
};
B.colName = { br: (k) => BRT[k], st: (L, k) => STT[L][k] };
B.colSetFx = (...a) => setFx(...a);
const ensure = (p) => { if (!p.br) p.br = []; return p; };
function setup(S) {
  if (!on(S)) return;
  const k = B.shuffle(S, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  S.col = { br: { M: k.slice(0, 4), H: k.slice(4, 7), P: k.slice(7, 10) }, brN: { M: 4, H: 3, P: 3 }, st: {} };
  const pool = {}; for (const L of ['A', 'B', 'C']) pool[L] = B.shuffle(S, [0, 1, 2, 3, 4, 5, 6, 7]);
  for (const sp of SPACES) S.col.st[sp.id] = pool[sp.L].pop();
}
RULES.setups = RULES.setups || []; RULES.setups.push(setup);
/* ---------- filas de acción ---------- */
const rows = DATA.mgmt.rows;
for (const a of ['M', 'H', 'P']) if (!rows.find(r => r.id === 'BR-' + a)) rows.push({ id: 'BR-' + a, sec: 'colorado', onlyMap: 'colorado', multi: true, act: { type: 'colbridge', area: a }, L: { eng: 1 } });
for (const sp of SPACES) if (!rows.find(r => r.id === sp.id)) rows.push({ id: sp.id, sec: 'colorado', onlyMap: 'colorado', act: { type: 'colset', sp: sp.id }, L: { eng: sp.eng } });
const spOf = (id) => SPACES.find(s => s.id === id);
const hasBridge = (S, basin) => Object.values(S.map.dams).find(d => d.basin === basin && d.bridge);
const brCost = (S, a) => 1 + 2 * (S.col.brN[a] - S.col.br[a].length);
const brDams = (S, p, a) => Object.values(S.map.dams).filter(d => d.owner === p.i && B.basinArea(d.basin) === a && !hasBridge(S, d.basin));
function crossInfo(S, p, sp) {
  const list = []; let total = 0;
  CROSS[sp.area].slice(0, sp.k).forEach((b, i) => {
    const d = hasBridge(S, b), n = i + 1; let c = 3, who = null;
    if (d) { if (d.owner === p.i) c = 0; else { c = n; who = d.owner; } }
    list.push({ b, c, who }); total += c;
  });
  return { list, total };
}
const prevFeas = RULES.rowFeasible;
RULES.rowFeasible = (S, p, r) => {
  const a = r.act;
  if (a.type === 'colbridge') return !!(S.col && S.col.br[a.area].length && brDams(S, p, a.area).length && p.credits >= brCost(S, a.area));
  if (a.type === 'colset') { const sp = spOf(a.sp); return p.credits >= crossInfo(S, p, sp).total; }
  return prevFeas ? prevFeas(S, p, r) : true;
};
const prevMg = RULES.mgmt;
RULES.mgmt = (S, p, a, r, o) => {
  if (a.type === 'colbridge') { p.credits -= brCost(S, a.area); S.q.push({ t: 'colbr', pl: p.i, a: a.area }); return; }
  if (a.type === 'colset') { S.q.push({ t: 'colset', pl: p.i, sp: a.sp }); return; }
  if (prevMg) return prevMg(S, p, a, r, o); throw new Error('mg ' + a.type);
};
/* ---------- Puentes ---------- */
TASK.colbr = (S, t) => {
  const p = S.P[t.pl], areas = t.a ? [t.a] : ['M', 'H', 'P'];
  const o = [];
  for (const a of areas) if (S.col.br[a].length) for (const d of brDams(S, p, a)) o.push({ dam: d.id, a, txt: 'Puente sobre tu presa ' + d.id + ' (' + AN[a] + ')' });
  if (!o.length) return;
  if (o.length === 1) { HANDLE.colbrd(S, { pl: t.pl }, o[0]); return; }
  ask(S, t.pl, 'colbrd', o, {});
};
HANDLE.colbrd = (S, pd, o) => {
  const p = S.P[pd.pl], a = o.a;
  const tl = S.col.br[a];
  if (tl.length === 1) { HANDLE.colbrt(S, { pl: pd.pl, dam: o.dam, a }, { k: tl[0] }); return; }
  ask(S, pd.pl, 'colbrt', tl.map(k => ({ k, txt: BRT[k] })), { dam: o.dam, a });
};
HANDLE.colbrt = (S, pd, o) => {
  const p = ensure(S.P[pd.pl]), d = S.map.dams[pd.dam], a = pd.a;
  S.col.br[a].splice(S.col.br[a].indexOf(o.k), 1);
  d.bridge = true; d.brk = o.k; p.br.push({ dam: d.id, a, k: o.k });
  B.log(S, p.co + ' construye un Puente sobre ' + d.id + ': ' + BRT[o.k]);
  brFx(S, p, o.k);
};
function fx(S, p, list) { S.q.push({ t: 'fx', pl: p.i, list: list.map(x => Object.assign({}, x)), i: 0 }); }
function brFx(S, p, k) {
  switch (k) {
    case 0: fx(S, p, [{ t: 'rot', n: 2 }]); break;
    case 1: fx(S, p, [{ t: 'e', n: 5 }]); break;
    case 2: fx(S, p, [{ t: 'c', n: 5 }]); break;
    case 3: fx(S, p, [{ t: 'hs', n: 3, upto: true }]); break;
    case 4: fx(S, p, [{ t: 'now', n: 2, upto: true }]); break;
    case 5: S.q.push({ t: 'ctake', pl: p.i, left: 2 }); break;
    case 6: fx(S, p, [{ t: 'exc', n: 2 }]); break;
    case 7: fx(S, p, [{ t: 'vp', n: 3 }]); break;
    case 8: fx(S, p, [{ t: 'mix', n: 1 }, { t: 'c', n: 2 }]); break;
    case 9: if (B.canProduce(S, p, 0, null, false)) S.q.push({ t: 'prod', pl: p.i, bonus: 0 }); break;
  }
}
/* ---------- Asentamientos productivos ---------- */
TASK.colset = (S, t) => {
  const p = S.P[t.pl], sp = spOf(t.sp), k = S.col.st[sp.id], ci = crossInfo(S, p, sp);
  const hum = (S.opts.humans || []).includes(t.pl);
  if (!t.ok) {
    const txt = 'Asentamiento ' + sp.L + ' en ' + AN[sp.area] + ' (' + sp.k + ' cuenca/s a cruzar). ' + ci.list.map(x => x.b + ': ' + (x.who !== null ? x.c + ' créditos a ' + S.P[x.who].co + ' (+1 PV para él)' : x.c === 0 ? 'tu Puente, gratis' : '3 créditos a la reserva')).join(' · ') + '. Total ' + ci.total + ' créditos. Después: ' + STT[sp.L][k] + '.';
    if (B.inform(S, t, t.pl, txt)) return;
  }
  p.credits -= ci.total;
  for (const x of ci.list) if (x.who !== null) { S.P[x.who].credits += x.c; S.P[x.who].vp += 1; }
  B.log(S, p.co + ' se asienta en ' + sp.id + ' (' + ci.total + ' créditos): ' + STT[sp.L][k]);
  setFx(S, p, sp.L, k);
};
function priv(S, p, color) {
  if (p.contracts.some(c => !c.done && B.contractById(c.id).tier === color)) S.q.push({ t: 'ctr', pl: p.i, E: 99, color, noNat: true });
}
function setFx(S, p, L, k) {
  if (L === 'A') switch (k) {
    case 0: fx(S, p, [{ t: 'rot', n: 2 }]); break;
    case 1: fx(S, p, [{ t: 'exc', n: 2 }]); break;
    case 2: fx(S, p, [{ t: 'c', n: 5 }]); break;
    case 3: fx(S, p, [{ t: 'e', n: 5 }]); break;
    case 4: S.q.push({ t: 'colwh', pl: p.i, seg: 0 }); break;
    case 5: if (ensure(p).br.length) S.q.push({ t: 'colrep', pl: p.i, left: 1, used: [] }); break;
    case 6: priv(S, p, 'green'); break;
    case 7: fx(S, p, [{ t: 'now', n: 2, upto: true }]); break;
  } else if (L === 'B') switch (k) {
    case 0: fx(S, p, [{ t: 'mach', n: 2 }]); break;
    case 1: S.q.push({ t: 'colb', pl: p.i }); break;
    case 2: for (const d of Object.values(S.map.dams)) if (d.owner === p.i && d.water < B.damCap(S, d)) { d.water++; if (RULES.damCatch) RULES.damCatch(S, d); } break;
    case 3: fx(S, p, [{ t: 'e', n: Object.values(S.map.cond).filter(c => c.owner === p.i).reduce((n, c) => n + c.v, 0) }]); break;
    case 4: fx(S, p, [{ t: 'c', n: 2 * Object.values(S.map.dams).filter(d => d.owner === p.i).reduce((n, d) => n + d.water, 0) }]); break;
    case 5: p.vp += p.contracts.filter(c => c.done).length; break;
    case 6: priv(S, p, 'yellow'); break;
    case 7: { const n = 3 * (p.built.ph || 0); if (n > 0) { /* «Puedes usar esta cantidad de Energía para cumplir Contratos» (Colorado, tipo B) */ S.q.push({ t: 'ctr', pl: p.i, E: n }); addEnergy(S, p, n, true); } break; }
  } else switch (k) {
    case 0: p.vp += Math.floor(p.credits / 2); break;
    case 1: fx(S, p, [{ t: 'mach', n: 3 }]); break;
    case 2: if (B.canProduce(S, p, 3, null, false)) S.q.push({ t: 'prod', pl: p.i, bonus: 3 }); break;
    case 3: S.q.push({ t: 'colcond', pl: p.i }); break;
    case 4: p.vp += Math.floor((p.exc + p.mix) / 2); break;
    case 5: p.vp += 3 * ensure(p).br.length; break;
    case 6: priv(S, p, 'red'); break;
    case 7: p.vp += 2 * DATA.energy.sectionStart.filter(v => B.energyPos(p) >= v).length; break;
  }
}
TASK.colwh = (S, t) => {
  const p = S.P[t.pl];
  while (t.seg < p.wheel.length) {
    const w = p.wheel[t.seg];
    if (w.exc && w.mix) { S.q.push(t); const s = t.seg++; ask(S, t.pl, 'colwh', [{ seg: s, m: 'exc', txt: 'Recuperar 1 excavadora del segmento ' + (s + 1) }, { seg: s, m: 'mix', txt: 'Recuperar 1 hormigonera del segmento ' + (s + 1) }], {}); return; }
    if (w.exc) { w.exc--; p.exc++; } else if (w.mix) { w.mix--; p.mix++; }
    t.seg++;
  }
};
HANDLE.colwh = (S, pd, o) => { const p = S.P[pd.pl]; p.wheel[o.seg][o.m]--; p[o.m]++; };
TASK.colrep = (S, t) => {
  const p = ensure(S.P[t.pl]); if (t.left <= 0) return;
  const o = p.br.map((b, ix) => ({ ix, txt: 'Repetir: ' + BRT[b.k] })).filter(x => !t.used.includes(x.ix));
  if (!o.length) return;
  t.left--; S.q.push(t); // obligatorio: «obtén el efecto de un/dos Puentes distintos» (no dice «hasta»)
  ask(S, t.pl, 'colrep', o, { t });
};
HANDLE.colrep = (S, pd, o) => {
  const top = S.q[S.q.length - 1];
  if (o.skip) { if (top && top.t === 'colrep') S.q.pop(); return; }
  if (top && top.t === 'colrep') top.used.push(o.ix);
  brFx(S, S.P[pd.pl], S.P[pd.pl].br[o.ix].k);
};
TASK.colb = (S, t) => {
  const p = S.P[t.pl]; const o = B.freeBuildOptions(S, p, ['M', 'H', 'P', 'B']);
  if (o.length) ask(S, t.pl, 'irrbuild', o, {});
};
if (!HANDLE.irrbuild) HANDLE.irrbuild = (S, pd, o) => { B.startBuild(S, S.P[pd.pl], o); };
TASK.colcond = (S, t) => { S.q.push({ t: 'freebuild', pl: t.pl, s: 'cond', note: 'of value 4 or less for free' }); };
/* ---------- contratos, bonus y objetivo ---------- */
const setC = (id, f) => { const c = DATA.contracts.find(x => x.id === id); if (c) c.fx = [f]; };
setC('baf603', { t: 'colFreeBridge' }); setC('9e293f', { t: 'colRepeat2' }); setC('7f5089', { t: 'colCtile' });
const prevFx = RULES.fx;
RULES.fx = (S, t, f) => {
  if (f.t === 'colFreeBridge') { t.i++; S.q.push(t); S.q.push({ t: 'colbr', pl: t.pl }); return true; }
  if (f.t === 'colRepeat2') { t.i++; S.q.push(t); if (ensure(S.P[t.pl]).br.length) S.q.push({ t: 'colrep', pl: t.pl, left: 2, used: [] }); return true; }
  if (f.t === 'colCtile') {
    t.i++; S.q.push(t);
    const o = SPACES.filter(s => s.L === 'C').map(s => ({ sp: s.id, txt: 'Loseta C de ' + AN[s.area] + ': ' + STT.C[S.col.st[s.id]] }));
    ask(S, t.pl, 'colct', o, {}); return true;
  }
  return prevFx ? prevFx(S, t, f) : false;
};
HANDLE.colct = (S, pd, o) => { setFx(S, S.P[pd.pl], 'C', S.col.st[o.sp]); };
const prevOV = RULES.objValue;
RULES.objValue = (S, p, id) => {
  if (id === '9174de') { let n = 0; for (const d of Object.values(S.map.dams)) if (d.owner === p.i && d.bridge) n += 1 + d.elev; return n; }
  return prevOV ? prevOV(S, p, id) : 0;
};
const prevBV = RULES.bonusValue;
RULES.bonusValue = (S, p, id) => id === '05ade9' ? 5 * (p.br || []).length : (prevBV ? prevBV(S, p, id) : 0);

/* ---------- Colorado + Leeghwater: Heliport (edificio privado) y 3 obras externas ---------- */
B.PB.heliport = { name: 'Heliport', only: 'colorado', cE: 4, cM: 4, vp: 6, L: 2, R: 2, fee: 3, cost: 2, act: 'heli' };
const CEXT = [{ id: 'col-e1', only: 'colorado', tier: 'A', exc: 2, mix: 1, fx: [{ t: 'colBaseBridge' }] }, { id: 'col-e2', only: 'colorado', tier: 'B', exc: 1, mix: 2, fx: [{ t: 'c', n: 6 }, { t: 'colBonusB' }] }, { id: 'col-e3', only: 'colorado', tier: 'C', exc: 3, mix: 3, fx: [{ t: 'vp', n: 7 }, { t: 'colElev' }] }];
for (const e of CEXT) if (!B.EXT.find(x => x.id === e.id)) B.EXT.push(e);
RULES.setups.push((S) => { if (on(S)) B.addExtSet(S, CEXT.map(e => e.id)); });
const baseBP = TASK.pbact;
TASK.pbact = (S, t) => {
  const d = B.PB[S.pb[t.ix].id];
  if (d.act === 'heli') { const p = S.P[t.pl]; p.credits -= d.cost; S.q.push({ t: 'colctile', pl: t.pl }); return; }
  baseBP(S, t);
};
TASK.colctile = (S, t) => {
  const o = SPACES.filter(s => s.L === t.L || (!t.L && s.L === 'C')).map(s => ({ sp: s.id, L: s.L, txt: 'Loseta ' + s.L + ' de ' + AN[s.area] + ': ' + STT[s.L][S.col.st[s.id]] }));
  ask(S, t.pl, 'colct', o, {});
};
HANDLE.colct = (S, pd, o) => { const sp = spOf(o.sp); setFx(S, S.P[pd.pl], sp.L, S.col.st[o.sp]); };
RULES.fx = ((prev) => (S, t, f) => {
  if (f.t === 'colBonusB') { t.i++; S.q.push(t); S.q.push({ t: 'colctile', pl: t.pl, L: 'B' }); return true; }
  if (f.t === 'colBaseBridge') { t.i++; S.q.push(t); S.q.push({ t: 'colbb', pl: t.pl }); return true; }
  if (f.t === 'colElev') { t.i++; S.q.push(t); S.q.push({ t: 'colelev', pl: t.pl }); return true; }
  return prev ? prev(S, t, f) : false;
})(RULES.fx);
/* Base + Puente sobre ella, sin ingenieros ni maquinaria */
TASK.colbb = (S, t) => {
  const p = S.P[t.pl];
  const snap = Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.id);
  S.q.push({ t: 'colbrnew', pl: t.pl, snap });
  S.q.push({ t: 'freebuild', pl: t.pl, s: 'base', note: 'for free (except red costs)' });
};
TASK.colbrnew = (S, t) => {
  const p = S.P[t.pl]; const d = Object.values(S.map.dams).find(x => x.owner === p.i && !t.snap.includes(x.id));
  if (!d || d.bridge || hasBridge(S, d.basin)) return;
  const a = B.basinArea(d.basin); if (!['M', 'H', 'P'].includes(a) || !S.col.br[a].length) return;
  HANDLE.colbrd(S, { pl: t.pl }, { dam: d.id, a });
};
/* Elevación gratis; puede ir sobre una presa con Puente (el Puente queda encima) */
TASK.colelev = (S, t) => {
  const p = S.P[t.pl]; if ((p.built.elev || 0) >= B.limitOf('elev')) return;
  const o = Object.values(S.map.dams).filter(d => d.owner === p.i && !d.jonly && d.elev < (p.co === 'Japan' ? 1 : 2)).filter(d => { const gc = B.RULES.freeGeo ? B.RULES.freeGeo(S, p, 'elev', d) : null; return !gc || gc.ok; }).map(d => { const gc = B.RULES.freeGeo ? B.RULES.freeGeo(S, p, 'elev', d) : null; return { dam: d.id, txt: 'Elevación en ' + d.id + (d.bridge ? ' (el Puente pasa encima)' : '') + (gc && gc.txt ? ' [' + gc.txt + ']' : '') }; });
  if (!o.length) return;
  if (p.co === 'Brazil' && !(p.bzSel && p.bzSel.elev !== undefined)) {   // Brasil (Far Companies): orden de construcción libre y coste adicional obligatorio también en construcciones por efectos
    const cands = B.bzFree(p, 'elev').filter(c => B.bzCanPay(p, B.brazilExtra(c)));
    if (!cands.length) return;
    p.bzSel = p.bzSel || {};
    if (cands.length > 1) { B.ask(S, t.pl, 'bzfcol', cands.map(c => { const ex = B.brazilExtra(c); return { col: c, txt: 'Columna ' + (c + 1) + (ex.E || ex.M ? ' (pérdida permanente: ' + (ex.E ? ex.E + ' excavadora ' : '') + (ex.M ? ex.M + ' hormigonera' : '') + ')' : '') }; }), { t: Object.assign({}, t, { s: 'elev' }) }); return; }
    p.bzSel.elev = cands[0];
  }
  ask(S, t.pl, 'colelev', o, {});
};
HANDLE.colelev = (S, pd, o) => { const p = S.P[pd.pl]; { const gc = B.RULES.freeGeo ? B.RULES.freeGeo(S, p, 'elev', S.map.dams[o.dam]) : null; if (gc && gc.ok) { p.credits -= gc.cr; p.exc -= gc.E; p.mix -= gc.M; p.wheel[0].exc += gc.E; p.wheel[0].mix += gc.M; p.eng -= gc.eng; } } B.log(S, p.co + ' construye gratis una elevación en ' + o.dam); if (p.co === 'Brazil') { B.bzPayReserve(p, B.brazilExtra(B.bzIdx(p, 'elev'))); p.brPaid = true; } B.placePiece(S, p, 'elev', S.map.dams[o.dam]); };
})(typeof window !== 'undefined' ? window : globalThis);
