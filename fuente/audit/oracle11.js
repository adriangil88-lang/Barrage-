// ORÁCULO 11 (independiente): THE COLORADO CONNECTION — Puentes y Asentamientos Productivos — y obligatoriedad «hasta N» / «puedes».
// Fuente: reglamento Colorado (pdf/r6.pdf, texto y tablas p.4-6) + mapa nativo del mod (ingenieros) + textos del mod. Nada se calcula con código del motor.
//  (A) OFERTA de Puente: 1 ingeniero (espacio NO exclusivo), coste 1 + 2 por cada Puente ya construido en esa Obra, quedan fichas, presa PROPIA del área sin Puente en su cuenca (ni en la misma presa).
//  (B) EFECTO de las 10 fichas de Puente (+3 PV…): se ejecuta cada una y se miden deltas.
//  (C) OFERTA y COSTE de Asentamiento: espacio exclusivo, ingenieros 1/2 por casilla, k-ésima casilla cruza k cuencas desde la Obra (Montañas y Llanuras de izq. a dcha.; Colinas de dcha. a izq.):
//      3 créditos a la reserva por cuenca sin Puente; 0 si es tu Puente; n créditos al dueño (n = nº de cuenca cruzada) que además anota 1 PV.
//  (D) EFECTO de las 24 losetas de Asentamiento (A/B/C × 8).
//  (E) «Hasta N» (opcional) frente a «N» (obligatorio): Puente «hasta 3 gotas», «hasta 2 gotas que fluyen», Asentamiento A «hasta 2 gotas»; Nile obra externa 1 «hasta 2 gotas»; el resto obligatorio.
//      Asentamiento A «efecto de un Puente» y contrato «efecto de dos Puentes distintos»: obligatorio (el reglamento no dice «hasta»).
// Uso: cd engine && node ../audit/oracle11.js N
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const DATA = B.DATA; const N = +process.argv[2] || 200;
const V = {}, cnt = {}; let CTX = ''; const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m + ' @' + CTX }; V[id].n++; }; const hit = (k) => { cnt[k] = (cnt[k] || 0) + 1; };
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
function fresh(seed, np) { const S = B.newGame({ np: np || 3, seed, exp: {}, map: 'colorado' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 400) B.choose(S, 0); S.opts.humans = []; return S; }
// ---- transcrito del reglamento/mapa ----
const AREA = { M: ['M1', 'M2', 'M3', 'M4'], H: ['H3', 'H2', 'H1'], P: ['P1', 'P2', 'P3'] };           // orden de cruce desde la Obra de construcción
const SPOS = { M: ['A', 'B', 'C', 'C'], H: ['A', 'B', 'C'], P: ['A', 'B', 'C'] };                      // letra de cada casilla según se avanza
const ENGS = { M: [1, 1, 2, 1], H: [1, 2, 2], P: [2, 2, 2] };                                           // ingenieros (mapa nativo)
const BRN = { M: 4, H: 3, P: 3 };
const areaOf = (b) => b[0];
function craft(S, p, rr) { const r = (n) => Math.floor(rr() * n);
  for (const d of Object.values(S.map.dams)) { d.owner = null; d.bridge = false; delete d.brk; d.elev = 0; d.water = 0; }
  const dl = Object.values(S.map.dams); for (const d of dl) { const x = rr(); if (x < .3) d.owner = p.i; else if (x < .55) d.owner = (p.i + 1 + r(S.np - 1)) % S.np; if (d.owner !== null) d.elev = r(3); }
  // un Puente por cuenca como máximo, solo sobre presas de jugadores
  for (const a of 'MHP') { const bas = {}; for (const d of dl) if (areaOf(d.basin) === a && d.owner !== null) (bas[d.basin] = bas[d.basin] || []).push(d);
    S.col.br[a] = []; const tiles = B.shuffle(S, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); const built = []; let used = 0;
    for (const b of Object.keys(bas)) { if (rr() < .45 && used < BRN[a]) { const d = bas[b][r(bas[b].length)]; d.bridge = true; d.brk = tiles.pop(); used++; } }
    S.col.br[a] = []; for (let i = 0; i < BRN[a] - used; i++) S.col.br[a].push(tiles.pop()); }
  p.br = Object.values(S.map.dams).filter(d => d.bridge && d.owner === p.i).map(d => ({ dam: d.id, a: areaOf(d.basin), k: d.brk }));
  p.eng = r(7); p.credits = r(14); for (const k of Object.keys(S.mg)) S.mg[k] = { L: null, R: null }; }
const rowsOf = (S, p) => B.turnOptions(S, p).filter(o => o.a === 'mg' && /^(BR|ST)-/.test(o.row)).map(o => o.row);
// ======== (A)+(C) oferta ========
for (let k = 0; k < N; k++) { const rr = mkr(1300 + k); const S = fresh(10 + (k % 40), 2 + (k % 3)); const p = S.P[S.order[S.cur]]; CTX = 'A' + k; craft(S, p, rr);
  if (rr() < .4) for (const sp of Object.keys(S.mg)) if (/^ST-/.test(sp) && rr() < .3) S.mg[sp].L = (p.i + 1) % S.np;
  const got = rowsOf(S, p).sort().join(), exp = [];
  for (const a of 'MHP') { const cost = 1 + 2 * (BRN[a] - S.col.br[a].length); const own = Object.values(S.map.dams).filter(d => d.owner === p.i && areaOf(d.basin) === a && !Object.values(S.map.dams).some(e => e.basin === d.basin && e.bridge));
    if (p.eng >= 1 && S.col.br[a].length && own.length && p.credits >= cost) exp.push('BR-' + a); }
  for (const a of 'MHP') AREA[a].forEach((b, i) => { const id = 'ST-' + a + (i + 1); const row = id; let tot = 0;
    for (let j = 0; j <= i; j++) { const bb = AREA[a][j], d = Object.values(S.map.dams).find(x => x.basin === bb && x.bridge); tot += d ? (d.owner === p.i ? 0 : j + 1) : 3; }
    if (S.mg[row] && S.mg[row].L === null && p.eng >= ENGS[a][i] && p.credits >= tot) exp.push(row); });
  if (exp.sort().join() !== got) viol('OFERTA', 'esperado ' + exp.sort() + ' motor ' + got + ' eng' + p.eng + ' cr' + p.credits); else hit('oferta Puentes/Asentamientos correcta'); }

// ---------- utilidades de ejecución ----------
const dams = (S) => Object.values(S.map.dams);
const waterHS = (S) => Object.values(S.map.hs).reduce((a, b) => a + (b || 0), 0);
function drain(S, pick, log) { let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 80) { const pd = S.pending; log && log.push(pd.kind + (pd.now ? ':now' : '')); let i = pick ? pick(pd) : -1; if (i < 0) i = Math.max(0, pd.opts.findIndex(o => !o.skip && !/^No /.test(o.txt || ''))); B.choose(S, i); } }
function base(seed, np) { const S = fresh(seed, np || 3); const p = S.P[S.order[S.cur]]; S.pending = null; S.q = [];
  for (const d of dams(S)) { d.owner = null; d.bridge = false; delete d.brk; d.elev = 0; d.water = 0; }
  p.eng = 12; p.credits = 60; p.exc = 4; p.mix = 4; p.energy = 0; p.vp = 0; p.contracts = []; p.br = []; p.xm = 0; p.wheel.forEach(w => { w.exc = 1; w.mix = 1; w.tech = null; });
  for (const a of 'MHP') { S.col.br[a] = []; }
  for (const k of Object.keys(S.mg)) S.mg[k] = { L: null, R: null };
  return { S, p }; }
const crossCost = (S, p, a, n) => { let t = 0; const pay = []; for (let j = 0; j < n; j++) { const bb = AREA[a][j], d = dams(S).find(x => x.basin === bb && x.bridge); if (!d) t += 3; else if (d.owner === p.i) { } else { t += j + 1; pay.push([d.owner, j + 1]); } } return { t, pay }; };
const startRow = (S, p, row) => { S.pending = null; S.q.push({ t: 'turn' }); B.run(S); const i = S.pending.opts.findIndex(o => o.a === 'mg' && o.row === row && o.side === 'L'); if (i < 0) return false; B.choose(S, i); return true; };
const SECT = [6, 12, 18, 24, 30];
const secs = (p) => SECT.filter(v => B.energyPos(p) >= v).length;

// ======== (B) efectos de las 10 fichas de Puente ========
const BRTX = ['rot2', 'e5', 'c5', 'hs3', 'now2', 'ctr2', 'exc2', 'vp3', 'mixc', 'prod'];
for (let k = 0; k < 10; k++) { const { S, p } = base(30 + k); CTX = 'B Puente ' + k; const dm = S.map.dams['M1.0']; dm.owner = p.i; dm.elev = 1; S.col.br.M = [k]; S.col.brN.M = 4; for (let i = 0; i < 3; i++) S.col.br.M.push(-1 - i); S.col.br.M = [k, -1, -2, -3]; // 3 «ya construidos» ficticios no, ver abajo
  S.col.br.M = [k]; // 3 puentes ya construidos en esa Obra → cuesta 1 + 2·3 = 7
  const cost = 1 + 2 * (4 - 1);
  // producción preparada para la ficha 9
  let prodOK = false, cv = 0; if (k === 9) { const c = Object.values(S.map.cond).find(x => x.from === 'M1'); const h = Object.values(S.map.phs).find(x => x.basin === c.to); c.owner = p.i; h.owner = p.i; p.built.ph = 1; dm.water = 2; prodOK = true; cv = c.v; }
  const pre = { cr: p.credits, e: B.energyPos(p), exc: p.exc, mix: p.mix, vp: p.vp, hs: waterHS(S), nc: p.contracts.length, en: p.energy };
  const log = []; if (!startRow(S, p, 'BR-M')) { viol('PUENTE', 'no se ofrece BR-M con 7 créditos'); continue; }
  const askNow = []; drain(S, (pd) => { if (pd.kind === 'hsdrop') askNow.push(!!pd.now); return -1; }, log);
  const d = (x, y) => y - x; const g = (n, got, want) => { if (got !== want) viol('PUENTE FICHA ' + k, n + ' esperado ' + want + ' motor ' + got + ' [' + BRTX[k] + '] ' + log.join(',')); };
  g('ingenieros', 12 - p.eng, 1); if (!dm.bridge) viol('PUENTE', 'la ficha no queda sobre la presa');
  if (k === 0) { g('rot exc', p.exc - pre.exc, 2); g('rot mix', p.mix - pre.mix, 2); g('créditos', pre.cr - p.credits, cost); }
  if (k === 1) { g('energía', B.energyPos(p) - pre.e, 5); g('créditos', pre.cr - p.credits, cost); }
  if (k === 2) g('créditos', p.credits - pre.cr, 5 - cost);
  if (k === 3) { g('gotas (hasta 3)', askNow.length, 3); if (askNow.some(x => x)) viol('PUENTE FICHA 3', 'las gotas no deben fluir'); g('agua en cabeceras', waterHS(S) - pre.hs, 3); g('créditos', pre.cr - p.credits, cost); }
  if (k === 4) { g('gotas (hasta 2)', askNow.length, 2); if (askNow.some(x => !x)) viol('PUENTE FICHA 4', 'las gotas deben fluir ya'); g('créditos', pre.cr - p.credits, cost); }
  if (k === 5) { g('contratos privados', p.contracts.length - pre.nc, 2); g('créditos', pre.cr - p.credits, cost); }
  if (k === 6) { g('excavadoras', p.exc - pre.exc, 2); }
  if (k === 7) { g('PV', p.vp - pre.vp, 3); }
  if (k === 8) { g('hormigoneras', p.mix - pre.mix, 1); g('créditos', p.credits - pre.cr, 2 - cost); }
  if (k === 9) { g('energía de la producción (agua 2 × valor ' + cv + ')', B.energyPos(p) - pre.e, cv); }
  hit('ficha de Puente ' + k + ' (' + BRTX[k] + ')'); }

// ======== (E) «hasta N» opcional vs «N» obligatorio ========
function pendKinds(S, pre) { return S.pending ? S.pending.kind : null; }
const hasSkip = (pd) => pd.opts.some(o => o.skip);
// Puente fichas 3 (hasta 3, no fluyen) y 4 (hasta 2, fluyen): deben poder detenerse; ficha 5 etc. no pertenecen
for (const k of [3, 4]) { const { S, p } = base(70 + k); CTX = 'E Puente ' + k; const dm = S.map.dams['M1.0']; dm.owner = p.i; S.col.br.M = [k]; startRow(S, p, 'BR-M');
  let g = 0, sawDrop = false, skipOK = true; while (S.pending && S.pending.kind !== 'turn' && g++ < 20) { if (S.pending.kind === 'hsdrop') { sawDrop = true; if (!hasSkip(S.pending)) skipOK = false; } B.choose(S, Math.max(0, S.pending.opts.findIndex(o => !o.skip))); }
  if (!sawDrop) viol('UPTO', 'ficha ' + k + ' sin gotas'); else if (!skipOK) viol('UPTO', 'ficha de Puente ' + k + ' («hasta ' + (k === 3 ? 3 : 2) + ' gotas») no permite colocar menos'); else hit('«hasta N» Puente ' + k + ' con opción de parar'); }
// elegir parar de inmediato en la ficha 3: no entra agua
{ const { S, p } = base(80); const dm = S.map.dams['M1.0']; dm.owner = p.i; S.col.br.M = [3]; startRow(S, p, 'BR-M'); const h0 = waterHS(S); let g = 0;
  while (S.pending && S.pending.kind !== 'turn' && g++ < 20) { const i = S.pending.opts.findIndex(o => o.skip); B.choose(S, i >= 0 ? i : 0); }
  if (waterHS(S) - h0 !== 0) viol('UPTO', 'parar de inmediato debería colocar 0 gotas, colocó ' + (waterHS(S) - h0)); else hit('parar de inmediato = 0 gotas'); }
// «efecto de un Puente» (A5) y contrato «dos Puentes distintos»: obligatorios
{ const { S, p } = base(90); CTX = 'E colrep'; const d1 = S.map.dams['M1.0'], d2 = S.map.dams['H1.0'] || dams(S).find(d => d.basin[0] === 'H'); d1.owner = p.i; d1.bridge = true; d1.brk = 7; d2.owner = p.i; d2.bridge = true; d2.brk = 7; p.br = [{ dam: d1.id, a: 'M', k: 7 }, { dam: d2.id, a: 'H', k: 7 }];
  S.q.push({ t: 'colrep', pl: p.i, left: 1, used: [] }); B.run(S);
  if (!S.pending || S.pending.kind !== 'colrep') viol('COLREP', 'no se ofrece repetir un Puente'); else if (hasSkip(S.pending)) viol('COLREP', 'el efecto de un Puente (A5) permite no repetir; el reglamento no dice «hasta»'); else hit('A5 obligatorio'); }

// ======== (C) pago de Asentamiento: créditos a reserva / a rivales (+1 PV), ingenieros ========
for (let k = 0; k < Math.min(N, 150); k++) { const rr = mkr(5100 + k); const { S, p } = base(100 + (k % 30), 3 + (k % 2)); CTX = 'C' + k; const r = (n) => Math.floor(rr() * n);
  for (const a of 'MHP') { const bas = AREA[a]; for (const b of bas) if (rr() < .5) { const cand = dams(S).filter(d => d.basin === b && d.owner === null); if (cand.length) { const d = cand[r(cand.length)]; d.owner = r(S.np); d.bridge = true; d.brk = 7; } } }
  const sps = []; for (const a of 'MHP') AREA[a].forEach((b, i) => sps.push({ id: 'ST-' + a + (i + 1), a, n: i + 1 })); const sp = sps[r(sps.length)];
  S.col.st[sp.id] = 14; // C4: 1 PV por 2 máquinas propias → con 0 máquinas no cambia nada
  p.exc = 0; p.mix = 0; p.credits = 40; p.vp = 0; for (const q of S.P) if (q !== p) { q.credits = 5; q.vp = 0; }
  const { t, pay } = crossCost(S, p, sp.a, sp.n); const before = S.P.map(q => ({ cr: q.credits, vp: q.vp })); const e0 = p.eng;
  if (!startRow(S, p, sp.id)) { viol('PAGO ASENT', sp.id + ' no ofrecido con 40 créditos'); continue; }
  drain(S, null); S.pending && B.choose; // OK de información
  const want = {}; for (const [o, n] of pay) { want[o] = (want[o] || { c: 0, v: 0 }); want[o].c += n; want[o].v += 1; }
  const gotSpend = 40 - p.credits + 0; let bad = '';
  if (gotSpend !== t) bad += ' pagó ' + gotSpend + ' esperado ' + t;
  if (e0 - p.eng !== ENGS[sp.a][sp.n - 1]) bad += ' ingenieros ' + (e0 - p.eng) + ' esperado ' + ENGS[sp.a][sp.n - 1];
  for (const q of S.P) if (q !== p) { const w = want[q.i] || { c: 0, v: 0 }; if (q.credits - 5 !== w.c) bad += ' rival ' + q.i + ' créditos ' + (q.credits - 5) + ' esperado ' + w.c; if (q.vp !== w.v) bad += ' rival ' + q.i + ' PV ' + q.vp + ' esperado ' + w.v; }
  if (S.mg[sp.id].L !== p.i) bad += ' casilla no ocupada';
  if (bad) viol('PAGO ASENT', sp.id + bad); else hit('pago de Asentamiento exacto'); }

// ======== (D) efecto de las 24 losetas de Asentamiento ========
const STX = { A: ['rot2', 'exc2', 'c5', 'e5', 'wh', 'rep', 'fulG', 'now2'], B: ['mach2', 'freeBuild', 'drops', 'eCond', 'c2x', 'vpC', 'fulY', 'e3ph'], C: ['vp½c', 'mach3', 'prod3', 'cond4', 'vp½m', 'vp3br', 'fulR', 'vpSec'] };
for (const L of 'ABC') for (let k = 0; k < 8; k++) { const { S, p } = base(200 + k + (L === 'B' ? 10 : L === 'C' ? 20 : 0)); CTX = 'D ' + L + k + ' ' + STX[L][k];
  const D1 = S.map.dams['M1.0']; D1.owner = p.i; D1.water = 0;
  const pre = () => ({ cr: p.credits, e: B.energyPos(p), exc: p.exc, mix: p.mix, vp: p.vp });
  let setup = () => { };
  if (L === 'B' && k === 4) { setup = () => { D1.water = 3; }; }
  if (L === 'B' && k === 3) { const c = Object.values(S.map.cond)[0], c2 = Object.values(S.map.cond)[1]; c.owner = p.i; c2.owner = p.i; }
  if (L === 'B' && k === 5) p.contracts = [{ id: 'x', done: true }, { id: 'y', done: true }, { id: 'z', done: false }];
  if (L === 'B' && k === 7) p.built.ph = 3;
  if (L === 'C' && k === 0) p.credits = 27; if (L === 'C' && k === 4) { p.exc = 3; p.mix = 2; } if (L === 'C' && k === 7) p.energy = 0;
  if (L === 'C' && k === 5) p.br = [{ dam: 'a', a: 'M', k: 1 }, { dam: 'b', a: 'H', k: 2 }];
  if (L === 'A' && k === 4) { p.wheel.forEach(w => { w.exc = 1; w.mix = 0; }); }
  setup(); if (L === 'B' && k === 4) { D1.water = 3; }
  const P0 = pre(), w0 = p.wheel.map(w => w.exc + w.mix).reduce((a, b) => a + b, 0), D0 = D1.water, ph0 = p.contracts.length, vpc0 = p.vp, hs0 = waterHS(S);
  const cnd = Object.values(S.map.cond).filter(c => c.owner === p.i).reduce((a, c) => a + c.v, 0);
  const sec0 = secs(p);
  B.colSetFx(S, p, L, k); B.run(S); const askd = []; drain(S, (pd) => { askd.push(pd.kind); return -1; });
  const d = (n, got, want) => { if (got !== want) viol('EFECTO ' + L + k, n + ' esperado ' + want + ' motor ' + got + ' [' + STX[L][k] + '] pend=' + askd.join(',')); };
  const w1 = p.wheel.map(w => w.exc + w.mix).reduce((a, b) => a + b, 0);
  if (L === 'A') { if (k === 0) { d('exc', p.exc - P0.exc, 2); d('mix', p.mix - P0.mix, 2); } if (k === 1) d('exc', p.exc - P0.exc, 2); if (k === 2) d('cr', p.credits - P0.cr, 5); if (k === 3) d('energía', B.energyPos(p) - P0.e, 5);
    if (k === 4) d('máquinas recuperadas (1 por segmento, 6 segmentos)', (p.exc + p.mix) - (P0.exc + P0.mix), 6); if (k === 7) d('gotas (hasta 2, fluyen)', askd.filter(x => x === 'hsdrop').length, 2); }
  if (L === 'B') { if (k === 0) d('máquinas a elegir', (p.exc + p.mix) - (P0.exc + P0.mix), 2); if (k === 2) d('gota en presa propia', D1.water - D0, 1); if (k === 3) d('energía = Σ conductos', B.energyPos(p) - P0.e, cnd); if (k === 4) d('créditos 2X', p.credits - P0.cr, 6);
    if (k === 5) d('PV por contrato cumplido', p.vp - P0.vp, 2); if (k === 7) d('energía 3 por central', B.energyPos(p) - P0.e, 9); }
  if (L === 'C') { if (k === 0) d('PV ½ créditos', p.vp - P0.vp, 13); if (k === 1) d('máquinas', (p.exc + p.mix) - (P0.exc + P0.mix), 3); if (k === 4) d('PV ½ máquinas', p.vp - P0.vp, 2); if (k === 5) d('PV 3/puente', p.vp - P0.vp, 6); if (k === 7) d('PV 2/sección', p.vp - P0.vp, 2 * sec0); }
  hit('(D) efecto ' + L + k + ' ' + STX[L][k]); }
console.log(JSON.stringify({ comprobaciones: cnt, violaciones: V }, null, 1));
