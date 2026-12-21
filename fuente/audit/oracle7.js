// ORÁCULO 7 (independiente): PRODUCCIÓN, FLUJO DEL AGUA TRAS PRODUCIR Y CONTRATOS. Lockstep: en cada 'prodsel', 'prodn' y 'ctr' recalcula desde el reglamento
//  (a) las combinaciones presa→conducto→central legales, (b) las gotas posibles y la energía (gotas×valor + fila + bono de centrales; Fiesler mín. 4 antes de modificadores),
//  (c) tras producir: agua de TODAS las presas (la gota sigue su curso), créditos/PV del dueño de un conducto ajeno, energía,
//  (d) los contratos ofrecidos (necesidad ≤ energía producida; nacionales) y (e) el efecto del contrato cumplido (PV, créditos, energía, excavadoras, hormigoneras, giros).
// Alcance: sin Octavius/Franz/Krylov/Luciani/Sekibo-copia, compañías con <3 centrales (los poderes de 3.ª central se cubren en examples_test), mapa base/5p. Uso: cd engine && node ../audit/oracle7.js N offset [maxSteps]
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const DATA = B.DATA;
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
const N = +process.argv[2] || 20, off = +process.argv[3] || 0, MAXS = +process.argv[4] || 6000;
const V = {}, cnt = {}; let CTX = '';
const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: m + ' @' + CTX }; V[id].n++; }; const hit = (k) => { cnt[k] = (cnt[k] || 0) + 1; };
const plain = (p) => ['USA', 'Italy', 'Germany', 'France', 'Netherlands'].includes(p.co) && p.built.ph < 3 && !['octavius', 'franz', 'krylov', 'sekibo', 'luciani', 'leslie', 'tommaso', 'margot', 'alberti', 'audia'].includes(p.off) && !p.copied;
const bonusPH = (n) => n >= 4 ? 3 : n >= 2 ? 1 : 0; // reglamento: 2 centrales +1; 4 centrales +3 en total
const riv = (b) => DATA.map.river[b];
const dams = (S, b) => Object.values(S.map.dams).filter(d => d.basin === b).sort((a, c) => (a.idx ?? 0) - (c.idx ?? 0));
const cap = (S, d) => { const lvl = 1 + d.elev; if (d.owner !== null && d.owner >= 0 && S.P[d.owner].off === 'delmonte' && lvl === 3) return 4; return lvl; };
function flowInto(S, W2, basin, n) { // n gotas empiezan en 'basin' (la cuenca de la central); cada una se detiene en la 1.ª presa construida con hueco, si no sigue río abajo
  let b0 = basin; for (let k = 0; k < n; k++) { let b = b0; while (b) { const d = dams(S, b).find(x => x.owner !== null && W2[x.id] < cap(S, x)); if (d) { W2[d.id]++; break; } b = riv(b); } } }
function cands(S, p, bonus) {
  const out = [], P = Object.values(S.map.phs).filter(h => h.owner === p.i);
  for (const ph of P) for (const c of Object.values(S.map.cond)) if (c.to === ph.basin && c.owner !== null) for (const d of dams(S, c.from)) if ((d.owner === p.i || d.owner === -1) && d.water > 0) {
    const foreign = c.owner !== p.i && c.owner >= 0 ? 1 : 0, maxn = foreign ? Math.min(d.water, p.credits) : d.water, opts = [];
    for (let n = 1; n <= maxn; n++) { let e = n * c.v; if (p.off === 'fiesler' && e < 4) e = 4; e += bonus + bonusPH(P.length); if (e >= 1) opts.push({ n, e }); }
    if (opts.length) out.push({ key: ph.id + '|' + c.id + '|' + d.id, opts, c, d, ph, foreign });
  }
  return out;
}
const sig = (a) => [...a].sort().join(';');
function run(g) {
  const rr = mkr(555 + g + off); const np = 2 + Math.floor(rr() * 4); CTX = 'g' + g;
  const S = B.newGame({ np, seed: 15000 + g + off, exp: {}, map: np === 5 ? '5p' : 'base' }); let n = 0, rec = null, crec = null;
  const pickI = (pd) => { let i; const pl = pd.kind === 'turn' ? pd.opts.map((o, k) => o.a === 'mg' && /^T/.test(o.row || '') ? k : -1).filter(k => k >= 0) : []; const bl = pd.kind === 'turn' ? pd.opts.map((o, k) => o.a === 'build' ? k : -1).filter(k => k >= 0) : []; if (pl.length && rr() < .45) i = pl[Math.floor(rr() * pl.length)]; else if (bl.length && rr() < .5) i = bl[Math.floor(rr() * bl.length)]; else if (rr() < .6) i = Math.floor(rr() * pd.opts.length); else { try { i = A.pick(S, W, 'easy', rr); } catch (e) { i = 0; } } return (i >= 0 && i < pd.opts.length) ? i : 0; };
  try {
    while (S.pending && !S.over && n++ < MAXS) {
      const pd = S.pending, p = S.P[pd.pl]; CTX = 'g' + g + ' paso' + n + ' r' + S.round + ' ' + pd.kind;
      if (pd.kind === 'prodsel' && plain(p) && pd.t && !pd.t.second && !pd.t.excludePh) {
        const bonus = pd.t.bonus, cs = cands(S, p, bonus);
        const exp = cs.map(c => c.key), got = pd.opts.filter(o => o.x).map(o => o.x.ph + '|' + o.x.cond + '|' + o.x.dam);
        if (sig(exp) !== sig(got)) viol('CANDIDATAS', 'esperado ' + sig(exp) + ' motor ' + sig(got)); else hit('candidatas ok');
        rec = { pl: p.i, bonus, cs, round: S.round };
      }
      if (pd.kind === 'prodn' && rec && rec.pl === p.i && pd.x) {
        const key = pd.x.ph + '|' + pd.x.cond + '|' + pd.x.dam, c = rec.cs.find(x => x.key === key);
        if (!c) viol('CANDIDATA?', key); else {
          const exp = c.opts.map(o => o.n + ':' + o.e), got = pd.opts.map(o => o.n + ':' + o.e);
          if (sig(exp) !== sig(got)) viol('GOTAS/ENERGIA', key + ' esperado ' + sig(exp) + ' motor ' + sig(got)); else hit('gotas ok');
          const i = pickI(pd), o = pd.opts[i];
          const W2 = {}; for (const d of Object.values(S.map.dams)) W2[d.id] = d.water; W2[c.d.id] -= o.n; flowInto(S, W2, c.ph.basin, o.n);
          rec = Object.assign(rec, { chosen: o, c, W2, cr: S.P.map(q => q.credits), vp: S.P.map(q => q.vp), en: p.energy, ownerC: c.c.owner, tot: S.P.map(q => q.contracts.map(k => k.id + k.done).join()) });
          B.choose(S, i); const adv = S.round !== rec.round || S.over || S.phase !== 'actions'; if (adv) { hit('omitida (fin de ronda)'); rec = null; continue; }
          // tras producir (ya resuelto hasta la siguiente decisión): agua, créditos, energía
          const bad = Object.values(S.map.dams).filter(d => d.water !== W2[d.id]);
          if (bad.length) viol('AGUA', 'central ' + c.ph.basin + ' n' + o.n + ' ' + JSON.stringify(dams(S, 'P1').map(d => [d.id, d.idx, d.owner, d.elev, d.water])) + JSON.stringify(dams(S, 'P2').map(d => [d.id, d.idx, d.owner, d.elev, d.water])) + ' presas distintas: ' + bad.map(d => d.id + ' motor' + d.water + ' esp' + W2[d.id]).join()); else hit('agua ok');
          const q = S.P[rec.pl]; let ecr = rec.cr[rec.pl], evp = rec.vp[rec.pl];
          if (c.foreign) { ecr -= o.n; const ow = rec.ownerC; if (S.P[ow].credits !== rec.cr[ow] + o.n || S.P[ow].vp !== rec.vp[ow] + o.n) viol('CONDUCTO AJENO', 'dueño J' + ow + ' créd ' + rec.cr[ow] + '→' + S.P[ow].credits + ' PV ' + rec.vp[ow] + '→' + S.P[ow].vp); else hit('ajeno ok'); }
          if (q.credits !== ecr) viol('PAGO', 'créditos ' + ecr + ' vs ' + q.credits);
          if (q.energy !== rec.en + o.e) viol('ENERGIA', 'esperado ' + (rec.en + o.e) + ' motor ' + q.energy); else hit('energia ok');
          rec.E = o.e; rec.after = S.pending; continue;
        }
      }
      if (pd.kind === 'ctr' && rec && rec.E !== undefined && rec.pl === p.i && pd.fromProd) {
        const E2 = rec.E, held = p.contracts.filter(k => !k.done).map(k => B.contractById(k.id)).filter(cc => cc.need <= E2).map(cc => cc.id);
        const nat = S.nat.map(id => B.contractById(id)).filter(cc => cc.need <= E2).map(cc => cc.id);
        const exp = held.concat(nat), got = pd.opts.filter(o => !o.skip).map(o => o.id);
        if (sig(exp) !== sig(got)) viol('CONTRATOS', 'E' + E2 + ' esperado ' + sig(exp) + ' motor ' + sig(got)); else hit('contratos ok');
        const i = pickI(pd), o = pd.opts[i];
        if (!o.skip) { const cc = B.contractById(o.id); crec = { pl: p.i, cc, before: JSON.parse(JSON.stringify(p)), nat: !!o.nat, ids: S.nat.slice() }; }
        const rd0 = S.round; B.choose(S, i);
        if (crec && (S.round !== rd0 || S.over || S.phase !== 'actions')) { hit('omitida (fin de ronda)'); crec = null; }
        if (crec) { // efecto del contrato: PV, créditos, energía, excavadoras, hormigoneras (giros/decisiones: se omiten)
          const q = S.P[crec.pl], b = crec.before; let vp = b.vp, cr = b.credits, en = b.energy, exc = b.exc, mix = b.mix, skip = false;
          for (const f of crec.cc.fx) { if (f.t === 'vp') vp += f.n; else if (f.t === 'c') cr += f.n; else if (f.t === 'e') en += f.n; else if (f.t === 'exc') exc += f.n; else if (f.t === 'mix') mix += f.n; else skip = true; }
          if (!skip) { const dq = S.P[crec.pl]; if (S.pending === null || true) { if (q.vp !== vp || q.credits !== cr || q.energy !== en || q.exc !== exc || q.mix !== mix) { /* puede haber decisiones pendientes que aún no se han aplicado */ if (!S.pending || !['ctr', 'mach', 'hsdrop', 'freeloc', 'bloc'].includes(S.pending.kind)) viol('EFECTO CONTRATO', crec.cc.id + ' esperado vp' + vp + ' cr' + cr + ' e' + en + ' exc' + exc + ' mix' + mix + ' motor vp' + q.vp + ' cr' + q.credits + ' e' + q.energy + ' exc' + q.exc + ' mix' + q.mix); } else hit('efecto ok'); } }
          const inHeld = q.contracts.find(k => k.id === crec.cc.id); if (!inHeld || !inHeld.done) viol('CONTRATO CUMPLIDO', crec.cc.id + ' no figura cumplido'); if (crec.nat && S.nat.includes(crec.cc.id)) viol('NACIONAL', 'sigue en la mesa'); crec = null;
        }
        continue;
      }
      if (pd.kind === 'turn') { rec = null; }
      B.choose(S, pickI(pd));
    }
  } catch (e) { viol('EXC', e.message + ' ' + (e.stack || '').split('\n')[1]); }
  return n;
}
let tot = 0; for (let g = 0; g < N; g++) tot += run(g);
console.log(JSON.stringify({ partidas: N, pasos: tot, cubiertos: cnt, violaciones: V }, null, 1));
