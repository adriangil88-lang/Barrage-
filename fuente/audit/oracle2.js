// ORÁCULO 2 (independiente de oracle.js y del motor): modelo por CONTEO de agua, puntuación de ronda/final,
// orden de turno, cabeceras y bonus recalculados desde el TEXTO del reglamento (ocr1) y el estado del mapa.
// Uso: node oracle2.js N nivel offset   (partidas IA vs IA, mapa base, sin/ con Lee y Far)
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const DATA = B.DATA, TASK = B.TASK;
const V = {}, cov = {};
const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m }; V[id].n++; }; const hit = (id) => { cov[id] = (cov[id] || 0) + 1; };
let CTX = '', ACT = false;
// Constantes tomadas SOLO del texto/imagen del reglamento (no del motor)
const CREDITS_AT = [[29, 8], [22, 7], [16, 6], [11, 5], [7, 4], [4, 3], [2, 2], [1, 1], [0, 3]];
const credAt = (pos) => { for (const [t, c] of CREDITS_AT) if (pos >= t) return c; return 0; };
const BASE_BONUS = { e28fc9: 'ph', effa8f: 'cond', '8e7775': 'elev', acfa85: 'base', '33990a': 'adv', '5ca726': 'ctr' };
const mine = (S, i) => ({
  dams: Object.values(S.map.dams).filter(d => d.owner === i),
  cond: Object.values(S.map.cond).filter(c => c.owner === i),
  phs: Object.values(S.map.phs).filter(h => h.owner === i)
});
const bonusVal = (S, p, id) => {
  const m = mine(S, p.i), k = BASE_BONUS[id]; if (!k) return null;
  if (p.co === 'Japan' && (k === 'base' || k === 'elev')) return null; // Japón: Elevaciones sin Base cuentan como Elevación (suplemento); sin datos independientes en el mapa
  switch (k) {
    case 'ph': return 5 * m.phs.length; case 'cond': return 4 * m.cond.length;
    case 'elev': return 4 * m.dams.reduce((a, d) => a + d.elev, 0) + 4 * (p.jon || 0) * 0; case 'base': return 4 * m.dams.length;
    case 'adv': return 4 * p.techs.filter(t => t.adv).length; case 'ctr': return 2 * p.contracts.filter(c => c.done).length;
  }
};
const area = (b) => DATA.map.basins[b].area;
function pieces(S, i) {
  const m = mine(S, i), r = [];
  for (const d of m.dams) { r.push({ b: d.basin, red: d.red, t: 'base' }); for (let k = 0; k < d.elev; k++) r.push({ b: d.basin, red: false, t: 'elev' }); }
  for (const c of m.cond) r.push({ b: c.from, red: false, t: 'cond' });
  for (const h of m.phs) r.push({ b: h.basin, red: h.red, t: 'ph' });
  return r;
}
function objective(S, id, i) {
  const pc = pieces(S, i), by = {}; pc.forEach(x => { by[x.b] = (by[x.b] || 0) + 1; });
  const row = { M: 0, H: 0, P: 0 }; pc.forEach(x => { const a = area(x.b); row[a === 'B' ? 'P' : a]++; });
  switch (id) {
    case 'fc3a6a': return Object.keys(by).length;
    case '13aa5e': return Object.entries(by).filter(([b, n]) => n >= 3 && area(b) !== 'B').length;
    case '9d40e5': return Math.max(row.M, row.H, row.P);
    case 'b9b2ee': return Math.min(row.M, row.H, row.P);
    case '8f70b6': return pc.filter(x => x.red && (x.t === 'base' || x.t === 'ph')).length;
    case 'b31f84': { const m = mine(S, i); return m.dams.filter(d => m.cond.some(c => c.from === d.basin && m.phs.some(h => h.basin === c.to))).length; }
  }
  return null;
}
const splitRank = (vals, pts) => { // reparto en empate: suma de los puestos empatados / nº, redondeando arriba
  const res = {}; const arr = vals.filter(x => x.v > 0).sort((a, b) => b.v - a.v); let pos = 0;
  while (pos < arr.length) { let e = pos; while (e + 1 < arr.length && arr[e + 1].v === arr[pos].v) e++; let s = 0; for (let k = pos; k <= e; k++) s += pts[k] || 0; for (let k = pos; k <= e; k++) res[arr[k].i] = Math.ceil(s / (e - pos + 1)); pos = e + 1; }
  return res;
};
const snap = (S) => ({ vp: S.P.map(p => p.vp), cr: S.P.map(p => p.credits), en: S.P.map(p => p.energy), order: S.order.slice(), round: S.round });

// ---- FASE DE AGUA: modelo por conteo por cuenca ----
const oWater = TASK.water;
TASK.water = (S, t) => {
  if (!ACT || S.phase === 'water') return oWater(S, t);
  const pre = { hs: Object.assign({}, S.map.hs), w: {}, usaE: S.P.map(p => p.energy) };
  for (const d of Object.values(S.map.dams)) pre.w[d.id] = d.water;
  oWater(S, t);
  const river = DATA.map.river, hsB = DATA.map.headstreams;
  const inflow = {}; let total = 0;
  for (const [h, n] of Object.entries(pre.hs)) { inflow[hsB[h]] = (inflow[hsB[h]] || 0) + n; total += n; }
  // orden topológico (de arriba abajo)
  const depth = (b) => { let k = 0; while (b) { b = river[b]; k++; } return k; };
  const bs = Object.keys(river).sort((a, b) => depth(b) - depth(a));
  let lost = 0;
  for (const b of bs) {
    let n = inflow[b] || 0; if (!n) { continue; }
    const ds = Object.values(S.map.dams).filter(d => d.basin === b && d.owner !== null);
    const free = ds.reduce((a, d) => a + Math.max(0, d.cap0 !== undefined ? d.cap0 : (B.damCap(S, d)) - pre.w[d.id]), 0);
    const freeReal = ds.reduce((a, d) => a + Math.max(0, B.damCap(S, d) - pre.w[d.id]), 0);
    const exp = Math.min(n, freeReal), got = ds.reduce((a, d) => a + (d.water - pre.w[d.id]), 0);
    hit('WAT1');
    if (got !== exp) viol('WAT1', CTX + ' R' + S.round + ' cuenca ' + b + ': entra ' + n + ' libre ' + freeReal + ' esperado absorber ' + exp + ' absorbió ' + got);
    const nx = river[b]; const out = n - exp;
    if (nx) inflow[nx] = (inflow[nx] || 0) + out; else lost += out;
  }
  for (const d of Object.values(S.map.dams)) if (d.owner === null && d.water !== pre.w[d.id]) viol('WAT2', CTX + ' presa sin dueño ' + d.id + ' recibió agua');
  for (const h of Object.keys(S.map.hs)) if (S.map.hs[h] !== 0) viol('WAT3', CTX + ' cabecera ' + h + ' no vaciada');
  // conservación: gotas que entran = gotas en presas + perdidas
  const gained = Object.values(S.map.dams).reduce((a, d) => a + d.water - pre.w[d.id], 0);
  hit('WAT4'); if (gained + lost !== total) viol('WAT4', CTX + ' conservación ' + gained + '+' + lost + '≠' + total);
  // capacidad respecto a la regla: 1 gota por pieza (base + elevaciones); nivel 3 de Del Monte = 4
  for (const d of Object.values(S.map.dams)) if (d.owner !== null && d.owner >= 0) {
    const del = S.P[d.owner].off === 'delmonte' && d.elev + 1 === 3 ? 1 : 0;
    const cap = 1 + d.elev + del + (d.bonusCap || 0);
    hit('CAP1'); if (B.damCap(S, d) !== cap && !S.opts.exp.geo && !S.opts.exp.promo) viol('CAP1', CTX + ' ' + d.id + ' cap motor ' + B.damCap(S, d) + ' regla ' + cap);
  }
};
// ---- CABECERAS al empezar acciones ----
const oAct = TASK.actions;
TASK.actions = (S, t) => {
  if (ACT) {
    if (S.round === 5 && !S.P.some(p => ['USA', 'Japan', 'Brazil'].includes(p.co)) && Object.values(S.map.hs).some(n => n > 0)) viol('HS2', CTX + ' ronda 5 con gotas en cabeceras sin ingreso USA');
    for (const h of Object.keys(S.map.hs)) {
      const exp = S.round <= 4 ? (S.hsw[h][S.round - 1] || 0) + ((DATA.map.hsExtra || {})[h] || 0) : 0;
      hit('HS1'); if ((S.P.some(p => ['USA', 'Japan', 'Brazil'].includes(p.co)) ? S.map.hs[h] < exp : S.map.hs[h] !== exp) && !S.opts.exp.promo) viol('HS1', CTX + ' R' + S.round + ' ' + h + ' tiene ' + S.map.hs[h] + ' esperado ' + exp);
    }
  }
  return oAct(S, t);
};
// ---- PUNTUACIÓN DE RONDA ----
const oSc = TASK.scoring;
TASK.scoring = (S, t) => {
  if (!ACT) return oSc(S, t);
  const pre = snap(S); const bid = S.bonus[S.round - 1]; const P = S.P;
  oSc(S, t);
  if (S.opts.exp.nile || S.opts.map === 'duel' || S.opts.map === 'colorado') return;
  const en = pre.en; const act = en.map((e, i) => ({ i, e })).filter(x => x.e >= 1); const exp = P.map(() => 0);
  if (act.length) {
    const mx = Math.max(...act.map(x => x.e)); const f = act.filter(x => x.e === mx);
    if (f.length > 1) f.forEach(x => { exp[x.i] += Math.ceil(8 / f.length); });
    else { exp[f[0].i] += 6; const rest = act.filter(x => x.e < mx); if (rest.length) { const m2 = Math.max(...rest.map(x => x.e)); rest.filter(x => x.e === m2).forEach(x => { exp[x.i] += (rest.filter(y => y.e === m2).length > 1 ? 1 : 2); }); } }
  }
  for (const p of P) {
    const e = pre.en[p.i]; let cr = 0;
    if (e <= 30) { cr = credAt(e); if (e === 0) exp[p.i] -= 3; }
    if (e <= 30) { hit('SC-CR'); if (p.credits - pre.cr[p.i] !== cr) viol('SC-CR', CTX + ' R' + S.round + ' ' + p.co + ' energía ' + e + ' créditos +' + (p.credits - pre.cr[p.i]) + ' esperado +' + cr); }
    if (e >= 6) {
      const bv = bonusVal(S, p, bid);
      if (bv !== null) {
        const sec = Math.min(5, Math.floor(e / 6)), behind = Math.max(0, S.round - sec);
        exp[p.i] += Math.max(0, bv - 4 * behind); hit('SC-BON');
      }
    }
  }
  const bv0 = BASE_BONUS[bid];
  if (bv0 && Object.keys(P).every(k => true)) for (const p of P) {
    if (p.co === 'Japan' && (bv0 === 'base' || bv0 === 'elev')) continue; hit('SC-VP'); const d = p.vp - pre.vp[p.i];
    if (d !== exp[p.i]) viol('SC-VP', CTX + ' R' + S.round + ' ' + p.co + ' energía ' + pre.en[p.i] + ' (bonus ' + bid + ') Δ motor ' + d + ' esperado ' + exp[p.i]);
  }
};
// ---- FIN DE RONDA: orden de turno ----
const oEr = TASK.endround;
TASK.endround = (S, t) => {
  if (!ACT) return oEr(S, t);
  const pre = snap(S); oEr(S, t);
  if (S.opts.exp.promo) return;
  const prevPos = {}; pre.order.forEach((pl, k) => { prevPos[pl] = k; });
  const exp = S.P.map(p => p.i).sort((a, b) => pre.en[a] - pre.en[b] || prevPos[b] - prevPos[a]);
  hit('ORD1'); if (JSON.stringify(exp) !== JSON.stringify(S.order)) viol('ORD1', CTX + ' R' + pre.round + ' energías ' + pre.en + ' orden previo ' + pre.order + ' esperado ' + exp + ' motor ' + S.order);
  for (const p of S.P) { hit('ORD2'); if (p.energy !== 0) viol('ORD2', CTX + ' energía no reiniciada'); }
};
// ---- FINAL ----
const oFin = TASK.final;
TASK.final = (S, t) => {
  if (!ACT) return oFin(S, t);
  const pre = snap(S), res = S.P.map(p => p.credits + p.exc + p.mix), en = S.P.map(p => p.energy);
  const drops = S.P.map(p => Object.values(S.map.dams).filter(d => d.owner === p.i).reduce((a, d) => a + d.water, 0));
  const ob = S.objective; oFin(S, t);
  if (S.opts.exp.promo || S.opts.exp.nile || S.opts.exp.lee) return;
  const ov = S.P.map(p => ({ i: p.i, v: objective(S, ob, p.i) }));
  if (ov[0].v === null) return;
  const rk = splitRank(ov, [15, 10, 5]);
  for (const p of S.P) {
    const exp = (rk[p.i] || 0) + Math.floor(res[p.i] / 5) + drops[p.i]; const d = p.vp - pre.vp[p.i];
    hit('FIN-VP'); if (d !== exp) viol('FIN-VP', CTX + ' ' + p.co + ' objetivo ' + ob + ' valores ' + ov.map(x => x.v) + ' Δ motor ' + d + ' esperado ' + exp + ' (obj ' + (rk[p.i] || 0) + ' rec ' + Math.floor(res[p.i] / 5) + ' agua ' + drops[p.i] + ')');
  }
  const mxv = Math.max(...S.P.map(p => p.vp)); const c = S.P.filter(p => p.vp === mxv); const me = Math.max(...c.map(p => en[p.i]));
  const w = c.filter(p => en[p.i] === me).map(p => p.i);
  hit('FIN-WIN'); if (!w.includes(S.winner)) viol('FIN-WIN', CTX + ' ganador motor ' + S.winner + ' esperado uno de ' + w);
};

const CFG = [[{}, 'base'], [{ lee: true }, 'base'], [{ far: true }, 'base'], [{ lee: true, far: true }, 'base'], [{ geo: true }, 'base']];
const N = +process.argv[2] || 12, lvl = process.argv[3] || 'medium', off = +process.argv[4] || 0; let steps = 0; const t0 = Date.now();
for (let g = 0; g < N; g++) {
  const c = CFG[g % CFG.length], np = 2 + (g % 3); CTX = JSON.stringify(c[0]) + ' np' + np + ' g' + g + '@' + off;
  try {
    const S = B.newGame({ np, seed: 9000 + g + off, exp: c[0], map: c[1] }); let rng = g * 104729 + off + 11; const r = () => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; }; let gd = 0;
    ACT = true;
    while (!S.over && gd++ < 30000) { B.choose(S, A.pick(S, W, lvl, r)); steps++; }
    if (!S.over) viol('SIN-FIN', CTX);
  } catch (e) { viol('EXC ' + e.message.slice(0, 70), CTX); }
}
console.log(JSON.stringify({ steps, secs: ((Date.now() - t0) / 1000) | 0, cobertura: cov, violaciones: Object.fromEntries(Object.entries(V).map(([k, v]) => [k, [v.n, v.ex]])) }, null, 1));
