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
// Negociación (3.ª central): tras una producción, 1 ingeniero en la Oficina de contratos para cumplir un contrato de la exhibición EN LUGAR de uno propio o nacional
// (reglamento Far Companies); con Luciani puede incluirse como uno de los contratos de la misma producción (apéndice). Se ofrece como opción más de la decisión de contrato (kind 'ctr').
RULES.ctrDisp = (S, p, t) => {
  if (p.co !== 'Brazil' || p.built.ph < 3 || p.eng < 1 || t.neg) return [];
  const opts = [];
  for (const k of ['green', 'yellow', 'red']) S.cup[k].forEach((id, ix) => { const cc = B.contractById(id); if (B.needOf(S, p, cc) <= t.E) opts.push({ disp: true, k, ix, id, txt: 'Negociación (1 ingeniero): contrato ' + k + ' de la exhibición (' + cc.need + '): ' + cc.raw }); });
  return opts;
};
})(typeof window !== 'undefined' ? window : globalThis);
