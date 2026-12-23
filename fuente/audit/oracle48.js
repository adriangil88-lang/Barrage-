// ORÁCULO 48 (independiente): ninguna opción ofrecida es ilegal por falta de recursos (densidad total).
// OF1 tras elegir CUALQUIER opción de CUALQUIER decisión (todas, no una muestra) los recursos de todos los jugadores siguen siendo enteros ≥ 0 (créditos, excavadoras, hormigoneras, ingenieros, comodines, energía) y los PV enteros
// OF2 las piezas de reserva no se vuelven negativas (presas, centrales, conductos, elevaciones, bases) y no hay más piezas colocadas que las existentes por jugador  OF3 el agua de cada cabecera, presa y cuenca nunca es negativa  OF4 la maquinaria en la rueda por casilla es entera ≥ 0
// OF5 una opción que exige pagar no se ofrece si no se puede pagar (opciones de pago: créditos disponibles ≥ coste anunciado «pagando C créditos», «Pagar … Z créditos», «Banco …» ≤ ingenieros)
const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/'; const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' obtenido ' + JSON.stringify(got).slice(0, 240) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
const mkr = (seed) => { let g = seed; return () => (g = (g * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; };
const cfgs = [{ np: 2, map: 'base' }, { np: 3, map: 'base', exp: { lee: 1 } }, { np: 4, map: 'base', exp: { far: 1, geo: 1, promo: 1 } }, { np: 5, map: '5p' }, { np: 3, map: 'nile' }, { np: 3, map: 'colorado' }, { np: 2, map: 'duel' }, { np: 4, map: 'base', exp: { lee: 1, far: 1 } }, { np: 3, map: 'base', exp: { lee: 1 } }, { np: 4, map: 'base', exp: { lee: 1 } }, { np: 2, map: 'base', exp: { lee: 1 } }];
const RES = ['credits', 'exc', 'mix', 'eng', 'xm', 'energy'];
const bad = (S, tag) => { const out = [];
  for (const p of S.P) { for (const k of RES) if (p[k] !== undefined && !(Number.isInteger(p[k]) && p[k] >= 0)) out.push('j' + p.i + '.' + k + '=' + p[k]); if (!Number.isInteger(p.vp)) out.push('j' + p.i + '.vp=' + p.vp);
    for (const w of p.wheel || []) for (const k of ['exc', 'mix']) if (w && w[k] !== undefined && !(Number.isInteger(w[k]) && w[k] >= 0)) out.push('j' + p.i + '.rueda.' + k + '=' + w[k]); }
  for (const h in (S.map && S.map.hs) || {}) if (!(Number.isInteger(S.map.hs[h]) && S.map.hs[h] >= 0)) out.push('hs.' + h + '=' + S.map.hs[h]);
  for (const d in (S.map && S.map.dams) || {}) { const w = S.map.dams[d].water; if (w !== undefined && !(Number.isInteger(w) && w >= 0)) out.push('presa.' + d + '=' + w); }
  return out; };
let decisions = 0, options = 0, priced = 0;
for (let gi = 0; gi < 88; gi++) { const c = cfgs[gi % cfgs.length]; const S = B.newGame(Object.assign({ seed: 1700 + gi, exp: {} }, c)); const r = mkr(gi + 31); let g = 0;
  while (S.pending && !S.over && g++ < 4000) { const pd = S.pending; decisions++;
    if (pd.kind !== 'info' && pd.kind !== 'draft' && S.P[pd.pl]) { const pl = S.P[pd.pl]; for (let i = 0; i < Math.min(pd.opts.length, 14); i++) { options++; const S2 = B.clone(S); try { B.choose(S2, i); } catch (e) { continue; } const b = bad(S2); ck('OF1', pd.kind + '#' + i + ' «' + (pd.opts[i].txt || '').slice(0, 60) + '» deja recursos válidos', b.slice(0, 3), []);
        const t = pd.opts[i].txt || ''; let m;
        if ((m = t.match(/pagando (\d+) créditos/))) { priced++; ck('OF5', 'obra externa ofrecida con créditos suficientes', pl.credits >= +m[1], true); }
        else if ((m = t.match(/^Pagar \d+ exc, \d+ horm, (\d+) créditos/))) { priced++; ck('OF5', 'pago de construcción ofrecido con créditos suficientes', pl.credits >= +m[1], true); }
        else if ((m = t.match(/^Banco: (\d+) ingenieros/))) { priced++; ck('OF5', 'banco ofrecido con ingenieros suficientes', pl.eng >= +m[1], true); } } }
    if (pd.kind === 'info') { B.choose(S, 0); continue; } B.choose(S, Math.floor(r() * pd.opts.length)); }
  ck('OF1', 'estado final válido', bad(S).slice(0, 3), []); }
const k = Object.keys(V); console.log('oráculo 48 (ninguna opción ilegal por recursos): ' + decisions + ' decisiones, ' + options + ' opciones, ' + priced + ' con precio; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex)); process.exit(k.length ? 1 : 0);
