/* Expansión Leeghwater: Obras Externas, Edificios Privados, Países Bajos, oficiales nuevos (Leslie, Margot, Luciani, Tommaso). */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE, DATA } = B;
const ask = B.ask;

const EXT = [
  { id: '28ccf9', tier: 'C', exc: 2, mix: 4, fx: [{ t: 'vp', n: 8 }, { t: 'rot', n: 3 }] },
  { id: '420a31', tier: 'C', exc: 6, mix: 0, fx: [{ t: 'vp', n: 5 }, { t: 'fulfill', max: 99 }] },
  { id: '11024c', tier: 'C', exc: 3, mix: 2, fx: [{ t: 'vp', n: 6 }, { t: 'now', n: 2 }] },
  { id: 'ae08e3', tier: 'C', exc: 5, mix: 0, fx: [{ t: 'vp', n: 6 }, { t: 'mix', n: 3 }] },
  { id: 'be3463', tier: 'C', exc: 0, mix: 5, fx: [{ t: 'vp', n: 10 }, { t: 'now', n: 1 }] },
  { id: '7cedc7', tier: 'A', exc: 1, mix: 0, fx: [{ t: 'c', n: 3 }, { t: 'fulfill', max: 4 }] },
  { id: '27321f', tier: 'A', exc: 1, mix: 1, fx: [{ t: 'c', n: 2 }, { t: 'build', s: 'powerhouse', note: 'for free (except red costs)' }] },
  { id: '1178c1', tier: 'A', exc: 0, mix: 1, fx: [{ t: 'c', n: 3 }, { t: 'rot', n: 2 }] },
  { id: '215486', tier: 'A', exc: 0, mix: 2, fx: [{ t: 'vp', n: 4 }, { t: 'build', s: 'base', note: 'in the Plains for free (except red costs)' }] },
  { id: 'add12e', tier: 'A', exc: 2, mix: 0, fx: [{ t: 'c', n: 4 }, { t: 'adv' }] },
  { id: '4a15be', tier: 'B', exc: 4, mix: 0, fx: [{ t: 'vp', n: 4 }, { t: 'hs', n: 2 }, { t: 'rot', n: 2 }] },
  { id: '592cb5', tier: 'B', exc: 0, mix: 4, fx: [{ t: 'vp', n: 2 }, { t: 'build', s: 'elevation' }, { t: 'build', s: 'elevation' }] },
  { id: '115eb4', tier: 'B', exc: 0, mix: 3, fx: [{ t: 'c', n: 3 }, { t: 'build', s: 'conduit', note: 'of value 4 or less for free' }, { t: 'vp', n: 3 }] },
  { id: 'a3664d', tier: 'B', exc: 2, mix: 1, fx: [{ t: 'c', n: 5 }, { t: 'prodE', n: 6 }] },
  { id: 'e042fa', tier: 'B', exc: 3, mix: 0, fx: [{ t: 'vp', n: 5 }, { t: 'e', n: 6 }] },
];
// Edificios privados oficiales (10): coste exc/mix, PV final, ingenieros izq/dcha, tasa (+3 créditos) en espacios derechos, coste en créditos de la acción
const PB = {
  '07d0d1': { name: 'Control Station', cE: 4, cM: 3, vp: 5, L: 2, R: 2, fee: 3, cost: 0, act: 'prod3' },
  '222292': { name: 'Energy Relay Field', cE: 4, cM: 1, vp: 4, L: 1, R: 1, fee: 3, cost: 1, act: 'relay' },
  '73746a': { name: 'Loan Agency', cE: 1, cM: 3, vp: 4, L: 1, R: 2, fee: 0, cost: 0, act: 'loan' },
  '4b314a': { name: 'Cofferdam', cE: 2, cM: 1, vp: 3, L: 1, R: 1, fee: 3, cost: 0, act: 'coffer' },
  'd42228': { name: 'Research Lab', cE: 2, cM: 2, vp: 4, L: 1, R: 1, fee: 3, cost: 0, act: 'lab' },
  'e22fdf': { name: 'Robot Factory', cE: 1, cM: 5, vp: 5, L: 2, R: 2, fee: 3, cost: 1, act: 'robot' },
  '410826': { name: 'Development Office', cE: 1, cM: 2, vp: 3, L: 1, R: 1, fee: 3, cost: 0, act: 'dev' },
  '509aef': { name: 'Customer Office', cE: 3, cM: 5, vp: 7, L: 2, R: 2, fee: 3, cost: 3, act: 'cust' },
  '31793f': { name: 'Wind Farm', cE: 6, cM: 2, vp: 5, L: 2, R: 2, fee: 3, cost: 2, act: 'wind' },
  '0cd053': { name: 'Financial Division', cE: 3, cM: 4, vp: 6, L: 1, R: 2, fee: 0, cost: 0, act: 'fin' },
};
const ROWMIN = [3, 3, 3, 4, 4]; // marca "3+" / "4" del espacio superior derecho (bloqueado si hay menos jugadores)

function hasOpt(S) { return S.opts.exp && S.opts.exp.lee; }
RULES.setups = RULES.setups || [];
RULES.setups.push((S) => {
  if (!hasOpt(S)) return;
  const by = (t) => B.shuffle(S, EXT.filter(e => e.tier === t && !e.only).map(e => e.id));
  S.ext = { A: by('A'), B: by('B'), C: by('C'), up: [] };
  refillExt(S, true);
  const ids = B.shuffle(S, Object.keys(PB).filter(k => !PB[k].only || PB[k].only === S.opts.map)).slice(0, 5);
  S.pb = ids.map((id, ix) => ({ id, ix, min: ROWMIN[ix], sp: [{ id: 'TL', red: false, owner: null }, { id: 'TR', red: false, owner: null, marked: true }, { id: 'BL', red: true, owner: null }, { id: 'BR', red: true, owner: null }], L: null, R: [] }));
});
B.EXT = EXT; B.PB = PB;
/* expansiones de mapa con Leeghwater: añade sus obras externas (1 por nivel), baraja cada pila y retira 1 al azar de cada una */
B.addExtSet = (S, ids) => {
  if (!hasOpt(S)) return;
  const all = [].concat(S.ext.A, S.ext.B, S.ext.C, S.ext.up.filter(Boolean), ids);
  for (const t of ['A', 'B', 'C']) { const l = B.shuffle(S, all.filter(id => EXT.find(e => e.id === id).tier === t)); l.pop(); S.ext[t] = l; }
  refillExt(S, true);
};
function refillExt(S, init) {
  S.ext.up = [];
  while (S.ext.up.length < 3) { const k = ['A', 'B', 'C'].find(x => S.ext[x].length); if (!k) break; S.ext.up.push(S.ext[k].pop()); }
}
const extById = (id) => EXT.find(e => e.id === id);
const EXTN = { vp: 'PV', c: 'créditos', exc: 'exc', mix: 'horm', now: 'gotas inmediatas', hs: 'gotas', rot: 'giros', e: 'energía', mach: 'maquinaria' };
function extRew(e) { return (e.fx || []).map(f => f.t === 'fulfill' ? 'cumplir contratos' : f.t === 'adv' ? 'tec. avanzada' : f.t === 'prodE' ? 'producir energía' : (f.n !== undefined ? f.n + ' ' : '') + (EXTN[f.t] || f.t)).join(' + '); }
RULES.newround = (S) => { if (!hasOpt(S)) return; for (const t of S.pb) { t.L = null; t.R = []; } };
RULES.endround = (S) => { if (hasOpt(S)) refillExt(S); };
RULES.makePlayer = (S, p) => {
  p.pbs = []; p.extDone = 0; p.pbUsed = {};
  if (!hasOpt(S)) return;
  if (p.off === 'leslie') p.techs.push({ id: 'leslie', type: 'L', adv: false });
  if (p.co === 'Netherlands') { /* tech básica Edificios ya añadida */ }
};

/* ---------- ubicaciones de Edificio ---------- */
RULES.bldLocs = (S, p) => {
  const out = [];
  if (!hasOpt(S)) return out;
  S.pb.forEach((t, ix) => {
    if (t.sp.some(s => s.owner === p.i)) return;
    for (const s of t.sp) {
      if (s.owner !== null) continue;
      if (s.marked && S.np < t.min) continue;
      const d = PB[t.id];
      out.push({ id: 'pb' + ix + '.' + s.id, ix, sp: s.id, cE: d.cE, cM: d.cM, red: s.red, txt: 'Edificio ' + d.name + (s.red ? ' (rojo +3)' : '') + ' [' + s.id + ']' });
    }
  });
  return out;
};
RULES.bldLoc = (S, id) => { const m = /^pb(\d+)\.(\w+)$/.exec(id); const ix = +m[1]; const d = PB[S.pb[ix].id]; const sp = S.pb[ix].sp.find(x => x.id === m[2]); return { id, ix, sp: m[2], cE: d.cE, cM: d.cM, red: sp.red }; };
RULES.placeBld = (S, p, loc) => {
  const t = S.pb[loc.ix]; t.sp.find(x => x.id === loc.sp).owner = p.i; p.pbs.push(loc.ix);
  B.log(S, p.co + ' construye edificio ' + PB[t.id].name);
};
// efectos de tecnologías avanzadas de Edificio
const _tf = RULES.techfx;
RULES.techfx = (S, p, id, t, loc) => {
  if (id === '742997') { // usar la acción del edificio sin ingenieros
    S.q.push({ t: 'pbact', pl: p.i, ix: loc.ix, free: true });
  } else if (id === '091955') { p.vp += PB[S.pb[loc.ix].id].vp; }
};

/* ---------- opciones de turno ---------- */
RULES.turnExtra = (S, p, o) => {
  if (!hasOpt(S)) return;
  // Obras externas
  S.ext.up.forEach((id, ix) => {
    if (!id || S.ext.taken && S.ext.taken[ix]) return;
    const e = extById(id);
    if (p.eng >= 2 && B.canMach(p, e.exc, e.mix)) o.push({ a: 'ew', ix, id, txt: 'Obra externa (' + e.exc + ' exc, ' + e.mix + ' horm → ' + extRew(e) + ')' });
    if (p.eng >= 2 && p.techs.some(t => t.id === 'leslie') && B.canMach(p, e.exc, e.mix)) o.push({ a: 'ew', ix, id, leslie: true, txt: 'Obra externa con la ficha de Leslie (maquinaria a la rueda): ' + e.exc + ' exc, ' + e.mix + ' horm → ' + extRew(e) });
  });
  // Edificios privados
  S.pb.forEach((t, ix) => {
    if (!p.pbs.includes(ix) || p.pbUsed[ix] === S.round) return;
    const d = PB[t.id];
    const side = t.L === null ? 'L' : (t.R.length < 3 ? 'R' : null); if (!side) return;
    const eng = side === 'L' ? d.L : d.R, fee = side === 'R' ? d.fee : 0;
    if (eng <= p.eng && fee + d.cost <= p.credits && pbFeasible(S, p, d, fee + d.cost)) o.push({ a: 'pb', ix, side, eng1: eng === 1, txt: d.name + (side === 'L' ? ' (izq)' : ' (dcha +' + fee + ')') });
  });
  // Margot Fouché
  // Sekibo copiando a Margot: acción especial de un Edificio privado activado colocando 1 ingeniero en el Banco, sin recibir créditos del Banco (apéndice 4 de Leeghwater)
  if (p.copied === 'margot' && p.off !== 'margot' && p.eng >= 1) p.pbs.forEach(ix => { const d = PB[S.pb[ix].id]; if (d.cost <= p.credits && pbFeasible(S, p, d, d.cost)) o.push({ a: 'margot', copy: true, ix, eng1: true, txt: 'Banco (Margot copiada): acción de ' + d.name }); });
  // Sekibo copiando a Leslie: Obra externa sin la loseta especial: la maquinaria va al segmento abierto de la rueda y se gira 1 segmento
  if (p.copied === 'leslie' && p.off !== 'leslie') S.ext.up.forEach((id, ix) => { if (!id || S.ext.taken && S.ext.taken[ix]) return; const e = extById(id); if (p.eng >= 2 && !p.wheel[0].tech && B.canMach(p, e.exc, e.mix)) o.push({ a: 'ew', ix, id, leslie: true, lcopy: true, txt: 'Obra externa (Leslie copiada: maquinaria a la rueda): ' + e.exc + ' exc, ' + e.mix + ' horm → ' + extRew(e) }); });
  if (p.off === 'margot' && !p.margotUsed && p.eng >= 1) p.pbs.forEach(ix => { const d = PB[S.pb[ix].id]; if (d.cost <= p.credits && pbFeasible(S, p, d, d.cost)) o.push({ a: 'margot', ix, eng1: true, txt: 'Margot: acción de ' + d.name }); });
};
function pbFeasible(S, p, d, cost) {
  const cr = p.credits - cost;
  switch (d.act) {
    case 'prod3': return B.canProduce(S, Object.assign({}, p, { credits: cr }), 3, null, false);
    case 'coffer': return Object.values(S.map.dams).some(x => x.owner !== null && (x.owner === -1 || x.owner === p.i) && x.water < B.damCap(S, x));
    case 'lab': return p.wheel.some(w => Math.floor((w.exc + w.mix) / 2) > 0);
    case 'dev': return p.wheel.some(w => w.tech);
    case 'cust': return p.contracts.some(c => !c.done);
    case 'loan': return S.ext.up.some((id, ix) => id && cr >= 2 * (extById(id).exc + extById(id).mix));
    default: return RULES.pbFeasible ? RULES.pbFeasible(S, p, d, cr) : true;
  }
}
const _th = RULES.turnHandle;
RULES.turnHandle = (S, p, o) => {
  if (o.a === 'ew') { doExt(S, p, o); return true; }
  if (o.a === 'pb') {
    const t = S.pb[o.ix], d = PB[t.id];
    if (o.side === 'L') { t.L = p.i; p.eng -= d.L; } else { t.R.push(p.i); p.eng -= d.R; p.credits -= d.fee; }
    p.pbUsed[o.ix] = S.round; S.q.push({ t: 'endturn', pl: p.i }); S.q.push({ t: 'pbact', pl: p.i, ix: o.ix }); return true;
  }
  if (o.a === 'margot') { p.eng -= 1; if (!o.copy) p.margotUsed = true; S.q.push({ t: 'endturn', pl: p.i }); S.q.push({ t: 'pbact', pl: p.i, ix: o.ix }); return true; }
  return false;
};
function doExt(S, p, o) {
  const e = extById(o.id); p.eng -= 2;
  S.ext.up[o.ix] = null;
  p.extDone++; p.extMach = (p.extMach || 0) + e.exc + e.mix;
  if (o.leslie) {
    const i = p.techs.findIndex(t => t.id === 'leslie'); const tech = o.lcopy ? null : p.techs.splice(i, 1)[0];
    p.wheel[0].tech = tech; { const r = B.payMach(p, e.exc, e.mix); p.wheel[0].exc += e.exc - r.xe; p.wheel[0].mix += e.mix - r.xm; p.wheel[0].xm = (p.wheel[0].xm || 0) + r.xe + r.xm; } B.rotateWheel(S, p, 1);
  } else { B.payMach(p, e.exc, e.mix); }
  S.q.push({ t: 'endturn', pl: p.i });
  S.q.push({ t: 'fx', pl: p.i, list: e.fx.map(f => Object.assign({}, f)), i: 0 });
}
/* ---------- acciones de edificios ---------- */
TASK.pbact = (S, t) => {
  const p = S.P[t.pl], d = PB[S.pb[t.ix].id];
  if (!t.free) { /* costes ya pagados salvo el coste de acción, se paga aquí */ }
  else if (p.credits < d.cost || !pbFeasible(S, p, d, d.cost)) { B.log(S, p.co + ' no puede usar la acción gratuita de ' + d.name + ' (no puede pagar su coste)'); return; }
  const pay = (n) => { p.credits -= n; };
  switch (d.act) {
    case 'prod3': pay(d.cost); S.q.push({ t: 'prod', pl: p.i, bonus: 3 }); break;
    case 'relay': pay(d.cost); B.addEnergy(S, p, 4, false); break;
    case 'loan': S.q.push({ t: 'loan', pl: p.i }); break;
    case 'coffer': {
      const opts = Object.values(S.map.dams).filter(x => x.owner !== null && (x.owner === -1 || x.owner === p.i) && x.water < B.damCap(S, x)).map(x => ({ dam: x.id, txt: 'Gota en presa ' + x.id }));
      if (opts.length) ask(S, p.i, 'cofferdam', opts); break;
    }
    case 'lab': S.q.push({ t: 'lab', pl: p.i }); break;
    case 'robot': pay(d.cost); S.q.push({ t: 'fx', pl: p.i, list: [{ t: 'mach', n: 2 }], i: 0 }); break;
    case 'dev': {
      const opts = []; p.wheel.forEach((w, seg) => { if (w.tech) opts.push({ seg, txt: 'Devolver ficha ' + w.tech.id }); });
      if (opts.length) ask(S, p.i, 'devoffice', opts); break;
    }
    case 'cust': pay(d.cost); S.q.push({ t: 'fx', pl: p.i, list: [{ t: 'fulfill', max: 99 }], i: 0 }); break;
    case 'wind': pay(d.cost); S.q.push({ t: 'fx', pl: p.i, list: [{ t: 'prodE', n: 5 }], i: 0 }); break;
    case 'fin': p.credits += 5; break;
  }
};
HANDLE.cofferdam = (S, pd, o) => { S.map.dams[o.dam].water++; };
HANDLE.devoffice = (S, pd, o) => { const p = S.P[pd.pl]; const w = p.wheel[o.seg]; p.techs.push(w.tech); w.tech = null; };
TASK.lab = (S, t) => {
  const p = S.P[t.pl]; const opts = [];
  p.wheel.forEach((w, seg) => { const n = Math.floor((w.exc + w.mix) / 2); if (n > 0) opts.push({ seg, n, txt: 'Segmento ' + seg + ': recuperar ' + n }); });
  if (opts.length) ask(S, t.pl, 'labseg', opts);
};
HANDLE.labseg = (S, pd, o) => { S.q.push({ t: 'labtake', pl: pd.pl, seg: o.seg, left: o.n }); };
TASK.labtake = (S, t) => {
  if (t.left <= 0) return; const p = S.P[t.pl], w = p.wheel[t.seg];
  const opts = []; if (w.exc > 0) opts.push({ m: 'exc', txt: 'Excavadora' }); if (w.mix > 0) opts.push({ m: 'mix', txt: 'Hormigonera' });
  if (!opts.length) return; t.left--; S.q.push(t); ask(S, t.pl, 'labm', opts, { seg: t.seg });
};
HANDLE.labm = (S, pd, o) => { const p = S.P[pd.pl]; p.wheel[pd.seg][o.m]--; p[o.m]++; };
TASK.loan = (S, t) => {
  const p = S.P[t.pl]; const opts = [];
  S.ext.up.forEach((id, ix) => { if (!id) return; const e = extById(id); const c = 2 * (e.exc + e.mix); if (p.credits >= c) opts.push({ ix, id, c, txt: 'Obra externa pagando ' + c + ' créditos (' + e.exc + ' exc, ' + e.mix + ' horm → ' + extRew(e) + ')' }); });
  if (opts.length) ask(S, t.pl, 'loan', opts);
};
HANDLE.loan = (S, pd, o) => { const p = S.P[pd.pl]; p.credits -= o.c; S.ext.up[o.ix] = null; p.extDone++; S.q.push({ t: 'fx', pl: p.i, list: extById(o.id).fx.map(f => Object.assign({}, f)), i: 0 }); };

/* ---------- efectos nuevos para fx ---------- */
RULES.fx = (S, t, f) => {
  if (f.t === 'fulfill') { t.i++; S.q.push(t); S.q.push({ t: 'fulfill', pl: t.pl, max: f.max }); return true; }
  if (f.t === 'adv') { t.i++; S.q.push(t); S.q.push({ t: 'advfree', pl: t.pl }); return true; }
  if (f.t === 'prodE') { t.i++; S.q.push(t); S.q.push({ t: 'prodE', pl: t.pl, n: f.n }); return true; }
  return false;
};
TASK.fulfill = (S, t) => {
  const p = S.P[t.pl]; const opts = [];
  for (const c of p.contracts) if (!c.done) { const cc = B.contractById(c.id); if (cc.need <= t.max) opts.push({ id: c.id, txt: 'Cumplir sin energía (' + cc.need + '): ' + cc.raw }); }
  if (!opts.length) return; /* obligatorio: el texto impreso no permite renunciar a la recompensa */
  ask(S, t.pl, 'fulfill', opts);
};
HANDLE.fulfill = (S, pd, o) => { if (o.skip) return; const p = S.P[pd.pl]; p.contracts.find(c => c.id === o.id && !c.done).done = true; if (RULES.contractDone) RULES.contractDone(S, p, o.id); S.q.push({ t: 'fx', pl: p.i, list: B.contractById(o.id).fx.map(f => Object.assign({}, f)), i: 0 }); };
TASK.advfree = (S, t) => {
  const opts = []; S.patent.forEach((id, ix) => { if (id) opts.push({ ix, id, txt: 'Tecnología avanzada ' + id }); });
  if (!opts.length) return; /* obligatorio: «take ... for free» */ ask(S, t.pl, 'advfree', opts);
};
HANDLE.advfree = (S, pd, o) => { if (o.skip) return; const p = S.P[pd.pl]; const id = S.patent[o.ix]; S.patent[o.ix] = null; const a = B.advById(id); p.techs.push({ id, type: a.set === 'exp' ? 'D' : a.type === '' ? 'W' : a.type, adv: true }); p.advN++; };
TASK.prodE = (S, t) => { const p = S.P[t.pl]; B.addEnergy(S, p, t.n, true); S.q.push({ t: 'ctr', pl: t.pl, E: t.n }); };

/* ---------- Países Bajos ---------- */
RULES.afterProd = (S, p, x, o, after) => {
  if (p.co === 'Netherlands' && p.built.ph >= 3) after.unshift({ t: 'nether', pl: p.i, dam: x.dam });
};
TASK.nether = (S, t) => {
  const p = S.P[t.pl];
  const opts = Object.values(S.map.dams).filter(d => d.owner === p.i && d.id !== t.dam && d.water < B.damCap(S, d)).map(d => ({ dam: d.id, txt: 'Gota extra en ' + d.id }));
  if (!opts.length) return; opts.push({ skip: true, txt: 'No añadir' }); ask(S, t.pl, 'nether', opts);
};
HANDLE.nether = (S, pd, o) => { if (!o.skip) S.map.dams[o.dam].water++; };

/* ---------- puntuación ---------- */
const _bv = RULES.bonusValue;
RULES.bonusValue = (S, p, id) => { if (id === 'cee5e3') return 5 * p.extDone; if (id === '7a7746') return 4 * p.pbs.length; return 0; };
RULES.final = (S) => { if (!hasOpt(S)) return; for (const p of S.P) for (const ix of p.pbs) p.vp += PB[S.pb[ix].id].vp; };

if (typeof module !== 'undefined') module.exports = { EXT, PB };
})(typeof window !== 'undefined' ? window : globalThis);
