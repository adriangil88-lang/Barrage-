// ORÁCULO 6 (independiente de los demás y del motor): CONSTRUIR. Recalcula desde el reglamento, antes y después de cada construcción:
//  (a) el conjunto de construcciones legales ofrecidas (tecnología, tipo, límites de piezas, ingenieros, tasa del 4.º espacio, coste en maquinaria/créditos),
//  (b) el conjunto de localizaciones legales de cada construcción,
//  (c) el resultado: ingenieros, créditos (tasa roja y 4.º espacio), maquinaria a la rueda, giro, devolución de la rueda, tecnología a la rueda,
//      pieza colocada, contador de piezas e ingreso de la tablero de compañía (PV, créditos, energía, excavadoras/hormigoneras, giros).
// Alcance: compañías USA/Italia/Alemania/Francia/Países Bajos, oficiales sin efecto de coste; tecnologías básicas. Uso: cd engine && node ../audit/oracle6.js N offset [maxSteps]
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const DATA = B.DATA;
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
const N = +process.argv[2] || 20, off = +process.argv[3] || 0, MAXS = +process.argv[4] || 6000;
const V = {}, cnt = {}; let CTX = ''; let CUR0 = null;
const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m + ' @' + CTX }; V[id].n++; }; const hit = (k) => { cnt[k] = (cnt[k] || 0) + 1; };
// ---- reglamento (transcrito aparte) ----
const ENG_SPACE = [1, 2, 3, 3];                      // ingenieros del 1.º..4.º espacio de construcción
const LIMIT = { base: 5, elev: 5, cond: 5, ph: 4 };
const BASE_EXC = { P: 3, B: 3, H: 4, M: 5 }, ELEV_MIX = { P: 2, B: 2, H: 3, M: 4 };
const TYPE_S = { B: 'base', E: 'elev', C: 'cond', P: 'ph' };
let ADL = false; // Adler: la loseta de Elevación admite además Bases (regla del oficial; se audita en el oráculo 1): sin comparar 'elev'
const allowed = (t) => ((t.type === '' || t.type === 'W') ? ['base', 'elev', 'cond', 'ph'] : (TYPE_S[t.type] ? [TYPE_S[t.type]] : [])).filter(s => !(ADL && s === 'elev'));
const plain = (p) => ['USA', 'Italy', 'Germany', 'France', 'Netherlands'].includes(p.co) && !['jordan', 'mcdowell', 'krylov', 'sekibo', 'gennaro', 'tommaso', 'leslie', 'margot', 'luciani', 'alberti', 'audia'].includes(p.off) && !p.copied && !p.xm;
const areaOf = (S, b) => DATA.map.basins[b].area;
function need(S, p, s, loc) { // {E,M,red}
  if (s === 'base') return { E: p.off === 'adler' ? 3 : BASE_EXC[areaOf(S, loc.basin)], M: 0, red: loc.red ? 3 : 0 };
  if (s === 'elev') return { E: 0, M: ELEV_MIX[areaOf(S, loc.basin)], red: 0 };
  if (s === 'ph') return { E: 0, M: 2 + p.built.ph, red: loc.red ? 3 : 0 };
  return { E: 2 * loc.v, M: 0, red: 0 };
}
function locsLegal(S, p, s, fee4) {
  const out = [], D = Object.values(S.map.dams), PH = Object.values(S.map.phs);
  const ok = (l) => { const n = need(S, p, s, l); return !l.blocked && n.E <= p.exc && n.M <= p.mix && fee4 + n.red <= p.credits; };
  if (s === 'base') { const mine = new Set(D.filter(d => d.owner === p.i).map(d => d.basin)); for (const d of D) if (d.owner === null && !mine.has(d.basin) && ok(d)) out.push(d.id); }
  else if (s === 'elev') { for (const d of D) if (d.owner === p.i && !d.jonly && !d.bridge && d.elev < 2 && ok(d)) out.push(d.id); }
  else if (s === 'cond') { for (const c of Object.values(S.map.cond)) if (c.owner === null && ok(c)) out.push(c.id); }
  else { const mine = new Set(PH.filter(d => d.owner === p.i).map(d => d.basin)); for (const h of PH) if (h.owner === null && !mine.has(h.basin) && ok(h)) out.push(h.id); }
  return out;
}
const sig = (set) => [...set].sort().join('|');
const norm = (w) => w.map(x => ({ t: x.tech ? x.tech.id : null, e: x.exc, m: x.mix }));
function run(g) {
  const rr = mkr(333 + g + off); const np = 2 + Math.floor(rr() * 4); CTX = 'g' + g;
  const S = B.newGame({ np, seed: 12000 + g + off, exp: {}, map: np === 5 ? '5p' : 'base' }); CUR = S; let n = 0, rec = null;
  const pickI = (pd) => { let i; const bl = pd.kind === 'turn' ? pd.opts.map((o, k) => o.a === 'build' ? k : -1).filter(k => k >= 0) : []; if (bl.length && rr() < .6) i = bl[Math.floor(rr() * bl.length)]; else if (rr() < .55) i = Math.floor(rr() * pd.opts.length); else { try { i = A.pick(S, W, 'easy', rr); } catch (e) { i = 0; } } return (i >= 0 && i < pd.opts.length) ? i : 0; };
  try {
    while (S.pending && !S.over && n++ < MAXS) {
      const pd = S.pending; CTX = 'g' + g + ' paso' + n + ' r' + S.round + ' ' + pd.kind;
      // (c) comprobación del resultado al llegar el siguiente turno (o fin)
      if (rec && pd.kind === 'turn') { if (S.round === rec.round && !S.over) check(S, rec); else hit('omitida (cambio de ronda)'); rec = null; }
      if (pd.kind === 'turn') {
        const p = S.P[pd.pl]; ADL = p.off === 'adler';
        if (plain(p) && p.cb < 5) {
          // (a) construcciones legales
          const exp = new Set();
          p.techs.forEach((t, ix) => { if (t.adv || t.type === 'L' || t.type === 'K') return; for (const s of allowed(t)) {
            if (p.built[s] >= LIMIT[s] || p.cb >= 4 || ENG_SPACE[p.cb] > p.eng) continue;
            if (locsLegal(S, p, s, p.cb === 3 ? 3 : 0).length) exp.add(ix + ':' + s); } });
          const got = new Set(pd.opts.filter(o => o.a === 'build' && !(ADL && o.s === 'elev') && !o.gen && !o.free && o.ix >= 0 && !p.techs[o.ix].adv && !['L', 'K'].includes(p.techs[o.ix].type)).map(o => o.ix + ':' + o.s));
          if (sig(exp) !== sig(got)) viol('OFERTA', 'esperado ' + sig(exp) + ' motor ' + sig(got) + ' J' + p.i + ' ' + p.co + ' eng' + p.eng + ' cb' + p.cb + ' cr' + p.credits + ' exc' + p.exc + ' mix' + p.mix); else hit('oferta ok');
        }
        const i = pickI(pd), o = pd.opts[i];
        if (o.a === 'build' && !(S.P[pd.pl].off === 'adler' && o.s === 'elev') && !o.gen && !o.free && o.ix >= 0 && plain(S.P[pd.pl]) && !S.P[pd.pl].techs[o.ix].adv && !['L', 'K'].includes(S.P[pd.pl].techs[o.ix].type)) rec = { round: S.round, pl: pd.pl, o, before: JSON.parse(JSON.stringify(S.P[pd.pl])), dams: JSON.parse(JSON.stringify(S.map)), loc: null };
        B.choose(S, i); continue;
      }
      if (pd.kind === 'bloc' && rec && pd.pl === rec.pl) {
        const p = S.P[pd.pl], s = pd.o.s; const exp = locsLegal(S, p, s, rec.before.cb === 3 ? 3 : 0); const got = pd.opts.map(o => o.loc);
        if (sig(exp) !== sig(got)) viol('LOCALIZACIONES', s + ' esperado ' + sig(exp) + ' motor ' + sig(got)); else hit('loc ok ' + s);
        const i = pickI(pd); rec.loc = pd.opts[i].loc; rec.s = s; B.choose(S, i); continue;
      }
      B.choose(S, pickI(pd));
    }
    
  } catch (e) { viol('EXC', e.message + ' ' + (e.stack || '').split('\n')[1]); }
  return n;
}
function check(S, r) {
  if (!r.loc) return; const p = S.P[r.pl], b = r.before, s = r.s, o = r.o;
  const locB = s === 'cond' ? r.dams.cond[r.loc] : s === 'ph' ? r.dams.phs[r.loc] : r.dams.dams[r.loc];
  const locA = s === 'cond' ? S.map.cond[r.loc] : s === 'ph' ? S.map.phs[r.loc] : S.map.dams[r.loc];
  const nd = need(S, b, s, locB), fee4 = b.cb === 3 ? 3 : 0;
  // pieza
  if (s === 'elev') { if (locA.elev !== locB.elev + 1) viol('PIEZA', 'elevación ' + r.loc + ' ' + locB.elev + '→' + locA.elev); }
  else if (locA.owner !== p.i) viol('PIEZA', s + ' ' + r.loc + ' no es del jugador');
  if (p.built[s] !== b.built[s] + 1) viol('CONTADOR', s + ' ' + b.built[s] + '→' + p.built[s]);
  // ingenieros y créditos
  if (p.eng !== b.eng - ENG_SPACE[b.cb]) viol('INGENIEROS', 'esperado ' + (b.eng - ENG_SPACE[b.cb]) + ' motor ' + p.eng);
  // modelo independiente de rueda/almacén/ingresos
  const w = b.wheel.map(x => ({ tech: x.tech, exc: x.exc, mix: x.mix })); const techs = b.techs.map(t => t.id);
  let exc = b.exc - nd.E, mix = b.mix - nd.M, cr = b.credits - nd.red - fee4, vp = b.vp, en = b.energy, skipStock = false, skipCr = false;
  const tk = b.techs[o.ix]; techs.splice(o.ix, 1); w[0].tech = tk; w[0].exc += nd.E; w[0].mix += nd.M;
  const rot = (k) => { for (let i = 0; i < k; i++) { const l = w.pop(); w.unshift({ tech: null, exc: 0, mix: 0 }); if (l.tech) techs.push(l.tech.id); exc += l.exc; mix += l.mix; } };
  rot(1);
  const nth = b.built[s] + 1, SLOT = { 2: '1', 4: '3', 5: '4' }; const inc = SLOT[nth] && s !== 'ph' ? (DATA.companies[b.co][s] || {})[SLOT[nth]] : undefined; if (!SLOT[nth] && (DATA.companies[b.co][s] || {})[String(b.built[s])]) viol('REGLA INGRESO', 'el motor/datos dan ingreso en la pieza ' + nth + ' de ' + s);
  if (inc) { for (const k of Object.keys(inc)) { const n = inc[k]; if (k === 'vp') vp += n; else if (k === 'c') cr += n; else if (k === 'e') en += n; else if (k === 'exc') exc += n; else if (k === 'mix') mix += n; else if (k === 'rot') rot(n); else if (k === 'mach') skipStock = true; else if (k === 'pay') skipCr = true; else if (k !== 'hs' && k !== 'now') viol('INGRESO?', 'clave ' + k); } hit('ingreso ' + s); }
  if (!skipCr && p.credits !== cr) viol('CREDITOS', s + ' esperado ' + cr + ' motor ' + p.credits + ' (rojo ' + nd.red + ' tasa4 ' + fee4 + ')');
  if (!skipStock && (p.exc !== exc || p.mix !== mix)) viol('ALMACEN', 'esperado exc' + exc + ' mix' + mix + ' motor exc' + p.exc + ' mix' + p.mix);
  if (!skipStock && JSON.stringify(norm(p.wheel)) !== JSON.stringify(norm(w).map(x => x))) { /* la rueda con tech: comparar por id */ const a = norm(p.wheel), c = w.map(x => ({ t: x.tech ? x.tech.id : null, e: x.exc, m: x.mix })); if (JSON.stringify(a) !== JSON.stringify(c)) viol('RUEDA', JSON.stringify(a) + ' vs ' + JSON.stringify(c)); }
  if ([...p.techs.map(t => t.id)].sort().join() !== techs.sort().join()) viol('TECNOLOGIAS', 'esperado ' + techs.sort() + ' motor ' + p.techs.map(t => t.id).sort());
  if (p.vp !== vp && !(inc && skipCr)) viol('PV', 'esperado ' + vp + ' motor ' + p.vp);
  if (inc && inc.e && b.off !== 'fiesler' && p.energy !== en) viol('ENERGIA', 'esperado ' + en + ' motor ' + p.energy);
  hit('construccion ' + s);
}
// ---- (A) datos de los tableros de compañía frente al reglamento: ingresos solo en 2.ª/4.ª/5.ª pieza; el 3.er ingreso es de 7 PV en TODAS las compañías; la central no da ingreso
CTX = 'datos';
for (const co of Object.keys(DATA.companies)) for (const s of ['base', 'elev', 'cond', 'ph']) {
  if (co === 'Japan' || co === 'Brazil') { hit('datos ' + co + ' exento (tablero de la expansión Far Companies; no figura en el reglamento base)'); continue; }
  const t = DATA.companies[co][s] || {}, ks = Object.keys(t);
  if (s === 'ph') { if (ks.length) viol('DATOS', co + ' central con ingreso'); continue; }
  for (const k of ks) if (!['1', '3', '4'].includes(k) && co !== 'Brazil') viol('DATOS', co + ' ' + s + ' ingreso en casilla ' + k);
  const k4 = t['4']; if (co !== 'Brazil' && !(k4 && Object.keys(k4).length === 1 && k4.vp === 7)) viol('DATOS', co + ' ' + s + ' 3.er ingreso no es 7 PV: ' + JSON.stringify(k4));
  for (const k of ['1', '3']) if (co !== 'Brazil' && !t[k]) viol('DATOS', co + ' ' + s + ' sin ingreso en casilla ' + k); else hit('datos ' + co + ' ' + s + k);
}
// ---- (B) fase de Ingresos: cada jugador cobra el ingreso activo de TODAS sus piezas construidas (2.ª,4.ª,5.ª), por tipo
const oInc = B.TASK.income; let CUR = null;
B.TASK.income = (S2, t) => {
  if (S2 !== CUR) return oInc(S2, t);
  const p = S2.P[t.pl], q0 = S2.q.length; oInc(S2, t); const added = S2.q.slice(q0);
  if (p.co === 'Brazil') return; const exp = {}, got = {};
  for (const s of ['base', 'elev', 'cond']) { const n = p.built[s], c = DATA.companies[p.co][s] || {}; for (const [m, k] of [[2, '1'], [4, '3'], [5, '4']]) if (n >= m && c[k]) for (const [e, v] of Object.entries(c[k])) if (e !== 'pay') exp[e] = (exp[e] || 0) + v; }
  for (const a of added) { if (a.t === 'fx') for (const e of a.list) got[e.t] = (got[e.t] || 0) + e.n; else if (a.t === 'incpay') for (const e of a.list) got[e.t] = (got[e.t] || 0) + e.n; }
  const ks = new Set([...Object.keys(exp), ...Object.keys(got)]); let bad = false; for (const k of ks) if ((exp[k] || 0) !== (got[k] || 0)) bad = true;
  if (bad) viol('FASE INGRESOS', p.co + ' piezas b' + p.built.base + ' e' + p.built.elev + ' c' + p.built.cond + ' esperado ' + JSON.stringify(exp) + ' motor ' + JSON.stringify(got)); else if (Object.keys(exp).length) hit('fase ingresos ok');
};
let tot = 0; for (let g = 0; g < N; g++) { tot += run(g); }
B.TASK.income = oInc;
console.log(JSON.stringify({ partidas: N, pasos: tot, cubiertos: cnt, violaciones: V }, null, 1));
