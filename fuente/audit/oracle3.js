// ORÁCULO 3: legalidad y completitud del CONJUNTO DE OPCIONES que ofrece el motor (no solo del resultado de la opción elegida).
// Independiente de oracle.js (costes/efectos de la acción elegida) y de oracle2.js (fases). Reglas tomadas del texto del reglamento (ocr1):
//  - Producción: ≥1 gota en presa propia o neutral; central propia; conducto de CUALQUIER color que conecte la presa con la central;
//    conducto ajeno = 1 crédito por gota; no se puede producir si la energía total < 1.
//  - Base: espacio libre, 1 base por cuenca y color; Elevación: sobre presa propia, máx. 2; Conducto: espacio libre; Central: espacio libre, 1 por cuenca y color.
//  - Tablero de gestión: espacio libre, ingenieros suficientes, créditos (tasa de la derecha + coste de la acción), nº de jugadores.
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const A = require(E + 'ai.js'), fs = require('fs'); const W = JSON.parse(fs.readFileSync(E + 'weights.json'));
const DATA = B.DATA; const V = {}, cov = {}; let CTX = '';
const viol = (id, m) => { V[id] = V[id] || { n: 0, ex: [] }; V[id].n++; if (V[id].ex.length < 3) V[id].ex.push(m); }; const hit = (id) => { cov[id] = (cov[id] || 0) + 1; };
const areaOf = (S, b) => (S.mapData ? S.mapData : DATA.maps[S.opts.map] || DATA.map).basins[b].area;
const mapD = (S) => (DATA.maps && DATA.maps[S.opts.map]) || DATA.map;
const SP = [1, 2, 3, 3];

function chkProd(S, pd) {
  const p = S.P[pd.pl], t = pd.t; if (!t) return;
  const dams = S.map.dams, conds = S.map.cond, phs = S.map.phs; const off = new Set();
  for (const o of pd.opts) { if (!o.x || o.x.chain) continue; const x = o.x; off.add(x.dam + '|' + x.cond + '|' + x.ph);
    const d = dams[x.dam], c = conds[x.cond], h = phs[x.ph]; hit('PS-legal');
    if (!d || !c || !h) { viol('PS-ref', CTX + ' ' + JSON.stringify(x)); continue; }
    if (!(d.owner === p.i || (d.owner !== null && d.owner < 0))) viol('PS-dam', CTX + ' presa ' + x.dam + ' dueño ' + d.owner + ' jugador ' + p.i);
    if (d.water < 1) viol('PS-agua', CTX + ' presa ' + x.dam + ' sin agua');
    if (c.owner === null) viol('PS-cond', CTX + ' conducto ' + x.cond + ' sin construir');
    if (c.from !== d.basin || c.to !== h.basin) viol('PS-conex', CTX + ' ' + x.dam + '→' + x.cond + '→' + x.ph + ' no conecta');
    if (h.owner !== p.i) viol('PS-ph', CTX + ' central ' + x.ph + ' dueño ' + h.owner + ' ≠ ' + p.i);
  }
  if (S.opts.exp.promo || S.opts.exp.lee || S.opts.exp.far || t.noBonus === undefined && false) return;
  // completitud: toda terna legal con energía alcanzable ≥1 debe ofrecerse
  const bonus = t.bonus || 0;
  for (const d of Object.values(dams)) { if (!(d.owner === p.i || (d.owner !== null && d.owner < 0)) || d.water < 1) continue;
    for (const c of Object.values(conds)) { if (c.owner === null || c.from !== d.basin) continue;
      for (const h of Object.values(phs)) { if (h.owner !== p.i || h.basin !== c.to || h.id === t.excludePh) continue; // Alemania: la 2.ª producción debe ser en OTRA central
        const foreign = c.owner !== p.i; const maxn = foreign ? Math.min(d.water, p.credits) : d.water; let ok = false;
        for (let n = 1; n <= maxn; n++) if (n * c.v + bonus >= 1) ok = true;
        hit('PS-compl'); const k = d.id + '|' + c.id + '|' + h.id;
        if (ok && !off.has(k) && !pd.opts.some(o => o.x && o.x.chain)) viol('PS-falta', CTX + ' R' + S.round + ' ' + p.co + ' terna legal no ofrecida ' + k + ' (agua ' + d.water + ' v ' + c.v + ' bonus ' + bonus + ')');
      } } }
}
function chkProdN(S, pd) {
  const p = S.P[pd.pl], x = pd.x; if (!x || x.chain) return; const d = S.map.dams[x.dam], c = S.map.cond[x.cond];
  const maxn = (c.owner !== p.i) ? Math.min(d.water, p.credits) : d.water; hit('PN');
  for (const o of pd.opts) { if (o.n > maxn) viol('PN-max', CTX + ' ofrece ' + o.n + ' gotas, máx ' + maxn); if (o.n < 1) viol('PN-min', CTX); }
  if (S.opts.exp.promo || S.opts.exp.lee || S.opts.exp.far) return;
  const bonus = (pd.t && pd.t.bonus) || 0, got = new Set(pd.opts.map(o => o.n));
  for (let n = 1; n <= maxn; n++) if (n * c.v + bonus >= 1 && !got.has(n)) viol('PN-falta', CTX + ' ' + p.co + ' no ofrece n=' + n + ' (v ' + c.v + ' bonus ' + bonus + ')');
}
function chkBloc(S, pd) {
  const p = S.P[pd.pl], o = pd.o; if (!o || o.s === 'bld') return; const s = o.s; const offered = new Set(pd.opts.map(q => q.loc));
  const mineD = new Set(Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.basin));
  const minePH = new Set(Object.values(S.map.phs).filter(h => h.owner === p.i).map(h => h.basin));
  const legal = [];
  if (s === 'base') for (const d of Object.values(S.map.dams)) { if (d.owner === null && !mineD.has(d.basin) && !d.blocked) legal.push(d); }
  else if (s === 'elev') { for (const d of Object.values(S.map.dams)) if (d.owner === p.i && d.elev < 2 && !d.bridge && !d.jonly) legal.push(d); for (const d of Object.values(S.map.dams)) if (d.owner === null && !mineD.has(d.basin) && (p.co === 'Japan' || p.off === 'adler' || p.copied === 'adler') && !d.blocked) legal.push(d); }
  else if (s === 'cond') for (const c of Object.values(S.map.cond)) { if (c.owner === null && !c.blocked) legal.push(c); }
  else if (s === 'ph') for (const h of Object.values(S.map.phs)) { if (h.owner === null && !minePH.has(h.basin) && !h.blocked) legal.push(h); }
  const lset = new Set(legal.map(l => l.id)); const afford = (l) => s !== 'cond' || p.exc >= 2 * l.v;
  const fltA = (l) => (!o.areas || o.areas.includes(areaOf(S, l.basin || l.from)));
  const flt = (l) => afford(l) && (!o.areas || o.areas.includes(areaOf(S, l.basin || l.from)));
  for (const q of pd.opts) { hit('BL-legal'); const loc = (s === 'cond' ? S.map.cond : s === 'ph' ? S.map.phs : S.map.dams)[q.loc];
    if (!loc) { viol('BL-ref', CTX + ' ' + q.loc); continue; }
    if (!lset.has(q.loc)) viol('BL-ilegal-' + s, CTX + ' R' + S.round + ' ' + p.co + ' ofrece ' + q.loc + ' (dueño ' + loc.owner + ', elev ' + loc.elev + ', puente ' + loc.bridge + ')');
    if (!fltA(loc)) viol('BL-area', CTX + ' ' + q.loc + ' fuera de las áreas permitidas');
  }
  // completitud en caso «rico»: recursos de sobra y regla básica sin tope de valor
  const rich = p.exc >= 5 && p.mix >= 4 && p.credits >= 6 && (p.xm || 0) >= 0 && !S.opts.exp.geo && !S.opts.exp.promo && p.co !== 'Brazil' && /^basic/.test(o.eff || '') && !pd.feeSpace && (RULESX(S) === 0);
  if (rich) for (const l of legal) { if (!flt(l)) continue; hit('BL-compl'); if (!offered.has(l.id)) viol('BL-falta-' + s, CTX + ' R' + S.round + ' ' + p.co + ' jugador rico y no se ofrece ' + l.id); }
}
const RULESX = (S) => (S.opts.exp.nile || S.opts.exp.colorado || S.opts.map === 'duel' ? 1 : 0);
function chkTurn(S, pd) {
  const p = S.P[pd.pl]; if (S.opts.exp.promo) return; const rows = DATA.mgmt.rows;
  const offered = new Set(pd.opts.filter(o => o.a === 'mg').map(o => o.row + '|' + o.side));
  for (const o of pd.opts) if (o.a === 'build' && !o.free && !o.gen) { hit('TB'); const need = p.cb < 4 ? SP[p.cb] : 99;
    if (!['gennaro'].includes(p.off) && !/^(dfee5b|bf97fa)$/.test(o.eff || '')) { if (need > p.eng) viol('TB-eng', CTX + ' ofrece construir con ' + p.eng + ' ing, necesita ' + need); if (o.eng1 !== (need === 1)) viol('TB-eng1', CTX + ' eng1 ' + o.eng1 + ' need ' + need); }
    if ((p.built[o.s] || 0) >= (o.s === 'ph' ? 4 : 5) && o.s !== 'bld') viol('TB-limite', CTX + ' ' + o.s + ' ya al límite'); }
  for (const r of rows) {
    if (r.id === 'BANK' || r.sec === 'bank') continue;
    if ((r.minPlayers && S.np < r.minPlayers) || (r.only5 && !S.a5) || (r.onlyMap && S.opts.map !== r.onlyMap)) { for (const sd of ['L', 'R']) if (offered.has(r.id + '|' + sd)) viol('MG-bloq', CTX + ' fila bloqueada ' + r.id + ' ofrecida'); continue; }
    for (const sd of ['L', 'R']) { const sp = r[sd]; if (!sp) continue; hit('MG');
      const occ = !r.multi && S.mg[r.id] && S.mg[r.id][sd] !== null && S.mg[r.id][sd] !== undefined && S.mg[r.id][sd] !== -1;
      const a = r.act, cost = (sp.fee || 0) + (a.cost || 0);
      let can = !occ && p.eng >= sp.eng && p.credits >= cost; if (a.type === 'contract') can = can && ['green', 'yellow', 'red'].some(k => S.cup[k].length);
      const got = offered.has(r.id + '|' + sd);
      if (got && (occ || p.eng < sp.eng || p.credits < cost)) viol('MG-ilegal', CTX + ' R' + S.round + ' ' + p.co + ' ofrece ' + r.id + sd + ' (ocupado ' + occ + ', ing ' + p.eng + '/' + sp.eng + ', cr ' + p.credits + '/' + cost + ')');
      if (!got && can && !['produce','irrig','colbridge','colset'].includes(a.type)) viol('MG-falta-'+a.type, CTX + ' R' + S.round + ' ' + p.co + ' no ofrece ' + r.id + sd + ' (libre, ing ' + p.eng + '/' + sp.eng + ', cr ' + p.credits + '/' + cost + ')');
    } }
}
function check(S) { const pd = S.pending; if (!pd) return; try { if (pd.kind === 'prodsel') chkProd(S, pd); else if (pd.kind === 'prodn') chkProdN(S, pd); else if (pd.kind === 'bloc') chkBloc(S, pd); else if (pd.kind === 'turn') chkTurn(S, pd); } catch (e) { viol('EXC-oráculo', CTX + ' ' + e.stack.split('\n').slice(0,2).join('|')); } }

const CFG = [[{}, 'base'], [{ lee: true }, 'base'], [{ far: true }, 'base'], [{ geo: true }, 'base'], [{}, 'nile'], [{ lee: true }, 'colorado'], [{ far: true }, '5p'], [{}, 'duel'], [{ lee: true, far: true, geo: true, promo: true }, 'base']];
const N = +process.argv[2] || 12, lvl = process.argv[3] || 'medium', off = +process.argv[4] || 0; let steps = 0; const t0 = Date.now();
for (let g = 0; g < N; g++) {
  const c = CFG[g % CFG.length], np = c[1] === 'duel' ? 2 : c[1] === '5p' ? 5 : 2 + (g % 3); CTX = JSON.stringify(c[0]) + c[1] + ' np' + np + ' g' + g + '@' + off;
  try { const S = B.newGame({ np, seed: 11000 + g + off, exp: c[0], map: c[1] }); let rng = g * 7919 + off + 5; const r = () => { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; }; let gd = 0;
    while (!S.over && gd++ < 30000) { check(S); B.choose(S, A.pick(S, W, lvl, r)); steps++; }
    if (!S.over) viol('SIN-FIN', CTX);
  } catch (e) { viol('EXC ' + e.message.slice(0, 70), CTX); }
}
console.log(JSON.stringify({ steps, secs: ((Date.now() - t0) / 1000) | 0, cobertura: cov, violaciones: V }, null, 1));
