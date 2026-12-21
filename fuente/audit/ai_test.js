// Cobertura de la IA: autojuego con aprendizaje, nivel difícil (rollout) y borrador aprendido.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
let ok = 0, bad = 0; const t = (n, c, m) => { if (c) ok++; else { bad++; console.log('FALLA', n, m || ''); } };
const w = W.slice ? W.slice() : (W.w || W).slice();
const res = A.selfplay(w, 3, 41, 'medium', true, {}, 'base'); t('selfplay termina', res.S.over, ''); t('selfplay registra muestras', res.samples.length > 0 && res.draftRec.length === 3, res.samples.length);
const before = w.slice(); A.learn(w, res, 0.01); t('learn cambia pesos', w.some((x, i) => x !== before[i]), ''); t('learn registra borrador', Object.keys(A.getDraft().n).length > 0, '');
A.setDraft(A.getDraft()); A.setDraft(null);
const res2 = A.selfplay(w, 2, 43, 'easy', false, { lee: true }, 'base'); t('selfplay fácil sin registro', res2.S.over, '');
// Nivel difícil: unas cuantas decisiones reales con rollout
{ const S = B.newGame({ np: 3, seed: 5, exp: {}, map: 'base' }); let n = 0, r = 1; const rng = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  while (S.pending && !S.over && n < 60) { B.choose(S, A.pick(S, w, 'hard', rng)); n++; } t('nivel difícil juega', n === 60 || S.over, n); }
{ const S = B.newGame({ np: 2, seed: 1, exp: {}, map: 'base' }); while (S.pending && S.pending.kind === 'draft') B.choose(S, 0); t('V finito', Number.isFinite(A.V(w, S, S.P[0])), ''); }
t('defaultW tiene NF pesos', A.defaultW().length === A.NF, '');
{ const S = B.newGame({ np: 3, seed: 8, exp: {}, map: 'base' }); const i = A.pick(S, w, 'easy', () => 0); t('draft: exploración devuelve opción válida', i >= 0 && i < S.pending.opts.length, i); }
console.log(ok + ' ok, ' + bad + ' fallos'); if (bad) process.exit(1);
