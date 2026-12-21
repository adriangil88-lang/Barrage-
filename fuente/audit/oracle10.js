// ORÁCULO 10 (independiente de los anteriores): LEEGHWATER. Edificios privados y obras externas.
//  (A) OFERTA: para cientos de estados fabricados, el conjunto de acciones de edificio ('pb') y de obra externa ('ew') que debe ofrecerse según el reglamento/imágenes:
//      edificio activado, no usado esta ronda, 1.er jugador → espacio izquierdo, resto → derecho (3 espacios), ingenieros izq./dcha., +3 en espacios rojos, coste de la acción, acción posible;
//      obra externa: 2 ingenieros + maquinaria exacta (Elon/Leslie no incluidos).
//  (B) EFECTO de cada edificio y de cada obra externa, según el texto impreso/del mod, midiendo deltas (créditos, energía, maquinaria, PV, agua, rueda, contratos).
//  (C) Obligatoriedad: el texto no permite renunciar a «cumplir un contrato» / «coger la tecnología» una vez pagado el coste.
// Uso: cd engine && node ../audit/oracle10.js N
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const DATA = B.DATA; const N = +process.argv[2] || 300;
const V = {}, cnt = {}; let CTX = ''; const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m + ' @' + CTX }; V[id].n++; }; const hit = (k) => { cnt[k] = (cnt[k] || 0) + 1; };
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
// ---- transcrito de priv_sheet.png: [ing izq, ing dcha, tasa dcha, coste de la acción] por edificio (nombre del tile) ----
const PBT = { 'Control Station': [2, 2, 3, 0], 'Energy Relay Field': [1, 1, 3, 1], 'Loan Agency': [1, 2, 0, 0], 'Cofferdam': [1, 1, 3, 0], 'Research Lab': [1, 1, 3, 0], 'Robot Factory': [2, 2, 3, 1], 'Development Office': [1, 1, 3, 0], 'Customer Office': [2, 2, 3, 3], 'Wind Farm': [2, 2, 3, 2], 'Financial Division': [1, 2, 0, 0] };
// ---- obras externas: [exc, mix] (ext_sheet.png) ----
const EXC = { '28ccf9': [2, 4], '420a31': [6, 0], '11024c': [3, 2], 'ae08e3': [5, 0], 'be3463': [0, 5], '7cedc7': [1, 0], '27321f': [1, 1], '1178c1': [0, 1], '215486': [0, 2], 'add12e': [2, 0], '4a15be': [4, 0], '592cb5': [0, 4], '115eb4': [0, 3], 'a3664d': [2, 1], 'e042fa': [3, 0] };
const ids = Object.keys(B.PB).filter(k => PBT[B.PB[k].name]);
function fresh(seed, np) { const S = B.newGame({ np: np || 3, seed, exp: { lee: true }, map: 'base' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 400) B.choose(S, 0); S.opts.humans = []; return S; }
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
// ======== (A) oferta ========
for (let k = 0; k < N; k++) { const rr = mkr(900 + k); const S = fresh(40 + (k % 50), 3 + (k % 2)); const p = S.P[S.order[S.cur]]; CTX = 'A' + k;
  const r = (n) => Math.floor(rr() * n);
  p.eng = r(7); p.credits = r(9); p.exc = r(7); p.mix = r(7); p.xm = 0; p.pbs = []; p.pbUsed = {}; p.techs = p.techs.filter(t => t.id !== 'leslie'); if (p.off === 'margot') p.off = 'adler';
  // fabricar 5 edificios (5 de los 10) y dejar al jugador con algunos
  S.pb.forEach((t, ix) => { t.id = ids[(ix + k) % ids.length]; t.L = rr() < .4 ? (rr() < .5 ? p.i : (p.i + 1) % S.np) : null; t.R = Array.from({ length: r(4) }, () => (p.i + 1) % S.np); if (rr() < .6) p.pbs.push(ix); if (p.pbs.includes(ix) && rr() < .25) p.pbUsed[ix] = S.round; });
  S.ext.up = [0, 1, 2].map(() => rr() < .8 ? Object.keys(EXC)[r(15)] : null);
  p.contracts = r(2) ? [{ id: p.contracts[0].id, done: false }] : [{ id: p.contracts[0].id, done: true }];
  p.wheel.forEach((w) => { w.exc = r(3); w.mix = r(3); w.tech = rr() < .3 ? { id: 'basicB', type: 'B', adv: false } : null; });
  const got = B.turnOptions(S, p).filter(o => (o.a === 'pb' || o.a === 'ew') && !o.arch);
  const exp = [];
  S.pb.forEach((t, ix) => { if (!p.pbs.includes(ix) || p.pbUsed[ix] === S.round) return; const name = B.PB[t.id].name, w = PBT[name]; const side = t.L === null ? 'L' : (t.R.length < 3 ? 'R' : null); if (!side) return;
    const eng = side === 'L' ? w[0] : w[1], fee = side === 'R' ? w[2] : 0; if (eng > p.eng || fee + w[3] > p.credits) return; const cr = p.credits - fee - w[3];
    let feas = true; if (name === 'Cofferdam') feas = Object.values(S.map.dams).some(d => d.owner !== null && (d.owner === -1 || d.owner === p.i) && d.water < B.damCap(S, d)); else if (name === 'Research Lab') feas = p.wheel.some(x => Math.floor((x.exc + x.mix) / 2) > 0); else if (name === 'Development Office') feas = p.wheel.some(x => x.tech); else if (name === 'Customer Office') feas = p.contracts.some(c => !c.done);
    else if (name === 'Loan Agency') feas = S.ext.up.some(id => id && cr >= 2 * (EXC[id][0] + EXC[id][1])); else if (name === 'Control Station') return; // producción: lo audita el oráculo 7
    if (feas) exp.push('pb' + ix + side); });
  S.ext.up.forEach((id, ix) => { if (id && p.eng >= 2 && p.exc >= EXC[id][0] && p.mix >= EXC[id][1]) exp.push('ew' + ix); });
  const g = got.filter(o => !(o.a === 'pb' && B.PB[S.pb[o.ix].id].name === 'Control Station')).map(o => o.a === 'pb' ? 'pb' + o.ix + o.side : o.leslie ? 'leslie' : 'ew' + o.ix);
  if (exp.sort().join() !== g.sort().join()) viol('OFERTA', 'esperado ' + exp.sort() + ' motor ' + g.sort() + ' eng' + p.eng + ' cr' + p.credits + ' exc' + p.exc + ' mix' + p.mix); else hit('oferta correcta'); }
// ======== (B) efectos de edificios ========
function drain(S, pick, log) { let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 60) { const i = pick ? pick(S.pending) : 0; log && log.push(S.pending.kind); B.choose(S, i >= 0 ? i : 0); } }
function setup(seed) { const S = fresh(seed); const p = S.P[0]; S.pending = null; S.q = []; p.credits = 20; p.exc = 8; p.mix = 8; p.energy = 0; p.eng = 12; S.opts.humans = []; return { S, p }; }
const tot = (S) => Object.values(S.map.dams).reduce((a, d) => a + d.water, 0);
for (const id of ids) { const name = B.PB[id].name; CTX = 'B ' + name; const { S, p } = setup(7); S.pb[0].id = id; p.pbs = [0]; const w = PBT[name]; const c0 = p.credits, e0 = p.energy, m0 = p.exc + p.mix, vp0 = p.vp;
  const kinds = []; const startQ = () => { S.q.push({ t: 'pbact', pl: 0, ix: 0 }); B.run ? B.run(S) : 0; };
  switch (name) {
    case 'Financial Division': startQ(); drain(S); if (p.credits - c0 !== 5) viol('EFECTO edificio', name + ' créditos ' + (p.credits - c0)); else hit('edificio ' + name); break;
    case 'Energy Relay Field': startQ(); drain(S, null, kinds); if (c0 - p.credits !== 1 || p.energy - e0 !== 4 || kinds.includes('ctr')) viol('EFECTO edificio', name + ' cr ' + (c0 - p.credits) + ' en ' + (p.energy - e0) + ' ' + kinds); else hit('edificio ' + name); break;
    case 'Robot Factory': startQ(); drain(S, null, kinds); if (c0 - p.credits !== 1 || (p.exc + p.mix) - m0 !== 2) viol('EFECTO edificio', name + ' cr ' + (c0 - p.credits) + ' maq ' + ((p.exc + p.mix) - m0)); else hit('edificio ' + name); break;
    case 'Wind Farm': { p.contracts = [{ id: p.contracts[0].id, done: false }]; startQ(); drain(S, (pd) => { const k = pd.opts.findIndex(o => o.skip); return k >= 0 ? k : 0; }, kinds); if (c0 - p.credits !== 2 || p.energy - e0 !== 5) viol('EFECTO edificio', name + ' cr ' + (c0 - p.credits) + ' en ' + (p.energy - e0)); else hit('edificio ' + name); if (!kinds.includes('ctr') && B.contractById(p.contracts[0].id).need <= 5) viol('EFECTO edificio', 'Wind Farm: la energía debe poder cumplir un contrato'); else hit('Wind Farm ofrece contrato'); break; }
    case 'Customer Office': { const cid = p.contracts[0].id; p.contracts = [{ id: cid, done: false }]; startQ(); const pk = S.pending ? S.pending.opts.some(o => o.skip) : false; if (pk) viol('OBLIGATORIO', 'Customer Office: tras pagar 3 créditos el texto no permite no cumplir el contrato'); drain(S, (pd) => pd.opts.findIndex(o => !o.skip), kinds);
      if (c0 - p.credits !== 3 + 0 - ((B.contractById(cid).fx || []).filter(f => f.t === 'c').reduce((a, f) => a + f.n, 0))) viol('EFECTO edificio', name + ' créditos'); else if (!p.contracts[0].done) viol('EFECTO edificio', name + ' contrato sin cumplir'); else hit('edificio ' + name); if (p.energy !== e0 && !(B.contractById(cid).fx || []).some(f => f.t === 'e')) viol('EFECTO edificio', name + ' no debe dar energía'); break; }
    case 'Cofferdam': { const t0 = tot(S); startQ(); drain(S, (pd) => 0, kinds); if (tot(S) - t0 !== 1) viol('EFECTO edificio', name + ' agua +' + (tot(S) - t0)); else hit('edificio ' + name); break; }
    case 'Development Office': { p.wheel[1].tech = { id: 'basicB', type: 'B', adv: false }; p.wheel[1].exc = 2; const nt = p.techs.length; startQ(); drain(S); if (p.techs.length !== nt + 1 || p.wheel[1].tech || p.wheel[1].exc !== 2) viol('EFECTO edificio', name + ' técnica/maquinaria'); else hit('edificio ' + name); break; }
    case 'Research Lab': { p.wheel.forEach(x => { x.exc = 0; x.mix = 0; }); p.wheel[2].exc = 3; p.wheel[2].mix = 2; const before = p.exc + p.mix; startQ(); drain(S); if (p.exc + p.mix - before !== 2 || p.wheel[2].exc + p.wheel[2].mix !== 3) viol('EFECTO edificio', name + ' mitad redondeada abajo: devuelve ' + (p.exc + p.mix - before)); else hit('edificio ' + name); break; }
    case 'Loan Agency': { S.ext.up = ['7cedc7', null, null]; p.contracts = [{ id: p.contracts[0].id, done: true }]; startQ(); drain(S); if (c0 - p.credits !== 2 * (1 + 0) - 3) viol('EFECTO edificio', name + ' créditos ' + (c0 - p.credits)); else hit('edificio ' + name); if (S.ext.up[0] !== null) viol('EFECTO edificio', name + ' no retira la obra'); if (p.exc !== 8) viol('EFECTO edificio', name + ' no debe gastar maquinaria'); break; }
    case 'Control Station': { S.q.push({ t: 'pbact', pl: 0, ix: 0 }); const t = S.q[S.q.length - 1]; B.TASK.pbact(S, S.q.pop()); const pr = S.q.find(x => x.t === 'prod'); if (!pr || pr.bonus !== 3) viol('EFECTO edificio', 'Control Station: producción con bono +3'); else hit('edificio ' + name); break; }
  } }
// ======== (B') efectos de obras externas ========
const FXT = { '28ccf9': { vp: 8, rot: 3 }, '420a31': { vp: 5 }, '11024c': { vp: 6, now: 2 }, 'ae08e3': { vp: 6, mix: 3 }, 'be3463': { vp: 10, now: 1 }, '7cedc7': { c: 3 }, '27321f': { c: 2 }, '1178c1': { c: 3, rot: 2 }, '215486': { vp: 4 }, 'add12e': { c: 4 }, '4a15be': { vp: 4, hs: 2, rot: 2 }, '592cb5': { vp: 2 }, '115eb4': { c: 3, vp: 3 }, 'a3664d': { c: 5, prodE: 6 }, 'e042fa': { vp: 5, e: 6 } };
for (const [id, fx] of Object.entries(FXT)) { CTX = 'B ext ' + id; const { S, p } = setup(9); S.ext.up = [id, null, null]; p.pbs = []; p.contracts = [{ id: p.contracts[0].id, done: true }]; p.wheel.forEach(x => { x.exc = 0; x.mix = 0; x.tech = null; }); p.wheel[1].exc = 1; p.wheel[1].mix = 1; p.wheel[0].exc = 0;
  const pre = { vp: p.vp, c: p.credits, e: p.energy, exc: p.exc, mix: p.mix, eng: p.eng, w: tot(S) + Object.values(S.map.hs || {}).reduce((a, x) => a + (typeof x === 'number' ? x : 0), 0), wh: JSON.parse(JSON.stringify(p.wheel)) };
  const ret = B.RULES.turnHandle(S, p, { a: 'ew', ix: 0, id }); if (!ret) { viol('EFECTO obra', id + ' no gestionada'); continue; } B.run(S); const kinds = []; drain(S, (pd) => { const i = pd.opts.findIndex(o => !o.skip); return i < 0 ? 0 : i; }, kinds);
  const [ce, cm] = EXC[id], ex = (n, g, w) => { if (g !== w) viol('EFECTO obra ' + n, id + ' esperado ' + w + ' motor ' + g); };
  ex('INGENIEROS', pre.eng - p.eng, 2); ex('EXC', pre.exc - p.exc - (fx.mix ? 0 : 0) + 0, ce + (fx.rot ? (() => { let r = 0, w = JSON.parse(JSON.stringify(pre.wh)); for (let k = 0; k < fx.rot; k++) { const l = w.pop(); w.unshift({ exc: 0, mix: 0 }); r += l.exc; } return r; })() : 0) - 0);
  if (fx.vp !== undefined) ex('VP', p.vp - pre.vp, fx.vp); else if (!['add12e'].includes(id)) ex('VP', p.vp - pre.vp, 0);
  if (fx.c !== undefined && id !== '27321f' && id !== 'a3664d') ex('CREDITOS', p.credits - pre.c, fx.c);
  if (fx.e !== undefined) ex('ENERGIA', p.energy - pre.e, fx.e); if (fx.prodE !== undefined) ex('ENERGIA', p.energy - pre.e, fx.prodE);
  if (fx.now) { const w1 = tot(S) + Object.values(S.map.hs || {}).reduce((a, x) => a + (typeof x === 'number' ? x : 0), 0); hit('obra ' + id + ' gotas colocadas (no se compara cabecera/río aquí: oráculo 7)'); }
  if (id === '420a31' || id === '7cedc7') { if (kinds.includes('fulfill')) hit('obra ' + id + ' ofrece cumplir'); }
  hit('obra externa ' + id); }

// ======== (D) CONSTRUIR EDIFICIOS (reglamento Leeghwater p.5 + priv_sheet.png) ========
// 4 espacios por loseta: arriba-izq., arriba-dcha. (con marca 3/4 = nº mínimo de jugadores; filas 1-3 → 3, filas 4-5 → 4), abajo-izq. y abajo-dcha. rojos (+3 créditos). Una pieza por loseta. Máx. 5 edificios.
// Coste = el de la loseta (exc/mix); ingenieros 1/2/3/3 según el espacio de construcción; el 4.º espacio +3; ficha tecnología D a la rueda; maquinaria a la rueda; rotar 1.
const COST = {}; for (const k of ids) COST[k] = [B.PB[k].cE, B.PB[k].cM];
const IMGCOST = { 'Control Station': [4, 3], 'Energy Relay Field': [4, 1], 'Loan Agency': [1, 3], 'Cofferdam': [2, 1], 'Research Lab': [2, 2], 'Robot Factory': [1, 5], 'Development Office': [1, 2], 'Customer Office': [3, 5], 'Wind Farm': [6, 2], 'Financial Division': [3, 4] };
for (const k of ids) if (JSON.stringify(COST[k]) !== JSON.stringify(IMGCOST[B.PB[k].name])) viol('EDIFICIO COSTE', B.PB[k].name); else hit('coste edificio ' + B.PB[k].name);
const ROWMIN = [3, 3, 3, 4, 4], ENGS = [1, 2, 3, 3];
for (let k = 0; k < Math.max(60, N / 3); k++) { const rr = mkr(5000 + k); const r = (n) => Math.floor(rr() * n); CTX = 'D' + k;
  const np = 2 + (k % 3); const S = fresh(300 + k, np); const p = S.P[S.order[S.cur]];
  p.techs = p.techs.filter(t => t.type === 'D'); if (!p.techs.length) p.techs.push({ id: 'basicD', type: 'D', adv: false }); if (p.off === 'mcdowell' || p.off === 'jordan' || p.off === 'krylov') p.off = 'fiesler';
  p.eng = 1 + r(6); p.exc = r(8); p.mix = r(8); p.xm = 0; p.credits = r(10); p.cb = r(4); p.built.bld = r(2) ? 0 : 4; p.wheel.forEach(w => { w.exc = 0; w.mix = 0; w.tech = null; });
  S.pb.forEach((t, ix) => { t.sp.forEach(sp => { sp.owner = rr() < .15 ? (p.i + 1) % S.np : (rr() < .1 ? p.i : null); }); }); p.pbs = []; S.pb.forEach((t, ix) => { if (t.sp.some(sp => sp.owner === p.i)) p.pbs.push(ix); });
  S.pending = null; S.q.push({ t: 'turn' }); B.run(S); if (!S.pending || S.pending.kind !== 'turn') continue;
  const bi = S.pending.opts.map((o, i) => (o.a === 'build' && o.s === 'bld') ? i : -1).filter(i => i >= 0);
  const fee4 = p.cb === 3 ? 3 : 0, engNeed = ENGS[p.cb] || 99;
  const exp = []; if (p.built.bld < 5 && p.cb < 4 && engNeed <= p.eng) S.pb.forEach((t, ix) => { if (t.sp.some(sp => sp.owner === p.i)) return; const [e, m] = IMGCOST[B.PB[t.id].name]; if (e > p.exc || m > p.mix) return;
    for (const sp of t.sp) { if (sp.owner !== null) continue; if (sp.id === 'TR' && S.np < ROWMIN[ix]) continue; const red = (sp.id === 'BL' || sp.id === 'BR') ? 3 : 0; if (fee4 + red > p.credits) continue; exp.push('pb' + ix + '.' + sp.id); } });
  const offered = bi.length > 0;
  if (exp.length && !offered) { viol('EDIFICIO OFERTA', 'esperaba poder construir en ' + exp + ' eng' + p.eng + ' exc' + p.exc + ' mix' + p.mix + ' cr' + p.credits + ' cb' + p.cb); continue; }
  if (!exp.length) { if (offered) viol('EDIFICIO OFERTA', 'no debería poder construir edificios: eng' + p.eng + ' exc' + p.exc + ' mix' + p.mix + ' cr' + p.credits + ' cb' + p.cb + ' bld' + p.built.bld); else hit('edificio no ofrecido correctamente'); continue; }
  B.choose(S, bi[0]); let g2 = 0; if (S.pending.kind !== 'bloc') { viol('EDIFICIO OFERTA', 'se esperaba elegir ubicación, hay ' + S.pending.kind); continue; }
  const got = S.pending.opts.filter(o => o.loc).map(o => o.loc); if (exp.sort().join() !== got.sort().join()) { viol('EDIFICIO OFERTA', 'ubicaciones esperadas ' + exp + ' motor ' + got + ' | eng' + p.eng + ' cr' + p.credits + ' cb' + p.cb + ' exc' + p.exc + ' mix' + p.mix + ' fee' + S.pending.feeSpace); continue; } hit('ubicaciones de edificio correctas');
  const pick = r(exp.length), loc = S.pending.opts.findIndex(o => o.loc === exp[pick] || o.loc === exp.slice().sort()[pick]); const lid = exp.slice().sort()[pick]; const ix = +/^pb(\d+)/.exec(lid)[1], sp = lid.split('.')[1]; const [e, m] = IMGCOST[B.PB[S.pb[ix].id].name], red = (sp === 'BL' || sp === 'BR') ? 3 : 0;
  if (process.env.DBG && k === +process.env.DBG) console.error('DBG', JSON.stringify({ eng: p.eng, cr: p.credits, cb: p.cb, exc: p.exc, mix: p.mix, exp, got: S.pending.opts.map(o => o.loc), feeSpace: S.pending.feeSpace })); const pre = { eng: p.eng, cr: p.credits, exc: p.exc, mix: p.mix, cb: p.cb, bld: p.built.bld }; B.choose(S, S.pending.opts.findIndex(o => o.loc === lid)); let q2 = 0; while (S.pending && S.pending.kind !== 'turn' && q2++ < 20) B.choose(S, 0);
  const ck = (n, g, w) => { if (g !== w) viol('EDIFICIO CONSTRUIR ' + n, 'esperado ' + w + ' motor ' + g + ' ' + lid); };
  ck('ingenieros', pre.eng - p.eng, ENGS[pre.cb]); ck('créditos', pre.cr - p.credits, fee4 + red); ck('maquinaria exc (stock)', pre.exc - p.exc, e); ck('maquinaria mix (stock)', pre.mix - p.mix, m);
  const seg = p.wheel.find(w => w.tech && w.tech.type === 'D'); if (!seg) viol('EDIFICIO CONSTRUIR rueda', 'la ficha D no está en la rueda ' + lid); else { ck('rueda exc', seg.exc, e); ck('rueda mix', seg.mix, m); }
  if (S.pb[ix].sp.find(x => x.id === sp).owner !== p.i) viol('EDIFICIO CONSTRUIR dueño', lid); if (!p.pbs.includes(ix)) viol('EDIFICIO CONSTRUIR pbs', lid); ck('contador edificios', p.built.bld, pre.bld + 1); ck('espacio de construcción usado', p.cb, pre.cb + 1);
  hit('edificio construido'); }
// ======== (C) obligatoriedad de cumplir / coger ========
{ const { S, p } = setup(11); p.contracts = [{ id: p.contracts[0].id, done: false }]; S.q.push({ t: 'fulfill', pl: 0, max: 99 }); B.run(S); CTX = 'C fulfill'; if (S.pending && S.pending.opts.some(o => o.skip)) viol('OBLIGATORIO', 'cumplir contrato sin energía (obras 420a31/7cedc7, Customer Office): permite renunciar'); else hit('cumplir obligatorio'); }
{ const { S, p } = setup(12); S.patent = ['27bbfd', null, null]; S.q.push({ t: 'advfree', pl: 0 }); B.run(S); CTX = 'C advfree'; if (S.pending && S.pending.opts.some(o => o.skip)) viol('OBLIGATORIO', 'obra externa add12e «take an available Special Technology tile for free»: permite renunciar'); else hit('tecnología gratis obligatoria'); }
console.log(JSON.stringify({ comprobaciones: cnt, violaciones: V }, null, 1));
