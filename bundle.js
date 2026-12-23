(function(){var M={};function req(n){n=n.replace('./','');return M[n].exports;}
M["data.js"]={exports:{}};(function(module,exports,require,window){const DATA={"map": {"_note": "Mapa base (cara con iconos; la otra cara es igual sin iconos). Leído de la imagen del mod. L/R = conducto izquierdo/derecho de la cuenca de origen; el conducto conecta las presas de la cuenca de origen con las centrales de la cuenca destino.", "areas": {"M": "Mountains", "H": "Hills", "P": "Plains", "B": "Plains"}, "basins": {"M1": {"area": "M", "bases": [{"red": true}, {"red": false}], "ph": []}, "M2": {"area": "M", "bases": [{"red": true}, {"red": false}], "ph": []}, "M3": {"area": "M", "bases": [{"red": true}, {"red": false}], "ph": []}, "M4": {"area": "M", "bases": [{"red": true}, {"red": false}], "ph": []}, "H1": {"area": "H", "bases": [{"red": true}, {"red": false}], "ph": [{"red": true}, {"red": false}]}, "H2": {"area": "H", "bases": [{"red": true}, {"red": false}], "ph": [{"red": true}, {"red": false}]}, "H3": {"area": "H", "bases": [{"red": true}, {"red": false}], "ph": [{"red": true}, {"red": false}]}, "P1": {"area": "P", "bases": [{"red": true}, {"red": false}], "ph": [{"red": true}, {"red": false}, {"red": false}]}, "P2": {"area": "P", "bases": [{"red": true}, {"red": false}], "ph": [{"red": true}, {"red": false}, {"red": false}]}, "P3": {"area": "P", "bases": [{"red": true}, {"red": false}], "ph": [{"red": true}, {"red": true}, {"red": false}]}, "B1": {"area": "B", "bases": [], "ph": [{"red": true}, {"red": true}, {"red": false}, {"red": false}]}, "B2": {"area": "B", "bases": [], "ph": [{"red": true}, {"red": true}, {"red": true}, {"red": false}]}}, "headstreams": {"HS1": "M1", "HS2": "M2", "HS3": "M3", "HS4": "M4"}, "river": {"M1": "P1", "M2": "H1", "M3": "H2", "M4": "H3", "H1": "P2", "H2": "P3", "H3": "P3", "P1": "B1", "P2": "B1", "P3": "B2", "B1": null, "B2": null}, "conduits": {"M1L": {"from": "M1", "to": "P1", "v": 5}, "M1R": {"from": "M1", "to": "H1", "v": 4}, "M2L": {"from": "M2", "to": "H2", "v": 3}, "M2R": {"from": "M2", "to": "P3", "v": 5}, "M3L": {"from": "M3", "to": "H1", "v": 4}, "M3R": {"from": "M3", "to": "H2", "v": 3}, "M4L": {"from": "M4", "to": "H3", "v": 3}, "M4R": {"from": "M4", "to": "B2", "v": 5}, "H1L": {"from": "H1", "to": "P1", "v": 3}, "H1R": {"from": "H1", "to": "P3", "v": 4}, "H2L": {"from": "H2", "to": "P2", "v": 4}, "H2R": {"from": "H2", "to": "H3", "v": 2}, "H3L": {"from": "H3", "to": "P3", "v": 2}, "H3R": {"from": "H3", "to": "B2", "v": 3}, "P1L": {"from": "P1", "to": "B1", "v": 3}, "P1R": {"from": "P1", "to": "P2", "v": 2}, "P2L": {"from": "P2", "to": "B1", "v": 1}, "P2R": {"from": "P2", "to": "B2", "v": 3}, "P3L": {"from": "P3", "to": "B1", "v": 2}, "P3R": {"from": "P3", "to": "B2", "v": 1}}, "_verify": "Comprobar rios/valores contra segunda lectura de imagen antes de dar por cerrado (F2)."}, "mgmt": {"_note": "Tablero de gestion (base). eng = ingenieros requeridos. R.fee3 = borde rojo (+3 creditos). minPlayers: 4 => bloqueado con 2 y 3 jugadores; 3 => bloqueado con 2 jugadores (la fila entera, izq+dcha, se bloquea con ingenieros de compañías no usadas). Un espacio ocupado queda bloqueado para todos toda la ronda (salvo Banco). Ambos espacios de una fila pueden ser ocupados por el mismo jugador. Colores: excavadora=marron, hormigonera=gris (verificar).", "rows": [{"id": "T+2", "sec": "turbine", "act": {"type": "produce", "bonus": 2}, "L": {"eng": 2}, "R": {"eng": 3, "fee": 3}}, {"id": "T+1", "sec": "turbine", "act": {"type": "produce", "bonus": 1}, "L": {"eng": 2}, "R": {"eng": 3, "fee": 3}, "minPlayers": 4}, {"id": "T0", "sec": "turbine", "act": {"type": "produce", "bonus": 0}, "L": {"eng": 2}, "R": {"eng": 3, "fee": 3}}, {"id": "T-1", "sec": "turbine", "act": {"type": "produce", "bonus": -1}, "L": {"eng": 2}, "R": {"eng": 3, "fee": 3}, "minPlayers": 3}, {"id": "T-2", "sec": "turbine", "act": {"type": "produce", "bonus": -2}, "L": {"eng": 1}, "R": {"eng": 2}}, {"id": "W2", "sec": "water", "act": {"type": "water", "drops": 2, "immediate": false, "splitUpTo": 2}, "L": {"eng": 1}, "R": {"eng": 2, "fee": 3}}, {"id": "W1", "sec": "water", "act": {"type": "water", "drops": 1, "immediate": true}, "L": {"eng": 1}, "R": {"eng": 2, "fee": 3}}, {"id": "BANK", "sec": "bank", "act": {"type": "bank"}, "unlimited": true}, {"id": "K1", "sec": "workshop", "act": {"type": "rotate", "n": 1, "cost": 0}, "L": {"eng": 1}, "R": {"eng": 2}}, {"id": "K2", "sec": "workshop", "act": {"type": "rotate", "n": 2, "cost": 2}, "L": {"eng": 2}, "R": {"eng": 3, "fee": 3}, "minPlayers": 3}, {"id": "K3", "sec": "workshop", "act": {"type": "rotate", "n": 3, "cost": 5}, "L": {"eng": 2}, "R": {"eng": 3, "fee": 3}}, {"id": "S1", "sec": "machinery", "act": {"type": "buy", "cost": 2, "exc": 1, "mix": 0}, "L": {"eng": 1}, "R": {"eng": 1, "fee": 3}}, {"id": "S2", "sec": "machinery", "act": {"type": "buy", "cost": 4, "exc": 0, "mix": 1}, "L": {"eng": 1}, "R": {"eng": 2}, "minPlayers": 4}, {"id": "S3", "sec": "machinery", "act": {"type": "buy", "cost": 5, "exc": 1, "mix": 1}, "L": {"eng": 2}, "R": {"eng": 3, "fee": 3}}, {"id": "C1", "sec": "contract", "act": {"type": "contract", "take": 1, "cost": 0}, "L": {"eng": 1}, "R": {"eng": 1, "fee": 3}}, {"id": "C2", "sec": "contract", "act": {"type": "contract", "take": 1, "cost": 0}, "L": {"eng": 1}, "R": {"eng": 1, "fee": 3}, "minPlayers": 4}, {"id": "C3", "sec": "contract", "act": {"type": "contract", "take": 2, "cost": 1}, "L": {"eng": 2}, "R": {"eng": 3}}], "patent": {"spaces": 3, "cost": 5, "eng": 2, "_note": "Imagen Patent Office: 2 ingenieros y 5 creditos por espacio (OCR del libro decia 6: error de OCR). Cada espacio tiene su loseta (1 por nivel I,II,III al inicio); se reponen al final de ronda."}, "contractOffice": {"national": "jugadores-1 (3 huecos purpura)", "privateColors": ["verde", "amarillo", "rojo"], "faceUpPerPile": 2}}, "energy": {"_note": "Track de energia leido de imagen. creditsAt[pos]=creditos que se ganan si el marcador ha alcanzado o superado esa casilla (se toma el mayor umbral). pos0 ademas -3 VP. Secciones de ronda: I=6-11, II=12-17, III=18-23, IV=24-29, V=30+. Bonus activo si energia>=6; recorte -4VP por seccion de retraso. Marcador >30: se da la vuelta (30+) y continua.", "creditsAt": {"0": 3, "1": 1, "2": 2, "4": 3, "7": 4, "11": 5, "16": 6, "22": 7, "29": 8}, "vpAt0": -3, "sectionStart": [6, 12, 18, 24, 30], "first": 6, "second": 2, "objectiveVP": [15, 10, 5]}, "companies": {"USA": {"color": "red", "boardGuid": "ed9235", "base": {"1": {"hs": 2}, "3": {"rot": 2}, "4": {"vp": 7}}, "elev": {"1": {"c": 3}, "3": {"now": 2, "vp": 2}, "4": {"vp": 7}}, "cond": {"1": {"e": 2}, "3": {"mach": 2}, "4": {"vp": 7}}, "ph3": "usa_flow_energy"}, "Italy": {"color": "green", "boardGuid": "f855e0", "base": {"1": {"c": 3}, "3": {"vp": 5}, "4": {"vp": 7}}, "elev": {"1": {"rot": 1}, "3": {"e": 4}, "4": {"vp": 7}}, "cond": {"1": {"mach": 1}, "3": {"c": 3, "vp": 2}, "4": {"vp": 7}}, "ph3": "italy_plus3"}, "Germany": {"color": "black", "boardGuid": "1e04ab", "base": {"1": {"vp": 3}, "3": {"mach": 2}, "4": {"vp": 7}}, "elev": {"1": {"c": 3}, "3": {"vp": 2, "e": 2}, "4": {"vp": 7}}, "cond": {"1": {"rot": 1}, "3": {"now": 2, "vp": 2}, "4": {"vp": 7}}, "ph3": "germany_second_prod"}, "France": {"color": "white", "boardGuid": "ab8186", "base": {"1": {"mach": 1}, "3": {"rot": 2}, "4": {"vp": 7}}, "elev": {"1": {"vp": 3}, "3": {"vp": 2, "mach": 1}, "4": {"vp": 7}}, "cond": {"1": {"c": 3}, "3": {"e": 4}, "4": {"vp": 7}}, "ph3": "france_contract_minus3"}, "Netherlands": {"color": "pink?", "boardGuid": "1c9b87", "base": {"1": {"rot": 1}, "3": {"c": 6}, "4": {"vp": 7}}, "elev": {"1": {"mach": 1}, "3": {"now": 2, "vp": 2}, "4": {"vp": 7}}, "cond": {"1": {"vp": 3}, "3": {"rot": 1, "vp": 2}, "4": {"vp": 7}}, "ph3": "netherlands_special(ver r2)"}, "Japan": {"color": "?", "boardGuid": "62ec6b", "base": {"1": {"now": 1}, "3": {"rot": 2}, "4": {"vp": 7}}, "elev": {"0": {"c": 1}, "1": {"exc": 1}, "2": {"e": 2}, "3": {"c": 3, "mach": 1}, "4": {"vp": 7}}, "cond": {"1": {"vp": 3}, "3": {"e": 4}, "4": {"vp": 7}}, "ph3": "japan_special(ver r3)"}, "Brazil": {"color": "?", "boardGuid": "f1cfa0", "_todo": "3 columnas especiales fuera de orden; leer r3 y re-mirar imagen cb_f1cfa0.png"}}, "contracts": [{"id": "c5f91b", "tier": "national", "need": 14, "text": "Score 8 VP and move your Energy marker forward 6 spaces (you may not use this Energy to fulfill a Contract).", "set": "base", "fx": [{"t": "vp", "n": 8}, {"t": "e", "n": 6}], "raw": "Score 8 VP and move your Energy marker forward 6 spaces ."}, {"id": "afa084", "tier": "national", "need": 15, "text": "Score 9 VP and place 3 Water Drops that flow immediately.", "set": "base", "fx": [{"t": "vp", "n": 9}, {"t": "now", "n": 3}], "raw": "Score 9 VP and place 3 Water Drops that flow immediately."}, {"id": "f13821", "tier": "national", "need": 15, "text": "Score 12 VP.", "set": "base", "fx": [{"t": "vp", "n": 12}], "raw": "Score 12 VP."}, {"id": "2ab412", "tier": "national", "need": 13, "text": "Score 7 VP and rotate your Construction Wheel 4 segments.", "set": "base", "fx": [{"t": "vp", "n": 7}, {"t": "rot", "n": 4}], "raw": "Score 7 VP and rotate your Construction Wheel 4 segments."}, {"id": "8f204d", "tier": "national", "need": 13, "text": "Score 6 VP and gain 4 Machineries in any combination.", "set": "base", "fx": [{"t": "vp", "n": 6}, {"t": "mach", "n": 4}], "raw": "Score 6 VP and gain 4 Machineries in any combination."}, {"id": "c07020", "tier": "national", "need": 14, "text": "Score 8 VP and gain 8 Credits.", "set": "base", "fx": [{"t": "vp", "n": 8}, {"t": "c", "n": 8}], "raw": "Score 8 VP and gain 8 Credits."}, {"id": "25f7db", "tier": "starting", "need": 3, "text": "Gain 2 Credits and rotate your Construction Wheel 1 segment.", "set": "base", "fx": [{"t": "c", "n": 2}, {"t": "rot", "n": 1}], "raw": "Gain 2 Credits and rotate your Construction Wheel 1 segment."}, {"id": "6ed2ca", "tier": "starting", "need": 4, "text": "Place 1 Water Drop that flows immediately and gain 3 Credits.", "set": "5p", "fx": [{"t": "now", "n": 1}, {"t": "c", "n": 3}], "raw": "Place 1 Water Drop that flows immediately and gain 3 Credits."}, {"id": "433d63", "tier": "starting", "need": 4, "text": "Gain 2 Credits and 1 Machinery of your choice.", "set": "base", "fx": [{"t": "c", "n": 2}, {"t": "mach", "n": 1}], "raw": "Gain 2 Credits and 1 Machinery of your choice."}, {"id": "363b92", "tier": "starting", "need": 3, "text": "Gain 2 Credits and move your Energy marker forward 2 spaces (you may not use this Energy to fulfill a Contract).", "set": "base", "fx": [{"t": "c", "n": 2}, {"t": "e", "n": 2}], "raw": "Gain 2 Credits and move your Energy marker forward 2 spaces ."}, {"id": "eefa0c", "tier": "starting", "need": 2, "text": "Gain 3 Credits.", "set": "base", "fx": [{"t": "c", "n": 3}], "raw": "Gain 3 Credits."}, {"id": "0c9a4d", "tier": "green", "need": 4, "text": "Score 5 VP and gain 1 Excavator.", "set": "base", "fx": [{"t": "vp", "n": 5}, {"t": "exc", "n": 1}], "raw": "Score 5 VP and gain 1 Excavator."}, {"id": "ac8f01", "tier": "green", "need": 2, "text": "Score 2 VP and move your Energy marker forward 3 spaces (you may not use this Energy to fulfill a Contract).", "set": "base", "fx": [{"t": "vp", "n": 2}, {"t": "e", "n": 3}], "raw": "Score 2 VP and move your Energy marker forward 3 spaces ."}, {"id": "1a6d49", "tier": "green", "need": 4, "text": "Score 1 VP and rotate your Construction Wheel 3 segments.", "set": "base", "fx": [{"t": "vp", "n": 1}, {"t": "rot", "n": 3}], "raw": "Score 1 VP and rotate your Construction Wheel 3 segments."}, {"id": "2cf756", "tier": "green", "need": 3, "text": "Move your Energy marker forward 4 spaces (you may not use this Energy to fulfill a Contract).", "set": "5p", "fx": [{"t": "e", "n": 4}], "raw": "Move your Energy marker forward 4 spaces ."}, {"id": "ced6e9", "tier": "green", "need": 4, "text": "Score 3 VP and place 2 Water Drops that flow immediately.", "set": "base", "fx": [{"t": "vp", "n": 3}, {"t": "now", "n": 2}], "raw": "Score 3 VP and place 2 Water Drops that flow immediately."}, {"id": "3bca58", "tier": "green", "need": 3, "text": "Take a Plains Irrigation tile for free or score 3 VP.", "set": "Nile", "fx": [], "raw": "Take a Plains Irrigation tile for free or score 3 VP."}, {"id": "79ef2d", "tier": "green", "need": 4, "text": "Gain 1 Concrete Mixer and gain 5 Credits.", "set": "5p", "fx": [{"t": "mix", "n": 1}, {"t": "c", "n": 5}], "raw": "Gain 1 Concrete Mixer and gain 5 Credits."}, {"id": "41fd23", "tier": "green", "need": 3, "text": "Gain 4 Credits and and gain 1 Excavator.", "set": "base", "fx": [{"t": "c", "n": 4}, {"t": "exc", "n": 1}], "raw": "Gain 4 Credits and gain 1 Excavator."}, {"id": "e61a10", "tier": "green", "need": 4, "text": "Place a Conduit of value 2 or less for free.", "set": "base", "fx": [{"t": "build", "s": "conduit", "note": "of value 2 or less for free"}], "raw": "Place a Conduit of value 2 or less for free."}, {"id": "8574bc", "tier": "green", "need": 3, "text": "Gain 4 Credits and place 1 Water Drop that flows immediately.", "set": "base", "fx": [{"t": "c", "n": 4}, {"t": "now", "n": 1}], "raw": "Gain 4 Credits and place 1 Water Drop that flows immediately."}, {"id": "b5ccb8", "tier": "green", "need": 3, "text": "Score 3 VP and gain 1 Concrete Mixer.", "set": "base", "fx": [{"t": "vp", "n": 3}, {"t": "mix", "n": 1}], "raw": "Score 3 VP and gain 1 Concrete Mixer."}, {"id": "1c9849", "tier": "green", "need": 2, "text": "Gain 1 Excavator and score 3 VP.", "set": "5p", "fx": [{"t": "exc", "n": 1}, {"t": "vp", "n": 3}], "raw": "Gain 1 Excavator and score 3 VP."}, {"id": "f0f09f", "tier": "green", "need": 2, "text": "Gain 3 Credits and place 2 Water Drops.", "set": "base", "fx": [{"t": "c", "n": 3}, {"t": "hs", "n": 2}], "raw": "Gain 3 Credits and place 2 Water Drops."}, {"id": "baf603", "tier": "green", "need": 3, "text": "Build any Bridge for free.", "set": "Colorado", "fx": [], "raw": "Build any Bridge for free."}, {"id": "b58fc4", "tier": "green", "need": 2, "text": "Gain 2 Machineries in any combination.", "set": "base", "fx": [{"t": "mach", "n": 2}], "raw": "Gain 2 Machineries in any combination."}, {"id": "5de5f5", "tier": "green", "need": 4, "text": "Place a Base in the Plains for free (except red costs).", "set": "base", "fx": [{"t": "build", "s": "base", "note": "in the Plains for free (except red costs)"}], "raw": "Place a Base in the Plains for free (except red costs)."}, {"id": "85c1fc", "tier": "green", "need": 3, "text": "Move your Energy marker forward 2 spaces (you may not use this Energy to fulfill a Contract) and rotate your Construction Wheel 2 segments.", "set": "base", "fx": [{"t": "e", "n": 2}, {"t": "rot", "n": 2}], "raw": "Move your Energy marker forward 2 spaces  and rotate your Construction Wheel 2 segments."}, {"id": "ab93f8", "tier": "green", "need": 2, "text": "Gain 1 Credit and rotate your Construction Wheel 2 segments.", "set": "base", "fx": [{"t": "c", "n": 1}, {"t": "rot", "n": 2}], "raw": "Gain 1 Credit and rotate your Construction Wheel 2 segments."}, {"id": "417cd6", "tier": "green", "need": 2, "text": "Gain 5 Credits.", "set": "base", "fx": [{"t": "c", "n": 5}], "raw": "Gain 5 Credits."}, {"id": "abb3bf", "tier": "green", "need": 3, "text": "Score 4 VP and gain 2 Credits.", "set": "base", "fx": [{"t": "vp", "n": 4}, {"t": "c", "n": 2}], "raw": "Score 4 VP and gain 2 Credits."}, {"id": "b03ec4", "tier": "yellow", "need": 5, "text": "Score 4 VP and gain 2 Excavators.", "set": "base", "fx": [{"t": "vp", "n": 4}, {"t": "exc", "n": 2}], "raw": "Score 4 VP and gain 2 Excavators."}, {"id": "ded7c6", "tier": "yellow", "need": 5, "text": "Gain 1 Concrete Mixer and score 5 VP.", "set": "5p", "fx": [{"t": "mix", "n": 1}, {"t": "vp", "n": 5}], "raw": "Gain 1 Concrete Mixer and score 5 VP."}, {"id": "fc5e99", "tier": "yellow", "need": 6, "text": "Place a Conduit of value 3 or less for free.", "set": "base", "fx": [{"t": "build", "s": "conduit", "note": "of value 3 or less for free"}], "raw": "Place a Conduit of value 3 or less for free."}, {"id": "6835f8", "tier": "yellow", "need": 7, "text": "Score 5 VP and gain 4 Credits.", "set": "5p", "fx": [{"t": "vp", "n": 5}, {"t": "c", "n": 4}], "raw": "Score 5 VP and gain 4 Credits."}, {"id": "0a838e", "tier": "yellow", "need": 6, "text": "Score 3 VP and gain 2 Machineries in any combination.", "set": "base", "fx": [{"t": "vp", "n": 3}, {"t": "mach", "n": 2}], "raw": "Score 3 VP and gain 2 Machineries in any combination."}, {"id": "6df525", "tier": "yellow", "need": 5, "text": "Place a Powerhouse for free (except red costs).", "set": "base", "fx": [{"t": "build", "s": "powerhouse", "note": "for free (except red costs)"}], "raw": "Place a Powerhouse for free (except red costs)."}, {"id": "8bfadb", "tier": "yellow", "need": 7, "text": "Score 6 VP and gain 1 Excavator.", "set": "base", "fx": [{"t": "vp", "n": 6}, {"t": "exc", "n": 1}], "raw": "Score 6 VP and gain 1 Excavator."}, {"id": "9c1bd2", "tier": "yellow", "need": 5, "text": "Score 2 VP, place 1 Water Drop that flows immediately, and rotate your Construction Wheel 2 segments.", "set": "base", "fx": [{"t": "vp", "n": 2}, {"t": "now", "n": 1}, {"t": "rot", "n": 2}], "raw": "Score 2 VP, place 1 Water Drop that flows immediately, and rotate your Construction Wheel 2 segments."}, {"id": "4260dc", "tier": "yellow", "need": 5, "text": "Gain 3 Credits and gain 2 Concrete Mixers.", "set": "base", "fx": [{"t": "c", "n": 3}, {"t": "mix", "n": 2}], "raw": "Gain 3 Credits and gain 2 Concrete Mixers."}, {"id": "f13023", "tier": "yellow", "need": 7, "text": "Score 3 VP, place 2 Water Drops that flow immediately, and gain 1 Concrete Mixer.", "set": "base", "fx": [{"t": "vp", "n": 3}, {"t": "now", "n": 2}, {"t": "mix", "n": 1}], "raw": "Score 3 VP, place 2 Water Drops that flow immediately, and gain 1 Concrete Mixer."}, {"id": "7a1f65", "tier": "yellow", "need": 7, "text": "Score 6 VP and place 3 Water Drops.", "set": "base", "fx": [{"t": "vp", "n": 6}, {"t": "hs", "n": 3}], "raw": "Score 6 VP and place 3 Water Drops."}, {"id": "f4adae", "tier": "yellow", "need": 5, "text": "Score 3 VP, gain 1 Excavator, and move your Energy marker forward 2 spaces (you may not use this Energy to fulfill a Contract).", "set": "base", "fx": [{"t": "vp", "n": 3}, {"t": "exc", "n": 1}, {"t": "e", "n": 2}], "raw": "Score 3 VP, gain 1 Excavator, and move your Energy marker forward 2 spaces ."}, {"id": "8a1fe1", "tier": "yellow", "need": 7, "text": "Gain 4 Credits, place 2 Water Drops, and gain 1 Machinery of your choice.", "set": "base", "fx": [{"t": "c", "n": 4}, {"t": "hs", "n": 2}, {"t": "mach", "n": 1}], "raw": "Gain 4 Credits, place 2 Water Drops, and gain 1 Machinery of your choice."}, {"id": "81152d", "tier": "yellow", "need": 7, "text": "Score 7 VP and rotate your Contstruction Wheel 1 segment.", "set": "base", "fx": [{"t": "vp", "n": 7}, {"t": "rot", "n": 1}], "raw": "Score 7 VP and rotate your Construction Wheel 1 segment."}, {"id": "6b0c36", "tier": "yellow", "need": 6, "text": "Score 2 VP and place an Elevation for free.", "set": "base", "fx": [{"t": "vp", "n": 2}, {"t": "build", "s": "elevation", "note": "for free"}], "raw": "Score 2 VP and place an Elevation for free."}, {"id": "67f0c9", "tier": "yellow", "need": 6, "text": "Place a Base in the Plains or Hills for free (except red costs).", "set": "base", "fx": [{"t": "build", "s": "base", "note": "in the Plains or Hills for free (except red costs)"}], "raw": "Place a Base in the Plains or Hills for free (except red costs)."}, {"id": "0f23d5", "tier": "yellow", "need": 6, "text": "Move your Energy marker forward 3 spaces (you may not use this Energy to fulfill a Contract) and gain 4 Credits.", "set": "5p", "fx": [{"t": "e", "n": 3}, {"t": "c", "n": 4}], "raw": "Move your Energy marker forward 3 spaces  and gain 4 Credits."}, {"id": "63f9c8", "tier": "yellow", "need": 5, "text": "Take a Hills or Plains Irrigation tile for free or score 5 VP.", "set": "Nile", "fx": [], "raw": "Take a Hills or Plains Irrigation tile for free or score 5 VP."}, {"id": "9e293f", "tier": "yellow", "need": 5, "text": "Repeat the effects of up to 2 different Bridges you have built.", "set": "Colorado", "fx": [], "raw": "Repeat the effects of up to 2 different Bridges you have built."}, {"id": "527b9f", "tier": "yellow", "need": 6, "text": "Rotate your Contstruction Wheel 3 segments and place 1 Water Drop that flows immediately.", "set": "base", "fx": [{"t": "rot", "n": 3}, {"t": "now", "n": 1}], "raw": "Rotate your Construction Wheel 3 segments and place 1 Water Drop that flows immediately."}, {"id": "7f5089", "tier": "red", "need": 8, "text": "Choose one of the 4 'C' tiles on the map and perform its effects.", "set": "Colorado", "fx": [], "raw": "Choose one of the 4 'C' tiles on the map and perform its effects."}, {"id": "0bda9b", "tier": "red", "need": 10, "text": "Score 10 VP.", "set": "5p", "fx": [{"t": "vp", "n": 10}], "raw": "Score 10 VP."}, {"id": "b9fcb4", "tier": "red", "need": 9, "text": "Place 3 Water Drops that flow immediately and gain 4 Credits.", "set": "5p", "fx": [{"t": "now", "n": 3}, {"t": "c", "n": 4}], "raw": "Place 3 Water Drops that flow immediately and gain 4 Credits."}, {"id": "25cfc8", "tier": "red", "need": 8, "text": "Gain 2 Concrete Mixers and score 5 VP.", "set": "5p", "fx": [{"t": "mix", "n": 2}, {"t": "vp", "n": 5}], "raw": "Gain 2 Concrete Mixers and score 5 VP."}, {"id": "4a2c8e", "tier": "red", "need": 8, "text": "Gain 4 Credits, gain 1 Concrete Mixer and rotate your Construction Wheel 2 segments.", "set": "base", "fx": [{"t": "c", "n": 4}, {"t": "mix", "n": 1}, {"t": "rot", "n": 2}], "raw": "Gain 4 Credits, gain 1 Concrete Mixer and rotate your Construction Wheel 2 segments."}, {"id": "ab775a", "tier": "red", "need": 9, "text": "Score 3 VP, gain 2 Credits, and gain 2 Machineries in any combination.", "set": "base", "fx": [{"t": "vp", "n": 3}, {"t": "c", "n": 2}, {"t": "mach", "n": 2}], "raw": "Score 3 VP, gain 2 Credits, and gain 2 Machineries in any combination."}, {"id": "caf149", "tier": "red", "need": 8, "text": "Place a Base for free (except red costs).", "set": "base", "fx": [{"t": "build", "s": "base", "note": "for free (except red costs)"}], "raw": "Place a Base for free (except red costs)."}, {"id": "5bc9c0", "tier": "red", "need": 10, "text": "Place a Conduit of value 5 or less for free.", "set": "base", "fx": [{"t": "build", "s": "conduit", "note": "of value 5 or less for free"}], "raw": "Place a Conduit of value 5 or less for free."}, {"id": "45db08", "tier": "red", "need": 9, "text": "Score 8 VP and rotate your Construction Wheel 1 segment.", "set": "base", "fx": [{"t": "vp", "n": 8}, {"t": "rot", "n": 1}], "raw": "Score 8 VP and rotate your Construction Wheel 1 segment."}, {"id": "9ba376", "tier": "red", "need": 10, "text": "Score 6 VP, rotate your Construction Wheel 2 segments, and place 2 Water Drops.", "set": "base", "fx": [{"t": "vp", "n": 6}, {"t": "rot", "n": 2}, {"t": "hs", "n": 2}], "raw": "Score 6 VP, rotate your Construction Wheel 2 segments, and place 2 Water Drops."}, {"id": "219625", "tier": "red", "need": 8, "text": "Score 4 VP and rotate your Construction Wheel 3 segments.", "set": "base", "fx": [{"t": "vp", "n": 4}, {"t": "rot", "n": 3}], "raw": "Score 4 VP and rotate your Construction Wheel 3 segments."}, {"id": "f85073", "tier": "red", "need": 9, "text": "Place a Powerhouse for free (except red costs) and move your Energy marker forward 3 spaces (you may not use this Energy to fulfill a Contract).", "set": "base", "fx": [{"t": "build", "s": "powerhouse", "note": "for free (except red costs)"}, {"t": "e", "n": 3}], "raw": "Place a Powerhouse for free (except red costs) and move your Energy marker forward 3 spaces ."}, {"id": "e5ecfb", "tier": "red", "need": 8, "text": "Place a Conduit of value 4 or less for free.", "set": "base", "fx": [{"t": "build", "s": "conduit", "note": "of value 4 or less for free"}], "raw": "Place a Conduit of value 4 or less for free."}, {"id": "677f34", "tier": "red", "need": 10, "text": "Score 2 VP and gain 3 Machineries in any combination.", "set": "base", "fx": [{"t": "vp", "n": 2}, {"t": "mach", "n": 3}], "raw": "Score 2 VP and gain 3 Machineries in any combination."}, {"id": "27b511", "tier": "red", "need": 10, "text": "Score 8 VP and place 1 Water Drop that flows immediately.", "set": "base", "fx": [{"t": "vp", "n": 8}, {"t": "now", "n": 1}], "raw": "Score 8 VP and place 1 Water Drop that flows immediately."}, {"id": "fc8bd7", "tier": "red", "need": 10, "text": "Score 7 VP and gain 3 Credits.", "set": "base", "fx": [{"t": "vp", "n": 7}, {"t": "c", "n": 3}], "raw": "Score 7 VP and gain 3 Credits."}, {"id": "7adadd", "tier": "red", "need": 9, "text": "Score 5 VP, place 3 Water Drops, and gain 1 Excavator.", "set": "base", "fx": [{"t": "vp", "n": 5}, {"t": "hs", "n": 3}, {"t": "exc", "n": 1}], "raw": "Score 5 VP, place 3 Water Drops, and gain 1 Excavator."}, {"id": "115929", "tier": "red", "need": 9, "text": "Place an Elevation for free and place 2 Water Drops that flow immediately.", "set": "base", "fx": [{"t": "build", "s": "elevation", "note": "for free"}, {"t": "now", "n": 2}], "raw": "Place an Elevation for free and place 2 Water Drops that flow immediately."}, {"id": "32db4f", "tier": "red", "need": 7, "text": "Take a Mountains, Hills, or Plains Irrigation tile for free or score 7 VP.", "set": "Nile", "fx": [], "raw": "Take a Mountains, Hills, or Plains Irrigation tile for free or score 7 VP."}, {"id": "23fccd", "tier": "red", "need": 8, "text": "Score 4 VP and move your Energy marker forward 5 spaces (you may not use this Energy to fulfill a Contract).", "set": "base", "fx": [{"t": "vp", "n": 4}, {"t": "e", "n": 5}], "raw": "Score 4 VP and move your Energy marker forward 5 spaces ."}], "adv": [{"id": "27bbfd", "tier": "I", "type": "E", "typeUncertain": false, "text": "Rotate your Construction Wheel one segment per Elevation you have built, including the one built by this tile. /  / This is in addition to the normal rotation when building something.", "set": "base"}, {"id": "dfee5b", "tier": "I", "type": "P", "typeUncertain": false, "text": "You may use this tile without placing Engineers on a construction action space of your Company board.", "set": "base"}, {"id": "5f585f", "tier": "I", "type": "B", "typeUncertain": false, "text": "Place a Water Drop in all of your empty Dams.", "set": "base"}, {"id": "2eb9ec", "tier": "I", "type": "", "typeUncertain": true, "text": "You do not need to pay the 3 Credit penalty for building in a red-bordered space.", "set": "base"}, {"id": "abea08", "tier": "I", "type": "C", "typeUncertain": false, "text": "Gain Credits equal to double the production value of the Conduit you just built.", "set": "base"}, {"id": "742997", "tier": "I", "type": "B", "typeUncertain": true, "text": "Immediately use the effect of the Private Building you just built, without having to place any Engineers.", "set": "exp"}, {"id": "59fb2d", "tier": "II", "type": "B", "typeUncertain": false, "text": "Produce a number of Energy Units equal to the number of Bases you have built, including the one built by this tile. /  / You may use this energy to fulfill a Contract.", "set": "base"}, {"id": "f2c498", "tier": "II", "type": "E", "typeUncertain": false, "text": "Place Water Drops in the Dam where you built this elevation in order to fill it to its maximum capacity.", "set": "base"}, {"id": "2cc355", "tier": "II", "type": "B", "typeUncertain": true, "text": "You may ignore the Cement Mixer or Excavator cost (but not both) of the Private Building you just built.", "set": "exp"}, {"id": "cacb87", "tier": "II", "type": "C", "typeUncertain": false, "text": "If this Conduit would cost more than 5 Excavators you only need to spend 5 Excavators.", "set": "base"}, {"id": "67b4ee", "tier": "II", "type": "", "typeUncertain": true, "text": "For this build, you may use Excavators instead of Concrete Mixers and vice-versa, in any combination.", "set": "base"}, {"id": "d96674", "tier": "II", "type": "P", "typeUncertain": false, "text": "Immediately perform a production action with a bonus of +2 (you do not need to use the Powerhouse just built).", "set": "base"}, {"id": "554898", "tier": "III", "type": "", "typeUncertain": true, "text": "Score 3 VP for each Advanced Technology tile you own (in your supply and on your wheel).", "set": "base"}, {"id": "ab9588", "tier": "III", "type": "E", "typeUncertain": false, "text": "Score 3 VP for each of your level 2 or level 3 Dams (Dams that have at least one Elevation).", "set": "base"}, {"id": "febab3", "tier": "III", "type": "C", "typeUncertain": false, "text": "Produce a number of Energy Units equal to double the production value of the Conduit you just built. /  / You may use this energy to fill a Contract.", "set": "base"}, {"id": "091955", "tier": "III", "type": "B", "typeUncertain": true, "text": "Immediately score the VP awarded by the Private Building you have just built.", "set": "exp"}, {"id": "967a21", "tier": "III", "type": "P", "typeUncertain": false, "text": "Score 3 VP for each Powerhouse you have built, including the one built by this tile.", "set": "base"}, {"id": "bf97fa", "tier": "III", "type": "B", "typeUncertain": false, "text": "You may use this tile without placing Engineers on a construction action space of your Company board. /  / This build also costs no Machineries.", "set": "base"}], "bonus": [{"id": "e28fc9", "text": "Bonus Tile Scoring / 5 VP per Powerhouse built.", "set": "base"}, {"id": "effa8f", "text": "Bonus Tile Scoring / 4 VP per Conduit built.", "set": "base"}, {"id": "8e7775", "text": "Bonus Tile Scoring / 4 VP per Elevation built.", "set": "base"}, {"id": "acfa85", "text": "Bonus Tile Scoring / 4 VP per Base built.", "set": "base"}, {"id": "33990a", "text": "Bonus Tile Scoring / 4 VP per Advanced Technology owned.", "set": "tech"}, {"id": "3986fd", "text": "Bonus Tile Scoring / 2 VP for each Irrigation tile collected.", "set": "Nile"}, {"id": "5ca726", "text": "Bonus Tile Scoring / 2 VP per Contract completed.", "set": "base"}, {"id": "cee5e3", "text": "Bonus Tile Scoring / 5 VP per External Work completed.", "set": "exp"}, {"id": "05ade9", "text": "Bonus Tile Scoring / 5 VP per Bridge built.", "set": "Colorado"}, {"id": "7a7746", "text": "Bonus Tile Scoring / 4 VP per Private Building built.", "set": "exp"}], "objective": [{"id": "fc3a6a", "text": "Objective Tile Condition / The number of basins where you have built at least 1 structure piece. /  / • Powerhouse spaces belong to the basin below them. /  / • The \"basins\" at the bottom of the map that only hold Powerhouses count as well.", "set": "base"}, {"id": "9d40e5", "text": "Objective Tile Condition / The most structure pieces (of any type) in the row of the map (Mountains / Hills / Plains) where you have the most structure pieces (i.e, focus on one row).", "set": "base"}, {"id": "13aa5e", "text": "Objective Tile Condition / The number of basins where you have built at least 3 structure pieces. /  / • Powerhouse spaces belong to the basin below them. /  / • The \"basins\" at the bottom of the map that only hold Powerhouses do not count.", "set": "base"}, {"id": "1b9220", "text": "Objective Tile Condition / The number of bases and elevations connected to the Irrigation spaces. /  / • Each Irrigation space has 4 Dam spaces connected to it.", "set": "Nile"}, {"id": "b9b2ee", "text": "Objective Tile Condition / The most structure pieces (of any type) in the row of the map (Mountains / Hills / Plains) where you have the fewest structure pieces (i.e, split your pieces evenly between rows).", "set": "base"}, {"id": "b31f84", "text": "Objective Tile Condition / Bases in your color connected by a Conduit in your color to a Powerhouse in your color. /  / • If you have multiple Bases connected to the same Powerhouse, they both count.", "set": "base"}, {"id": "9174de", "text": "Objective Tile Condition / The number of Bases and Elevations in Dams with a Bridge on top of them.", "set": "Colorado"}, {"id": "8f70b6", "text": "Objective Tile Condition / Bases and Powerhouses on red outlined spaces.", "set": "base"}], "headstreams": {"base": [{"id": "0e4c2f", "w": [1, 0, 2, 2]}, {"id": "5cef8f", "w": [0, 0, 1, 2]}, {"id": "5ef8bd", "w": [0, 1, 2, 1]}, {"id": "32f797", "w": [2, 0, 2, 0]}, {"id": "fc7c94", "w": [0, 1, 0, 2]}, {"id": "de91b3", "w": [1, 1, 1, 1]}, {"id": "afe209", "w": [0, 2, 2, 0]}, {"id": "196a43", "w": [0, 0, 1, 2]}], "nile": [{"id": "c072f4", "w": [0, 1, 0, 3]}, {"id": "63cfa3", "w": [0, 1, 3, 1]}, {"id": "88e894", "w": [1, 0, 3, 2]}, {"id": "20ce87", "w": [0, 2, 3, 0]}, {"id": "01ff59", "w": [1, 1, 2, 1]}, {"id": "a7bcc7", "w": [0, 0, 1, 4]}, {"id": "01580f", "w": [2, 0, 3, 0]}, {"id": "de91b3", "w": [0, 0, 2, 2]}], "duel": [{"id": "9a1e0f", "w": [0, 2, 0, 0]}, {"id": "2cb349", "w": [0, 0, 1, 2]}, {"id": "c486f4", "w": [1, 0, 1, 0]}, {"id": "c65c9d", "w": [1, 0, 1, 1]}, {"id": "b07c54", "w": [1, 0, 2, 0]}, {"id": "b309ba", "w": [0, 2, 1, 1]}, {"id": "dff782", "w": [0, 0, 1, 2]}, {"id": "afe209", "w": [0, 1, 0, 2]}]}, "officers": [{"id": "d0f2df", "name": "Franz de Lasse", "text": "(mouse over)", "set": "Franz"}, {"id": "e457dd", "name": "Anton Krylov", "text": "You start with a special Technology tile that copies the effect of any tile already on your wheel.", "set": "Anton"}, {"id": "bb723b", "name": "Leslie Spencer", "text": "You start with a special Technology tile that lets you fulfill an External Works by placing the Machineries on your wheel instead of losing them.", "set": "Leslie"}, {"id": "f02762", "name": "Gennaro Grasso", "text": "You have an extra Construction space, allowing you to build 5 times in one round or to save Credits/Engineers when building multiple times.", "set": "promo"}, {"id": "56d051", "name": "Angelo Alberti", "text": "When building, place 1 Engineer here (in addition to those used to build) to ignore the extra/modified cost of a Geological tile.", "set": "Angelo"}, {"id": "5a1448", "name": "Elon Audia", "text": "You start the game with 8 Excamixers instead of any Excavators and Concrete Mixers.  Excamixers can be used as a Machinery of any type for building or for completing External Works.", "set": "Elon"}, {"id": "98a843", "name": "Wu Fang", "text": "Use this personal action space to produce Energy units equal to the number of Water Drops in your Dams (do not move the water).  You may use this energy to fulfill a Contract.", "set": "promo"}, {"id": "283309", "name": "Dr. Octavius", "text": "When you take a production action, you may use Water Drops from any number of Dams (including Neutral Dams) connected a single Powerhouse.  (mouse over)", "set": "promo"}, {"id": "e5ab40", "name": "Amir Zahir", "text": "(mouse over)", "set": "promo"}, {"id": "6c4a4f", "name": "Graziano del Monte", "text": "Your level-3 Dams can hold 4 Water Drops.  • If paired with Japan, your level-2 Dams can hold 3 Water Drops.", "set": "base"}, {"id": "f9f716", "name": "Tommaso Battista", "text": "Replace one of your workers with the yellow Architect.   If you place the Architect on a space that requires only one Engineer, immediately afterwards take another turn.", "set": "Tommaso"}, {"id": "2efd22", "name": "Viktor Fiesler", "text": "When you take a production action, if you would produce less than 4 Energy before modifiers then you produce 4 Energy instead. Afterwards, add or subtract any modifiers.", "set": "base"}, {"id": "bc5adf", "name": "Solomon P. Jordan", "text": "When building you may, any number of times, ignore a required Machinery by spending 3 Credits (do not place the Credits on your wheel).", "set": "base"}, {"id": "728935", "name": "Jill McDowell", "text": "You may build Conduits using Concrete Mixers instead of Excavators. In this case the cost is equal to the value of the Conduit.  • You may not pay with a mixture of Machineries.", "set": "base"}, {"id": "775c5f", "name": "Mahiro Sekibo", "text": "Place one engineer here in addition to your normal turn to copy the ability of an opponent's Executive Officer for the current turn.  (mouse over for specific interactions)", "set": "base"}, {"id": "fbd1ea", "name": "Wilhelm Adler", "text": "Your Bases always cost 3 Excavators, regardless of where you build them.", "set": "base"}, {"id": "f01c46", "name": "Simone Luciani", "text": "You may hold four Contracts at a time.  You may fill multiple Contracts with a single production if the amount produced is more than or equal to the sum of the Contracts.", "set": "base"}, {"id": "52b6ee", "name": "Margot Fouché", "text": "Use this personal action space to copy the effect of a Private Building you have built.  This may allow you to use the same Private Building twice in one round.", "set": "Margot"}]};
if(typeof module!=="undefined")module.exports=DATA;

})(M["data.js"],M["data.js"].exports,req,undefined);
M["core.js"]={exports:{}};(function(module,exports,require,window){/* Barrage engine — determinista, sin DOM. Estado = JSON puro (clonable).
   Máquina de decisiones: S.pending = {pl,kind,opts[],...}; choose(S,i) aplica y avanza hasta la siguiente decisión. */
(function (root) {
'use strict';
const DATA = (typeof require !== 'undefined') ? require('./data.js') : root.DATA;
const RULES = {}; // extensiones (expansiones) se registran aquí

/* ---------- utilidades ---------- */
function rnd(S) { let t = (S.rng = (S.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function clone(S) { return JSON.parse(JSON.stringify(S)); }
function log(S, m) { S.log.push(m); if (S.log.length > 400) S.log.shift(); }
const AREA_EXC = { P: 3, H: 4, M: 5, B: 3 }, AREA_MIX = { P: 2, H: 3, M: 4, B: 2 };
const STRUCTS = ['base', 'elev', 'cond', 'ph'];
const SNAME = { base: 'Base', elev: 'Elevación', cond: 'Conducto', ph: 'Central', bld: 'Edificio privado' };

/* ---------- mapa ---------- */
function buildMap(S) {
  const m = { dams: {}, phs: {}, cond: {}, hs: {} };
  for (const [id, b] of Object.entries(DATA.map.basins)) {
    b.bases.forEach((x, i) => { m.dams[id + '.' + i] = { id: id + '.' + i, basin: id, idx: i, red: !!x.red, owner: null, elev: 0, water: 0 }; });
    b.ph.forEach((x, i) => { m.phs[id + '.p' + i] = { id: id + '.p' + i, basin: id, idx: i, red: !!x.red, owner: null }; });
  }
  for (const [id, c] of Object.entries(DATA.map.conduits)) m.cond[id] = { id, from: c.from, to: c.to, v: c.v, owner: null };
  for (const h of Object.keys(DATA.map.headstreams)) m.hs[h] = 0;
  return m;
}
const basinArea = (b) => DATA.map.basins[b].area;
const riverNext = (b) => DATA.map.river[b];
function damsOf(S, basin) { return Object.values(S.map.dams).filter(d => d.basin === basin); }

/* ---------- jugadores ---------- */
function effOff(S, p) { const r = [p.off]; if (p.copied) r.push(p.copied); return r; }
const hasOff = (S, p, k) => effOff(S, p).includes(k);
function damCap(S, d) {
  const level = 1 + d.elev;
  if (d.owner === null || d.owner < 0) return level;
  const p = S.P[d.owner];
  if (level === 3 && hasOff(S, p, 'delmonte')) return 4;
  return level;
}
function phBonus(p) { return p.built.ph >= 4 ? 3 : p.built.ph >= 2 ? 1 : 0; }
function energyPos(p) { return Math.min(p.energy, 30); }
function creditsFor(pos) { let c = 0, bk = -1; for (const [k, v] of Object.entries(DATA.energy.creditsAt)) if (pos >= +k && +k > bk) { bk = +k; c = v; } return c; }

/* ---------- rueda ---------- */
function newWheel() { return Array.from({ length: 6 }, () => ({ tech: null, exc: 0, mix: 0 })); }
function rotateWheel(S, p, n) {
  for (let i = 0; i < n; i++) {
    const last = p.wheel.pop(); p.wheel.unshift({ tech: null, exc: 0, mix: 0 });
    if (last.tech) p.techs.push(last.tech);
    p.exc += last.exc; p.mix += last.mix; p.xm = (p.xm || 0) + (last.xm || 0);
  }
}

/* ---------- setup ---------- */
function newGame(opts) {
  opts = Object.assign({ np: 3, seed: 1, inform: false, humans: [], map: 'base', exp: {} }, opts || {});
  const S = { v: 1, opts, rng: opts.seed | 0, log: [], q: [], pending: null, np: opts.np, round: 0, phase: 'setup', over: false, P: [], order: [], cur: 0 };
  if (opts.np === 5) opts.map = '5p';
  DATA.maps = DATA.maps || { base: DATA.map }; DATA.map = DATA.maps[opts.map] || DATA.maps.base;
  S.map = buildMap(S);
  const cos = ['USA', 'Italy', 'Germany', 'France'].concat(opts.exp.lee || opts.np === 5 ? ['Netherlands'] : []).concat(opts.exp.far ? ['Japan', 'Brazil'] : []);
  const offs = ['adler', 'delmonte', 'fiesler', 'mcdowell', 'jordan', 'krylov', 'sekibo'].concat(opts.exp.lee ? ['leslie', 'margot', 'luciani', 'tommaso'] : []).concat(opts.exp.geo ? ['alberti'] : []).concat(opts.exp.promo ? ['amir', 'franz', 'gennaro', 'octavius', 'wufang', 'audia'] : []);
  if (opts.companies) { S.coPool = opts.companies.slice(); } else S.coPool = shuffle(S, cos.slice()).slice(0, S.np);
  const offIds = {}; DATA.officers.forEach(o => { offIds[o.id] = o; });
  S.offPool = shuffle(S, offs.slice()).slice(0, S.np);
  S.c5 = !!(opts.exp.c5 || S.np === 5); S.a5 = !!(opts.exp.a5 || S.np === 5);
  const cset = (c) => c.set === 'base' || (S.c5 && c.set === '5p') || (opts.map === 'nile' && c.set === 'Nile') || (opts.map === 'colorado' && c.set === 'Colorado');
  const starts = DATA.contracts.filter(c => c.tier === 'starting' && cset(c));
  S.startPool = shuffle(S, starts.map(c => c.id)).slice(0, S.np);
  // contratos
  const byTier = (t) => shuffle(S, DATA.contracts.filter(c => c.tier === t && cset(c)).map(c => c.id));
  S.cdeck = { green: byTier('green'), yellow: byTier('yellow'), red: byTier('red') };
  S.cup = { green: [], yellow: [], red: [] };
  for (const t of ['green', 'yellow', 'red']) { S.cup[t].push(S.cdeck[t].pop(), S.cdeck[t].pop()); }
  S.nat = shuffle(S, DATA.contracts.filter(c => c.tier === 'national' && c.set === 'base').map(c => c.id)).slice(0, S.np >= 5 ? 3 : S.np - 1);
  // loseta de bonus: 5 de las base (no tech? se usan todas las de set base y tech) — ver nota: bonus 'tech' requiere patente (juego completo)
  const bonus = DATA.bonus.filter(b => b.set === 'base' || b.set === 'tech' || (opts.exp.lee && b.set === 'exp') || (opts.map === 'nile' && b.set === 'Nile') || (opts.map === 'colorado' && b.set === 'Colorado')).map(b => b.id);
  S.bonus = shuffle(S, bonus).slice(0, 5);
  S.objective = shuffle(S, DATA.objective.filter(o => o.set === 'base' || (opts.map === 'nile' && o.set === 'Nile') || (opts.map === 'colorado' && o.set === 'Colorado')).map(o => o.id))[0];
  // cabeceras
  const hsT = shuffle(S, (DATA.headstreams[S.opts.map] || DATA.headstreams.base).map(h => h.w.slice()));
  S.hsw = {}; Object.keys(S.map.hs).forEach((h, i) => { S.hsw[h] = hsT[i]; });
  // patente
  const adv = DATA.adv.filter(t => t.set === 'base' || (opts.exp.lee && t.set === 'exp'));
  if (opts.exp.lee) { for (const tier of ['I', 'II', 'III']) { const l = adv.filter(t => t.tier === tier); const rm = l[Math.floor(rnd(S) * l.length)]; adv.splice(adv.indexOf(rm), 1); } }
  S.advDeck = { 1: shuffle(S, adv.filter(t => t.tier === 'I').map(t => t.id)).slice(0, 6), 2: shuffle(S, adv.filter(t => t.tier === 'II').map(t => t.id)).slice(0, 6), 3: shuffle(S, adv.filter(t => t.tier === 'III').map(t => t.id)).slice(0, 6) };
  S.patent = []; refillPatent(S);
  if (S.opts.map === 'duel' && RULES.duelNeutral) RULES.duelNeutral(S); else neutralDams(S);
  // management
  S.mg = {}; for (const r of DATA.mgmt.rows) S.mg[r.id] = { L: null, R: null };
  for (const f of (RULES.setups || [])) f(S);
  S.q.push({ t: 'draft', i: 0, avail: null });
  run(S);
  return S;
}
function neutralDams(S) {
  const bs = Object.keys(DATA.map.basins);
  const rows = ['M', 'H', 'P'].map(a => bs.filter(b => DATA.map.basins[b].area === a && b[0] === a));
  const lv = [1, 2, 3];
  rows.forEach((row, ri) => {
    const b = row[Math.floor(rnd(S) * row.length)];
    const d = S.map.dams[b + '.1']; d.owner = -1; d.elev = lv[ri] - 1; d.water = 1;
  });
}
function refillPatent(S) {
  S.patent = S.patent.filter(Boolean);
  while (S.patent.length < 3) {
    let id = null;
    for (const k of [1, 2, 3]) if (S.advDeck[k].length) { id = S.advDeck[k].pop(); break; }
    if (!id) break; S.patent.push(id);
  }
}
const advById = (id) => DATA.adv.find(t => t.id === id);
const contractById = (id) => DATA.contracts.find(c => c.id === id);

function makePlayer(S, i, co, off, startC) {
  const cd = DATA.companies[co];
  const p = { i, co, off, color: cd.color, credits: 6, exc: 6, mix: 4, eng: 12, wheel: newWheel(), techs: [], built: { base: 0, elev: 0, cond: 0, ph: 0, bld: 0 }, energy: 0, vp: 10, contracts: [{ id: startC, done: false }], advN: 0, cb: 0, copied: null, sekN: 0, flags: {}, firstUse: {} };
  for (const t of ['B', 'E', 'C', 'P']) p.techs.push({ id: 'basic' + t, type: t, adv: false });
  if (off === 'krylov') p.techs.push({ id: 'krylov', type: 'K', adv: false });
  if (S.opts.exp.lee) p.techs.push({ id: 'basicD', type: 'D', adv: false });
  if (off === 'audia') { p.exc = 0; p.mix = 0; p.xm = 8; }
  if (RULES.makePlayer) RULES.makePlayer(S, p);
  return p;
}

/* ---------- ejecución de tareas ---------- */
const TASK = {}, HANDLE = {};
function run(S) {
  let guard = 0;
  while (!S.pending && !S.over && S.q.length) {
    if (++guard > 20000) throw new Error('loop');
    const t = S.q.pop();
    TASK[t.t](S, t);
  }
}
function choose(S, i) {
  if (DATA.maps) DATA.map = DATA.maps[S.opts.map] || DATA.maps.base;
  const pd = S.pending; if (!pd) throw new Error('sin decisión');
  if (i < 0 || i >= pd.opts.length) throw new Error('opción inválida');
  S.pending = null;
  HANDLE[pd.kind](S, pd, pd.opts[i], i);
  run(S);
}
function ask(S, pl, kind, opts, extra) { S.pending = Object.assign({ pl, kind, opts }, extra || {}); }
function inform(S, t, pl, text) {
  if (S.opts.inform && !t.ok && S.opts.humans.includes(pl)) { t.ok = true; S.q.push(t); ask(S, pl, 'info', [{ txt: 'OK' }], { text }); return true; }
  return false;
}
HANDLE.info = () => {};

/* ---------- selección inicial (draft) ---------- */
TASK.draft = (S, t) => {
  if (t.i === 0) {
    S.draftOrder = []; const first = Math.floor(rnd(S) * S.np);
    for (let k = 0; k < S.np; k++) S.draftOrder.push((first + k) % S.np);
    t.avail = { co: S.coPool.slice(), off: S.offPool.slice(), sc: S.startPool.slice() };
    // emparejar compañía-oficial al azar
    S.pairs = S.coPool.map((c, k) => ({ co: c, off: S.offPool[k] }));
    t.avail = { pairs: S.pairs.slice(), sc: S.startPool.slice() };
  }
  if (t.i >= S.np) { // fin: orden de turno = inverso de selección
    S.order = S.draftOrder.slice().reverse(); S.q.push({ t: 'newround' }); return;
  }
  const pl = S.draftOrder[t.i];
  const opts = [];
  t.avail.pairs.forEach((pr, a) => t.avail.sc.forEach((sc, b) => opts.push({ a, b, pair: pr, sc, txt: pr.co + ' + ' + pr.off + ' + contrato inicial (' + contractById(sc).need + '): ' + contractById(sc).raw })));
  S.q.push(t);
  ask(S, pl, 'draft', opts, { t });
};
HANDLE.draft = (S, pd, o) => {
  const t = pd.t, pl = S.draftOrder[t.i];
  S.P[pl] = makePlayer(S, pl, o.pair.co, o.pair.off, o.sc);
  t.avail.pairs.splice(o.a, 1); t.avail.sc.splice(o.b, 1); t.i++;
  // t ya está en la pila (se empujó antes de preguntar)
  const top = S.q[S.q.length - 1]; Object.assign(top, t);
};

/* ---------- ronda ---------- */
TASK.newround = (S) => {
  S.round++; S.phase = 'income';
  if (RULES.newround) RULES.newround(S);
  for (const p of S.P) { p.eng = 12; p.cb = 0; p.archUsed = false; p.margotUsed = false; p.passed = false; if (!hasOff(S, { off: p.off, copied: null }, 'franz')) p.energy = 0; p.sekN = 0; p.copied = null; }
  for (const r of Object.keys(S.mg)) { S.mg[r].L = null; S.mg[r].R = null; }
  S.q.push({ t: 'endround' }, { t: 'scoring' });
  if (S.duel) S.q.push({ t: 'check' });
  S.q.push({ t: 'water' }, { t: 'actions' }, { t: 'hsdrops' });
  for (const pl of S.order.slice().reverse()) S.q.push({ t: 'income', pl });
};
TASK.income = (S, t) => {
  const p = S.P[t.pl]; const cd = DATA.companies[p.co];
  const list = [];
  for (const s of ['base', 'elev', 'cond']) {
    const inc = cd[s] || {};
    if (p.co === 'Brazil') { for (let c = 0; c < 5; c++) if (p.bz && p.bz[s] && p.bz[s][c] && inc[String(c)]) list.push(inc[String(c)]); }
    else for (let k = 0; k < p.built[s]; k++) if (inc[String(k)]) list.push(inc[String(k)]);
  }
  if (RULES.incomeExtra) RULES.incomeExtra(S, p);
  if (!list.length) return;
  incTasks(S, p, list);
};
function expandInc(inc) { const o = []; for (const [k, v] of Object.entries(inc)) if (k !== 'pay') o.push({ t: k, n: v }); return o; }
// Ingresos con coste opcional en créditos (Brasil): primero los gratuitos (sus créditos pueden pagar los otros), luego los de pago
function incTasks(S, p, incs) {
  const free = incs.filter(i => !i.pay), paid = incs.filter(i => i.pay);
  for (const i of paid) S.q.push({ t: 'incpay', pl: p.i, cost: i.pay, list: expandInc(i) });
  if (free.length) S.q.push({ t: 'fx', pl: p.i, list: free.flatMap(expandInc), i: 0 });
}
TASK.incpay = (S, t) => {
  const p = S.P[t.pl]; if (p.credits < t.cost) return;
  ask(S, t.pl, 'incpay', [{ pay: true, txt: 'Pagar ' + t.cost + ' créditos para recibir el ingreso' }, { skip: true, txt: 'No pagar (no recibir este ingreso)' }], { cost: t.cost, list: t.list });
};
HANDLE.incpay = (S, pd, o) => { if (o.skip) return; const p = S.P[pd.pl]; p.credits -= pd.cost; S.q.push({ t: 'fx', pl: p.i, list: pd.list.map(f => Object.assign({}, f)), i: 0 }); };
TASK.hsdrops = (S, t) => {
  if (S.round <= 4 && inform(S, t, S.opts.humans[0], 'Ronda ' + S.round + ': se añaden automáticamente gotas de agua a las cabeceras según las fichas de ronda.')) return;
  if (S.round <= 4) for (const h of Object.keys(S.map.hs)) S.map.hs[h] += (S.hsw[h][S.round - 1] || 0) + ((DATA.map.hsExtra || {})[h] || 0);
};

/* ---------- efectos (ingresos/contratos) ---------- */
const FXN = { vp: 'PV', c: 'créditos', exc: 'excavadoras', mix: 'hormigoneras', rot: 'giros de rueda', e: 'energía', mach: 'maquinaria a elegir', hs: 'gotas en cabecera', now: 'gotas inmediatas', build: 'construcción gratis' };
TASK.fx = (S, t) => {
  const p = S.P[t.pl];
  if (!t.ok && t.list.some(f => f.n !== 0) && inform(S, t, t.pl, 'Efecto automático: ' + t.list.filter(f => f.n !== 0).map(f => (f.t === 'build' ? FXN.build + ' (' + f.s + ')' : f.t === 'fulfill' ? 'cumplir contratos' + (f.max && f.max < 99 ? ' (hasta ' + f.max + ')' : '') : f.t === 'adv' ? 'tecnología avanzada gratis' : f.t === 'colFreeBridge' ? 'puente gratis' : f.t === 'colRepeat2' ? 'repetir hasta 2 veces la acción de un puente' : f.t === 'prodE' ? 'producir energía con hasta ' + f.n + ' gotas' : (f.n !== undefined ? f.n + ' ' : '') + (FXN[f.t] || f.t))).join(', ') + '.')) return;
  while (t.i < t.list.length) {
    const f = t.list[t.i];
    if (f.n === 0) { t.i++; continue; }
    switch (f.t) {
      case 'vp': p.vp += f.n; t.i++; break;
      case 'c': p.credits += f.n; t.i++; break;
      case 'exc': p.exc += f.n; t.i++; break;
      case 'mix': p.mix += f.n; t.i++; break;
      case 'rot': rotateWheel(S, p, f.n); t.i++; break;
      case 'e': addEnergy(S, p, f.n, false); t.i++; break;
      case 'mach': {
        S.q.push(t); f.n--; ask(S, t.pl, 'mach', [{ m: 'exc', txt: 'Excavadora' }, { m: 'mix', txt: 'Hormigonera' }]); return;
      }
      case 'hs': {
        S.q.push(t); f.n--; { const o = hsOpts(S, p, false); if (f.upto) o.push({ skip: true, fxskip: true, txt: 'No colocar más (hasta ' + (f.n + 1) + ')' }); ask(S, t.pl, 'hsdrop', o, { now: false }); } return;
      }
      case 'now': {
        S.q.push(t); f.n--; { const o = hsOpts(S, p, true); if (f.upto) o.push({ skip: true, fxskip: true, txt: 'No colocar más (hasta ' + (f.n + 1) + ')' }); ask(S, t.pl, 'hsdrop', o, { now: true }); } return;
      }
      case 'build': { // construir gratis
        t.i++; S.q.push(t); S.q.push({ t: 'freebuild', pl: t.pl, s: { base: 'base', elevation: 'elev', conduit: 'cond', powerhouse: 'ph' }[f.s] || f.s, note: f.note || '' }); return;
      }
      default: if (RULES.fx && RULES.fx(S, t, f)) return; throw new Error('fx desconocido ' + f.t);
    }
  }
};
HANDLE.mach = (S, pd, o) => { const p = S.P[pd.pl]; p[o.m]++; };
const hsOpts = (S, p, now) => {
  const o = Object.keys(S.map.hs).map(h => ({ h, txt: 'Cabecera ' + h }));
  if (p && hasOff(S, p, 'amir')) {
    if (!now) for (const h of Object.keys(S.map.hs)) o.push({ h, immediate: true, txt: 'Cabecera ' + h + ' (Amir: fluye de inmediato)' });
    else for (const d of Object.values(S.map.dams)) if (d.owner === p.i && d.water < damCap(S, d)) o.push({ dam: d.id, txt: 'Amir: colocar directamente en tu presa ' + d.id });
  }
  return o;
};
HANDLE.hsdrop = (S, pd, o) => {
  if (o.dam) { const d = S.map.dams[o.dam]; d.water++; if (RULES.damCatch) RULES.damCatch(S, d); return; }
  if (pd.now || o.immediate) flowDrop(S, DATA.map.headstreams[o.h], {}); else S.map.hs[o.h]++;
};

/* ---------- energía ---------- */
function addEnergy(S, p, n, elig) { p.energy += n; }

/* ---------- flujo de agua ---------- */
function flowDrop(S, basin, fl) {
  let b = basin, first = true;
  while (b) {
    /* la gota llega a las presas de la cuenca; solo si NINGUNA la retiene (llenas) «pasa por» las centrales de la cuenca (reglamento, USA: «la presa no podrá recogerlas y pasarán por la central roja») */
    for (const d of damsOf(S, b)) {
      if (d.owner !== null && d.water < damCap(S, d)) { d.water++; if (RULES.damCatch) RULES.damCatch(S, d); return; }
    }
    if (!(first && fl.skipPh)) {
      for (const ph of Object.values(S.map.phs)) if (ph.basin === b && ph.owner !== null) {
        const o = S.P[ph.owner];
        if (o.co === 'USA' && o.built.ph >= 3) { addEnergy(S, o, 1, false); }
      }
    }
    first = false;
    b = riverNext(b);
  }
}
TASK.water = (S, t) => {
  if (S.phase !== 'water') { S.phase = 'water'; }
  if (inform(S, t, S.opts.humans[0], 'Fase de agua: las gotas de las cabeceras fluyen automáticamente por la cuenca (llenan las presas según las reglas de caída).')) return;
  for (const h of Object.keys(S.map.hs)) { const n = S.map.hs[h]; S.map.hs[h] = 0; for (let k = 0; k < n; k++) flowDrop(S, DATA.map.headstreams[h], {}); }
};

/* ---------- Fase de acciones ---------- */
TASK.actions = (S) => { S.phase = 'actions'; S.cur = 0; S.q.push({ t: 'turn' }); };
function nextPlayer(S) {
  for (let k = 0; k < S.np; k++) { S.cur = (S.cur + 1) % S.np; if (!S.P[S.order[S.cur]].passed) return true; }
  return false;
}
TASK.turn = (S, t) => {
  let pl = S.order[S.cur]; let p = S.P[pl];
  if (p.passed) { if (!nextPlayer(S)) return; S.q.push({ t: 'turn' }); return; }
  const opts = turnOptions(S, p);
  if (!opts.length) { p.passed = true; log(S, p.co + ' pasa'); if (S.P.every(x => x.passed)) return; nextPlayer(S); S.q.push({ t: 'turn' }); return; }
  ask(S, pl, 'turn', opts);
};
TASK.endturn = (S, t) => {
  const p = S.P[t.pl]; const lucCopy = p.copied === 'luciani' && p.off !== 'luciani'; p.copied = null; p.cur = null; p.turbine = false;
  if (lucCopy && p.contracts.filter(c => !c.done).length >= 4) p.lucTemp = true;   // Sekibo copia a Luciani en la Oficina de contratos: límite temporal de 4 hasta cumplir uno
  // reponer contratos
  for (const k of ['green', 'yellow', 'red']) while (S.cup[k].length < 2 && S.cdeck[k].length) S.cup[k].push(S.cdeck[k].pop());
  const lim = (hasOff(S, { off: p.off, copied: null }, 'luciani') || p.lucTemp) ? 4 : 3;
  const open = p.contracts.filter(c => !c.done);
  if (open.length > lim) { S.q.push({ t: 'endturn', pl: t.pl }); ask(S, t.pl, 'discard', open.map(c => ({ id: c.id, txt: 'Descartar contrato (' + contractById(c.id).need + '): ' + contractById(c.id).raw })), {}); return; }
  if (S.extra === t.pl) { S.extra = null; S.q.push({ t: 'turn' }); return; }
  if (!nextPlayer(S)) return; S.q.push({ t: 'turn' });
};
HANDLE.discard = (S, pd, o) => { const p = S.P[pd.pl]; const k = p.contracts.findIndex(c => c.id === o.id && !c.done); p.contracts.splice(k, 1); };

/* ---------- opciones de turno ---------- */
function rowBlocked(S, r) { return (r.minPlayers && S.np < r.minPlayers) || (r.only5 && !S.a5) || (r.onlyMap && S.opts.map !== r.onlyMap); }
function turnOptions(S, p) {
  const o = [];
  if (p.off === 'sekibo' && !p.copied && p.eng >= 1 && p.credits >= (p.sekN >= 1 ? 3 : 0)) {
    for (const q of S.P) if (q.i !== p.i) o.push({ a: 'sek', off: q.off, txt: 'Sekibo: copiar ' + q.off });
  }
  // construcción
  for (const a of constructOptions(S, p)) o.push(a);
  for (const a of mgmtOptions(S, p)) o.push(a);
  if (RULES.turnExtra) RULES.turnExtra(S, p, o);
  if ((p.off === 'tommaso' && !p.archUsed) || (p.copied === 'tommaso' && p.off !== 'tommaso')) { const n = o.length; for (let i = 0; i < n; i++) { const x = o[i]; if (x.eng1) o.push(Object.assign({}, x, { arch: true, txt: x.txt + ' [Arquitecto: turno extra]' })); } }
  return o;
}

/* ---------- construcción ---------- */
const spaceEng = [1, 2, 3, 3];
function techKinds(S, p) {
  // devuelve lista de {ref, tech, type, copyOf}
  const r = [];
  p.techs.forEach((t, ix) => {
    if (t.type === 'L') return;
    if (t.type === 'K') { p.wheel.forEach((w, seg) => { if (w.tech && w.tech.type !== 'K' && w.tech.type !== 'L') r.push({ ix, tech: t, eff: w.tech, copy: true, seg }); }); }
    else r.push({ ix, tech: t, eff: t, copy: false });
  });
  if (p.copied === 'krylov' && p.off !== 'krylov') p.wheel.forEach((w, seg) => { if (w.tech && w.tech.type !== 'K' && w.tech.type !== 'L') r.push({ ix: -1, tech: null, eff: w.tech, copy: true, seg }); });
  return r;
}
function effTypes(eff) { return eff.type === '' || eff.type === 'W' ? ['base', 'elev', 'cond', 'ph'] : [{ B: 'base', E: 'elev', C: 'cond', P: 'ph', D: 'bld' }[eff.type]]; }
const limitOf = (s) => (s === 'ph' ? 4 : 5);
function getLoc(S, s, id) { return s === 'cond' ? S.map.cond[id] : s === 'ph' ? S.map.phs[id] : s === 'bld' ? RULES.bldLoc(S, id) : S.map.dams[id]; }
function noEngTech(eff) { return eff.id === 'dfee5b' || eff.id === 'bf97fa'; }
function freeBuildOptions(S, p, areas) {
  const out = [];
  for (const tk of techKinds(S, p)) for (const s of effTypes(tk.eff)) {
    if (s === 'bld' || (p.built[s] || 0) >= limitOf(s)) continue;
    if (!locsFor(S, p, s, tk, 0).some(l => areas.includes(basinArea(l.basin || l.from)))) continue;
    out.push({ a: 'build', s, free: true, areas, eng1: false, ix: tk.ix, copySeg: tk.copy ? tk.seg : -1, txt: 'Construir ' + SNAME[s] + ' (sin ingenieros) con ' + techName(tk), eff: tk.eff.id });
  }
  return out;
}
function constructOptions(S, p) {
  const out = [];
  for (const tk of techKinds(S, p)) {
    for (const s of effTypes(tk.eff)) {
      if ((p.built[s] || 0) >= limitOf(s)) continue;
      const needEng = noEngTech(tk.eff) ? 0 : (p.cb < 4 ? spaceEng[p.cb] : 99);
      if (needEng > p.eng) continue;
      const feeSpace = (!noEngTech(tk.eff) && p.cb === 3) ? 3 : 0;
      const locs = locsFor(S, p, s, tk, feeSpace);
      if (!locs.length) continue;
      out.push({ a: 'build', s, eng1: (!noEngTech(tk.eff) && needEng === 1), ix: tk.ix, copySeg: tk.copy ? tk.seg : -1, txt: 'Construir ' + SNAME[s] + ' con ' + techName(tk), eff: tk.eff.id });
    }
    if (hasOff(S, p, 'gennaro') && p.genUsed !== S.round && p.eng >= (p.copied === 'gennaro' ? 1 : 2) && !noEngTech(tk.eff)) for (const s of effTypes(tk.eff)) {
      if ((p.built[s] || 0) >= limitOf(s) || !locsFor(S, p, s, tk, 0).length) continue;
      out.push({ a: 'build', s, gen: true, eng1: false, ix: tk.ix, copySeg: tk.copy ? tk.seg : -1, txt: 'Construir ' + SNAME[s] + ' con ' + techName(tk) + ' (espacio extra de Gennaro, 2 ing.)', eff: tk.eff.id });
    }
  }
  // dedupe (mismo s+ix+copy)
  return out;
}
const techName = (tk) => !tk.tech ? 'copia(' + tk.eff.id + ')' : tk.copy ? 'Krylov(' + tk.eff.id + ')' : (tk.tech.adv ? 'avanzada ' + tk.tech.id : 'básica ' + tk.tech.type);
function bzIdx(p, s) { return (p.co === 'Brazil' && p.bzSel && p.bzSel[s] !== undefined) ? p.bzSel[s] : p.built[s]; }
function bzFree(p, s) { const f = []; for (let c = 0; c < 5; c++) if (!(p.bz && p.bz[s] && p.bz[s][c])) f.push(c); return f; }
function bzCanPay(p, ex) { const xe = Math.max(0, ex.E - p.exc), xm = Math.max(0, ex.M - p.mix); return xe + xm <= (p.xm || 0); }
function bzPayReserve(p, ex) { const xe = Math.max(0, ex.E - p.exc), xm = Math.max(0, ex.M - p.mix); p.exc -= (ex.E - xe); p.mix -= (ex.M - xm); p.xm = (p.xm || 0) - xe - xm; }
function brazilExtra(n) { return n === 2 ? { E: 1, M: 0 } : n === 3 ? { E: 0, M: 1 } : n === 4 ? { E: 1, M: 1 } : { E: 0, M: 0 }; }
function costNeed(S, p, s, loc, eff) {
  // devuelve lista de variantes {E,M,A}
  const area = (s === 'ph') ? basinArea(loc.basin) : ((s === 'cond' || s === 'bld') ? null : basinArea(loc.basin));
  const adv = eff.adv ? eff.id : null;
  const v = [];
  if (s === 'bld') { if (adv === '2cc355') { if (loc.cE && loc.cM) v.push({ E: 0, M: loc.cM, A: 0 }, { E: loc.cE, M: 0, A: 0 }); else v.push({ E: 0, M: 0, A: 0 }); } else v.push({ E: loc.cE, M: loc.cM, A: 0 }); }
  else if (s === 'base') v.push({ E: hasOff(S, p, 'adler') ? 3 : AREA_EXC[area], M: 0, A: 0 });
  else if (s === 'elev') v.push(p.co === 'Japan' ? { E: { P: 2, H: 3, M: 4, B: 2 }[area] || 2, M: 0, A: 0 } : { E: 0, M: AREA_MIX[area], A: 0 });
  else if (s === 'ph') v.push({ E: 0, M: 2 + p.built.ph, A: 0 });
  else {
    let e = 2 * loc.v; if (adv === 'cacb87' && e >= 6) e = 5;
    v.push({ E: e, M: 0, A: 0 });
    if (hasOff(S, p, 'mcdowell')) v.push({ E: 0, M: loc.v, A: 0 });
  }
  if (p.co === 'Brazil' && s !== 'ph' && s !== 'bld') { const ex = brazilExtra(bzIdx(p, s)); for (const x of v) { x.E += ex.E; x.M += ex.M; } }
  if (RULES.costExtra) RULES.costExtra(S, p, s, loc, v);
  if (adv === '67b4ee') return v.map(x => ({ E: 0, M: 0, A: x.E + x.M, cr: x.cr }));
  return v;
}
function redFee(S, p, s, loc, eff) {
  if (s === 'elev' && loc.owner === null && loc.red) return p.co !== 'Japan' ? 0 :  (eff.adv && eff.id === '2eb9ec') ? 0 : 3; // Far Companies (Japón): «Placing on red-bordered spaces requires paying 3 credits»; solo la ficha Wild lvl 1 lo exime
  if (!(s === 'base' || s === 'ph' || s === 'bld')) return 0; // Leeghwater p.5: «espacio con icono de borde rojo: paga además 3 créditos» (también edificios). Apéndice Far Companies (Japón, Wild lvl 1): la elevación sin base NO paga el coste del espacio rojo
  if (!loc.red) return 0;
  if (eff.adv && eff.id === '2eb9ec') return 0;
  return 3;
}
function plans(S, p, s, loc, eff, extraFee) {
  if (loc.blocked) return [];
  if (RULES.extraEng && RULES.extraEng(S, p, s, loc) > p.eng - 1) return [];
  const jordan = hasOff(S, p, 'jordan');
  const bz = (p.co === 'Brazil' && s !== 'ph' && s !== 'bld') ? brazilExtra(bzIdx(p, s)) : { E: 0, M: 0 }; // coste adicional de Brasil: no se puede evitar con créditos
  const fee = redFee(S, p, s, loc, eff) + extraFee;
  const seen = new Set(), res = [];
  const noExc = eff.id === 'bf97fa' && s === 'base';
  for (const v of costNeed(S, p, s, loc, eff)) {
    for (let ae = 0; ae <= v.A; ae++) {
      let E = v.E + ae, M = v.M + (v.A - ae);
      if (noExc) E = 0;
      for (let se = 0; se <= (jordan ? Math.max(0, E - bz.E) : 0); se++) for (let sm = 0; sm <= (jordan ? Math.max(0, M - bz.M) : 0); sm++) {
        const pe = E - se, pm = M - sm, cr = 3 * (se + sm) + fee + (v.cr || 0);
        const xe = Math.max(0, pe - p.exc), xm2 = Math.max(0, pm - p.mix); if (xe + xm2 > (p.xm || 0) || cr > p.credits) continue;
        const k = pe + '/' + pm + '/' + cr; if (seen.has(k)) continue; seen.add(k);
        res.push({ exc: pe, mix: pm, cr, fee, sub: se + sm, xe, xm2 });
      }
    }
  }
  return res;
}
function locsFor(S, p, s, tk, feeSpace, onlyFree) {
  if (p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond') && !(p.bzSel && p.bzSel[s] !== undefined)) {
    const seen = new Set(), out = []; p.bzSel = p.bzSel || {};
    try { for (const c of bzFree(p, s)) { p.bzSel[s] = c; for (const l of locsFor0(S, p, s, tk, feeSpace, onlyFree)) if (!seen.has(l.id)) { seen.add(l.id); out.push(l); } } } finally { delete p.bzSel[s]; }
    return out;
  }
  return locsFor0(S, p, s, tk, feeSpace, onlyFree);
}
function locsFor0(S, p, s, tk, feeSpace, onlyFree) {
  const eff = tk.eff; const out = [];
  if (s === 'base') {
    const mine = new Set(Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.basin));
    for (const d of Object.values(S.map.dams)) {
      if (d.owner !== null || mine.has(d.basin)) continue;
      if (plans(S, p, s, d, eff, feeSpace).length) out.push(d);
    }
  } else if (s === 'elev') {
    for (const d of Object.values(S.map.dams)) if (d.owner === p.i && !d.jonly && !d.bridge && d.elev < (p.co === 'Japan' ? 1 : 2) && plans(S, p, s, d, eff, feeSpace).length) out.push(d); /* Japón: máx. 1 Elevación sobre una Base (altura máx. 2) */
    if (p.co === 'Japan') { /* Elevación directa en un hueco vacío: solo Japón (apéndice Far Companies); el texto de Adler solo fija el coste de la Base */
      const mine = new Set(Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.basin));
      for (const d of Object.values(S.map.dams)) if (d.owner === null && !mine.has(d.basin) && plans(S, p, s, d, eff, feeSpace).length) out.push(d);
    }
  } else if (s === 'cond') {
    for (const c of Object.values(S.map.cond)) if (c.owner === null && plans(S, p, s, c, eff, feeSpace).length) out.push(c);
  } else if (s === 'bld') {
    for (const l of RULES.bldLocs(S, p)) if (plans(S, p, s, l, eff, feeSpace).length) out.push(l);
  } else {
    const mine = new Set(Object.values(S.map.phs).filter(d => d.owner === p.i).map(d => d.basin));
    for (const d of Object.values(S.map.phs)) if (d.owner === null && !mine.has(d.basin) && plans(S, p, s, d, eff, feeSpace).length) out.push(d);
  }
  return out;
}
HANDLE.turn = (S, pd, o) => {
  const p = S.P[pd.pl];
  if (o.arch) { p.archUsed = true; S.extra = p.i; }
  if (o.a === 'build') return startBuild(S, p, o);
  if (o.a === 'mg') return startMg(S, p, o);
  if (o.a === 'sek') { p.eng--; if (p.sekN >= 1) p.credits -= 3; p.sekN++; p.copied = o.off; S.q.push({ t: 'turn' }); return; }
  if (RULES.turnHandle && RULES.turnHandle(S, p, o)) return;
  throw new Error('acción desconocida');
};
function startBuild(S, p, o) {
  const feeOf = (k) => (!noEngTech(k.eff) && p.cb === 3 && !o.free && !o.gen) ? 3 : 0;
  if (p.co === 'Brazil' && (o.s === 'base' || o.s === 'elev' || o.s === 'cond') && !(p.bzSel && p.bzSel[o.s] !== undefined)) {
    // Brasil: orden de construcción libre — se elige la columna (coste adicional e ingreso según columna)
    const tk0 = techKinds(S, p).find(k => k.ix === o.ix && (o.copySeg < 0 ? !k.copy : k.seg === o.copySeg));
    const fs0 = feeOf(tk0);
    const cands = []; p.bzSel = p.bzSel || {};
    for (const c of bzFree(p, o.s)) { p.bzSel[o.s] = c; if (locsFor0(S, p, o.s, tk0, fs0).filter(l => !o.areas || o.areas.includes(basinArea(l.basin || l.from))).length) cands.push(c); }
    delete p.bzSel[o.s];
    if (!cands.length) throw new Error('Brasil: sin columna construible');
    if (cands.length > 1) { ask(S, p.i, 'bzcol', cands.map(c => { const ex = brazilExtra(c); return { col: c, txt: 'Columna ' + (c + 1) + (ex.E || ex.M ? ' (pérdida permanente: ' + (ex.E ? ex.E + ' excavadora ' : '') + (ex.M ? ex.M + ' hormigonera' : '') + ')' : '') }; }), { o }); return; }
    p.bzSel[o.s] = cands[0];
  }
  const tk = techKinds(S, p).find(k => k.ix === o.ix && (o.copySeg < 0 ? !k.copy : k.seg === o.copySeg));
  const feeSpace = feeOf(tk);
  const locs = locsFor(S, p, o.s, tk, feeSpace).filter(l => !o.areas || o.areas.includes(basinArea(l.basin || l.from)));
  const opts = locs.map(l => ({ loc: l.id, txt: o.s === 'bld' ? l.txt : o.s === 'cond' ? 'Conducto ' + l.id + ' (valor ' + l.v + ')' : (SNAME[o.s] + ' en ' + l.id + (l.red ? ' (rojo)' : '')) }));
  ask(S, p.i, 'bloc', opts, { o, feeSpace });
}
HANDLE.bzcol = (S, pd, ch) => { const p = S.P[pd.pl]; p.bzSel = p.bzSel || {}; p.bzSel[pd.o.s] = ch.col; startBuild(S, p, pd.o); };
HANDLE.bloc = (S, pd, ch) => {
  const p = S.P[pd.pl], o = pd.o;
  const tk = techKinds(S, p).find(k => k.ix === o.ix && (o.copySeg < 0 ? !k.copy : k.seg === o.copySeg));
  const loc = getLoc(S, o.s, ch.loc);
  const pl = plans(S, p, o.s, loc, tk.eff, pd.feeSpace);
  const opts = pl.map(x => ({ plan: x, txt: 'Pagar ' + x.exc + ' exc, ' + x.mix + ' horm, ' + x.cr + ' créditos' }));
  const info = { o, loc: ch.loc, feeSpace: pd.feeSpace };
  if (opts.length === 1) { HANDLE.bpay(S, { pl: pd.pl, info }, opts[0]); return; }
  ask(S, pd.pl, 'bpay', opts, { info });
};
HANDLE.bpay = (S, pd, ch) => {
  const p = S.P[pd.pl], info = pd.info, o = info.o, plan = ch.plan;
  const tk = techKinds(S, p).find(k => k.ix === o.ix && (o.copySeg < 0 ? !k.copy : k.seg === o.copySeg));
  const eff = tk.eff, s = o.s;
  const noEng = noEngTech(eff) || o.free;
  if (!noEng && o.gen) { p.eng -= (p.copied === 'gennaro' ? 1 : 2); p.genUsed = S.round; } else if (!noEng) { p.eng -= spaceEng[p.cb]; p.cb++; if (p.cb === 4) { /* 4º espacio: 3 créditos incluidos en plan.cr */ } }
  p.credits -= plan.cr;
  // tecnología a la rueda
  if (o.ix >= 0) { const tech = p.techs.splice(o.ix, 1)[0]; p.wheel[0].tech = tech; }
  const noMach = eff.id === 'bf97fa' && s === 'base';
  { const xe = plan.xe || 0, xm2 = plan.xm2 || 0; p.exc -= plan.exc - xe; p.mix -= plan.mix - xm2; p.xm = (p.xm || 0) - xe - xm2; p.wheel[0].exc += plan.exc - xe; p.wheel[0].mix += plan.mix - xm2; p.wheel[0].xm = (p.wheel[0].xm || 0) + xe + xm2; }
  if (p.brPaid) p.brPaid = false; else if (p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond')) { const ex = brazilExtra(bzIdx(p, s)); const w = p.wheel[0]; w.exc = Math.max(0, w.exc - ex.E); w.mix = Math.max(0, w.mix - ex.M); p.brPaid = true; } // reglamento Far Companies: se devuelven a la reserva (pérdida permanente) ANTES de girar la rueda
  rotateWheel(S, p, 1);
  const loc = getLoc(S, s, info.loc);
  log(S, p.co + ' construye ' + SNAME[s] + ' en ' + loc.id);
  if (!o.free) S.q.push({ t: 'endturn', pl: p.i });
  S.q.push({ t: 'techfx', pl: p.i, eff: eff.id, s, loc: loc.id });
  placePiece(S, p, s, loc);
};
function placePiece(S, p, s, loc) {
  if (s === 'bld') { p.built.bld = (p.built.bld || 0) + 1; RULES.placeBld(S, p, loc); return; }
  if (s === 'base') { loc.owner = p.i; loc.elev = 0; loc.water = 0; }
  else if (s === 'elev') { if (loc.owner === null) { loc.owner = p.i; loc.elev = 0; loc.water = 0; loc.jonly = true; p.jon = (p.jon || 0) + 1; } else loc.elev++; }
  else if (s === 'cond') { loc.owner = p.i; }
  else loc.owner = p.i;
  if (p.brPaid) p.brPaid = false; else if (p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond')) { const ex = brazilExtra(bzIdx(p, s)); const w = p.wheel[0]; if (w) { w.exc = Math.max(0, w.exc - ex.E); w.mix = Math.max(0, w.mix - ex.M); } }
  let col = p.built[s];
  if (p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond')) {
    p.bz = p.bz || { base: [], elev: [], cond: [] };
    col = bzIdx(p, s); if (p.bz[s][col]) col = bzFree(p, s)[0];
    p.bz[s][col] = true; if (p.bzSel) delete p.bzSel[s];
  }
  p.built[s]++;
  const inc = (DATA.companies[p.co][s] || {})[String(col)];
  if (inc) incTasks(S, p, [inc]);
  if (RULES.placed) RULES.placed(S, p, s, loc);
}
/* efectos especiales de tecnologías avanzadas */
TASK.techfx = (S, t) => {
  const p = S.P[t.pl], id = t.eff; if (!id) return;
  { const ad = DATA.adv.find(x => x.id === id); if (inform(S, t, t.pl, 'Efecto de tecnología avanzada: ' + (ad ? ad.text.replace(/\s*\/\s*\/?\s*/g, ' ') : id))) return; }
  const loc = getLoc(S, t.s, t.loc);
  switch (id) {
    case '27bbfd': rotateWheel(S, p, p.built.elev - (p.jon || 0)); break; // FAQ Japón: las elevaciones sin base no cuentan
    case '5f585f': for (const d of Object.values(S.map.dams)) if (d.owner === p.i && d.water === 0) d.water = 1; break;
    case 'abea08': p.credits += 2 * loc.v; break;
    case '59fb2d': S.q.push({ t: 'ctr', pl: p.i, E: p.built.base }); addEnergy(S, p, p.built.base, true); break;
    case 'f2c498': loc.water = damCap(S, loc); break;
    case 'd96674': S.q.push({ t: 'prod', pl: p.i, bonus: 2, noCost: true }); break;
    case '554898': p.vp += 3 * p.advN; break;
    case 'ab9588': p.vp += 3 * Object.values(S.map.dams).filter(d => d.owner === p.i && d.elev >= 1).length; break;
    case 'febab3': S.q.push({ t: 'ctr', pl: p.i, E: 2 * loc.v }); addEnergy(S, p, 2 * loc.v, true); break;
    case '967a21': p.vp += 3 * p.built.ph; break;
    default: if (RULES.techfx) RULES.techfx(S, p, id, t, loc);
  }
};
// construir gratis (contratos)
TASK.freebuild = (S, t) => {
  const p = S.P[t.pl], s = t.s, note = t.note || '';
  const vmax = (note.match(/value (\d+) or less/) || [])[1];
  const areas = /Plains or Hills/.test(note) ? ['P', 'H', 'B'] : /Plains/.test(note) ? ['P', 'B'] : null;
  const freeRed = /except red/.test(note);
  const eff = { id: '', type: 'W', adv: false };
  const opts = [];
  const mk = (l, txt) => {
    if (l.blocked) return;
    const gc = RULES.freeGeo ? RULES.freeGeo(S, p, s, l) : null;
    if (gc) { const redc = (l.red && (s === 'base' || s === 'ph' || (s === 'elev' && l.owner === null && p.co === 'Japan'))) ? 3 : 0; if (!gc.ok || gc.cr + redc > p.credits) return; txt += gc.txt ? ' [' + gc.txt + ']' : ''; }
    opts.push({ loc: l.id, txt });
  };
  if (s === 'base') { const mine = new Set(Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.basin)); for (const d of Object.values(S.map.dams)) if (d.owner === null && !mine.has(d.basin) && (!areas || areas.includes(basinArea(d.basin))) && (!d.red || !freeRed || true) && (3 * (d.red ? 1 : 0)) <= p.credits) mk(d, 'Base en ' + d.id); }
  else if (s === 'elev') { for (const d of Object.values(S.map.dams)) if (d.owner === p.i && !d.jonly && !d.bridge && d.elev < (p.co === 'Japan' ? 1 : 2) && (!areas || areas.includes(basinArea(d.basin)))) mk(d, 'Elevación en ' + d.id);
    if (p.co === 'Japan') { const mine = new Set(Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.basin)); for (const d of Object.values(S.map.dams)) if (d.owner === null && !mine.has(d.basin) && (!areas || areas.includes(basinArea(d.basin)))) mk(d, 'Elevación sin Base en ' + d.id); } }
  else if (s === 'cond') { for (const c of Object.values(S.map.cond)) if (c.owner === null && (!vmax || c.v + (RULES.condBonus ? RULES.condBonus(S, c) : 0) <= +vmax)) mk(c, 'Conducto ' + c.id + ' (' + c.v + ')'); }
  else { const mine = new Set(Object.values(S.map.phs).filter(d => d.owner === p.i).map(d => d.basin)); for (const d of Object.values(S.map.phs)) if (d.owner === null && !mine.has(d.basin) && (!areas || areas.includes(basinArea(d.basin))) && (d.red ? 3 : 0) <= p.credits) mk(d, 'Central en ' + d.id); }
  if (p.built[s] >= (s === 'ph' ? 4 : 5) || !opts.length) return; // no se puede: se pierde
  if (p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond') && !(p.bzSel && p.bzSel[s] !== undefined)) {
    // Brasil: columna libre; el coste adicional de maquinaria (3ª/4ª/5ª) se paga también en construcciones gratuitas y no se puede evitar
    const cands = bzFree(p, s).filter(c => bzCanPay(p, brazilExtra(c)));
    if (!cands.length) return;
    p.bzSel = p.bzSel || {};
    if (cands.length > 1) { ask(S, t.pl, 'bzfcol', cands.map(c => { const ex = brazilExtra(c); return { col: c, txt: 'Columna ' + (c + 1) + (ex.E || ex.M ? ' (pérdida permanente: ' + (ex.E ? ex.E + ' excavadora ' : '') + (ex.M ? ex.M + ' hormigonera' : '') + ')' : '') }; }), { t }); return; }
    p.bzSel[s] = cands[0];
  }
  /* El texto impreso ("obtienes la recompensa", "Place ... for free") no permite renunciar: la construcción gratis es obligatoria si hay ubicación legal. */
  ask(S, t.pl, 'freeloc', opts, { s });
};
HANDLE.bzfcol = (S, pd, ch) => { const p = S.P[pd.pl]; p.bzSel = p.bzSel || {}; p.bzSel[pd.t.s] = ch.col; S.q.push(pd.t); };
HANDLE.freeloc = (S, pd, o) => {
  if (o.skip) { const pp = S.P[pd.pl]; if (pp.bzSel) delete pp.bzSel[pd.s]; return; }
  const p = S.P[pd.pl], s = pd.s;
  const loc = s === 'cond' ? S.map.cond[o.loc] : (s === 'ph' ? S.map.phs[o.loc] : S.map.dams[o.loc]);
  if ((s === 'base' || s === 'ph') && loc.red) p.credits -= 3; // "gratis salvo costes rojos"
  if (RULES.freeGeo) { const gc = RULES.freeGeo(S, p, s, loc); if (gc && gc.ok) { p.credits -= gc.cr; p.exc -= gc.E; p.mix -= gc.M; p.wheel[0].exc += gc.E; p.wheel[0].mix += gc.M; p.eng -= gc.eng; } }
  if (o.skip === undefined && p.co === 'Brazil' && (s === 'base' || s === 'elev' || s === 'cond')) { bzPayReserve(p, brazilExtra(bzIdx(p, s))); p.brPaid = true; }
  placePiece(S, p, s, loc);
};

/* ---------- producción ---------- */
function xc(S, p, x) {
  const cs = (x.chain || [x.cond]).map(id => S.map.cond[id]);
  const g = RULES.prodGeo ? RULES.prodGeo(S, p, x) : null;
  return { gb: g ? g.gb : 0, noCtr: g ? g.noCtr : false, v: cs.reduce((a, c) => a + c.v + (RULES.condBonus ? RULES.condBonus(S, c) : 0), 0), foreign: cs.filter(c => c.owner !== p.i && c.owner >= 0).map(c => c.owner) };
}
function maxDrops(S, p, x) { const d = S.map.dams[x.dam], f = xc(S, p, x).foreign.length; return f ? Math.min(d.water, Math.floor(p.credits / f)) : d.water; }
function prodCandidates(S, p, excludePh) {
  const out = [];
  const jap = (p.co === 'Japan' || p.copiedJapan) && p.built.ph >= 3;
  for (const ph of Object.values(S.map.phs)) {
    if (ph.owner !== p.i || ph.id === excludePh) continue;
    for (const c of Object.values(S.map.cond)) if (c.to === ph.basin && c.owner !== null) {
      for (const d of damsOf(S, c.from)) if ((d.owner === p.i || d.owner === -1) && d.water > 0) out.push({ ph: ph.id, cond: c.id, dam: d.id });
    }
    if (jap) { // Sistemas conectados (Far Companies): cadena de 2 o más sistemas; las centrales y presas que conectan son propias; la presa del primer sistema, propia o neutral; conductos de cualquiera
      const sys = (basin, depth) => {
        const res = [];
        for (const c of Object.values(S.map.cond)) if (c.to === basin && c.owner !== null) {
          for (const d of damsOf(S, c.from)) {
            if ((d.owner === p.i || d.owner === -1) && d.water > 0) res.push({ dam: d.id, chain: [c.id] });
            if (d.owner === p.i && depth < 6 && Object.values(S.map.phs).some(up => up.owner === p.i && up.basin === d.basin)) { const up = { basin: d.basin }; // con varias centrales propias en la misma cuenca la cadena es la misma: se cuenta una sola vez
              const blocked = damsOf(S, up.basin).some(z => z.owner !== null && z.owner !== p.i && z.idx < d.idx /* cualquier otra presa (de jugador o neutral) en el espacio superior recoge el agua e impide la conexión */);
              if (blocked) continue;
              for (const s2 of sys(up.basin, depth + 1)) if (!s2.chain.includes(c.id)) res.push({ dam: s2.dam, chain: s2.chain.concat([c.id]) });
            }
          }
        }
        return res;
      };
      for (const s2 of sys(ph.basin, 0)) if (s2.chain.length >= 2) out.push({ ph: ph.id, cond: s2.chain[s2.chain.length - 1], dam: s2.dam, chain: s2.chain });
    }
  }
  return out;
}
function prodEnergy(S, p, n, c, bonus, noBonus) {
  let e = n * c.v;
  if (hasOff(S, p, 'fiesler') && e < 4) e = 4;
  if (!noBonus) e += bonus + phBonus(p) + (c.gb || 0);
  return e;
}
function canProduce(S, p, bonus, excludePh, noBonus) {
  return prodCandidates(S, p, excludePh).some(x => {
    const c = xc(S, p, x), maxn = maxDrops(S, p, x);
    for (let n = 1; n <= maxn; n++) if (prodEnergy(S, p, n, c, bonus, noBonus) >= 1) return true;
    return false;
  });
}
TASK.prod = (S, t) => {
  const p = S.P[t.pl];
  const cands = prodCandidates(S, p, t.excludePh);
  const opts = cands.filter(x => {
    const c = xc(S, p, x), maxn = maxDrops(S, p, x);
    for (let n = 1; n <= maxn; n++) if (prodEnergy(S, p, n, c, t.bonus, t.noBonus) >= 1) return true; return false;
  }).map(x => ({ x, txt: 'Producir: presa ' + x.dam + ' → ' + (x.chain ? 'sistemas conectados ' + x.chain.join('+') : 'conducto ' + x.cond) + ' → central ' + x.ph }));
  if (t.optional) opts.push({ skip: true, txt: 'No producir' });
  if (!opts.length) return;
  ask(S, t.pl, 'prodsel', opts, { t });
};
HANDLE.prodsel = (S, pd, o) => {
  if (o.skip) return;
  const p = S.P[pd.pl], t = pd.t, x = o.x;
  const c = xc(S, p, x), maxn = maxDrops(S, p, x);
  const opts = [];
  for (let n = 1; n <= maxn; n++) { const e = prodEnergy(S, p, n, c, t.bonus, t.noBonus); if (e >= 1) opts.push({ n, e, txt: n + ' gota(s) → ' + e + ' energía' }); }
  ask(S, pd.pl, 'prodn', opts, { t, x });
};
function prodAfter(S, p, t, x, n, e) {
  const after = [];
  if (p.co === 'Germany' && p.built.ph >= 3 && !t.second) after.push({ t: 'prod', pl: p.i, bonus: 0, noBonus: true, second: true, optional: true, excludePh: x.ph });
  if (p.co === 'Italy' && p.built.ph >= 3) after.push({ t: 'italy', pl: p.i });
  if (!xc(S, p, x).noCtr) after.push({ t: 'ctr', pl: p.i, E: e, fromProd: true, eBefore: p.eBefore });
  if (RULES.afterProd) RULES.afterProd(S, p, x, { n, e }, after);
  after.reverse().forEach(a => S.q.push(a));
  for (let k = 0; k < n; k++) flowDrop(S, S.map.phs[x.ph].basin, { skipPh: true });
}
HANDLE.prodn = (S, pd, o) => {
  const p = S.P[pd.pl], t = pd.t, x = pd.x;
  if (hasOff(S, p, 'octavius')) return octProd(S, pd, o);
  const d = S.map.dams[x.dam];
  d.water -= o.n;
  for (const ow of xc(S, p, x).foreign) { p.credits -= o.n; S.P[ow].credits += o.n; S.P[ow].vp += o.n; }
  p.eBefore = p.energy;
  addEnergy(S, p, o.e, true);
  log(S, p.co + ' produce ' + o.e);
  prodAfter(S, p, t, x, o.n, o.e);
};
/* Dr. Octavius: varias presas conectadas a una misma central; energía = suma (gotas × valor) y los modificadores una sola vez */
const dk = (x) => x.dam + '|' + (x.chain || [x.cond]).join('+');
function octProd(S, pd, o) {
  const p = S.P[pd.pl], t = pd.t, x = pd.x;
  const acc = pd.acc || { ph: x.ph, base: 0, drops: 0, first: x, used: [] };
  const d = S.map.dams[x.dam], c = xc(S, p, x);
  d.water -= o.n; acc.base += o.n * c.v; acc.drops += o.n; acc.used.push(dk(x));
  for (const ow of c.foreign) { p.credits -= o.n; S.P[ow].credits += o.n; S.P[ow].vp += o.n; }
  const more = prodCandidates(S, p, t.excludePh).filter(y => y.ph === acc.ph && !acc.used.includes(dk(y)) && S.map.dams[y.dam].water > 0 && maxDrops(S, p, y) > 0);
  if (more.length) { ask(S, pd.pl, 'octmore', more.map(y => ({ x: y, txt: 'Añadir presa ' + y.dam + ' → ' + (y.chain ? 'sistemas ' + y.chain.join('+') : 'conducto ' + y.cond) })).concat([{ done: true, txt: 'Terminar producción' }]), { t, acc }); return; }
  octFinish(S, pd.pl, t, acc);
}
HANDLE.octmore = (S, pd, o) => {
  if (o.done) { octFinish(S, pd.pl, pd.t, pd.acc); return; }
  const p = S.P[pd.pl], x = o.x, c = xc(S, p, x), maxn = maxDrops(S, p, x), opts = [];
  for (let n = 1; n <= maxn; n++) opts.push({ n, e: n * c.v, txt: n + ' gota(s) → ' + n * c.v + ' energía base' });
  ask(S, pd.pl, 'prodn', opts, { t: pd.t, x, acc: pd.acc });
};
function octFinish(S, pl, t, acc) {
  const p = S.P[pl], x = acc.first;
  let e = acc.base; /* Fiesler y Octavius no pueden coincidir (Sekibo es el único que copia y no es ninguno de los dos) */
  if (!t.noBonus) e += t.bonus + phBonus(p) + (xc(S, p, x).gb || 0);
  p.eBefore = p.energy;
  addEnergy(S, p, e, true); log(S, p.co + ' produce ' + e + ' (varias presas)');
  prodAfter(S, p, t, x, acc.drops, e);
}
TASK.italy = (S, t) => { addEnergy(S, S.P[t.pl], 3, false); };

/* ---------- contratos (cumplir) ---------- */
function needOf(S, p, c) { return Math.max(0, c.need - (p.co === 'France' && p.built.ph >= 3 ? 3 : 0)); }
TASK.ctr = (S, t) => {
  const p = S.P[t.pl]; const opts = [];
  for (const c of p.contracts) if (!c.done) { const cc = contractById(c.id); if (needOf(S, p, cc) <= t.E && (!t.color || cc.tier === t.color)) opts.push({ id: c.id, nat: false, txt: 'Cumplir contrato (' + cc.need + '): ' + cc.raw }); }
  if (!t.noNat) for (const id of S.nat) { const cc = contractById(id); if (needOf(S, p, cc) <= t.E) opts.push({ id, nat: true, txt: 'Contrato nacional (' + cc.need + '): ' + cc.raw }); }
  if (RULES.ctrDisp && (t.fromProd || t.prod)) for (const o of RULES.ctrDisp(S, p, t)) opts.push(o);   // Brasil (Far Companies): Negociación = contrato de la exhibición en lugar de uno propio/nacional
  if (!opts.length) return;
  opts.push({ skip: true, txt: 'No cumplir contrato' });
  ask(S, t.pl, 'ctr', opts, { E: t.E, fromProd: t.fromProd, prod: t.fromProd || t.prod, neg: t.neg, eBefore: t.eBefore });
};
HANDLE.ctr = (S, pd, o) => {
  if (o.skip) return; const p = S.P[pd.pl]; const cc = contractById(o.id);
  if (o.disp) { S.cup[o.k].splice(o.ix, 1); p.eng -= 1; p.contracts.push({ id: o.id, done: true }); }   // Negociación: 1 ingeniero a la Oficina de contratos
  else if (o.nat) { S.nat.splice(S.nat.indexOf(o.id), 1); p.contracts.push({ id: o.id, done: true }); }
  else p.contracts.find(c => c.id === o.id && !c.done).done = true;
  log(S, p.co + ' cumple contrato ' + cc.need);
  if (pd.fromProd && hasOff(S, p, 'franz') && pd.eBefore !== undefined) p.energy = pd.eBefore + Math.max(0, p.energy - pd.eBefore - cc.need);
  if (RULES.contractDone) RULES.contractDone(S, p, o.id);
  if (p.lucTemp) p.lucTemp = false;   // tras cumplir uno, el límite vuelve a 3
  if ((p.off === 'luciani' || (p.copied === 'luciani' && p.turbine)) && pd.E - needOf(S, p, cc) >= 1) S.q.push({ t: 'ctr', pl: p.i, E: pd.E - needOf(S, p, cc), prod: pd.prod, neg: pd.neg || !!o.disp });
  S.q.push({ t: 'fx', pl: p.i, list: cc.fx.map(f => Object.assign({}, f)), i: 0 });
};

/* ---------- acciones de gestión ---------- */
function mgmtOptions(S, p) {
  const out = [];
  for (const r of DATA.mgmt.rows) {
    if (rowBlocked(S, r)) continue;
    const st = S.mg[r.id];
    if (r.unlimited) { for (let n = 1; n <= p.eng; n++) out.push({ a: 'mg', row: r.id, side: 'B', n, txt: 'Banco: ' + n + ' ingenieros → ' + n + ' créditos' }); continue; }
    for (const side of ['L', 'R']) {
      const sp = r[side]; if (!sp || (st[side] !== null && !r.multi)) continue;
      const fee = sp.fee || 0; const act = r.act;
      const cost = fee + (act.cost || 0);
      if (sp.eng > p.eng || cost > p.credits) continue;
      if (!rowFeasible(S, p, r, cost)) continue;
      out.push({ a: 'mg', row: r.id, side, eng1: sp.eng === 1, txt: r.id + (side === 'L' ? ' izq' : ' der') + ' (' + sp.eng + ' ing)' });
    }
  }
  const PT = DATA.mgmt.patent;
  S.patent.forEach((id, ix) => { if (id && p.eng >= PT.eng && p.credits >= PT.cost) out.push({ a: 'mg', row: 'PAT', ix, side: 'P', txt: 'Oficina de patentes: ' + id }); });
  return out;
}
function rowFeasible(S, p, r, cost) {
  const a = r.act;
  if (RULES.rowFeasible && RULES.rowFeasible(S, p, r) === false) return false;
  if (a.type === 'produce') { const q = Object.assign({}, p, { credits: p.credits - cost }); return canProduce(S, q, a.bonus, null, false); }
  if (a.type === 'contract') return ['green', 'yellow', 'red'].some(k => S.cup[k].length);
  return true;
}
function startMg(S, p, o) {
  if (o.row === 'PAT') {
    const PT = DATA.mgmt.patent; p.eng -= PT.eng; p.credits -= PT.cost;
    const id = S.patent[o.ix]; S.patent[o.ix] = null;
    const a = advById(id); p.techs.push({ id, type: a.set === 'exp' ? 'D' : a.type === '' ? 'W' : a.type, adv: true }); p.advN++;
    S.q.push({ t: 'endturn', pl: p.i }); return;
  }
  const r = DATA.mgmt.rows.find(x => x.id === o.row), a = r.act;
  if (o.side === 'B') { p.eng -= o.n; p.credits += o.n; S.q.push({ t: 'endturn', pl: p.i }); return; }
  const sp = r[o.side]; p.eng -= sp.eng; if (!r.multi) S.mg[r.id][o.side] = p.i;
  p.credits -= (sp.fee || 0) + (a.cost || 0);
  S.q.push({ t: 'endturn', pl: p.i });
  switch (a.type) {
    case 'produce': p.turbine = true; S.q.push({ t: 'prod', pl: p.i, bonus: a.bonus }); break;
    case 'water': S.q.push({ t: 'wm', pl: p.i, left: a.drops, now: a.immediate, first: true }); break;
    case 'rotate': rotateWheel(S, p, a.n); break;
    case 'buy': p.exc += a.exc; p.mix += a.mix; break;
    case 'contract': S.q.push({ t: 'ctake', pl: p.i, left: a.take }); break;
    default: if (RULES.mgmt) RULES.mgmt(S, p, a, r, o); else throw new Error('mg ' + a.type);
  }
}
TASK.wm = (S, t) => {
  if (t.left <= 0) return;
  const opts = hsOpts(S, S.P[t.pl], t.now);
  if (!t.first && !t.now) opts.push({ skip: true, txt: 'No colocar más' });
  t.left--; t.first = false; S.q.push(t);
  ask(S, t.pl, 'hsdrop', opts, { now: t.now });
};
const _hd = HANDLE.hsdrop;
HANDLE.hsdrop = (S, pd, o) => {
  if (o.skip) { const top = S.q[S.q.length - 1]; if (top && top.t === 'wm') S.q.pop(); else if (o.fxskip && top && top.t === 'fx') { const f = top.list[top.i]; if (f) f.n = 0; } return; }
  _hd(S, pd, o);
};
TASK.ctake = (S, t) => {
  if (t.left <= 0) return;
  const opts = [];
  for (const k of ['green', 'yellow', 'red']) S.cup[k].forEach((id, ix) => opts.push({ k, ix, id, txt: 'Contrato ' + k + ' (' + contractById(id).need + '): ' + contractById(id).raw }));
  if (!opts.length) return;
  t.left--; S.q.push(t);
  ask(S, t.pl, 'ctake', opts, {});
};
HANDLE.ctake = (S, pd, o) => { const p = S.P[pd.pl]; S.cup[o.k].splice(o.ix, 1); p.contracts.push({ id: o.id, done: false }); };

/* ---------- puntuación / fin de ronda ---------- */
function sectionOf(e) { let s = -1; DATA.energy.sectionStart.forEach((v, i) => { if (e >= v) s = i; }); return s; }
function bonusValue(S, p, id) {
  const cnt = (s) => p.built[s];
  switch (id) {
    case 'e28fc9': return 5 * cnt('ph'); case 'effa8f': return 4 * cnt('cond'); case '8e7775': return 4 * cnt('elev'); case 'acfa85': return 4 * cnt('base');
    case '33990a': return 4 * p.advN; case '5ca726': return 2 * p.contracts.filter(c => c.done).length;
    default: return RULES.bonusValue ? RULES.bonusValue(S, p, id) : 0;
  }
}
TASK.scoring = (S, t) => {
  S.phase = 'scoring';
  if (inform(S, t, S.opts.humans[0], 'Puntuación de fin de ronda: se otorgan PV automáticamente según la energía producida y las condiciones de la ronda.')) return;
  const P = S.P;
  const act = P.filter(p => p.energy >= 1);
  if (act.length) {
    const mx = Math.max(...act.map(p => p.energy)); const first = act.filter(p => p.energy === mx);
    if (first.length > 1) { const v = Math.ceil((DATA.energy.first + DATA.energy.second) / first.length); first.forEach(p => { p.vp += v; }); }
    else { first[0].vp += DATA.energy.first; const rest = act.filter(p => p.energy < mx); if (rest.length) { const m2 = Math.max(...rest.map(p => p.energy)); const sec = rest.filter(p => p.energy === m2); sec.forEach(p => { p.vp += sec.length > 1 ? 1 : DATA.energy.second; }); } }
  }
  for (const p of P) { const pos = energyPos(p); p.credits += creditsFor(pos); if (pos === 0) p.vp += DATA.energy.vpAt0; }
  const bid = S.bonus[S.round - 1];
  for (const p of P) {
    if (p.energy < 6) continue;
    const behind = Math.max(0, (S.round - 1) - sectionOf(energyPos(p)));
    p.vp += Math.max(0, bonusValue(S, p, bid) - 4 * behind);
  }
  if (RULES.afterScoring) RULES.afterScoring(S);
  if (S.round >= 5) { S.q.push({ t: 'final' }); S.q.splice(0, S.q.length - 1); }
};
TASK.endround = (S, t) => {
  S.phase = 'endround';
  if (inform(S, t, S.opts.humans[0], 'Fin de ronda: se recalcula el orden de turno según la energía producida, se reinicia la energía y se repone el mercado de patentes.')) return;
  const prev = S.order.slice();
  const idx = (i) => prev.indexOf(i);
  const ord = S.P.map(p => p.i).sort((a, b) => S.P[a].energy - S.P[b].energy || idx(b) - idx(a));
  S.order = ord;
  for (const p of S.P) { p.energyLast = p.energy; p.energy = hasOff(S, { off: p.off, copied: null }, 'franz') ? (p.energy >= S.round * 6 ? S.round * 6 : p.energy) : 0; }
  S.patent = []; refillPatent(S);
  if (RULES.endround) RULES.endround(S);
  S.q.push({ t: 'newround' });
};
/* ---------- final ---------- */
function objValue(S, p, id) {
  const M = S.map;
  const pieces = []; // {basin, area, red, type}
  for (const d of Object.values(M.dams)) if (d.owner === p.i) { pieces.push({ b: d.basin, red: d.red, t: 'base' }); for (let k = 0; k < d.elev; k++) pieces.push({ b: d.basin, red: false, t: 'elev' }); }
  for (const c of Object.values(M.cond)) if (c.owner === p.i) pieces.push({ b: c.from, red: false, t: 'cond' });
  for (const h of Object.values(M.phs)) if (h.owner === p.i) pieces.push({ b: h.basin, red: h.red, t: 'ph' });
  const byB = {}; pieces.forEach(x => { byB[x.b] = (byB[x.b] || 0) + 1; });
  switch (id) {
    case 'fc3a6a': return Object.keys(byB).length;
    case '13aa5e': return Object.entries(byB).filter(([b, n]) => n >= 3 && DATA.map.basins[b].area !== 'B').length;
    case '9d40e5': case 'b9b2ee': {
      const r = { M: 0, H: 0, P: 0 }; pieces.forEach(x => { const a = DATA.map.basins[x.b].area; r[a === 'B' ? 'P' : a]++; });
      return id === '9d40e5' ? Math.max(r.M, r.H, r.P) : Math.min(r.M, r.H, r.P);
    }
    case '8f70b6': return pieces.filter(x => x.red && (x.t === 'base' || x.t === 'ph')).length;
    case 'b31f84': {
      let n = 0;
      for (const d of Object.values(M.dams)) if (d.owner === p.i) {
        const ok = Object.values(M.cond).some(c => c.owner === p.i && c.from === d.basin && Object.values(M.phs).some(h => h.owner === p.i && h.basin === c.to));
        if (ok) n++;
      }
      return n;
    }
    default: return RULES.objValue ? RULES.objValue(S, p, id) : 0;
  }
}
function rankPoints(vals, pts) { // vals: array of {i,v}; devuelve vp por i
  const res = {}; const arr = vals.filter(x => x.v > 0).sort((a, b) => b.v - a.v);
  let pos = 0;
  while (pos < arr.length) {
    let e = pos; while (e + 1 < arr.length && arr[e + 1].v === arr[pos].v) e++;
    let sum = 0; for (let k = pos; k <= e; k++) sum += pts[k] || 0;
    const each = Math.ceil(sum / (e - pos + 1));
    for (let k = pos; k <= e; k++) res[arr[k].i] = each;
    pos = e + 1;
  }
  return res;
}
TASK.final = (S) => {
  S.phase = 'final';
  const pts = DATA.energy.objectiveVP;
  const r = rankPoints(S.P.map(p => ({ i: p.i, v: objValue(S, p, S.objective) })), pts);
  for (const p of S.P) { p.vp += r[p.i] || 0; p.vp += Math.floor((p.credits + p.exc + p.mix + (p.xm || 0)) / 5); /* los comodines de maquinaria (Excamixers de Audia) de la reserva personal cuentan como recursos */ }
  for (const d of Object.values(S.map.dams)) if (d.owner !== null && d.owner >= 0) S.P[d.owner].vp += d.water;
  if (RULES.final) RULES.final(S);
  S.over = true;
  const best = [...S.P].sort((a, b) => b.vp - a.vp || b.energy - a.energy);
  S.winner = best[0].i;
};

/* ---------- API ---------- */
/* Excamixers (Elon Audia): comodines de maquinaria */
const canMach = (p, E, M) => Math.max(0, E - p.exc) + Math.max(0, M - p.mix) <= (p.xm || 0);
function payMach(p, E, M) { const xe = Math.max(0, E - p.exc), xm = Math.max(0, M - p.mix); p.exc -= E - xe; p.mix -= M - xm; p.xm = (p.xm || 0) - xe - xm; return { xe, xm }; }
const API = { xc, maxDrops, bzIdx, bzFree, bzCanPay, bzPayReserve, brazilExtra, canMach, payMach, needOf, freeBuildOptions, basinArea, startBuild, getLoc, limitOf, prodCandidates, prodEnergy, mgmtOptions, turnOptions, phBonus, energyPos, damsOf, newGame, choose, clone, run, RULES, DATA, TASK, HANDLE, ask, inform, flowDrop, rotateWheel, placePiece, addEnergy, hasOff, damCap, contractById, advById, objValue, rankPoints, hsOpts, plans, canProduce, log, rnd, shuffle, effOff, constructOptions };
if (typeof module !== 'undefined') module.exports = API; else root.Barrage = API;
})(typeof window !== 'undefined' ? window : globalThis);

})(M["core.js"],M["core.js"].exports,req,undefined);
M["exp_lee.js"]={exports:{}};(function(module,exports,require,window){/* Expansión Leeghwater: Obras Externas, Edificios Privados, Países Bajos, oficiales nuevos (Leslie, Margot, Luciani, Tommaso). */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE, DATA } = B;
const ask = B.ask;

const EXT = [
  { id: '28ccf9', tier: 'C', exc: 2, mix: 4, fx: [{ t: 'vp', n: 8 }, { t: 'rot', n: 3 }] },
  { id: '420a31', tier: 'C', exc: 6, mix: 0, fx: [{ t: 'vp', n: 5 }, { t: 'fulfill', max: 99 }] },
  { id: '11024c', tier: 'C', exc: 3, mix: 2, fx: [{ t: 'vp', n: 6 }, { t: 'now', n: 2 }] },
  { id: 'ae08e3', tier: 'C', exc: 5, mix: 0, fx: [{ t: 'vp', n: 6 }, { t: 'mix', n: 3 }] },
  { id: 'be3463', tier: 'C', exc: 0, mix: 5, fx: [{ t: 'vp', n: 10 }, { t: 'now', n: 1 }] },
  { id: '7cedc7', tier: 'A', exc: 1, mix: 0, fx: [{ t: 'c', n: 3 }, { t: 'fulfill', max: 4 }] },
  { id: '27321f', tier: 'A', exc: 1, mix: 1, fx: [{ t: 'c', n: 2 }, { t: 'build', s: 'powerhouse', note: 'for free (except red costs)' }] },
  { id: '1178c1', tier: 'A', exc: 0, mix: 1, fx: [{ t: 'c', n: 3 }, { t: 'rot', n: 2 }] },
  { id: '215486', tier: 'A', exc: 0, mix: 2, fx: [{ t: 'vp', n: 4 }, { t: 'build', s: 'base', note: 'in the Plains for free (except red costs)' }] },
  { id: 'add12e', tier: 'A', exc: 2, mix: 0, fx: [{ t: 'c', n: 4 }, { t: 'adv' }] },
  { id: '4a15be', tier: 'B', exc: 4, mix: 0, fx: [{ t: 'vp', n: 4 }, { t: 'hs', n: 2 }, { t: 'rot', n: 2 }] },
  { id: '592cb5', tier: 'B', exc: 0, mix: 4, fx: [{ t: 'vp', n: 2 }, { t: 'build', s: 'elevation' }, { t: 'build', s: 'elevation' }] },
  { id: '115eb4', tier: 'B', exc: 0, mix: 3, fx: [{ t: 'c', n: 3 }, { t: 'build', s: 'conduit', note: 'of value 4 or less for free' }, { t: 'vp', n: 3 }] },
  { id: 'a3664d', tier: 'B', exc: 2, mix: 1, fx: [{ t: 'c', n: 5 }, { t: 'prodE', n: 6 }] },
  { id: 'e042fa', tier: 'B', exc: 3, mix: 0, fx: [{ t: 'vp', n: 5 }, { t: 'e', n: 6 }] },
];
// Edificios privados oficiales (10): coste exc/mix, PV final, ingenieros izq/dcha, tasa (+3 créditos) en espacios derechos, coste en créditos de la acción
const PB = {
  '07d0d1': { name: 'Control Station', cE: 4, cM: 3, vp: 5, L: 2, R: 2, fee: 3, cost: 0, act: 'prod3' },
  '222292': { name: 'Energy Relay Field', cE: 4, cM: 1, vp: 4, L: 1, R: 1, fee: 3, cost: 1, act: 'relay' },
  '73746a': { name: 'Loan Agency', cE: 1, cM: 3, vp: 4, L: 1, R: 2, fee: 0, cost: 0, act: 'loan' },
  '4b314a': { name: 'Cofferdam', cE: 2, cM: 1, vp: 3, L: 1, R: 1, fee: 3, cost: 0, act: 'coffer' },
  'd42228': { name: 'Research Lab', cE: 2, cM: 2, vp: 4, L: 1, R: 1, fee: 3, cost: 0, act: 'lab' },
  'e22fdf': { name: 'Robot Factory', cE: 1, cM: 5, vp: 5, L: 2, R: 2, fee: 3, cost: 1, act: 'robot' },
  '410826': { name: 'Development Office', cE: 1, cM: 2, vp: 3, L: 1, R: 1, fee: 3, cost: 0, act: 'dev' },
  '509aef': { name: 'Customer Office', cE: 3, cM: 5, vp: 7, L: 2, R: 2, fee: 3, cost: 3, act: 'cust' },
  '31793f': { name: 'Wind Farm', cE: 6, cM: 2, vp: 5, L: 2, R: 2, fee: 3, cost: 2, act: 'wind' },
  '0cd053': { name: 'Financial Division', cE: 3, cM: 4, vp: 6, L: 1, R: 2, fee: 0, cost: 0, act: 'fin' },
};
const ROWMIN = [3, 3, 3, 4, 4]; // marca "3+" / "4" del espacio superior derecho (bloqueado si hay menos jugadores)

function hasOpt(S) { return S.opts.exp && S.opts.exp.lee; }
RULES.setups = RULES.setups || [];
RULES.setups.push((S) => {
  if (!hasOpt(S)) return;
  const by = (t) => B.shuffle(S, EXT.filter(e => e.tier === t && !e.only).map(e => e.id));
  S.ext = { A: by('A'), B: by('B'), C: by('C'), up: [] };
  refillExt(S, true);
  const ids = B.shuffle(S, Object.keys(PB).filter(k => !PB[k].only || PB[k].only === S.opts.map)).slice(0, 5);
  S.pb = ids.map((id, ix) => ({ id, ix, min: ROWMIN[ix], sp: [{ id: 'TL', red: false, owner: null }, { id: 'TR', red: false, owner: null, marked: true }, { id: 'BL', red: true, owner: null }, { id: 'BR', red: true, owner: null }], L: null, R: [] }));
});
B.EXT = EXT; B.PB = PB;
/* expansiones de mapa con Leeghwater: añade sus obras externas (1 por nivel), baraja cada pila y retira 1 al azar de cada una */
B.addExtSet = (S, ids) => {
  if (!hasOpt(S)) return;
  const all = [].concat(S.ext.A, S.ext.B, S.ext.C, S.ext.up.filter(Boolean), ids);
  for (const t of ['A', 'B', 'C']) { const l = B.shuffle(S, all.filter(id => EXT.find(e => e.id === id).tier === t)); l.pop(); S.ext[t] = l; }
  refillExt(S, true);
};
function refillExt(S, init) {
  S.ext.up = [];
  while (S.ext.up.length < 3) { const k = ['A', 'B', 'C'].find(x => S.ext[x].length); if (!k) break; S.ext.up.push(S.ext[k].pop()); }
}
const extById = (id) => EXT.find(e => e.id === id);
const EXTN = { vp: 'PV', c: 'créditos', exc: 'exc', mix: 'horm', now: 'gotas inmediatas', hs: 'gotas', rot: 'giros', e: 'energía', mach: 'maquinaria' };
function extRew(e) { return (e.fx || []).map(f => f.t === 'fulfill' ? 'cumplir contratos' : f.t === 'adv' ? 'tec. avanzada' : f.t === 'prodE' ? 'producir energía' : (f.n !== undefined ? f.n + ' ' : '') + (EXTN[f.t] || f.t)).join(' + '); }
RULES.newround = (S) => { if (!hasOpt(S)) return; for (const t of S.pb) { t.L = null; t.R = []; } };
RULES.endround = (S) => { if (hasOpt(S)) refillExt(S); };
RULES.makePlayer = (S, p) => {
  p.pbs = []; p.extDone = 0; p.pbUsed = {};
  if (!hasOpt(S)) return;
  if (p.off === 'leslie') p.techs.push({ id: 'leslie', type: 'L', adv: false });
  if (p.co === 'Netherlands') { /* tech básica Edificios ya añadida */ }
};

/* ---------- ubicaciones de Edificio ---------- */
RULES.bldLocs = (S, p) => {
  const out = [];
  if (!hasOpt(S)) return out;
  S.pb.forEach((t, ix) => {
    if (t.sp.some(s => s.owner === p.i)) return;
    for (const s of t.sp) {
      if (s.owner !== null) continue;
      if (s.marked && S.np < t.min) continue;
      const d = PB[t.id];
      out.push({ id: 'pb' + ix + '.' + s.id, ix, sp: s.id, cE: d.cE, cM: d.cM, red: s.red, txt: 'Edificio ' + d.name + (s.red ? ' (rojo +3)' : '') + ' [' + s.id + ']' });
    }
  });
  return out;
};
RULES.bldLoc = (S, id) => { const m = /^pb(\d+)\.(\w+)$/.exec(id); const ix = +m[1]; const d = PB[S.pb[ix].id]; const sp = S.pb[ix].sp.find(x => x.id === m[2]); return { id, ix, sp: m[2], cE: d.cE, cM: d.cM, red: sp.red }; };
RULES.placeBld = (S, p, loc) => {
  const t = S.pb[loc.ix]; t.sp.find(x => x.id === loc.sp).owner = p.i; p.pbs.push(loc.ix);
  B.log(S, p.co + ' construye edificio ' + PB[t.id].name);
};
// efectos de tecnologías avanzadas de Edificio
const _tf = RULES.techfx;
RULES.techfx = (S, p, id, t, loc) => {
  if (id === '742997') { // usar la acción del edificio sin ingenieros
    S.q.push({ t: 'pbact', pl: p.i, ix: loc.ix, free: true });
  } else if (id === '091955') { p.vp += PB[S.pb[loc.ix].id].vp; }
};

/* ---------- opciones de turno ---------- */
RULES.turnExtra = (S, p, o) => {
  if (!hasOpt(S)) return;
  // Obras externas
  S.ext.up.forEach((id, ix) => {
    if (!id || S.ext.taken && S.ext.taken[ix]) return;
    const e = extById(id);
    if (p.eng >= 2 && B.canMach(p, e.exc, e.mix)) o.push({ a: 'ew', ix, id, txt: 'Obra externa (' + e.exc + ' exc, ' + e.mix + ' horm → ' + extRew(e) + ')' });
    if (p.eng >= 2 && p.techs.some(t => t.id === 'leslie') && B.canMach(p, e.exc, e.mix)) o.push({ a: 'ew', ix, id, leslie: true, txt: 'Obra externa con la ficha de Leslie (maquinaria a la rueda): ' + e.exc + ' exc, ' + e.mix + ' horm → ' + extRew(e) });
  });
  // Edificios privados
  S.pb.forEach((t, ix) => {
    if (!p.pbs.includes(ix) || p.pbUsed[ix] === S.round) return;
    const d = PB[t.id];
    const side = t.L === null ? 'L' : (t.R.length < 3 ? 'R' : null); if (!side) return;
    const eng = side === 'L' ? d.L : d.R, fee = side === 'R' ? d.fee : 0;
    if (eng <= p.eng && fee + d.cost <= p.credits && pbFeasible(S, p, d, fee + d.cost)) o.push({ a: 'pb', ix, side, eng1: eng === 1, txt: d.name + (side === 'L' ? ' (izq)' : ' (dcha +' + fee + ')') });
  });
  // Margot Fouché
  // Sekibo copiando a Margot: acción especial de un Edificio privado activado colocando 1 ingeniero en el Banco, sin recibir créditos del Banco (apéndice 4 de Leeghwater)
  if (p.copied === 'margot' && p.off !== 'margot' && p.eng >= 1) p.pbs.forEach(ix => { const d = PB[S.pb[ix].id]; if (d.cost <= p.credits && pbFeasible(S, p, d, d.cost)) o.push({ a: 'margot', copy: true, ix, eng1: true, txt: 'Banco (Margot copiada): acción de ' + d.name }); });
  // Sekibo copiando a Leslie: Obra externa sin la loseta especial: la maquinaria va al segmento abierto de la rueda y se gira 1 segmento
  if (p.copied === 'leslie' && p.off !== 'leslie') S.ext.up.forEach((id, ix) => { if (!id || S.ext.taken && S.ext.taken[ix]) return; const e = extById(id); if (p.eng >= 2 && !p.wheel[0].tech && B.canMach(p, e.exc, e.mix)) o.push({ a: 'ew', ix, id, leslie: true, lcopy: true, txt: 'Obra externa (Leslie copiada: maquinaria a la rueda): ' + e.exc + ' exc, ' + e.mix + ' horm → ' + extRew(e) }); });
  if (p.off === 'margot' && !p.margotUsed && p.eng >= 1) p.pbs.forEach(ix => { const d = PB[S.pb[ix].id]; if (d.cost <= p.credits && pbFeasible(S, p, d, d.cost)) o.push({ a: 'margot', ix, eng1: true, txt: 'Margot: acción de ' + d.name }); });
};
function pbFeasible(S, p, d, cost) {
  const cr = p.credits - cost;
  switch (d.act) {
    case 'prod3': return B.canProduce(S, Object.assign({}, p, { credits: cr }), 3, null, false);
    case 'coffer': return Object.values(S.map.dams).some(x => x.owner !== null && (x.owner === -1 || x.owner === p.i) && x.water < B.damCap(S, x));
    case 'lab': return p.wheel.some(w => Math.floor((w.exc + w.mix) / 2) > 0);
    case 'dev': return p.wheel.some(w => w.tech);
    case 'cust': return p.contracts.some(c => !c.done);
    case 'loan': return S.ext.up.some((id, ix) => id && cr >= 2 * (extById(id).exc + extById(id).mix));
    default: return RULES.pbFeasible ? RULES.pbFeasible(S, p, d, cr) : true;
  }
}
const _th = RULES.turnHandle;
RULES.turnHandle = (S, p, o) => {
  if (o.a === 'ew') { doExt(S, p, o); return true; }
  if (o.a === 'pb') {
    const t = S.pb[o.ix], d = PB[t.id];
    if (o.side === 'L') { t.L = p.i; p.eng -= d.L; } else { t.R.push(p.i); p.eng -= d.R; p.credits -= d.fee; }
    p.pbUsed[o.ix] = S.round; S.q.push({ t: 'endturn', pl: p.i }); S.q.push({ t: 'pbact', pl: p.i, ix: o.ix }); return true;
  }
  if (o.a === 'margot') { p.eng -= 1; if (!o.copy) p.margotUsed = true; S.q.push({ t: 'endturn', pl: p.i }); S.q.push({ t: 'pbact', pl: p.i, ix: o.ix }); return true; }
  return false;
};
function doExt(S, p, o) {
  const e = extById(o.id); p.eng -= 2;
  S.ext.up[o.ix] = null;
  p.extDone++; p.extMach = (p.extMach || 0) + e.exc + e.mix;
  if (o.leslie) {
    const i = p.techs.findIndex(t => t.id === 'leslie'); const tech = o.lcopy ? null : p.techs.splice(i, 1)[0];
    p.wheel[0].tech = tech; { const r = B.payMach(p, e.exc, e.mix); p.wheel[0].exc += e.exc - r.xe; p.wheel[0].mix += e.mix - r.xm; p.wheel[0].xm = (p.wheel[0].xm || 0) + r.xe + r.xm; } B.rotateWheel(S, p, 1);
  } else { B.payMach(p, e.exc, e.mix); }
  S.q.push({ t: 'endturn', pl: p.i });
  S.q.push({ t: 'fx', pl: p.i, list: e.fx.map(f => Object.assign({}, f)), i: 0 });
}
/* ---------- acciones de edificios ---------- */
TASK.pbact = (S, t) => {
  const p = S.P[t.pl], d = PB[S.pb[t.ix].id];
  if (!t.free) { /* costes ya pagados salvo el coste de acción, se paga aquí */ }
  else if (p.credits < d.cost || !pbFeasible(S, p, d, d.cost)) { B.log(S, p.co + ' no puede usar la acción gratuita de ' + d.name + ' (no puede pagar su coste)'); return; }
  const pay = (n) => { p.credits -= n; };
  switch (d.act) {
    case 'prod3': pay(d.cost); S.q.push({ t: 'prod', pl: p.i, bonus: 3 }); break;
    case 'relay': pay(d.cost); B.addEnergy(S, p, 4, false); break;
    case 'loan': S.q.push({ t: 'loan', pl: p.i }); break;
    case 'coffer': {
      const opts = Object.values(S.map.dams).filter(x => x.owner !== null && (x.owner === -1 || x.owner === p.i) && x.water < B.damCap(S, x)).map(x => ({ dam: x.id, txt: 'Gota en presa ' + x.id }));
      if (opts.length) ask(S, p.i, 'cofferdam', opts); break;
    }
    case 'lab': S.q.push({ t: 'lab', pl: p.i }); break;
    case 'robot': pay(d.cost); S.q.push({ t: 'fx', pl: p.i, list: [{ t: 'mach', n: 2 }], i: 0 }); break;
    case 'dev': {
      const opts = []; p.wheel.forEach((w, seg) => { if (w.tech) opts.push({ seg, txt: 'Devolver ficha ' + w.tech.id }); });
      if (opts.length) ask(S, p.i, 'devoffice', opts); break;
    }
    case 'cust': pay(d.cost); S.q.push({ t: 'fx', pl: p.i, list: [{ t: 'fulfill', max: 99 }], i: 0 }); break;
    case 'wind': pay(d.cost); S.q.push({ t: 'fx', pl: p.i, list: [{ t: 'prodE', n: 5 }], i: 0 }); break;
    case 'fin': p.credits += 5; break;
  }
};
HANDLE.cofferdam = (S, pd, o) => { S.map.dams[o.dam].water++; };
HANDLE.devoffice = (S, pd, o) => { const p = S.P[pd.pl]; const w = p.wheel[o.seg]; p.techs.push(w.tech); w.tech = null; };
TASK.lab = (S, t) => {
  const p = S.P[t.pl]; const opts = [];
  p.wheel.forEach((w, seg) => { const n = Math.floor((w.exc + w.mix) / 2); if (n > 0) opts.push({ seg, n, txt: 'Segmento ' + seg + ': recuperar ' + n }); });
  if (opts.length) ask(S, t.pl, 'labseg', opts);
};
HANDLE.labseg = (S, pd, o) => { S.q.push({ t: 'labtake', pl: pd.pl, seg: o.seg, left: o.n }); };
TASK.labtake = (S, t) => {
  if (t.left <= 0) return; const p = S.P[t.pl], w = p.wheel[t.seg];
  const opts = []; if (w.exc > 0) opts.push({ m: 'exc', txt: 'Excavadora' }); if (w.mix > 0) opts.push({ m: 'mix', txt: 'Hormigonera' });
  if (!opts.length) return; t.left--; S.q.push(t); ask(S, t.pl, 'labm', opts, { seg: t.seg });
};
HANDLE.labm = (S, pd, o) => { const p = S.P[pd.pl]; p.wheel[pd.seg][o.m]--; p[o.m]++; };
TASK.loan = (S, t) => {
  const p = S.P[t.pl]; const opts = [];
  S.ext.up.forEach((id, ix) => { if (!id) return; const e = extById(id); const c = 2 * (e.exc + e.mix); if (p.credits >= c) opts.push({ ix, id, c, txt: 'Obra externa pagando ' + c + ' créditos (' + e.exc + ' exc, ' + e.mix + ' horm → ' + extRew(e) + ')' }); });
  if (opts.length) ask(S, t.pl, 'loan', opts);
};
HANDLE.loan = (S, pd, o) => { const p = S.P[pd.pl]; p.credits -= o.c; S.ext.up[o.ix] = null; p.extDone++; S.q.push({ t: 'fx', pl: p.i, list: extById(o.id).fx.map(f => Object.assign({}, f)), i: 0 }); };

/* ---------- efectos nuevos para fx ---------- */
RULES.fx = (S, t, f) => {
  if (f.t === 'fulfill') { t.i++; S.q.push(t); S.q.push({ t: 'fulfill', pl: t.pl, max: f.max }); return true; }
  if (f.t === 'adv') { t.i++; S.q.push(t); S.q.push({ t: 'advfree', pl: t.pl }); return true; }
  if (f.t === 'prodE') { t.i++; S.q.push(t); S.q.push({ t: 'prodE', pl: t.pl, n: f.n }); return true; }
  return false;
};
TASK.fulfill = (S, t) => {
  const p = S.P[t.pl]; const opts = [];
  for (const c of p.contracts) if (!c.done) { const cc = B.contractById(c.id); if (cc.need <= t.max) opts.push({ id: c.id, txt: 'Cumplir sin energía (' + cc.need + '): ' + cc.raw }); }
  if (!opts.length) return; /* obligatorio: el texto impreso no permite renunciar a la recompensa */
  ask(S, t.pl, 'fulfill', opts);
};
HANDLE.fulfill = (S, pd, o) => { if (o.skip) return; const p = S.P[pd.pl]; p.contracts.find(c => c.id === o.id && !c.done).done = true; if (RULES.contractDone) RULES.contractDone(S, p, o.id); S.q.push({ t: 'fx', pl: p.i, list: B.contractById(o.id).fx.map(f => Object.assign({}, f)), i: 0 }); };
TASK.advfree = (S, t) => {
  const opts = []; S.patent.forEach((id, ix) => { if (id) opts.push({ ix, id, txt: 'Tecnología avanzada ' + id }); });
  if (!opts.length) return; /* obligatorio: «take ... for free» */ ask(S, t.pl, 'advfree', opts);
};
HANDLE.advfree = (S, pd, o) => { if (o.skip) return; const p = S.P[pd.pl]; const id = S.patent[o.ix]; S.patent[o.ix] = null; const a = B.advById(id); p.techs.push({ id, type: a.set === 'exp' ? 'D' : a.type === '' ? 'W' : a.type, adv: true }); p.advN++; };
TASK.prodE = (S, t) => { const p = S.P[t.pl]; B.addEnergy(S, p, t.n, true); S.q.push({ t: 'ctr', pl: t.pl, E: t.n }); };

/* ---------- Países Bajos ---------- */
RULES.afterProd = (S, p, x, o, after) => {
  if (p.co === 'Netherlands' && p.built.ph >= 3) after.unshift({ t: 'nether', pl: p.i, dam: x.dam });
};
TASK.nether = (S, t) => {
  const p = S.P[t.pl];
  const opts = Object.values(S.map.dams).filter(d => d.owner === p.i && d.id !== t.dam && d.water < B.damCap(S, d)).map(d => ({ dam: d.id, txt: 'Gota extra en ' + d.id }));
  if (!opts.length) return; opts.push({ skip: true, txt: 'No añadir' }); ask(S, t.pl, 'nether', opts);
};
HANDLE.nether = (S, pd, o) => { if (!o.skip) S.map.dams[o.dam].water++; };

/* ---------- puntuación ---------- */
const _bv = RULES.bonusValue;
RULES.bonusValue = (S, p, id) => { if (id === 'cee5e3') return 5 * p.extDone; if (id === '7a7746') return 4 * p.pbs.length; return 0; };
RULES.final = (S) => { if (!hasOpt(S)) return; for (const p of S.P) for (const ix of p.pbs) p.vp += PB[S.pb[ix].id].vp; };

if (typeof module !== 'undefined') module.exports = { EXT, PB };
})(typeof window !== 'undefined' ? window : globalThis);

})(M["exp_lee.js"],M["exp_lee.js"].exports,req,undefined);
M["exp_far.js"]={exports:{}};(function(module,exports,require,window){/* Far Companies: Brasil (Negociación). Japón: elevación sin base en core.js; Sistemas conectados pendiente. */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE } = B; const ask = B.ask;
// Ingresos del tablero de Brasil (imagen cb_f1cfa0; clave = columna 0..4). pay = créditos opcionales a pagar en cada cobro; hex dorado = créditos; hex rojo = coste
B.DATA.companies.Brazil = { color: 'brown', boardGuid: 'f1cfa0',
  base: { 0: { c: 1 }, 1: { vp: 1 }, 2: { pay: 1, rot: 1 }, 3: { now: 1 }, 4: { mach: 1, vp: 1 } },
  elev: { 0: { e: 1 }, 1: { pay: 2, rot: 1 }, 2: { c: 2 }, 3: { exc: 1 }, 4: { vp: 4 } },
  cond: { 0: { pay: 2, mach: 1 }, 1: { hs: 1 }, 2: { vp: 2 }, 3: { e: 2 }, 4: { c: 1, rot: 1 } } };
const prev = RULES.afterProd;
// Negociación (3.ª central): tras una producción, 1 ingeniero en la Oficina de contratos para cumplir un contrato de la exhibición EN LUGAR de uno propio o nacional
// (reglamento Far Companies); con Luciani puede incluirse como uno de los contratos de la misma producción (apéndice). Se ofrece como opción más de la decisión de contrato (kind 'ctr').
RULES.ctrDisp = (S, p, t) => {
  if (p.co !== 'Brazil' || p.built.ph < 3 || p.eng < 1 || t.neg) return [];
  const opts = [];
  for (const k of ['green', 'yellow', 'red']) S.cup[k].forEach((id, ix) => { const cc = B.contractById(id); if (B.needOf(S, p, cc) <= t.E) opts.push({ disp: true, k, ix, id, txt: 'Negociación (1 ingeniero): contrato ' + k + ' de la exhibición (' + cc.need + '): ' + cc.raw }); });
  return opts;
};
})(typeof window !== 'undefined' ? window : globalThis);

})(M["exp_far.js"],M["exp_far.js"].exports,req,undefined);
M["exp_geo.js"]={exports:{}};(function(module,exports,require,window){/* Factor Geológico: una loseta por cuenca (textos exactos del mod). */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, DATA } = B;
const T = {
  b46332: { s: 'base', cr: 3, ben: 'catch1c' },
  '1ff34d': { s: 'base', E: 2, ben: 'drop' },
  '71f7c9': { s: 'cond', eng: 2, ben: 'vp' },
  '54d26d': { s: 'cond', eq: true, ben: 'v1' },
  '33a5f6': { s: 'elev', M: 1, ben: 'c3' },
  '430d97': { s: 'elev', cr: 3, ben: 'edrop' },
  b1e6c0: { s: 'ph', mtn: true, ben: 'p4' },
  cad8fa: { s: 'ph', E: 2, mtn: true, ben: 'p2' },
};
const BLANK = 5;
const on = (S) => S.opts.exp && S.opts.exp.geo;
RULES.setups = RULES.setups || [];
RULES.setups.push((S) => {
  if (!on(S)) return;
  const ids = B.shuffle(S, Object.keys(T).concat(['_', '_', '_', '_', '_']));
  const basins = Object.keys(DATA.map.basins).filter(b => Object.values(S.map.dams).some(d => d.basin === b));
  /* Reglamento (Geological, preparación): «remove 3 empty Geological tiles if you are not playing with the 4-5 player Map» → 13 tiles solo en el mapa de 4-5 jugadores; en el resto 10 (8 con efecto + 2 vacías). */ let blanks = S.opts.map === '5p' ? 5 : 2; const deck = ids.filter(x => x !== '_' || blanks-- > 0 ? true : false);
  S.geo = {};
  basins.forEach((b, i) => { const id = deck[i]; if (!id || id === '_') return; if (T[id].mtn && DATA.map.basins[b].area === 'M') return; S.geo[b] = id; });
});
const geoOf = (S, b) => (S.geo && S.geo[b]) ? T[S.geo[b]] : null;
const basinOf = (S, s, loc) => s === 'cond' ? loc.from : loc.basin;
RULES.costExtra = (S, p, s, loc, v) => {
  if (!on(S) || s === 'bld' || S.noGeo === p.i) return;
  const g = geoOf(S, basinOf(S, s, loc)); if (!g || g.s !== s) return;
  if (g.eq) { v.length = 0; v.push({ E: loc.v, M: loc.v, A: 0 }); /* imagen de la loseta: «1 exc + 1 horm × valor del conducto» (el +1 de valor no afecta al coste del mod: «except for the cost») */ if (B.hasOff && B.hasOff(S, p, 'mcdowell')) v.push({ E: 0, M: loc.v + 1, A: 0 }); return; } // valor +1 (texto: McDowell 3→4 mixers)
  for (const x of v) { x.E += g.E || 0; x.M += g.M || 0; x.cr = (x.cr || 0) + (g.cr || 0); }
};
/* Costes de la loseta geológica también en construcciones gratuitas (efectos): maquinaria a la ficha abierta sin girar; ingenieros a la compañía */
RULES.freeGeo = (S, p, s, loc) => {
  if (!on(S) || s === 'bld' || S.noGeo === p.i) return null;
  const g = geoOf(S, basinOf(S, s, loc)); if (!g || g.s !== s) return null;
  let E = g.E || 0, M = g.M || 0; const cr = g.cr || 0, eng = g.eng || 0;
  if (g.eq) { E = loc.v; M = loc.v; }
  const ok = p.exc >= E && p.mix >= M && p.eng - eng >= 0 && p.credits >= cr;
  const parts = []; if (E) parts.push(E + ' exc'); if (M) parts.push(M + ' horm'); if (cr) parts.push(cr + ' créditos'); if (eng) parts.push(eng + ' ing.');
  return { ok, E, M, cr, eng, txt: parts.length ? 'coste geológico: ' + parts.join(', ') : '' };
};
RULES.extraEng = (S, p, s, loc) => { if (!on(S) || s === 'bld' || S.noGeo === p.i) return 0; const g = geoOf(S, basinOf(S, s, loc)); return g && g.s === s ? (g.eng || 0) : 0; };
RULES.condBonus = (S, c) => { if (!on(S)) return 0; const g = geoOf(S, c.from); return g && g.ben === 'v1' ? 1 : 0; };
RULES.prodGeo = (S, p, x) => {
  if (!on(S)) return null; const ph = S.map.phs[x.ph]; const g = geoOf(S, ph.basin);
  if (!g || g.s !== 'ph') return null; return { gb: g.ben === 'p4' ? 4 : 2, noCtr: g.ben === 'p4' };
};
const prevAfter = RULES.afterProd;
RULES.afterProd = (S, p, x, o, after) => {
  if (prevAfter) prevAfter(S, p, x, o, after);
  if (!on(S)) return;
  for (const id of (x.chain || [x.cond])) { const c = S.map.cond[id]; const g = geoOf(S, c.from); if (g && g.ben === 'vp' && c.owner >= 0) S.P[c.owner].vp += o.n; }
};
RULES.damCatch = (S, d) => { if (!on(S) || d.owner === null || d.owner < 0) return; const g = geoOf(S, d.basin); if (g && g.ben === 'catch1c') S.P[d.owner].credits += 1; };
RULES.placed = (S, p, s, loc) => {
  if (!on(S) || s === 'bld') return;
  const g = geoOf(S, basinOf(S, s, loc)); if (!g || g.s !== s) return;
  if (g.eng) p.eng = Math.max(0, p.eng - g.eng);
  if (g.ben === 'drop') S.q.push({ t: 'geodrop', pl: p.i, dam: loc.id }); /* «you can place a Water Drop»: opcional, decide el jugador */
  else if (g.ben === 'c3') p.credits += 3;
  else if (g.ben === 'edrop') { const n = loc.jonly ? 1 : Math.min(2, loc.elev); S.q.push({ t: 'fx', pl: p.i, list: [{ t: 'now', n }], i: 0 }); } /* icono de la loseta = «gota ↓» (colocar en cabeceras, fluye ya) × nº de elevaciones de la presa */
};
TASK.geodrop = (S, t) => {
  const d = S.map.dams[t.dam]; if (!d || d.owner !== t.pl || d.water >= B.damCap(S, d)) return;
  B.ask(S, t.pl, 'geodrop', [{ yes: true, txt: 'Colocar 1 gota en tu presa ' + d.id + ' (loseta geológica)' }, { skip: true, txt: 'No colocar la gota' }], { dam: d.id });
};
B.HANDLE.geodrop = (S, pd, o) => { if (!o.yes) return; const d = S.map.dams[pd.dam]; if (d && d.owner === pd.pl && d.water < B.damCap(S, d)) d.water++; };
TASK.flowhere = (S, t) => { B.flowDrop(S, t.basin, {}); };
RULES.incomeExtra = (S, p) => {
  if (!on(S)) return;
  for (const d of Object.values(S.map.dams)) if (d.owner === p.i && d.owner >= 0) { const g = geoOf(S, d.basin); if (g && g.ben === 'drop' && d.water < B.damCap(S, d)) S.q.push({ t: 'geodrop', pl: p.i, dam: d.id }); }
};

/* Angelo Alberti: coloca 1 ingeniero adicional (1 vez por ronda) para ignorar el coste extra/modificado de las losetas geológicas en esta construcción */
const prevTE = RULES.turnExtra;
RULES.turnExtra = (S, p, o) => {
  if (prevTE) prevTE(S, p, o);
  if (on(S) && B.hasOff(S, p, 'alberti') && p.albRound !== S.round && S.noGeo !== p.i && p.eng >= 2 && S.geo && Object.keys(S.geo).length)
    o.push({ a: 'alb', free: true, txt: 'Angelo Alberti: 1 ingeniero para ignorar el coste de las losetas geológicas al construir' });
};
const prevTH = RULES.turnHandle;
RULES.turnHandle = (S, p, o) => {
  if (o.a === 'alb') { p.eng -= 1; p.albRound = S.round; S.noGeo = p.i; B.log(S, p.co + ' (Alberti) ignora las losetas geológicas en esta construcción'); S.q.push({ t: 'turn' }); return true; }
  return prevTH ? prevTH(S, p, o) : false;
};
const baseEnd = TASK.endturn;
TASK.endturn = (S, t) => { S.noGeo = null; baseEnd(S, t); };
})(typeof window !== 'undefined' ? window : globalThis);

})(M["exp_geo.js"],M["exp_geo.js"].exports,req,undefined);
M["exp_duel.js"]={exports:{}};(function(module,exports,require,window){/* Barrage: Duel — mapa Duel (2 jugadores) y tablero Duel (3 pistas, fase de comprobación). */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE, DATA } = B; const ask = B.ask;
/* ---------- mapa Duel (leído de la imagen) ---------- */
const bs = (n) => Array.from({ length: n }, (_, i) => ({ red: i === 0 }));
const M = { areas: DATA.map.areas, basins: {}, headstreams: { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'H3' }, river: {}, conduits: {} };
for (const b of ['M1', 'M2', 'M3']) M.basins[b] = { area: 'M', bases: bs(2), ph: [] };
for (const b of ['H1', 'H2', 'H3', 'P1', 'P2']) M.basins[b] = { area: b[0], bases: bs(2), ph: bs(2) };
for (const b of ['B1', 'B2']) M.basins[b] = { area: 'B', bases: [], ph: bs(2) };
Object.assign(M.river, { M1: 'H1', M2: 'H2', M3: 'P2', H1: 'P1', H2: 'P1', H3: 'P2', P1: 'B1', P2: 'B2', B1: null, B2: null });
const C = (id, from, to, v) => { M.conduits[id] = { from, to, v }; };
C('M1L', 'M1', 'P1', 4); C('M1R', 'M1', 'H2', 2); C('M2L', 'M2', 'H1', 3); C('M2R', 'M2', 'P2', 5); C('M3L', 'M3', 'H2', 4); C('M3R', 'M3', 'H3', 3);
C('H1L', 'H1', 'B1', 5); C('H1R', 'H1', 'P1', 1); C('H2L', 'H2', 'H1', 3); C('H2R', 'H2', 'H3', 4); C('H3L', 'H3', 'P2', 2); C('H3R', 'H3', 'B2', 4);
C('P1L', 'P1', 'B1', 3); C('P1R', 'P1', 'B2', 1); C('P2L', 'P2', 'P1', 3); C('P2R', 'P2', 'B2', 2);
DATA.maps = DATA.maps || { base: DATA.map }; DATA.maps.duel = M;

/* ---------- preparación del mapa Duel ---------- */
const DAMAREAS = ['M1', 'M2', 'M3', 'H1', 'H2', 'H3', 'P1', 'P2'];
const PHAREAS = ['H1', 'H2', 'H3', 'P1', 'P2', 'B1', 'B2'];
RULES.duelNeutral = (S) => {
  const t = B.shuffle(S, [1, 2, 3, 4, 5, 6, 7, 8]);
  const nd = (n) => S.map.dams[DAMAREAS[n - 1] + '.1'];
  let d = nd(t[0]); d.owner = -1; d.elev = 0; d.water = 1;
  d = nd(t[1]); d.owner = -1; d.elev = 1; d.water = 1;
  // fichas de preparación: bloquean la construcción en su espacio (mod + reglamento actualizado)
  S.map.cond[DAMAREAS[t[2] - 1] + 'L'].blocked = true;
  S.map.cond[DAMAREAS[t[3] - 1] + 'R'].blocked = true;
  S.map.dams[DAMAREAS[t[4] - 1] + '.0'].blocked = true;
  S.map.dams[DAMAREAS[t[5] - 1] + '.1'].blocked = true;
  if (PHAREAS[t[6] - 1]) S.map.phs[PHAREAS[t[6] - 1] + '.p0'].blocked = true;
  if (PHAREAS[t[7] - 1]) S.map.phs[PHAREAS[t[7] - 1] + '.p1'].blocked = true;
};
/* ---------- tablero Duel ---------- */
const VP = [15, 9, 6, 4, 2, 1, 0, 1, 2, 4, 6, 9, 15]; // offset -6..+6
const AW1 = [
  { fx: [{ t: 'e', n: 2 }, { t: 'mix', n: 1 }], txt: 'Energía +2 y 1 Hormigonera' },
  { fx: [{ t: 'e', n: 4 }], txt: 'Energía +4' },
  { fx: [{ t: 'now', n: 2 }], txt: '2 gotas en cabeceras (fluyen ya)' },
  { fx: [{ t: 'rot', n: 2 }], txt: 'Girar rueda 2' },
  { fx: [{ t: 'vp', n: 3 }, { t: 'exc', n: 1 }], txt: '3 PV y 1 Excavadora' },
  { fx: [{ t: 'c', n: 5 }], txt: '5 créditos' },
  { fx: [{ t: 'c', n: 3 }, { t: 'rot', n: 1 }], txt: '3 créditos y girar rueda 1' },
  { fx: [{ t: 'exc', n: 1 }, { t: 'mix', n: 1 }], txt: '1 Excavadora y 1 Hormigonera' },
];
AW1[0].fx = [{ t: 'e', n: 2 }, { t: 'mix', n: 1 }];
B.duelAW = AW1;
const CONDS = [
  { id: 'cred', txt: 'Cada 3 créditos' }, { id: 'drops', txt: 'Cada gota en tus presas' }, { id: 'ctr', txt: 'Valor de contratos cumplidos esta ronda' },
  { id: 'en', txt: 'Cada 4 pasos de tu marcador de energía' }, { id: 'pairs', txt: 'Cada pareja Excavadora+Hormigonera fuera de la rueda' }, { id: 'ext', txt: 'Maquinaria gastada en obras externas esta ronda' },
];
const on = (S) => S.opts.duelBoard || S.opts.map === 'duel';
RULES.setups = RULES.setups || [];
RULES.setups.push((S) => {
  if (!on(S) || S.np !== 2) return;
  const lee = S.opts.exp && S.opts.exp.lee;
  const conds = B.shuffle(S, CONDS.filter(c => lee || c.id !== 'ext').map(c => c.id)).slice(0, 3);
  const a1 = B.shuffle(S, AW1.map((_, i) => i)).slice(0, 6);
  S.duel = { cond: conds, pos: [0, 0, 0], aw: [0, 1, 2].map(k => ({ '-3': a1[k * 2], '3': a1[k * 2 + 1], '-5': 'II', '5': 'II' })) };
});
const prev = RULES.contractDone;
RULES.contractDone = (S, p, id) => { if (prev) prev(S, p, id); const t = B.contractById(id).tier; p.ctrVal = (p.ctrVal || 0) + ({ national: 4, red: 3, yellow: 2 }[t] || 1); };
const prevNR = RULES.newround;
RULES.newround = (S) => { if (prevNR) prevNR(S); for (const p of S.P) { p.ctrVal = 0; p.extMach = 0; } };
function value(S, p, c) {
  switch (c) {
    case 'cred': return Math.floor(p.credits / 3);
    case 'drops': return Object.values(S.map.dams).filter(d => d.owner === p.i).reduce((a, d) => a + d.water, 0);
    case 'ctr': return p.ctrVal || 0;
    case 'en': return Math.floor(B.energyPos(p) / 4);
    case 'pairs': return Math.min(p.exc, p.mix);
    case 'ext': return p.extMach || 0;
  }
  /* c8 ignore next */
  return 0; // condición desconocida: no puntúa
}
TASK.check = (S, t) => {
  const i = t.i || 0; if (i >= 3) return;
  const c = S.duel.cond[i]; const v0 = value(S, S.P[0], c), v1 = value(S, S.P[1], c);
  S.q.push({ t: 'check', i: i + 1 });
  if (v0 === v1) { B.log(S, 'Duel pista ' + (i + 1) + ': empate (' + v0 + ')'); return; }
  const w = v0 > v1 ? 0 : 1, d = Math.abs(v0 - v1);
  S.q.push({ t: 'duelmove', pl: w, tr: i, n: d });
};
TASK.duelmove = (S, t) => {
  const dir = t.pl === 0 ? -1 : 1; const pos = S.duel.pos; const aw = S.duel.aw[t.tr];
  if (B.inform && B.inform(S, t, t.pl, 'Pista ' + (t.tr + 1) + ': avanzas ' + t.n + ' casilla(s) hacia tu lado')) return;
  for (let k = 0; k < t.n; k++) {
    const np = pos[t.tr] + dir; if (Math.abs(np) > 6) break; pos[t.tr] = np;
    const key = String(np); if (aw[key] !== undefined) {
      const a = aw[key]; delete aw[key];
      const fx = a === 'II' ? [{ t: 'vp', n: 7 }] : AW1[a].fx;
      S.q.push({ t: 'fx', pl: t.pl, list: fx.map(f => Object.assign({}, f)), i: 0 });
    }
  }
};
const prevFinal = RULES.final;
RULES.final = (S) => {
  if (prevFinal) prevFinal(S);
  if (!S.duel) return;
  S.duel.pos.forEach(p => { const o = Math.abs(p); const side = p < 0 ? 0 : p > 0 ? 1 : -1; if (side >= 0) S.P[side].vp += VP[6 + p]; });
};
})(typeof window !== 'undefined' ? window : globalThis);

})(M["exp_duel.js"],M["exp_duel.js"].exports,req,undefined);
M["exp_5p.js"]={exports:{}};(function(module,exports,require,window){/* Barrage: ampliación de 5 jugadores — mapa 4-5J (5M+4H+4P+3B), tablero de acciones extra, contratos 5p. */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE, DATA } = B; const ask = B.ask;
/* ---------- mapa 4-5 jugadores (leído de la imagen 255d7871) ---------- */
const bs = (...r) => r.map(x => ({ red: !!x }));
const M = { areas: DATA.map.areas, basins: {}, headstreams: { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'M4', HS5: 'M5' }, river: {}, conduits: {} };
for (let i = 1; i <= 5; i++) M.basins['M' + i] = { area: 'M', bases: bs(1, 0), ph: [] };
for (let i = 1; i <= 4; i++) M.basins['H' + i] = { area: 'H', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.P1 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0, 0) }; M.basins.P2 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.P3 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0, 0) }; M.basins.P4 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.B1 = { area: 'B', bases: [], ph: bs(1, 1, 0) }; M.basins.B2 = { area: 'B', bases: [], ph: bs(1, 0, 0) }; M.basins.B3 = { area: 'B', bases: [], ph: bs(1, 0, 0) };
Object.assign(M.river, { M1: 'H1', M2: 'H2', M3: 'H3', M4: 'P3', M5: 'H4', H1: 'P1', H2: 'P2', H3: 'P3', H4: 'P4', P1: 'B1', P2: 'B2', P3: 'B2', P4: 'B3', B1: null, B2: null, B3: null });
const C = (id, from, to, v) => { M.conduits[id] = { from, to, v }; };
C('M1L', 'M1', 'H1', 3); C('M1R', 'M1', 'P2', 5); C('M2L', 'M2', 'H2', 3); C('M2R', 'M2', 'P3', 5); C('M3L', 'M3', 'P1', 4); C('M3R', 'M3', 'H3', 2);
C('M4L', 'M4', 'H3', 3); C('M4R', 'M4', 'H4', 4); C('M5L', 'M5', 'H2', 5); C('M5R', 'M5', 'B3', 4);
C('H1L', 'H1', 'P1', 3); C('H1R', 'H1', 'P3', 4); C('H2L', 'H2', 'H1', 2); C('H2R', 'H2', 'B1', 5); C('H3L', 'H3', 'P1', 3); C('H3R', 'H3', 'H4', 2); C('H4L', 'H4', 'P3', 3); C('H4R', 'H4', 'P4', 4);
C('P1L', 'P1', 'B1', 3); C('P1R', 'P1', 'P2', 2); C('P2L', 'P2', 'B1', 1); C('P2R', 'P2', 'B3', 2); C('P3L', 'P3', 'B2', 3); C('P3R', 'P3', 'P4', 2); C('P4L', 'P4', 'B2', 3); C('P4R', 'P4', 'B3', 1);
DATA.maps = DATA.maps || { base: DATA.map }; DATA.maps['5p'] = M;

/* ---------- tablero de acciones extra (5J) ---------- */
const rows = DATA.mgmt.rows;
if (!rows.find(r => r.id === 'X5')) {
  rows.push({ id: 'X5', sec: 'extra5', only5: true, act: { type: 'combo5' }, L: { eng: 2 }, R: { eng: 3 } });
  rows.push({ id: 'T0b', sec: 'extra5', only5: true, act: { type: 'produce', bonus: 0 }, L: { eng: 2 }, R: { eng: 3, fee: 3 } });
}
RULES.mgmt = ((prev) => (S, p, a, r, o) => {
  if (a.type === 'combo5') { S.q.push({ t: 'x5', pl: p.i, step: 0 }); return; }
  if (prev) return prev(S, p, a, r, o); throw new Error('mg ' + a.type);
})(RULES.mgmt);
/* Espacios superiores del tablero extra: «elige UNA de las cuatro acciones ilustradas» (Taller, Tienda de maquinaria,
   Gestión del agua, Oficina de contratos) con los mismos efectos que los espacios de la izquierda del tablero principal
   (K1 girar 1 gratis; tienda del tablero extra: 3 créditos → 1 maquinaria a elegir; W1 1 gota inmediata; C1 1 contrato gratis). */
TASK.x5 = (S, t) => {
  const p = S.P[t.pl], o = [];
  o.push({ m: 'rot', txt: 'Taller: girar la rueda 1 segmento' });
  /* Tablero extra (imagen nativa del mod, objeto ae3d91): «3 créditos → 1 Maquinaria» (icono mixto: de cualquier tipo, a elegir) */
  if (p.credits >= 3) { o.push({ m: 'exc', c: 3, txt: 'Tienda: 1 excavadora por 3 créditos' }); o.push({ m: 'mix', c: 3, txt: 'Tienda: 1 hormigonera por 3 créditos' }); }
  o.push({ m: 'wat', txt: 'Agua: 1 gota que fluye de inmediato' });
  if (['green', 'yellow', 'red'].some(k => S.cup[k].length)) o.push({ m: 'ctr', txt: 'Contratos: tomar 1 contrato' });
  ask(S, t.pl, 'x5pick', o);
};
HANDLE.x5pick = (S, pd, o) => {
  const p = S.P[pd.pl];
  if (o.m === 'rot') B.rotateWheel(S, p, 1);
  else if (o.m === 'exc' || o.m === 'mix') { p.credits -= o.c; p[o.m]++; }
  else if (o.m === 'wat') S.q.push({ t: 'wm', pl: pd.pl, left: 1, now: true, first: true });
  else S.q.push({ t: 'ctake', pl: pd.pl, left: 1 });
};
})(typeof window !== 'undefined' ? window : globalThis);

})(M["exp_5p.js"],M["exp_5p.js"].exports,req,undefined);
M["exp_nile.js"]={exports:{}};(function(module,exports,require,window){/* Barrage: The Nile Affair — mapa del Nilo (2-4 jugadores), Irrigación (acción, losetas, puntuación), contratos/bonus/objetivo Nile. */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE, DATA } = B; const ask = B.ask;
/* ---------- mapa (leído de la imagen 2efd6437) ---------- */
const bs = (...r) => r.map(x => ({ red: !!x }));
const M = { areas: DATA.map.areas, basins: {}, headstreams: { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'M4' }, hsExtra: { HS2: 2 }, river: {}, conduits: {} };
for (let i = 1; i <= 4; i++) M.basins['M' + i] = { area: 'M', bases: bs(1, 0), ph: [] };
for (let i = 1; i <= 3; i++) M.basins['H' + i] = { area: 'H', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.P1 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0) }; M.basins.P2 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0, 0) }; M.basins.P3 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.B1 = { area: 'B', bases: [], ph: bs(1, 0, 0) }; M.basins.B2 = { area: 'B', bases: [], ph: bs(1, 1, 0, 1) };
Object.assign(M.river, { M1: 'H1', M2: 'H2', M3: 'H3', M4: 'H3', H1: 'P1', H2: 'P2', H3: 'P3', P1: 'B1', P2: 'B1', P3: 'B2', B1: null, B2: null });
const C = (id, from, to, v) => { M.conduits[id] = { from, to, v }; };
C('M1L', 'M1', 'P1', 3); C('M1R', 'M1', 'H2', 4); C('M2L', 'M2', 'H1', 2); C('M2R', 'M2', 'H3', 3); C('M3L', 'M3', 'P2', 4); C('M3R', 'M3', 'H2', 3); C('M4L', 'M4', 'H3', 3); C('M4R', 'M4', 'P3', 5);
C('H1L', 'H1', 'B1', 5); C('H1R', 'H1', 'P1', 4); C('H2L', 'H2', 'H1', 3); C('H2R', 'H2', 'P3', 2); C('H3L', 'H3', 'P2', 3); C('H3R', 'H3', 'B2', 4);
C('P1L', 'P1', 'B1', 3); C('P1R', 'P1', 'B2', 2); C('P2L', 'P2', 'P1', 2); C('P2R', 'P2', 'B2', 1); C('P3L', 'P3', 'B1', 1); C('P3R', 'P3', 'B2', 3);
DATA.maps = DATA.maps || { base: DATA.map }; DATA.maps.nile = M;
const hn = DATA.headstreams.nile; if (!hn.find(h => h.id === 'de91b3')) hn.push({ id: 'de91b3', w: [0, 0, 2, 2] });
const IRR = { M: ['M2', 'M3'], H: ['H1', 'H2'], P: ['P2', 'P3'] };
const ANAME = { M: 'Montañas', H: 'Colinas', P: 'Llanuras' };
const BUILD_AREAS = { P: ['P', 'B'], H: ['P', 'H', 'B'], M: ['M', 'H', 'P', 'B'] };
const on = (S) => S.opts.map === 'nile';
/* ---------- losetas de irrigación: [Llanuras, Colinas, Montañas] ---------- */
const PTS = { P: [1, 2, 1, 1, 1, 1, 1, 2], H: [1, 2, 2, 1, 1, 1, 1, 2], M: [1, 2, 2, 2, 1, 1, 1, 2] };
const TXT = (ty, k) => {
  const i = { P: 0, H: 1, M: 2 }[ty];
  return [
    ['Recibir 2 excavadoras', 'Recibir 1 excavadora y 1 hormigonera', 'Recibir 2 hormigoneras'][i],
    ['Recibir 3 créditos', 'Recibir 4 créditos', 'Recibir 5 créditos'][i],
    ['Colocar 2 gotas (fluyen de inmediato)', 'Colocar 2 gotas (fluyen de inmediato)', 'Colocar 3 gotas (fluyen de inmediato)'][i],
    ['Girar la rueda 1 segmento', 'Girar la rueda 2 segmentos', 'Girar la rueda 2 segmentos'][i],
    ['Cumplir un contrato de tu reserva de ≤4 energía (sin producir)', 'Cumplir un contrato de tu reserva de ≤6 energía (sin producir)', 'Cumplir un contrato de tu reserva de ≤8 energía (sin producir)'][i],
    ['Producción +0', 'Producción +1', 'Producción +2'][i],
    ['Construcción sin ingenieros (solo Llanuras)', 'Construcción sin ingenieros (Llanuras o Colinas)', 'Construcción sin ingenieros (Montañas, Colinas o Llanuras)'][i],
    ['Mover energía 3 (no sirve para contratos)', 'Mover energía 4 (no sirve para contratos)', 'Mover energía 5 (no sirve para contratos)'][i],
  ][k];
};
const tname = (ty, k) => ANAME[ty] + ' · ' + TXT(ty, k) + ' [' + PTS[ty][k] + ' pto riego]';
B.irrName = tname;
const ensure = (p) => { if (!p.irr) { p.irr = []; p.irrSc = []; p.irrBonus = 0; } return p; };
function setupNile(S) {
  if (!on(S)) return;
  S.irr = { areas: {}, sc: [1, 2, 3, 4, 5].map(r => ({ r, mal: r <= 2 ? -1 : r <= 4 ? -2 : 0 })), disc: [] };
  for (const a of ['M', 'H', 'P']) { const k = B.shuffle(S, [0, 1, 2, 3, 4, 5, 6, 7]); S.irr.areas[a] = { piles: [[k[0], k[1]], [k[2], k[3]], [k[4], k[5]], [k[6], k[7]]] }; }
  S.tser = 0;
}
RULES.setups = RULES.setups || []; RULES.setups.push(setupNile);
const vis = (S, a) => S.irr.areas[a].piles.map((pl, i) => pl.length ? { a, pile: i, k: pl[pl.length - 1] } : null).filter(Boolean);
const visibleVP = (S) => ['M', 'H', 'P'].reduce((n, a) => n + S.irr.areas[a].piles.filter(pl => !pl.length).length, 0);
function takeTile(S, p, a, pile) { ensure(p); const k = S.irr.areas[a].piles[pile].pop(); p.irr.push({ ty: a, k, on: true }); B.log(S, p.co + ' toma loseta de irrigación (' + ANAME[a] + ')'); }
/* ---------- filas de acción de riego ---------- */
const rows = DATA.mgmt.rows;
for (const a of ['M', 'H', 'P']) if (!rows.find(r => r.id === 'IR-' + a)) rows.push({ id: 'IR-' + a, sec: 'irrigation', onlyMap: 'nile', act: { type: 'irrig', area: a }, L: { eng: 1 }, R: { eng: 1, fee: 3 } });
const myDams = (S, p, a) => Object.values(S.map.dams).filter(d => d.owner === p.i && IRR[a].includes(d.basin) && d.water >= 1);
const prevFeas = RULES.rowFeasible;
RULES.rowFeasible = (S, p, r) => {
  if (r.act.type === 'irrig') { const a = r.act.area; return !!(S.irr && vis(S, a).length && myDams(S, p, a).length); }
  return prevFeas ? prevFeas(S, p, r) : true;
};
const prevMg = RULES.mgmt;
RULES.mgmt = (S, p, a, r, o) => { if (a.type === 'irrig') { S.q.push({ t: 'irr', pl: p.i, a: a.area }); return; } if (prevMg) return prevMg(S, p, a, r, o); throw new Error('mg ' + a.type); };
TASK.irr = (S, t) => {
  const p = S.P[t.pl], ds = myDams(S, p, t.a);
  if (!ds.length || !vis(S, t.a).length) return;
  if (ds.length === 1) { HANDLE.irrd(S, { pl: t.pl, a: t.a }, { dam: ds[0].id }); return; }
  ask(S, t.pl, 'irrd', ds.map(d => ({ dam: d.id, txt: 'Quitar 1 gota de tu presa ' + d.id + ' (' + d.water + ' gotas)' })), { a: t.a });
};
HANDLE.irrd = (S, pd, o) => {
  const d = S.map.dams[o.dam]; d.water--; const p = S.P[pd.pl];
  const v = vis(S, pd.a);
  if (v.length === 1) { takeTile(S, p, pd.a, v[0].pile); return; }
  ask(S, pd.pl, 'irrt', v.map(x => ({ pile: x.pile, txt: tname(x.a, x.k) })), { a: pd.a });
};
HANDLE.irrt = (S, pd, o) => { takeTile(S, S.P[pd.pl], pd.a, o.pile); };
/* ---------- activar una loseta (acción adicional, 1 por turno, antes o después de la acción principal) ---------- */
function tileOk(S, p, t) {
  const k = t.k;
  if (k === 4) { const N = [4, 6, 8][{ P: 0, H: 1, M: 2 }[t.ty]]; return p.contracts.some(c => !c.done && B.needOf(S, p, B.contractById(c.id)) <= N); }
  if (k === 5) return B.canProduce(S, p, { P: 0, H: 1, M: 2 }[t.ty], null, false);
  if (k === 6) return B.freeBuildOptions(S, p, BUILD_AREAS[t.ty]).length > 0;
  return true;
}
function pushEffect(S, p, t) {
  const i = { P: 0, H: 1, M: 2 }[t.ty], k = t.k;
  switch (k) {
    case 0: S.q.push({ t: 'fx', pl: p.i, i: 0, list: [[{ t: 'exc', n: 2 }], [{ t: 'exc', n: 1 }, { t: 'mix', n: 1 }], [{ t: 'mix', n: 2 }]][i] }); break;
    case 1: S.q.push({ t: 'fx', pl: p.i, i: 0, list: [{ t: 'c', n: [3, 4, 5][i] }] }); break;
    case 2: S.q.push({ t: 'fx', pl: p.i, i: 0, list: [{ t: 'now', n: [2, 2, 3][i] }] }); break;
    case 3: S.q.push({ t: 'fx', pl: p.i, i: 0, list: [{ t: 'rot', n: [1, 2, 2][i] }] }); break;
    case 4: S.q.push({ t: 'ctr', pl: p.i, E: [4, 6, 8][i], noNat: true }); break;
    case 5: S.q.push({ t: 'prod', pl: p.i, bonus: i }); break;
    case 6: S.q.push({ t: 'irrb', pl: p.i, areas: BUILD_AREAS[t.ty] }); break;
    case 7: S.q.push({ t: 'fx', pl: p.i, i: 0, list: [{ t: 'e', n: [3, 4, 5][i] }] }); break;
  }
}
TASK.irrb = (S, t) => {
  const p = S.P[t.pl]; const o = B.freeBuildOptions(S, p, t.areas);
  if (o.length) ask(S, t.pl, 'irrbuild', o, {});
};
HANDLE.irrbuild = (S, pd, o) => { B.startBuild(S, S.P[pd.pl], o); };
const activeTiles = (S, p) => (p.irr || []).map((t, ix) => ({ t, ix })).filter(x => x.t.on && tileOk(S, p, x.t));
const prevTE = RULES.turnExtra;
RULES.turnExtra = (S, p, o) => {
  if (prevTE) prevTE(S, p, o);
  if (!on(S) || !p.irr || p.irrT === S.tser) return;
  for (const x of activeTiles(S, p)) o.push({ a: 'irrx', ix: x.ix, txt: 'Activar loseta de irrigación (antes de la acción): ' + tname(x.t.ty, x.t.k), free: true });
};
const prevTH = RULES.turnHandle;
RULES.turnHandle = (S, p, o) => {
  if (o.a === 'irrx') { const t = p.irr[o.ix]; t.on = false; p.irrT = S.tser; S.q.push({ t: 'turn' }); pushEffect(S, p, t); return true; }
  return prevTH ? prevTH(S, p, o) : false;
};
const baseEnd = TASK.endturn;
TASK.endturn = (S, t) => {
  if (on(S)) {
    const p = S.P[t.pl];
    if (p.irr && p.irrT !== S.tser && !t.irrAsk) {
      const l = activeTiles(S, p);
      if (l.length) { t.irrAsk = true; p.irrT = S.tser; S.q.push(t); ask(S, t.pl, 'irrpost', l.map(x => ({ ix: x.ix, txt: 'Activar loseta de irrigación (tras la acción): ' + tname(x.t.ty, x.t.k) })).concat([{ skip: true, txt: 'No activar ninguna' }]), {}); return; }
    }
  }
  baseEnd(S, t);
  const top = S.q[S.q.length - 1];
  if (!(top && top.t === 'endturn' && top.pl === t.pl)) S.tser = (S.tser || 0) + 1;
};
HANDLE.irrpost = (S, pd, o) => {
  const p = S.P[pd.pl]; S.q.push({ t: 'endturn', pl: pd.pl, irrAsk: true });
  if (o.skip) return; const t = p.irr[o.ix]; t.on = false; pushEffect(S, p, t);
};
const baseTurn = TASK.turn;
TASK.turn = (S, t) => { baseTurn(S, t); if (on(S)) { const p = S.P[S.order[S.cur]]; if (p && p.passed) S.tser = (S.tser || 0) + 1; } };
/* ---------- puntuación de irrigación (tras la fase de puntuación) ---------- */
const irrCount = (S, p) => ensure(p).irr.reduce((n, t) => n + PTS[t.ty][t.k], 0) + p.irrSc.reduce((n, s) => n + s.mal, 0) + (p.irrBonus || 0);
RULES.afterScoring = ((prev) => (S) => { if (prev) prev(S); if (on(S)) S.q.push({ t: 'irrscore' }); })(RULES.afterScoring);
TASK.irrscore = (S, t) => {
  const P = S.P, V = visibleVP(S), r = S.round;
  const val = P.map(p => ({ p, v: irrCount(S, p) }));
  const mx = Math.max(...val.map(x => x.v)), mn = Math.min(...val.map(x => x.v));
  const hum = (S.opts.humans || [])[0];
  const lines = val.map(x => x.p.co + ': ' + x.v).join(' · ');
  if (hum !== undefined && B.inform(S, t, hum, 'Puntuación de irrigación (ronda ' + r + '). Puntos de riego → ' + lines + '. PV visibles en el mapa: ' + V + '.')) return;
  B.log(S, 'Irrigación ronda ' + r + ': ' + lines + ' (PV visibles ' + V + ')');
  if (mx === mn) { S.irr.disc.push(S.irr.sc[r - 1]); return; }
  const tops = val.filter(x => x.v === mx);
  const half = Math.floor(V / 2);
  if (tops.length === 1) {
    const w = tops[0].p; w.vp += 3 + V; w.irrSc.push(S.irr.sc[r - 1]);
    const rest = val.filter(x => x.v < mx); const m2 = Math.max(...rest.map(x => x.v));
    for (const x of rest) if (x.v === m2) x.p.vp += half;
  } else { for (const x of tops) x.p.vp += half; S.irr.disc.push(S.irr.sc[r - 1]); }
  for (const x of val) if (x.v === mn) x.p.vp -= 2;
};
/* ---------- contratos Nile, bonus y objetivo ---------- */
const setFx = (id, a, vp) => { const c = DATA.contracts.find(x => x.id === id); if (c) c.fx = [{ t: 'irrTake', a, vp }]; };
setFx('3bca58', ['P'], 3); setFx('63f9c8', ['P', 'H'], 5); setFx('32db4f', ['M', 'H', 'P'], 7);
const prevFx = RULES.fx;
RULES.fx = (S, t, f) => {
  if (f.t === 'irrTake') {
    t.i++; S.q.push(t); const p = S.P[t.pl]; const o = [];
    for (const a of f.a) for (const x of vis(S, a)) o.push({ a, pile: x.pile, txt: 'Tomar gratis: ' + tname(a, x.k) });
    o.push({ vp: f.vp, txt: 'Recibir ' + f.vp + ' PV' });
    ask(S, t.pl, 'irrfree', o, {}); return true;
  }
  return prevFx ? prevFx(S, t, f) : false;
};
HANDLE.irrfree = (S, pd, o) => { const p = S.P[pd.pl]; if (o.vp) p.vp += o.vp; else takeTile(S, p, o.a, o.pile); };
const prevOV = RULES.objValue;
RULES.objValue = (S, p, id) => {
  if (id === '1b9220') { let n = 0; for (const d of Object.values(S.map.dams)) if (d.owner === p.i && ['M2', 'M3', 'H1', 'H2', 'P2', 'P3'].includes(d.basin)) n += 1 + d.elev; return n; }
  return prevOV ? prevOV(S, p, id) : 0;
};
const prevBV = RULES.bonusValue;
RULES.bonusValue = (S, p, id) => id === '3986fd' ? 2 * (p.irr || []).length : (prevBV ? prevBV(S, p, id) : 0);

/* ---------- Nile + Leeghwater: Estación de Bombeo (edificio privado) y 3 obras externas ---------- */
B.PB.nilepump = { name: 'Pump Station', only: 'nile', cE: 1, cM: 3, vp: 4, L: 1, R: 1, fee: 3, cost: 0, act: 'pump' };
const NEXT = [{ id: 'nile-e1', only: 'nile', tier: 'A', exc: 2, mix: 0, fx: [{ t: 'now', n: 2 }, { t: 'nlPerm' }] }, { id: 'nile-e2', only: 'nile', tier: 'B', exc: 2, mix: 2, fx: [{ t: 'nlFlip' }, { t: 'e', n: 4 }] }, { id: 'nile-e3', only: 'nile', tier: 'C', exc: 2, mix: 3, fx: [{ t: 'nlVis' }] }];
for (const e of NEXT) if (!B.EXT.find(x => x.id === e.id)) B.EXT.push(e);
RULES.setups.push((S) => { if (on(S)) B.addExtSet(S, NEXT.map(e => e.id)); });
const pumpOpts = (S, p) => Object.values(S.map.dams).filter(d => d.owner === p.i && d.water >= 1).map(d => { const a = Object.keys(IRR).find(k => IRR[k].includes(d.basin)); return a && vis(S, a).length ? { dam: d.id, a, txt: 'Quitar 1 gota de tu presa ' + d.id + ' (' + d.water + ') → riego ' + ANAME[a] } : null; }).filter(Boolean);
const prevPF = RULES.pbFeasible;
RULES.pbFeasible = (S, p, d, cr) => d.act === 'pump' ? pumpOpts(S, p).length > 0 : (prevPF ? prevPF(S, p, d, cr) : true);
const basePb = TASK.pbact;
TASK.pbact = (S, t) => { const d = B.PB[S.pb[t.ix].id]; if (d.act === 'pump') { S.q.push({ t: 'pump', pl: t.pl, first: true }); return; } basePb(S, t); };
TASK.pump = (S, t) => {
  const p = S.P[t.pl]; let o = pumpOpts(S, p);
  if (t.dam) o = o.filter(x => x.dam === t.dam);
  if (!o.length) return;
  if (!t.first) o.push({ skip: true, txt: 'No realizar la segunda acción de riego' });
  if (o.length === 1 && t.first) { HANDLE.pumpd(S, { pl: t.pl, first: true }, o[0]); return; }
  ask(S, t.pl, 'pumpd', o, { first: !!t.first });
};
HANDLE.pumpd = (S, pd, o) => {
  if (o.skip) return;
  const d = S.map.dams[o.dam]; if (pd.first) S.q.push({ t: 'pump', pl: pd.pl, dam: d.id }); /* máx. 2 acciones de riego: la 2.ª solo desde la misma presa */
  HANDLE.irrd(S, { pl: pd.pl, a: o.a }, { dam: d.id });
};
RULES.fx = ((prev) => (S, t, f) => {
  if (f.t === 'nlPerm') { t.i++; S.q.push(t); ensure(S.P[t.pl]).irrBonus = (S.P[t.pl].irrBonus || 0) + 2; B.log(S, S.P[t.pl].co + ': +2 permanente a los puntos de riego'); return true; }
  if (f.t === 'nlFlip') { t.i++; S.q.push(t); S.q.push({ t: 'nlflip', pl: t.pl, left: 2 }); return true; }
  if (f.t === 'nlVis') { t.i++; S.q.push(t); S.P[t.pl].vp += 3 + visibleVP(S); return true; }
  return prev ? prev(S, t, f) : false;
})(RULES.fx);
TASK.nlflip = (S, t) => {
  const p = ensure(S.P[t.pl]); if (t.left <= 0) return;
  const o = p.irr.map((x, ix) => ({ ix, txt: 'Girar de nuevo: ' + tname(x.ty, x.k) })).filter(x => !p.irr[x.ix].on);
  if (!o.length) return; t.left--; S.q.push(t); o.push({ skip: true, txt: 'No girar más' });
  ask(S, t.pl, 'nlflip', o, {});
};
HANDLE.nlflip = (S, pd, o) => { if (o.skip) { const top = S.q[S.q.length - 1]; if (top && top.t === 'nlflip') S.q.pop(); return; } S.P[pd.pl].irr[o.ix].on = true; };
})(typeof window !== 'undefined' ? window : globalThis);

})(M["exp_nile.js"],M["exp_nile.js"].exports,req,undefined);
M["exp_colorado.js"]={exports:{}};(function(module,exports,require,window){/* Barrage: The Colorado Connection — mapa Colorado (2-4J), Puentes, Asentamientos productivos, contratos/bonus/objetivo Colorado. */
(function (root) {
'use strict';
const B = (typeof require !== 'undefined') ? require('./core.js') : root.Barrage;
const { RULES, TASK, HANDLE, DATA } = B; const ask = B.ask; const addEnergy = B.addEnergy || ((S, p, n) => { p.energy += n; });
/* ---------- mapa (leído de la imagen eb1af2dd; ph de H/P/B y conductos trazados sobre el tablero) ---------- */
const bs = (...r) => r.map(x => ({ red: !!x }));
const M = { areas: DATA.map.areas, basins: {}, headstreams: { HS1: 'M1', HS2: 'M2', HS3: 'M3', HS4: 'M4' }, river: {}, conduits: {} };
for (let i = 1; i <= 4; i++) M.basins['M' + i] = { area: 'M', bases: bs(1, 0), ph: [] };
for (let i = 1; i <= 3; i++) M.basins['H' + i] = { area: 'H', bases: bs(1, 0), ph: bs(1, 0) };
M.basins.P1 = { area: 'P', bases: bs(1, 0), ph: bs(1, 0, 0) }; M.basins.P2 = { area: 'P', bases: bs(1, 0), ph: bs(1, 1, 0) }; M.basins.P3 = { area: 'P', bases: bs(1, 0), ph: bs(1, 1, 0) };
M.basins.B1 = { area: 'B', bases: [], ph: bs(1, 1, 0) }; M.basins.B2 = { area: 'B', bases: [], ph: bs(1, 0, 0) }; M.basins.B3 = { area: 'B', bases: [], ph: bs(1, 1, 0) };
Object.assign(M.river, { M1: 'H1', M2: 'H2', M3: 'H3', M4: 'H3', H1: 'P1', H2: 'P2', H3: 'P3', P1: 'B1', P2: 'B2', P3: 'B3', B1: null, B2: null, B3: null });
const C = (id, from, to, v) => { M.conduits[id] = { from, to, v }; };
C('M1L', 'M1', 'H1', 2); C('M1R', 'M1', 'H2', 4); C('M2L', 'M2', 'H1', 3); C('M2R', 'M2', 'H3', 5); C('M3L', 'M3', 'H1', 4); C('M3R', 'M3', 'H2', 3); C('M4L', 'M4', 'H3', 3); C('M4R', 'M4', 'P3', 5);
C('H1L', 'H1', 'B1', 5); C('H1R', 'H1', 'P2', 4); C('H2L', 'H2', 'P1', 3); C('H2R', 'H2', 'P3', 2); C('H3L', 'H3', 'P2', 3); C('H3R', 'H3', 'B2', 4);
C('P1L', 'P1', 'B1', 3); C('P1R', 'P1', 'B2', 1); C('P2L', 'P2', 'P1', 2); C('P2R', 'P2', 'B3', 3); C('P3L', 'P3', 'B2', 2); C('P3R', 'P3', 'B3', 1);
DATA.maps = DATA.maps || { base: DATA.map }; DATA.maps.colorado = M;
const on = (S) => S.opts.map === 'colorado';
const AN = { M: 'Montañas', H: 'Colinas', P: 'Llanuras' };
/* orden de cuencas cruzadas desde la Obra (M y P de izq. a der.; H de der. a izq.) */
const CROSS = { M: ['M1', 'M2', 'M3', 'M4'], H: ['H3', 'H2', 'H1'], P: ['P1', 'P2', 'P3'] };
/* espacios de asentamiento: id, área, posición k (nº de cuencas), letra, ingenieros */
const SPACES = [
  ['M', 1, 'A', 1], ['M', 2, 'B', 1], ['M', 3, 'C', 2], ['M', 4, 'C', 1],
  ['H', 1, 'A', 1], ['H', 2, 'B', 2], ['H', 3, 'C', 2],
  ['P', 1, 'A', 2], ['P', 2, 'B', 2], ['P', 3, 'C', 2]].map(([a, k, L, e]) => ({ id: 'ST-' + a + k, area: a, k, L, eng: e }));
/* ---------- textos de losetas ---------- */
const BRT = ['Girar la rueda 2 segmentos', 'Mover 5 de energía', 'Recibir 5 créditos', 'Colocar hasta 3 gotas (no fluyen)', 'Colocar hasta 2 gotas que fluyen de inmediato', 'Tomar 2 contratos privados disponibles', 'Recibir 2 excavadoras', 'Recibir 3 PV', 'Recibir 1 hormigonera y 2 créditos', 'Activar una producción (bonus 0)'];
const STT = {
  A: ['Girar la rueda 2 segmentos', 'Recibir 2 excavadoras', 'Recibir 5 créditos', 'Mover 5 de energía', 'Recuperar 1 maquinaria de cada segmento de la rueda', 'Repetir el efecto de uno de tus Puentes', 'Cumplir 1 contrato privado verde (sin energía)', 'Colocar hasta 2 gotas que fluyen de inmediato'],
  B: ['Recibir 2 maquinarias a elegir', 'Acción de construcción sin ingenieros', '1 gota en cada una de tus presas que pueda contenerla', 'Mover X de energía (X = suma de valores de tus conductos)', 'Recibir 2X créditos (X = gotas en tus presas)', '1 PV por contrato cumplido', 'Cumplir 1 contrato privado amarillo (sin energía)', 'Mover 3 de energía por central construida (sirve para contratos)'],
  C: ['1 PV por cada 2 créditos', 'Recibir 3 maquinarias a elegir', 'Acción de producción +3', 'Construir gratis un conducto de valor ≤4', '1 PV por cada 2 maquinarias de tu reserva personal', '3 PV por cada Puente construido', 'Cumplir 1 contrato privado rojo (sin energía)', '2 PV por sección de la pista de energía alcanzada'],
};
B.colName = { br: (k) => BRT[k], st: (L, k) => STT[L][k] };
B.colSetFx = (...a) => setFx(...a);
const ensure = (p) => { if (!p.br) p.br = []; return p; };
function setup(S) {
  if (!on(S)) return;
  const k = B.shuffle(S, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  S.col = { br: { M: k.slice(0, 4), H: k.slice(4, 7), P: k.slice(7, 10) }, brN: { M: 4, H: 3, P: 3 }, st: {} };
  const pool = {}; for (const L of ['A', 'B', 'C']) pool[L] = B.shuffle(S, [0, 1, 2, 3, 4, 5, 6, 7]);
  for (const sp of SPACES) S.col.st[sp.id] = pool[sp.L].pop();
}
RULES.setups = RULES.setups || []; RULES.setups.push(setup);
/* ---------- filas de acción ---------- */
const rows = DATA.mgmt.rows;
for (const a of ['M', 'H', 'P']) if (!rows.find(r => r.id === 'BR-' + a)) rows.push({ id: 'BR-' + a, sec: 'colorado', onlyMap: 'colorado', multi: true, act: { type: 'colbridge', area: a }, L: { eng: 1 } });
for (const sp of SPACES) if (!rows.find(r => r.id === sp.id)) rows.push({ id: sp.id, sec: 'colorado', onlyMap: 'colorado', act: { type: 'colset', sp: sp.id }, L: { eng: sp.eng } });
const spOf = (id) => SPACES.find(s => s.id === id);
const hasBridge = (S, basin) => Object.values(S.map.dams).find(d => d.basin === basin && d.bridge);
const brCost = (S, a) => 1 + 2 * (S.col.brN[a] - S.col.br[a].length);
const brDams = (S, p, a) => Object.values(S.map.dams).filter(d => d.owner === p.i && B.basinArea(d.basin) === a && !hasBridge(S, d.basin));
function crossInfo(S, p, sp) {
  const list = []; let total = 0;
  CROSS[sp.area].slice(0, sp.k).forEach((b, i) => {
    const d = hasBridge(S, b), n = i + 1; let c = 3, who = null;
    if (d) { if (d.owner === p.i) c = 0; else { c = n; who = d.owner; } }
    list.push({ b, c, who }); total += c;
  });
  return { list, total };
}
const prevFeas = RULES.rowFeasible;
RULES.rowFeasible = (S, p, r) => {
  const a = r.act;
  if (a.type === 'colbridge') return !!(S.col && S.col.br[a.area].length && brDams(S, p, a.area).length && p.credits >= brCost(S, a.area));
  if (a.type === 'colset') { const sp = spOf(a.sp); return p.credits >= crossInfo(S, p, sp).total; }
  return prevFeas ? prevFeas(S, p, r) : true;
};
const prevMg = RULES.mgmt;
RULES.mgmt = (S, p, a, r, o) => {
  if (a.type === 'colbridge') { p.credits -= brCost(S, a.area); S.q.push({ t: 'colbr', pl: p.i, a: a.area }); return; }
  if (a.type === 'colset') { S.q.push({ t: 'colset', pl: p.i, sp: a.sp }); return; }
  if (prevMg) return prevMg(S, p, a, r, o); throw new Error('mg ' + a.type);
};
/* ---------- Puentes ---------- */
TASK.colbr = (S, t) => {
  const p = S.P[t.pl], areas = t.a ? [t.a] : ['M', 'H', 'P'];
  const o = [];
  for (const a of areas) if (S.col.br[a].length) for (const d of brDams(S, p, a)) o.push({ dam: d.id, a, txt: 'Puente sobre tu presa ' + d.id + ' (' + AN[a] + ')' });
  if (!o.length) return;
  if (o.length === 1) { HANDLE.colbrd(S, { pl: t.pl }, o[0]); return; }
  ask(S, t.pl, 'colbrd', o, {});
};
HANDLE.colbrd = (S, pd, o) => {
  const p = S.P[pd.pl], a = o.a;
  const tl = S.col.br[a];
  if (tl.length === 1) { HANDLE.colbrt(S, { pl: pd.pl, dam: o.dam, a }, { k: tl[0] }); return; }
  ask(S, pd.pl, 'colbrt', tl.map(k => ({ k, txt: BRT[k] })), { dam: o.dam, a });
};
HANDLE.colbrt = (S, pd, o) => {
  const p = ensure(S.P[pd.pl]), d = S.map.dams[pd.dam], a = pd.a;
  S.col.br[a].splice(S.col.br[a].indexOf(o.k), 1);
  d.bridge = true; d.brk = o.k; p.br.push({ dam: d.id, a, k: o.k });
  B.log(S, p.co + ' construye un Puente sobre ' + d.id + ': ' + BRT[o.k]);
  brFx(S, p, o.k);
};
function fx(S, p, list) { S.q.push({ t: 'fx', pl: p.i, list: list.map(x => Object.assign({}, x)), i: 0 }); }
function brFx(S, p, k) {
  switch (k) {
    case 0: fx(S, p, [{ t: 'rot', n: 2 }]); break;
    case 1: fx(S, p, [{ t: 'e', n: 5 }]); break;
    case 2: fx(S, p, [{ t: 'c', n: 5 }]); break;
    case 3: fx(S, p, [{ t: 'hs', n: 3, upto: true }]); break;
    case 4: fx(S, p, [{ t: 'now', n: 2, upto: true }]); break;
    case 5: S.q.push({ t: 'ctake', pl: p.i, left: 2 }); break;
    case 6: fx(S, p, [{ t: 'exc', n: 2 }]); break;
    case 7: fx(S, p, [{ t: 'vp', n: 3 }]); break;
    case 8: fx(S, p, [{ t: 'mix', n: 1 }, { t: 'c', n: 2 }]); break;
    case 9: if (B.canProduce(S, p, 0, null, false)) S.q.push({ t: 'prod', pl: p.i, bonus: 0 }); break;
  }
}
/* ---------- Asentamientos productivos ---------- */
TASK.colset = (S, t) => {
  const p = S.P[t.pl], sp = spOf(t.sp), k = S.col.st[sp.id], ci = crossInfo(S, p, sp);
  const hum = (S.opts.humans || []).includes(t.pl);
  if (!t.ok) {
    const txt = 'Asentamiento ' + sp.L + ' en ' + AN[sp.area] + ' (' + sp.k + ' cuenca/s a cruzar). ' + ci.list.map(x => x.b + ': ' + (x.who !== null ? x.c + ' créditos a ' + S.P[x.who].co + ' (+1 PV para él)' : x.c === 0 ? 'tu Puente, gratis' : '3 créditos a la reserva')).join(' · ') + '. Total ' + ci.total + ' créditos. Después: ' + STT[sp.L][k] + '.';
    if (B.inform(S, t, t.pl, txt)) return;
  }
  p.credits -= ci.total;
  for (const x of ci.list) if (x.who !== null) { S.P[x.who].credits += x.c; S.P[x.who].vp += 1; }
  B.log(S, p.co + ' se asienta en ' + sp.id + ' (' + ci.total + ' créditos): ' + STT[sp.L][k]);
  setFx(S, p, sp.L, k);
};
function priv(S, p, color) {
  if (p.contracts.some(c => !c.done && B.contractById(c.id).tier === color)) S.q.push({ t: 'ctr', pl: p.i, E: 99, color, noNat: true });
}
function setFx(S, p, L, k) {
  if (L === 'A') switch (k) {
    case 0: fx(S, p, [{ t: 'rot', n: 2 }]); break;
    case 1: fx(S, p, [{ t: 'exc', n: 2 }]); break;
    case 2: fx(S, p, [{ t: 'c', n: 5 }]); break;
    case 3: fx(S, p, [{ t: 'e', n: 5 }]); break;
    case 4: S.q.push({ t: 'colwh', pl: p.i, seg: 0 }); break;
    case 5: if (ensure(p).br.length) S.q.push({ t: 'colrep', pl: p.i, left: 1, used: [] }); break;
    case 6: priv(S, p, 'green'); break;
    case 7: fx(S, p, [{ t: 'now', n: 2, upto: true }]); break;
  } else if (L === 'B') switch (k) {
    case 0: fx(S, p, [{ t: 'mach', n: 2 }]); break;
    case 1: S.q.push({ t: 'colb', pl: p.i }); break;
    case 2: for (const d of Object.values(S.map.dams)) if (d.owner === p.i && d.water < B.damCap(S, d)) { d.water++; if (RULES.damCatch) RULES.damCatch(S, d); } break;
    case 3: fx(S, p, [{ t: 'e', n: Object.values(S.map.cond).filter(c => c.owner === p.i).reduce((n, c) => n + c.v, 0) }]); break;
    case 4: fx(S, p, [{ t: 'c', n: 2 * Object.values(S.map.dams).filter(d => d.owner === p.i).reduce((n, d) => n + d.water, 0) }]); break;
    case 5: p.vp += p.contracts.filter(c => c.done).length; break;
    case 6: priv(S, p, 'yellow'); break;
    case 7: { const n = 3 * (p.built.ph || 0); if (n > 0) { /* «Puedes usar esta cantidad de Energía para cumplir Contratos» (Colorado, tipo B) */ S.q.push({ t: 'ctr', pl: p.i, E: n }); addEnergy(S, p, n, true); } break; }
  } else switch (k) {
    case 0: p.vp += Math.floor(p.credits / 2); break;
    case 1: fx(S, p, [{ t: 'mach', n: 3 }]); break;
    case 2: if (B.canProduce(S, p, 3, null, false)) S.q.push({ t: 'prod', pl: p.i, bonus: 3 }); break;
    case 3: S.q.push({ t: 'colcond', pl: p.i }); break;
    case 4: p.vp += Math.floor((p.exc + p.mix) / 2); break;
    case 5: p.vp += 3 * ensure(p).br.length; break;
    case 6: priv(S, p, 'red'); break;
    case 7: p.vp += 2 * DATA.energy.sectionStart.filter(v => B.energyPos(p) >= v).length; break;
  }
}
TASK.colwh = (S, t) => {
  const p = S.P[t.pl];
  while (t.seg < p.wheel.length) {
    const w = p.wheel[t.seg];
    if (w.exc && w.mix) { S.q.push(t); const s = t.seg++; ask(S, t.pl, 'colwh', [{ seg: s, m: 'exc', txt: 'Recuperar 1 excavadora del segmento ' + (s + 1) }, { seg: s, m: 'mix', txt: 'Recuperar 1 hormigonera del segmento ' + (s + 1) }], {}); return; }
    if (w.exc) { w.exc--; p.exc++; } else if (w.mix) { w.mix--; p.mix++; }
    t.seg++;
  }
};
HANDLE.colwh = (S, pd, o) => { const p = S.P[pd.pl]; p.wheel[o.seg][o.m]--; p[o.m]++; };
TASK.colrep = (S, t) => {
  const p = ensure(S.P[t.pl]); if (t.left <= 0) return;
  const o = p.br.map((b, ix) => ({ ix, txt: 'Repetir: ' + BRT[b.k] })).filter(x => !t.used.includes(x.ix));
  if (!o.length) return;
  t.left--; S.q.push(t); // obligatorio: «obtén el efecto de un/dos Puentes distintos» (no dice «hasta»)
  ask(S, t.pl, 'colrep', o, { t });
};
HANDLE.colrep = (S, pd, o) => {
  const top = S.q[S.q.length - 1];
  if (o.skip) { if (top && top.t === 'colrep') S.q.pop(); return; }
  if (top && top.t === 'colrep') top.used.push(o.ix);
  brFx(S, S.P[pd.pl], S.P[pd.pl].br[o.ix].k);
};
TASK.colb = (S, t) => {
  const p = S.P[t.pl]; const o = B.freeBuildOptions(S, p, ['M', 'H', 'P', 'B']);
  if (o.length) ask(S, t.pl, 'irrbuild', o, {});
};
if (!HANDLE.irrbuild) HANDLE.irrbuild = (S, pd, o) => { B.startBuild(S, S.P[pd.pl], o); };
TASK.colcond = (S, t) => { S.q.push({ t: 'freebuild', pl: t.pl, s: 'cond', note: 'of value 4 or less for free' }); };
/* ---------- contratos, bonus y objetivo ---------- */
const setC = (id, f) => { const c = DATA.contracts.find(x => x.id === id); if (c) c.fx = [f]; };
setC('baf603', { t: 'colFreeBridge' }); setC('9e293f', { t: 'colRepeat2' }); setC('7f5089', { t: 'colCtile' });
const prevFx = RULES.fx;
RULES.fx = (S, t, f) => {
  if (f.t === 'colFreeBridge') { t.i++; S.q.push(t); S.q.push({ t: 'colbr', pl: t.pl }); return true; }
  if (f.t === 'colRepeat2') { t.i++; S.q.push(t); if (ensure(S.P[t.pl]).br.length) S.q.push({ t: 'colrep', pl: t.pl, left: 2, used: [] }); return true; }
  if (f.t === 'colCtile') {
    t.i++; S.q.push(t);
    const o = SPACES.filter(s => s.L === 'C').map(s => ({ sp: s.id, txt: 'Loseta C de ' + AN[s.area] + ': ' + STT.C[S.col.st[s.id]] }));
    ask(S, t.pl, 'colct', o, {}); return true;
  }
  return prevFx ? prevFx(S, t, f) : false;
};
HANDLE.colct = (S, pd, o) => { setFx(S, S.P[pd.pl], 'C', S.col.st[o.sp]); };
const prevOV = RULES.objValue;
RULES.objValue = (S, p, id) => {
  if (id === '9174de') { let n = 0; for (const d of Object.values(S.map.dams)) if (d.owner === p.i && d.bridge) n += 1 + d.elev; return n; }
  return prevOV ? prevOV(S, p, id) : 0;
};
const prevBV = RULES.bonusValue;
RULES.bonusValue = (S, p, id) => id === '05ade9' ? 5 * (p.br || []).length : (prevBV ? prevBV(S, p, id) : 0);

/* ---------- Colorado + Leeghwater: Heliport (edificio privado) y 3 obras externas ---------- */
B.PB.heliport = { name: 'Heliport', only: 'colorado', cE: 4, cM: 4, vp: 6, L: 2, R: 2, fee: 3, cost: 2, act: 'heli' };
const CEXT = [{ id: 'col-e1', only: 'colorado', tier: 'A', exc: 2, mix: 1, fx: [{ t: 'colBaseBridge' }] }, { id: 'col-e2', only: 'colorado', tier: 'B', exc: 1, mix: 2, fx: [{ t: 'c', n: 6 }, { t: 'colBonusB' }] }, { id: 'col-e3', only: 'colorado', tier: 'C', exc: 3, mix: 3, fx: [{ t: 'vp', n: 7 }, { t: 'colElev' }] }];
for (const e of CEXT) if (!B.EXT.find(x => x.id === e.id)) B.EXT.push(e);
RULES.setups.push((S) => { if (on(S)) B.addExtSet(S, CEXT.map(e => e.id)); });
const baseBP = TASK.pbact;
TASK.pbact = (S, t) => {
  const d = B.PB[S.pb[t.ix].id];
  if (d.act === 'heli') { const p = S.P[t.pl]; p.credits -= d.cost; S.q.push({ t: 'colctile', pl: t.pl }); return; }
  baseBP(S, t);
};
TASK.colctile = (S, t) => {
  const o = SPACES.filter(s => s.L === t.L || (!t.L && s.L === 'C')).map(s => ({ sp: s.id, L: s.L, txt: 'Loseta ' + s.L + ' de ' + AN[s.area] + ': ' + STT[s.L][S.col.st[s.id]] }));
  ask(S, t.pl, 'colct', o, {});
};
HANDLE.colct = (S, pd, o) => { const sp = spOf(o.sp); setFx(S, S.P[pd.pl], sp.L, S.col.st[o.sp]); };
RULES.fx = ((prev) => (S, t, f) => {
  if (f.t === 'colBonusB') { t.i++; S.q.push(t); S.q.push({ t: 'colctile', pl: t.pl, L: 'B' }); return true; }
  if (f.t === 'colBaseBridge') { t.i++; S.q.push(t); S.q.push({ t: 'colbb', pl: t.pl }); return true; }
  if (f.t === 'colElev') { t.i++; S.q.push(t); S.q.push({ t: 'colelev', pl: t.pl }); return true; }
  return prev ? prev(S, t, f) : false;
})(RULES.fx);
/* Base + Puente sobre ella, sin ingenieros ni maquinaria */
TASK.colbb = (S, t) => {
  const p = S.P[t.pl];
  const snap = Object.values(S.map.dams).filter(d => d.owner === p.i).map(d => d.id);
  S.q.push({ t: 'colbrnew', pl: t.pl, snap });
  S.q.push({ t: 'freebuild', pl: t.pl, s: 'base', note: 'for free (except red costs)' });
};
TASK.colbrnew = (S, t) => {
  const p = S.P[t.pl]; const d = Object.values(S.map.dams).find(x => x.owner === p.i && !t.snap.includes(x.id));
  if (!d || d.bridge || hasBridge(S, d.basin)) return;
  const a = B.basinArea(d.basin); if (!['M', 'H', 'P'].includes(a) || !S.col.br[a].length) return;
  HANDLE.colbrd(S, { pl: t.pl }, { dam: d.id, a });
};
/* Elevación gratis; puede ir sobre una presa con Puente (el Puente queda encima) */
TASK.colelev = (S, t) => {
  const p = S.P[t.pl]; if ((p.built.elev || 0) >= B.limitOf('elev')) return;
  const o = Object.values(S.map.dams).filter(d => d.owner === p.i && !d.jonly && d.elev < (p.co === 'Japan' ? 1 : 2)).filter(d => { const gc = B.RULES.freeGeo ? B.RULES.freeGeo(S, p, 'elev', d) : null; return !gc || gc.ok; }).map(d => { const gc = B.RULES.freeGeo ? B.RULES.freeGeo(S, p, 'elev', d) : null; return { dam: d.id, txt: 'Elevación en ' + d.id + (d.bridge ? ' (el Puente pasa encima)' : '') + (gc && gc.txt ? ' [' + gc.txt + ']' : '') }; });
  if (!o.length) return;
  if (p.co === 'Brazil' && !(p.bzSel && p.bzSel.elev !== undefined)) {   // Brasil (Far Companies): orden de construcción libre y coste adicional obligatorio también en construcciones por efectos
    const cands = B.bzFree(p, 'elev').filter(c => B.bzCanPay(p, B.brazilExtra(c)));
    if (!cands.length) return;
    p.bzSel = p.bzSel || {};
    if (cands.length > 1) { B.ask(S, t.pl, 'bzfcol', cands.map(c => { const ex = B.brazilExtra(c); return { col: c, txt: 'Columna ' + (c + 1) + (ex.E || ex.M ? ' (pérdida permanente: ' + (ex.E ? ex.E + ' excavadora ' : '') + (ex.M ? ex.M + ' hormigonera' : '') + ')' : '') }; }), { t: Object.assign({}, t, { s: 'elev' }) }); return; }
    p.bzSel.elev = cands[0];
  }
  ask(S, t.pl, 'colelev', o, {});
};
HANDLE.colelev = (S, pd, o) => { const p = S.P[pd.pl]; { const gc = B.RULES.freeGeo ? B.RULES.freeGeo(S, p, 'elev', S.map.dams[o.dam]) : null; if (gc && gc.ok) { p.credits -= gc.cr; p.exc -= gc.E; p.mix -= gc.M; p.wheel[0].exc += gc.E; p.wheel[0].mix += gc.M; p.eng -= gc.eng; } } B.log(S, p.co + ' construye gratis una elevación en ' + o.dam); if (p.co === 'Brazil') { B.bzPayReserve(p, B.brazilExtra(B.bzIdx(p, 'elev'))); p.brPaid = true; } B.placePiece(S, p, 'elev', S.map.dams[o.dam]); };
})(typeof window !== 'undefined' ? window : globalThis);

})(M["exp_colorado.js"],M["exp_colorado.js"].exports,req,undefined);
M["exp_promo.js"]={exports:{}};(function(module,exports,require,window){/* Oficiales promocionales: Wu Fang (acción personal). Los demás (Amir, Franz, Gennaro, Octavius, Audia) están integrados en core.js. */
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

})(M["exp_promo.js"],M["exp_promo.js"].exports,req,undefined);
M["ai.js"]={exports:{}};(function(module,exports,require,window){/* IA de Barrage: valor aprendido (TD/Monte-Carlo con auto-juego) + política softmax sobre TODAS las decisiones opcionales. */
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

})(M["ai.js"],M["ai.js"].exports,req,undefined);
window.BW={B:M['core.js'].exports,AI:M['ai.js'].exports,DATA:M['data.js'].exports,W:[2.1656773433300516,0.3812756577820678,-0.37901299193116145,0.2400454461852833,0.40171704880339726,0.0545993900419464,0.2962750060286994,-0.03980765808957698,0.4945877504822487,0.7622781020872165,0.6376278305153119,0.5613460959049587,0.22919208094992752,0.22487919281207874,-0.004312888137850553,0.7041419503509564,0.328049183694463,0.14346400511873175,0.07977496535242447,0.5891249590831071,0.760986663406203,0.21062919402102423,0.023915515755802454,-0.5583188275112054,-0.0992762463707006,-0.29038146949188504,0.23719589711746297,0.2886261884318382,0.5785662915420535,0.5521941885456777,-0.058813997118440944,-0.5649586430446425,0.13137475152876066,-0.2889819666362932,-0.8742967364357639,-0.05348516878450277,-0.16611696050955457,-0.2693800209222355,-0.5389458368706832,-0.4156272156848807,-0.3480887134075377,-0.17588930659331148,-0.16349932243432075,0.027320908727123044,-0.34348312539240233,-0.19534094215367465,-0.33388778656891266,-0.13854684441523776,0.14255720408434686,-0.172310841656566,-0.1446498904511926,-0.05754100980081204,-0.08417373710961978,-0.2297758884768419,-0.4010115007748467,0,0.126794232218671,0.07453765109220198,0.3093947405570073,0.09512722928391239,0.18212288217975356,0.25729431619262655,-0.006928535224458921,0.21607001680501836],D:{"v":{"co:Germany":-0.13482783836329365,"off:mcdowell":0.1290689333333334,"sc:433d63":-0.41346674825517415,"pr:Germany+mcdowell":0.06435185185185179,"co:USA":0.10241749280749143,"off:sekibo":-0.5904711535361543,"sc:eefa0c":-0.32785675352367777,"pr:USA+sekibo":-0.5828431372549019,"off:fiesler":0.16493504993493607,"pr:Germany+fiesler":0.135,"sc:25f7db":0.20075287173749093,"pr:USA+mcdowell":0.35624999999999996,"co:France":-0.21471079657912134,"off:leslie":0.542156862745098,"pr:France+leslie":-0.21666666666666667,"co:Italy":-0.31450497350527706,"sc:363b92":0.34549413963659314,"pr:Italy+mcdowell":0.353888888888889,"off:jordan":-0.3495400316731401,"pr:Germany+jordan":-1.0947368421052632,"co:Brazil":-0.051136363636363535,"pr:Brazil+fiesler":0.03583333333333333,"pr:France+sekibo":-0.3447368421052632,"co:Netherlands":0.5261904761904762,"off:octavius":0.08888888888888884,"pr:Netherlands+octavius":0.2666666666666666,"off:delmonte":-0.5060283687943263,"pr:USA+delmonte":-0.8172619047619047,"off:adler":0.7207366666666665,"pr:Germany+adler":1.0151515151515151,"off:krylov":0.471442266720341,"pr:Italy+krylov":-0.017948717948717996,"pr:Netherlands+adler":0.7666666666666666,"pr:Italy+sekibo":-0.4654761904761905,"off:tommaso":0.023148148148148168,"pr:Brazil+tommaso":-0.24,"pr:Netherlands+delmonte":0.8999999999999999,"off:margot":-0.3833333333333333,"pr:USA+margot":0.09047619047619045,"co:Japan":0.11547619047619045,"pr:Japan+fiesler":0.6589743589743591,"pr:Germany+octavius":0.37619047619047613,"off:wufang":-0.045833333333333295,"pr:Italy+wufang":-0.16666666666666666,"pr:Brazil+sekibo":0.014583333333333393,"off:audia":-0.6666666666666667,"pr:France+audia":0.23333333333333334,"off:franz":-0.03571428571428569,"pr:USA+franz":0.07666666666666672,"pr:France+mcdowell":-0.02380952380952371,"pr:Germany+delmonte":0.11250000000000004,"sc:6ed2ca":0.2382352941176471,"pr:USA+fiesler":0.16562499999999997,"pr:Japan+sekibo":-0.850925925925926,"pr:Brazil+jordan":0.04294871794871799,"pr:France+jordan":-0.41458333333333336,"off:luciani":-0.7677777777777777,"pr:Netherlands+luciani":0.3777777777777779,"pr:France+delmonte":-0.729761904761905,"pr:Brazil+krylov":0.4166666666666667,"pr:Brazil+adler":-0.08095238095238091,"pr:Japan+audia":-0.1733333333333333,"pr:USA+jordan":0.8738095238095238,"off:alberti":0.15555555555555556,"pr:USA+alberti":0.11666666666666681,"pr:Italy+fiesler":0.062222222222222234,"pr:Netherlands+leslie":0.24999999999999997,"pr:Germany+krylov":0.5189814814814815,"pr:Italy+luciani":-0.18333333333333335,"pr:Japan+adler":0.20416666666666658,"pr:Brazil+mcdowell":-0.29642857142857143,"pr:Japan+krylov":0.865625,"off:amir":0.08030303030303038,"pr:Germany+amir":-0.47500000000000003,"pr:Germany+sekibo":-0.39702380952380956,"pr:France+fiesler":-0.7231481481481481,"pr:USA+adler":0.4983333333333333,"pr:Italy+tommaso":0.17916666666666664,"pr:USA+audia":0.028571428571428567,"pr:France+octavius":-0.13999999999999999,"pr:Italy+amir":-0.32380952380952377,"pr:France+adler":0.7946969696969696,"pr:Italy+delmonte":-0.7494047619047619,"pr:Italy+adler":0.2262820512820511,"pr:USA+luciani":-0.7083333333333334,"pr:Germany+leslie":0.6604166666666667,"pr:Italy+jordan":-0.4354166666666667,"pr:Netherlands+margot":-0.13541666666666663,"off:gennaro":-0.15740740740740744,"pr:Italy+gennaro":-0.2277777777777778,"pr:USA+wufang":-0.3785714285714285,"pr:Germany+audia":-1,"pr:France+krylov":0.16282051282051285,"pr:Netherlands+krylov":-0.12857142857142856,"pr:France+tommaso":1.1102230246251565e-16,"pr:Brazil+audia":-0.2666666666666667,"pr:Italy+franz":-0.48,"pr:USA+krylov":0.47638888888888875,"pr:Italy+audia":-0.5666666666666667,"pr:Netherlands+fiesler":0.1937500000000001,"pr:France+wufang":0.32000000000000006,"pr:Japan+jordan":-0.23981481481481481,"pr:France+franz":0.16190476190476197,"pr:France+alberti":-0.13809523809523813,"pr:Netherlands+tommaso":0.6541666666666667,"pr:Germany+alberti":0.38,"pr:Japan+luciani":-0.6166666666666667,"pr:France+gennaro":-0.0071428571428572285,"pr:Netherlands+mcdowell":-0.29166666666666674,"pr:Germany+luciani":-0.6761904761904762,"pr:Brazil+margot":0.13333333333333336,"pr:USA+leslie":0.4619047619047619,"pr:Brazil+delmonte":-0.006481481481481595,"pr:France+amir":1,"pr:Netherlands+jordan":-0.08333333333333333,"pr:Brazil+octavius":-0.4111111111111111,"pr:Japan+tommaso":-0.5,"pr:Italy+margot":-0.058333333333333334,"pr:Japan+delmonte":0.35416666666666663,"pr:France+margot":-1,"pr:Germany+tommaso":-0.425,"pr:Japan+wufang":0.33333333333333337},"n":{"co:Germany":87,"off:mcdowell":48,"sc:433d63":108,"pr:Germany+mcdowell":14,"co:USA":96,"off:sekibo":57,"sc:eefa0c":117,"pr:USA+sekibo":13,"off:fiesler":53,"pr:Germany+fiesler":6,"sc:25f7db":110,"pr:USA+mcdowell":8,"co:France":89,"off:leslie":13,"pr:France+leslie":2,"co:Italy":83,"sc:363b92":116,"pr:Italy+mcdowell":11,"off:jordan":57,"pr:Germany+jordan":15,"co:Brazil":40,"pr:Brazil+fiesler":6,"pr:France+sekibo":15,"co:Netherlands":31,"off:octavius":8,"pr:Netherlands+octavius":2,"off:delmonte":43,"pr:USA+delmonte":10,"off:adler":47,"pr:Germany+adler":7,"off:krylov":52,"pr:Italy+krylov":9,"pr:Netherlands+adler":2,"pr:Italy+sekibo":10,"off:tommaso":14,"pr:Brazil+tommaso":1,"pr:Netherlands+delmonte":2,"off:margot":12,"pr:USA+margot":3,"co:Japan":38,"pr:Japan+fiesler":9,"pr:Germany+octavius":3,"off:wufang":8,"pr:Italy+wufang":3,"pr:Brazil+sekibo":4,"off:audia":11,"pr:France+audia":2,"off:franz":10,"pr:USA+franz":6,"pr:France+mcdowell":10,"pr:Germany+delmonte":4,"sc:6ed2ca":13,"pr:USA+fiesler":12,"pr:Japan+sekibo":5,"pr:Brazil+jordan":9,"pr:France+jordan":12,"off:luciani":11,"pr:Netherlands+luciani":2,"pr:France+delmonte":10,"pr:Brazil+krylov":5,"pr:Brazil+adler":3,"pr:Japan+audia":1,"pr:USA+jordan":10,"off:alberti":8,"pr:USA+alberti":4,"pr:Italy+fiesler":11,"pr:Netherlands+leslie":4,"pr:Germany+krylov":14,"pr:Italy+luciani":2,"pr:Japan+adler":8,"pr:Brazil+mcdowell":3,"pr:Japan+krylov":4,"off:amir":7,"pr:Germany+amir":2,"pr:Germany+sekibo":10,"pr:France+fiesler":5,"pr:USA+adler":11,"pr:Italy+tommaso":4,"pr:USA+audia":3,"pr:France+octavius":1,"pr:Italy+amir":3,"pr:France+adler":7,"pr:Italy+delmonte":10,"pr:Italy+adler":9,"pr:USA+luciani":2,"pr:Germany+leslie":4,"pr:Italy+jordan":4,"pr:Netherlands+margot":4,"off:gennaro":5,"pr:Italy+gennaro":2,"pr:USA+wufang":3,"pr:Germany+audia":2,"pr:France+krylov":9,"pr:Netherlands+krylov":3,"pr:France+tommaso":2,"pr:Brazil+audia":1,"pr:Italy+franz":1,"pr:USA+krylov":8,"pr:Italy+audia":2,"pr:Netherlands+fiesler":4,"pr:France+wufang":1,"pr:Japan+jordan":5,"pr:France+franz":3,"pr:France+alberti":3,"pr:Netherlands+tommaso":4,"pr:Germany+alberti":1,"pr:Japan+luciani":2,"pr:France+gennaro":3,"pr:Netherlands+mcdowell":2,"pr:Germany+luciani":3,"pr:Brazil+margot":1,"pr:USA+leslie":3,"pr:Brazil+delmonte":5,"pr:France+amir":2,"pr:Netherlands+jordan":2,"pr:Brazil+octavius":2,"pr:Japan+tommaso":1,"pr:Italy+margot":2,"pr:Japan+delmonte":2,"pr:France+margot":2,"pr:Germany+tommaso":2,"pr:Japan+wufang":1}}};})();