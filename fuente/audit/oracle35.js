// ORÁCULO 35 (independiente): Oficina de contratos (reglamento base, «Contract Office») y límite de 3 contratos.
// Texto: izquierda/derecha del espacio C1..C3: «toma UN contrato privado disponible gratis» o «paga 1 crédito y toma DOS contratos privados»; solo entre los boca arriba (nunca nacionales);
// «los contratos tomados se reponen con el de arriba del mazo correspondiente (siempre 2 por nivel), pero solo al final de tu turno»; «no puedes tener más de 3 contratos boca arriba; si tras la acción tienes más
// de tres debes descartar de inmediato hasta tener tres, eligiendo tú»; los contratos cumplidos (boca abajo) no cuentan.
//  CT1 ofertas de la acción (solo privados disponibles, 2 por nivel)  CT2 coste y toma (1 gratis / 2 por 1 crédito)  CT3 reposición solo al final del turno  CT4 descarte hasta 3 (elige el jugador; cumplidos no cuentan)  CT5 fila no ofrecida sin contratos
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
let s = 4242; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n);
const ROWS = { C1: { take: 1, pay: 0, L: [1, 0], R: [1, 3], mp: 2 }, C2: { take: 1, pay: 0, L: [1, 0], R: [1, 3], mp: 4 }, C3: { take: 2, pay: 1, L: [2, 0], R: [3, 0], mp: 2 } };
for (const r of B.DATA.mgmt.rows) if (ROWS[r.id]) { const t = ROWS[r.id]; ck('CT0', 'tabla ' + r.id, [r.act.take, r.act.cost || 0, r.L.eng, r.L.fee || 0, r.R.eng, r.R.fee || 0, r.minPlayers || 2], [t.take, t.pay, t.L[0], t.L[1], t.R[0], t.R[1], t.mp]); }
function mk(np, seed) { const S = B.newGame({ np, seed, companies: ['USA', 'Italy', 'Germany', 'France'].slice(0, np), map: 'base' }); let g = 0; while (S.pending && S.pending.kind === 'draft' && g++ < 30) B.choose(S, 0); g = 0; while (S.pending && S.pending.kind !== 'turn' && g++ < 3000) B.choose(S, 0); S.opts.humans = []; S.P.forEach(p => { p.off = null; }); return S; }
const COL = ['green', 'yellow', 'red']; let N = 0;
for (let it = 0; it < 2500; it++) {
  const np = 2 + ri(3), S = mk(np, 1 + ri(8)); N++; const p = S.P[S.pending.pl];
  p.eng = 2 + ri(5); p.credits = ri(6); for (const r of B.DATA.mgmt.rows) if (!r.unlimited) S.mg[r.id] = { L: null, R: null };
  const pool = B.DATA.contracts.filter(c => c.tier !== 'starting' && c.tier !== 'national').map(c => c.id);
  const bag = pool.slice().sort(() => rnd() - .5), nx = () => bag.pop();   // ids sin repetir en toda la escena
  p.contracts = Array.from({ length: ri(5) }, () => ({ id: nx(), done: rnd() < .35 }));
  for (const k of COL) { S.cup[k] = Array.from({ length: ri(3) }, nx); S.cdeck[k] = Array.from({ length: ri(4) }, nx); }
  S.pending = null; S.q.push({ t: 'turn' }); B.run(S); if (S.pending.pl !== p.i || S.pending.kind !== 'turn') continue;
  const avail = COL.reduce((a, k) => a + S.cup[k].length, 0);
  const opts = S.pending.opts; const got = new Set(opts.filter(o => o.a === 'mg' && ROWS[o.row]).map(o => o.row + o.side));
  const exp = new Set(); for (const id of Object.keys(ROWS)) { const t = ROWS[id]; if (np < t.mp || !avail) continue; for (const sd of ['L', 'R']) { const [e, fee] = t[sd]; if (e <= p.eng && fee + t.pay <= p.credits) exp.add(id + sd); } }
  ck('CT1', 'filas de contratos (ing ' + p.eng + ' cred ' + p.credits + ' disp ' + avail + ' np ' + np + ')', [...got].sort(), [...exp].sort());
  for (let k = 0; k < opts.length; k++) { const o = opts[k]; if (o.a !== 'mg' || !ROWS[o.row] || rnd() < .6) continue; const t = ROWS[o.row], [e, fee] = t[o.side];
    const C = B.clone(S), q = C.P[p.i], b = { eng: q.eng, cr: q.credits, open: q.contracts.filter(c => !c.done).map(c => c.id), done: q.contracts.filter(c => c.done).length, cup: JSON.parse(JSON.stringify(C.cup)), deck: JSON.parse(JSON.stringify(C.cdeck)) };
    B.choose(C, k); ck('CT2', o.row + o.side + ' ing/créditos', [q.eng, q.credits], [b.eng - e, b.cr - fee - t.pay]);
    const taken = []; let guard = 0;
    while (C.pending && C.pending.kind === 'ctake' && guard++ < 5) {
      const po = C.pending.opts; ck('CT1', 'ofertas ctake = solo los contratos boca arriba', po.map(x => x.id).sort(), COL.flatMap(c => C.cup[c]).sort()); ck('CT1', 'ningún nacional', po.every(x => B.contractById(x.id).tier !== 'national'), true);
      if (C.pending.pl !== p.i) ck('CT3', 'ctake de otro jugador tras ' + o.row + o.side + ' take ' + taken.length, 1, 0); const j = ri(po.length); taken.push(po[j].id); B.choose(C, j); if (C.pending && C.pending.kind === 'ctake') ck('CT3', 'sin reposición entre las dos tomas', COL.map(c => C.cup[c].length).every((n, ci) => n <= b.cup[COL[ci]].length), true); }
    const want = Math.min(t.take, avail); ck('CT2', o.row + o.side + ' nº tomados', taken.length, want);
    // tras la acción: ¿descarte? (se pide al final del turno, tras reponer)
    const afterOpen = b.open.length + taken.length;
    for (const kk of COL) ck('CT3', 'reposición a 2 por nivel (' + kk + ')', C.cup[kk].length, Math.min(2, b.cup[kk].length - taken.filter(id => b.cup[kk].includes(id)).length + b.deck[kk].length));
    if (afterOpen > 3) { ck('CT4', 'pide descarte con ' + afterOpen, C.pending && C.pending.kind, 'discard');
      let g2 = 0; while (C.pending && C.pending.kind === 'discard' && g2++ < 6) { const po = C.pending.opts; ck('CT4', 'solo se pueden descartar abiertos', po.length, q.contracts.filter(c => !c.done).length); const jj = ri(po.length), idc = po[jj].id, nb = q.contracts.filter(c => c.id === idc && !c.done).length; B.choose(C, jj); ck('CT4', 'se descarta el contrato elegido', q.contracts.filter(c => c.id === idc && !c.done).length, nb - 1); }
      ck('CT4', 'quedan 3 abiertos', q.contracts.filter(c => !c.done).length, 3); ck('CT4', 'los cumplidos no se tocan', q.contracts.filter(c => c.done).length, b.done);
    } else ck('CT4', 'sin descarte con ' + afterOpen, !C.pending || C.pending.kind !== 'discard', true);
  }
}
const k = Object.keys(V); console.log('oráculo 35 (Oficina de contratos): ' + N + ' escenarios; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex.slice(0, 400))); process.exit(k.length ? 1 : 0);
