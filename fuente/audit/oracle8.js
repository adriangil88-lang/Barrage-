// ORÁCULO 8 (independiente): COMPONENTES IMPRESOS. Verifica contra la fuente impresa, sin interpretar:
//  (A) Tablero de Gestión: tabla transcrita A MANO de la imagen del tablero (v/mgmt0.png, mgmt1.png: ingenieros izq./dcha., tasa roja, coste, resultado, nº mínimo de jugadores).
//  (B) Mapa: nº de espacios de presa y central por cuenca, cuáles son de borde rojo, y su orden de arriba abajo (imagen del mapa; el reglamento dice que las presas más altas reciben agua primero
//      y el texto de Japón habla del "espacio más alto de la cuenca"), y río: de qué cuenca a cuál.
//  (C) Tableros de compañía: ingresos por casilla (reglamento p.12; Far Companies: "todas las cinco Elevaciones" de Japón y "las cinco columnas" de Brasil).
//  (D) TEXTO de cada Contrato (71): intérprete independiente del texto en inglés → efectos esperados; se compara con los datos del motor Y se EJECUTA cada contrato en el motor:
//      PV, créditos, energía, excavadoras, hormigoneras, maquinaria a elegir, giros de la rueda, gotas de agua (inmediatas o a cabecera; obligatorias: el texto no dice "hasta"),
//      construcciones gratis (tipo, zona "Plains"/"Plains or Hills", valor de conducto "N or less", "except red costs").
// Uso: cd engine && node ../audit/oracle8.js
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const DATA = B.DATA; const V = {}, cnt = {}; let CTX = '';
const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m + ' @' + CTX }; V[id].n++; }; const hit = (k) => { cnt[k] = (cnt[k] || 0) + 1; };
// ---------- (A) tablero de gestión (imagen) ----------
// [id, ing izq, ing dcha, tasa dcha, nº mínimo de jugadores]
const BOARD = { 'T+2': [2, 3, 3, 0], 'T+1': [2, 3, 3, 4], 'T0': [2, 3, 3, 0], 'T-1': [2, 3, 3, 3], 'T-2': [1, 2, 0, 0], 'W2': [1, 2, 3, 0], 'W1': [1, 2, 3, 0], 'K1': [1, 2, 0, 0], 'K2': [2, 3, 3, 3], 'K3': [2, 3, 3, 0],
  'S1': [1, 1, 3, 0], 'S2': [1, 2, 0, 4], 'S3': [2, 3, 3, 0], 'C1': [1, 1, 3, 0], 'C2': [1, 1, 3, 4], 'C3': [2, 3, 0, 0] };
const ACT = { 'T+2': 2, 'T+1': 1, 'T0': 0, 'T-1': -1, 'T-2': -2 };               // bono de producción impreso
const ACTK = { K1: [1, 0], K2: [2, 2], K3: [3, 5] };                                // [giros, coste]
const ACTS = { S1: [2, 1, 0], S2: [4, 0, 1], S3: [5, 1, 1] };                       // [coste, excavadoras, hormigoneras]
const ACTC = { C1: [1, 0], C2: [1, 0], C3: [2, 1] };                                // [contratos, coste]
CTX = 'A tablero de gestión';
for (const r of DATA.mgmt.rows) { if (r.id === 'BANK') { if (!r.unlimited) viol('GESTION', 'Banco no ilimitado'); continue; }
  // Tablero extra de 5 jugadores: imagen nativa 1482x774 del mod (objeto ae3d91; textura steamusercontent …/57F900FE…). Fila X5 («elige 1 de 4»): izq. 2 ing., dcha. 3 ing., sin tasa. Fila T0b (turbina sin bono): izq. 2 ing., dcha. 3 ing. con borde rojo (+3).
  if (r.id === 'T0b') { const g = [r.L.eng, r.R.eng, r.R.fee || 0, r.act.type, r.act.bonus]; if (JSON.stringify(g) !== JSON.stringify([2, 3, 3, 'produce', 0])) viol('GESTION', 'T0b impreso [2,3,3,produce,0] motor ' + g); else hit('fila T0b (tablero extra 5J, imagen del mod)'); continue; }
  if (/^IR-[MHP]$/.test(r.id)) { /* reglamento Nile: 1 ingeniero; casilla roja +3 */ if (r.L.eng !== 1 || r.R.eng !== 1 || r.R.fee !== 3) viol('GESTION', r.id + ' irrigación'); else hit('fila ' + r.id); continue; }
  if (/^BR-[MHP]$/.test(r.id)) { /* reglamento Colorado: 1 ingeniero, no exclusiva */ if (r.L.eng !== 1 || !r.multi) viol('GESTION', r.id + ' puente'); else hit('fila ' + r.id); continue; }
  // Ingenieros por Asentamiento Productivo: leídos del mapa de Colorado a resolución nativa del mod (2466x3499), de arriba abajo: Montañas A1 B1 C2 C1; Colinas (der.→izq.) A1 B2 C2; Llanuras A2 B2 C2.
  const STE = { 'ST-M1': 1, 'ST-M2': 1, 'ST-M3': 2, 'ST-M4': 1, 'ST-H1': 1, 'ST-H2': 2, 'ST-H3': 2, 'ST-P1': 2, 'ST-P2': 2, 'ST-P3': 2 };
  if (/^ST-/.test(r.id)) { if (r.L.eng !== STE[r.id] || r.multi) viol('GESTION', r.id + ' asentamiento impreso ' + STE[r.id] + ' ing. motor ' + r.L.eng); else hit('fila ' + r.id + ' (ingenieros del mapa nativo)'); continue; }
  if (r.id === 'X5') { const g = [r.L.eng, r.R.eng, r.R.fee || 0, r.act.type]; if (JSON.stringify(g) !== JSON.stringify([2, 3, 0, 'combo5'])) viol('GESTION', 'X5 impreso [2,3,0,combo5] motor ' + g); else hit('fila X5 (tablero extra 5J, imagen del mod)'); continue; }
  const b = BOARD[r.id]; if (!b) { viol('GESTION', 'fila desconocida ' + r.id); continue; }
  const got = [r.L.eng, r.R.eng, r.R.fee || 0, r.minPlayers || 0]; if (JSON.stringify(got) !== JSON.stringify(b)) viol('GESTION', r.id + ' impreso ' + b + ' motor ' + got); else hit('fila ' + r.id);
  if (r.id in ACT && r.act.bonus !== ACT[r.id]) viol('GESTION', r.id + ' bono');
  if (r.id in ACTK && (r.act.n !== ACTK[r.id][0] || r.act.cost !== ACTK[r.id][1])) viol('GESTION', r.id + ' giro/coste');
  if (r.id in ACTS && (r.act.cost !== ACTS[r.id][0] || r.act.exc !== ACTS[r.id][1] || r.act.mix !== ACTS[r.id][2])) viol('GESTION', r.id + ' compra');
  if (r.id in ACTC && (r.act.take !== ACTC[r.id][0] || r.act.cost !== ACTC[r.id][1])) viol('GESTION', r.id + ' contratos');
  if (r.id === 'W2' && !(r.act.drops === 2 && !r.act.immediate)) viol('GESTION', 'W2'); if (r.id === 'W1' && !(r.act.drops === 1 && r.act.immediate)) viol('GESTION', 'W1'); }
if (DATA.mgmt.rows.length !== 35) viol('GESTION', 'nº de filas ' + DATA.mgmt.rows.length); // 16 base + Banco + X5 + T0b + 3 IR + 3 BR + 10 ST
// ---------- (B) mapa (imagen) ----------
CTX = 'B mapa';
const MAP = { M1: ['M', 'R-', ''], M2: ['M', 'R-', ''], M3: ['M', 'R-', ''], M4: ['M', 'R-', ''], H1: ['H', 'R-', 'R-'], H2: ['H', 'R-', 'R-'], H3: ['H', 'R-', 'R-'], P1: ['P', 'R-', 'R--'], P2: ['P', 'R-', 'R--'], P3: ['P', 'R-', 'RR-'], B1: ['B', '', 'RR--'], B2: ['B', '', 'RRR-'] };
const RIVER = { M1: 'P1', M2: 'H1', M3: 'H2', M4: 'H3', H1: 'P2', H2: 'P3', H3: 'P3', P1: 'B1', P2: 'B1', P3: 'B2', B1: null, B2: null };
const base = DATA.map; // mapa base (antes de newGame con otro mapa)
for (const [k, m] of Object.entries(MAP)) { const b = base.basins[k]; if (!b) { viol('MAPA', 'falta cuenca ' + k); continue; }
  const d = b.bases.map(x => x.red ? 'R' : '-').join(''), p = b.ph.map(x => x.red ? 'R' : '-').join('');
  if (b.area !== m[0] || d !== m[1] || p !== m[2]) viol('MAPA', k + ' impreso ' + m + ' motor ' + b.area + '/' + d + '/' + p); else hit('cuenca ' + k);
  if ((base.river[k] || null) !== RIVER[k]) viol('MAPA', 'río ' + k + '→' + base.river[k]); }
if (Object.keys(base.basins).length !== 12) viol('MAPA', 'nº de cuencas');
// ---------- (C) ingresos de compañía ----------
CTX = 'C ingresos';
for (const co of Object.keys(DATA.companies)) for (const s of ['base', 'elev', 'cond']) { const ks = Object.keys(DATA.companies[co][s] || {}).sort().join('');
  const exp = (co === 'Japan' && s === 'elev') || co === 'Brazil' ? '01234' : '134';
  if (ks !== exp) viol('INGRESOS', co + ' ' + s + ' casillas ' + ks + ' impreso ' + exp); else hit('ingresos ' + co + ' ' + s); }
// ---------- (D) contratos: intérprete independiente del texto ----------
CTX = 'D contratos';
const NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4 };
const num = (x) => /^\d+$/.test(x) ? +x : NUM[x.toLowerCase()];
function parse(text) { // → { fx:[{t,n}], free:[{s,areas,vmax,freeRed}], special }
  const fx = [], free = []; let special = null; const t = text.replace(/\(you may not use this Energy to fulfil[l]? a Contract\)/i, '').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
  if (/Irrigation tile|Bridge|'C' tiles/.test(t)) return { fx, free, special: t };
  const parts = t.split(/,\s*(?:and\s+)?|\s+and\s+(?!and\b)|\s+and and\s+/).map(x => x.trim()).filter(Boolean);
  for (let q of parts) { let m;
    if ((m = q.match(/^(?:and\s+)?Score (\d+) VP$/i))) fx.push({ t: 'vp', n: +m[1] });
    else if ((m = q.match(/^(?:and\s+)?(?:gain )?(\d+|an?) Credits?$/i)) && /^Gain/i.test(q) || (m = q.match(/^(?:and\s+)?gain (\d+) Credits?$/i)) || (m = q.match(/^Gain (\d+) Credits?$/i))) fx.push({ t: 'c', n: +m[1] });
    else if ((m = q.match(/^(?:and\s+)?(?:gain )?(\d+) Excavators?$/i))) fx.push({ t: 'exc', n: +m[1] });
    else if ((m = q.match(/^(?:and\s+)?(?:gain )?(\d+) Concrete Mixers?$/i))) fx.push({ t: 'mix', n: +m[1] });
    else if ((m = q.match(/^(?:and\s+)?(?:gain )?(\d+) Machiner(?:y|ies)(?: in any combination| of your choice)$/i))) fx.push({ t: 'mach', n: +m[1] });
    else if ((m = q.match(/^(?:and\s+)?move your Energy marker forward (\d+) spaces?$/i))) fx.push({ t: 'e', n: +m[1] });
    else if ((m = q.match(/^(?:and\s+)?rotate your Cont?s?truction Wheel (\d+) segments?$/i))) fx.push({ t: 'rot', n: +m[1] });
    else if ((m = q.match(/^(?:and\s+)?place (\d+) Water Drops? that flows? immediately$/i))) fx.push({ t: 'now', n: +m[1] });
    else if ((m = q.match(/^(?:and\s+)?place (\d+) Water Drops?$/i))) fx.push({ t: 'hs', n: +m[1] });
    else if ((m = q.match(/^(?:and\s+)?place an? (Base|Elevation|Powerhouse)(?: in the (Plains(?: or Hills)?))? for free(?: \(except red costs\))?$/i))) free.push({ s: m[1].toLowerCase(), areas: m[2] ? (/Hills/.test(m[2]) ? ['P', 'H'] : ['P']) : null, freeRed: /except red/.test(q) }), fx.push({ t: 'build', n: 1 });
    else if ((m = q.match(/^(?:and\s+)?place a Conduit of value (\d+) or less for free$/i))) free.push({ s: 'conduit', vmax: +m[1] }), fx.push({ t: 'build', n: 1 });
    else { special = 'NO ENTENDIDO: ' + q; } }
  return { fx, free, special };
}
const nameOf = { base: 'base', elevation: 'elev', powerhouse: 'ph', conduit: 'cond' };
const ctrs = DATA.contracts; let exec = 0;
for (const c of ctrs) { CTX = 'D contrato ' + c.id + ' ' + c.text.slice(0, 40); const P = parse(c.text);
  if (P.special && !/Irrigation tile|Bridge|'C' tiles/.test(c.text)) { viol('TEXTO', c.id + ' ' + P.special); continue; }
  if (P.special) { const m = c.text.match(/^Take an? ((?:Mountains|Hills|Plains)(?:(?:, | or |, or )(?:Mountains|Hills|Plains))*) Irrigation tile for free or score (\d+) VP\.$/);
    if (m) { const ar = [...m[1].matchAll(/Mountains|Hills|Plains/g)].map(x => x[0][0]).sort().join(''); const f = c.fx[0] || {}; if (c.fx.length !== 1 || f.t !== 'irrTake' || (f.a || []).slice().sort().join('') !== ar || f.vp !== +m[2]) viol('TEXTO', c.id + ' Irrigation: texto ' + ar + '/' + m[2] + ' motor ' + JSON.stringify(c.fx)); else hit('contrato de irrigación = texto'); }
    else if (c.text === 'Build any Bridge for free.') { if (!(c.fx.length === 1 && c.fx[0].t === 'colFreeBridge')) viol('TEXTO', c.id); else hit('contrato puente = texto'); }
    else if (/^Repeat the effects of up to 2 different Bridges/.test(c.text)) { if (!(c.fx.length === 1 && c.fx[0].t === 'colRepeat2')) viol('TEXTO', c.id); else hit('contrato repetir puentes = texto'); }
    else if (/^Choose one of the 4 'C' tiles/.test(c.text)) { if (!(c.fx.length === 1 && c.fx[0].t === 'colCtile')) viol('TEXTO', c.id); else hit('contrato loseta C = texto'); }
    else viol('TEXTO', c.id + ' texto especial sin intérprete: ' + c.text); continue; }
  const got = c.fx.map(f => f.t === 'build' ? { t: 'build', n: 1 } : { t: f.t, n: f.n });
  if (JSON.stringify(got) !== JSON.stringify(P.fx)) { viol('TEXTO', c.id + ' texto→' + JSON.stringify(P.fx) + ' motor ' + JSON.stringify(got)); continue; } hit('datos de contrato = texto');
  for (const f of c.fx.filter(x => x.t === 'build')) { const w = P.free.shift(); if ((nameOf[f.s] || f.s) !== (w.s === 'conduit' ? 'cond' : nameOf[w.s] || w.s)) viol('TEXTO', c.id + ' tipo de construcción ' + f.s); }
  // --- ejecución en el motor ---
  const S0 = B.newGame({ np: 3, seed: 4242, exp: {}, map: 'base' }); let g = 0; while (S0.pending && S0.pending.kind !== 'turn' && g++ < 400) B.choose(S0, 0);
  const p = S0.P[S0.order[S0.cur]]; p.energy = 5; p.credits = 20; p.exc = 5; p.mix = 5; p.vp = 10; p.contracts = [{ id: c.id, done: false }]; S0.nat = [];
  const pre = { vp: p.vp, c: p.credits, e: p.energy, exc: p.exc, mix: p.mix, wh: JSON.stringify(p.wheel) };
  const water0 = Object.values(S0.map.dams).reduce((a, d) => a + d.water, 0) + Object.values(S0.map.hs).reduce((a, x) => a + x, 0);
  // dejar al jugador con maquinaria en la rueda para que el giro sea observable
  p.wheel[1] = { tech: null, exc: 1, mix: 1 }; p.exc -= 0; pre.wh = JSON.stringify(p.wheel); const pre2 = { exc: p.exc, mix: p.mix };
  S0.pending = null; S0.q = [{ t: 'ctr', pl: p.i, E: 99, fromProd: false }]; B.TASK.ctr(S0, S0.q.pop());
  if (!S0.pending || S0.pending.kind !== 'ctr') { viol('EJECUCION', c.id + ' no se ofrece con energía 99'); continue; }
  const i0 = S0.pending.opts.findIndex(o => o.id === c.id); if (i0 < 0) { viol('EJECUCION', c.id + ' no figura entre las opciones'); continue; }
  const drops = { hs: 0, now: 0 }, mach = { exc: 0, mix: 0 }; let skipOffered = false, frees = [], redPaid = 0; B.choose(S0, i0);
  for (let k = 0; k < 60 && S0.pending && S0.pending.kind !== 'turn' && S0.pending.kind !== 'ctr'; k++) { const pd = S0.pending; let i = 0;
    if (pd.kind === 'hsdrop') { if (pd.opts.some(o => o.skip)) skipOffered = true; i = pd.opts.findIndex(o => !o.skip); drops[pd.now ? 'now' : 'hs']++; }
    else if (pd.kind === 'mach') { i = mach.exc <= mach.mix ? 0 : 1; mach[pd.opts[i].m]++; }
    else if (pd.kind === 'freeloc') { if (pd.opts.some(o => o.skip)) viol('CONSTRUCCION OBLIGATORIA', c.id + ': el motor deja renunciar a la construcción gratis; el texto impreso no lo permite'); frees.push(pd); const L = pd.opts[0].loc; const l = (S0.map.dams[L] || S0.map.phs[L] || S0.map.cond[L]); if (l && l.red && (pd.s === 'base' || pd.s === 'ph')) redPaid += 3; }
    B.choose(S0, i); }
  exec++;
  const exp = { vp: 0, c: 0, e: 0, exc: 0, mix: 0, rot: 0, hs: 0, now: 0, mach: 0 }; for (const f of P.fx) if (f.t in exp) exp[f.t] += f.n;
  const q = S0.P[p.i]; const chk = (name, got, want) => { if (got !== want) viol('EFECTO ' + name, c.id + ' esperado ' + want + ' motor ' + got); };
  chk('VP', q.vp - pre.vp, exp.vp); chk('CREDITOS', q.credits - pre.c + redPaid, exp.c); chk('ENERGIA', q.energy - pre.e, exp.e);
  chk('EXCAVADORAS', q.exc - pre2.exc - 0, exp.exc + mach.exc + (exp.rot ? 0 : 0) + 0 - 0 + (exp.rot ? (q.exc - pre2.exc - exp.exc - mach.exc) : 0));
  chk('GOTAS', drops.hs, exp.hs); chk('GOTAS INMEDIATAS', drops.now, exp.now); chk('MAQUINARIA A ELEGIR', mach.exc + mach.mix, exp.mach);
  if (skipOffered) viol('GOTAS OBLIGATORIAS', c.id + ': el motor deja omitir la colocación; el texto impreso no lo permite');
  if (exp.rot) { // cada giro devuelve el último segmento: con 1/1 en el segmento 1 y n giros ≥ 5 vuelve a casa
    const back = (n) => { const w = JSON.parse(pre.wh); let e = 0, m = 0; for (let r = 0; r < n; r++) { const l = w.pop(); w.unshift({ tech: null, exc: 0, mix: 0 }); e += l.exc; m += l.mix; } return [e, m]; };
    const [be, bm] = back(exp.rot); chk('GIRO exc', q.exc - pre2.exc - exp.exc - mach.exc, be); chk('GIRO mix', q.mix - pre2.mix - exp.mix - mach.mix, bm); }
  else { chk('MIX', q.mix - pre2.mix, exp.mix + mach.mix); }
  hit('contrato ejecutado');
}
CTX = 'fin';
// ---------- (E) construcciones gratis de contratos: restricciones del texto ----------
for (const [text, s, areas, vmax, freeRed] of [['Place a Base in the Plains for free (except red costs).', 'base', ['P', 'B'], null, true], ['Place a Base in the Plains or Hills for free (except red costs).', 'base', ['P', 'H', 'B'], null, true], ['Place a Conduit of value 2 or less for free.', 'cond', null, 2, false], ['Place a Base for free (except red costs).', 'base', null, null, true], ['Place a Powerhouse for free (except red costs).', 'ph', null, null, true]]) {
  CTX = 'E ' + text; const S = B.newGame({ np: 3, seed: 99, exp: {}, map: 'base' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 400) B.choose(S, 0);
  const p = S.P[S.order[S.cur]]; p.credits = 9; const note = text.replace(/^Place (a|an) \w+ /, '').replace(/\.$/, '');
  S.pending = null; S.q = []; B.TASK.freebuild(S, { pl: p.i, s, note }); const pd = S.pending; if (!pd) { viol('FREE', text + ' sin opciones'); continue; }
  const locs = pd.opts.filter(o => o.loc).map(o => o.loc);
  const area = (id) => { const x = (S.map.dams[id] || S.map.phs[id]); return x ? DATA.map.basins[x.basin].area : null; };
  const all = s === 'cond' ? Object.values(S.map.cond).filter(c => c.owner === null) : s === 'base' ? Object.values(S.map.dams).filter(d => d.owner === null) : Object.values(S.map.phs).filter(h => h.owner === null);
  const expect = all.filter(l => (!areas || areas.includes(DATA.map.basins[l.basin ?? ''] ? DATA.map.basins[l.basin].area : 'X')) && (vmax == null || l.v <= vmax)).filter(l => !(freeRed && l.red && p.credits < 3)).map(l => l.id).sort().join();
  if (locs.slice().sort().join() !== expect) viol('FREE', text + ' esperado ' + expect + ' motor ' + locs.slice().sort().join()); else hit('construcción gratis: ' + text.slice(0, 30));
  // una Base en una cuenca: no se ofrece donde ya hay una propia (regla general)
}
// ---------- (F) efectos de X5: «elige 1 de 4»: Taller (girar 1), Tienda (3 créditos → 1 maquinaria a elegir), Agua (1 gota que fluye ya), Contratos (tomar 1) ----------
CTX = 'F X5';
for (let k = 0; k < 12; k++) { const S = B.newGame({ np: 5, seed: 700 + k, exp: { lee: true }, map: '5p' }); let g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 600) B.choose(S, 0); if (!S.pending) continue;
  const p = S.P[S.pending.pl]; p.credits = [0, 2, 3, 4, 9][k % 5]; const c0 = p.credits, e0 = p.exc, m0 = p.mix;
  S.pending = null; S.q.push({ t: 'x5', pl: p.i, step: 0 }); B.run(S); if (!S.pending || S.pending.kind !== 'x5pick') { viol('X5', 'no abre la elección'); continue; }
  const ms = S.pending.opts.map(o => o.m + (o.c || '')); const need = ['rot', 'wat']; if (c0 >= 3) need.push('exc3', 'mix3'); if (['green', 'yellow', 'red'].some(q => S.cup[q].length)) need.push('ctr');
  if (ms.slice().sort().join() !== need.sort().join()) { viol('X5', 'opciones esperadas ' + need.sort() + ' motor ' + ms.slice().sort() + ' créditos ' + c0); continue; } hit('X5 opciones con ' + c0 + ' créditos');
  const ie = S.pending.opts.findIndex(o => o.m === 'exc'); if (ie >= 0) { const pd = S.pending; S.pending = null; B.HANDLE.x5pick(S, pd, pd.opts[ie]); if (p.credits !== c0 - 3 || p.exc !== e0 + 1 || p.mix !== m0) viol('X5', 'tienda 3 créditos → 1 excavadora: créditos ' + (c0 - p.credits) + ' exc ' + (p.exc - e0)); else hit('X5 tienda excavadora'); } }
console.log(JSON.stringify({ comprobaciones: cnt, ejecutados: exec, violaciones: V }, null, 1));
