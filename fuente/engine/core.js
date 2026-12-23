/* Barrage engine — determinista, sin DOM. Estado = JSON puro (clonable).
   Máquina de decisiones: S.pending = {pl,kind,opts[],...}; choose(S,i) aplica y avanza hasta la siguiente decisión. */
(function (root) {
'use strict';
const DATA = (typeof require !== 'undefined') ? require('./data.js') : root.DATA;
const RULES = {}; // extensiones (expansiones) se registran aquí

/* ---------- utilidades ---------- */
function rnd(S) { let t = (S.rng = (S.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function clone(S) { return JSON.parse(JSON.stringify(S)); }
function log(S, m) { S.log.push(m); if (S.log.length > 400) S.log.shift(); }
const AREA_EXC = { P: 3, H: 4, M: 5, B: 3 }, AREA_MIX = { P: 2, H: 3, M: 4, B: 2 };
const STRUCTS = ['base', 'elev', 'cond', 'ph'];
const SNAME = { base: 'Base', elev: 'Elevación', cond: 'Conducto', ph: 'Central', bld: 'Edificio privado' };

/* ---------- mapa ---------- */
function buildMap(S) {
  const m = { dams: {}, phs: {}, cond: {}, hs: {} };
  for (const [id, b] of Object.entries(DATA.map.basins)) {
    b.bases.forEach((x, i) => { m.dams[id + '.' + i] = { id: id + '.' + i, basin: id, idx: i, red: !!x.red, owner: null, elev: 0, water: 0 }; });
    b.ph.forEach((x, i) => { m.phs[id + '.p' + i] = { id: id + '.p' + i, basin: id, idx: i, red: !!x.red, owner: null }; });
  }
  for (const [id, c] of Object.entries(DATA.map.conduits)) m.cond[id] = { id, from: c.from, to: c.to, v: c.v, owner: null };
  for (const h of Object.keys(DATA.map.headstreams)) m.hs[h] = 0;
  return m;
}
const basinArea = (b) => DATA.map.basins[b].area;
const riverNext = (b) => DATA.map.river[b];
function damsOf(S, basin) { return Object.values(S.map.dams).filter(d => d.basin === basin); }

/* ---------- jugadores ---------- */
function effOff(S, p) { const r = [p.off]; if (p.copied) r.push(p.copied); return r; }
const hasOff = (S, p, k) => effOff(S, p).includes(k);
function damCap(S, d) {
  const level = 1 + d.elev;
  if (d.owner === null || d.owner < 0) return level;
  const p = S.P[d.owner];
  if (level === 3 && hasOff(S, p, 'delmonte')) return 4;
  return level;
}
function phBonus(p) { return p.built.ph >= 4 ? 3 : p.built.ph >= 2 ? 1 : 0; }
function energyPos(p) { return Math.min(p.energy, 30); }
function creditsFor(pos) { let c = 0, bk = -1; for (const [k, v] of Object.entries(DATA.energy.creditsAt)) if (pos >= +k && +k > bk) { bk = +k; c = v; } return c; }

/* ---------- rueda ---------- */
function newWheel() { return Array.from({ length: 6 }, () => ({ tech: null, exc: 0, mix: 0 })); }
function rotateWheel(S, p, n) {
  for (let i = 0; i < n; i++) {
    const last = p.wheel.pop(); p.wheel.unshift({ tech: null, exc: 0, mix: 0 });
    if (last.tech) p.techs.push(last.tech);
    p.exc += last.exc; p.mix += last.mix; p.xm = (p.xm || 0) + (last.xm || 0);
  }
}

/* ---------- setup ---------- */
function newGame(opts) {
  opts = Object.assign({ np: 3, seed: 1, inform: false, humans: [], map: 'base', exp: {} }, opts || {});
  const S = { v: 1, opts, rng: opts.seed | 0, log: [], q: [], pending: null, np: opts.np, round: 0, phase: 'setup', over: false, P: [], order: [], cur: 0 };
  if (opts.np === 5) opts.map = '5p';
  DATA.maps = DATA.maps || { base: DATA.map }; DATA.map = DATA.maps[opts.map] || DATA.maps.base;
  S.map = buildMap(S);
  const cos = ['USA', 'Italy', 'Germany', 'France'].concat(opts.exp.lee || opts.np === 5 ? ['Netherlands'] : []).concat(opts.exp.far ? ['Japan', 'Brazil'] : []);
  const offs = ['adler', 'delmonte', 'fiesler', 'mcdowell', 'jordan', 'krylov', 'sekibo'].concat(opts.exp.lee ? ['leslie', 'margot', 'luciani', 'tommaso'] : []).concat(opts.exp.geo ? ['alberti'] : []).concat(opts.exp.promo ? ['amir', 'franz', 'gennaro', 'octavius', 'wufang', 'audia'] : []);
  if (opts.companies) { S.coPool = opts.companies.slice(); } else S.coPool = shuffle(S, cos.slice()).slice(0, S.np);
  const offIds = {}; DATA.officers.forEach(o => { offIds[o.id] = o; });
  S.offPool = shuffle(S, offs.slice()).slice(0, S.np);
  S.c5 = !!(opts.exp.c5 || S.np === 5); S.a5 = !!(opts.exp.a5 || S.np === 5);
  const cset = (c) => c.set === 'base' || (S.c5 && c.set === '5p') || (opts.map === 'nile' && c.set === 'Nile') || (opts.map === 'colorado' && c.set === 'Colorado');
  const starts = DATA.contracts.filter(c => c.tier === 'starting' && cset(c));
  S.startPool = shuffle(S, starts.map(c => c.id)).slice(0, S.np);
  // contratos
  const byTier = (t) => shuffle(S, DATA.contracts.filter(c => c.tier === t && cset(c)).map(c => c.id));
  S.cdeck = { green: byTier('green'), yellow: byTier('yellow'), red: byTier('red') };
  S.cup = { green: [], yellow: [], red: [] };
  for (const t of ['green', 'yellow', 'red']) { S.cup[t].push(S.cdeck[t].pop(), S.cdeck[t].pop()); }
  S.nat = shuffle(S, DATA.contracts.filter(c => c.tier === 'national' && c.set === 'base').map(c => c.id)).slice(0, S.np >= 5 ? 3 : S.np - 1);
  // loseta de bonus: 5 de las base (no tech? se usan todas las de set base y tech) — ver nota: bonus 'tech' requiere patente (juego completo)
  const bonus = DATA.bonus.filter(b => b.set === 'base' || b.set === 'tech' || (opts.exp.lee && b.set === 'exp') || (opts.map === 'nile' && b.set === 'Nile') || (opts.map === 'colorado' && b.set === 'Colorado')).map(b => b.id);
  S.bonus = shuffle(S, bonus).slice(0, 5);
  S.objective = shuffle(S, DATA.objective.filter(o => o.set === 'base' || (opts.map === 'nile' && o.set === 'Nile') || (opts.map === 'colorado' && o.set === 'Colorado')).map(o => o.id))[0];
  // cabeceras
  const hsT = shuffle(S, (DATA.headstreams[S.opts.map] || DATA.headstreams.base).map(h => h.w.slice()));
  S.hsw = {}; Object.keys(S.map.hs).forEach((h, i) => { S.hsw[h] = hsT[i]; });
  // patente
  const adv = DATA.adv.filter(t => t.set === 'base' || (opts.exp.lee && t.set === 'exp'));
  if (opts.exp.lee) { for (const tier of ['I', 'II', 'III']) { const l = adv.filter(t => t.tier === tier); const rm = l[Math.floor(rnd(S) * l.length)]; adv.splice(adv.indexOf(rm), 1); } }
  S.advDeck = { 1: shuffle(S, adv.filter(t => t.tier === 'I').map(t => t.id)).slice(0, 6), 2: shuffle(S, adv.filter(t => t.tier === 'II').map(t => t.id)).slice(0, 6), 3: shuffle(S, adv.filter(t => t.tier === 'III').map(t => t.id)).slice(0, 6) };
  S.patent = []; refillPatent(S);
  if (S.opts.map === 'duel' && RULES.duelNeutral) RULES.duelNeutral(S); else neutralDams(S);
  // management
  S.mg = {}; for (const r of DATA.mgmt.rows) S.mg[r.id] = { L: null, R: null };
  for (const f of (RULES.setups || [])) f(S);
  S.q.push({ t: 'draft', i: 0, avail: null });
  run(S);
  return S;
}
function neutralDams(S) {
  const bs = Object.keys(DATA.map.basins);
  const rows = ['M', 'H', 'P'].map(a => bs.filter(b => DATA.map.basins[b].area === a && b[0] === a));
  const lv = [1, 2, 3];
  rows.forEach((row, ri) => {
    const b = row[Math.floor(rnd(S) * row.length)];
    const d = S.map.dams[b + '.1']; d.owner = -1; d.elev = lv[ri] - 1; d.water = 1;
  });
}
function refillPatent(S) {
  S.patent = S.patent.filter(Boolean);
  while (S.patent.length < 3) {
    let id = null;
    for (const k of [1, 2, 3]) if (S.advDeck[k].length) { id = S.advDeck[k].pop(); break; }
    if (!id) break; S.patent.push(id);
  }
}
const advById = (id) => DATA.adv.find(t => t.id === id);
const contractById = (id) => DATA.contracts.find(c => c.id === id);

function makePlayer(S, i, co, off, startC) {
  const cd = DATA.companies[co];
  const p = { i, co, off, color: cd.color, credits: 6, exc: 6, mix: 4, eng: 12, wheel: newWheel(), techs: [], built: { base: 0, elev: 0, cond: 0, ph: 0, bld: 0 }, energy: 0, vp: 10, contracts: [{ id: startC, done: false }], advN: 0, cb: 0, copied: null, sekN: 0, flags: {}, firstUse: {} };
  for (const t of ['B', 'E', 'C', 'P']) p.techs.push({ id: 'basic' + t, type: t, adv: false });
  if (off === 'krylov') p.techs.push({ id: 'krylov', type: 'K', adv: false });
  if (S.opts.exp.lee) p.techs.push({ id: 'basicD', type: 'D', adv: false });
  if (off === 'audia') { p.exc = 0; p.mix = 0; p.xm = 8; }
  if (RULES.makePlayer) RULES.makePlayer(S, p);
  return p;
}

/* ---------- ejecución de tareas ---------- */
const TASK = {}, HANDLE = {};
function run(S) {
  let guard = 0;
  while (!S.pending && !S.over && S.q.length) {
    if (++guard > 20000) throw new Error('loop');
    const t = S.q.pop();
    TASK[t.t](S, t);
  }
}
function choose(S, i) {
  if (DATA.maps) DATA.map = DATA.maps[S.opts.map] || DATA.maps.base;
  const pd = S.pending; if (!pd) throw new Error('sin decisión');
  if (i < 0 || i >= pd.opts.length) throw new Error('opción inválida');
  S.pending = null;
  HANDLE[pd.kind](S, pd, pd.opts[i], i);
  run(S);
}
function ask(S, pl, kind, opts, extra) { S.pending = Object.assign({ pl, kind, opts }, extra || {}); }
function inform(S, t, pl, text) {
  if (S.opts.inform && !t.ok && S.opts.humans.includes(pl)) { t.ok = true; S.q.push(t); ask(S, pl, 'info', [{ txt: 'OK' }], { text }); return true; }
  return false;
}
HANDLE.info = () => {};

/* ---------- selección inicial (draft) ---------- */
TASK.draft = (S, t) => {
  if (t.i === 0) {
    S.draftOrder = []; const first = Math.floor(rnd(S) * S.np);
    for (let k = 0; k < S.np; k++) S.draftOrder.push((first + k) % S.np);
    t.avail = { co: S.coPool.slice(), off: S.offPool.slice(), sc: S.startPool.slice() };
    // emparejar compañía-oficial al azar
    S.pairs = S.coPool.map((c, k) => ({ co: c, off: S.offPool[k] }));
    t.avail = { pairs: S.pairs.slice(), sc: S.startPool.slice() };
  }
  if (t.i >= S.np) { // fin: orden de turno = inverso de selección
    S.order = S.draftOrder.slice().reverse(); S.q.push({ t: 'newround' }); return;
  }
  const pl = S.draftOrder[t.i];
  const opts = [];
  t.avail.pairs.forEach((pr, a) => t.avail.sc.forEach((sc, b) => opts.push({ a, b, pair: pr, sc, txt: pr.co + ' + ' + pr.off + ' + contrato inicial (' + contractById(sc).need + '): ' + contractById(sc).raw })));
  S.q.push(t);
  ask(S, pl, 'draft', opts, { t });
};
HANDLE.draft = (S, pd, o) => {
  const t = pd.t, pl = S.draftOrder[t.i];
  S.P[pl] = makePlayer(S, pl, o.pair.co, o.pair.off, o.sc);
  t.avail.pairs.splice(o.a, 1); t.avail.sc.splice(o.b, 1); t.i++;
  // t ya está en la pila (se empujó antes de preguntar)
  const top = S.q[S.q.length - 1]; Object.assign(top, t);
};

/* ---------- ronda ---------- */
TASK.newround = (S) => {
  S.round++; S.phase = 'income';
  if (RULES.newround) RULES.newround(S);
  for (const p of S.P) { p.eng = 12; p.cb = 0; p.archUsed = false; p.margotUsed = false; p.passed = false; if (!hasOff(S, { off: p.off, copied: null }, 'franz')) p.energy = 0; p.sekN = 0; p.copied = null; }
  for (const r of Object.keys(S.mg)) { S.mg[r].L = null; S.mg[r].R = null; }
  S.q.push({ t: 'endround' }, { t: 'scoring' });
  if (S.duel) S.q.push({ t: 'check' });
  S.q.push({ t: 'water' }, { t: 'actions' }, { t: 'hsdrops' });
  for (const pl of S.order.slice().reverse()) S.q.push({ t: 'income', pl });
};
TASK.income = (S, t) => {
  const p = S.P[t.pl]; const cd = DATA.companies[p.co];
  const list = [];
  for (const s of ['base', 'elev', 'cond']) {
    const inc = cd[s] || {};
    if (p.co === 'Brazil') { for (let c = 0; c < 5; c++) if (p.bz && p.bz[s] && p.bz[s][c] && inc[String(c)]) list.push(inc[String(c)]); }
    else for (let k = 0; k < p.built[s]; k++) if (inc[String(k)]) list.push(inc[String(k)]);
  }
  if (RULES.incomeExtra) RULES.incomeExtra(S, p);
  if (!list.length) return;
  incTasks(S, p, list);
};
function expandInc(inc) { const o = []; for (const [k, v] of Object.entries(inc)) if (k !== 'pay') o.push({ t: k, n: v }); return o; }
// Ingresos con coste opcional en créditos (Brasil): primero los gratuitos (sus créditos pueden pagar los otros), luego los de pago
function incTasks(S, p, incs) {
  const free = incs.filter(i => !i.pay), paid = incs.filter(i => i.pay);
  for (const i of paid) S.q.push({ t: 'incpay', pl: p.i, cost: i.pay, list: expandInc(i) });
  if (free.length) S.q.push({ t: 'fx', pl: p.i, list: free.flatMap(expandInc), i: 0 });
}
TASK.incpay = (S, t) => {
  const p = S.P[t.pl]; if (p.credits < t.cost) return;
  ask(S, t.pl, 'incpay', [{ pay: true, txt: 'Pagar ' + t.cost + ' créditos para recibir el ingreso' }, { skip: true, txt: 'No pagar (no recibir este ingreso)' }], { cost: t.cost, list: t.list });
};
HANDLE.incpay = (S, pd, o) => { if (o.skip) return; const p = S.P[pd.pl]; p.credits -= pd.cost; S.q.push({ t: 'fx', pl: p.i, list: pd.list.map(f => Object.assign({}, f)), i: 0 }); };
TASK.hsdrops = (S, t) => {
  if (S.round <= 4 && inform(S, t, S.opts.humans[0], 'Ronda ' + S.round + ': se añaden automáticamente gotas de agua a las cabeceras según las fichas de ronda.')) return;
  if (S.round <= 4) for (const h of Object.keys(S.map.hs)) S.map.hs[h] += (S.hsw[h][S.round - 1] || 0) + ((DATA.map.hsExtra || {})[h] || 0);
};

/* ---------- efectos (ingresos/contratos) ---------- */
const FXN = { vp: 'PV', c: 'créditos', exc: 'excavadoras', mix: 'hormigoneras', rot: 'giros de rueda', e: 'energía', mach: 'maquinaria a elegir', hs: 'gotas en cabecera', now: 'gotas inmediatas', build: 'construcción gratis' };
TASK.fx = (S, t) => {
  const p = S.P[t.pl];
  if (!t.ok && t.list.some(f => f.n !== 0) && inform(S, t, t.pl, 'Efecto automático: ' + t.list.filter(f => f.n !== 0).map(f => (f.t === 'build' ? FXN.build + ' (' + f.s + ')' : f.t === 'fulfill' ? 'cumplir contratos' + (f.max && f.max < 99 ? ' (hasta ' + f.max + ')' : '') : f.t === 'adv' ? 'tecnología avanzada gratis' : f.t === 'colFreeBridge' ? 'puente gratis' : f.t === 'colRepeat2' ? 'repetir hasta 2 veces la acción de un puente' : f.t === 'prodE' ? 'producir energía con hasta ' + f.n + ' gotas' : (f.n !== undefined ? f.n + ' ' : '') + (FXN[f.t] || f.t))).join(', ') + '.')) return;
  while (t.i < t.list.length) {
    const f = t.list[t.i];
    if (f.n === 0) { t.i++; continue; }
    switch (f.t) {
      case 'vp': p.vp += f.n; t.i++; break;
      case 'c': p.credits += f.n; t.i++; break;
      case 'exc': p.exc += f.n; t.i++; break;
      case 'mix': p.mix += f.n; t.i++; break;
      case 'rot': rotateWheel(S, p, f.n); t.i++; break;
      case 'e': addEnergy(S, p, f.n, false); t.i++; break;
      case 'mach': {
        S.q.push(t); f.n--; ask(S, t.pl, 'mach', [{ m: 'exc', txt: 'Excavadora' }, { m: 'mix', txt: 'Hormigonera' }]); return;
      }
      case 'hs': {
        S.q.push(t); f.n--; { const o = hsOpts(S, p, false); if (f.upto) o.push({ skip: true, fxskip: true, txt: 'No colocar más (hasta ' + (f.n + 1) + ')' }); ask(S, t.pl, 'hsdrop', o, { now: false }); } return;
      }
      case 'now': {
        S.q.push(t); f.n--; { const o = hsOpts(S, p, true); if (f.upto) o.push({ skip: true, fxskip: true, txt: 'No colocar más (hasta ' + (f.n + 1) + ')' }); ask(S, t.pl, 'hsdrop', o, { now: true }); } return;
      }
      case 'build': { // construir gratis
        t.i++; S.q.push(t); S.q.push({ t: 'freebuild', pl: t.pl, s: { base: 'base', elevation: 'elev', conduit: 'cond', powerhouse: 'ph' }[f.s] || f.s, note: f.note || '' }); return;
      }
      default: if (RULES.fx && RULES.fx(S, t, f)) return; throw new Error('fx desconocido ' + f.t);
    }
  }
};
HANDLE.mach = (S, pd, o) => { const p = S.P[pd.pl]; p[o.m]++; };
const hsOpts = (S, p, now) => {
  const o = Object.keys(S.map.hs).map(h => ({ h, txt: 'Cabecera ' + h }));
  if (p && hasOff(S, p, 'amir')) {
    if (!now) for (const h of Object.keys(S.map.hs)) o.push({ h, immediate: true, txt: 'Cabecera ' + h + ' (Amir: fluye de inmediato)' });
    else for (const d of Object.values(S.map.dams)) if (d.owner === p.i && d.water < damCap(S, d)) o.push({ dam: d.id, txt: 'Amir: colocar directamente en tu presa ' + d.id });
  }
  return o;
};
HANDLE.hsdrop = (S, pd, o) => {
  if (o.dam) { const d = S.map.dams[o.dam]; d.water++; if (RULES.damCatch) RULES.damCatch(S, d); return; }
  if (pd.now || o.immediate) flowDrop(S, DATA.map.headstreams[o.h], {}); else S.map.hs[o.h]++;
};

/* ---------- energía ---------- */
function addEnergy(S, p, n, elig) { p.energy += n; }

/* ---------- flujo de agua ---------- */
function flowDrop(S, basin, fl) {
  let b = basin, first = true;
  while (b) {
    /* la gota llega a las presas de la cuenca; solo si NINGUNA la retiene (llenas) «pasa por» las centrales de la cuenca (reglamento, USA: «la presa no podrá recogerlas y pasarán por la central roja») */
    for (const d of damsOf(S, b)) {
      if (d.owner !== null && d.water < damCap(S, d)) { d.water++; if (RULES.damCatch) RULES.damCatch(S, d); return; }
    }
    if (!(first && fl.skipPh)) {
      for (const ph of Object.values(S.map.phs)) if (ph.basin === b && ph.owner !== null) {
        const o = S.P[ph.owner];
        if (o.co === 'USA' && o.built.ph >= 3) { addEnergy(S, o, 1, false); }
      }
    }
    first = false;
    b = riverNext(b);
  }
}
TASK.water = (S, t) => {
  if (S.phase !== 'water') { S.phase = 'water'; }
  if (inform(S, t, S.opts.humans[0], 'Fase de agua: las gotas de las cabeceras fluyen automáticamente por la cuenca (llenan las presas según las reglas de caída).')) return;
  for (const h of Object.keys(S.map.hs)) { const n = S.map.hs[h]; S.map.hs[h] = 0; for (let k = 0; k < n; k++) flowDrop(S, DATA.map.headstreams[h], {}); }
};

/* ---------- Fase de acciones ---------- */
TASK.actions = (S) => { S.phase = 'actions'; S.cur = 0; S.q.push({ t: 'turn' }); };
function nextPlayer(S) {
  for (let k = 0; k < S.np; k++) { S.cur = (S.cur + 1) % S.np; if (!S.P[S.order[S.cur]].passed) return true; }
  return false;
}
TASK.turn = (S, t) => {
  let pl = S.order[S.cur]; let p = S.P[pl];
  if (p.passed) { if (!nextPlayer(S)) return; S.q.push({ t: 'turn' }); return; }
  const opts = turnOptions(S, p);
  if (!opts.length) { p.passed = true; log(S, p.co + ' pasa'); if (S.P.every(x => x.passed)) return; nextPlayer(S); S.q.push({ t: 'turn' }); return; }
  ask(S, pl, 'turn', opts);
};
TASK.endturn = (S, t) => {
  const p = S.P[t.pl]; const lucCopy = p.copied === 'luciani' && p.off !== 'luciani'; p.copied = null; p.cur = null; p.turbine = false;
  if (lucCopy && p.contracts.filter(c => !c.done).length >= 4) p.lucTemp = true;   // Sekibo copia a Luciani en la Oficina de contratos: límite temporal de 4 hasta cumplir uno
  // reponer contratos
  for (const k of ['green', 'yellow', 'red']) while (S.cup[k].length < 2 && S.cdeck[k].length) S.cup[k].push(S.cdeck[k].pop());
  const lim = (hasOff(S, { off: p.off, copied: null }, 'luciani') || p.lucTemp) ? 4 : 3;
  const open = p.contracts.filter(c => !c.done);
  if (open.length > lim) { S.q.push({ t: 'endturn', pl: t.pl }); ask(S, t.pl, 'discard', open.map(c => ({ id: c.id, txt: 'Descartar contrato (' + contractById(c.id).need + '): ' + contractById(c.id).raw })), {}); return; }
  if (S.extra === t.pl) { S.extra = null; S.q.push({ t: 'turn' }); return; }
  if (!nextPlayer(S)) return; S.q.push({ t: 'turn' });
};
HANDLE.discard = (S, pd, o) => { const p = S.P[pd.pl]; const k = p.contracts.findIndex(c => c.id === o.id && !c.done); p.contracts.splice(k, 1); };

/* ---------- opciones de turno ---------- */
function rowBlocked(S, r) { return (r.minPlayers && S.np < r.minPlayers) || (r.only5 && !S.a5) || (r.onlyMap && S.opts.map !== r.onlyMap); }
function turnOptions(S, p) {
  const o = [];
  if (p.off === 'sekibo' && !p.copied && p.eng >= 1 && p.credits >= (p.sekN >= 1 ? 3 : 0)) {
    for (const q of S.P) if (q.i !== p.i) o.push({ a: 'sek', off: q.off, txt: 'Sekibo: copiar ' + q.off });
  }
  // construcción
  for (const a of constructOptions(S, p)) o.push(a);
  for (const a of mgmtOptions(S, p)) o.push(a);
  if (RULES.turnExtra) RULES.turnExtra(S, p, o);
  if ((p.off === 'tommaso' && !p.archUsed) || (p.copied === 'tommaso' && p.off !== 'tommaso')) { const n = o.length; for (let i = 0; i < n; i++) { const x = o[i]; if (x.eng1) o.push(Object.assign({}, x, { arch: true, txt: x.txt + ' [Arquitecto: turno extra]' })); } }
  return o;
}

/* ---------- construcción ---------- */
const spaceEng = [1, 2, 3, 3];
function techKinds(S, p) {
  // devuelve lista de {ref, tech, type, copyOf}
  const r = [];
  p.techs.forEach((t, ix) => {
    if (t.type === 'L') return;
    if (t.type === 'K') { p.wheel.forEach((w, seg) => { if (w.tech && w.tech.type !== 'K' && w.tech.type !== 'L') r.push({ ix, tech: t, eff: w.tech, copy: true, seg }); }); }
    else r.push({ ix, tech: t, eff: t, copy: false });
  });
  if (p.copied === 'krylov' && p.off !== 'krylov') p.wheel.forEach((w, seg) => { if (w.tech && w.tech.type !== 'K' && w.tech.type !== 'L') r.push({ ix: -1, tech: null, eff: w.tech, copy: true, seg }); });
  return r;
}
function effTypes(eff) { return eff.type === '' || eff.type === 'W' ? ['base', 'elev', 'cond', 'ph'] : [{ B: 'base', E: 'elev', C: 'cond', P: 'ph', D: 'bld' }[eff.type]]; }
const limitOf = (s) => (s === 'ph' ? 4 : 5);
function getLoc(S, s, id) { return s === 'cond' ? S.map.cond[id] : s === 'ph' ? S.map.phs[id] : s === 'bld' ? RULES.bldLoc(S, id) : S.map.dams[id]; }
function noEngTech(eff) { return eff.id === 'dfee5b' || eff.id === 'bf97fa'; }
function freeBuildOptions(S, p, areas) {
  const out = [];
  for (const tk of techKinds(S, p)) for (const s of effTypes(tk.eff)) {
    if (s === 'bld' || (p.built[s] || 0) >= limitOf(s)) continue;
    if (!locsFor(S, p, s, tk, 0).some(l => areas.includes(basinArea(l.basin || l.from)))) continue;
    out.push({ a: 'build', s, free: true, areas, eng1: false, ix: tk.ix, copySeg: tk.copy ? tk.seg : -1, txt: 'Construir ' + SNAME[s] + ' (sin ingenieros) con ' + techName(tk), eff: tk.eff.id });
  }
  return out;
}
function constructOptions(S, p) {
  const out = [];
  for (const tk of techKinds(S, p)) {
    for (const s of effTypes(tk.eff)) {
      if ((p.built[s] || 0) >= limitOf(s)) continue;
      const needEng = noEngTech(tk.eff) ? 0 : (p.cb < 4 ? spaceEng[p.cb] : 99);
      if (needEng > p.eng) continue;
      const feeSpace = (!noEngTech(tk.eff) && p.cb === 3) ? 3 : 0;
      const locs = locsFor(S, p, s, tk, feeSpace);
      if (!locs.length) continue;
      out.push({ a: 'build', s, eng1: (!noEngTech(tk.eff) && needEng === 1), ix: tk.ix, copySeg: tk.copy ? tk.seg : -1, txt: 'Construir ' + SNAME[s] + ' con ' + techName(tk), eff: tk.eff.id });
    }
    if (hasOff(S, p, 'gennaro') && p.genUsed !== S.round && p.eng >= (p.copied === 'gennaro' ? 1 : 2) && !noEngTech(tk.eff)) for (const s of effTypes(tk.eff)) {
      if ((p.built[s] || 0) >= limitOf(s) || !locsFor(S, p, s, tk, 0).length) continue;
      out.push({ a: 'build', s, gen: true, eng1: false, ix: tk.ix, copySeg: tk.copy ? tk.seg : -1, txt: 'Construir ' + SNAME[s] + ' con ' + techName(tk) + ' (espacio extra de Gennaro, 2 ing.)', eff: tk.eff.id });
    }
  }
  // dedupe (mismo s+ix+copy)
  return out;
}
const techName = (tk) => !tk.tech ? 'copia(' + tk.eff.id + ')' : tk.copy ? 'Krylov(' + tk.eff.id + ')' : (tk.tech.adv ? 'avanzada ' + tk.tech.id : 'básica ' + tk.tech.type);
function bzIdx(p, s) { return (p.co === 'Brazil' && p.bzSel && p.bzSel[s] !== undefined) ? p.bzSel[s] : p.built[s]; }
function bzFree(p, s) { const f = []; for (let c = 0; c < 5; c++) if (!(p.bz && p.bz[s] && p.bz[s][c])) f.push(c); return f; }
function bzCanPay(p, ex) { const xe = Math.max(0, ex.E - p.exc), xm = Math.max(0, ex.M - p.mix); return xe + xm <= (p.xm || 0); }
function bzPayReserve(p, ex) { const xe = Math.max(0, ex.E - p.exc), xm = Math.max(0, ex.M - p.mix); p.exc -= (ex.E - xe); p.mix -= (ex.M - xm); p.xm = (p.xm || 0) - xe - xm; }
function brazilExtra(n) { return n === 2 ? { E: 1, M: 0 } : n === 3 ? { E: 0, M: 1 } : n === 4 ? { E: 1, M: 1 } : { E: 0, M: 0 }; }
function costNeed(S, p, s, loc, eff) {
  // devuelve lista de variantes {E,M,A}
  const area = (s === 'ph') ? basinArea(loc.basin) : ((s === 'cond' || s === 'bld') ? null : basinArea(loc.basin));
  const adv = eff.adv ? eff.id : null;
  const v = [];
  if (s === 'bld') { if (adv === '2cc355') { if (loc.cE && loc.cM) v.push({ E: 0, M: loc.cM, A: 0 }, { E: loc.cE, M: 0, A: 0 }); else v.push({ E: 0, M: 0, A: 0 }); } else v.push({ E: loc.cE, M: loc.cM, A: 0 }); }
  else if (s === 'base') v.push({ E: hasOff(S, p, 'adler') ? 3 : AREA_EXC[area], M: 0, A: 0 });
  else if (s === 'elev') v.push(p.co === 'Japan' ? { E: { P: 2, H: 3, M: 4, B: 2 }[area] || 2, M: 0, A: 0 } : { E: 0, M: AREA_MIX[area], A: 0 });
  else if (s === 'ph') v.push({ E: 0, M: 2 + p.built.ph, A: 0 });
  else {
    let e = 2 * loc.v; if (adv === 'cacb87' && e >= 6) e = 5;
    v.push({ E: e, M: 0, A: 0 });
    if (hasOff(S, p, 'mcdowell')) v.push({ E: 0, M: loc.v, A: 0 });
  }
  if (p.co === 'Brazil' && s !== 'ph' && s !== 'bld') { const ex = brazilExtra(bzIdx(p, s)); for (const x of v) { x.E += ex.E; x.M += ex.M; } }
  if (RULES.costExtra) RULES.costExtra(S, p, s, loc, v);
  if (adv === '67b4ee') return v.map(x => ({ E: 0, M: 0, A: x.E + x.M, cr: x.cr }));
  return v;
}
function redFee(S, p, s, loc, eff) {
  if (s === 'elev' && loc.owner === null && loc.red) return p.co !== 'Japan' ? 0 :  (eff.adv && eff.id === '2eb9ec') ? 0 : 3; // Far Companies (Japón): «Placing on red-bordered spaces requires paying 3 credits»; solo la ficha Wild lvl 1 lo exime
  if (!(s === 'base' || s === 'ph' || s === 'bld')) return 0; // Leeghwater p.5: «espacio con icono de borde rojo: paga además 3 créditos» (también edificios). Apéndice Far Companies (Japón, Wild lvl 1): la elevación sin base NO paga el coste del espacio rojo
  if (!loc.red) return 0;
  if (eff.adv && eff.id === '2eb9ec') return 0;
  return 3;
}
function plans(S, p, s, loc, eff, extraFee) {
  if (loc.blocked) return [];
  if (RULES.extraEng && RULES.extraEng(S, p, s, loc) > p.eng - 1) return [];
  const jordan = hasOff(S, p, 'jordan');
  const bz = (p.co === 'Brazil' && s !== 'ph' && s !== 'bld') ? brazilExtra(bzIdx(p, s)) : { E: 0, M: 0 }; // coste adicional de Brasil: no se puede evitar con créditos
  const fee = redFee(S, p, s, loc, eff) + extraFee;
  const seen = new Set(), res = [];
  const noExc = eff.id === 'bf97fa' && s === 'base';
  for (const v of costNeed(S, p, s, loc, eff)) {
    for (let ae = 0; ae <= v.A; ae++) {
      let E = v.E + ae, M = v.M + (v.A - ae);
      if (noExc) E = 0;
      for (let se = 0; se <= (jordan ? Math.max(0, E - bz.E) : 0); se++) for (let sm = 0; sm <= (jordan ? Math.max(0, M - bz.M) : 0); sm++) {
        const pe = E - se, pm = M - sm, cr = 3 * (se + sm) + fee + (v.cr || 0);
        const xe = Math.max(0, pe - p.exc), xm2 = Math.max(0, pm - p.mix); if (xe + xm2 > (p.xm || 0) || cr > p.credits) continue;
        const k = pe + '/' + pm + '/' + cr; if (seen.has(k)) continue; seen.add(k);
        res.push({ exc: pe, mix: pm, cr, fee, sub: se + sm, xe, xm2 });
      }
    }
  }
  return res;
}
function locsFor(S, p, s, tk, feeSpace, onlyFree) {
  if (p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond') && !(p.bzSel && p.bzSel[s] !== undefined)) {
    const seen = new Set(), out = []; p.bzSel = p.bzSel || {};
    try { for (const c of bzFree(p, s)) { p.bzSel[s] = c; for (const l of locsFor0(S, p, s, tk, feeSpace, onlyFree)) if (!seen.has(l.id)) { seen.add(l.id); out.push(l); } } } finally { delete p.bzSel[s]; }
    return out;
  }
  return locsFor0(S, p, s, tk, feeSpace, onlyFree);
}
function locsFor0(S, p, s, tk, feeSpace, onlyFree) {
  const eff = tk.eff; const out = [];
  if (s === 'base') {
    const mine = new Set(Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.basin));
    for (const d of Object.values(S.map.dams)) {
      if (d.owner !== null || mine.has(d.basin)) continue;
      if (plans(S, p, s, d, eff, feeSpace).length) out.push(d);
    }
  } else if (s === 'elev') {
    for (const d of Object.values(S.map.dams)) if (d.owner === p.i && !d.jonly && !d.bridge && d.elev < (p.co === 'Japan' ? 1 : 2) && plans(S, p, s, d, eff, feeSpace).length) out.push(d); /* Japón: máx. 1 Elevación sobre una Base (altura máx. 2) */
    if (p.co === 'Japan') { /* Elevación directa en un hueco vacío: solo Japón (apéndice Far Companies); el texto de Adler solo fija el coste de la Base */
      const mine = new Set(Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.basin));
      for (const d of Object.values(S.map.dams)) if (d.owner === null && !mine.has(d.basin) && plans(S, p, s, d, eff, feeSpace).length) out.push(d);
    }
  } else if (s === 'cond') {
    for (const c of Object.values(S.map.cond)) if (c.owner === null && plans(S, p, s, c, eff, feeSpace).length) out.push(c);
  } else if (s === 'bld') {
    for (const l of RULES.bldLocs(S, p)) if (plans(S, p, s, l, eff, feeSpace).length) out.push(l);
  } else {
    const mine = new Set(Object.values(S.map.phs).filter(d => d.owner === p.i).map(d => d.basin));
    for (const d of Object.values(S.map.phs)) if (d.owner === null && !mine.has(d.basin) && plans(S, p, s, d, eff, feeSpace).length) out.push(d);
  }
  return out;
}
HANDLE.turn = (S, pd, o) => {
  const p = S.P[pd.pl];
  if (o.arch) { p.archUsed = true; S.extra = p.i; }
  if (o.a === 'build') return startBuild(S, p, o);
  if (o.a === 'mg') return startMg(S, p, o);
  if (o.a === 'sek') { p.eng--; if (p.sekN >= 1) p.credits -= 3; p.sekN++; p.copied = o.off; S.q.push({ t: 'turn' }); return; }
  if (RULES.turnHandle && RULES.turnHandle(S, p, o)) return;
  throw new Error('acción desconocida');
};
function startBuild(S, p, o) {
  const feeOf = (k) => (!noEngTech(k.eff) && p.cb === 3 && !o.free && !o.gen) ? 3 : 0;
  if (p.co === 'Brazil' && (o.s === 'base' || o.s === 'elev' || o.s === 'cond') && !(p.bzSel && p.bzSel[o.s] !== undefined)) {
    // Brasil: orden de construcción libre — se elige la columna (coste adicional e ingreso según columna)
    const tk0 = techKinds(S, p).find(k => k.ix === o.ix && (o.copySeg < 0 ? !k.copy : k.seg === o.copySeg));
    const fs0 = feeOf(tk0);
    const cands = []; p.bzSel = p.bzSel || {};
    for (const c of bzFree(p, o.s)) { p.bzSel[o.s] = c; if (locsFor0(S, p, o.s, tk0, fs0).filter(l => !o.areas || o.areas.includes(basinArea(l.basin || l.from))).length) cands.push(c); }
    delete p.bzSel[o.s];
    if (!cands.length) throw new Error('Brasil: sin columna construible');
    if (cands.length > 1) { ask(S, p.i, 'bzcol', cands.map(c => { const ex = brazilExtra(c); return { col: c, txt: 'Columna ' + (c + 1) + (ex.E || ex.M ? ' (pérdida permanente: ' + (ex.E ? ex.E + ' excavadora ' : '') + (ex.M ? ex.M + ' hormigonera' : '') + ')' : '') }; }), { o }); return; }
    p.bzSel[o.s] = cands[0];
  }
  const tk = techKinds(S, p).find(k => k.ix === o.ix && (o.copySeg < 0 ? !k.copy : k.seg === o.copySeg));
  const feeSpace = feeOf(tk);
  const locs = locsFor(S, p, o.s, tk, feeSpace).filter(l => !o.areas || o.areas.includes(basinArea(l.basin || l.from)));
  const opts = locs.map(l => ({ loc: l.id, txt: o.s === 'bld' ? l.txt : o.s === 'cond' ? 'Conducto ' + l.id + ' (valor ' + l.v + ')' : (SNAME[o.s] + ' en ' + l.id + (l.red ? ' (rojo)' : '')) }));
  ask(S, p.i, 'bloc', opts, { o, feeSpace });
}
HANDLE.bzcol = (S, pd, ch) => { const p = S.P[pd.pl]; p.bzSel = p.bzSel || {}; p.bzSel[pd.o.s] = ch.col; startBuild(S, p, pd.o); };
HANDLE.bloc = (S, pd, ch) => {
  const p = S.P[pd.pl], o = pd.o;
  const tk = techKinds(S, p).find(k => k.ix === o.ix && (o.copySeg < 0 ? !k.copy : k.seg === o.copySeg));
  const loc = getLoc(S, o.s, ch.loc);
  const pl = plans(S, p, o.s, loc, tk.eff, pd.feeSpace);
  const opts = pl.map(x => ({ plan: x, txt: 'Pagar ' + x.exc + ' exc, ' + x.mix + ' horm, ' + x.cr + ' créditos' }));
  const info = { o, loc: ch.loc, feeSpace: pd.feeSpace };
  if (opts.length === 1) { HANDLE.bpay(S, { pl: pd.pl, info }, opts[0]); return; }
  ask(S, pd.pl, 'bpay', opts, { info });
};
HANDLE.bpay = (S, pd, ch) => {
  const p = S.P[pd.pl], info = pd.info, o = info.o, plan = ch.plan;
  const tk = techKinds(S, p).find(k => k.ix === o.ix && (o.copySeg < 0 ? !k.copy : k.seg === o.copySeg));
  const eff = tk.eff, s = o.s;
  const noEng = noEngTech(eff) || o.free;
  if (!noEng && o.gen) { p.eng -= (p.copied === 'gennaro' ? 1 : 2); p.genUsed = S.round; } else if (!noEng) { p.eng -= spaceEng[p.cb]; p.cb++; if (p.cb === 4) { /* 4º espacio: 3 créditos incluidos en plan.cr */ } }
  p.credits -= plan.cr;
  // tecnología a la rueda
  if (o.ix >= 0) { const tech = p.techs.splice(o.ix, 1)[0]; p.wheel[0].tech = tech; }
  const noMach = eff.id === 'bf97fa' && s === 'base';
  { const xe = plan.xe || 0, xm2 = plan.xm2 || 0; p.exc -= plan.exc - xe; p.mix -= plan.mix - xm2; p.xm = (p.xm || 0) - xe - xm2; p.wheel[0].exc += plan.exc - xe; p.wheel[0].mix += plan.mix - xm2; p.wheel[0].xm = (p.wheel[0].xm || 0) + xe + xm2; }
  if (p.brPaid) p.brPaid = false; else if (p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond')) { const ex = brazilExtra(bzIdx(p, s)); const w = p.wheel[0]; w.exc = Math.max(0, w.exc - ex.E); w.mix = Math.max(0, w.mix - ex.M); p.brPaid = true; } // reglamento Far Companies: se devuelven a la reserva (pérdida permanente) ANTES de girar la rueda
  rotateWheel(S, p, 1);
  const loc = getLoc(S, s, info.loc);
  log(S, p.co + ' construye ' + SNAME[s] + ' en ' + loc.id);
  if (!o.free) S.q.push({ t: 'endturn', pl: p.i });
  S.q.push({ t: 'techfx', pl: p.i, eff: eff.id, s, loc: loc.id });
  placePiece(S, p, s, loc);
};
function placePiece(S, p, s, loc) {
  if (s === 'bld') { p.built.bld = (p.built.bld || 0) + 1; RULES.placeBld(S, p, loc); return; }
  if (s === 'base') { loc.owner = p.i; loc.elev = 0; loc.water = 0; }
  else if (s === 'elev') { if (loc.owner === null) { loc.owner = p.i; loc.elev = 0; loc.water = 0; loc.jonly = true; p.jon = (p.jon || 0) + 1; } else loc.elev++; }
  else if (s === 'cond') { loc.owner = p.i; }
  else loc.owner = p.i;
  if (p.brPaid) p.brPaid = false; else if (p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond')) { const ex = brazilExtra(bzIdx(p, s)); const w = p.wheel[0]; if (w) { w.exc = Math.max(0, w.exc - ex.E); w.mix = Math.max(0, w.mix - ex.M); } }
  let col = p.built[s];
  if (p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond')) {
    p.bz = p.bz || { base: [], elev: [], cond: [] };
    col = bzIdx(p, s); if (p.bz[s][col]) col = bzFree(p, s)[0];
    p.bz[s][col] = true; if (p.bzSel) delete p.bzSel[s];
  }
  p.built[s]++;
  const inc = (DATA.companies[p.co][s] || {})[String(col)];
  if (inc) incTasks(S, p, [inc]);
  if (RULES.placed) RULES.placed(S, p, s, loc);
}
/* efectos especiales de tecnologías avanzadas */
TASK.techfx = (S, t) => {
  const p = S.P[t.pl], id = t.eff; if (!id) return;
  { const ad = DATA.adv.find(x => x.id === id); if (inform(S, t, t.pl, 'Efecto de tecnología avanzada: ' + (ad ? ad.text.replace(/\s*\/\s*\/?\s*/g, ' ') : id))) return; }
  const loc = getLoc(S, t.s, t.loc);
  switch (id) {
    case '27bbfd': rotateWheel(S, p, p.built.elev - (p.jon || 0)); break; // FAQ Japón: las elevaciones sin base no cuentan
    case '5f585f': for (const d of Object.values(S.map.dams)) if (d.owner === p.i && d.water === 0) d.water = 1; break;
    case 'abea08': p.credits += 2 * loc.v; break;
    case '59fb2d': S.q.push({ t: 'ctr', pl: p.i, E: p.built.base }); addEnergy(S, p, p.built.base, true); break;
    case 'f2c498': loc.water = damCap(S, loc); break;
    case 'd96674': S.q.push({ t: 'prod', pl: p.i, bonus: 2, noCost: true }); break;
    case '554898': p.vp += 3 * p.advN; break;
    case 'ab9588': p.vp += 3 * Object.values(S.map.dams).filter(d => d.owner === p.i && d.elev >= 1).length; break;
    case 'febab3': S.q.push({ t: 'ctr', pl: p.i, E: 2 * loc.v }); addEnergy(S, p, 2 * loc.v, true); break;
    case '967a21': p.vp += 3 * p.built.ph; break;
    default: if (RULES.techfx) RULES.techfx(S, p, id, t, loc);
  }
};
// construir gratis (contratos)
TASK.freebuild = (S, t) => {
  const p = S.P[t.pl], s = t.s, note = t.note || '';
  const vmax = (note.match(/value (\d+) or less/) || [])[1];
  const areas = /Plains or Hills/.test(note) ? ['P', 'H', 'B'] : /Plains/.test(note) ? ['P', 'B'] : null;
  const freeRed = /except red/.test(note);
  const eff = { id: '', type: 'W', adv: false };
  const opts = [];
  const mk = (l, txt) => {
    if (l.blocked) return;
    const gc = RULES.freeGeo ? RULES.freeGeo(S, p, s, l) : null;
    if (gc) { const redc = (l.red && (s === 'base' || s === 'ph' || (s === 'elev' && l.owner === null && p.co === 'Japan'))) ? 3 : 0; if (!gc.ok || gc.cr + redc > p.credits) return; txt += gc.txt ? ' [' + gc.txt + ']' : ''; }
    opts.push({ loc: l.id, txt });
  };
  if (s === 'base') { const mine = new Set(Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.basin)); for (const d of Object.values(S.map.dams)) if (d.owner === null && !mine.has(d.basin) && (!areas || areas.includes(basinArea(d.basin))) && (!d.red || !freeRed || true) && (3 * (d.red ? 1 : 0)) <= p.credits) mk(d, 'Base en ' + d.id); }
  else if (s === 'elev') { for (const d of Object.values(S.map.dams)) if (d.owner === p.i && !d.jonly && !d.bridge && d.elev < (p.co === 'Japan' ? 1 : 2) && (!areas || areas.includes(basinArea(d.basin)))) mk(d, 'Elevación en ' + d.id);
    if (p.co === 'Japan') { const mine = new Set(Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.basin)); for (const d of Object.values(S.map.dams)) if (d.owner === null && !mine.has(d.basin) && (!areas || areas.includes(basinArea(d.basin)))) mk(d, 'Elevación sin Base en ' + d.id); } }
  else if (s === 'cond') { for (const c of Object.values(S.map.cond)) if (c.owner === null && (!vmax || c.v + (RULES.condBonus ? RULES.condBonus(S, c) : 0) <= +vmax)) mk(c, 'Conducto ' + c.id + ' (' + c.v + ')'); }
  else { const mine = new Set(Object.values(S.map.phs).filter(d => d.owner === p.i).map(d => d.basin)); for (const d of Object.values(S.map.phs)) if (d.owner === null && !mine.has(d.basin) && (!areas || areas.includes(basinArea(d.basin))) && (d.red ? 3 : 0) <= p.credits) mk(d, 'Central en ' + d.id); }
  if (p.built[s] >= (s === 'ph' ? 4 : 5) || !opts.length) return; // no se puede: se pierde
  if (p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond') && !(p.bzSel && p.bzSel[s] !== undefined)) {
    // Brasil: columna libre; el coste adicional de maquinaria (3ª/4ª/5ª) se paga también en construcciones gratuitas y no se puede evitar
    const cands = bzFree(p, s).filter(c => bzCanPay(p, brazilExtra(c)));
    if (!cands.length) return;
    p.bzSel = p.bzSel || {};
    if (cands.length > 1) { ask(S, t.pl, 'bzfcol', cands.map(c => { const ex = brazilExtra(c); return { col: c, txt: 'Columna ' + (c + 1) + (ex.E || ex.M ? ' (pérdida permanente: ' + (ex.E ? ex.E + ' excavadora ' : '') + (ex.M ? ex.M + ' hormigonera' : '') + ')' : '') }; }), { t }); return; }
    p.bzSel[s] = cands[0];
  }
  /* El texto impreso ("obtienes la recompensa", "Place ... for free") no permite renunciar: la construcción gratis es obligatoria si hay ubicación legal. */
  ask(S, t.pl, 'freeloc', opts, { s });
};
HANDLE.bzfcol = (S, pd, ch) => { const p = S.P[pd.pl]; p.bzSel = p.bzSel || {}; p.bzSel[pd.t.s] = ch.col; S.q.push(pd.t); };
HANDLE.freeloc = (S, pd, o) => {
  if (o.skip) { const pp = S.P[pd.pl]; if (pp.bzSel) delete pp.bzSel[pd.s]; return; }
  const p = S.P[pd.pl], s = pd.s;
  const loc = s === 'cond' ? S.map.cond[o.loc] : (s === 'ph' ? S.map.phs[o.loc] : S.map.dams[o.loc]);
  if ((s === 'base' || s === 'ph') && loc.red) p.credits -= 3; // "gratis salvo costes rojos"
  if (RULES.freeGeo) { const gc = RULES.freeGeo(S, p, s, loc); if (gc && gc.ok) { p.credits -= gc.cr; p.exc -= gc.E; p.mix -= gc.M; p.wheel[0].exc += gc.E; p.wheel[0].mix += gc.M; p.eng -= gc.eng; } }
  if (o.skip === undefined && p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond')) { bzPayReserve(p, brazilExtra(bzIdx(p, s))); p.brPaid = true; }
  placePiece(S, p, s, loc);
};

/* ---------- producción ---------- */
function xc(S, p, x) {
  const cs = (x.chain || [x.cond]).map(id => S.map.cond[id]);
  const g = RULES.prodGeo ? RULES.prodGeo(S, p, x) : null;
  return { gb: g ? g.gb : 0, noCtr: g ? g.noCtr : false, v: cs.reduce((a, c) => a + c.v + (RULES.condBonus ? RULES.condBonus(S, c) : 0), 0), foreign: cs.filter(c => c.owner !== p.i && c.owner >= 0).map(c => c.owner) };
}
function maxDrops(S, p, x) { const d = S.map.dams[x.dam], f = xc(S, p, x).foreign.length; return f ? Math.min(d.water, Math.floor(p.credits / f)) : d.water; }
function prodCandidates(S, p, excludePh) {
  const out = [];
  const jap = (p.co === 'Japan' || p.copiedJapan) && p.built.ph >= 3;
  for (const ph of Object.values(S.map.phs)) {
    if (ph.owner !== p.i || ph.id === excludePh) continue;
    for (const c of Object.values(S.map.cond)) if (c.to === ph.basin && c.owner !== null) {
      for (const d of damsOf(S, c.from)) if ((d.owner === p.i || d.owner === -1) && d.water > 0) out.push({ ph: ph.id, cond: c.id, dam: d.id });
    }
    if (jap) { // Sistemas conectados (Far Companies): cadena de 2 o más sistemas; las centrales y presas que conectan son propias; la presa del primer sistema, propia o neutral; conductos de cualquiera
      const sys = (basin, depth) => {
        const res = [];
        for (const c of Object.values(S.map.cond)) if (c.to === basin && c.owner !== null) {
          for (const d of damsOf(S, c.from)) {
            if ((d.owner === p.i || d.owner === -1) && d.water > 0) res.push({ dam: d.id, chain: [c.id] });
            if (d.owner === p.i && depth < 6 && Object.values(S.map.phs).some(up => up.owner === p.i && up.basin === d.basin)) { const up = { basin: d.basin }; // con varias centrales propias en la misma cuenca la cadena es la misma: se cuenta una sola vez
              const blocked = damsOf(S, up.basin).some(z => z.owner !== null && z.owner !== p.i && z.idx < d.idx /* cualquier otra presa (de jugador o neutral) en el espacio superior recoge el agua e impide la conexión */);
              if (blocked) continue;
              for (const s2 of sys(up.basin, depth + 1)) if (!s2.chain.includes(c.id)) res.push({ dam: s2.dam, chain: s2.chain.concat([c.id]) });
            }
          }
        }
        return res;
      };
      for (const s2 of sys(ph.basin, 0)) if (s2.chain.length >= 2) out.push({ ph: ph.id, cond: s2.chain[s2.chain.length - 1], dam: s2.dam, chain: s2.chain });
    }
  }
  return out;
}
function prodEnergy(S, p, n, c, bonus, noBonus) {
  let e = n * c.v;
  if (hasOff(S, p, 'fiesler') && e < 4) e = 4;
  if (!noBonus) e += bonus + phBonus(p) + (c.gb || 0);
  return e;
}
function canProduce(S, p, bonus, excludePh, noBonus) {
  return prodCandidates(S, p, excludePh).some(x => {
    const c = xc(S, p, x), maxn = maxDrops(S, p, x);
    for (let n = 1; n <= maxn; n++) if (prodEnergy(S, p, n, c, bonus, noBonus) >= 1) return true;
    return false;
  });
}
TASK.prod = (S, t) => {
  const p = S.P[t.pl];
  const cands = prodCandidates(S, p, t.excludePh);
  const opts = cands.filter(x => {
    const c = xc(S, p, x), maxn = maxDrops(S, p, x);
    for (let n = 1; n <= maxn; n++) if (prodEnergy(S, p, n, c, t.bonus, t.noBonus) >= 1) return true; return false;
  }).map(x => ({ x, txt: 'Producir: presa ' + x.dam + ' → ' + (x.chain ? 'sistemas conectados ' + x.chain.join('+') : 'conducto ' + x.cond) + ' → central ' + x.ph }));
  if (t.optional) opts.push({ skip: true, txt: 'No producir' });
  if (!opts.length) return;
  ask(S, t.pl, 'prodsel', opts, { t });
};
HANDLE.prodsel = (S, pd, o) => {
  if (o.skip) return;
  const p = S.P[pd.pl], t = pd.t, x = o.x;
  const c = xc(S, p, x), maxn = maxDrops(S, p, x);
  const opts = [];
  for (let n = 1; n <= maxn; n++) { const e = prodEnergy(S, p, n, c, t.bonus, t.noBonus); if (e >= 1) opts.push({ n, e, txt: n + ' gota(s) → ' + e + ' energía' }); }
  ask(S, pd.pl, 'prodn', opts, { t, x });
};
function prodAfter(S, p, t, x, n, e) {
  const after = [];
  if (p.co === 'Germany' && p.built.ph >= 3 && !t.second) after.push({ t: 'prod', pl: p.i, bonus: 0, noBonus: true, second: true, optional: true, excludePh: x.ph });
  if (p.co === 'Italy' && p.built.ph >= 3) after.push({ t: 'italy', pl: p.i });
  if (!xc(S, p, x).noCtr) after.push({ t: 'ctr', pl: p.i, E: e, fromProd: true, eBefore: p.eBefore });
  if (RULES.afterProd) RULES.afterProd(S, p, x, { n, e }, after);
  after.reverse().forEach(a => S.q.push(a));
  for (let k = 0; k < n; k++) flowDrop(S, S.map.phs[x.ph].basin, { skipPh: true });
}
HANDLE.prodn = (S, pd, o) => {
  const p = S.P[pd.pl], t = pd.t, x = pd.x;
  if (hasOff(S, p, 'octavius')) return octProd(S, pd, o);
  const d = S.map.dams[x.dam];
  d.water -= o.n;
  for (const ow of xc(S, p, x).foreign) { p.credits -= o.n; S.P[ow].credits += o.n; S.P[ow].vp += o.n; }
  p.eBefore = p.energy;
  addEnergy(S, p, o.e, true);
  log(S, p.co + ' produce ' + o.e);
  prodAfter(S, p, t, x, o.n, o.e);
};
/* Dr. Octavius: varias presas conectadas a una misma central; energía = suma (gotas × valor) y los modificadores una sola vez */
const dk = (x) => x.dam + '|' + (x.chain || [x.cond]).join('+');
function octProd(S, pd, o) {
  const p = S.P[pd.pl], t = pd.t, x = pd.x;
  const acc = pd.acc || { ph: x.ph, base: 0, drops: 0, first: x, used: [] };
  const d = S.map.dams[x.dam], c = xc(S, p, x);
  d.water -= o.n; acc.base += o.n * c.v; acc.drops += o.n; acc.used.push(dk(x));
  for (const ow of c.foreign) { p.credits -= o.n; S.P[ow].credits += o.n; S.P[ow].vp += o.n; }
  const more = prodCandidates(S, p, t.excludePh).filter(y => y.ph === acc.ph && !acc.used.includes(dk(y)) && S.map.dams[y.dam].water > 0 && maxDrops(S, p, y) > 0);
  if (more.length) { ask(S, pd.pl, 'octmore', more.map(y => ({ x: y, txt: 'Añadir presa ' + y.dam + ' → ' + (y.chain ? 'sistemas ' + y.chain.join('+') : 'conducto ' + y.cond) })).concat([{ done: true, txt: 'Terminar producción' }]), { t, acc }); return; }
  octFinish(S, pd.pl, t, acc);
}
HANDLE.octmore = (S, pd, o) => {
  if (o.done) { octFinish(S, pd.pl, pd.t, pd.acc); return; }
  const p = S.P[pd.pl], x = o.x, c = xc(S, p, x), maxn = maxDrops(S, p, x), opts = [];
  for (let n = 1; n <= maxn; n++) opts.push({ n, e: n * c.v, txt: n + ' gota(s) → ' + n * c.v + ' energía base' });
  ask(S, pd.pl, 'prodn', opts, { t: pd.t, x, acc: pd.acc });
};
function octFinish(S, pl, t, acc) {
  const p = S.P[pl], x = acc.first;
  let e = acc.base; /* Fiesler y Octavius no pueden coincidir (Sekibo es el único que copia y no es ninguno de los dos) */
  if (!t.noBonus) e += t.bonus + phBonus(p) + (xc(S, p, x).gb || 0);
  p.eBefore = p.energy;
  addEnergy(S, p, e, true); log(S, p.co + ' produce ' + e + ' (varias presas)');
  prodAfter(S, p, t, x, acc.drops, e);
}
TASK.italy = (S, t) => { addEnergy(S, S.P[t.pl], 3, false); };

/* ---------- contratos (cumplir) ---------- */
function needOf(S, p, c) { return Math.max(0, c.need - (p.co === 'France' && p.built.ph >= 3 ? 3 : 0)); }
TASK.ctr = (S, t) => {
  const p = S.P[t.pl]; const opts = [];
  for (const c of p.contracts) if (!c.done) { const cc = contractById(c.id); if (needOf(S, p, cc) <= t.E && (!t.color || cc.tier === t.color)) opts.push({ id: c.id, nat: false, txt: 'Cumplir contrato (' + cc.need + '): ' + cc.raw }); }
  if (!t.noNat) for (const id of S.nat) { const cc = contractById(id); if (needOf(S, p, cc) <= t.E) opts.push({ id, nat: true, txt: 'Contrato nacional (' + cc.need + '): ' + cc.raw }); }
  if (RULES.ctrDisp && (t.fromProd || t.prod)) for (const o of RULES.ctrDisp(S, p, t)) opts.push(o);   // Brasil (Far Companies): Negociación = contrato de la exhibición en lugar de uno propio/nacional
  if (!opts.length) return;
  opts.push({ skip: true, txt: 'No cumplir contrato' });
  ask(S, t.pl, 'ctr', opts, { E: t.E, fromProd: t.fromProd, prod: t.fromProd || t.prod, neg: t.neg, eBefore: t.eBefore });
};
HANDLE.ctr = (S, pd, o) => {
  if (o.skip) return; const p = S.P[pd.pl]; const cc = contractById(o.id);
  if (o.disp) { S.cup[o.k].splice(o.ix, 1); p.eng -= 1; p.contracts.push({ id: o.id, done: true }); }   // Negociación: 1 ingeniero a la Oficina de contratos
  else if (o.nat) { S.nat.splice(S.nat.indexOf(o.id), 1); p.contracts.push({ id: o.id, done: true }); }
  else p.contracts.find(c => c.id === o.id && !c.done).done = true;
  log(S, p.co + ' cumple contrato ' + cc.need);
  if (pd.fromProd && hasOff(S, p, 'franz') && pd.eBefore !== undefined) p.energy = pd.eBefore + Math.max(0, p.energy - pd.eBefore - cc.need);
  if (RULES.contractDone) RULES.contractDone(S, p, o.id);
  if (p.lucTemp) p.lucTemp = false;   // tras cumplir uno, el límite vuelve a 3
  if ((p.off === 'luciani' || (p.copied === 'luciani' && p.turbine)) && pd.E - needOf(S, p, cc) >= 1) S.q.push({ t: 'ctr', pl: p.i, E: pd.E - needOf(S, p, cc), prod: pd.prod, neg: pd.neg || !!o.disp });
  S.q.push({ t: 'fx', pl: p.i, list: cc.fx.map(f => Object.assign({}, f)), i: 0 });
};

/* ---------- acciones de gestión ---------- */
function mgmtOptions(S, p) {
  const out = [];
  for (const r of DATA.mgmt.rows) {
    if (rowBlocked(S, r)) continue;
    const st = S.mg[r.id];
    if (r.unlimited) { for (let n = 1; n <= p.eng; n++) out.push({ a: 'mg', row: r.id, side: 'B', n, txt: 'Banco: ' + n + ' ingenieros → ' + n + ' créditos' }); continue; }
    for (const side of ['L', 'R']) {
      const sp = r[side]; if (!sp || (st[side] !== null && !r.multi)) continue;
      const fee = sp.fee || 0; const act = r.act;
      const cost = fee + (act.cost || 0);
      if (sp.eng > p.eng || cost > p.credits) continue;
      if (!rowFeasible(S, p, r, cost)) continue;
      out.push({ a: 'mg', row: r.id, side, eng1: sp.eng === 1, txt: r.id + (side === 'L' ? ' izq' : ' der') + ' (' + sp.eng + ' ing)' });
    }
  }
  const PT = DATA.mgmt.patent;
  S.patent.forEach((id, ix) => { if (id && p.eng >= PT.eng && p.credits >= PT.cost) out.push({ a: 'mg', row: 'PAT', ix, side: 'P', txt: 'Oficina de patentes: ' + id }); });
  return out;
}
function rowFeasible(S, p, r, cost) {
  const a = r.act;
  if (RULES.rowFeasible && RULES.rowFeasible(S, p, r) === false) return false;
  if (a.type === 'produce') { const q = Object.assign({}, p, { credits: p.credits - cost }); return canProduce(S, q, a.bonus, null, false); }
  if (a.type === 'contract') return ['green', 'yellow', 'red'].some(k => S.cup[k].length);
  return true;
}
function startMg(S, p, o) {
  if (o.row === 'PAT') {
    const PT = DATA.mgmt.patent; p.eng -= PT.eng; p.credits -= PT.cost;
    const id = S.patent[o.ix]; S.patent[o.ix] = null;
    const a = advById(id); p.techs.push({ id, type: a.set === 'exp' ? 'D' : a.type === '' ? 'W' : a.type, adv: true }); p.advN++;
    S.q.push({ t: 'endturn', pl: p.i }); return;
  }
  const r = DATA.mgmt.rows.find(x => x.id === o.row), a = r.act;
  if (o.side === 'B') { p.eng -= o.n; p.credits += o.n; S.q.push({ t: 'endturn', pl: p.i }); return; }
  const sp = r[o.side]; p.eng -= sp.eng; if (!r.multi) S.mg[r.id][o.side] = p.i;
  p.credits -= (sp.fee || 0) + (a.cost || 0);
  S.q.push({ t: 'endturn', pl: p.i });
  switch (a.type) {
    case 'produce': p.turbine = true; S.q.push({ t: 'prod', pl: p.i, bonus: a.bonus }); break;
    case 'water': S.q.push({ t: 'wm', pl: p.i, left: a.drops, now: a.immediate, first: true }); break;
    case 'rotate': rotateWheel(S, p, a.n); break;
    case 'buy': p.exc += a.exc; p.mix += a.mix; break;
    case 'contract': S.q.push({ t: 'ctake', pl: p.i, left: a.take }); break;
    default: if (RULES.mgmt) RULES.mgmt(S, p, a, r, o); else throw new Error('mg ' + a.type);
  }
}
TASK.wm = (S, t) => {
  if (t.left <= 0) return;
  const opts = hsOpts(S, S.P[t.pl], t.now);
  if (!t.first && !t.now) opts.push({ skip: true, txt: 'No colocar más' });
  t.left--; t.first = false; S.q.push(t);
  ask(S, t.pl, 'hsdrop', opts, { now: t.now });
};
const _hd = HANDLE.hsdrop;
HANDLE.hsdrop = (S, pd, o) => {
  if (o.skip) { const top = S.q[S.q.length - 1]; if (top && top.t === 'wm') S.q.pop(); else if (o.fxskip && top && top.t === 'fx') { const f = top.list[top.i]; if (f) f.n = 0; } return; }
  _hd(S, pd, o);
};
TASK.ctake = (S, t) => {
  if (t.left <= 0) return;
  const opts = [];
  for (const k of ['green', 'yellow', 'red']) S.cup[k].forEach((id, ix) => opts.push({ k, ix, id, txt: 'Contrato ' + k + ' (' + contractById(id).need + '): ' + contractById(id).raw }));
  if (!opts.length) return;
  t.left--; S.q.push(t);
  ask(S, t.pl, 'ctake', opts, {});
};
HANDLE.ctake = (S, pd, o) => { const p = S.P[pd.pl]; S.cup[o.k].splice(o.ix, 1); p.contracts.push({ id: o.id, done: false }); };

/* ---------- puntuación / fin de ronda ---------- */
function sectionOf(e) { let s = -1; DATA.energy.sectionStart.forEach((v, i) => { if (e >= v) s = i; }); return s; }
function bonusValue(S, p, id) {
  const cnt = (s) => p.built[s];
  switch (id) {
    case 'e28fc9': return 5 * cnt('ph'); case 'effa8f': return 4 * cnt('cond'); case '8e7775': return 4 * cnt('elev'); case 'acfa85': return 4 * cnt('base');
    case '33990a': return 4 * p.advN; case '5ca726': return 2 * p.contracts.filter(c => c.done).length;
    default: return RULES.bonusValue ? RULES.bonusValue(S, p, id) : 0;
  }
}
TASK.scoring = (S, t) => {
  S.phase = 'scoring';
  if (inform(S, t, S.opts.humans[0], 'Puntuación de fin de ronda: se otorgan PV automáticamente según la energía producida y las condiciones de la ronda.')) return;
  const P = S.P;
  const act = P.filter(p => p.energy >= 1);
  if (act.length) {
    const mx = Math.max(...act.map(p => p.energy)); const first = act.filter(p => p.energy === mx);
    if (first.length > 1) { const v = Math.ceil((DATA.energy.first + DATA.energy.second) / first.length); first.forEach(p => { p.vp += v; }); }
    else { first[0].vp += DATA.energy.first; const rest = act.filter(p => p.energy < mx); if (rest.length) { const m2 = Math.max(...rest.map(p => p.energy)); const sec = rest.filter(p => p.energy === m2); sec.forEach(p => { p.vp += sec.length > 1 ? 1 : DATA.energy.second; }); } }
  }
  for (const p of P) { const pos = energyPos(p); p.credits += creditsFor(pos); if (pos === 0) p.vp += DATA.energy.vpAt0; }
  const bid = S.bonus[S.round - 1];
  for (const p of P) {
    if (p.energy < 6) continue;
    const behind = Math.max(0, (S.round - 1) - sectionOf(energyPos(p)));
    p.vp += Math.max(0, bonusValue(S, p, bid) - 4 * behind);
  }
  if (RULES.afterScoring) RULES.afterScoring(S);
  if (S.round >= 5) { S.q.push({ t: 'final' }); S.q.splice(0, S.q.length - 1); }
};
TASK.endround = (S, t) => {
  S.phase = 'endround';
  if (inform(S, t, S.opts.humans[0], 'Fin de ronda: se recalcula el orden de turno según la energía producida, se reinicia la energía y se repone el mercado de patentes.')) return;
  const prev = S.order.slice();
  const idx = (i) => prev.indexOf(i);
  const ord = S.P.map(p => p.i).sort((a, b) => S.P[a].energy - S.P[b].energy || idx(b) - idx(a));
  S.order = ord;
  for (const p of S.P) { p.energyLast = p.energy; p.energy = hasOff(S, { off: p.off, copied: null }, 'franz') ? (p.energy >= S.round * 6 ? S.round * 6 : p.energy) : 0; }
  S.patent = []; refillPatent(S);
  if (RULES.endround) RULES.endround(S);
  S.q.push({ t: 'newround' });
};
/* ---------- final ---------- */
function objValue(S, p, id) {
  const M = S.map;
  const pieces = []; // {basin, area, red, type}
  for (const d of Object.values(M.dams)) if (d.owner === p.i) { pieces.push({ b: d.basin, red: d.red, t: 'base' }); for (let k = 0; k < d.elev; k++) pieces.push({ b: d.basin, red: false, t: 'elev' }); }
  for (const c of Object.values(M.cond)) if (c.owner === p.i) pieces.push({ b: c.from, red: false, t: 'cond' });
  for (const h of Object.values(M.phs)) if (h.owner === p.i) pieces.push({ b: h.basin, red: h.red, t: 'ph' });
  const byB = {}; pieces.forEach(x => { byB[x.b] = (byB[x.b] || 0) + 1; });
  switch (id) {
    case 'fc3a6a': return Object.keys(byB).length;
    case '13aa5e': return Object.entries(byB).filter(([b, n]) => n >= 3 && DATA.map.basins[b].area !== 'B').length;
    case '9d40e5': case 'b9b2ee': {
      const r = { M: 0, H: 0, P: 0 }; pieces.forEach(x => { const a = DATA.map.basins[x.b].area; r[a === 'B' ? 'P' : a]++; });
      return id === '9d40e5' ? Math.max(r.M, r.H, r.P) : Math.min(r.M, r.H, r.P);
    }
    case '8f70b6': return pieces.filter(x => x.red && (x.t === 'base' || x.t === 'ph')).length;
    case 'b31f84': {
      let n = 0;
      for (const d of Object.values(M.dams)) if (d.owner === p.i) {
        const ok = Object.values(M.cond).some(c => c.owner === p.i && c.from === d.basin && Object.values(M.phs).some(h => h.owner === p.i && h.basin === c.to));
        if (ok) n++;
      }
      return n;
    }
    default: return RULES.objValue ? RULES.objValue(S, p, id) : 0;
  }
}
function rankPoints(vals, pts) { // vals: array of {i,v}; devuelve vp por i
  const res = {}; const arr = vals.filter(x => x.v > 0).sort((a, b) => b.v - a.v);
  let pos = 0;
  while (pos < arr.length) {
    let e = pos; while (e + 1 < arr.length && arr[e + 1].v === arr[pos].v) e++;
    let sum = 0; for (let k = pos; k <= e; k++) sum += pts[k] || 0;
    const each = Math.ceil(sum / (e - pos + 1));
    for (let k = pos; k <= e; k++) res[arr[k].i] = each;
    pos = e + 1;
  }
  return res;
}
TASK.final = (S) => {
  S.phase = 'final';
  const pts = DATA.energy.objectiveVP;
  const r = rankPoints(S.P.map(p => ({ i: p.i, v: objValue(S, p, S.objective) })), pts);
  for (const p of S.P) { p.vp += r[p.i] || 0; p.vp += Math.floor((p.credits + p.exc + p.mix + (p.xm || 0)) / 5); /* los comodines de maquinaria (Excamixers de Audia) de la reserva personal cuentan como recursos */ }
  for (const d of Object.values(S.map.dams)) if (d.owner !== null && d.owner >= 0) S.P[d.owner].vp += d.water;
  if (RULES.final) RULES.final(S);
  S.over = true;
  const best = [...S.P].sort((a, b) => b.vp - a.vp || b.energy - a.energy);
  S.winner = best[0].i;
};

/* ---------- API ---------- */
/* Excamixers (Elon Audia): comodines de maquinaria */
const canMach = (p, E, M) => Math.max(0, E - p.exc) + Math.max(0, M - p.mix) <= (p.xm || 0);
function payMach(p, E, M) { const xe = Math.max(0, E - p.exc), xm = Math.max(0, M - p.mix); p.exc -= E - xe; p.mix -= M - xm; p.xm = (p.xm || 0) - xe - xm; return { xe, xm }; }
const API = { xc, maxDrops, bzIdx, bzFree, bzCanPay, bzPayReserve, brazilExtra, canMach, payMach, needOf, freeBuildOptions, basinArea, startBuild, getLoc, limitOf, prodCandidates, prodEnergy, mgmtOptions, turnOptions, phBonus, energyPos, damsOf, newGame, choose, clone, run, RULES, DATA, TASK, HANDLE, ask, inform, flowDrop, rotateWheel, placePiece, addEnergy, hasOff, damCap, contractById, advById, objValue, rankPoints, hsOpts, plans, canProduce, log, rnd, shuffle, effOff, constructOptions };
if (typeof module !== 'undefined') module.exports = API; else root.Barrage = API;
})(typeof window !== 'undefined' ? window : globalThis);
