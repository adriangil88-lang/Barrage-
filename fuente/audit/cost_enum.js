// Costes de construcción: referencia independiente (tablas del reglamento + habilidades de oficial/técnica) comparada con B.plans
// en TODAS las combinaciones de zona, tipo, valor de conducto, recursos disponibles, oficial, técnica y casilla roja. Uso: cd engine && node ../audit/cost_enum.js
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
let ok = 0, bad = 0, n = 0; const t = (nm, c, m) => { if (c) ok++; else { bad++; if (bad < 12) console.log('FALLA', nm, m || ''); } };
const S = B.newGame({ np: 2, seed: 2, exp: { far: true, promo: true }, map: 'base' }); while (S.pending && S.pending.kind === 'draft') B.choose(S, 0);
const area = { P: { exc: 3, mix: 2 }, H: { exc: 4, mix: 3 }, M: { exc: 5, mix: 4 } };
const basinOf = { P: 'P1', H: 'H1', M: 'M1' };
// referencia: conjunto de pagos posibles {exc,mix,créditos}
function ref(o) { // o: s, a (zona), v (valor conducto), red, ph (centrales construidas), off, co, bzIdx, tech, exc, mix, xm, cr
  let vars = [];
  const bzx = (o.co === 'Brazil' && o.s !== 'ph') ? ({ 2: [1, 0], 3: [0, 1], 4: [1, 1] }[o.bzIdx] || [0, 0]) : [0, 0];
  if (o.s === 'base') vars.push({ E: o.off === 'adler' ? 3 : area[o.a].exc, M: 0, A: 0 });
  else if (o.s === 'elev') vars.push(o.co === 'Japan' ? { E: area[o.a].exc - 1 + (o.a === 'P' ? 0 : 0) && ({ P: 2, H: 3, M: 4 })[o.a], M: 0, A: 0 } : { E: 0, M: area[o.a].mix, A: 0 });
  else if (o.s === 'ph') vars.push({ E: 0, M: 2 + o.ph, A: 0 });
  else { let e = 2 * o.v; if (o.tech === 'cacb87' && e >= 6) e = 5; vars.push({ E: e, M: 0, A: 0 }); if (o.off === 'mcdowell') vars.push({ E: 0, M: o.v, A: 0 }); }
  vars = vars.map(x => ({ E: x.E + bzx[0], M: x.M + bzx[1], A: 0 }));
  if (o.tech === '67b4ee') vars = vars.map(x => ({ E: 0, M: 0, A: x.E + x.M }));
  const fee = ((o.s === 'base' || o.s === 'ph') && o.red && o.tech !== '2eb9ec') ? 3 : 0;
  const out = new Set();
  for (const x of vars) for (let ae = 0; ae <= x.A; ae++) {
    let Ee = x.E + ae, Mm = x.M + x.A - ae; if (o.tech === 'bf97fa' && o.s === 'base') Ee = 0;
    const jm = o.off === 'jordan';
    for (let se = 0; se <= (jm ? Math.max(0, Ee - bzx[0]) : 0); se++) for (let sm = 0; sm <= (jm ? Math.max(0, Mm - bzx[1]) : 0); sm++) {
      const pe = Ee - se, pm = Mm - sm, cr = 3 * (se + sm) + fee;
      const xe = Math.max(0, pe - o.exc), xm = Math.max(0, pm - o.mix);
      if (xe + xm > o.xm || cr > o.cr) continue; out.add(pe + '/' + pm + '/' + cr);
    }
  }
  return out;
}
const techs = [null, '67b4ee', 'bf97fa', 'cacb87', '2eb9ec'];
for (const s of ['base', 'elev', 'ph', 'cond']) for (const a of ['P', 'H', 'M']) for (const v of (s === 'cond' ? [1, 2, 3, 4] : [1])) for (const red of [false, true]) for (const ph of (s === 'ph' ? [0, 1, 2, 3] : [0]))
  for (const off of ['adler', 'mcdowell', 'jordan', 'fiesler']) for (const co of ['Italy', 'Brazil', 'Japan']) for (const bzIdx of (co === 'Brazil' ? [0, 1, 2, 3, 4] : [0])) for (const tech of techs)
    for (const exc of [0, 2, 4, 6]) for (const mix of [0, 2, 4]) for (const xm of (co === 'Brazil' ? [0, 1, 2] : [0])) for (const cr of [0, 3, 6, 12]) {
      if (s === 'ph' && (tech === '2eb9ec' && false)) continue; n++;
      const p = S.P[0]; p.co = co; p.off = off; p.copied = null; p.exc = exc; p.mix = mix; p.xm = xm; p.credits = cr; p.built = { base: 0, elev: 0, cond: 0, ph, bld: 0 }; p.bz = {}; p.bzSel = bzIdx ? { base: bzIdx, elev: bzIdx, cond: bzIdx } : {}; p.eng = 12;
      const loc = { basin: basinOf[a], red, v, id: 'x', blocked: false }; if (s === 'cond') { loc.v = v; }
      const eff = tech ? { id: tech, adv: true, type: '' } : { id: 'basic', adv: false, type: '' };
      let got; try { got = new Set(B.plans(S, p, s, loc, eff, 0).map(x => x.exc + '/' + x.mix + '/' + x.cr)); } catch (e) { got = new Set(['ERR ' + e.message]); }
      const r = ref({ s, a, v, red, ph, off, co, bzIdx, tech, exc, mix, xm, cr });
      const same = got.size === r.size && [...got].every(x => r.has(x));
      t('coste', same, JSON.stringify({ s, a, v, red, ph, off, co, bzIdx, tech, exc, mix, xm, cr }) + ' motor ' + [...got] + ' ref ' + [...r]);
    }
console.log(n + ' combinaciones; ' + ok + ' ok, ' + bad + ' fallos'); if (bad) process.exit(1);
