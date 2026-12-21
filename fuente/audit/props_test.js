// Propiedades de oficiales/compañías raras comprobadas en partidas forzadas (Gennaro, Brasil...). Uso: cd engine && node ../audit/props_test.js [partidas]
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const mkr = (seed) => { let r = seed; return () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; };
let ok = 0, bad = 0; const t = (n, c, m) => { if (c) ok++; else { bad++; if (bad < 12) console.log('FALLA', n, m || ''); } };
const N = +process.argv[2] || 24; let genChosen = 0, genOffered = 0, bzSeen = 0;
for (let g = 0; g < N; g++) {
  const rr = mkr(5000 + g); const tg = [['gennaro', 'brazil'], ['brazil', 'japan'], ['gennaro', 'krylov'], ['gennaro', 'octavius']][g % 4];
  const S = B.newGame({ np: 3 + (g % 2), seed: 700 + g, exp: { far: true, promo: true, lee: g % 3 === 0 }, map: 'base' }); const genUse = {}; let n = 0, pendGen = null;
  while (S.pending && !S.over && n++ < 6000) {
    const pd = S.pending;
    if (pd.kind === 'draft') { let bi = 0, bs = -1; pd.opts.forEach((o, k) => { const sc = tg.reduce((a, w) => a + ((o.pair.co.toLowerCase() === w || o.pair.off.toLowerCase() === w) ? 1 : 0), 0); if (sc > bs) { bs = sc; bi = k; } }); B.choose(S, bi); continue; }
    if (pd.kind === 'turn') {
      const p = S.P[pd.pl];
      if (pendGen) { t('G3 genUsed marcado tras construir con Gennaro', S.P[pendGen.pl].genUsed === pendGen.round, 'ronda ' + pendGen.round + ' genUsed ' + S.P[pendGen.pl].genUsed); pendGen = null; }
      const gens = pd.opts.filter(o => o.a === 'build' && o.gen), norm = pd.opts.filter(o => o.a === 'build' && !o.gen);
      const has = B.hasOff && p.off === 'gennaro' || p.copied === 'gennaro'; const cond = has && p.genUsed !== S.round && p.eng >= (p.copied === 'gennaro' ? 1 : 2);
      if (gens.length) { genOffered++; t('G1 gen sólo si Gennaro, no usado esta ronda y con ingenieros', cond, 'off=' + p.off + ' cop=' + p.copied + ' usado=' + p.genUsed + ' ronda=' + S.round + ' eng=' + p.eng); }
      if (cond && norm.length) t('G2 con Gennaro disponible y construcción posible se ofrece el espacio extra', gens.length > 0 || norm.every(o => (p.built[o.s] || 0) >= 5), norm.length + ' normales, 0 extra');
      if (p.co === 'Brazil') { bzSeen++; for (const s of ['base', 'elev', 'cond']) { const b = p.bz && p.bz[s]; if (b) { const used = Object.keys(b).filter(k => b[k]); t('B1 Brasil: huecos 0..4 y no más que piezas construidas', used.every(k => +k >= 0 && +k < 5) && used.length <= (p.built[s] || 0), s + ' ' + JSON.stringify(b) + ' built ' + p.built[s]); } } }
    }
    let i; if (rr() < 0.35) i = Math.floor(rr() * pd.opts.length); else { try { i = A.pick(S, W, 'medium', rr); } catch (e) { i = 0; } }
    if (!(i >= 0 && i < pd.opts.length)) i = 0;
    const o = pd.opts[i]; if (pd.kind === 'turn' && o.a === 'build' && o.gen) { genChosen++; genUse[pd.pl + ':' + S.round] = (genUse[pd.pl + ':' + S.round] || 0) + 1; t('G4 Gennaro: máximo un espacio extra por ronda', genUse[pd.pl + ':' + S.round] <= 1, pd.pl + ' ronda ' + S.round); pendGen = { pl: pd.pl, round: S.round }; }
    B.choose(S, i);
  }
}
t('se ejercitó Gennaro y Brasil', genOffered > 0 && genChosen > 0 && bzSeen > 0, genOffered + '/' + genChosen + '/' + bzSeen);
console.log(ok + ' ok, ' + bad + ' fallos (gen ofrecido ' + genOffered + ', elegido ' + genChosen + ', Brasil ' + bzSeen + ')'); if (bad) process.exit(1);
