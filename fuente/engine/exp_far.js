/* Far Companies: Brasil (Negociación). Japón: elevación sin base en core.js; Sistemas conectados pendiente. */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE } = B; const ask = B.ask;
// Ingresos del tablero de Brasil (imagen cb_f1cfa0; clave = columna 0..4). pay = créditos opcionales a pagar en cada cobro; hex dorado = créditos; hex rojo = coste
B.DATA.companies.Brazil = { color: 'brown', boardGuid: 'f1cfa0',
  base: { 0: { c: 1 }, 1: { vp: 1 }, 2: { pay: 1, rot: 1 }, 3: { now: 1 }, 4: { mach: 1, vp: 1 } },
  elev: { 0: { e: 1 }, 1: { pay: 2, rot: 1 }, 2: { c: 2 }, 3: { exc: 1 }, 4: { vp: 4 } },
  cond: { 0: { pay: 2, mach: 1 }, 1: { hs: 1 }, 2: { vp: 2 }, 3: { e: 2 }, 4: { c: 1, rot: 1 } } };
const prev = RULES.afterProd;
RULES.afterProd = (S, p, x, o, after) => {
  if (prev) prev(S, p, x, o, after);
  if (p.co === 'Brazil' && p.built.ph >= 3) after.unshift({ t: 'negot', pl: p.i, E: o.e });
};
TASK.negot = (S, t) => {
  const p = S.P[t.pl]; if (p.eng < 1) return;
  const opts = [];
  for (const k of ['green', 'yellow', 'red']) S.cup[k].forEach((id, ix) => { const cc = B.contractById(id); if (cc.need <= t.E) opts.push({ k, ix, id, txt: 'Negociación: contrato ' + k + ' (' + cc.need + '): ' + cc.raw }); });
  if (!opts.length) return;
  opts.push({ skip: true, txt: 'No negociar' });
  ask(S, t.pl, 'negot', opts);
};
HANDLE.negot = (S, pd, o) => {
  if (o.skip) return; const p = S.P[pd.pl]; p.eng -= 1;
  S.cup[o.k].splice(o.ix, 1); p.contracts.push({ id: o.id, done: true }); if (RULES.contractDone) RULES.contractDone(S, p, o.id);
  S.q.push({ t: 'fx', pl: p.i, list: B.contractById(o.id).fx.map(f => Object.assign({}, f)), i: 0 });
};
})(typeof window !== 'undefined' ? window : globalThis);
