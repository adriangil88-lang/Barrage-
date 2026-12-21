/* IA de Barrage: valor aprendido (TD/Monte-Carlo con auto-juego) + política softmax sobre TODAS las decisiones opcionales. */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const D = B.DATA;
const NF = 64;
function phi(S, p) {
  const f = new Array(NF).fill(0); let k = 0;
  const opp = S.P.filter(q => q.i !== p.i);
  const avg = (fn) => opp.length ? opp.reduce((a, q) => a + fn(q), 0) / opp.length : 0;
  const r = S.round / 5;
  const push = (v) => { f[k++] = v; };
  const myDams = Object.values(S.map.dams).filter(d => d.owner === p.i);
  const water = myDams.reduce((a, d) => a + d.water, 0);
  const cap = myDams.reduce((a, d) => a + B.damCap(S, d), 0);
  const cands = B.prodCandidates(S, p, null);
  let bestE = 0; for (const x of cands) { const c = S.map.cond[x.cond], d = S.map.dams[x.dam]; bestE = Math.max(bestE, d.water * c.v + B.phBonus(p)); }
  const locked = p.wheel.reduce((a, w) => a + w.exc + w.mix + (w.tech ? 1 : 0), 0);
  const inc = ['base', 'elev', 'cond'].reduce((a, s) => a + Math.max(0, p.built[s] - 1), 0);
  const nodeAreas = { M: 0, H: 0, P: 0 };
  const basins = new Set();
  for (const d of myDams) { nodeAreas[D.map.basins[d.basin].area === 'B' ? 'P' : D.map.basins[d.basin].area]++; basins.add(d.basin); }
  const myPh = Object.values(S.map.phs).filter(h => h.owner === p.i);
  const open = p.contracts.filter(c => !c.done); const done = p.contracts.filter(c => c.done).length;
  const minNeed = open.length ? Math.min(...open.map(c => B.contractById(c.id).need)) : 12;
  const oppE = opp.length ? Math.max(...opp.map(q => q.energy)) : 0;
  const myBlocked = Object.values(S.mg).reduce((a, r2) => a + (r2.L === p.i) + (r2.R === p.i), 0);
  // generales
  push((p.vp - avg(q => q.vp)) / 20); push(p.vp / 60);
  push(p.credits / 10); push(p.exc / 10); push(p.mix / 10); push(locked / 12); push(p.eng / 12);
  push(p.built.base / 5); push(p.built.elev / 5); push(p.built.cond / 5); push(p.built.ph / 4);
  push(inc / 8); push(water / 8); push(cap / 8); push((cap - water) / 8);
  push(Math.min(bestE, 30) / 20); push(cands.length / 6); push(myPh.length ? 1 : 0); push(myDams.length ? 1 : 0);
  push(p.energy / 20); push((p.energy - oppE) / 15); push(p.energy >= 6 ? 1 : 0);
  push(p.advN / 4); push(open.length / 3); push(done / 5); push(minNeed / 12);
  push(nodeAreas.M / 3); push(nodeAreas.H / 3); push(nodeAreas.P / 3); push(basins.size / 6);
  push(myBlocked / 4); push(p.techs.length / 5);
  push((p.credits + p.exc + p.mix) / 20);
  // dependientes de fase
  const base0 = k;
  for (let j = 0; j < 22; j++) push(f[j] * r);
  k = 56;
  // expansiones (cero en partidas sin ellas): riego, puentes, asentamientos, obras externas, edificios privados
  push((p.irr || []).length / 6); push((p.irr || []).filter(t => t.on).length / 4); push((p.br || []).length / 3);
  push(myDams.filter(d => d.bridge).reduce((a, d) => a + 1 + d.elev, 0) / 6); push((p.extDone || 0) / 3); push((p.pbs || []).length / 3);
  push(Object.entries(S.mg).filter(([id, r2]) => /^ST-/.test(id) && r2.L === p.i).length / 3); push((p.irrBonus || 0) / 4);
  while (k < NF) push(0);
  return f;
}
function defaultW() { const w = new Array(NF).fill(0); w[0] = 1.2; w[1] = 1.0; w[7] = .15; w[8] = .1; w[9] = .1; w[10] = .3; w[11] = .4; w[12] = .1; w[13] = .1; w[15] = .15; w[17] = .2; w[19] = .1; w[20] = .1; w[22] = .1; w[24] = .1; return w; }
function V(w, S, p) { const f = phi(S, p); let s = 0; for (let i = 0; i < NF; i++) s += (w[i] || 0) * f[i]; return s; }
function settle(w, S, pl, maxSteps) {
  let n = 0;
  while (S.pending && !S.over && S.pending.pl === pl && n < (maxSteps || 12)) {
    if (S.pending.kind === 'info') { B.choose(S, 0); continue; }
    if (S.pending.kind === 'turn' && n > 0) break;
    const o = S.pending.opts; if (o.length === 1) { B.choose(S, 0); n++; continue; }
    let best = 0, bv = -1e9;
    for (let i = 0; i < o.length; i++) { const S2 = B.clone(S); B.choose(S2, i); const v = S2.over ? finalV(S2, pl) : V(w, S2, S2.P[pl]); if (v > bv) { bv = v; best = i; } }
    B.choose(S, best); n++;
  }
  return S;
}
function finalV(S, pl) { const m = S.P[pl].vp - S.P.filter(q => q.i !== pl).reduce((a, q) => a + q.vp, 0) / Math.max(1, S.np - 1); return m / 10; }
function evalOpt(w, S, i) {
  const pl = S.pending.pl; const S2 = B.clone(S); B.choose(S2, i); settle(w, S2, pl, 14);
  return S2.over ? finalV(S2, pl) : V(w, S2, S2.P[pl]);
}
const LEVELS = { easy: { tau: 1.2, eps: 0.25, depth: 0 }, medium: { tau: 0.18, eps: 0.03, depth: 0 }, hard: { tau: 0.05, eps: 0, depth: 1 } };
/* preferencias de selección inicial (compañía+oficial+contrato) aprendidas por autojuego */
let DRAFT = { v: {}, n: {} };
function setDraft(d) { DRAFT = d && d.v ? d : { v: {}, n: {} }; }
function draftKeys(o) { return ['co:' + o.pair.co, 'off:' + o.pair.off, 'sc:' + o.sc, 'pr:' + o.pair.co + '+' + o.pair.off]; }
function draftScore(o) { return draftKeys(o).reduce((a, k) => a + (DRAFT.v[k] || 0), 0); }
function pick(S, w, level, rng) {
  const L = LEVELS[level] || LEVELS.medium; const o = S.pending.opts; const n = o.length;
  if (n === 1) return 0;
  const r = rng || Math.random;
  if (S.pending.kind === 'draft') { // elección inicial: softmax sobre preferencias aprendidas (exploración según nivel)
    if (r() < Math.max(L.eps, 0.1)) return Math.floor(r() * n);
    const sc = o.map(draftScore), mx = Math.max(...sc), ex = sc.map(v => Math.exp((v - mx) / Math.max(L.tau, 0.15))), sm = ex.reduce((a, b) => a + b, 0);
    let u = r() * sm, k = 0; while (k < n - 1 && (u -= ex[k]) > 0) k++; return k;
  }
  if (r() < L.eps) return Math.floor(r() * n);
  let vals = o.map((_, i) => evalOpt(w, S, i));
  if (L.depth > 0 && n > 1) { // refinar los 3 mejores con simulación del resto de la ronda
    const idx = vals.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 3);
    for (const [, i] of idx) { vals[i] = 0.5 * vals[i] + 0.5 * rollout(w, S, i, 4, r); }
  }
  const mx = Math.max(...vals); const ex = vals.map(v => Math.exp((v - mx) / L.tau)); const sum = ex.reduce((a, b) => a + b, 0);
  let u = r() * sum, k = 0; while (k < n - 1 && (u -= ex[k]) > 0) k++; return k;
}
function rollout(w, S, i, nsim, r) {
  const pl = S.pending.pl; let tot = 0;
  for (let s = 0; s < nsim; s++) {
    const S2 = B.clone(S); B.choose(S2, i); const ph0 = S2.phase, rd = S2.round; let g = 0;
    while (!S2.over && S2.round === rd && g++ < 400) {
      if (!S2.pending) break;
      const k = S2.pending.kind; if (k === 'info') { B.choose(S2, 0); continue; }
      const q = S2.pending.pl; const n = S2.pending.opts.length;
      if (n === 1) { B.choose(S2, 0); continue; }
      // política rápida: elegir según valor inmediato con ruido
      let best = 0, bv = -1e9;
      for (let j = 0; j < n; j++) { const S3 = B.clone(S2); B.choose(S3, j); const v = (S3.over ? finalV(S3, q) : V(w, S3, S3.P[q])) + (r() - .5) * 0.15; if (v > bv) { bv = v; best = j; } }
      B.choose(S2, best);
    }
    tot += S2.over ? finalV(S2, pl) : V(w, S2, S2.P[pl]);
  }
  return tot / nsim;
}
/* --- aprendizaje: auto-juego --- */
function selfplay(w, np, seed, level, rec, exp, map) {
  const S = B.newGame({ np, seed, exp: exp || {}, map: map || 'base' }); const samples = [], draftRec = []; let rng = seed * 7919 + 13; const r = () => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; };
  let guard = 0;
  while (!S.over && guard++ < 30000) {
    const pl = S.pending.pl; const i = pick(S, w, level, r);
    const kind = S.pending.kind; if (kind === 'draft') draftRec.push({ pl, keys: draftKeys(S.pending.opts[i]) });
    if (S.pending.opts.length > 1 && kind !== 'draft' && rec) { const S2 = B.clone(S); B.choose(S2, i); if (!S2.over) samples.push({ pl, f: phi(S2, S2.P[pl]) }); }
    B.choose(S, i);
  }
  return { S, samples, draftRec };
}
function learn(w, res, lr) {
  const S = res.S;
  for (const d of res.draftRec || []) { const t = Math.max(-3, Math.min(3, finalV(S, d.pl))); for (const k of d.keys) { DRAFT.n[k] = (DRAFT.n[k] || 0) + 1; DRAFT.v[k] = (DRAFT.v[k] || 0) + Math.max(0.02, 1 / (DRAFT.n[k] + 4)) * (t - (DRAFT.v[k] || 0)); } }
  for (const s of res.samples) { const t = Math.max(-3, Math.min(3, finalV(S, s.pl))); let v = 0; for (let i = 0; i < NF; i++) v += (w[i] || 0) * s.f[i]; const err = t - v; for (let i = 0; i < NF; i++) w[i] = (w[i] || 0) + lr * err * s.f[i]; }
}
const API = { setDraft, getDraft: () => DRAFT, NF, phi, defaultW, V, pick, selfplay, learn, finalV, LEVELS };
if (typeof module !== 'undefined') module.exports = API; else root.BarrageAI = API;
})(typeof window !== 'undefined' ? window : globalThis);
