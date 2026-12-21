// ORÁCULO 4: invariantes físicos y de flujo (rueda de construcción, conservación de piezas/maquinaria, ingenieros, orden de turno).
// Independiente de oráculos 1-3: no recalcula costes ni resultados, solo comprueba leyes de conservación y de secuencia del reglamento:
//  - La maquinaria (excavadoras/hormigoneras) NUNCA se pierde: se invierte en la rueda y vuelve tras una vuelta completa (6 segmentos).
//  - El segmento abierto (0) está vacío entre acciones: tras construir se gira 1 segmento.
//  - Las losetas de tecnología nunca desaparecen (básicas y avanzadas, en mano o en la rueda).
//  - Piezas de estructura: nº en el mapa == nº construido; no se supera el nº de piezas del tablero de empresa.
//  - Turnos: coloca ingenieros el siguiente jugador del orden con ingenieros; sin ingenieros se pasa; la fase acaba cuando todos han pasado.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const V = {}, cov = {}; let CTX = '';
const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: [] }; V[id].n++; if (V[id].ex.length < 3) V[id].ex.push(m); }; const hit = (id) => { cov[id] = (cov[id] || 0) + 1; };
const LIM = { base: 5, elev: 6, cond: 5, ph: 4 };
const tot = (p) => ({ exc: p.exc + p.wheel.reduce((a, w) => a + w.exc, 0), mix: p.mix + p.wheel.reduce((a, w) => a + w.mix, 0), xm: (p.xm || 0) + p.wheel.reduce((a, w) => a + (w.xm || 0), 0),
  tech: p.techs.length + p.wheel.filter(w => w.tech).length });
function snap(S) { return S.P.map(p => Object.assign({ round: S.round, w: p.wheel.map(w => ({ t: w.tech ? w.tech.id || w.tech.type : null, e: w.exc, m: w.mix })), se: p.exc, sm: p.mix, nt: p.techs.length }, tot(p))); }
function structs(S, p) { const M = S.map; return { base: Object.values(M.dams).filter(d => d.owner === p.i).length, elev: Object.values(M.dams).filter(d => d.owner === p.i).reduce((a, d) => a + (d.elev || 0), 0), cond: Object.values(M.cond).filter(c => c.owner === p.i).length, ph: Object.values(M.phs).filter(h => h.owner === p.i).length }; }
function check(S, prev, last) {
  S.P.forEach((p, k) => { const t = tot(p), q = prev && prev[k];
    if (p.wheel.length !== 6) viol('W-6seg', CTX + ' ' + p.co + ' ' + p.wheel.length + ' segmentos');
    const w0 = p.wheel[0]; if (S.pending && S.pending.kind === 'turn' && (w0.tech || w0.exc || w0.mix)) viol('W-abierto', CTX + ' R' + S.round + ' ' + p.co + ' segmento abierto ocupado entre acciones');
    if (q && q.w && p.co !== 'Brazil') { // giro: cada ficha avanza n segmentos (n=0..5); lo que sale del 6º vuelve al suministro
      let okn = -1; const nw = p.wheel.map(w => ({ t: w.tech ? w.tech.id || w.tech.type : null, e: w.exc, m: w.mix }));
      for (let n = 0; n <= 6 && okn < 0; n++) { let ok = true, re = 0, rm = 0, rt = 0;
        for (let j = 0; j < 6; j++) { const o = q.w[j]; if (j + n >= 6) { re += o.e; rm += o.m; rt += o.t ? 1 : 0; continue; } const x = nw[j + n]; if (x.e < o.e || x.m < o.m || (o.t && x.t !== o.t)) ok = false; }
        if (ok) okn = n; }
      hit('GIRO'); if (okn < 0) viol('W-giro', CTX + ' R' + S.round + ' ' + p.co + ' rueda incoherente tras ' + last); }
    if (q) { hit('CONS');
      if (t.exc + t.mix + t.xm < q.exc + q.mix + q.xm && p.co !== 'Brazil' && !S.opts.exp.lee) viol('M-pierde', CTX + ' R' + S.round + ' ' + p.co + ' maquinaria ' + (q.exc + q.mix + q.xm) + '→' + (t.exc + t.mix + t.xm) + ' tras ' + last);
      if (t.tech < q.tech) viol('T-pierde', CTX + ' ' + p.co + ' losetas ' + q.tech + '→' + t.tech + ' tras ' + last); }
    if (p.exc < 0 || p.mix < 0 || p.credits < 0 || p.eng < 0) viol('NEG', CTX + ' ' + p.co + ' exc' + p.exc + ' mix' + p.mix + ' cr' + p.credits + ' eng' + p.eng + ' tras ' + last);
    if (S.pending && S.pending.kind === 'turn' && !S.opts.exp.promo && !S.opts.exp.geo) { const st = structs(S, p); hit('PIEZAS');
      if (st.base + st.elev !== p.built.base + p.built.elev) viol('P-cuenta-dam', CTX + ' ' + p.co + ' mapa ' + (st.base + st.elev) + ' ≠ built ' + (p.built.base + p.built.elev));
      for (const s of ['cond', 'ph']) { if (st[s] !== p.built[s] && !(S.opts.exp.lee || S.opts.exp.far || S.opts.exp.nile || S.opts.exp.colorado)) viol('P-cuenta-' + s, CTX + ' ' + p.co + ' mapa ' + st[s] + ' ≠ built ' + p.built[s]); if (p.built[s] > LIM[s] + 1) viol('P-limite-' + s, CTX + ' ' + p.co + ' ' + p.built[s]); } }
  });
}
// flujo de turnos
let lastActor = -1, lastRound = 0, lastOpt = null;
function turnFlow(S) {
  const pd = S.pending; if (!pd || pd.kind !== 'turn') return;
  const p = S.P[pd.pl]; hit('TURNO');
  if (p.eng <= 0 && !pd.opts.some(o => o.free || o.gen)) viol('E-sin-ing', CTX + ' R' + S.round + ' ' + p.co + ' decide con 0 ingenieros');
  if (p.passed) viol('E-pasado', CTX + ' ' + p.co + ' actúa tras pasar');
  if (S.round !== lastRound) { lastRound = S.round; lastActor = -1; }
  const ord = S.order, cand = ord.filter(i => !S.P[i].passed && S.P[i].eng > 0 || i === pd.pl);
  if (lastActor >= 0) { let ix = ord.indexOf(lastActor), exp = -1; for (let k = 1; k <= ord.length; k++) { const j = ord[(ix + k) % ord.length]; if (!S.P[j].passed && S.P[j].eng > 0) { exp = j; break; } } if (exp !== -1 && exp !== pd.pl && !(lastOpt && (lastOpt.a === 'sek' || lastOpt.a === 'alb' || lastOpt.free || /turno extra/.test(lastOpt.txt || '')))) viol('E-orden', CTX + ' tras ' + JSON.stringify(lastOpt).slice(0,90) + ' R' + S.round + ' esperado J' + exp + ' actúa J' + pd.pl); }
  else { const first = ord.find(i => !S.P[i].passed && S.P[i].eng > 0); if (first !== undefined && first !== pd.pl) viol('E-primero', CTX + ' R' + S.round + ' empieza J' + pd.pl + ' y toca J' + first); }
  lastActor = pd.pl;
}
const noteOpt = (S, i) => { if (S.pending && S.pending.kind === 'turn') lastOpt = S.pending.opts[i]; };
const CFG = [[{}, 'base'], [{ lee: true }, 'base'], [{ far: true }, 'base'], [{ geo: true }, 'base'], [{}, 'nile'], [{ lee: true }, 'colorado'], [{ far: true }, '5p'], [{}, 'duel'], [{ lee: true, far: true, geo: true, promo: true }, 'base']];
const N = +process.argv[2] || 12, lvl = process.argv[3] || 'medium', off = +process.argv[4] || 0; let steps = 0; const t0 = Date.now();
for (let g = 0; g < N; g++) {
  const c = CFG[g % CFG.length], np = c[1] === 'duel' ? 2 : c[1] === '5p' ? 5 : 2 + (g % 3); CTX = JSON.stringify(c[0]) + c[1] + ' np' + np + ' g' + g + '@' + off; lastActor = -1; lastRound = 0;
  try { const S = B.newGame({ np, seed: 12000 + g + off, exp: c[0], map: c[1] }); let rng = g * 104729 + off + 3; const r = () => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; }; let gd = 0, prev = null, lastTxt = '';
    while (!S.over && gd++ < 30000) { if (S.pending) { turnFlow(S); check(S, prev, lastTxt); prev = snap(S); const i = A.pick(S, W, lvl, r); lastTxt = (S.pending.kind + ':' + (S.pending.opts[i] && (S.pending.opts[i].txt || '')).slice(0, 40)); noteOpt(S, i); B.choose(S, i); steps++; } else break; }
    if (!S.over) viol('SIN-FIN', CTX);
  } catch (e) { viol('EXC ' + e.message.slice(0, 70), CTX); }
}
console.log(JSON.stringify({ steps, secs: ((Date.now() - t0) / 1000) | 0, cobertura: cov, violaciones: V }, null, 1));
