// ORÁCULO DE REGLAS (auditoría frase a frase) — independiente del motor.
// Recalcula desde el TEXTO del reglamento lo esperado y lo compara con el motor en partidas IA vs IA.
// Uso: node oracle.js N nivel semilla   [MUT=ID para mutación]
// Las constantes se transcriben del reglamento (no se leen del motor). Excepción: topología del mapa (DATA.map.river), solo geometría.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js');
for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs');
const w = JSON.parse(fs.readFileSync(E + 'weights.json'));

/* ===== Reglas transcritas (ID → texto) ===== */
// SCR1 (p.20) 1º en pista: 6 PV; 2º: 2 PV; solo quien produjo >=1. Empate 1º: suma 6+2 repartida, redondeo arriba, nadie más cobra 2º. Empate 2º: 1 PV cada uno (2 PV partidos, redondeo arriba).
// CRD1 créditos por casilla alcanzada o superada; casilla 0: 3 créditos y -3 PV. (tabla del track, imagen): 0:3,1:1,2:2,4:3,7:4,11:5,16:6,22:7,29:8
// BON1 Bonus activo si energía >= 6; sección de la ronda (I=6-11 ... V=30+); recorte 4 PV por sección de retraso; nunca resta.
// BON2 valores: contratos cumplidos 2, base 4, elevación 4, conducto 4, central 5 (ejemplo p.20: 2 centrales=10), tecnología avanzada 4.
// ORD1 menos energía juega primero; empate => invertir orden previo. END1 energía a 0.
// FIN1 objetivo 15/10/5, empates reparten y redondean arriba. FIN2 1 PV por cada 5 (exc+mix+créditos) de la reserva. FIN3 1 PV por gota en presas personales.
// FIN4 desempate: más energía en la última ronda.
// WAT1 gota fluye río abajo; la presa con nivel > gotas retiene; llena => pasa; fondo del mapa => se retira. WAT2 las gotas retenidas no se mueven.
// MGT1 Banco: n ingenieros → n créditos. MGT2 Oficina de patentes: 2 ingenieros y 5 créditos (p.19 imagen; el OCR decía 6 por error). 
// PRD1 energía = valor conducto × gotas (+ bonus/malus acción) >=1. PRD2 conducto ajeno: 1 crédito y 1 PV al dueño por gota.
const CRED = { 0: 3, 1: 1, 2: 2, 4: 3, 7: 4, 11: 5, 16: 6, 22: 7, 29: 8 };
const credFor = (pos) => { let c = 0, bk = -1; for (const k of Object.keys(CRED)) if (pos >= +k && +k > bk) { bk = +k; c = CRED[k]; } return c; }; // mayor UMBRAL alcanzado (regla: «casilla que tu marcador ha alcanzado o superado»)
const sect = (pos) => pos >= 30 ? 5 : pos >= 24 ? 4 : pos >= 18 ? 3 : pos >= 12 ? 2 : pos >= 6 ? 1 : 0; // 0 = antes de 6
const BON = { '3986fd': 'irr2', cee5e3: 'ext5', '05ade9': 'br5', '7a7746': 'pb4', e28fc9: 'ph5', effa8f: 'cond4', '8e7775': 'elev4', acfa85: 'base4', '33990a': 'adv4', '5ca726': 'ctr2' };

const V = {}; let curCtx = ''; let ACTIVE = false;
const viol = (id, msg) => { const v = V[id] = V[id] || { n: 0, ex: [] }; v.n++; if (v.ex.length < 3) v.ex.push(curCtx + ' | ' + msg); };
const cov = {}; const hit = (id) => { cov[id] = (cov[id] || 0) + 1; };

const snapP = (S) => S.P.map(p => ({ i: p.i, vp: p.vp, cr: p.credits, exc: p.exc, mix: p.mix, en: p.energy, built: { ...p.built }, adv: p.advN, ctr: p.contracts.filter(c => c.done).length, irr: (p.irr || []).length, ext: p.extDone || 0, br: (p.br || []).length, pb: (p.pbs || []).length, co: p.co, off: p.off }));
const mut = process.env.MUT || '';

/* ===== Enganches sobre TASK (envuelven sin tocar la lógica) ===== */
const T = B.TASK;
function wrap(name, pre, post) {
  const orig = T[name];
  T[name] = function (S, t) {
    if (!ACTIVE) return orig.call(this, S, t);
    const ctx = pre ? pre(S, t) : null;
    const r = orig.call(this, S, t);
    // si la tarea quedó a la espera de un popup informativo, no comparar todavía
    if (post && ctx) post(S, t, ctx);
    return r;
  };
}
const informing = (S) => S.pending && S.pending.kind === 'inform';

/* SCORING */
wrap('scoring', (S) => { if (informing0(S)) return null; return { p: snapP(S), round: S.round, bonus: S.bonus[S.round - 1] }; }, (S, t, c) => {
  if (informing(S)) return;
  hit('SCR1');
  const exp = c.p.map(x => ({ vp: x.vp, cr: x.cr }));
  const act = c.p.filter(x => x.en >= 1);
  if (act.length) {
    const mx = Math.max(...act.map(x => x.en)); const f = act.filter(x => x.en === mx);
    if (f.length > 1) { const v = Math.ceil(8 / f.length); f.forEach(x => exp[x.i].vp += v); }
    else {
      exp[f[0].i].vp += 6; const r = act.filter(x => x.en < mx);
      if (r.length) { const m2 = Math.max(...r.map(x => x.en)); const s = r.filter(x => x.en === m2); const v = s.length > 1 ? Math.ceil(2 / s.length) : 2; s.forEach(x => exp[x.i].vp += (s.length > 1 ? Math.max(1, Math.ceil(2 / s.length)) : 2)); }
    }
  }
  for (const x of c.p) {
    const pos = Math.min(x.en, 30);
    exp[x.i].cr += credFor(pos); hit('CRD1'); if (pos === 0) exp[x.i].vp -= 3;
    if (x.en >= 6) {
      hit('BON1');
      const kind = BON[c.bonus]; let base = null;
      if (kind) { const m = kind.match(/^([a-z]+)(\d+)$/); const n = { ph: x.built.ph, cond: x.built.cond, elev: x.built.elev, base: x.built.base, adv: x.adv, ctr: x.ctr, irr: x.irr, ext: x.ext, br: x.br, pb: x.pb }[m[1]]; base = +m[2] * n; }
      if (base === null) { exp[x.i].vp = null; hit('BON-expansion(no verificada)'); }
      if (base !== null) { const behind = Math.max(0, (c.round - 1) - (sect(pos) - 1)); hit('BON2'); exp[x.i].vp += Math.max(0, base - 4 * behind); }
    }
  }
  for (const x of c.p) {
    const p = S.P[x.i];
    if (BON[c.bonus] && !(S.P.some(q => q.co === 'Brazil' || q.off))) { /* ok */ }
    if (exp[x.i].vp !== null && p.vp !== exp[x.i].vp) viol('SCR/BON ' + x.co + ' r' + c.round + ' bonus ' + c.bonus, 'PV motor ' + p.vp + ' esperado ' + exp[x.i].vp + ' (pre ' + x.vp + ', en ' + x.en + ')');
    if (p.credits !== exp[x.i].cr) viol('CRD1 ' + x.co, 'créditos motor ' + p.credits + ' esperado ' + exp[x.i].cr + ' (pre ' + x.cr + ', en ' + x.en + ')');
  }
});
function informing0(S) { return false; }

/* END OF ROUND */
wrap('endround', (S) => ({ p: snapP(S), order: S.order.slice() }), (S, t, c) => {
  if (informing(S)) return; hit('ORD1');
  const idx = (i) => c.order.indexOf(i);
  const exp = c.p.map(x => x.i).sort((a, b) => c.p[a].en - c.p[b].en || idx(b) - idx(a));
  if (JSON.stringify(exp) !== JSON.stringify(S.order)) viol('ORD1', 'orden motor ' + S.order + ' esperado ' + exp + ' energías ' + c.p.map(x => x.en));
  hit('END1');
  for (const p of S.P) if (p.energy !== 0 && !S.P.some(q => q.off === 'franz' || /franz/i.test(String(q.off)))) viol('END1', p.co + ' energía ' + p.energy + ' no reiniciada');
});

/* FINAL */
wrap('final', (S) => { const p = snapP(S); return { p, last: S.P.map(q => q.energy), dams: JSON.parse(JSON.stringify(S.map.dams)), cond: JSON.parse(JSON.stringify(S.map.cond)), phs: JSON.parse(JSON.stringify(S.map.phs)), obj: S.objective, res: S.P.map(q => q.credits + q.exc + q.mix), pre: S.P.map(q => q.vp) }; }, (S, t, c) => {
  hit('FIN1'); const skipExtra = S.opts.exp && S.opts.exp.lee || S.opts.map === 'duel';
  // objetivos (apéndice 6) recalculados desde el mapa
  const area = (b) => { const a = geo(S).basins[b].area; return a === 'B' ? 'P' : a; };
  const val = (i) => {
    const pcs = []; for (const d of Object.values(c.dams)) if (d.owner === i) { pcs.push({ b: d.basin, red: d.red, t: 'base' }); for (let k = 0; k < d.elev; k++) pcs.push({ b: d.basin, red: false, t: 'elev' }); }
    for (const q of Object.values(c.cond)) if (q.owner === i) pcs.push({ b: q.from, t: 'cond' });
    for (const h of Object.values(c.phs)) if (h.owner === i) pcs.push({ b: h.basin, red: h.red, t: 'ph' });
    const byB = {}; pcs.forEach(x => byB[x.b] = (byB[x.b] || 0) + 1);
    const byA = { M: 0, H: 0, P: 0 }; pcs.forEach(x => byA[area(x.b)]++);
    switch (c.obj) {
      case 'fc3a6a': return Object.keys(byB).length;
      case '13aa5e': return Object.entries(byB).filter(([b, n]) => n >= 3 && !/^B/.test(b)).length;
      case '9d40e5': return Math.max(byA.M, byA.H, byA.P);
      case 'b9b2ee': return Math.min(byA.M, byA.H, byA.P);
      case '8f70b6': return pcs.filter(x => x.red && (x.t === 'base' || x.t === 'ph')).length;
      case 'b31f84': { let n = 0; for (const d of Object.values(c.dams)) if (d.owner === i && Object.values(c.cond).some(q => q.owner === i && q.from === d.basin && Object.values(c.phs).some(h => h.owner === i && h.basin === q.to))) n++; return n; }
      case '1b9220': { let n = 0; for (const d of Object.values(c.dams)) if (d.owner === i && ['M2', 'M3', 'H1', 'H2', 'P2', 'P3'].includes(d.basin)) n += 1 + d.elev; return n; }
      case '9174de': { let n = 0; for (const d of Object.values(c.dams)) if (d.owner === i && d.bridge) n += 1 + d.elev; return n; }
      default: return null;
    }
  };
  const vals = S.P.map(p => val(p.i));
  if (vals.some(v => v === null)) { hit('FIN1-obj-expansión'); return; }
  const exp = S.P.map((p, i) => c.pre[i]);
  const arr = S.P.map((p, i) => ({ i, v: vals[i] })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
  const pts = [15, 10, 5]; let pos = 0;
  while (pos < arr.length) { let e = pos; while (e + 1 < arr.length && arr[e + 1].v === arr[pos].v) e++; let s = 0; for (let k = pos; k <= e; k++) s += pts[k] || 0; const each = Math.ceil(s / (e - pos + 1)); for (let k = pos; k <= e; k++) exp[arr[k].i] += each; pos = e + 1; }
  hit('FIN2'); hit('FIN3');
  S.P.forEach((p, i) => { exp[i] += Math.floor(c.res[i] / 5); });
  for (const d of Object.values(c.dams)) if (d.owner !== null && d.owner >= 0) exp[d.owner] += d.water;
  S.P.forEach((p, i) => { if (!skipExtra && p.vp !== exp[i]) viol('FIN ' + c.obj, p.co + ' PV final motor ' + p.vp + ' esperado ' + exp[i] + ' (obj mío ' + vals + ' motor ' + S.P.map(q => B.objValue(S, q, c.obj)) + ')'); });
  hit('FIN4');
  const best = S.P.map((p, i) => i).sort((a, b) => exp[b] - exp[a] || c.last[b] - c.last[a])[0];
  if (S.winner !== best && S.P.every((p, i) => p.vp === exp[i])) viol('FIN4', 'ganador motor ' + S.winner + ' esperado ' + best);
});


/* CABECERAS (HSD1): ronda 1-4 gotas según loseta (+2 en la cabecera del Nilo); ronda 5 nada */
wrap('hsdrops', (S) => ({ hs: { ...S.map.hs }, r: S.round }), (S, t, c) => {
  if (informing(S)) return; hit('HSD1');
  for (const h of Object.keys(c.hs)) {
    const add = c.r <= 4 ? (S.hsw[h][c.r - 1] || 0) + (S.opts.map === 'nile' && h === 'HS2' ? 2 : 0) : 0;
    const nowv = S.map.hs[h];
    if (S.opts.map !== 'nile' && S.opts.map !== 'colorado' || h !== 'HS2') { if (nowv !== c.hs[h] + add && S.opts.map !== 'colorado') viol('HSD1', h + ' r' + c.r + ' motor ' + nowv + ' esperado ' + (c.hs[h] + add) + ' map ' + S.opts.map); }
    else if (S.opts.map === 'nile' && nowv !== c.hs[h] + add) viol('HSD1', 'Nilo ' + h + ' r' + c.r + ' motor ' + nowv + ' esperado ' + (c.hs[h] + add));
  }
});
/* INGRESOS (INC1): 2ª,4ª,5ª pieza de cada tipo activan ingreso cada ronda; la 5ª da 7 PV */
// Tabla de ingresos transcrita de las imágenes de los tableros (clave = nº de pieza 0..4 desde la izquierda; Brasil: columna). pay = créditos opcionales.
const INC = {
  USA: { base: { 1: { hs: 2 }, 3: { rot: 2 }, 4: { vp: 7 } }, elev: { 1: { c: 3 }, 3: { now: 2, vp: 2 }, 4: { vp: 7 } }, cond: { 1: { e: 2 }, 3: { mach: 2 }, 4: { vp: 7 } } },
  Italy: { base: { 1: { c: 3 }, 3: { vp: 5 }, 4: { vp: 7 } }, elev: { 1: { rot: 1 }, 3: { e: 4 }, 4: { vp: 7 } }, cond: { 1: { mach: 1 }, 3: { c: 3, vp: 2 }, 4: { vp: 7 } } },
  Germany: { base: { 1: { vp: 3 }, 3: { mach: 2 }, 4: { vp: 7 } }, elev: { 1: { c: 3 }, 3: { vp: 2, e: 2 }, 4: { vp: 7 } }, cond: { 1: { rot: 1 }, 3: { now: 2, vp: 2 }, 4: { vp: 7 } } },
  France: { base: { 1: { mach: 1 }, 3: { rot: 2 }, 4: { vp: 7 } }, elev: { 1: { vp: 3 }, 3: { vp: 2, mach: 1 }, 4: { vp: 7 } }, cond: { 1: { c: 3 }, 3: { e: 4 }, 4: { vp: 7 } } },
  Netherlands: { base: { 1: { rot: 1 }, 3: { c: 6 }, 4: { vp: 7 } }, elev: { 1: { mach: 1 }, 3: { now: 2, vp: 2 }, 4: { vp: 7 } }, cond: { 1: { vp: 3 }, 3: { rot: 1, vp: 2 }, 4: { vp: 7 } } },
  Japan: { base: { 1: { now: 1 }, 3: { rot: 2 }, 4: { vp: 7 } }, elev: { 0: { c: 1 }, 1: { exc: 1 }, 2: { e: 2 }, 3: { c: 3, mix: 1 }, 4: { vp: 7 } }, cond: { 1: { vp: 3 }, 3: { e: 4 }, 4: { vp: 7 } } },
  Brazil: { base: { 0: { c: 1 }, 1: { vp: 1 }, 2: { pay: 1, rot: 1 }, 3: { now: 1 }, 4: { mach: 1, vp: 1 } }, elev: { 0: { e: 1 }, 1: { pay: 2, rot: 1 }, 2: { c: 2 }, 3: { exc: 1 }, 4: { vp: 4 } }, cond: { 0: { pay: 2, mach: 1 }, 1: { hs: 1 }, 2: { vp: 2 }, 3: { e: 2 }, 4: { c: 1, rot: 1 } } }
};
const fxStr = (inc) => Object.entries(inc).filter(([k]) => k !== 'pay').map(([k, v]) => k + ':' + v);
wrap('income', (S, t) => { const p = S.P[t.pl]; return { n: S.q.length, p: { ...p.built }, co: p.co, vp0: p.vp, bz: p.bz ? JSON.parse(JSON.stringify(p.bz)) : null }; }, (S, t, c) => {
  hit('INC1'); const mine = S.q.slice(c.n).filter(q => q.pl === t.pl && (q.t === 'fx' || q.t === 'incpay'));
  const gotFree = [], gotPaid = [];
  for (const q of mine) { if (q.t === 'fx') gotFree.push(...q.list.map(f => f.t + ':' + f.n)); else gotPaid.push(q.cost + '|' + q.list.map(f => f.t + ':' + f.n).sort().join(',')); }
  const expFree = [], expPaid = [];
  for (const s of ['base', 'elev', 'cond']) {
    const tab = INC[c.co] && INC[c.co][s] || {};
    if (c.co === 'Brazil') { const cols = (c.bz && c.bz[s]) || []; const cnt = cols.filter(Boolean).length; if (cnt !== c.p[s]) viol('INC-BR', 'columnas construidas ' + cnt + ' ≠ piezas ' + c.p[s] + ' (' + s + ')'); for (let k = 0; k < 5; k++) if (cols[k] && tab[k]) { if (tab[k].pay) expPaid.push(tab[k].pay + '|' + fxStr(tab[k]).sort().join(',')); else expFree.push(...fxStr(tab[k])); } }
    else for (let k = 0; k < c.p[s]; k++) if (tab[k]) expFree.push(...fxStr(tab[k]));
  }
  if (c.co === 'Brazil') hit('INC-BR');
  const a = expFree.slice().sort().join(' '), b = gotFree.slice().sort().join(' ');
  if (a !== b) viol('INC1', c.co + ' ingresos esperados [' + a + '] motor [' + b + '] piezas ' + JSON.stringify(c.p));
  const pa = expPaid.slice().sort().join(' ; '), pb = gotPaid.slice().sort().join(' ; ');
  if (pa !== pb) viol('INC1', c.co + ' ingresos de pago esperados [' + pa + '] motor [' + pb + ']');
  const sevens = gotFree.filter(x => x === 'vp:7').length; const exp7 = ['base', 'elev', 'cond'].filter(s => c.p[s] >= 5).length;
  if (c.co !== 'Brazil' && sevens !== exp7) viol('INC1', c.co + ' piezas>=5 ' + exp7 + ' ingresos de 7 PV, motor ' + sevens);
});

/* CTR1: cumplimiento de contratos (p.14-15): se ofrecen los contratos propios sin cumplir (y nacionales) con valor ≤ energía de la acción
   (Francia con 3ª central: −3); al cumplir pasa a completados, el nacional sale del tablero, se aplican sus efectos; Luciani encadena con la energía restante. */
const needExp = (S, p, c) => Math.max(0, c.need - (p.co === 'France' && p.built.ph >= 3 ? 3 : 0));
wrap('ctr', (S, t) => { const p = S.P[t.pl]; return { E: t.E, color: t.color, noNat: t.noNat, own: p.contracts.filter(c => !c.done).map(c => c.id), nat: S.nat.slice(), need: (id) => needExp(S, p, B.contractById(id)), cd: id => B.contractById(id) }; }, (S, t, c) => {
  if (informing(S)) return; hit('CTR1');
  const expOwn = c.own.filter(id => c.need(id) <= c.E && (!c.color || c.cd(id).tier === c.color));
  const expNat = c.noNat ? [] : c.nat.filter(id => c.need(id) <= c.E);
  const exp = expOwn.concat(expNat).sort();
  const pd = S.pending; const got = pd && pd.kind === 'ctr' ? pd.opts.filter(o => !o.skip).map(o => o.id).sort() : [];
  if (exp.join() !== got.join()) viol('CTR1', 'opciones de contrato esperadas [' + exp + '] motor [' + got + '] E=' + c.E + ' ' + S.P[t.pl].co);
});
const origCtr = B.HANDLE.ctr;
B.HANDLE.ctr = function (S, pd, o) {
  if (!ACTIVE || o.skip) return origCtr.apply(this, arguments);
  const p = S.P[pd.pl]; const cc = B.contractById(o.id); const nat = !!o.nat; const qn = S.q.length; const natN = S.nat.length, doneN = p.contracts.filter(c => c.done).length, en0 = p.energy, en = pd.eBefore;
  const r = origCtr.apply(this, arguments); hit('CTR1-cumplir');
  const need = needExp(S, p, cc);
  if (need > pd.E) viol('CTR1', 'contrato ' + o.id + ' (' + need + ') cumplido con energía ' + pd.E);
  if (nat && (S.nat.length !== natN - 1 || S.nat.includes(o.id))) viol('CTR1', 'contrato nacional no retirado');
  if (p.contracts.filter(c => c.done).length !== doneN + 1) viol('CTR1', 'contrato no marcado como cumplido');
  const fxq = S.q.slice(qn).filter(q => q.t === 'fx' && q.pl === p.i).map(q => q.list.map(f => f.t + ':' + f.n).join(','));
  const want = cc.fx.map(f => f.t + ':' + f.n).join(',');
  if (!fxq.includes(want)) viol('CTR1', 'efectos del contrato ' + o.id + ' no encolados [' + want + '] vs [' + fxq.join('|') + ']');
  const lu = p.off === 'luciani' && pd.E - need >= 1; const nx = S.q.slice(qn).filter(q => q.t === 'ctr');
  if (lu && !(nx.length === 1 && nx[0].E === pd.E - need)) viol('CTR1', 'Luciani: energía restante ' + (pd.E - need) + ' no encadenada');
  if (!lu && nx.length) viol('CTR1', 'encadenado de contratos sin Luciani');
  if (pd.fromProd && B.hasOff(S, p, 'franz') && en !== undefined) { const ex = en + Math.max(0, en0 - en - need); if (p.energy !== ex) viol('CTR1-FRANZ', 'energía tras contrato ' + p.energy + ' esperada ' + ex); }
  else if (p.energy !== en0) viol('CTR1', 'la energía cambió al cumplir contrato (' + en0 + '→' + p.energy + ')');
  return r;
};

/* MGT3: tablero de gestión (p.15-18, imágenes). Costes en créditos de K3/S1-S3 no legibles en la imagen: tomados del mod (marcados abajo). */
const MG = { 'T+2': { L: 2, R: 3, red: 1 }, 'T+1': { minp: 4, L: 2, R: 3, red: 1 }, T0: { L: 2, R: 3, red: 1 }, 'T-1': { minp: 3, L: 2, R: 3, red: 1 }, 'T-2': { L: 1, R: 2 },
  W2: { L: 1, R: 2, red: 1 }, W1: { L: 1, R: 2, red: 1 }, K1: { L: 1, R: 2, cost: 0, rot: 1 }, K2: { minp: 3, L: 2, R: 3, red: 1, cost: 2, rot: 2 }, K3: { L: 2, R: 3, red: 1, cost: 5, rot: 3 },
  S1: { L: 1, R: 1, red: 1, cost: 2, exc: 1 }, S2: { minp: 4, L: 1, R: 2, cost: 4, mix: 1 }, S3: { L: 2, R: 3, red: 1, cost: 5, exc: 1, mix: 1 },
  C1: { L: 1, R: 1, red: 1 }, C2: { minp: 4, L: 1, R: 1, red: 1 }, C3: { L: 2, R: 3, cost: 1 } };
function checkMgOpts(S) {
  const pd = S.pending; const p = S.P[pd.pl]; const np = S.P.length; hit('MGT3');
  for (const q of S.P) { const n = q.contracts.filter(c => !c.done).length; const lim = q.off === 'luciani' ? 4 : 3; hit('CTR-LIM'); if (n > lim) viol('CTR-LIM', q.co + ' tiene ' + n + ' contratos sin cumplir (límite ' + lim + ')'); }
  for (const o of pd.opts) {
    if (o.a !== 'mg' || o.row === 'BANK' || o.row === 'PAT' || !MG[o.row]) continue;
    const m = MG[o.row]; const st = S.mg[o.row];
    if (m.minp && np < m.minp) viol('MGT3', 'fila ' + o.row + ' ofrecida con ' + np + ' jugadores (mín ' + m.minp + ')');
    if (st && st[o.side] !== null && st[o.side] !== undefined && !(S.mgMulti)) viol('MGT3', 'espacio ' + o.row + o.side + ' ocupado ofrecido');
    const eng = m[o.side], fee = o.side === 'R' && m.red ? 3 : 0;
    if (eng > p.eng) viol('MGT3', o.row + o.side + ' ofrecida sin ingenieros (' + eng + '>' + p.eng + ')');
    if ((m.cost || 0) + fee > p.credits) viol('MGT3', o.row + o.side + ' ofrecida sin créditos');
  }
}
const origTurn = B.HANDLE.turn;
B.HANDLE.turn = function (S, pd, o) {
  if (!ACTIVE || o.a !== 'mg' || o.row === 'BANK' || o.row === 'PAT' || !MG[o.row]) return origTurn.apply(this, arguments);
  const p = S.P[pd.pl]; const m = MG[o.row]; const e0 = p.eng, c0 = p.credits, x0 = p.exc, y0 = p.mix, q0 = S.q.length, wasArch = false;
  const r = origTurn.apply(this, arguments); hit('MGT3-' + o.row[0]);
  const fee = o.side === 'R' && m.red ? 3 : 0;
  if (e0 - p.eng !== m[o.side] && !o.arch) viol('MGT3', o.row + o.side + ' ingenieros gastados ' + (e0 - p.eng) + ' esperado ' + m[o.side]);
  if (c0 - p.credits !== (m.cost || 0) + fee) viol('MGT3', o.row + o.side + ' créditos ' + (c0 - p.credits) + ' esperado ' + ((m.cost || 0) + fee));
  if (p.exc - x0 !== (m.exc || 0) || p.mix - y0 !== (m.mix || 0)) { if (o.row[0] === 'S') viol('MGT3', o.row + ' maquinaria recibida exc ' + (p.exc - x0) + ' mix ' + (p.mix - y0)); }
  const nq = S.q.slice(q0).map(q => q.t);
  if (o.row[0] === 'C' && !nq.includes('ctake')) viol('MGT3', o.row + ' sin toma de contrato');
  if (o.row[0] === 'C') { const t = S.q.slice(q0).find(q => q.t === 'ctake'); const exp = o.row === 'C3' ? 2 : 1; if (t && t.left !== exp) viol('MGT3', o.row + ' toma ' + t.left + ' contratos, esperado ' + exp); }
  if (o.row[0] === 'T' && !nq.includes('prod')) viol('MGT3', o.row + ' sin producción');
  if (o.row[0] === 'T') { const t = S.q.slice(q0).find(q => q.t === 'prod'); const exp = Number(o.row.slice(1) === '0' ? 0 : o.row.slice(1)); if (t && t.bonus !== exp) viol('MGT3', o.row + ' bonus ' + t.bonus + ' esperado ' + exp); }
  if (o.row[0] === 'W') { const t = S.q.slice(q0).find(q => q.t === 'wm'); const exp = o.row === 'W2' ? 2 : 1; if (!t || t.left !== exp || !!t.now !== (o.row === 'W1')) viol('MGT3', o.row + ' agua incorrecta'); }
  return r;
};

/* ABL1: habilidades de compañía tras producir (Apéndice 2, p.24): Italia (3ª central) +3 de energía tras producir, sin contrato;
   Alemania (3ª central) segunda producción sin bonus de acción ni de compañía con OTRA central, y no encadena una tercera. */
(function () {
  const H0 = B.HANDLE.prodn;
  B.HANDLE.prodn = function (S, pd, o) {
    if (!ACTIVE) return H0.apply(this, arguments);
    const p = S.P[pd.pl]; const q0 = S.q.length; const wasSecond = !!(pd.t && pd.t.second); const ph = pd.x && pd.x.ph; const oct = B.hasOff(S, p, 'octavius');
    const r = H0.apply(this, arguments);
    const nw = S.q.slice(q0); const third = p.built.ph >= 3;
    if (p.co === 'Italy') { hit('ABL-ITALY'); const it = nw.filter(q => q.t === 'italy').length; if ((third ? 1 : 0) !== it) viol('ABL1', 'Italia con ' + p.built.ph + ' centrales: tareas +3 = ' + it); }
    if (p.co === 'Germany') {
      hit('ABL-GERMANY'); const sp = nw.filter(q => q.t === 'prod');
      if (third && !wasSecond) { if (sp.length !== 1 || !sp[0].noBonus || sp[0].bonus !== 0 || sp[0].excludePh !== ph) viol('ABL1', 'Alemania: segunda producción mal definida ' + JSON.stringify(sp)); }
      else if (sp.length) viol('ABL1', 'Alemania: producción extra no permitida (3ª central ' + third + ', segunda ' + wasSecond + ')');
    }
    if (p.co === 'Netherlands') { hit('ABL-NL'); const nl = nw.filter(q => q.t === 'nether'); const exp = (third && S.opts.exp && S.opts.exp.lee) ? 1 : 0; if (nl.length !== exp) viol('ABL1', 'Países Bajos con ' + p.built.ph + ' centrales: tareas nether = ' + nl.length); else if (exp && nl[0].dam !== (pd.x && pd.x.dam)) viol('ABL1', 'Países Bajos: presa excluida incorrecta ' + nl[0].dam); }
    if (p.co !== 'Germany' && !oct && nw.some(q => q.t === 'prod' && q.second)) viol('ABL1', p.co + ' encola segunda producción');
    return r;
  };
  const Tn = B.TASK.nether;
  if (Tn) B.TASK.nether = function (S, t) {
    if (!ACTIVE) return Tn.apply(this, arguments);
    const p = S.P[t.pl]; const w0 = {}; for (const d of Object.values(S.map.dams)) w0[d.id] = d.water;
    const r = Tn.apply(this, arguments); hit('ABL-NL2');
    const pd = S.pending; if (pd && pd.kind === 'nether') { for (const o of pd.opts) { if (o.skip) continue; const d = S.map.dams[o.dam]; if (d.owner !== p.i || d.id === t.dam || w0[d.id] >= B.damCap(S, d)) viol('ABL1', 'Países Bajos ofrece presa inválida ' + o.dam); } }
    return r;
  };
  const Hn = B.HANDLE.nether;
  if (Hn) B.HANDLE.nether = function (S, pd, o) { if (!ACTIVE) return Hn.apply(this, arguments); const w0 = o.skip ? 0 : S.map.dams[o.dam].water; const r = Hn.apply(this, arguments); if (!o.skip) { hit('ABL-NL3'); if (S.map.dams[o.dam].water !== w0 + 1) viol('ABL1', 'Países Bajos: +1 gota esperada'); } return r; };
  const Ti = B.TASK.italy;
  B.TASK.italy = function (S, t) { if (!ACTIVE) return Ti.apply(this, arguments); const p = S.P[t.pl]; const e0 = p.energy; const r = Ti.apply(this, arguments); hit('ABL-ITALY3'); if (p.energy - e0 !== 3) viol('ABL1', 'Italia +3: ' + (p.energy - e0)); return r; };
})();

/* TECH1: efectos inmediatos de las tecnologías avanzadas (texto de las losetas) */
wrap('techfx', (S, t) => { if (!t.eff) return null; const p = S.P[t.pl]; const loc = B.getLoc(S, t.s, t.loc);
  return { id: t.eff, vp: p.vp, cr: p.credits, en: p.energy, v: loc && loc.v, q0: S.q.length, adv: p.advN, ph: p.built.ph, base: p.built.base, mine: Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.id), lid: t.loc }; }, (S, t, c) => {
  if (informing(S)) return; const p = S.P[t.pl]; const id = c.id; hit('TECH1-' + id);
  const chk = (what, got, exp) => { if (got !== exp) viol('TECH1', id + ' ' + what + ': motor ' + got + ' esperado ' + exp); };
  const nq = S.q.slice(c.q0);
  switch (id) {
    case 'abea08': chk('créditos', p.credits - c.cr, 2 * c.v); break;
    case '554898': chk('PV', p.vp - c.vp, 3 * c.adv); break;
    case 'ab9588': chk('PV', p.vp - c.vp, 3 * Object.values(S.map.dams).filter(d => d.owner === p.i && d.elev >= 1).length); break;
    case '967a21': chk('PV', p.vp - c.vp, 3 * c.ph); break;
    case '59fb2d': chk('energía', p.energy - c.en, c.base); chk('contrato E', (nq.find(q => q.t === 'ctr') || {}).E, c.base); break;
    case 'febab3': chk('energía', p.energy - c.en, 2 * c.v); chk('contrato E', (nq.find(q => q.t === 'ctr') || {}).E, 2 * c.v); break;
    case 'f2c498': { const d = S.map.dams[c.lid]; chk('presa llena', d.water, B.damCap(S, d)); break; }
    case '5f585f': for (const d of Object.values(S.map.dams)) if (d.owner === p.i && B.damCap(S, d) > 0 && d.water < 1) viol('TECH1', id + ' presa propia vacía ' + d.id); break;
    case 'd96674': { const q = nq.find(x => x.t === 'prod'); if (!q || q.bonus !== 2) viol('TECH1', id + ' sin producción +2'); break; }
    default: break;
  }
});
/* RIEGO (IRR1) — Nilo, p.5-6 */
const PTS = { P: [1, 2, 1, 1, 1, 1, 1, 2], H: [1, 2, 2, 1, 1, 1, 1, 2], M: [1, 2, 2, 2, 1, 1, 1, 2] }; // valores de las losetas (imagen)
wrap('irrscore', (S) => { if (!S.irr) return null; return { vp: S.P.map(p => p.vp), cnt: S.P.map(p => (p.irr || []).reduce((n, t) => n + PTS[t.ty][t.k], 0) + (p.irrSc || []).reduce((n, q) => n + q.mal, 0) + (p.irrBonus || 0)), V: ['M', 'H', 'P'].reduce((n, a) => n + S.irr.areas[a].piles.filter(pl => !pl.length).length, 0), r: S.round }; }, (S, t, c) => {
  if (informing(S)) return; hit('IRR1');
  const exp = c.vp.slice(); const mx = Math.max(...c.cnt), mn = Math.min(...c.cnt);
  if (mx !== mn) {
    const tops = c.cnt.map((v, i) => i).filter(i => c.cnt[i] === mx); const half = Math.floor(c.V / 2);
    if (tops.length === 1) { exp[tops[0]] += 3 + c.V; const rest = c.cnt.map((v, i) => i).filter(i => c.cnt[i] < mx); const m2 = Math.max(...rest.map(i => c.cnt[i])); rest.filter(i => c.cnt[i] === m2).forEach(i => exp[i] += half); }
    else tops.forEach(i => exp[i] += half);
    c.cnt.forEach((v, i) => { if (v === mn) exp[i] -= 2; });
  }
  S.P.forEach((p, i) => { if (p.vp !== exp[i]) viol('IRR1', p.co + ' r' + c.r + ' PV motor ' + p.vp + ' esperado ' + exp[i] + ' cuentas ' + c.cnt + ' V=' + c.V); });
});

/* AGUA: el motor del flujo se compara con una simulación independiente por cuenca */
const RIVER0 = { M1: 'P1', M2: 'H1', M3: 'H2', M4: 'H3', H1: 'P2', H2: 'P3', H3: 'P3', P1: 'B1', P2: 'B1', P3: 'B2', B1: null, B2: null }; // topología (reglamento: mapa)
const HS0 = { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'M4' };
const geo = (S) => B.DATA.maps[S.opts.map] || B.DATA.maps.base;
wrap('water', (S) => ({ hs: { ...S.map.hs }, dams: JSON.parse(JSON.stringify(S.map.dams)), usa: S.P.map(p => p.energy) }), (S, t, c) => {
  if (informing(S)) return; hit('WAT1');
  const RIVER = geo(S).river, HS = geo(S).headstreams;
  const sim = JSON.parse(JSON.stringify(c.dams)); let lost = 0, usaE = 0; const usaX = {};
  const cap = (d) => d.owner === null ? (d.cap || d.level || d.lvl || (1 + d.elev)) : 1 + d.elev;
  for (const [h, n] of Object.entries(c.hs)) for (let k = 0; k < n; k++) {
    let b = HS[h];
    drop: while (b) {
      const ds = Object.values(sim).filter(d => d.basin === b && d.owner !== null).sort((a, z) => a.idx - z.idx);
      for (const d of ds) { if (d.water < B.damCap(S, d)) { d.water++; break drop; } }   // la presa retiene la gota antes de que llegue a la central (ejemplo del reglamento)
      for (const ph of Object.values(S.map.phs)) if (ph.basin === b && ph.owner !== null && S.P[ph.owner].co === 'USA' && S.P[ph.owner].built.ph >= 3) usaX[ph.owner] = (usaX[ph.owner] || 0) + 1;
      b = RIVER[b];
    }
  }
  // comparación agregada por cuenca (el orden entre presas de una misma cuenca depende del motor)
  const sum = (m) => { const r = {}; for (const d of Object.values(m)) r[d.basin] = (r[d.basin] || 0) + d.water; return r; };
  const a = sum(sim), bb = sum(S.map.dams);
  for (const k of new Set([...Object.keys(a), ...Object.keys(bb)])) if ((a[k] || 0) !== (bb[k] || 0)) viol('WAT1', 'cuenca ' + k + ' motor ' + (bb[k] || 0) + ' esperado ' + (a[k] || 0));
  if (Object.values(S.map.hs).some(n => n !== 0)) viol('WAT1', 'cabecera con agua tras fase de agua');
  S.P.forEach((q, i) => { if (q.co === 'USA' && q.built.ph >= 3) { hit('ABL-USA'); const dE = q.energy - c.usa[i]; if (dE !== (usaX[i] || 0)) viol('ABL1', 'USA energía por flujo natural ' + dE + ' esperada ' + (usaX[i] || 0)); } else if (q.energy !== c.usa[i]) viol('ABL1', q.co + ' energía cambió en fase de agua'); });
});

/* PRODUCCIÓN (PRD1/PRD2): se comprueba en la decisión 'prodn' */
const origChoose = B.choose;
function checkProd(S, i) {
  const pd = S.pending; if (!pd || pd.kind !== 'prodn') return null;
  const o = pd.opts[i]; const x = pd.x; if (!o || !x || !x.cond) return null;
  const p = S.P[pd.pl]; const cd = S.map.cond[x.cond]; if (!cd) return null;
  return { pl: pd.pl, n: o.n, e: o.e, v: cd.v, owner: cd.owner, cr: S.P.map(q => q.credits), vp: S.P.map(q => q.vp), en: p.energy, dam: x.dam, water: S.map.dams[x.dam].water, t: pd.t };
}
function postProd(S, c) {
  hit('PRD1');
  const p = S.P[c.pl]; const t = c.t || {};
  if (c.e < 1) viol('PRD1', 'energía <1 ofrecida ' + c.e);
  if (!c.chain && !c.oct) {
    const gtile = (id) => S.geo && S.geo[id];
    const cd = S.map.cond[c.condId]; const vtile = S.geo && cd && S.geo[cd.from]; const v = c.v + (vtile === '54d26d' ? 1 : 0);
    let e = c.n * v; if (c.fies && e < 4) e = 4;
    const ph = c.phId && S.map.phs[c.phId]; const pt = ph && S.geo && S.geo[ph.basin];
    const gb = pt === 'cad8fa' ? 2 : pt === 'b1e6c0' ? 4 : 0;
    const phb = p.built.ph >= 4 ? 3 : p.built.ph >= 2 ? 1 : 0;
    const exp = e + (t.noBonus ? 0 : (t.bonus || 0) + phb + gb);
    hit('PRD1-formula');
    if (c.e !== exp) viol('PRD1 fórmula ' + p.co, 'ofrecida ' + c.e + ' esperada ' + exp + ' (n ' + c.n + ' v ' + v + ' bonus ' + t.bonus + ' ph ' + p.built.ph + ' noBonus ' + t.noBonus + ' off=' + p.off + ' copied=' + p.copied + ' gb ' + gb + ')');
  }
  if (c.owner !== null && c.owner !== c.pl && c.owner >= 0) {
    hit('PRD2');
    if (S.P[c.pl].credits < c.cr[c.pl] - c.n) viol('PRD2', 'crédito pagador ' + S.P[c.pl].credits + ' esperado >= ' + (c.cr[c.pl] - c.n));
    if (S.P[c.owner].vp < c.vp[c.owner] + c.n) viol('PRD2', 'PV dueño conducto ' + S.P[c.owner].vp + ' esperado >= ' + (c.vp[c.owner] + c.n));
  }
}

const origProdn = B.HANDLE.prodn;
B.HANDLE.prodn = function (S, pd, o) {
  if (!ACTIVE) return origProdn.apply(this, arguments);
  const x = pd.x; const cd = x && x.cond ? S.map.cond[x.cond] : null;
  const c = cd ? { condId: x.cond, phId: x.ph, chain: !!(x.chain && x.chain.length > 1), fies: B.hasOff(S, S.P[pd.pl], 'fiesler'), oct: B.hasOff(S, S.P[pd.pl], 'octavius'), pl: pd.pl, n: o.n, e: o.e, v: cd.v, owner: cd.owner, cr: S.P.map(q => q.credits), vp: S.P.map(q => q.vp), en: S.P[pd.pl].energy, dam: x.dam, water: S.map.dams[x.dam].water, t: pd.t } : null;
  const r = origProdn.apply(this, arguments);
  if (c && !c.acc) { try { postProd(S, c); } catch (e) { viol('ORÁCULO-EXC prod', e.message); } }
  return r;
};

/* CONSTRUCCIÓN (BLD*): se comprueba dentro de HANDLE.bpay, justo tras pagar/rotar/colocar */
let CURMAP = null;
const AREA = (b) => { const a = CURMAP.basins[b].area; return a === 'B' ? 'P' : a; };
const H = B.HANDLE; const origBpay = H.bpay;
H.bpay = function (S, pd, ch) {
  if (!ACTIVE) return origBpay.apply(this, arguments);
  const p = S.P[pd.pl]; const o = pd.info.o, s = o.s, loc = pd.info.loc;
  const lw = p.wheel[p.wheel.length - 1] || {}; const w00 = p.wheel[0] || {}; const pre = { o0e: w00.exc || 0, o0m: w00.mix || 0, o0x: w00.xm || 0, ret: (lw.exc || 0) + (lw.mix || 0) + (lw.xm || 0), tot: p.exc + p.mix + (p.xm || 0), cb: p.cb, exc: p.exc, mix: p.mix, xm: p.xm || 0, cr: p.credits, nph: p.built.ph, n: (p.co === 'Brazil' && p.bzSel && p.bzSel[s] !== undefined) ? p.bzSel[s] : p.built[s], eng: p.eng };
  const ldam = S.map.dams[loc], lph = S.map.phs[loc], lcd = S.map.cond[loc];
  const jdirect = s === 'elev' && ldam && ldam.owner === null; // Far Companies p.?: elevación directa en espacio rojo paga 3
  const red = jdirect ? false : s === 'base' ? (ldam && ldam.red) : s === 'ph' ? (lph && lph.red) : false;
  const val = s === 'cond' && lcd ? lcd.v : 0;
  const basin = s === 'cond' ? (lcd && lcd.from) : s === 'ph' ? (lph && lph.basin) : (ldam && ldam.basin);
  const r = origBpay.apply(this, arguments);
  try { checkBuild(S, p, s, o, pre, { red, val, basin, loc }); } catch (e) { viol('ORÁCULO-EXC', e.message); }
  return r;
};
// Geological Factor (texto del apéndice): id de loseta (imagen) → coste/efecto inmediato
const GEO = { b46332: { s: 'base', cr: 3 }, '1ff34d': { s: 'base', E: 2 }, '71f7c9': { s: 'cond', eng: 2 }, '54d26d': { s: 'cond', eq: true }, '33a5f6': { s: 'elev', M: 1, gain: 3 }, '430d97': { s: 'elev', cr: 3 }, b1e6c0: { s: 'ph' }, cad8fa: { s: 'ph', E: 2 } };
function checkBuild(S, p, s, o, pre, L) {
  CURMAP = geo(S);
  if (!L.basin) { hit('BLD-sin-cuenca(puente/otros)'); return; }
  const wl = p.wheel[1] || {}; const co = p.co; const key = 'BLD-' + s + ' ' + co; hit('BLD-' + s);
  const tid = wl.tech && (wl.tech.id || wl.tech); const offs = [p.off, p.copied].filter(Boolean);
  const mods = ' geo=' + (S.geo && S.geo[L.basin]) + ' nph=' + pre.nph + ' tech=' + JSON.stringify(tid) + ' off=' + p.off + ' copied=' + p.copied + ' loc=' + L.loc;
  const we = (wl.exc || 0) - (pre.o0e || 0), wm = (wl.mix || 0) - (pre.o0m || 0), wx = (wl.xm || 0) - (pre.o0x || 0), inv = we + wm + wx; // la ficha abierta puede contener ya maquinaria de costes geológicos de construcciones gratuitas
  let ce = 0, cm = 0, fee = 0; const area = AREA(L.basin);
  if (s === 'base') { ce = { P: 3, H: 4, M: 5 }[area]; if (L.red) fee = 3; }
  if (s === 'elev') { cm = { P: 2, H: 3, M: 4 }[area]; if (L.red) fee = 3; }
  if (s === 'cond') ce = 2 * L.val;
  if (s === 'ph') { cm = 2 + pre.nph; if (L.red) fee = 3; }
  if (offs.includes('krylov') && p.copied === 'krylov' && !tid) { hit('BLD-sekibo-krylov(copia)'); return; }
  const gt = S.geo && S.geo[L.basin] && GEO[S.geo[L.basin]]; const g = gt && gt.s === s && S.noGeo !== p.i ? gt : null;
  if (g) { hit('GEO-' + s); ce += g.E || 0; cm += g.M || 0; fee += g.cr || 0; if (g.eq) { ce = L.val + 1; cm = L.val + 1; } }
  if (p.co === 'Japan' && s === 'elev') { ce = { P: 2, H: 3, M: 4 }[area] + (g ? g.E || 0 : 0); cm = (g ? g.M || 0 : 0); hit('FAR-JAPAN-elev'); }
  let brE = 0, brM = 0; if (p.co === 'Brazil' && s !== 'ph') { const n0 = pre.n; if (n0 === 2) brE = 1; if (n0 === 3) brM = 1; if (n0 === 4) { brE = 1; brM = 1; } hit('FAR-BRAZIL'); }
  if (o.free || !tid) { if (!tid) { hit('BLD-gratis'); if (inv !== 0) viol(key + ' gratuita con coste', 'invertido ' + inv + mods); } }
  if (!tid) return;
  const known = ['adler', 'mcdowell', 'jordan', 'krylov', 'fiesler', 'luciani', 'delmonte', 'dassler', 'olivi', 'grant', 'fontaine'];
  if (offs.some(x => !known.includes(x))) { hit('BLD-oficial-no-verificado'); return; }
  if (!/^basic/.test(String(tid))) {
    const ADV = ['bf97fa', 'dfee5b', '2eb9ec', 'cacb87', '67b4ee'];
    if (!ADV.includes(String(tid)) || offs.some(x => ['adler', 'mcdowell', 'jordan', 'krylov'].includes(x)) || p.co === 'Brazil' || p.co === 'Japan') { hit('BLD-tecnica-avanzada(no verificada)'); return; }
    hit('BLD-adv-' + tid);
    let c2 = ce, m2 = cm, fee2 = fee; const noEng = tid === 'bf97fa' || tid === 'dfee5b';
    if (tid === 'cacb87' && s === 'cond' && c2 >= 6) c2 = 5;
    if (tid === '2eb9ec') fee2 = 0;
    if (tid === 'bf97fa' && s === 'base') { c2 = 0; m2 = 0; }
    if (tid === 'bf97fa' && s !== 'base') { c2 = 0; m2 = 0; }
    if (inv !== c2 + m2) viol('BLD-adv ' + tid, 'invertido ' + inv + ' esperado ' + (c2 + m2) + mods);
    else if (tid !== '67b4ee' && (we + wx < c2 || wm + wx < m2)) viol('BLD-adv ' + tid, 'tipo maquinaria exc ' + we + ' mix ' + wm + ' esperado ' + c2 + '/' + m2 + mods);
    if (!o.free && !o.gen && pre.eng !== undefined) { const need = noEng ? 0 : [1, 2, 3, 3][pre.cb] + (g && g.eng ? g.eng : 0); if (pre.eng - p.eng !== need) viol('BLD-adv ' + tid, 'ingenieros ' + (pre.eng - p.eng) + ' esperado ' + need + mods); if (noEng && p.cb !== pre.cb) viol('BLD-adv ' + tid, 'ocupó espacio de construcción' + mods); }
    if (!o.free && !o.gen) { const dC2 = pre.cr - p.credits; const f4 = (!noEng && pre.cb === 3) ? 3 : 0; const gain2 = g && g.gain ? g.gain : 0; if (dC2 !== fee2 + f4 - gain2) viol('BLD-adv ' + tid, 'créditos ' + dC2 + ' esperado ' + (fee2 + f4 - gain2) + mods); }
    return;
  }
  if (offs.includes('adler') && s === 'base') ce = 3 + (g && g.E ? g.E : 0);
  if (offs.includes('jordan')) { hit('OFF-JORDAN'); if (inv > ce + cm) viol(key + ' Jordan exceso', 'invertido ' + inv + ' esperado <= ' + (ce + cm) + mods); return; }
  if (offs.includes('mcdowell') && s === 'cond') { hit('OFF-MCDOWELL'); const vv = L.val + (g && g.eq ? 1 : 0); const okE = we + wx === ce && wm === 0 && !(g && g.eq), okM = wm + wx === vv && we === 0 || (g && g.eq && we + wm + wx === ce + cm); if (!(okE || okM)) viol(key + ' McDowell', 'exc ' + we + ' mix ' + wm + ' xm ' + wx + ' esperado exc ' + ce + ' o mix ' + L.val + mods); return; }
  if (/^[0-9a-f]{6}$/.test(String(tid)) || tid === 'krylov') { hit('BLD-tecnologia-avanzada(coste base)'); }
  if (/^basic/.test(String(tid)) && !offs.includes('jordan') && !(o.free)) { hit('MCH1'); const tot = p.exc + p.mix + (p.xm || 0); const expT = pre.tot - inv - brE - brM + pre.ret; if (tot !== expT) viol(key + ' conservación maquinaria', 'reserva ' + pre.tot + '→' + tot + ' esperado ' + expT + ' (inv ' + inv + ' brasil E' + brE + ' M' + brM + ' devuelto ' + pre.ret + ')' + mods); }
  if (inv !== ce + cm) viol(key + ' coste maquinaria', 'invertido ' + inv + ' (exc ' + we + ' mix ' + wm + ' xm ' + wx + ') esperado ' + (ce + cm) + mods);
  else if (we + wx < ce || wm + wx < cm) viol(key + ' tipo maquinaria', 'exc ' + we + ' mix ' + wm + ' xm ' + wx + ' esperado exc ' + ce + ' mix ' + cm + mods);
  if (!o.free && !o.gen && !o.noEng && pre.eng !== undefined) { const need = [1, 2, 3, 3][pre.cb] + (g && g.eng ? g.eng : 0); hit('ENG1'); if (pre.eng - p.eng !== need && !offs.length) viol(key + ' ingenieros', 'gastó ' + (pre.eng - p.eng) + ' esperado ' + need + mods); }
  const dC = pre.cr - p.credits; // justo tras colocar (el ingreso por casilla se aplica en tarea posterior)
  const fee4 = (!o.free && !o.gen && pre.cb === 3) ? 3 : 0; const gain = g && g.gain ? g.gain : 0; // 4º espacio de construcción en la ronda: 3 créditos (p.19)
  if (!o.free && !o.gen && dC !== fee + fee4 - gain) viol(key + ' créditos', 'pagó ' + dC + ' esperado ' + (fee + fee4 - gain) + mods + ' cb=' + pre.cb + ' gen=' + o.gen + ' log=' + S.log.slice(-2).join('/'))
  else hit('BLD-crédito/tasa');
}

/* CTR-DATA: texto de cada contrato (reglamento/mod) → efectos parseados de forma independiente */
(function () {
  curCtx = 'datos de contratos';
  const num = { a: 1, an: 1, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, '12': 12 };
  for (const c of B.DATA.contracts) {
    const t = c.text; const exp = [];
    const re = /(Score (\d+) VP)|(gain (\d+) Credits?)|(Gain (\d+) Credits?)|(forward (\d+) spaces)|(rotate your Cons\w+ Wheel (\d+) segments?)|(place (\d+) Water Drops? that flow immediately)|(gain (\d+) Excavators?)|(Gain (\d+) Excavators?)|(gain (\d+) Concrete Mixers?)|(Gain (\d+) Concrete Mixers?)|(place (\d+) Water Drops?(?!s)(?! that))|(Machineries? in any combination|Machinery of your choice)/gi;
    let m, tot = { vp: 0, c: 0, e: 0, rot: 0, now: 0, exc: 0, mix: 0, hs: 0 };
    const got = { vp: 0, c: 0, e: 0, rot: 0, now: 0, exc: 0, mix: 0, hs: 0 };
    for (const mm of t.matchAll(/Score (\d+) VP/gi)) tot.vp += +mm[1];
    for (const mm of t.matchAll(/gain (\d+) Credits?/gi)) tot.c += +mm[1];
    for (const mm of t.matchAll(/forward (\d+) spaces/gi)) tot.e += +mm[1];
    for (const mm of t.matchAll(/(\d+) segments?/gi)) tot.rot += +mm[1];
    if (/rotate your Cons\w+ Wheel 1 segment/i.test(t)) tot.rot = 1;
    for (const mm of t.matchAll(/place (\d+) Water Drops? that flow immediately/gi)) tot.now += +mm[1];
    if (/place 1 Water Drop that flows immediately|place a Water Drop that flows/i.test(t) || /Place 1 Water Drop that flows/.test(t)) tot.now += 1;
    for (const mm of t.matchAll(/gain (\d+) Excavators?/gi)) tot.exc += +mm[1];
    for (const mm of t.matchAll(/gain (\d+) Concrete Mixers?/gi)) tot.mix += +mm[1];
    if (/gain 1 Excavator\b/i.test(t) && !tot.exc) tot.exc = 1;
    { let all = 0; for (const mm of t.matchAll(/place (\d+) Water Drops?/gi)) all += +mm[1]; if (/place a Water Drop\b/i.test(t)) all += 1; tot.hs = all - tot.now; }
    for (const f of c.fx) { if (got[f.t] !== undefined) got[f.t] += f.n; }
    for (const k of Object.keys(tot)) { if (/Irrigation|Bridge|C' tile|Repeat the effects/.test(t)) continue; if (tot[k] !== got[k]) viol('CTR-DATA ' + c.id, k + ': texto ' + tot[k] + ' datos ' + got[k] + ' | ' + t.slice(0, 80)); }
    hit('CTR-DATA');
  }
})();


/* SETUP1 (p.9-11): recursos iniciales, PV 10, neutros por altura, contratos nacionales = jugadores − 1 */
function checkSetup(S) {
  hit('SETUP1');
  const np = S.P.length;
  const sc = (p) => { const c = B.contractById(p.contracts[0].id); return c; };
  for (const p of S.P) {
    if (p.vp !== 10) viol('SETUP1', p.co + ' PV inicial ' + p.vp + ' esperado 10');
    if (p.credits < 6) viol('SETUP1', p.co + ' créditos iniciales ' + p.credits + ' (<6)');
    const mach = p.exc + p.mix + (p.xm || 0);
    if (p.off !== 'audia' && (p.exc < 6 || p.mix < 4)) viol('SETUP1', p.co + ' maquinaria inicial ' + p.exc + '/' + p.mix + ' (<6/4)');
    if (p.eng !== 12) viol('SETUP1', p.co + ' ingenieros ' + p.eng);
    if (p.energy !== 0) viol('SETUP1', p.co + ' energía inicial ' + p.energy);
    if (p.wheel.length !== 6) viol('SETUP1', 'rueda de ' + p.wheel.length + ' segmentos');
    if (p.techs.filter(t => !t.adv).length < 4) viol('SETUP1', p.co + ' losetas básicas ' + p.techs.length);
  }
  { const en = np >= 5 ? 3 : np - 1; if (S.nat.length !== en) viol('SETUP1', 'contratos nacionales ' + S.nat.length + ' esperado ' + en); }
  if (S.opts.map === 'base') {
    const neu = Object.values(S.map.dams).filter(d => d.owner !== null && d.owner < 0);
    if (neu.length !== 3) viol('SETUP1', 'presas neutrales ' + neu.length);
    for (const d of neu) { const a = B.DATA.maps.base.basins[d.basin].area; const lvl = { M: 1, H: 2, P: 3 }[a]; if (1 + d.elev !== lvl) viol('SETUP1', 'neutral ' + d.basin + ' nivel ' + (1 + d.elev) + ' esperado ' + lvl); }
  }
  if (new Set(S.order).size !== np) viol('SETUP1', 'orden de turno ' + S.order);
}

/* ===== Bucle ===== */
const CFG = [[{}, 'base'], [{ lee: true }, 'base'], [{ far: true }, 'base'], [{ lee: true, far: true, geo: true, promo: true }, 'base'], [{ geo: true }, 'base'], [{}, 'nile'], [{ lee: true }, 'nile'], [{ lee: true }, 'colorado'], [{ far: true, geo: true }, 'duel'], [{ lee: true, far: true }, '5p'], [{ promo: true }, 'base'], [{}, 'duel']];
const N = +process.argv[2] || 24, lvl = process.argv[3] || 'medium', off = +process.argv[4] || 0;
let games = 0, steps = 0; const t0 = Date.now(); const crash = {};
for (let g = 0; g < N; g++) {
  const c = CFG[g % CFG.length]; const np = c[1] === 'duel' ? 2 : c[1] === '5p' ? 5 : 2 + (g % 3);
  curCtx = JSON.stringify(c[0]) + c[1] + ' np' + np + ' g' + g;
  try {
    const S = B.newGame({ np, seed: 9100 + g + off, exp: c[0], map: c[1] }); let rng = g * 6151 + off + 11; const r = () => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; };
    let gd = 0, setupDone = false;
    while (!S.over && gd++ < 30000) {
      const i = A.pick(S, w, lvl, r);
      if (!setupDone && S.round === 1 && S.pending && S.pending.kind === 'turn') { setupDone = true; checkSetup(S); }
      const pr = checkProd(S, i); 
      const o0 = S.pending && S.pending.kind === 'turn' ? S.pending.opts[i] : null; const q0 = o0 && o0.a === 'mg' ? { rd: S.round, pl: S.pending.pl, eng: S.P[S.pending.pl].eng, cr: S.P[S.pending.pl].credits, o: o0 } : null;
      if (S.pending && S.pending.kind === 'turn') checkMgOpts(S);
      ACTIVE = true; try { B.choose(S, i); } finally { ACTIVE = false; } steps++;
      if (q0 && q0.o.side === 'B') { hit('MGT1'); const p = S.P[q0.pl]; if ((p.credits < q0.cr + q0.o.n || (p.credits > q0.cr + q0.o.n && S.round === q0.rd && S.phase === 'actions')) && !S.over) viol('MGT1', 'banco: créditos ' + q0.cr + '→' + p.credits + ' n=' + q0.o.n); }
      if (q0 && q0.o.row === 'PAT' && S.round === q0.rd && !S.over && S.phase === 'actions') { hit('MGT2'); const p = S.P[q0.pl]; if (q0.cr - p.credits < 5 && !S.over && S.round) viol('MGT2', 'patente: créditos ' + q0.cr + '→' + p.credits); if (q0.eng - p.eng !== 2) viol('MGT2', 'patente: ingenieros ' + q0.eng + '→' + p.eng); }
    }
    if (S.over) games++; else viol('TERM', 'sin terminar');
  } catch (e) { const m = e.message.slice(0, 90) + ' @' + (e.stack.split('\n')[1] || '').trim().slice(-60); crash[m] = (crash[m] || 0) + 1; viol('EXC ' + m, ''); }
}
console.log(JSON.stringify({ games, steps, secs: ((Date.now() - t0) / 1000) | 0, cobertura: cov, violaciones: Object.fromEntries(Object.entries(V).map(([k, v]) => [k, { n: v.n, ej: v.ex }])) }, null, 1));
