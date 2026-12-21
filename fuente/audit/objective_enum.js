// Objetivos finales (apéndice) y reparto de PV por rango: referencia independiente escrita del TEXTO de cada objetivo,
// comparada con el motor en 30 000 tableros aleatorios. Uso: cd engine && node ../audit/objective_enum.js
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
let ok = 0, bad = 0; const t = (n, c, m) => { if (c) ok++; else { bad++; if (bad < 12) console.log('FALLA', n, m || ''); } };
const S = B.newGame({ np: 3, seed: 2, exp: { lee: true }, map: 'base' }); while (S.pending && S.pending.kind === 'draft') B.choose(S, 0);
const dams = Object.values(S.map.dams), conds = Object.values(S.map.cond), phs = Object.values(S.map.phs);
let r = 99; const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const area = (b) => B.DATA.map.basins[b].area; // M H P B
for (let g = 0; g < 30000; g++) {
  const dens = rnd();
  dams.forEach(d => { d.owner = rnd() < dens ? Math.floor(rnd() * 3) : null; d.elev = d.owner === null ? 0 : Math.floor(rnd() * 3); d.water = 0; });
  conds.forEach(c => { c.owner = rnd() < dens ? Math.floor(rnd() * 3) : null; }); phs.forEach(h => { h.owner = rnd() < dens ? Math.floor(rnd() * 3) : null; });
  for (const i of [0, 1, 2]) {
    // Referencia: lista de piezas {cuenca, fila, roja, tipo} de i
    const P = [];
    dams.filter(d => d.owner === i).forEach(d => { P.push({ b: d.basin, red: d.red, t: 'b' }); for (let k = 0; k < d.elev; k++) P.push({ b: d.basin, red: false, t: 'e' }); });
    conds.filter(c => c.owner === i).forEach(c => P.push({ b: c.from, red: false, t: 'c' }));
    phs.filter(h => h.owner === i).forEach(h => P.push({ b: h.basin, red: h.red, t: 'p' }));
    const cnt = {}; P.forEach(x => cnt[x.b] = (cnt[x.b] || 0) + 1);
    const row = { M: 0, H: 0, P: 0 }; P.forEach(x => row[area(x.b) === 'B' ? 'P' : area(x.b)]++);
    const ref = {
      fc3a6a: Object.keys(cnt).length,
      '13aa5e': Object.keys(cnt).filter(b => cnt[b] >= 3 && area(b) !== 'B').length,
      '9d40e5': Math.max(row.M, row.H, row.P), b9b2ee: Math.min(row.M, row.H, row.P),
      '8f70b6': P.filter(x => x.red && (x.t === 'b' || x.t === 'p')).length,
      b31f84: dams.filter(d => d.owner === i && conds.some(c => c.owner === i && c.from === d.basin && phs.some(h => h.owner === i && h.basin === c.to))).length,
    };
    for (const id of Object.keys(ref)) t('objetivo ' + id, B.objValue(S, S.P[i], id) === ref[id], 'motor ' + B.objValue(S, S.P[i], id) + ' ref ' + ref[id]);
  }
}
// Reparto de PV por posición (15/10/5): los empatados suman los puntos de sus posiciones y se reparten redondeando hacia arriba; valor 0 no puntúa
const refRank = (v) => { const a = v.map((x, i) => [x, i]).filter(x => x[0] > 0).sort((x, y) => y[0] - x[0]); const res = [0, 0, 0, 0, 0]; let pos = 0; while (pos < a.length) { let e = pos; while (e + 1 < a.length && a[e + 1][0] === a[pos][0]) e++; let s = 0; for (let k = pos; k <= e; k++) s += [15, 10, 5][k] || 0; const each = Math.ceil(s / (e - pos + 1)); for (let k = pos; k <= e; k++) res[a[k][1]] = each; pos = e + 1; } return res; };
for (let g = 0; g < 20000; g++) { const n = 2 + Math.floor(rnd() * 4), v = Array.from({ length: n }, () => Math.floor(rnd() * 4)); const got = B.rankPoints(v.map((x, i) => ({ i, v: x })), [15, 10, 5]); const ref = refRank(v); t('reparto ' + v, v.every((_, i) => (got[i] || 0) === ref[i]), JSON.stringify(got) + ' ' + ref); }
console.log(ok + ' ok, ' + bad + ' fallos'); if (bad) process.exit(1);
