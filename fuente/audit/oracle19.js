// Oráculo 19: ingresos de los 5 tableros de compañía estándar, transcritos de las imágenes (1694x1065) del mod.
// Iconos: marrón=exc, gris=mix, marrón+gris=mach (maquinaria a elegir, apéndice 1).
const B = require((process.env.ENGINE || '/home/claude/barrage/engine') + '/core.js'); for (const f of ['lee','far','geo','duel','5p','nile','colorado','promo']) { try { require((process.env.ENGINE || '/home/claude/barrage/engine') + '/exp_' + f + '.js'); } catch (e) {} }
const IMG = {
  USA: { base: { 1: { hs: 2 }, 3: { rot: 2 }, 4: { vp: 7 } }, elev: { 1: { c: 3 }, 3: { now: 2, vp: 2 }, 4: { vp: 7 } }, cond: { 1: { e: 2 }, 3: { mach: 2 }, 4: { vp: 7 } } },
  Italy: { base: { 1: { c: 3 }, 3: { vp: 5 }, 4: { vp: 7 } }, elev: { 1: { rot: 1 }, 3: { e: 4 }, 4: { vp: 7 } }, cond: { 1: { mach: 1 }, 3: { c: 3, vp: 2 }, 4: { vp: 7 } } },
  Germany: { base: { 1: { vp: 3 }, 3: { mach: 2 }, 4: { vp: 7 } }, elev: { 1: { c: 3 }, 3: { vp: 2, e: 2 }, 4: { vp: 7 } }, cond: { 1: { rot: 1 }, 3: { now: 2, vp: 2 }, 4: { vp: 7 } } },
  France: { base: { 1: { mach: 1 }, 3: { rot: 2 }, 4: { vp: 7 } }, elev: { 1: { vp: 3 }, 3: { vp: 2, mach: 1 }, 4: { vp: 7 } }, cond: { 1: { c: 3 }, 3: { e: 4 }, 4: { vp: 7 } } },
  Netherlands: { base: { 1: { rot: 1 }, 3: { c: 6 }, 4: { vp: 7 } }, elev: { 1: { mach: 1 }, 3: { now: 2, vp: 2 }, 4: { vp: 7 } }, cond: { 1: { vp: 3 }, 3: { rot: 1, vp: 2 }, 4: { vp: 7 } } },
};
const v = {}; const viol = (k, m) => { (v[k] = v[k] || []).push(m); };
for (const co in IMG) for (const s in IMG[co]) {
  const got = (B.DATA.companies[co] || {})[s] || {};
  const a = JSON.stringify(Object.keys(IMG[co][s]).sort().map(k => [k, Object.entries(IMG[co][s][k]).sort()]));
  const b = JSON.stringify(Object.keys(got).sort().map(k => [k, Object.entries(got[k]).sort()]));
  if (a !== b) viol('CO1', `${co} ${s}: imagen ${JSON.stringify(IMG[co][s])} motor ${JSON.stringify(got)}`);
}
console.log(JSON.stringify({ violaciones: Object.fromEntries(Object.entries(v).map(([k, a]) => [k, { n: a.length, ex: a[0] }])) }, null, 1));
