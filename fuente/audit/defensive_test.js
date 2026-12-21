// Ramas defensivas (entradas imposibles en juego normal): deben fallar con error claro o devolver "no manejado", nunca corromper el estado.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
let ok = 0, bad = 0; const t = (n, c, m) => { if (c) ok++; else { bad++; console.log('FALLA', n, m || ''); } };
const thr = (f) => { try { f(); return false; } catch (e) { return true; } };
const S = B.newGame({ np: 3, seed: 3, exp: { lee: true }, map: 'base' }); while (S.pending && S.pending.kind === 'draft') B.choose(S, 0);
const p = S.P[0];
t('acción desconocida lanza error', thr(() => { B.RULES.turnHandle && 0; S.pending = { pl: 0, kind: 'turn', opts: [{ a: 'zzz' }] }; B.choose(S, 0); }));
t('turnHandle desconocido → false', B.RULES.turnHandle(S, p, { a: 'zzz' }) === false);
t('fx desconocido → false (Lee)', B.RULES.fx(S, { i: 0 }, { t: 'zzz' }) === false);
t('mgmt desconocido lanza error', thr(() => B.RULES.mgmt(S, p, { type: 'zzz' }, {}, {})));
t('fx desconocido en motor lanza error', thr(() => { S.q = [{ t: 'fx', pl: 0, list: [{ t: 'zzz' }], i: 0 }]; B.run(S); }));
console.log(ok + ' ok, ' + bad + ' fallos'); if (bad) process.exit(1);
