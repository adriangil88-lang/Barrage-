/* Oficiales promocionales: Wu Fang (acción personal). Los demás (Amir, Franz, Gennaro, Octavius, Audia) están integrados en core.js. */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK } = B;
const prevTE = RULES.turnExtra;
RULES.turnExtra = (S, p, o) => {
  if (prevTE) prevTE(S, p, o);
  if (B.hasOff(S, p, 'wufang') && p.wuRound !== S.round && (p.copied === 'wufang' || p.eng >= 1) && Object.values(S.map.dams).some(d => d.owner === p.i && d.water > 0))
    o.push({ a: 'wu', eng1: true, txt: 'Wu Fang: producir energía = gotas en tus presas (1 ingeniero)' });
};
const prevTH = RULES.turnHandle;
RULES.turnHandle = (S, p, o) => {
  if (o.a === 'wu') { if (p.copied !== 'wufang') p.eng -= 1; p.wuRound = S.round; S.q.push({ t: 'endturn', pl: p.i }); S.q.push({ t: 'wufang', pl: p.i }); return true; }
  return prevTH ? prevTH(S, p, o) : false;
};
TASK.wufang = (S, t) => {
  const p = S.P[t.pl];
  const n = Object.values(S.map.dams).filter(d => d.owner === p.i).reduce((a, d) => a + d.water, 0);
  if (B.inform(S, t, t.pl, 'Wu Fang: produce ' + n + ' de energía (una por gota en tus presas, sin mover el agua) y puedes usarla para cumplir un contrato.')) return;
  p.eBefore = p.energy; B.addEnergy(S, p, n, true); B.log(S, p.co + ' (Wu Fang) produce ' + n);
  if (n > 0) S.q.push({ t: 'ctr', pl: p.i, E: n, fromProd: true, eBefore: p.eBefore });
};
})(typeof window !== 'undefined' ? window : globalThis);
