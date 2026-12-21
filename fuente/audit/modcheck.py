#!/usr/bin/env python3
"""Oráculo 6: datos del propio mod (save.json + mod.lua) como verdad independiente.
Desambigua GUIDs duplicados (de91b3, afe209, d3df2c, 4f9d02) usando etiquetas y contenedor, y compara con engine/data.js.
Uso: python3 audit/modcheck.py [ruta save.json] """
import json, sys, re, collections, os
SAVE = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/barrage_work/save.json'
DATA = (os.environ.get('ENGINE') or '/home/claude/barrage/engine') + '/data.js'
d = json.load(open(SAVE)); out = []
def walk(o, par):
    out.append((o, par))
    for c in o.get('ContainedObjects', []) or []: walk(c, o.get('Nickname') or o.get('Name') or '')
for o in d['ObjectStates']: walk(o, 'root')
a = open(DATA).read(); D = json.loads(a[len('const DATA='):a.index(';\nif(typeof')])
bad = 0
def chk(name, ok, msg=''):
    global bad
    if not ok: bad += 1
    print(('OK   ' if ok else 'FALLA'), name, msg)
# 1) fichas de cabecera por mapa
hs = {'base': {}, 'nile': {}, 'duel': {}}
for o, par in out:
    tg = o.get('Tags') or []
    if 'Headstream Tile' not in tg: continue
    w = [int(x) for x in (o.get('GMNotes') or '').split()]
    if len(w) != 4: continue
    k = 'nile' if 'Nile' in tg else ('duel' if 'Duel' in (par or '') or o['Transform']['posX'] > 50 else 'base')
    hs[k].setdefault(o['GUID'], w)
for k in hs:
    eng = {h['id']: h['w'] for h in D['headstreams'][k]}
    for g, w in hs[k].items(): chk('cabecera %s %s' % (k, g), eng.get(g) == w, '' if eng.get(g) == w else 'mod %s motor %s' % (w, eng.get(g)))
# 2) bolsas de patentes y obras externas
G = {o['GUID']: o for o, p in out}
for g in ('16ed51', 'd8b8b5', '3151e0'): chk('patentes bolsa %s = 6 losetas' % g, len(G[g]['ContainedObjects']) == 6)
tiers = collections.Counter(t['tier'] for t in D['adv'])
chk('losetas avanzadas por nivel (5 base +1 exp)', all(v == 6 for v in tiers.values()), str(dict(tiers)))
# 3) bolsa geológica
geo = G['5a03ca']['ContainedObjects']; nb = sum(1 for c in geo if c.get('GMNotes') == 'Blank')
chk('geológicas: 13 losetas (8 + 5 en blanco)', len(geo) == 13 and nb == 5)
# 4) reglas del Lua
lua = open(SAVE.replace('save.json', 'mod.lua')).read()
chk('contratos nacionales = min(jugadores-1, 3)', 'math.min(PLAYER_COUNT-1,3)' in lua)
chk('empate de orden: se invierte (bin - 0.1*turnBin)', 'data.bin - 0.1*turnBin' in lua)
chk('Franz: objetivo (rn-1)*6', 'local target = (rn-1)*6' in lua)
chk('se retira 1 loseta de bonus por ronda y 5 rondas', 'objs[1].destruct()' in lua and 'if rn==5' in lua)
print('\nFALLOS:', bad); sys.exit(1 if bad else 0)
