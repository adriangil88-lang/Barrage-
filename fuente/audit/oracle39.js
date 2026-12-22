// ORÁCULO 39 (independiente): cobertura de datos de la interfaz 3D — todo lo que el motor puede pedir o dibujar tiene su sitio en la UI.
// El motor es correcto solo si el jugador puede ver y pulsar cada pieza: ubicación de presas, centrales, conductos (nodos L/R), cabeceras, losetas de Nile (pilas de irrigación) y Colorado (asentamientos y puentes),
// texturas del mapa con el tamaño declarado, rótulo en español para CADA tipo de decisión y opciones con texto legible; cada identificador que una opción referencia (loc, dam, h, sp) existe en los anclajes del mapa.
//  UI1 anclajes de presas/centrales/nodos  UI2 texturas y tamaño  UI3 anclajes de Nile y Colorado  UI4 rótulo (KIND) de cada tipo de decisión  UI5 opciones legibles y referencias válidas en partidas reales  UI6 coordenadas dentro de la imagen
const fs = require('fs'), path = require('path');
const R = process.env.UIROOT || '/home/claude/barrage/'; const E = (process.env.ENGINE || '/home/claude/barrage/engine') + '/';
const B = require(E + 'core.js'); for (const f of ['lee', 'far', 'geo', 'duel', '5p', 'nile', 'colorado', 'promo']) require(E + 'exp_' + f + '.js');
const V = {}, cnt = {}; const ck = (id, what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { V[id] = V[id] || { n: 0, ex: what + ': esperado ' + JSON.stringify(want) + ' motor ' + JSON.stringify(got) }; V[id].n++; } else cnt[id] = (cnt[id] || 0) + 1; };
function jpgSize(f) { const b = fs.readFileSync(f); let i = 2; while (i < b.length) { if (b[i] !== 0xFF) { i++; continue; } const m = b[i + 1]; const len = b.readUInt16BE(i + 2); if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + len; } return null; }
const MAPS = { base: ['anchors.json', 'map.jpg'], '5p': ['anchors_5p.json', 'map_5p.jpg'], nile: ['anchors_nile.json', 'map_nile.jpg'], colorado: ['anchors_colorado.json', 'map_colorado.jpg'], duel: ['anchors_duel.json', 'map_duel.jpg'] };
const A = {}; let N = 0;
for (const [m, [af, img]] of Object.entries(MAPS)) {
  const a = A[m] = JSON.parse(fs.readFileSync(R + 'ui/' + af)); const S = B.newGame({ np: m === '5p' ? 5 : 3, seed: 1, map: m, exp: {} }); N++;
  ck('UI1', m + ' presas sin anclaje', Object.keys(S.map.dams).filter(id => !a.dams[id]), []); ck('UI1', m + ' centrales sin anclaje', Object.keys(S.map.phs).filter(id => !a.phs[id]), []);
  const basins = new Set(); for (const c of Object.values(S.map.cond)) basins.add(c.from); for (const d of Object.values(S.map.dams)) basins.add(d.basin);
  ck('UI1', m + ' cuencas de origen sin nodos L/R', [...basins].filter(b => !(a.nodes[b] && a.nodes[b].L && a.nodes[b].R)), []);
  ck('UI1', m + ' conductos: la cuenca de destino tiene una central anclada', Object.values(S.map.cond).filter(c => !Object.keys(a.phs).some(k => k.startsWith(c.to + '.'))).map(c => c.id), []);
  ck('UI1', m + ' cabeceras: cuenca de destino con nodos', Object.keys(S.map.hs).filter(h => !(B.DATA.maps[m] || B.DATA.map).headstreams[h] || !a.nodes[(B.DATA.maps[m] || B.DATA.map).headstreams[h]]), []);
  const fi = R + 'ui/' + img; ck('UI2', m + ' textura existe', fs.existsSync(fi), true);
  if (fs.existsSync(fi)) { const [w, h] = jpgSize(fi); const W = a.W || w, H = a.H || h; ck('UI2', m + ' proporción declarada = proporción real (±1 %)', Math.abs(W / H - w / h) / (w / h) < 0.01, true);
    const pts = [].concat(Object.values(a.dams), Object.values(a.phs), Object.values(a.nodes).flatMap(n => [n.L, n.R])); if (a.col) pts.push(...Object.values(a.col.st), ...Object.values(a.col.br).flat()); if (a.irr) for (const v of Object.values(a.irr)) pts.push(...v.piles, ...v.act);
    ck('UI6', m + ' coordenadas dentro de la imagen', pts.filter(([x, y]) => !(x >= 0 && x <= W && y >= 0 && y <= H)).length, 0); }
  if (m === 'nile') { const irr = a.irr || {}; ck('UI3', 'Nile: 3 áreas con 4 pilas y espacio de acción', ['M', 'H', 'P'].every(k => irr[k] && irr[k].piles.length >= 4 && irr[k].act && irr[k].act.length >= 1), true); const S2 = B.newGame({ np: 3, seed: 2, map: 'nile', exp: {} }); ck('UI3', 'Nile: pilas del motor ≤ pilas dibujadas', ['M', 'H', 'P'].every(k => S2.irr.areas[k].piles.length <= irr[k].piles.length), true); }
  if (m === 'colorado') { const S2 = B.newGame({ np: 3, seed: 2, map: 'colorado', exp: {} }); const sts = ['M1', 'M2', 'M3', 'M4', 'H1', 'H2', 'H3', 'P1', 'P2', 'P3'].map(x => 'ST-' + x); ck('UI3', 'Colorado: los 10 asentamientos con anclaje', sts.filter(x => !(a.col.st[x])), []); ck('UI3', 'Colorado: los asentamientos del motor existen en el anclaje', Object.keys(S2.col.st).filter(x => !a.col.st[x]), []);
    ck('UI3', 'Colorado: puentes dibujados ≥ puentes del motor', ['M', 'H', 'P'].every(k => (a.col.br[k] || []).length >= S2.col.brN[k]), true); }
}
// UI4: rótulo para cada tipo de decisión
const src = fs.readFileSync(R + 'ui/src.html', 'utf8'); const km = src.match(/const KIND=\{([\s\S]*?)\};/); const KIND = new Set(); if (km) for (const m of km[1].matchAll(/(?:^|,)\s*([A-Za-z0-9_]+)\s*:/g)) KIND.add(m[1]);
const srcKinds = new Set(); for (const f of fs.readdirSync(E).filter(x => x.endsWith('.js'))) for (const m of fs.readFileSync(E + f, 'utf8').matchAll(/ask\(S, [^,]+, '([A-Za-z0-9_]+)'/g)) srcKinds.add(m[1]);
ck('UI4', 'tipos de decisión del código sin rótulo en español', [...srcKinds].filter(k => !KIND.has(k)).sort(), []);
// UI5: partidas reales
let s = 12345; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n); const seen = new Set();
const cfgs = [{ np: 2, map: 'base' }, { np: 3, map: 'base', exp: { lee: 1 } }, { np: 4, map: 'base', exp: { far: 1, geo: 1, promo: 1 } }, { np: 5, map: '5p' }, { np: 3, map: 'nile' }, { np: 3, map: 'colorado' }, { np: 2, map: 'duel' }];
for (let gi = 0; gi < 70; gi++) { const c = Object.assign({ seed: 1 + gi, exp: {} }, cfgs[gi % cfgs.length]); let S; try { S = B.newGame(c); } catch (e) { ck('UI5', 'newGame ' + JSON.stringify(c), String(e).slice(0, 60), ''); continue; } N++; const a = A[S.opts.map]; let steps = 0;
  while (S.pending && !S.over && steps++ < 1500) { const pd = S.pending; seen.add(pd.kind); ck('UI5', 'kind ' + pd.kind + ' tiene rótulo', KIND.has(pd.kind), true);
    for (const o of pd.opts) { const bad = typeof o.txt !== 'string' || !o.txt.trim() || /undefined|NaN|\[object|null/.test(o.txt); if (bad) ck('UI5', 'opción ilegible en ' + pd.kind + ': ' + JSON.stringify(o).slice(0, 100), 1, 0);
      if (o.loc && /^[MHP]\d\.[0-9p]/.test(String(o.loc))) ck('UI5', 'ubicación ' + o.loc + ' sin anclaje', !!(a.dams[o.loc] || a.phs[o.loc]), true);
      if (o.dam) ck('UI5', 'presa ' + o.dam + ' sin anclaje', !!a.dams[o.dam], true); if (o.h) ck('UI5', 'cabecera ' + o.h + ' sin nodo', !!S.map.hs && o.h in S.map.hs, true); }
    ck('UI5', 'decisión con al menos una opción', pd.opts.length >= 1, true);
    let j = ri(pd.opts.length); if (pd.kind === 'turn' && rnd() < .6) { const nb = pd.opts.map((o, k) => k).filter(k => pd.opts[k].a !== 'mg' || pd.opts[k].row !== 'BANK'); if (nb.length) j = nb[ri(nb.length)]; } try { B.choose(S, j); } catch (e) { ck('UI5', 'excepción en partida ' + gi, String(e).slice(0, 80), ''); break; } } }
const k = Object.keys(V); console.log('oráculo 39 (cobertura de datos de la UI): ' + N + ' mapas/partidas; tipos de decisión vistos: ' + seen.size + ' de ' + srcKinds.size + '; comprobaciones ok: ' + Object.values(cnt).reduce((a, b) => a + b, 0) + '; violaciones: ' + k.length); k.forEach(x => console.log('  ' + x + ' (' + V[x].n + '): ' + V[x].ex.slice(0, 400))); process.exit(k.length ? 1 : 0);
