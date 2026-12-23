#!/bin/bash
# Batería completa de verificación (≈10 min). Uso: bash audit/run_all.sh   (desde /home/claude/barrage)
cd "$(dirname "$0")/../engine" || exit 1; fail=0
run() { echo "== $1"; shift; "$@" 2>&1 | tail -2 | cut -c1-220 || fail=1; }
run "ejemplos del reglamento (44)"        node ../audit/examples_test.js
run "dirigidas Sekibo/Gennaro/Luciani"    node ../audit/directed2_test.js
run "2.ª implementación del flujo de turnos (base)"  node ../audit/refgame.js 60 100 3000
run "oráculo 6: construir"                  node ../audit/oracle6.js 60 0 3000
run "oráculo 7: producir, agua y contratos"   node ../audit/oracle7.js 60 0 3000
run "oráculo 8: componentes impresos y textos"   node ../audit/oracle8.js
run "oráculo 9: puntuación, bonus, objetivos y tablas impresas"   node ../audit/oracle9.js 30 0
run "oráculo 10: edificios y obras externas Leeghwater"   node ../audit/oracle10.js 120
run "oráculo 11: Colorado (puentes, asentamientos) y «hasta N»"   node ../audit/oracle11.js 150
run "oráculo 12: Geological, Far Companies, Duel y Nile (irrigación)"   node ../audit/oracle12.js 100
run "oráculo 13: invariantes, determinismo, serialización y cierre de todas las opciones"   node ../audit/oracle13.js 60
run "oráculo 14: estructura, monotonía, menús sin duplicados, orden de acciones libres"   node ../audit/oracle14.js 40
run "oráculo 15: ingresos de los tableros de Japón y Brasil (transcripción independiente de la imagen)"   node ../audit/oracle15.js
run "oráculo 16: pasada frase a frase nº 5 (Banco, patentes, contratos, energía >30, pasar)"   node ../audit/oracle16.js
run "oráculo 17: conductos y ríos de los 5 mapas (transcripción independiente de las imágenes)"   node ../audit/oracle17.js
run "oráculo 18: espacios y cabeceras de los mapas Nile/Colorado/Duel/5p"   node ../audit/oracle18.js
run "oráculo 22: producción mínima y construcción gratis"   node ../audit/oracle22.js
run "oráculo 21: need de los 71 contratos (OCR de la imagen)"   node ../audit/oracle21.js
run "oráculo 20: Wu Fang (promo)"   node ../audit/oracle20.js
run "oráculo 19: ingresos de los 5 tableros estándar"   node ../audit/oracle19.js
run "oráculo 23: Brasil — columnas libres, pérdida permanente de maquinaria, construcción gratuita y Colorado"   node ../audit/oracle23.js
run "oráculo 24: Japón — sistemas conectados y producción encadenada"   node ../audit/oracle24.js
run "oráculo 25: Brasil — Negociación (contrato de la exhibición)"   node ../audit/oracle25.js
run "oráculo 26: USA — gota que fluye por la central (presa antes que central)"   node ../audit/oracle26.js
run "oráculo 27: Alemania — segunda producción"   node ../audit/oracle27.js
run "oráculo 28: efectos de Tecnologías Avanzadas"   node ../audit/oracle28.js
run "oráculo 29: oficiales de Leeghwater y copia de Sekibo"   node ../audit/oracle29.js
run "oráculo 30: partidas completas con copias de Sekibo y oficiales de Leeghwater (1500)"   node ../audit/oracle30.js 1500
run "oráculo 31: partidas completas en todas las configuraciones (300)"   node ../audit/oracle31.js 300
run "oráculo 32: agua — fase de flujo, W1/W2 y cabeceras"   node ../audit/oracle32.js
run "oráculo 33: puntuación, fin de ronda y puntuación final"   node ../audit/oracle33.js
run "oráculo 34: tablero de gestión, Taller/rueda, Tienda, Banco y patentes"   node ../audit/oracle34.js
run "oráculo 35: Oficina de contratos y límite de 3"   node ../audit/oracle35.js
run "oráculo 36: preparación de la partida"   node ../audit/oracle36.js
run "oráculo 37: recompensas de las 71 losetas de contrato"   node ../audit/oracle37.js
run "oráculo 38: ingresos (al construir y fase de ingresos)"   node ../audit/oracle38.js
run "oráculo 39: cobertura de datos de la interfaz 3D (anclajes, texturas, rótulos)"   node ../audit/oracle39.js
run "oráculo 40: paquete PWA y modo sin conexión"   node ../audit/oracle40.js
run "oráculo 41: IA de 3 niveles y autoaprendizaje"   node ../audit/oracle41.js
run "oráculo 42: integridad del estado, guardado y determinismo"   node ../audit/oracle42.js
run "oráculo 43: exploración exhaustiva de decisiones"   node ../audit/oracle43.js
run "oráculo 44: cordura estadística del juego completo"   node ../audit/oracle44.js
run "oráculo 45: textos que ve el jugador"   node ../audit/oracle45.js
run "oráculo 46: la promesa del texto = el efecto"   node ../audit/oracle46.js
run "oráculo 47: avisos antes del efecto"   node ../audit/oracle47.js
run "oráculo 48: ninguna opción ilegal por recursos"   node ../audit/oracle48.js
run "oráculo 49: coherencia mapa ↔ reservas de los jugadores"   node ../audit/oracle49.js
run "oráculo 50: monotonía y estructura temporal"   node ../audit/oracle50.js
run "oráculo 52: tabla frase a frase (reglamento → comprobación concreta)"   node ../audit/oracle52.js
run "oráculo 53: elevación sin base solo Japón"   node ../audit/oracle53.js
run "oráculo 54: Colorado B7 energía para contratos"   node ../audit/oracle54.js
run "oráculo 51: trazabilidad reglamento → oráculos"   node ../audit/oracle51.js
run "defensivas"                          node ../audit/defensive_test.js
run "IA"                                  node ../audit/ai_test.js
run "costes: 979 200 combinaciones"       node ../audit/cost_enum.js
run "objetivos y reparto de PV"           node ../audit/objective_enum.js
run "agua, energía, pista (3,7 M)"        node ../audit/enum_test.js
run "propiedades Gennaro/Brasil"          node ../audit/props_test.js 24
run "propiedades generales + reducción"   node ../audit/props_general.js 40 0
for o in oracle oracle2 oracle3 oracle4 oracle5; do echo "== $o"; node ../audit/$o.js 9 medium 0 | python3 -c "import json,sys;print(json.load(sys.stdin)['violaciones'])"; done
echo "== modcheck"; python3 ../audit/modcheck.py | tail -1
echo "Mutaciones: python3 audit/mutate_all.py 5   |   python3 audit/mutate_auto.py 40 <semilla>"
