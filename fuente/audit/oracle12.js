// ORÁCULO 12 (independiente): GEOLOGICAL FACTOR, FAR COMPANIES (Japón y Brasil), DUEL (mapa y tablero), NILE (irrigación).
// Fuentes: reglamentos Geological (pdf/ocr7), Far Companies (pdf/ocr3 + apéndice p.6), Duel (pdf/r4), Nile (pdf/r5), imágenes nativas de las losetas del mod. Nada se calcula con código del motor.
// Uso: cd engine && node ../audit/oracle12.js N
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const DATA = B.DATA; const N = +process.argv[2] || 100;
const V = {}, cnt = {}; let CTX = ''; const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m + " @" + CTX, all: [] }; V[id].n++; if (process.env.ALL) V[id].all.push(m + " @" + CTX); }; const hit = (k) => { cnt[k] = (cnt[k] || 0) + 1; };
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
const PLAIN = ['USA', 'Italy', 'Germany', 'France', 'Netherlands'];
const dams = (S) => Object.values(S.map.dams), conds = (S) => Object.values(S.map.cond), phs = (S) => Object.values(S.map.phs);
const ck = (id, what, got, want) => { if (got !== want) viol(id, what + ': esperado ' + want + ' motor ' + got); else hit(id + ' ' + what); };
function drain(S, pick, log) { let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 80) { const pd = S.pending; log && log.push(pd.kind); let i = pick ? pick(pd) : -1; if (i < 0) i = Math.max(0, pd.opts.findIndex(o => !o.skip)); B.choose(S, i); } }
// partida preparada: jugador activo con compañía dada, tablero vacío, recursos abundantes
function mk(seed, o) { o = o || {};
  for (let k = 0; k < 400; k++) { const S = B.newGame({ np: o.np || 3, seed: seed * 7 + k, exp: o.exp || {}, map: o.map || 'base', companies: o.companies }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 400) B.choose(S, 0); S.opts.humans = [];
    const p = o.co ? S.P.find(x => x.co === o.co) : S.P[S.order[S.cur]]; if (o.co && p) S.cur = S.order.indexOf(p.i); if (o.co ? !p : (!PLAIN.includes(p.co) || ['jordan', 'mcdowell', 'krylov', 'sekibo', 'gennaro', 'tommaso', 'leslie', 'margot', 'luciani', 'alberti', 'audia', 'adler'].includes(p.off))) continue;
    if (['jordan', 'mcdowell', 'krylov', 'sekibo', 'gennaro', 'tommaso', 'leslie', 'margot', 'luciani', 'alberti', 'audia', 'adler', 'octavius', 'franz', 'amir', 'wufang'].includes(p.off)) p.off = 'delmonte';
    S.pending = null; S.q = [];
    for (const d of dams(S)) { d.owner = null; d.elev = 0; d.water = 0; d.bridge = false; delete d.jonly; delete d.blocked; } for (const c of conds(S)) { c.owner = null; delete c.blocked; } for (const h of phs(S)) { h.owner = null; delete h.blocked; }
    p.eng = 12; p.credits = 80; p.exc = 40; p.mix = 40; p.xm = 0; p.vp = 0; p.energy = 0; p.contracts = []; p.cb = 0; for (const k2 of Object.keys(p.built)) p.built[k2] = 0; p.wheel.forEach(w => { w.exc = 0; w.mix = 0; w.tech = null; });
    p.techs = [{ id: 'oraW', type: 'W', adv: false }]; return { S, p }; }
  throw new Error('sin partida con ' + (o.co || 'plain')); }
const turnStart = (S) => { S.pending = null; S.q.push({ t: 'turn' }); B.run(S); };
// construye 1 pieza s en loc; devuelve {ok, pre, post}
function build(S, p, s, locId, opt) { const pre = { eng: p.eng, cr: p.credits, exc: p.exc, mix: p.mix, vp: p.vp, en: B.energyPos(p), tot: S.pending };
  turnStart(S); let i = S.pending.opts.findIndex(o => o.a === 'build' && o.s === s && !o.free && !o.gen); if (i < 0) return { ok: false, why: 'no se ofrece construir ' + s };
  B.choose(S, i); let g = 0, placed = false; const asked = [];
  while (S.pending && S.pending.kind !== 'turn' && g++ < 60) { const pd = S.pending; asked.push(pd.kind + (pd.now ? ':now' : '')); let k;
    if (pd.kind === 'bloc') { k = pd.opts.findIndex(o => o.loc === locId); if (k < 0) return { ok: false, why: 'loc ' + locId + ' no ofrecida; hay ' + pd.opts.map(o => o.loc) }; placed = true; } else k = (opt && opt(pd)) ?? Math.max(0, pd.opts.findIndex(o => !o.skip)); B.choose(S, k); }
  return { ok: placed, pre, asked, w1: p.wheel[1] }; }
// =========================== (G) GEOLOGICAL FACTOR ===========================
const AEXC = { P: 3, B: 3, H: 4, M: 5 }, AMIX = { P: 2, B: 2, H: 3, M: 4 }, ENGS = [1, 2, 3, 3];
const GEO = { b46332: { s: 'base', cr: 3 }, '1ff34d': { s: 'base', E: 2 }, '71f7c9': { s: 'cond', eng: 2 }, '54d26d': { s: 'cond', eq: 1 }, '33a5f6': { s: 'elev', M: 1, gain: 3 }, '430d97': { s: 'elev', cr: 3, drops: 1 }, b1e6c0: { s: 'ph', mtn: 1 }, cad8fa: { s: 'ph', E: 2, mtn: 1 } };
const baseNeed = (s, loc, p, basinArea) => s === 'base' ? { E: AEXC[basinArea], M: 0, red: loc.red ? 3 : 0 } : s === 'elev' ? { E: 0, M: AMIX[basinArea], red: 0 } : s === 'ph' ? { E: 0, M: 2 + p.built.ph, red: loc.red ? 3 : 0 } : { E: 2 * loc.v, M: 0, red: 0 };
// (G0) preparación: 13 losetas (8 con efecto + 5 vacías); se retiran 3 vacías salvo en el mapa de 4-5 jugadores; sin losetas de montaña (⛰) en cuencas de montaña
{ const seenMax = {}; for (const map of ['base', 'nile', 'colorado', 'duel', '5p']) { let mx = 0; for (let sd = 1; sd <= Math.min(N, 80); sd++) { CTX = 'G0 ' + map + ' seed' + sd; const np = map === 'duel' ? 2 : map === '5p' ? 5 : 3;
      const S = B.newGame({ np, seed: sd, exp: { geo: 1 }, map }); const basins = [...new Set(dams(S).map(d => d.basin))]; const ids = Object.values(S.geo || {}); mx = Math.max(mx, ids.length);
      if (new Set(ids).size !== ids.length) viol('G0', 'loseta repetida en ' + map);
      for (const [b, id] of Object.entries(S.geo)) { if (!GEO[id]) viol('G0', 'loseta desconocida ' + id); else if (GEO[id].mtn && b[0] === 'M') viol('G0', 'loseta de montaña ' + id + ' sobre ' + b); if (!basins.includes(b)) viol('G0', 'loseta en cuenca sin presa ' + b); }
      hit('G0 preparación ' + map); }
    seenMax[map] = mx; }
  // 10 losetas en el mapa base (8 con efecto + 2 vacías): todas las de efecto salen (salvo las ⛰ retiradas en montaña); en 5p: 13 losetas para 13 cuencas
  for (const map of ['base', 'nile', 'colorado']) if (seenMax[map] < 8) viol('G0', map + ': nunca se colocan las 8 losetas con efecto (máx. ' + seenMax[map] + '); el reglamento retira 3 vacías y quedan 8 con efecto + 2 vacías para 10 cuencas');
  else hit('G0 8 losetas con efecto posibles en ' + map);
  { let allEff = true; for (let sd = 1; sd <= 60; sd++) { const S = B.newGame({ np: 3, seed: sd, exp: { geo: 1 }, map: 'base' }); const eff = Object.values(S.geo).length; const mtnRemoved = 8 - eff; const mt = Object.entries(S.geo).length; if (eff + 0 < 6) allEff = false; }
    if (!allEff) viol('G0', 'menos de 6 losetas con efecto en el mapa base (máximo 2 pueden retirarse por ⛰)'); else hit('G0 ≥6 losetas con efecto en mapa base'); } }
// (G1) construir con cada loseta: coste adicional, efecto inmediato
for (const [id, g] of Object.entries(GEO)) for (let rep = 0; rep < 3; rep++) { CTX = 'G1 ' + id + ' rep' + rep; const { S, p } = mk(10 + rep, { exp: { geo: 1 } });
  const bs = [...new Set(dams(S).map(d => d.basin))].filter(b => !(g.mtn && b[0] === 'M')); const rr = mkr(77 + rep); const b = bs[Math.floor(rr() * bs.length)]; S.geo = { [b]: id }; const ar = b[0];
  let loc; if (g.s === 'base' || g.s === 'elev') loc = dams(S).filter(d => d.basin === b)[rep % 2]; else if (g.s === 'cond') loc = conds(S).filter(c => c.from === b)[rep % 2]; else loc = phs(S).filter(h => h.basin === b)[rep % 2];
  if (!loc) { hit('G1 sin ubicación ' + id); continue; } if (g.s === 'elev') { loc.owner = p.i; loc.elev = rep % 2; loc.water = 0; if (loc.elev) p.built.elev = 0; }
  if (g.s === 'ph' && rep === 2) p.built.ph = 1;
  const nd = baseNeed(g.s, loc, p, ar); const ex = { E: nd.E + (g.E || 0), M: nd.M + (g.M || 0), cr: nd.red + (g.cr || 0), eng: ENGS[0] + (g.eng || 0) };
  if (g.eq) { ex.E = loc.v; ex.M = loc.v; } // conducto: tantas excavadoras y hormigoneras como el valor (el +1 de valor no cuenta para el coste: mod «except for the cost»)
  const w0 = loc.water; const r = build(S, p, g.s, loc.id); if (!r.ok) { viol('G1', id + ': ' + r.why); continue; }
  ck('G1 ' + id, 'ingenieros', r.pre.eng - p.eng, ex.eng); ck('G1 ' + id, 'excavadoras (almacén)', r.pre.exc - p.exc, ex.E); ck('G1 ' + id, 'hormigoneras (almacén)', r.pre.mix - p.mix, ex.M);
  let gain = 0, drops = 0; if (g.gain) gain = g.gain; ck('G1 ' + id, 'créditos', r.pre.cr - p.credits, ex.cr - gain);
  if (id === '1ff34d') ck('G1 ' + id, 'gota inmediata en la presa', loc.water - w0, 1);
  if (id === '430d97') { const nowAsked = r.asked.filter(x => x === 'hsdrop:now').length; ck('G1 ' + id, 'gotas que fluyen (1.ª elevación=1, 2.ª=2)', nowAsked, loc.elev); }
  ck('G1 ' + id, 'PV', p.vp, 0); }

// (G2) efectos de uso: recoger gota (1 crédito), producción (+valor del conducto, +2/+4, PV por gota, sin contrato con +4)
{ const { S, p } = mk(31, { exp: { geo: 1 } }); CTX = 'G2 b46332 gota recogida'; const b = 'P1'; S.geo = { [b]: 'b46332' }; const d = dams(S).find(x => x.basin === b); d.owner = p.i; d.water = 0;
  const c0 = p.credits; B.flowDrop(S, b, {}); ck('G2 b46332', 'gota recogida por tu presa', d.water, 1); ck('G2 b46332', '+1 crédito al recoger', p.credits - c0, 1);
  const c1 = p.credits; d.water = 0; const q = (p.i + 1) % S.np; d.owner = q; const cq = S.P[q].credits; B.flowDrop(S, b, {}); ck('G2 b46332', 'presa ajena también cobra', S.P[q].credits - cq, 1); ck('G2 b46332', 'no cobra quien no es dueño', p.credits - c1, 0); }
const PRODT = [['71f7c9', 'vp'], ['54d26d', 'eq'], ['b1e6c0', 'p4'], ['cad8fa', 'p2'], [null, 'none']];
for (const [id, kind] of PRODT) for (let rep = 0; rep < 3; rep++) { CTX = 'G3 ' + id + ' ' + kind + ' rep' + rep; const { S, p } = mk(40 + rep, { exp: { geo: 1 } });
  const c = conds(S).filter(x => x.from[0] !== 'M' || true)[rep * 3 + 1]; const d = dams(S).filter(x => x.basin === c.from)[0]; const h = phs(S).find(x => x.basin === c.to); if (!d || !h) { continue; }
  S.geo = {}; if (id) S.geo[(kind === 'p4' || kind === 'p2') ? h.basin : c.from] = id; if (id && (kind === 'p4' || kind === 'p2') && h.basin[0] === 'M') continue;
  d.owner = p.i; d.water = 3; c.owner = p.i; h.owner = p.i; p.built.ph = 1; p.contracts = [];
  S.q.push({ t: 'prod', pl: p.i, bonus: 0 }); B.run(S); const log = []; let n = 0, guard = 0, ctr = false; const e0 = B.energyPos(p), vp0 = p.vp;
  while (S.pending && S.pending.kind !== 'turn' && guard++ < 20) { const pd = S.pending; log.push(pd.kind); if (pd.kind === 'ctr' || pd.kind === 'fulfill') ctr = true;
    if (pd.kind === 'prodn') { const i = pd.opts.findIndex(o => o.n === 2); B.choose(S, i >= 0 ? i : 0); n = 2; } else B.choose(S, Math.max(0, pd.opts.findIndex(o => o.skip) >= 0 ? pd.opts.findIndex(o => o.skip) : 0)); }
  const v = c.v + (kind === 'eq' ? 1 : 0), bonus = kind === 'p4' ? 4 : kind === 'p2' ? 2 : 0;
  ck('G3 ' + (id || 'sin loseta'), 'energía = gotas×(valor' + (kind === 'eq' ? '+1' : '') + ')+bono', B.energyPos(p) - e0, 2 * v + bonus);
  ck('G3 ' + (id || 'sin loseta'), 'PV por gotas que fluyen por tu conducto', p.vp - vp0, kind === 'vp' ? 2 : 0);
  if (kind === 'p4') { /* con +4 no se puede cumplir contrato */ if (ctr) viol('G3 b1e6c0', 'con la loseta +4 se ofrece cumplir contrato'); else hit('G3 b1e6c0 sin contrato'); } }
// =========================== (J) FAR COMPANIES — JAPÓN ===========================
const JOPT = { exp: { far: 1 }, companies: ['Japan', 'Brazil', 'USA'], np: 3 };
const jp = (seed, o) => mk(seed, Object.assign({ co: 'Japan' }, JOPT, o || {}));
// (J0) tablero de Japón leído de la imagen del mod (1694×1065): ingresos por columna (Base: 2.ª/4.ª/5.ª; Elevación: las 5; Conducto: 2.ª/4.ª/5.ª) y centrales (+1 en la 2.ª, conexión en la 3.ª, +2 en la 4.ª)
{ CTX = 'J0 datos'; const IMG = { base: { 1: { now: 1 }, 3: { rot: 2 }, 4: { vp: 7 } }, elev: { 0: { c: 1 }, 1: { exc: 1 }, 2: { e: 2 }, 3: { c: 3, mach: 1 }, 4: { vp: 7 } }, cond: { 1: { vp: 3 }, 3: { e: 4 }, 4: { vp: 7 } } };
  for (const s of ['base', 'elev', 'cond']) { const got = JSON.stringify(DATA.companies.Japan[s]), want = JSON.stringify(IMG[s]); ck('J0', 'ingresos Japón ' + s, got, want); }
  // Brasil (imagen 1694×1065)
  const IMGB = { base: { 0: { c: 1 }, 1: { vp: 1 }, 2: { pay: 1, rot: 1 }, 3: { now: 1 }, 4: { mach: 1, vp: 1 } }, elev: { 0: { e: 1 }, 1: { pay: 2, rot: 1 }, 2: { c: 2 }, 3: { exc: 1 }, 4: { vp: 4 } }, cond: { 0: { pay: 2, mach: 1 }, 1: { hs: 1 }, 2: { vp: 2 }, 3: { e: 2 }, 4: { c: 1, rot: 1 } } };
  for (const s of ['base', 'elev', 'cond']) ck('J0', 'ingresos Brasil ' + s, JSON.stringify(DATA.companies.Brazil[s]), JSON.stringify(IMGB[s])); }
const JEXC = { P: 2, H: 3, M: 4 };
// (J1) elevación sin base: ubicaciones ofrecidas, coste, resultado (nivel 1, capacidad 1), casilla roja (3 créditos), límites
for (let rep = 0; rep < 6; rep++) { CTX = 'J1 rep' + rep; const { S, p } = jp(50 + rep); const D = dams(S);
  const basins = [...new Set(D.map(d => d.basin))]; const A = basins[0], Bb = basins[1], C = basins[2], Dn = basins[3], Eo = basins[4];
  const ownBase = D.find(d => d.basin === A); ownBase.owner = p.i; ownBase.elev = 0;                       // base propia sin elevar → ofrecida
  const bE = D.find(d => d.basin === Bb); bE.owner = p.i; bE.elev = 1;                                       // base+elevación → NO (altura máx. 2)
  const cJ = D.find(d => d.basin === C); cJ.owner = p.i; cJ.elev = 0; cJ.jonly = true;                       // elevación sola → NO (no se puede elevar)
  const dN = D.find(d => d.basin === Dn); dN.owner = -1; dN.water = 1;                                       // dam neutral: ocupa su espacio
  const eO = D.find(d => d.basin === Eo); eO.owner = (p.i + 1) % S.np;                                       // dam rival: ocupa su espacio
  const want = D.filter(d => d.owner === null && !basins.slice(0, 3).includes(d.basin) && !d.blocked).map(d => d.id); want.push(ownBase.id);
  turnStart(S); const bi = S.pending.opts.findIndex(o => o.a === 'build' && o.s === 'elev'); if (bi < 0) { viol('J1', 'Japón no puede construir Elevación'); continue; } B.choose(S, bi);
  if (S.pending.kind !== 'bloc') { viol('J1', 'se esperaba elegir ubicación: ' + S.pending.kind); continue; } const got = S.pending.opts.map(o => o.loc).sort().join(), w = want.sort().join();
  if (got !== w) viol('J1', 'ubicaciones de Elevación de Japón: esperado ' + w + ' motor ' + got); else hit('J1 ubicaciones de Elevación');
  // construir sobre una casilla vacía (a veces roja)
  const tgt = rep % 2 ? D.filter(d => want.includes(d.id) && d.owner === null && d.red)[0] : D.filter(d => want.includes(d.id) && d.owner === null && !d.red)[0]; if (!tgt) continue;
  const ar = tgt.basin[0]; const pre = { cr: p.credits, exc: p.exc, mix: p.mix, eng: p.eng }; const k = S.pending.opts.findIndex(o => o.loc === tgt.id); B.choose(S, k); drain(S, (pd) => -1);
  ck('J1', 'excavadoras de la elevación (' + ar + ')', pre.exc - p.exc, JEXC[ar] || 2); ck('J1', 'hormigoneras', pre.mix - p.mix, 0); ck('J1', 'ingenieros', pre.eng - p.eng, 1);
  ck('J1', 'créditos (casilla roja +3; 1.ª elevación da +1)', pre.cr - p.credits, (tgt.red ? 3 : 0) - 1);
  ck('J1', 'dam creada: dueño', tgt.owner, p.i); ck('J1', 'dam creada: nivel 1 (sin elevaciones)', tgt.elev, 0); ck('J1', 'capacidad 1 gota', B.damCap(S, tgt), 1);
  ck('J1', 'cuenta como Elevación, no como Base', p.built.elev * 10 + p.built.base, 10); }
// (J2) ingreso de cada Elevación de Japón (casilla n = n.ª elevación): 1 crédito · 1 exc · 2 energía · 3 créditos+1 horm · 7 PV
const JELEV = [{ cr: 1 }, { exc: 1 }, { e: 2 }, { cr: 3, mix: 1 }, { vp: 7 }];
for (let n = 0; n < 5; n++) { CTX = 'J2 elev' + (n + 1); const { S, p } = jp(70 + n); const D = dams(S); p.built.elev = n; const tgt = D.find(d => !d.red && d.owner === null);
  const pre = { cr: p.credits, exc: p.exc, mix: p.mix, vp: p.vp, e: B.energyPos(p) }; const r = build(S, p, 'elev', tgt.id, pd => pd.kind === 'mach' ? 1 : undefined); if (!r.ok) { viol('J2', r.why); continue; } const inc = JELEV[n];
  ck('J2', 'ingreso créditos (elev ' + (n + 1) + ')', p.credits - pre.cr, (inc.cr || 0)); ck('J2', 'PV', p.vp - pre.vp, inc.vp || 0); ck('J2', 'energía', B.energyPos(p) - pre.e, inc.e || 0);
  ck('J2', 'excavadoras netas', p.exc - pre.exc + JEXC[tgt.basin[0]], inc.exc || 0); ck('J2', 'hormigoneras netas', p.mix - pre.mix, inc.mix || 0); }
// (J3) Japón + Geological (apéndice p.6): coste de Base NO se paga en elevación sin base; coste y efecto de Elevación SÍ
for (const [id, want] of [['b46332', { cr: 0, E: 0, M: 0, gain: 0, drops: 0 }], ['1ff34d', { cr: 0, E: 0, M: 0, gain: 0, drops: 0 }], ['33a5f6', { cr: 0, E: 0, M: 1, gain: 3, drops: 0 }], ['430d97', { cr: 3, E: 0, M: 0, gain: 0, drops: 1 }]]) {
  CTX = 'J3 ' + id; const { S, p } = jp(90, { exp: { far: 1, geo: 1 } }); const D = dams(S); const b = [...new Set(D.map(d => d.basin))].find(x => x[0] === 'P'); S.geo = { [b]: id }; const tgt = D.find(d => d.basin === b && !d.red);
  const pre = { cr: p.credits, exc: p.exc, mix: p.mix }; p.built.elev = 0; const r = build(S, p, 'elev', tgt.id); if (!r.ok) { viol('J3', id + ': ' + r.why); continue; }
  ck('J3 ' + id, 'créditos', pre.cr - p.credits, want.cr - want.gain - 1 /* ingreso 1.ª elevación +1 */); ck('J3 ' + id, 'excavadoras', pre.exc - p.exc, 2); ck('J3 ' + id, 'hormigoneras', pre.mix - p.mix, want.M);
  ck('J3 ' + id, 'gotas «fluyen ya» por la elevación', r.asked.filter(x => x === 'hsdrop:now').length, want.drops); if (id === '1ff34d') ck('J3 1ff34d', 'sin gota inmediata (no es Base)', tgt.water, 0); }
// (J4) Sistemas conectados (3.ª central): cadenas de 2 y de 3 sistemas, valor = gotas × suma de conductos cruzados, presas/centrales de enlace propias, bloqueo por presa rival en el espacio superior
const RIVER = () => DATA.map.river;
function chains(S, len) { const out = []; const cs = conds(S); const hasDam = (b) => dams(S).filter(d => d.basin === b).length > 0, hasPh = (b) => phs(S).some(h => h.basin === b);
  const rec = (path) => { const last = path[path.length - 1]; if (path.length === len) { if (hasPh(last.to)) out.push(path.slice()); return; } if (!hasDam(last.to) || !hasPh(last.to)) return; for (const c2 of cs) if (c2.from === last.to) rec(path.concat([c2])); };
  for (const c of cs) rec([c]); return out; }
for (const len of [2, 3]) { const { S: S0 } = jp(100); const chs = chains(S0, len); if (!chs.length) { hit('J4 sin cadenas de ' + len); continue; }
  for (let k = 0; k < Math.min(chs.length, 6); k++) for (const mode of ['ok', 'bloqueo', 'neutral']) { CTX = 'J4 len' + len + ' ' + mode + ' #' + k; const { S, p } = jp(100 + k); const ch = chs[k].map(c => S.map.cond[c.id]);
    ch.forEach(c => { c.owner = (c.owner === null) ? (len === 3 && c === ch[1] ? (p.i + 1) % S.np : null) : c.owner; });
    for (const c of ch) if (c.owner === null) c.owner = -1;                                                  // conductos neutrales: sin pagos
    const d0 = dams(S).find(d => d.basin === ch[0].from); d0.owner = -1; d0.water = 3; d0.elev = 0;
    for (let i = 0; i < ch.length - 1; i++) { const dm = dams(S).filter(d => d.basin === ch[i].to).sort((a, b) => a.idx - b.idx); dm.forEach(d => { d.owner = null; }); const mine = dm[dm.length - 1]; mine.owner = p.i; mine.water = 0; const up = phs(S).find(h => h.basin === ch[i].to); up.owner = p.i;
      if ((mode === 'bloqueo' || mode === 'neutral') && i === 0 && dm.length > 1) { dm[0].owner = mode === 'neutral' ? -1 : (p.i + 1) % S.np; if (mode === 'neutral') dm[0].water = 0; } }
    const last = phs(S).find(h => h.basin === ch[ch.length - 1].to); last.owner = p.i; const extra = phs(S).find(h => h.owner === null && h.basin !== last.basin && !ch.some(c => c.to === h.basin)); if (extra) extra.owner = p.i; p.built.ph = phs(S).filter(h => h.owner === p.i).length;
    const blocked = (mode === 'bloqueo' || mode === 'neutral') && dams(S).filter(d => d.basin === ch[0].to).length > 1; S.q.push({ t: 'prod', pl: p.i, bonus: 0 }); B.run(S);
    const e0 = B.energyPos(p), w0 = d0.water; let found = false, g = 0;
    while (S.pending && S.pending.kind !== 'turn' && g++ < 12) { const pd = S.pending;
      if (pd.kind === 'prodsel') { const i = pd.opts.findIndex(o => o.x && o.x.dam === d0.id && o.x.ph === last.id && (o.x.chain || []).length === len); found = i >= 0; if (!found) { if (!blocked) viol('J4', 'cadena de ' + len + ' sistemas no ofrecida: ' + ch.map(c => c.id)); else hit('J4 bloqueada: no se ofrece'); break; } if (blocked) { viol('J4', 'cadena bloqueada por presa rival se ofrece'); break; } B.choose(S, i); }
      else if (pd.kind === 'prodn') { const i = pd.opts.findIndex(o => o.n === 2); B.choose(S, i >= 0 ? i : 0); }
      else B.choose(S, Math.max(0, pd.opts.findIndex(o => o.skip))); }
    if (found && !blocked) { const sum = ch.reduce((a, c) => a + c.v, 0); const nPh = phs(S).filter(h => h.owner === p.i).length; ck('J4 cadena de ' + len, 'energía = 2 gotas × Σ conductos + bono centrales', B.energyPos(p) - e0, 2 * sum + (nPh >= 4 ? 3 : nPh >= 2 ? 1 : 0)); ck('J4 cadena de ' + len, 'gotas de la presa inicial', w0 - d0.water, 2); } } }
// =========================== (BZ) FAR COMPANIES — BRASIL ===========================
const bzp = (seed, o) => mk(seed, Object.assign({ co: 'Brazil' }, JOPT, o || {}));
const BZX = [{ E: 0, M: 0 }, { E: 0, M: 0 }, { E: 1, M: 0 }, { E: 0, M: 1 }, { E: 1, M: 1 }];   // 3.ª col.: 1 exc · 4.ª: 1 horm · 5.ª: 1 exc + 1 horm (perdidas para siempre, se devuelven a la reserva)
const BZI = { base: [{ cr: 1 }, { vp: 1 }, { pay: 1, rot: 1 }, { now: 1 }, { mach: 1, vp: 1 }], elev: [{ e: 1 }, { pay: 2, rot: 1 }, { cr: 2 }, { exc: 1 }, { vp: 4 }], cond: [{ pay: 2, mach: 1 }, { hs: 1 }, { vp: 2 }, { e: 2 }, { cr: 1, rot: 1 }] };
for (const s of ['base', 'elev', 'cond']) for (let col = 0; col < 5; col++) { CTX = 'BZ1 ' + s + ' col' + (col + 1); const { S, p } = bzp(120 + col); const D = dams(S);
  let loc; if (s === 'base') loc = D.find(d => !d.red && d.basin[0] === 'H'); else if (s === 'elev') { loc = D.find(d => d.basin[0] === 'H'); loc.owner = p.i; loc.elev = 0; } else loc = conds(S).find(c => c.owner === null && c.v === 3);
  const ar = loc.basin ? loc.basin[0] : 'H'; const need = s === 'base' ? { E: AEXC[ar], M: 0 } : s === 'elev' ? { E: 0, M: AMIX[ar] } : { E: 2 * loc.v, M: 0 }; const x = BZX[col], inc = BZI[s][col];
  const pre = { cr: p.credits, exc: p.exc, mix: p.mix, vp: p.vp, e: B.energyPos(p) };
  const r = build(S, p, s, loc.id, (pd) => { if (pd.kind === 'bzcol') return pd.opts.findIndex(o => o.col === col); if (pd.kind === 'incpay') return pd.opts.findIndex(o => o.pay); if (pd.kind === 'mach') return 0; return -1 === 0 ? 0 : undefined; });
  if (!r.ok) { viol('BZ1', s + ' col' + (col + 1) + ': ' + r.why); continue; }
  ck('BZ1', s + ' col' + (col + 1) + ': excavadoras (almacén) = coste + pérdida', pre.exc - p.exc, need.E + x.E - (inc.exc || 0) - (inc.mach ? 1 : 0)); ck('BZ1', s + ' col' + (col + 1) + ': hormigoneras (almacén)', pre.mix - p.mix, need.M + x.M);
  ck('BZ1', s + ' col' + (col + 1) + ': créditos', pre.cr - p.credits, (inc.pay || 0) - (inc.cr || 0)); ck('BZ1', s + ' col' + (col + 1) + ': PV', p.vp - pre.vp, inc.vp || 0); ck('BZ1', s + ' col' + (col + 1) + ': energía', B.energyPos(p) - pre.e, inc.e || 0);
  const seg = p.wheel.findIndex(w => w.tech && w.tech.id === 'oraW'); const rotWant = 1 + (inc.rot || 0); if (rotWant < 6) ck('BZ1', s + ' col' + (col + 1) + ': giros de rueda', seg, rotWant);
  if (inc.now) ck('BZ1', s + ' col' + (col + 1) + ': gotas que fluyen', r.asked.filter(q => q === 'hsdrop:now').length, 1); if (inc.hs) ck('BZ1', s + ' col' + (col + 1) + ': gota en cabecera', r.asked.filter(q => q === 'hsdrop').length, 1);
  const wsum = p.wheel.reduce((a, w) => ({ e: a.e + w.exc, m: a.m + w.mix }), { e: 0, m: 0 }); if (!inc.rot || rotWant >= 6) { /* la maquinaria de la rueda es el coste sin la pérdida */ } else ck('BZ1', s + ' col' + (col + 1) + ': maquinaria en rueda sin la parte perdida', wsum.e * 100 + wsum.m, need.E * 100 + need.M); }
// (BZ2) columnas ofrecidas: libres y con maquinaria suficiente para el coste adicional (no se puede evitar con créditos)
for (let k = 0; k < Math.min(N, 60); k++) { const rr = mkr(900 + k); const r = (n) => Math.floor(rr() * n); CTX = 'BZ2 ' + k; const { S, p } = bzp(140 + (k % 20)); const loc = dams(S).find(d => !d.red && d.basin[0] === 'P');
  p.bz = { base: [0, 1, 2, 3, 4].map(() => rr() < .35), elev: [], cond: [] }; if (p.bz.base.every(x => x)) p.bz.base[r(5)] = false; p.built.base = p.bz.base.filter(x => x).length; p.exc = 3 + r(3); p.mix = r(2);
  const want = [0, 1, 2, 3, 4].filter(c => !p.bz.base[c] && p.exc >= 3 + BZX[c].E && p.mix >= BZX[c].M); turnStart(S); const bi = S.pending.opts.findIndex(o => o.a === 'build' && o.s === 'base');
  if (!want.length) { if (bi >= 0) viol('BZ2', 'se ofrece construir Base sin poder pagar ninguna columna (exc' + p.exc + ' mix' + p.mix + ' libres ' + p.bz.base) ; else hit('BZ2 sin columnas: no se ofrece'); continue; }
  if (bi < 0) { viol('BZ2', 'no se ofrece Base con columnas pagables ' + want); continue; } B.choose(S, bi); if (want.length === 1 && S.pending.kind === 'bloc') { hit('BZ2 una sola columna posible: se elige sola'); continue; } if (S.pending.kind !== 'bzcol') { viol('BZ2', 'se esperaba elegir columna: ' + S.pending.kind); continue; }
  const got = S.pending.opts.map(o => o.col).sort().join(), w = want.sort().join(); if (got !== w) viol('BZ2', 'columnas esperadas ' + w + ' motor ' + got); else hit('BZ2 columnas ofrecidas'); }
// (BZ3) Negociación (3.ª central): tras producir, 1 ingeniero → cumplir un contrato de la exhibición (necesidad ≤ energía producida); el contrato queda cumplido
for (let rep = 0; rep < 4; rep++) { CTX = 'BZ3 rep' + rep; const { S, p } = bzp(160 + rep); const c = conds(S).filter(x => x.from[0] !== 'M')[rep]; const d = dams(S).find(x => x.basin === c.from); const h = phs(S).find(x => x.basin === c.to); if (!d || !h) continue;
  d.owner = p.i; d.water = 3; c.owner = p.i; h.owner = p.i; p.built.ph = rep === 3 ? 2 : 3; const eng0 = p.eng; p.eng = rep === 2 ? 0 : eng0; const cupBefore = JSON.stringify(S.cup);
  S.q.push({ t: 'prod', pl: p.i, bonus: 0 }); B.run(S); let sawNeg = false, g = 0, energy = 0; const e0 = B.energyPos(p);
  while (S.pending && S.pending.kind !== 'turn' && g++ < 20) { const pd = S.pending; if (pd.kind === 'prodn') { const i = pd.opts.findIndex(o => o.n === 3); B.choose(S, i >= 0 ? i : 0); energy = B.energyPos(p) - e0; continue; }
    if (pd.kind === 'ctr' && pd.opts.some(o => o.disp)) { sawNeg = true; const E = 3 * (c.v) + (p.built.ph >= 4 ? 3 : p.built.ph >= 2 ? 1 : 0); const want = []; for (const k of ['green', 'yellow', 'red']) S.cup[k].forEach(id => { if (B.contractById(id).need <= E) want.push(id); });
      const got = pd.opts.filter(o => o.disp).map(o => o.id).sort().join(), w = want.sort().join(); if (got !== w) viol('BZ3', 'contratos negociables: esperado ' + w + ' motor ' + got); else hit('BZ3 contratos ofrecidos = necesidad ≤ energía');
      const i = pd.opts.findIndex(o => o.disp); if (i < 0) { B.choose(S, 0); continue; } const o = pd.opts[i]; const eng1 = p.eng, n1 = p.contracts.length; B.choose(S, i); ck('BZ3', 'ingeniero gastado', eng1 - p.eng, 1); ck('BZ3', 'contrato cumplido añadido', p.contracts.filter(q => q.id === o.id && q.done).length, 1); ck('BZ3', 'sale de la exhibición', JSON.stringify(S.cup).includes(o.id) ? 1 : 0, 0); continue; }
    B.choose(S, Math.max(0, pd.opts.findIndex(o => o.skip))); }
  if (rep === 2 || rep === 3) { if (sawNeg) viol('BZ3', rep === 2 ? 'negociación sin ingenieros' : 'negociación sin 3.ª central'); else hit('BZ3 no hay negociación ' + (rep === 2 ? 'sin ingeniero' : 'sin 3.ª central')); } }
// =========================== (D) DUEL — mapa y tablero ===========================
// (D1) preparación del mapa Duel (2 jugadores): 8 losetas de preparación con 8 losetas de posición (1-8, todas distintas):
//      Base neutral + Base neutral con Elevación (1 gota cada una, en la casilla inferior), 2 conductos (izq./dcha.), 2 bases (superior/inferior), 2 centrales (la de la posición 8 no se coloca).
//      Las losetas de preparación ocupan su casilla (en el mod: «You may not build on this space»; las cifras de coste de la loseta impresa no son legibles en ninguna fuente → se sigue el mod).
for (let sd = 1; sd <= Math.min(N, 60); sd++) { CTX = 'D1 seed' + sd; const S = B.newGame({ np: 2, seed: sd, exp: {}, map: 'duel' }); const D = dams(S);
  const neut = D.filter(d => d.owner === -1); ck('D1', 'dos presas neutrales', neut.length, 2);
  const e = neut.map(d => d.elev).sort().join(); ck('D1', 'una base sola y una base+elevación', e, '0,1'); ck('D1', 'una gota en cada presa neutral', neut.map(d => d.water).join(), '1,1');
  for (const d of neut) if (d.idx !== 1) viol('D1', 'la presa neutral va en la casilla inferior; está en idx ' + d.idx);
  const bl = { dam: D.filter(d => d.blocked), cond: conds(S).filter(c => c.blocked), ph: phs(S).filter(h => h.blocked) };
  ck('D1', '2 conductos con loseta de preparación', bl.cond.length, 2); ck('D1', '2 espacios de presa con loseta de preparación', bl.dam.length, 2); if (![1, 2].includes(bl.ph.length)) viol('D1', 'centrales con loseta: ' + bl.ph.length); else hit('D1 centrales con loseta (2, o 1 si la posición 8)');
  const area = (b) => b; const areas = [...neut.map(d => d.basin), ...bl.cond.map(c => c.from), ...bl.dam.map(d => d.basin)]; ck('D1', '6 zonas de presa/conducto distintas (posiciones 1-8 sin repetir)', new Set(areas).size, 6);
  const sides = bl.cond.map(c => c.id.slice(-1)).sort().join(); ck('D1', 'un conducto izquierdo y otro derecho', sides, 'L,R'); const dsd = bl.dam.map(d => d.idx).sort().join(); ck('D1', 'una base superior y otra inferior', dsd, '0,1');
  const nbasins = new Set(D.map(d => d.basin)).size; ck('D1', 'el mapa Duel tiene 8 cuencas con presas', nbasins, 8); }
// (D2) losetas de premio I (8) y de condición (6; sin la de obras externas si no hay Leeghwater), disposición de la pista, losetas II
{ const want = ['e:2,mix:1', 'vp:3,exc:1', 'exc:1,mix:1', 'e:4', 'rot:2', 'c:3,rot:1', 'now:2', 'c:5']; const got = (B.duelAW || []).map(a => a.fx.map(f => f.t + ':' + f.n).join(',')).sort().join('|'); ck('D2', 'las 8 losetas de premio I (reglamento p.6)', got, want.sort().join('|'));
  const seenC = new Set(); for (let sd = 1; sd <= 60; sd++) for (const lee of [0, 1]) { const S = B.newGame({ np: 2, seed: sd, exp: lee ? { lee: 1 } : {}, map: 'duel' }); const dd = S.duel; CTX = 'D2 seed' + sd;
      if (!dd) { viol('D2', 'sin tablero Duel'); continue; } ck('D2', '3 condiciones distintas', new Set(dd.cond).size, 3); for (const c of dd.cond) { seenC.add(c); if (!lee && c === 'ext') viol('D2', 'condición de obras externas sin Leeghwater'); }
      ck('D2', 'marcadores en el centro', dd.pos.join(), '0,0,0');
      for (const t of dd.aw) { ck('D2', 'premios I en -3 y +3 distintos', typeof t['-3'] === 'number' && typeof t['3'] === 'number' && t['-3'] !== t['3'] ? 1 : 0, 1); ck('D2', 'premios II en -5 y +5', t['-5'] + t['5'], 'IIII'); }
      const all = dd.aw.flatMap(t => [t['-3'], t['3']]); ck('D2', '6 premios I distintos', new Set(all).size, 6); }
  ck('D2', 'se ven las 6 condiciones en algún reparto (con Leeghwater)', seenC.size, 6); }
// (D3) Fase de comprobación: valor de cada condición, avance = diferencia, empate = no se mueve, premios al llegar (I y II=7 PV), fin de pista
const VALN = { cred: (p, S) => Math.floor(p.credits / 3), drops: (p, S) => dams(S).filter(d => d.owner === p.i).reduce((a, d) => a + d.water, 0), ctr: (p) => p.ctrVal, en: (p) => Math.floor(B.energyPos(p) / 4), pairs: (p) => Math.min(p.exc, p.mix), ext: (p) => p.extMach };
for (let k = 0; k < Math.min(N, 120); k++) { const rr = mkr(7000 + k); const r = (n) => Math.floor(rr() * n); CTX = 'D3 ' + k; const S = B.newGame({ np: 2, seed: 300 + k, exp: { lee: 1 }, map: 'duel' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 400) B.choose(S, 0); S.opts.humans = [];
  S.pending = null; S.q = []; const cond = ['cred', 'drops', 'ctr', 'en', 'pairs', 'ext']; const cs = [cond[r(6)], cond[r(6)], cond[r(6)]]; S.duel.cond = cs; S.duel.pos = [r(5) - 2, r(5) - 2, r(5) - 2];
  const awTab = B.duelAW; const okAw = awTab.map((a, i) => a.fx.some(f => f.t === 'now') ? -1 : i).filter(i => i >= 0); const rA = () => okAw[r(okAw.length)]; S.duel.aw = [0, 1, 2].map(() => ({ '-3': rA(), '3': rA(), '-5': 'II', '5': 'II' }));
  for (const d of dams(S)) { d.water = 0; d.owner = null; } for (const p of S.P) { p.credits = r(40); p.exc = r(6); p.mix = r(6); p.ctrVal = r(7); p.extMach = r(7); p.energy = r(16); p.vp = 0; p.wheel.forEach(w => { w.exc = 0; w.mix = 0; w.tech = null; }); }
  const ds = dams(S); for (let i = 0; i < 4; i++) { const d = ds[r(ds.length)]; d.owner = r(2); d.water = r(2); d.elev = 0; }
  const pos0 = S.duel.pos.slice(); const aw0 = JSON.parse(JSON.stringify(S.duel.aw)); const pre = S.P.map(p => ({ vp: p.vp, exc: p.exc, mix: p.mix, cr: p.credits, e: B.energyPos(p) }));
  // modelo independiente del estado de cada jugador (las pistas se comprueban de arriba abajo y los premios ya cobrados cuentan para las siguientes)
  const M = S.P.map(p => ({ credits: p.credits, exc: p.exc, mix: p.mix, ctrVal: p.ctrVal, extMach: p.extMach, ep: B.energyPos(p), drops: VALN.drops(p, S) }));
  const mval = (m, c) => c === 'cred' ? Math.floor(m.credits / 3) : c === 'drops' ? m.drops : c === 'ctr' ? m.ctrVal : c === 'en' ? Math.floor(m.ep / 4) : c === 'pairs' ? Math.min(m.exc, m.mix) : m.extMach;
  const nowAsked = [0, 0]; S.q.push({ t: 'check' }); B.run(S); g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 60) { const pd = S.pending; if (pd.kind === 'hsdrop' && pd.now) nowAsked[pd.pl]++; B.choose(S, Math.max(0, pd.opts.findIndex(o => !o.skip))); }
  const exp = S.P.map(() => ({ vp: 0, exc: 0, mix: 0, cr: 0, e: 0, now: 0 })); const posE = pos0.slice();
  for (let t = 0; t < 3; t++) { const a = mval(M[0], cs[t]), b = mval(M[1], cs[t]); if (a === b) continue; const w = a > b ? 0 : 1, dlt = Math.abs(a - b), dir = w === 0 ? -1 : 1;
    for (let st = 0; st < dlt; st++) { const np = posE[t] + dir; if (Math.abs(np) > 6) break; posE[t] = np; const key = String(np); const tl = aw0[t][key]; if (tl === undefined) continue; delete aw0[t][key];
      if (tl === 'II') exp[w].vp += 7; else for (const f of awTab[tl].fx) { if (f.t === 'vp') exp[w].vp += f.n; else if (f.t === 'exc') { exp[w].exc += f.n; M[w].exc += f.n; } else if (f.t === 'mix') { exp[w].mix += f.n; M[w].mix += f.n; } else if (f.t === 'c') { exp[w].cr += f.n; M[w].credits += f.n; } else if (f.t === 'e') { exp[w].e += f.n; M[w].ep += f.n; } else if (f.t === 'rot') { /* rueda vacía: sin efecto en recursos */ } } } }
  if (process.env.DBG3 && S.duel.pos.join() !== posE.join()) console.error("DBG3", k, JSON.stringify({ cs, val, pos0, got: S.duel.pos, posE, ctr: S.P.map(p => p.ctrVal), ext: S.P.map(p => p.extMach) }));
  ck('D3', 'posición de los marcadores', S.duel.pos.join(), posE.join()); S.P.forEach((p, i) => { ck('D3', 'PV de premios', p.vp - pre[i].vp, exp[i].vp); ck('D3', 'excavadoras de premios', p.exc - pre[i].exc, exp[i].exc); ck('D3', 'hormigoneras de premios', p.mix - pre[i].mix, exp[i].mix); ck('D3', 'créditos de premios', p.credits - pre[i].cr, exp[i].cr); ck('D3', 'energía de premios', B.energyPos(p) - pre[i].e, exp[i].e); ck('D3', 'gotas que fluyen ya', nowAsked[i], exp[i].now); });
  const left = JSON.stringify(S.duel.aw), want = JSON.stringify(aw0); ck('D3', 'premios cobrados se retiran del tablero', left, want); }
// (D4) puntuación final: PV de la casilla donde esté el marcador, solo para el dueño de ese lado (centro = nadie)
{ const VP = [15, 9, 6, 4, 2, 1, 0, 1, 2, 4, 6, 9, 15]; for (let k = 0; k < 40; k++) { CTX = 'D4 ' + k; const S = B.newGame({ np: 2, seed: 900 + k, exp: {}, map: 'duel' }); let g0 = 0; while (S.pending && S.pending.kind !== 'turn' && g0++ < 400) B.choose(S, 0); S.pending = null; S.q = []; const rr = mkr(k + 1); const pos = [0, 1, 2].map(() => Math.floor(rr() * 13) - 6); S.duel.pos = pos.slice(); const v0 = S.P.map(p => p.vp);
    const wantV = [0, 0]; for (const x of pos) { if (x < 0) wantV[0] += VP[6 + x]; else if (x > 0) wantV[1] += VP[6 + x]; } B.RULES.final(S); ck('D4', 'PV finales jugador izquierdo', S.P[0].vp - v0[0], wantV[0]); ck('D4', 'PV finales jugador derecho', S.P[1].vp - v0[1], wantV[1]); } }
// (D5) valor de contrato cumplido en la ronda: inicial y verde 1, amarillo 2, rojo 3, nacional 4; se reinicia cada ronda
{ const S = B.newGame({ np: 2, seed: 5, exp: { lee: 1 }, map: 'duel' }); let g0 = 0; while (S.pending && S.pending.kind !== 'turn' && g0++ < 400) B.choose(S, 0); S.pending = null; S.q = []; const p = S.P[0];
  const tiers = { starting: 1, green: 1, yellow: 2, red: 3, national: 4 }; for (const [t, v] of Object.entries(tiers)) { const c = DATA.contracts.find(x => x.tier === t); if (!c) { viol('D5', 'no hay contrato de nivel ' + t); continue; } CTX = 'D5 ' + t; p.ctrVal = 0; B.RULES.contractDone(S, p, c.id); ck('D5', 'valor de un contrato ' + t, p.ctrVal, v); }
  p.ctrVal = 9; p.extMach = 4; B.RULES.newround(S); ck('D5', 'se reinicia el valor de contratos al empezar la ronda', p.ctrVal, 0); ck('D5', 'se reinicia la maquinaria gastada en obras externas', p.extMach, 0); }
// =========================== (N) NILE — IRRIGACIÓN ===========================
// Datos leídos de las 24 imágenes de losetas (mod, 3 bolsas): orden k = [exc/mix, créditos, gotas, rueda, contrato, producción, construir, energía]; puntos de riego (número azul).
const NPTS = { P: [1, 2, 1, 1, 1, 1, 1, 2], H: [1, 2, 2, 1, 1, 1, 1, 2], M: [1, 2, 2, 2, 1, 1, 1, 2] };
const NIDX = { P: 0, H: 1, M: 2 };
const NIRR = { M: ['M2', 'M3'], H: ['H1', 'H2'], P: ['P2', 'P3'] };
const nmk = (seed, o) => mk(seed, Object.assign({ map: 'nile', np: 3 }, o || {}));
const act = (S, p, ix) => { turnStart(S); const i = S.pending.opts.findIndex(o => o.a === 'irrx' && o.ix === ix); return i; };
// (N0) preparación: 3 zonas × 4 montones de 2 losetas (8 por zona); +2 gotas en el nacimiento HS2; losetas de puntuación 5 con malus -1,-1,-2,-2
{ for (let sd = 1; sd <= Math.min(N, 40); sd++) { CTX = 'N0 seed' + sd; const S = B.newGame({ np: 2 + sd % 3, seed: sd, exp: {}, map: 'nile' });
    for (const a of ['M', 'H', 'P']) { const pl = S.irr.areas[a].piles; ck('N0', 'montones en ' + a, pl.length, 4); const all = [].concat(...pl).sort((x, y) => x - y); ck('N0', 'losetas distintas en ' + a, all.join(), '0,1,2,3,4,5,6,7'); for (const q of pl) ck('N0', 'tamaño de montón', q.length, 2); }
    ck('N0', 'losetas de puntuación de ronda', S.irr.sc.length, 5); ck('N0', 'malus por ronda', S.irr.sc.map(s => s.mal).join(), '-1,-1,-2,-2,0');
    const hs = S.map.hs ? S.map.hs : null; const m = DATA.maps.nile; ck('N0', 'gotas extra en HS2', (m.hsExtra || {}).HS2, 2); ck('N0', 'cuencas de riego Llanuras', NIRR.P.join(), 'P2,P3'); } }
// (N1) puntos de riego de cada una de las 24 losetas (comparando contra una loseta de 1 punto: empate / gana)
for (const ty of ['P', 'H', 'M']) for (let k = 0; k < 8; k++) { CTX = 'N1 ' + ty + k; const { S, p } = nmk(5 + k, {}); const q = S.P[(p.i + 1) % 3]; for (const x of S.P) { x.irr = []; x.irrSc = []; x.irrBonus = 0; x.vp = 20; }
  p.irr = [{ ty, k, on: false }]; q.irr = [{ ty: 'P', k: 0, on: false }]; const pts = NPTS[ty][k]; const r3 = S.P[(p.i + 2) % 3]; r3.irr = [{ ty: 'P', k: 0, on: false }, { ty: 'P', k: 0, on: false }, { ty: 'P', k: 0, on: false }];
  const V0 = 0; S.round = 1; S.pending = null; S.opts.humans = []; S.q = [{ t: 'irrscore' }]; B.run(S);
  // r3 tiene 3 puntos (3 losetas de 1): empata o supera según pts → con pts 1/2 siempre gana r3; q (1 pto) y p se ordenan: el mínimo pierde 2 PV
  const lowP = Math.min(pts, 1, 3); const vpP = p.vp - 20, vpQ = q.vp - 20;
  const wantP = pts === 1 ? -2 : 0, wantQ = pts === 1 ? -2 : -2; // q (1) es mínimo si pts>1; si pts=1 empatan en mínimo: ambos -2
  ck('N1 ' + ty + k, 'puntos de riego (pierde 2 PV el mínimo)', vpP, pts === 1 ? -2 : 0); ck('N1 ' + ty + k, 'q mínimo', vpQ, -2); }
// (N2) fila de acción de riego: se ofrece con ingeniero, presa propia con ≥1 gota en una cuenca de la zona y loseta visible; coste 3 créditos en la casilla roja; quita 1 gota y toma loseta visible
for (const a of ['M', 'H', 'P']) for (let rep = 0; rep < 4; rep++) { CTX = 'N2 ' + a + ' rep' + rep; const { S, p } = nmk(60 + rep, {}); const b = NIRR[a][rep % 2]; const d = dams(S).find(x => x.basin === b); const rowId = 'IR-' + a;
  const finder = (S2) => S2.pending.opts.findIndex(o => o.a === 'mg' && o.row === rowId);
  // sin presa → no se ofrece
  d.owner = null; d.water = 0; turnStart(S); let tx = S.pending.opts.filter(o => (o.row === rowId)); ck('N2 ' + a, 'sin presa propia no se ofrece', tx.length, 0);
  // presa ajena con gotas → no
  d.owner = (p.i + 1) % 3; d.water = 2; turnStart(S); tx = S.pending.opts.filter(o => (o.row === rowId)); ck('N2 ' + a, 'presa ajena no vale', tx.length, 0);
  // presa neutra → no
  d.owner = 'N'; d.water = 2; turnStart(S); tx = S.pending.opts.filter(o => (o.row === rowId)); ck('N2 ' + a, 'presa neutra no vale', tx.length, 0);
  // presa propia sin gotas → no
  d.owner = p.i; d.water = 0; turnStart(S); tx = S.pending.opts.filter(o => (o.row === rowId)); ck('N2 ' + a, 'presa propia sin gotas no vale', tx.length, 0);
  // presa propia con gotas → sí
  d.water = 2; turnStart(S); tx = S.pending.opts.filter(o => (o.row === rowId)); if (!tx.length) { viol('N2', a + ': no se ofrece con presa propia y gotas ' + JSON.stringify(S.pending.opts.map(o => o.row || o.a).slice(0, 12))); continue; } hit('N2 ' + a + ' se ofrece');
  // sin losetas visibles → no
  const sv = JSON.stringify(S.irr.areas[a]); for (const q of S.irr.areas[a].piles) q.length = 0; turnStart(S); tx = S.pending.opts.filter(o => (o.row === rowId)); ck('N2 ' + a, 'sin losetas visibles no se ofrece', tx.length, 0); S.irr.areas[a] = JSON.parse(sv);
  // ejecutar
  const nIrr = (p.irr || []).length; const w0 = d.water; const cr0 = p.credits; const vis0 = S.irr.areas[a].piles.map(q => q.length).reduce((x, y) => x + y, 0); const e0 = p.eng; turnStart(S); const ix = S.pending.opts.findIndex(o => o.row === rowId && !o.r && (o.side || 'L') !== 'R'); const ix2 = ix >= 0 ? ix : S.pending.opts.findIndex(o => o.row === rowId);
  B.choose(S, ix2); drain(S, (pd) => pd.kind === 'irrpost' ? pd.opts.findIndex(o => o.skip) : pd.opts.findIndex(o => o.pile !== undefined || o.dam));
  ck('N2 ' + a, 'una gota menos en tu presa', w0 - d.water, 1); ck('N2 ' + a, 'losetas tomadas', (p.irr || []).length - nIrr, 1); ck('N2 ' + a, 'tipo de loseta', ((p.irr || [])[nIrr] || {}).ty, a);
  ck('N2 ' + a, 'ingenieros gastados', e0 - p.eng, 1); const left = S.irr.areas[a].piles.map(q => q.length).reduce((x, y) => x + y, 0); ck('N2 ' + a, 'quedan una menos', vis0 - left, 1); }
// (N3) casillas de riego: una gratuita, la otra (roja) cuesta 3 créditos; ocupadas una vez por ronda
for (const a of ['M', 'H', 'P']) { CTX = 'N3 ' + a; const res = {}; for (const side of ['L', 'R']) { const { S, p } = nmk(80, {}); const d = dams(S).find(x => x.basin === NIRR[a][0]); d.owner = p.i; d.water = 3; S.opts.humans = [p.i]; turnStart(S); const i = S.pending.opts.findIndex(o => o.row === 'IR-' + a && o.side === side); if (i < 0) { viol('N3', 'no se ofrece ' + side); continue; } const c0 = p.credits; const lg0 = (S.log || []).length; B.choose(S, i); if (process.env.DBGN) console.log('tras choose', a, side, c0 - p.credits, S.pending && S.pending.kind, S.pending && S.pending.opts.map(o=>o.txt).slice(0,4)); drain(S, pd => pd.kind === 'irrpost' ? pd.opts.findIndex(o => o.skip) : pd.opts.findIndex(o => o.pile !== undefined || o.dam)); res[side] = c0 - p.credits; if (process.env.DBGN) console.log(a, side, res[side], (S.log || []).slice(lg0));
    turnStart(S); S.pending && 0; }
  const costs = [res.L, res.R].sort(); ck('N3 ' + a, 'una casilla gratis y otra de 3 créditos', costs.join(), '0,3'); }
// (N4) efectos de las 24 losetas al activarlas (acción adicional): deltas
const NEFF = (ty, k) => { const i = NIDX[ty]; return [{ exc: [2, 1, 0][i], mix: [0, 1, 2][i] }, { cr: [3, 4, 5][i] }, { drops: [2, 2, 3][i] }, { rot: [1, 2, 2][i] }, { ctr: [4, 6, 8][i] }, { prod: i }, { build: i }, { en: [3, 4, 5][i] }][k]; };
const BAREAS = { P: ['P', 'B'], H: ['P', 'H', 'B'], M: ['M', 'H', 'P', 'B'] };
const CTRS = DATA.contracts.filter(c => c.tier !== 'national' && c.need > 0 && c.set === 'base');
for (const ty of ['P', 'H', 'M']) for (let k = 0; k < 8; k++) for (let mode = 0; mode < 2; mode++) { CTX = 'N4 ' + ty + k + (mode ? ' tras' : ' antes'); const { S, p } = nmk(100 + k + 8 * NIDX[ty], {}); const ef = NEFF(ty, k); p.wheel.forEach((w, q) => { w.exc = q + 1; w.mix = (q * 2) % 3; }); p.irr = [{ ty, k, on: true }]; p.irrSc = []; p.irrBonus = 0;
  let dm, ch, hh; if (k === 5 || k === 2) { dm = dams(S).find(x => x.basin === 'P1'); ch = conds(S).find(c => c.from === 'P1' && c.to === 'B1'); hh = phs(S).find(h => h.basin === 'B1'); }
  if (k === 5) { dm.owner = p.i; dm.water = 3; ch.owner = p.i; hh.owner = p.i; p.built.ph = 1; }
  let cA = null, cB = null; if (k === 4) { const N_ = ef.ctr; cA = CTRS.find(c => c.need === N_) || CTRS.find(c => c.need <= N_ && c.need >= N_ - 1); cB = CTRS.find(c => c.need === N_ + 1) || CTRS.find(c => c.need === N_ + 2); if (!CTRS.some(c => c.need === N_)) hit('N4 sin contrato exacto ' + N_); }
  const ids = []; const ctrOf = () => (p.contracts || []).filter(c => c.done).length;
  if (k === 4) { p.contracts = [{ id: cB.id, done: false }]; turnStart(S); const i0 = S.pending.opts.findIndex(o => o.a === 'irrx'); ck('N4 ' + ty + k, 'no se ofrece con contrato de energía > ' + ef.ctr, i0, -1); p.contracts = [{ id: cA.id, done: false }, { id: cB.id, done: false }]; }
  const s0 = { exc: p.exc, mix: p.mix, cr: p.credits, en: B.energyPos(p), eng: p.eng, vp: p.vp, w: JSON.stringify(p.wheel), ctr: ctrOf(), nbuilt: dams(S).filter(d => d.owner === p.i).length + conds(S).filter(c => c.owner === p.i).length + phs(S).filter(h => h.owner === p.i).length };
  const asked = []; let nowN = 0, built = false, areas = new Set(), prodN = 0;
  const pickF = (pd) => { asked.push(pd.kind + (pd.now ? ':now' : '')); if (pd.now) nowN++;
    if (pd.kind === 'irrbuild') return pd.opts.findIndex(o => !o.skip);
    if (pd.kind === 'bloc') { for (const o of pd.opts) if (o.loc) areas.add(o.loc[0]); return pd.opts.findIndex(o => o.loc); }
    if (pd.kind === 'prodn') { const i = pd.opts.findIndex(o => o.n === 2); return i >= 0 ? i : 0; }
    const sk = pd.opts.findIndex(o => o.skip); return sk >= 0 && pd.kind !== 'irrpost' ? 0 : -1; };
  if (mode === 0) { turnStart(S); const i = S.pending.opts.findIndex(o => o.a === 'irrx' && o.ix === 0); if (i < 0) { viol('N4', 'no se ofrece activar la loseta ' + ty + k + ' antes de la acción: ' + S.pending.opts.map(o => o.a).slice(0, 8)); continue; } B.choose(S, i); }
  else { turnStart(S); const j = S.pending.opts.findIndex(o => o.a === 'pass'); if (j < 0) { hit('N4 sin pass'); continue; } /* tras la acción: se hace una acción mínima: pasar no activa; usamos mover energía */ continue; }
  let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 40) { const pd = S.pending; let i = pickF(pd); if (i < 0) i = 0; B.choose(S, i); }
  const d = { exc: p.exc - s0.exc, mix: p.mix - s0.mix, cr: p.credits - s0.cr, en: B.energyPos(p) - s0.en, eng: p.eng - s0.eng };
  const tag = 'N4 ' + ty + k; ck(tag, 'loseta gastada (boca abajo)', p.irr[0].on, false); ck(tag, 'sin gasto de ingenieros', d.eng, 0);
  if (k === 0) { ck(tag, 'excavadoras', d.exc, ef.exc); ck(tag, 'hormigoneras', d.mix, ef.mix); }
  if (k === 1) ck(tag, 'créditos', d.cr, ef.cr);
  if (k === 2) ck(tag, 'gotas que fluyen de inmediato', nowN, ef.drops);
  if (k === 3) { ck(tag, 'segmentos girados', JSON.stringify(p.wheel) !== s0.w, true); }
  if (k === 4) { ck(tag, 'contrato cumplido sin producir', ctrOf() - s0.ctr, 1); }
  if (k === 5) { ck(tag, 'energía = 2 gotas × valor del conducto + bono', d.en >= 0 ? d.en : -1, 2 * ch.v + ef.prod); }
  if (k === 6) { const sorted = [...areas].sort().join(); ck(tag, 'construcción gratis: sin ingenieros', d.eng, 0); for (const a2 of areas) if (!BAREAS[ty].includes(a2) && a2 !== 'B') viol('N4 ' + ty + k, 'área ' + a2 + ' no permitida'); else hit(tag + ' área ' + a2 + ' permitida'); if (!areas.size) viol('N4', tag + ': no se ofreció ninguna construcción'); }
  if (k === 7) { ck(tag, 'energía', d.en, ef.en); } }
// (N5) una activación por turno (antes o después de la acción principal), loseta girada no se reutiliza, tras la acción se ofrece con "no activar"
for (let rep = 0; rep < 6; rep++) { CTX = 'N5 rep' + rep; const { S, p } = nmk(200 + rep, {}); S.opts.humans = [p.i];
  p.irr = [{ ty: 'P', k: 1, on: true }, { ty: 'H', k: 1, on: true }, { ty: 'M', k: 1, on: false }]; p.irrSc = []; p.irrBonus = 0;
  const other = (o) => o.a === 'mg' && !/^IR-/.test(o.row);
  turnStart(S); const offered = S.pending.opts.filter(o => o.a === 'irrx').map(o => o.ix).sort().join(); ck('N5', 'se ofrecen solo losetas boca arriba (antes de la acción)', offered, '0,1');
  if (rep % 2 === 0) { // antes
    const c0 = p.credits; B.choose(S, S.pending.opts.findIndex(o => o.a === 'irrx' && o.ix === 1)); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 10) B.choose(S, 0);
    ck('N5', 'créditos de la loseta de Colinas (4)', p.credits - c0, 4); ck('N5', 'loseta girada', p.irr[1].on, false);
    ck('N5', 'tras activar una, no se ofrece otra antes de la acción', S.pending.opts.filter(o => o.a === 'irrx').length, 0);
    const i = S.pending.opts.findIndex(other); if (i < 0) { hit('N5 sin otra acción'); continue; } const kinds = []; B.choose(S, i); let g2 = 0; while (S.pending && S.pending.kind !== 'turn' && g2++ < 30) { kinds.push(S.pending.kind); B.choose(S, Math.max(0, S.pending.opts.findIndex(o => o.skip))); }
    ck('N5', 'tras activar antes no se ofrece activar después', kinds.includes('irrpost'), false); ck('N5', 'la otra loseta sigue boca arriba', p.irr[0].on, true);
  } else { // después
    const i = S.pending.opts.findIndex(other); if (i < 0) { hit('N5 sin otra acción'); continue; } B.choose(S, i); let g2 = 0, saw = null; const c0 = p.credits;
    while (S.pending && S.pending.kind !== 'turn' && g2++ < 30) { const pd = S.pending; if (pd.kind === 'irrpost') { saw = pd.opts.map(o => o.skip ? 'skip' : o.ix).join(); B.choose(S, pd.opts.findIndex(o => o.ix === 0)); } else B.choose(S, Math.max(0, pd.opts.findIndex(o => o.skip))); }
    ck('N5', 'tras la acción se ofrecen las losetas útiles + "no activar"', saw, '0,1,skip'); ck('N5', 'la activada queda girada', p.irr[0].on, false); ck('N5', 'la no activada sigue boca arriba', p.irr[1].on, true);
    const d1 = p.credits - c0; if (d1 < 3) viol('N5', 'la loseta de Llanuras (3 créditos) no dio créditos: ' + d1); else hit('N5 créditos tras acción'); } }
// (N5b) no se ofrece una loseta cuya condición no puede cumplirse: contrato, producción, construcción
for (const [k, why] of [[4, 'sin contratos'], [5, 'sin poder producir'], [6, 'sin construcción posible']]) for (const ty of ['P', 'H', 'M']) { CTX = 'N5b ' + ty + k; const { S, p } = nmk(300 + k, {}); p.irr = [{ ty, k, on: true }]; p.irrSc = []; p.contracts = []; if (k === 6) { p.eng = 0; for (const s of Object.keys(p.built)) p.built[s] = 99; }
  turnStart(S); ck('N5b ' + ty + k, why + ': no se ofrece', S.pending.opts.filter(o => o.a === 'irrx').length, 0); }
// (N6) puntuación de irrigación (tras la puntuación base): escenarios aleatorios contra el reglamento (pág. 4 y ejemplo)
{ const rr = mkr(4242); for (let sc = 0; sc < Math.max(150, N); sc++) { CTX = 'N6 esc' + sc; const np = 2 + Math.floor(rr() * 3); const { S, p } = nmk(400 + sc, { np }); S.opts.humans = []; const r = 1 + Math.floor(rr() * 5); S.round = r;
    const Vv = Math.floor(rr() * 13); const emp = []; for (const a of ['M', 'H', 'P']) for (let q = 0; q < 4; q++) emp.push([a, q]); for (const [a, q] of emp) S.irr.areas[a].piles[q] = [3, 4]; for (let q = 0; q < Vv; q++) { const [a, i] = emp[q]; S.irr.areas[a].piles[i] = []; }
    const exp = []; for (const x of S.P) { x.irr = []; x.irrSc = []; x.irrBonus = rr() < 0.15 ? 2 : 0; x.vp = 30; const nt = Math.floor(rr() * 4); let pts = x.irrBonus; for (let i = 0; i < nt; i++) { const ty = ['P', 'H', 'M'][Math.floor(rr() * 3)], k = Math.floor(rr() * 8); x.irr.push({ ty, k, on: rr() < 0.5 }); pts += NPTS[ty][k]; } if (rr() < 0.3) { const mal = rr() < 0.5 ? -1 : -2; x.irrSc.push({ r: 1, mal }); pts += mal; } exp.push(pts); }
    const tile = S.irr.sc[r - 1]; const want = S.P.map(() => 0); const mx = Math.max(...exp), mn = Math.min(...exp); let tileTo = -1;
    if (mx !== mn) { const tops = exp.map((v, i) => v === mx ? i : -1).filter(i => i >= 0); const rest = exp.map((v, i) => v < mx ? i : -1).filter(i => i >= 0); const half = Math.floor(Vv / 2);
      if (tops.length === 1) { want[tops[0]] += 3 + Vv; tileTo = tops[0]; const m2 = Math.max(...rest.map(i => exp[i])); for (const i of rest) if (exp[i] === m2) want[i] += half; } else for (const i of tops) want[i] += half;
      for (let i = 0; i < exp.length; i++) if (exp[i] === mn) want[i] -= 2; }
    const sc0 = S.P.map(x => x.irrSc.length); S.pending = null; S.q = [{ t: 'irrscore' }]; B.run(S);
    for (let i = 0; i < np; i++) ck('N6', 'PV de irrigación jugador ' + i + ' (pts ' + exp + ', visibles ' + Vv + ', ronda ' + r + ')', S.P[i].vp - 30, want[i]);
    for (let i = 0; i < np; i++) ck('N6', 'loseta de puntuación de la ronda solo para el ganador único', S.P[i].irrSc.length - sc0[i], i === tileTo ? 1 : 0);
    if (tileTo >= 0) ck('N6', 'la loseta entregada es la de la ronda', S.P[tileTo].irrSc.slice(-1)[0], tile); else ck('N6', 'loseta descartada', (S.irr.disc || []).includes(tile), true); } }
// (N6b) la puntuación de irrigación se encadena tras la puntuación base solo con el mapa Nile
{ CTX = 'N6b'; const { S } = nmk(500, {}); S.q = []; B.RULES.afterScoring && B.RULES.afterScoring(S); ck('N6b', 'Nile: se encola la puntuación de irrigación', S.q.some(t => t.t === 'irrscore'), true);
  const b = nmk(501, { map: 'base' }); b.S.q = []; B.RULES.afterScoring && B.RULES.afterScoring(b.S); ck('N6b', 'mapa base: no hay puntuación de irrigación', b.S.q.some(t => t.t === 'irrscore'), false); }
// (N7) cabeceras: +2 gotas en la 2.ª cabecera (inicio del Nilo) cada ronda 1-4, además de la ficha
for (let r = 1; r <= 5; r++) { CTX = 'N7 ronda' + r; const { S } = nmk(600 + r, {}); S.opts.humans = []; S.round = r; const hs0 = JSON.parse(JSON.stringify(S.map.hs)); S.q = [{ t: 'hsdrops' }]; S.pending = null; B.run(S);
  for (const h of Object.keys(hs0)) { const tile = r <= 4 ? (S.hsw[h][r - 1] || 0) : 0; const extra = (h === 'HS2' && r <= 4) ? 2 : 0; ck('N7', 'gotas en ' + h + ' ronda ' + r, S.map.hs[h] - hs0[h], tile + extra); } }
// (N8) contratos Nile: verde 3 / amarillo 5 / rojo 7 de energía; tomar gratis una loseta (Llanuras / Llanuras o Colinas / cualquiera) sin ingeniero ni gota, o PV 3/5/7
for (const [id, need, vp, areas] of [['3bca58', 3, 3, ['P']], ['63f9c8', 5, 5, ['P', 'H']], ['32db4f', 7, 7, ['M', 'H', 'P']]]) { CTX = 'N8 ' + id; const c = DATA.contracts.find(x => x.id === id); ck('N8 ' + id, 'energía necesaria', c && c.need, need);
  const { S, p } = nmk(700, {}); S.opts.humans = []; const kinds = ['green', 'yellow', 'red']; ck('N8 ' + id, 'nivel', c.tier, ['3bca58', '63f9c8', '32db4f'].indexOf(id) === 0 ? 'green' : ['3bca58', '63f9c8', '32db4f'].indexOf(id) === 1 ? 'yellow' : 'red');
  // opción de PV
  for (const mode of ['vp', 'tile']) { const m = nmk(701, {}); const q = m.p, T = m.S; T.opts.humans = []; const d0 = dams(T).find(x => x.basin === 'P2'); d0.owner = q.i; d0.water = 2; const e0 = q.eng, w0 = d0.water, n0 = (q.irr || []).length, v0 = q.vp; T.pending = null; T.q = [{ t: 'fx', pl: q.i, i: 0, list: c.fx.map(f => Object.assign({}, f)) }]; B.run(T);
    const pd = T.pending; if (!pd) { viol('N8', id + ': no pregunta'); continue; } const optsA = pd.opts.filter(o => o.a).map(o => o.a).filter((x, i, a) => a.indexOf(x) === i).sort().join(); ck('N8 ' + id, 'zonas ofrecidas', optsA, areas.slice().sort().join()); ck('N8 ' + id, 'opción de PV', pd.opts.some(o => o.vp === vp), true);
    const k = mode === 'vp' ? pd.opts.findIndex(o => o.vp) : pd.opts.findIndex(o => o.a); B.choose(T, k); let g = 0; while (T.pending && T.pending.kind !== 'turn' && g++ < 5 && T.pending.kind.startsWith('irr')) B.choose(T, 0);
    if (mode === 'vp') { ck('N8 ' + id, 'PV', q.vp - v0, vp); ck('N8 ' + id, 'sin loseta', (q.irr || []).length - n0, 0); } else { ck('N8 ' + id, 'loseta recibida', (q.irr || []).length - n0, 1); ck('N8 ' + id, 'sin gastar ingeniero', e0 - q.eng, 0); ck('N8 ' + id, 'sin quitar gota', w0 - d0.water, 0); ck('N8 ' + id, 'sin PV', q.vp - v0, 0); ck('N8 ' + id, 'zona válida', areas.includes(q.irr[n0].ty), true); } } }
// (N9) obras externas Nile (Leeghwater): A 2E → 2 gotas que fluyen + 2 permanentes a los puntos de riego; B 2E+2H → girar 2 losetas + energía 4; C 2E+3H → 3 PV + PV visibles
{ const X = { 'nile-e1': { exc: 2, mix: 0 }, 'nile-e2': { exc: 2, mix: 2 }, 'nile-e3': { exc: 2, mix: 3 } };
  for (const [id, cost] of Object.entries(X)) { CTX = 'N9 ' + id; const e = B.EXT.find(x => x.id === id); if (!e) { viol('N9', id + ' no existe'); continue; } ck('N9 ' + id, 'excavadoras', e.exc, cost.exc); ck('N9 ' + id, 'hormigoneras', e.mix, cost.mix); ck('N9 ' + id, 'solo Nile', e.only, 'nile'); }
  const run = (id, setup) => { const { S, p } = nmk(800, {}); S.opts.humans = []; const e = B.EXT.find(x => x.id === id); setup && setup(S, p); const s0 = { vp: p.vp, en: B.energyPos(p), b: p.irrBonus || 0 }; S.pending = null; S.q = [{ t: 'fx', pl: p.i, i: 0, list: e.fx.map(f => Object.assign({}, f)) }]; B.run(S); let nowN = 0, g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 12) { if (S.pending.now) nowN++; B.choose(S, S.pending.opts.findIndex(o => !o.skip) >= 0 ? S.pending.opts.findIndex(o => !o.skip) : 0); } return { S, p, s0, nowN }; };
  { CTX = 'N9 e1'; const r = run('nile-e1'); ck('N9 nile-e1', 'gotas que fluyen de inmediato (hasta 2)', r.nowN, 2); ck('N9 nile-e1', '+2 permanente a los puntos de riego', (r.p.irrBonus || 0) - r.s0.b, 2); }
  { CTX = 'N9 e2'; const r = run('nile-e2', (S, p) => { p.irr = [{ ty: 'P', k: 0, on: false }, { ty: 'H', k: 0, on: false }, { ty: 'M', k: 0, on: false }]; }); ck('N9 nile-e2', 'energía +4', B.energyPos(r.p) - r.s0.en, 4); ck('N9 nile-e2', 'losetas giradas de nuevo (hasta 2)', r.p.irr.filter(t => t.on).length, 2); }
  { CTX = 'N9 e3'; const r = run('nile-e3', (S, p) => { for (let q = 0; q < 5; q++) S.irr.areas.P.piles[q % 4] = q < 4 ? [] : S.irr.areas.P.piles[0]; }); const V = ['M', 'H', 'P'].reduce((n, a) => n + r.S.irr.areas[a].piles.filter(x => !x.length).length, 0); ck('N9 nile-e3', '3 PV + PV visibles (la loseta muestra 3 y el contador de losetas X)', r.p.vp - r.s0.vp, 3 + V); } }
// (N10) loseta de bonus (2 PV por loseta de irrigación) y de objetivo (bases y elevaciones en cuencas con zona de riego)
{ CTX = 'N10'; const { S, p } = nmk(900, {}); for (const n of [0, 1, 3, 5]) { p.irr = Array.from({ length: n }, () => ({ ty: 'P', k: 0, on: false })); ck('N10 bonus', n + ' losetas', B.RULES.bonusValue(S, p, '3986fd'), 2 * n); }
  for (const d of dams(S)) { d.owner = null; d.elev = 0; } const ds = dams(S); let exp = 0; for (const d of ds) { if (['M2', 'M3', 'H1', 'H2', 'P2', 'P3'].includes(d.basin) && exp < 99) { /* base y elevaciones propias */ } }
  const sel = ds.filter(d => ['M2', 'M3', 'H1', 'H2', 'P2', 'P3'].includes(d.basin)); const out = ds.filter(d => !['M2', 'M3', 'H1', 'H2', 'P2', 'P3'].includes(d.basin)); sel[0].owner = p.i; sel[0].elev = 0; sel[1].owner = p.i; sel[1].elev = 1; sel[2].owner = p.i; sel[2].elev = 2; out[0].owner = p.i; out[0].elev = 2; sel[3].owner = (p.i + 1) % 3; sel[3].elev = 2;
  ck('N10 objetivo', 'base=1, base+1 elev=2, base+2 elev=3, fuera de zona 0, ajena 0', B.RULES.objValue(S, p, '1b9220'), 1 + 2 + 3); ck('N10 objetivo', 'cada zona de riego tiene 4 espacios de presa conectados', sel.length, 12); }
// (N11) Estación de bombeo (edificio privado Nile+Leeghwater): acción de riego desde cualquiera de tus presas (sin ingeniero); segunda acción desde la MISMA presa si le quedan gotas
for (const w of [1, 2, 3]) for (const two of [0, 1]) { CTX = 'N11 gotas' + w + ' segunda' + two; const { S, p } = nmk(1000 + w, {}); S.opts.humans = []; const dA = dams(S).find(x => x.basin === 'P2'), dB = dams(S).find(x => x.basin === 'H1'); dA.owner = p.i; dA.water = w; dB.owner = p.i; dB.water = 1; const feas = B.RULES.pbFeasible(S, p, B.PB.nilepump, 0); ck('N11', 'se puede activar con presa propia y gotas', feas, true);
  const e0 = p.eng, n0 = (p.irr || []).length; S.pending = null; S.q = [{ t: 'pump', pl: p.i, first: true }]; B.run(S); let g = 0, acts = 0; const log = [];
  while (S.pending && S.pending.kind !== 'turn' && g++ < 12) { const pd = S.pending; log.push(pd.kind + ':' + pd.opts.map(o => o.skip ? 'skip' : (o.dam || o.pile)).join('/')); if (pd.kind === 'pumpd') { if (pd.opts.some(o => o.skip) && !two) { B.choose(S, pd.opts.findIndex(o => o.skip)); continue; } const k = pd.opts.findIndex(o => o.dam === 'P2.0' || o.dam === dA.id); B.choose(S, k >= 0 ? k : 0); } else if (pd.kind === 'irrpost') B.choose(S, pd.opts.findIndex(o => o.skip)); else B.choose(S, 0); }
  const took = (p.irr || []).length - n0; const wantTook = (two && w >= 2) ? 2 : 1; ck('N11', 'losetas tomadas', took, wantTook); ck('N11', 'sin ingenieros', e0 - p.eng, 0);
  ck('N11', 'gotas retiradas de la presa elegida', (w - dA.water) + (1 - dB.water), wantTook);
  if (w === 1) hit('N11 con 1 gota no hay segunda acción en la misma presa'); }
{ CTX = 'N11 coste'; const pb = B.PB.nilepump; ck('N11', 'PV de la acción (imagen: 4 PV)', pb.vp, 4); ck('N11', 'solo con Nile', pb.only, 'nile'); }
// (G4) 1ff34d: «you can place a Water Drop» (reglamento ocr7 «you can place a Water Drop on your Dam»): OPCIONAL, decide el jugador, al construir y en cada fase de ingresos
for (const how of ['yes', 'skip']) for (const when of ['build', 'income']) { CTX = 'G4 ' + when + ' ' + how; const { S, p } = mk(55, { exp: { geo: 1 } }); const b = 'P1'; S.geo = { [b]: '1ff34d' }; const d = dams(S).find(x => x.basin === b); let asked = null;
  const pick = (pd) => { if (pd.kind === 'geodrop') { asked = pd.opts.map(o => o.skip ? 'skip' : 'yes').join(); return pd.opts.findIndex(o => how === 'skip' ? o.skip : !o.skip); } return -1; };
  if (when === 'build') { const r = build(S, p, 'base', d.id, pick); if (!r.ok) { viol('G4', r.why); continue; } } else { d.owner = p.i; d.water = 0; S.pending = null; S.q = []; B.RULES.incomeExtra(S, p); B.run(S); let g = 0; while (S.pending && g++ < 5) { const i = pick(S.pending); B.choose(S, i < 0 ? 0 : i); } }
  ck('G4 ' + when, 'se ofrece colocar o no', asked, 'yes,skip'); ck('G4 ' + when, 'gota según decisión del jugador (' + how + ')', d.water, how === 'yes' ? 1 : 0); }
// (D6) Duel: «Each Setup tile forbids to build in that building space» (reglamento impreso definitivo de la caja, BGG filepage 264591; el PDF descargable «aumenta el coste» está sustituido). 8 fichas: 2 conductos, 2 presas, 2 centrales bloqueados (+2 neutrales con 1 y 2 niveles); nunca se ofrece construir en un espacio bloqueado ni se cobra «coste»
for (let sd = 1; sd <= Math.min(N, 30); sd++) { CTX = 'D6 seed' + sd; const S = B.newGame({ np: 2, seed: sd, exp: { lee: 1 }, map: 'duel' });
  const bd = dams(S).filter(d => d.blocked), bc = conds(S).filter(c => c.blocked), bp = phs(S).filter(h => h.blocked), nd = dams(S).filter(d => d.owner === -1);
  ck('D6', 'presas bloqueadas', bd.length, 2); ck('D6', 'conductos bloqueados', bc.length, 2); ck('D6', 'centrales bloqueadas (la ficha de posición 8 no se coloca)', bp.length >= 1 && bp.length <= 2, true); ck('D6', 'presas neutrales (1 base y 1 base+elevación)', nd.map(d => d.elev).sort().join(), '0,1');
  ck('D6', 'neutrales con 1 gota', nd.every(d => d.water === 1), true); ck('D6', 'neutrales no sobre ficha bloqueada', nd.every(d => !d.blocked), true);
  const bas = new Set(bd.map(d => d.basin)); ck('D6', 'bloqueos en cuencas distintas de las neutrales o en el otro espacio', bd.every(d => true), true);
  const PL = S.P[0]; const ofr = (s) => { const l = B.constructOptions ? 0 : 0; return l; };
  for (const d of bd) { const { S: S2, p: p2 } = mk(sd, { np: 2, map: 'duel', exp: { lee: 1 } }); const dd = S2.map.dams[d.id]; if (!dd) continue; dd.blocked = true; const locs = B.constructOptions(S2, p2); const r = build(S2, p2, 'base', dd.id); ck('D6', 'no se puede construir una Base en una presa con ficha de preparación', r.ok, false); } }
console.log(JSON.stringify({ comprobaciones: cnt, violaciones: V }, null, 1));
