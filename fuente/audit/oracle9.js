// ORÁCULO 9 (independiente): PUNTUACIÓN. Recalcula desde el reglamento (Fase de Puntuación, Apéndice 5 y 6, Fin de partida) y los textos impresos de las losetas:
//  - PV por energía (1.º 6 / 2.º 2, empates), créditos por casilla de la pista (imagen en0/en1), -3 PV en la casilla 0,
//  - loseta de bonus de la ronda: recompensa completa / reducida (-4 PV por sección de retraso) / ninguna (<6), nunca negativa; valor de las 10 losetas según su TEXTO,
//  - fin de partida: loseta de objetivo (valor de las 8+2 condiciones según su TEXTO; 15/10/5; empates se reparten redondeando arriba), recursos/5 (la rueda no cuenta), 1 PV por gota en presas propias, desempate.
// Compara con el motor tras cada TASK.scoring y TASK.final de partidas completas (mapas base, 5p, Nile, Colorado; con Leeghwater). Uso: cd engine && node ../audit/oracle9.js N offset
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const DATA = B.DATA; const N = +process.argv[2] || 20, off = +process.argv[3] || 0;
const V = {}, cnt = {}; let CTX = ''; const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m + ' @' + CTX }; V[id].n++; }; const hit = (k) => { cnt[k] = (cnt[k] || 0) + 1; };
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
// ---- transcrito del tablero impreso (en0.png/en1.png) ----
const CRED = [[29, 8], [22, 7], [16, 6], [11, 5], [7, 4], [4, 3], [2, 2], [1, 1], [0, 3]];     // [casilla, créditos]; se toma el mayor umbral alcanzado
const credits = (pos) => CRED.find(x => pos >= x[0])[1];
const SECT = [6, 12, 18, 24, 30];                                                              // inicio de las secciones I..V
const section = (pos) => { let s = -1; SECT.forEach((v, i) => { if (pos >= v) s = i; }); return s; };
const pos = (e) => Math.min(e, 30);
// ---- edificios privados (priv_sheet.png, r5h_right.png, r6h-7.png): VP finales, costes exc/mix, ingenieros izq./dcha., tasa, coste de acción ----
const PBP = { 'Control Station': [5, 4, 3, 2, 2, 3, 0], 'Energy Relay Field': [4, 4, 1, 1, 1, 3, 1], 'Loan Agency': [4, 1, 3, 1, 2, 0, 0], 'Cofferdam': [3, 2, 1, 1, 1, 3, 0], 'Research Lab': [4, 2, 2, 1, 1, 3, 0],
  'Robot Factory': [5, 1, 5, 2, 2, 3, 1], 'Development Office': [3, 1, 2, 1, 1, 3, 0], 'Customer Office': [7, 3, 5, 2, 2, 3, 3], 'Wind Farm': [5, 6, 2, 2, 2, 3, 2], 'Financial Division': [6, 3, 4, 1, 2, 0, 0],
  'Pump Station': [4, 1, 3, 1, 1, 3, 0], 'Heliport': [6, 4, 4, 2, 2, 3, 2] };                  // [VP, exc, mix, L, R, tasa, coste acción]
const PBVP = Object.fromEntries(Object.entries(PBP).map(([k, v]) => [k, v[0]]));
CTX = 'tabla edificios'; for (const d of Object.values(B.PB)) { const w = PBP[d.name]; if (!w) { viol('EDIFICIO TABLA', 'no impreso ' + d.name); continue; } const g = [d.vp, d.cE, d.cM, d.L, d.R, d.fee, d.cost]; if (JSON.stringify(g) !== JSON.stringify(w)) viol('EDIFICIO TABLA', d.name + ' impreso ' + w + ' motor ' + g); else hit('edificio ' + d.name); }
if (Object.keys(B.PB).length !== 12) viol('EDIFICIO TABLA', 'nº de edificios ' + Object.keys(B.PB).length);
// ---- obras externas (ext_sheet.png + textos del mod): [exc, mix, efectos] ----
const EXTP = { '28ccf9': [2, 4, 'vp8 rot3'], '420a31': [6, 0, 'vp5 fulfill'], '11024c': [3, 2, 'vp6 now2'], 'ae08e3': [5, 0, 'vp6 mix3'], 'be3463': [0, 5, 'vp10 now1'], '7cedc7': [1, 0, 'c3 fulfill4'], '27321f': [1, 1, 'c2 build:powerhouse'], '1178c1': [0, 1, 'c3 rot2'], '215486': [0, 2, 'vp4 build:base'], 'add12e': [2, 0, 'c4 adv'],
  '4a15be': [4, 0, 'vp4 hs2 rot2'], '592cb5': [0, 4, 'vp2 build:elevation build:elevation'], '115eb4': [0, 3, 'c3 build:conduit vp3'], 'a3664d': [2, 1, 'c5 prodE6'], 'e042fa': [3, 0, 'vp5 e6'],
  'nile-e1': [2, 0, 'now2 nlPerm'], 'nile-e2': [2, 2, 'nlFlip e4'], 'nile-e3': [2, 3, 'nlVis'], 'col-e1': [2, 1, 'colBaseBridge'], 'col-e2': [1, 2, 'c6 colBonusB'], 'col-e3': [3, 3, 'vp7 colElev'] }; // col-e3: 3 exc / 3 mix leídos de la textura nativa 1024x1024 de la ficha en el mod (Steam 3436064395); col-e1 2/1 y col-e2 1/2 también coinciden con esa textura
const efx = (f) => f.t === 'build' ? 'build:' + f.s : f.t === 'fulfill' ? 'fulfill' + (f.max < 99 ? f.max : '') : ['vp', 'c', 'now', 'hs', 'rot', 'mix', 'e', 'prodE'].includes(f.t) ? f.t + f.n : f.t;
CTX = 'tabla obras externas'; for (const e of B.EXT) { const w = EXTP[e.id]; if (!w) { viol('OBRA TABLA', 'no impresa ' + e.id); continue; }
  const g = [e.exc, e.mix, e.fx.map(efx).join(' ')]; if (JSON.stringify(g) !== JSON.stringify(w)) viol('OBRA TABLA', e.id + ' impreso ' + w + ' motor ' + g); else hit('obra externa ' + e.id); }
// ---- piezas de un jugador, leídas del mapa ----
const basinArea = (b) => DATA.map.basins[b].area;
function pieces(S, i) { const L = [];
  for (const d of Object.values(S.map.dams)) if (d.owner === i) { L.push({ t: 'base', b: d.basin, red: !!d.red, bridge: !!d.bridge, dam: d }); for (let k = 0; k < d.elev; k++) L.push({ t: 'elev', b: d.basin, red: false, dam: d }); }
  for (const c of Object.values(S.map.cond)) if (c.owner === i) L.push({ t: 'cond', b: c.from, c });
  for (const h of Object.values(S.map.phs)) if (h.owner === i) L.push({ t: 'ph', b: h.basin, red: !!h.red, h });
  return L; }
const count = (L, t) => L.filter(x => x.t === t).length;
const advOwned = (p) => p.techs.filter(t => t.adv).length + p.wheel.reduce((a, w) => a + (w.tech && w.tech.adv ? 1 : 0), 0);
// ---- valores de bonus según el TEXTO ----
function bonusExp(S, p, id) { const L = pieces(S, p.i);
  const T = { 'e28fc9': () => 5 * count(L, 'ph'), 'effa8f': () => 4 * count(L, 'cond'), '8e7775': () => 4 * count(L, 'elev'), 'acfa85': () => 4 * count(L, 'base'), '33990a': () => 4 * advOwned(p),
    '5ca726': () => 2 * p.contracts.filter(c => c.done).length, 'cee5e3': () => 5 * p.extDone, '05ade9': () => 5 * L.filter(x => x.t === 'base' && x.bridge).length, '7a7746': () => 4 * p.pbs.length, '3986fd': () => 2 * (p.irr || []).length };
  return T[id] ? T[id]() : null; }
// ---- valores de objetivo según el TEXTO ----
function objExp(S, p, id) { const L = pieces(S, p.i), byB = {}; L.forEach(x => { byB[x.b] = (byB[x.b] || 0) + 1; });
  const row = { M: 0, H: 0, P: 0 }; L.forEach(x => { const a = basinArea(x.b); row[a === 'B' ? 'P' : a]++; });
  switch (id) {
    case 'fc3a6a': return Object.keys(byB).length;
    case '13aa5e': return Object.entries(byB).filter(([b, n]) => n >= 3 && basinArea(b) !== 'B').length;
    case '9d40e5': return Math.max(row.M, row.H, row.P); case 'b9b2ee': return Math.min(row.M, row.H, row.P);
    case '8f70b6': return L.filter(x => x.red && (x.t === 'base' || x.t === 'ph')).length;
    case 'b31f84': return Object.values(S.map.dams).filter(d => d.owner === p.i && Object.values(S.map.cond).some(c => c.owner === p.i && c.from === d.basin && Object.values(S.map.phs).some(h => h.owner === p.i && h.basin === c.to))).length;
    case '1b9220': return L.filter(x => (x.t === 'base' || x.t === 'elev') && ['M2', 'M3', 'H1', 'H2', 'P2', 'P3'].includes(x.b)).length; // zonas de riego entre M2-M3, H1-H2, P2-P3 (imagen del mapa Nile, r5q-2.png)
    case '9174de': return L.filter(x => (x.t === 'base' || x.t === 'elev') && x.dam.bridge).length;
  } return null; }
const share = (vals, pts) => { const res = {}; const arr = vals.filter(x => x.v > 0).sort((a, b) => b.v - a.v); let k = 0; while (k < arr.length) { let e = k; while (e + 1 < arr.length && arr[e + 1].v === arr[k].v) e++; let sum = 0; for (let j = k; j <= e; j++) sum += pts[j] || 0; const each = Math.ceil(sum / (e - k + 1)); for (let j = k; j <= e; j++) res[arr[j].i] = each; k = e + 1; } return res; };
// ---- comprobación de la fase de puntuación ----
const T0 = B.TASK.scoring, F0 = B.TASK.final;
B.TASK.scoring = (S, t) => { if (S.__off) return T0(S, t); const pre = JSON.parse(JSON.stringify({ P: S.P, map: S.map, round: S.round, bonus: S.bonus, nat: 0 })); const Sx = { P: pre.P, map: pre.map, round: pre.round, bonus: pre.bonus };
  const r = T0(S, t); if (S.pending && S.pending.kind === 'info') return r;
  const clean = !S.opts.duelBoard && S.opts.map !== 'duel' && !(S.opts.exp && S.opts.exp.geo);
  if (!clean) { hit('puntuación omitida (Duel/Geológico)'); return r; }
  CTX = CTX.replace(/ pt.*/, '') + ' punt r' + pre.round;
  const act = pre.P.filter(p => p.energy >= 1); const exp = {}; pre.P.forEach(p => { exp[p.i] = { vp: 0, c: 0 }; });
  if (act.length) { const mx = Math.max(...act.map(p => p.energy)); const f = act.filter(p => p.energy === mx);
    if (f.length > 1) f.forEach(p => { exp[p.i].vp += Math.ceil(8 / f.length); }); else { exp[f[0].i].vp += 6; const rest = act.filter(p => p.energy < mx); if (rest.length) { const m2 = Math.max(...rest.map(p => p.energy)); const s = rest.filter(p => p.energy === m2); s.forEach(p => { exp[p.i].vp += s.length > 1 ? 1 : 2; }); } } }
  for (const p of pre.P) { exp[p.i].c += credits(pos(p.energy)); if (p.energy === 0) exp[p.i].vp -= 3; }
  const bid = pre.bonus[pre.round - 1];
  for (const p of pre.P) { if (p.energy < 6) { hit('bonus: sin recompensa (<6)'); continue; } const behind = Math.max(0, (pre.round - 1) - section(pos(p.energy))); const raw = bonusExp(Sx, p, bid);
    if (raw === null) { viol('BONUS', 'loseta sin intérprete ' + bid); continue; } const bv = Math.max(0, raw - 4 * behind); exp[p.i].vp += bv; hit(behind ? 'bonus reducido' : 'bonus completo'); if (bv === 0 && raw > 0) hit('bonus anulado por retraso'); hit('bonus ' + bid);
    // el motor debe dar exactamente el mismo valor bruto
    const eng = (S.P[p.i] && B.RULES.bonusValue !== undefined) ? null : null; }
  // créditos pueden cambiar también por RULES.afterScoring (expansiones no activas aquí); se comparan VP y créditos
  for (const p of pre.P) { const q = S.P[p.i]; if (q.vp - p.vp !== exp[p.i].vp) viol('PUNTUACION PV', 'J' + p.i + ' esperado ' + exp[p.i].vp + ' motor ' + (q.vp - p.vp) + ' energía ' + p.energy + ' ronda ' + pre.round + ' bonus ' + bid); else hit('PV ronda correctos'); if (q.credits - p.credits !== exp[p.i].c) viol('PUNTUACION CREDITOS', 'J' + p.i + ' esperado ' + exp[p.i].c + ' motor ' + (q.credits - p.credits) + ' pos ' + p.energy); else hit('créditos de pista correctos'); }
  return r; };
B.TASK.final = (S, t) => { const pre = JSON.parse(JSON.stringify({ P: S.P, map: S.map, obj: S.objective, pbIds: (S.pb || []).map(t => t.id) })); const Sx = { P: pre.P, map: pre.map };
  const r = F0(S, t); const clean = !S.opts.duelBoard && S.opts.map !== 'duel' && !(S.opts.exp && S.opts.exp.geo && 0); CTX = CTX.replace(/ pt.*/, '') + ' final';
  if (S.opts.map === 'duel' || S.opts.duelBoard) { hit('final omitido (Duel)'); return r; }
  const exp = {}; pre.P.forEach(p => { exp[p.i] = 0; });
  let vals = pre.P.map(p => ({ i: p.i, v: objExp(Sx, p, pre.obj) })); if (vals.some(x => x.v === null)) { viol('OBJETIVO', 'objetivo sin intérprete ' + pre.obj); } else {
    { const sh = share(vals, [15, 10, 5]); pre.P.forEach(p => { exp[p.i] += sh[p.i] || 0; }); hit('objetivo ' + pre.obj); if (new Set(vals.filter(x => x.v > 0).map(x => x.v)).size < vals.filter(x => x.v > 0).length) hit('objetivo con empate'); } }
  for (const p of pre.P) { exp[p.i] += Math.floor((p.credits + p.exc + p.mix) / 5); }
  for (const d of Object.values(pre.map.dams)) if (d.owner !== null && d.owner >= 0) exp[d.owner] += d.water;
  if (S.opts.exp && S.opts.exp.lee) for (const p of pre.P) for (const ix of p.pbs) { const nm = B.PB[pre.pbIds[ix]].name; if (!(nm in PBVP)) viol('EDIFICIO', 'sin VP impreso ' + nm); else exp[p.i] += PBVP[nm]; }
  if (vals) for (const p of pre.P) { if (S.P[p.i].vp - p.vp !== exp[p.i]) viol('FINAL PV', 'J' + p.i + ' esperado ' + exp[p.i] + ' motor ' + (S.P[p.i].vp - p.vp) + ' obj ' + pre.obj); else hit('PV final correctos'); }
  // ganador
  const best = [...S.P].sort((a, b) => b.vp - a.vp || b.energy - a.energy)[0].i; if (S.winner !== best) viol('GANADOR', 'ganador ' + S.winner + ' esperado ' + best); else hit('ganador correcto');
  return r; };
// el motor invoca TASK.* por nombre en tiempo de ejecución → ya se usa la versión envuelta
function run(g) { const rr = mkr(777 + g + off); const np = 2 + Math.floor(rr() * 4), kind = g % 4; CTX = 'g' + g;
  const o = { np, seed: 31000 + g + off, exp: kind === 3 || kind === 1 ? { lee: true } : {}, map: np === 5 ? '5p' : (kind === 1 ? 'nile' : kind === 2 ? 'colorado' : 'base') }; if (np === 5 && kind === 1) o.exp = { lee: true };
  const S = B.newGame(o); let n = 0; { const ob = DATA.objective.filter(x => x.set === 'base' || (o.map === 'nile' && x.set === 'Nile') || (o.map === 'colorado' && x.set === 'Colorado')).map(x => x.id); S.objective = (o.map === 'colorado' && (g >> 2) % 2) ? '9174de' : ob[g % ob.length]; const bl = DATA.bonus.filter(x => x.set === 'base' || x.set === 'tech' || (o.exp.lee && x.set === 'exp') || (o.map === 'nile' && x.set === 'Nile') || (o.map === 'colorado' && x.set === 'Colorado')).map(x => x.id); for (let k = 0; k < 5; k++) S.bonus[k] = bl[(g + k * 3) % bl.length]; }
  while (S.pending && !S.over && n++ < 9000) { const pd = S.pending; CTX = 'g' + g + ' ' + o.map + ' paso' + n; let i; if (rr() < .7) { try { i = A.pick(S, W, rr() < .5 ? 'easy' : 'medium', rr); } catch (e) { i = 0; } } else i = Math.floor(rr() * pd.opts.length); if (!(i >= 0 && i < pd.opts.length)) i = 0; B.choose(S, i); }
  hit(S.over ? 'partidas completas' : 'partida sin terminar'); }
// ---- escenarios sintéticos exhaustivos de la fase de puntuación: toda casilla de la pista 0..35 × ronda 1..5 × bonus (contratos / edificios / obras / riego) ----
function synth() { let k = 0;
  for (let round = 1; round <= 5; round++) for (const tile of ['5ca726', '7a7746', 'cee5e3', '3986fd']) for (let e0 = 0; e0 <= 35; e0++) for (let v = 0; v < 3; v++) { CTX = 'sintético r' + round + ' ' + tile + ' e' + e0;
    const S = B.newGame({ np: 3, seed: 5 + k++, exp: { lee: true }, map: 'base' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 400) B.choose(S, 0);
    S.round = round; S.bonus = [tile, tile, tile, tile, tile]; S.opts.humans = []; const en = v === 0 ? [e0, (e0 + 5) % 36, (e0 + 11) % 36] : v === 1 ? [e0, e0, (e0 + 7) % 36] : [e0, (e0 + 7) % 36, (e0 + 7) % 36];
    S.P.forEach((p, i) => { p.energy = en[i]; p.contracts = Array.from({ length: 5 }, () => ({ id: 'x', done: true })); p.pbs = [0, 1, 2]; p.extDone = 3; p.irr = [1, 2, 3, 4, 5]; });
    S.q = []; S.pending = null; B.TASK.scoring(S, { t: 'scoring' }); hit('escenario sintético'); } }
synth();
for (let g = 0; g < N; g++) run(g);
console.log(JSON.stringify({ comprobaciones: cnt, violaciones: V }, null, 1));
