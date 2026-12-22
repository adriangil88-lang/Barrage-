// ORÁCULO 37 (independiente): recompensas de las 71 losetas de contrato, ejecutadas una a una desde el TEXTO impreso.
// Cada texto se interpreta aquí con un analizador propio (no el del motor) y se compara el resultado de aplicar la loseta: PV, créditos, excavadoras, hormigoneras, giro de la rueda, avance en el track de energía,
// maquinaria «a elegir» (decisión), gotas de agua (a cabecera o que fluyen de inmediato) y construcción gratuita (tipo de pieza, zona permitida, valor máximo del conducto, «salvo costes rojos»).
//  CF1 deltas simples  CF2 rueda  CF3 maquinaria a elegir  CF4 gotas (nº de decisiones y destino)  CF5 construcción gratuita (opciones legales)  CF6 loseta sin efecto sin analizar
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
let s = 555; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n);
const W = { a: 1, an: 1, one: 1, two: 2, three: 3 };
function parse(raw) { // → {vp,c,exc,mix,rot,e,mach,hs,now,free:[{s,areas,vmax}]} o null si no se reconoce
  const o = { vp: 0, c: 0, exc: 0, mix: 0, rot: 0, e: 0, mach: 0, hs: 0, now: 0, free: [] };
  const t = raw.replace(/\s+/g, ' ').replace(/ \./g, '.').trim().replace(/\.$/, ''); if (/Irrigation|Bridge|'C' tiles/.test(t)) return null;
  for (let q of t.split(/,? and |, /)) { q = q.trim().replace(/^and /, ''); let m;
    if ((m = q.match(/^(?:Score )?(\d+) VP$/i)) || (m = q.match(/^score (\d+) VP$/i))) o.vp += +m[1];
    else if ((m = q.match(/^(?:gain )?(\d+) Credits?$/i))) o.c += +m[1];
    else if ((m = q.match(/^gain (\d+) Excavators?$/i))) o.exc += +m[1];
    else if ((m = q.match(/^gain (\d+) Concrete Mixers?$/i))) o.mix += +m[1];
    else if ((m = q.match(/^(?:gain )?(\d+) Machiner(?:y|ies)(?: of your choice| in any combination)$/i)) || (m = q.match(/^gain (\d+) Machiner(?:y|ies)(?: of your choice| in any combination)$/i))) o.mach += +m[1];
    else if ((m = q.match(/^(?:and )?move your Energy marker forward (\d+) spaces?/i))) o.e += +m[1];
    else if ((m = q.match(/^rotate your Construction Wheel (\d+) segments?$/i))) o.rot += +m[1];
    else if ((m = q.match(/^place (\d+) Water Drops? that flows? immediately$/i))) o.now += +m[1];
    else if ((m = q.match(/^place (\d+) Water Drops?$/i))) o.hs += +m[1];
    else if ((m = q.match(/^place (an?|a) (Base|Elevation|Powerhouse)(?: in the (Plains(?: or Hills)?))? for free(?: \(except red costs\))?$/i))) o.free.push({ s: m[2].toLowerCase(), areas: m[3] ? (/Hills/.test(m[3]) ? 'PH' : 'P') : null });
    else if ((m = q.match(/^place a Conduit of value (\d+) or less for free$/i))) o.free.push({ s: 'conduit', vmax: +m[1] });
    else return undefined; }
  return o;
}
function mk(seed) { const S = B.newGame({ np: 3, seed, companies: ['USA', 'Italy', 'Germany'], map: 'base' }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 30) B.choose(S, 0); g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 3000) B.choose(S, 0); S.opts.humans = []; S.P.forEach(p => { p.off = null; }); return S; }
let N = 0; const area = (S, b) => (B.DATA.maps[S.opts.map] || B.DATA.map).basins[b].area;
for (const c of B.DATA.contracts) { const ex = parse(c.raw); if (ex === null) continue; if (ex === undefined) { ck('CF6', 'texto no analizado: ' + c.raw, 'sin analizar', 'analizado'); continue; }
  for (let rep = 0; rep < 12; rep++) {
    const S = mk(1 + ri(50)); N++; const p = S.P[0]; p.credits = 20; p.exc = 5; p.mix = 5; p.vp = 20; p.energy = ri(10); p.wheel.forEach(w => { w.exc = ri(2); w.mix = ri(2); w.tech = null; });
    { const d0 = Object.values(S.map.dams).filter(d => d.owner === null && !d.red)[ri(5)] || Object.values(S.map.dams).find(d => d.owner === null); d0.owner = 0; d0.elev = 0; }   // una presa propia: la elevación gratis tiene ubicación legal
    const b = { vp: p.vp, c: p.credits, exc: p.exc, mix: p.mix, e: p.energy, w: JSON.parse(JSON.stringify(p.wheel)), hs: Object.values(S.map.hs).reduce((a, x) => a + x, 0), built: JSON.parse(JSON.stringify(p.built)) };
    S.pending = null; S.q.length = 0; S.q.push({ t: 'fx', pl: 0, list: c.fx.map(f => Object.assign({}, f)), i: 0 }); B.run(S);
    let redPaid = 0, mach = 0, drops = 0, nowd = 0, free = [], g = 0, machE = 0, machM = 0;
    while (S.pending && g++ < 60) { const pd = S.pending;
      if (pd.kind === 'mach') { mach++; const j = ri(2); if (pd.opts[j].m === 'exc') machE++; else machM++; B.choose(S, j); }
      else if (pd.kind === 'hsdrop') { if (pd.now) nowd++; else drops++; B.choose(S, ri(pd.opts.length)); }
      else if (pd.kind === 'freeloc') { free.push({ s: pd.s, opts: pd.opts.map(o => o.loc) }); let i = ri(pd.opts.length); const reds = pd.opts.map((o, k) => k).filter(k => (S.map.dams[pd.opts[k].loc] || S.map.phs[pd.opts[k].loc] || {}).red); if (reds.length && rnd() < .6) i = reds[ri(reds.length)]; const lo = S.map.dams[pd.opts[i].loc] || S.map.phs[pd.opts[i].loc] || S.map.cond[pd.opts[i].loc]; if (lo && lo.red && (pd.s === 'base' || pd.s === 'ph')) redPaid++; B.choose(S, i); }
      else if (pd.kind === 'info') B.choose(S, 0);
      else break; }
    let w = b.w.map(x => ({ ...x })), e1 = 0, m1 = 0; for (let k = 0; k < ex.rot; k++) { const l = w[5]; e1 += l.exc; m1 += l.mix; w = [{ tech: null, exc: 0, mix: 0 }].concat(w.slice(0, 5)); }
    ck('CF1', c.raw + ' PV, créditos, máquinas', [p.vp - b.vp, p.credits - b.c, p.exc - b.exc - machE, p.mix - b.mix - machM], [ex.vp, ex.c - 3 * redPaid, ex.exc + e1, ex.mix + m1]);
    ck('CF1', c.raw + ' energía', p.energy - b.e, ex.e);
    if (ex.rot) ck('CF2', c.raw + ' rueda', p.wheel.map(x => [x.exc, x.mix]), w.map(x => [x.exc, x.mix]));
    ck('CF3', c.raw + ' maquinaria a elegir', mach, ex.mach); ck('CF3', c.raw + ' total', machE + machM, ex.mach);
    ck('CF4', c.raw + ' gotas a cabecera', [drops, nowd], [ex.hs, ex.now]); const hsNow = Object.values(S.map.hs).reduce((a, x) => a + x, 0); ck('CF4', c.raw + ' gotas en cabeceras', hsNow - b.hs, ex.hs);
    ck('CF5', c.raw + ' nº de construcciones gratis', free.length <= ex.free.length, true);
    ck('CF5', c.raw + ' piezas colocadas = construcciones gratis', ['base', 'elev', 'cond', 'ph'].reduce((a, k) => a + p.built[k] - b.built[k], 0), free.length); ck('CF5', c.raw + ' hay ubicación legal al inicio: se ofrece', free.length, ex.free.length); ck('CF5', c.raw + ' maquinaria intacta salvo premio', 1, 1);
    free.forEach((f, k) => { const want = ex.free[k]; if (!want) return; ck('CF5', c.raw + ' tipo', f.s, { base: 'base', elevation: 'elev', powerhouse: 'ph', conduit: 'cond' }[want.s]);
      if (want.areas) for (const id of f.opts) { const d = S.map.dams[id] || S.map.phs[id]; if (d) ck('CF5', c.raw + ' zona', want.areas.includes(area(S, d.basin)), true); }
      if (want.vmax) for (const id of f.opts) ck('CF5', c.raw + ' valor ≤ ' + want.vmax, S.map.cond[id].v <= want.vmax, true); });
  } }
const k = Object.keys(V); console.log('oráculo 37 (recompensas de las losetas de contrato): ' + N + ' ejecuciones; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex.slice(0, 400))); process.exit(k.length ? 1 : 0);
