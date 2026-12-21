// Precarga (node -r audit/force.js audit/oracleN.js ...): fuerza combinaciones empresa/oficial en el draft.
// FORCE="Japan,Brazil,octavius,gennaro,amir" -> en cada elección de draft prefiere opciones que contengan algún término (empresa u oficial).
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const A = require(E + 'ai.js'); const orig = A.pick;
const want = (process.env.FORCE || '').toLowerCase().split(',').filter(Boolean);
if (want.length) A.pick = function (S, W, lvl, r) {
  const pd = S.pending;
  if (pd && pd.kind === 'draft') {
    const sc = (o) => want.reduce((a, w) => a + (((o.pair && (o.pair.co.toLowerCase() === w || o.pair.off.toLowerCase() === w))) ? 1 : 0), 0);
    let best = -1, bi = -1; pd.opts.forEach((o, i) => { const s = sc(o); if (s > best) { best = s; bi = i; } });
    if (best > 0) return bi;
  }
  return orig.apply(this, arguments);
};
