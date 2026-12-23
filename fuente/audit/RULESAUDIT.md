# Auditoría frase a frase (oráculo) — Barrage

Script: `audit/oracle.js` (independiente: transcribe las reglas del reglamento y recalcula lo esperado). Mutaciones: `audit/mutate.sh` (12/12 detectadas).
Uso: `node audit/oracle.js N nivel semilla`. Resultado final: 72+ partidas IA vs IA en 12 configuraciones, 0 violaciones.

## Reglas verificadas
SETUP1 preparación (PV 10, ≥6 créditos y ≥6/4 maquinaria, 12 ingenieros, energía 0, rueda de 6, contratos nacionales = jugadores−1, neutrales por altura) ·
SCR1 PV 1º/2º de ronda · CRD1 track de créditos y −3 PV en casilla 0 · BON1/2 bonus de ronda incl. expansiones (≥6, −4 por sección, nunca negativo) ·
ORD1/END1 orden de turno y energía a 0 · FIN1-4 objetivos (base + Nilo + Colorado), 1 PV/5 recursos, PV por agua, desempate por energía (tie_test.js) ·
WAT1 flujo de agua (simulación independiente, todos los mapas) · HSD1 gotas de cabecera por ronda (+2 en HS2 de Nilo) · INC1 ingresos por 2ª/4ª/5ª pieza (7 PV) ·
IRR1 puntuación de riego (Nilo) · PRD1 fórmula de energía (Fiesler, bonus de acción y de central, losetas geo) y PRD2 pago/PV de conducto ajeno ·
BLD costes de Base/Elevación/Conducto/Central, tasa roja, 4º espacio, Adler/McDowell/Jordan, Japón (elevación 2/3/4 excavadoras + geo), Brasil (extras perdidos), tabla GEO (8 losetas), ingenieros (ENG1) y conservación de maquinaria (MCH1) ·
INC1 tabla de ingresos de las 7 compañías verificada contra las imágenes de los tableros · CTR1 cumplimiento de contratos (opciones, nacionales, Francia −3, Luciani, Franz, límite de 3/4 contratos) · MGT3 tablero de gestión (ingenieros, tasas rojas, mínimo de jugadores, ocupación, bonus de producción, cantidad de agua/contratos/maquinaria) · ABL1 Italia +3, Alemania segunda producción, USA energía por flujo natural ·
MGT1/2 Banco y Patentes (5 créditos + 2 ing.) · CTR-DATA texto de los 71 contratos vs efectos del motor.

## Errores reales corregidos
1. Desempate final usaba `energyLast` en vez de la energía de la última ronda.
2. Brasil: las maquinarias extra de las piezas 3ª/4ª/5ª nunca se perdían (se quitaban de un segmento ya vacío); ahora vuelven a la reserva antes de girar la rueda.
3. Geological Factor: la loseta de conducto "eq" cobraba el valor impreso; ahora valor+1 excavadoras y valor+1 hormigoneras (McDowell: solo hormigoneras). Interpretación del texto por la filosofía de diseño.
4. Preparación: con 5 jugadores se ponían 3 contratos nacionales en vez de jugadores−1 = 4.
(Anteriores, por audit.js: construcción gratuita con tecnología 742997, popups de agua/puntuación.)

5. Brasil (Far Companies): el motor NO tenía ingresos de Brasil (datos vacíos) ni el orden de construcción libre. Ahora: tabla de ingresos leída de la imagen del tablero, elección de columna al construir (coste adicional según columna, también en construcciones gratuitas), ingresos con coste opcional en créditos (popup pagar/no pagar; primero los gratuitos).

## Falsos positivos descartados
Elevación directa en espacio rojo (Japón/Adler) paga 3; Sekibo copiando Krylov; ingresos tras la acción; PV de edificios privados (Lee/Duel); Octavius (producción con bonus tras elegir); Japón con loseta geo de elevación (+1 hormigonera).

## Mutaciones
17/17 detectadas (mutate.sh; el desempate con tie_test.js).

## Pendiente de verificar por el oráculo
Efectos de técnicas avanzadas, habilidades de Países Bajos/Japón/Brasil (negociación), costes en créditos de Taller K3 y Tienda S1-S3 (ilegibles en la imagen; tomados del mod), Leeghwater (obras externas/edificios), acciones de Nilo/Colorado (puentes, asentamientos), Duel, 5p, oficiales de expansión/promo, efectos geo (gota/c3/p2/p4), nivel difícil (solo 1-2 partidas por lentitud).

## Obras externas Leeghwater (verificadas contra imagen ext_sheet.png y reglamento p.4)
- 15 losetas: costes (excavadora marrón / mezcladora gris) y recompensas coinciden con EXT en exp_lee.js.
- Dos recompensas de energía (6 con rayo = producir 6 → prodE, cuenta para contratos; 6 con flecha = avanzar marcador → e): el reglamento no las explica; se resuelve por analogía con Wind Farm (producir) y con los contratos (flecha = avance sin producir).
- Pendiente: Nilo, Colorado, Duel, 5p, oficiales promo, efectos geo, oráculo Países Bajos.

## Nilo (verificado contra reglamento r5 y página de tiles nuevos)
- Riego, losetas (efectos 2/1+1/2 maq., créditos 3/4/5, gotas 2/2/3, rueda 1/2/2, contratos ≤4/6/8, producción +0/+1/+2, construcción por área, energía 3/4/5), puntuación de riego (ejemplos del libro reproducidos), contratos, bonus, objetivo, Estación de Bombeo: OK.
- BUG 6 corregido: obra externa nile-e3 da 3 PV (laurel de la loseta) además de los PV visibles; el motor solo daba los visibles.
- Pendiente: puntos de riego por loseta (PTS) y adyacencia de áreas de riego sólo por código/imagen anterior.

## Colorado (verificado contra reglamento r6)
- Puentes (coste 1+2/previo, 1 ing no exclusivo, solo presa propia sin puente, 1 por cuenca, sin elevar), asentamientos (pago por cuenca 3/0/n con +1 PV al dueño del puente), 10 efectos de puente, 8 efectos A/B/C, contratos, bonus, objetivo, obras externas: OK.
- BUG 7 corregido: reserva de losetas B y C tenía el efecto 0 duplicado y faltaba el 7 (A: 8 distintos; B y C también 8 distintos según libro).
- Sin verificar contra imagen: costes del Heliport y de las 3 obras externas Colorado; ingenieros por espacio de asentamiento.

## Duel (reglamento r4) y Factor Geológico (ocr7)
- Duel: 8 premios I, condiciones, orden de comprobación, avance por diferencia, empate, fin de pista, puntuación final (ejemplos del libro): OK.
- DESVIACIÓN DOCUMENTADA: el PDF local dice que las losetas de preparación "aumentan el coste" (equivalente a casilla roja, +3 créditos); el motor las trata como casillas BLOQUEADAS (el icono de la loseta es una cruz roja y así lo implementa el mod). Si se prefiere el PDF, cambiar `blocked` por coste 3 en exp_duel.js.
- BUG 8 corregido: las construcciones gratuitas por efecto (contratos, obras externas, asentamientos) ignoraban los costes de la loseta geológica; ahora (RULES.freeGeo) se pagan créditos, maquinaria (a la ficha abierta sin girar) e ingenieros, y se filtran ubicaciones no pagables; el nivel +1 de conductos cuenta para "valor ≤N".
- BUG 9 corregido: obra externa Colorado "Base + Puente" cobraba maquinaria y loseta tecnológica; ahora es construcción gratuita (solo créditos rojos).
- BUG 10 corregido: asentamiento C "conducto gratis" exigía presa propia en la cuenca (el reglamento base no lo exige).
- BUG 11 corregido: construcción gratuita de elevación permitía presas con Puente (solo la obra externa Colorado lo permite).

## Apéndice Far Companies (aclaraciones tipo FAQ) vs motor
- (CORREGIDO en el oráculo 12) Antes se dio por «BUG 12» que la elevación sin base de Japón sobre casilla roja no paga 3 créditos: era una mala lectura. El texto de Japón dice que colocar en casillas rojas cuesta 3 créditos y solo la ficha avanzada 2eb9ec (Wild lvl 1) lo exime. Ahora Japón paga 3 (Adler no: su texto solo fija el coste de Base).
- OK: Base/Elevations lvl1-2 no cuentan elevaciones sin base; geológicas (coste de base no se paga en elevación sin base; coste/efecto de elevación sí); Brasil (extra obligatorio también por efectos, Jordan no puede evitarlo, Audia puede pagarlo); Adler, Del Monte, Octavius.
- Oficiales promo (Amir, Franz, Gennaro, Wu Fang, Audia): implementados según texto del mod (no hay reglamento impreso); sin comprobar contra otra fuente.

## Mutaciones nuevas (mutate.sh) y pruebas dirigidas
- M18 (rojo Japón) → detectada (BLD-elev); M20 (ingreso USA) → INC1; M21 (coste K3) → MGT3.
- M19 (Francia −3), M22 (Países Bajos presa usada), M23 (coste geo gratuito): el oráculo no las alcanza por azar (habilidades de 3ª central, raras); se cubren con pruebas dirigidas: directed_test.js (Francia, geo gratuita) y nl_test.js (Países Bajos). Ambas detectan las mutaciones.
- Oráculo: nuevo bloque ABL-NL (Países Bajos: tarea nether solo con 3ª central y Leeghwater; presa excluida).
- Falso positivo del oráculo corregido: la ficha abierta de la rueda puede ya contener maquinaria de costes geológicos pagados en construcciones gratuitas; el oráculo ahora mide solo el incremento.
- Nivel difícil: 2 partidas (offset 5000) → 0 violaciones.

## Fuentes web (2026-12-14)
- Duel, losetas de preparación: la regla impresa definitiva (BGG filepage 264591, comentario) y RulesPal confirman que BLOQUEAN la casilla; el PDF descargable («aumenta el coste») estaba desfasado. El motor ya bloquea → desviación resuelta, sin cambios.
- 5 jugadores: solo 3 contratos nacionales (RulesPal / reglamento 5.º jugador). BUG 13 corregido (core.js: antes np-1 = 4). Oráculo SETUP1 actualizado.
- Oficiales promo (RulesPal): Wu Fang sin bonos, con Sekibo 1 ingeniero al banco sin créditos; Octavius con ficha alemana solo en la 1.ª producción; Audia con Sekibo cuenta como excamixers solo ese turno; Gennaro con Sekibo = 2 ingenieros al banco sin créditos. Pendiente de contrastar con exp_promo.js.
- Sin fuente pública hallada: costes K3/S1–S3, Heliport, obras externas de Colorado, acciones del tablero de Acciones Extra del 5.º jugador (el reglamento web solo da "4 acciones arriba / producción abajo").
- BUG 14 (Sekibo + Wu Fang / Gennaro): al copiar, la acción sustituye al hueco del banco: Wu Fang cuesta 1 ingeniero en total (el de Sekibo), Gennaro 2 en total, sin créditos. Corregido en core.js/exp_promo.js.
- Franz (solo el exceso del contrato), Amir (decidir gota a gota), Octavius y Audia: coinciden con las fuentes web; sin cambios.

## ORÁCULO 2 (independiente) — audit/oracle2.js, mutaciones en audit/mutate2.sh (2026-12-15)
Método distinto al oráculo 1 (que envuelve acciones y recalcula por tarea): aquí se envuelven las FASES (agua, cabeceras, puntuación, fin de ronda, final) y se recalcula con
(a) modelo de agua por CONTEO por cuenca (entra n, caben c, pasan n−c; conservación de gotas; cabeceras vacías; capacidad = 1 + elevaciones, Del Monte nivel 3 = 4),
(b) puntuación de ronda desde el texto (6/2 PV, empate 1º reparte 8 redondeando arriba, empate 2º 1 PV, créditos por casilla, −3 PV en casilla 0, bonus del texto de la loseta con −4 PV por sección de retraso, contando piezas del MAPA),
(c) orden de turno (menos energía primero; empate invierte el orden previo), reinicio de energía,
(d) puntuación final (objetivo 15/10/5 con reparto en empate, 1 PV/5 recursos de suministro, 1 PV por gota en presas propias, ganador y desempate por energía), objetivos recalculados desde el mapa,
(e) cabeceras al empezar acciones = loseta de la ronda (ronda 5: 0).
- BUG 15 (REAL): creditsFor tomaba el MAYOR VALOR entre los umbrales alcanzados (la casilla 0 da 3) en vez del MAYOR UMBRAL → energía 1, 2 y 3 daban 3 créditos en vez de 1, 2 y 2. Corregido en core.js. (Detectado por SC-CR: 1425 violaciones antes del arreglo; 0 después.)
- Resultado tras corregir: 15 partidas medium (base/Lee/Far/geo, 2-4 j) → 0 violaciones; cobertura: WAT1 ≈27 000 cuencas, SC-VP ≈9 000, SC-CR ≈10 000, ORD1 ≈2 900, FIN-VP ≈1 000.
- Mutaciones detectadas: M1 (bug 15), M2 (lag bonus), M3 (empate de orden), M4 (recursos/4), M5 (capacidad+1). M7 (cabeceras en ronda 5) es mutante equivalente (la tabla no tiene 5.ª columna). M6 (empate 1º redondea abajo) lo cubre tie_test.js.
- Límites: el oráculo 2 no cubre Nilo/Colorado/Duel/promo en puntuación de ronda y final (el final bajo Lee se salta por los PV de edificios privados); la tabla de créditos del track viene de la lectura de imagen (DATA.energy) y no se pudo leer de nuevo.
- Oráculo 1 compartía el mismo error de interpretación de la tabla de créditos (mayor valor en vez de mayor umbral) y por eso no lo detectó; corregido en oracle.js (CRD1). Lección: dos oráculos escritos por la misma mano pueden compartir un fallo; el segundo lo cazó porque se escribió desde el texto «casilla que tu marcador ha alcanzado o superado» sin reutilizar la lectura anterior.
- Caso límite documentado (no es fallo): Sekibo copiando a Del Monte puede dejar 4 gotas en una presa de nivel 3; al terminar el turno la capacidad vuelve a 3 y las gotas permanecen. audit.js lo exime.

## Tablero de acciones extra (5J) — cambio por indicación del usuario (2026-12-15)
Fuentes web (RulesPal 5.º jugador; BGG hilo 2551142; boardgamecafe): espacios superiores = «elige UNA de las cuatro acciones ilustradas»; espacios inferiores = producción; la IA Automa usa el lado izquierdo «más barato» tras una acción de Taller/Tienda/Agua/Contratos. El usuario pide que sea IGUAL que el resto del tablero.
- BUG 16: el motor aplicaba las cuatro acciones a la vez (X5 combinado, con compra de 3 créditos deducida de la imagen). Ahora: una sola a elegir (popup x5pick), con los efectos de las plazas izquierdas del tablero principal: girar 1 gratis (K1), 1 excavadora por 2 (S1), 1 hormigonera por 4 (S2), 1 gota inmediata (W1), 1 contrato gratis (C1). Plaza inferior = producción bonus 0 (como T0).
- Pendiente: el texto impreso exacto de las cifras no es público; se tomaron los equivalentes del tablero principal. audit.js (30 partidas, 32 usos de x5pick) sin violaciones.

## Oráculo 3 (audit/oracle3.js) — legalidad y completitud del CONJUNTO DE OPCIONES
Método distinto de los oráculos 1 (coste/efecto de la opción elegida) y 2 (recálculo de fases): inspecciona `S.pending` ANTES de cada decisión y comprueba que lo que el motor ofrece es exactamente lo legal según el reglamento.
- Producción (`prodsel`/`prodn`): presa propia o neutral con ≥1 gota, conducto de cualquier color que conecte presa→central, central propia, n ≤ gotas y ≤ créditos si el conducto es ajeno; completitud de ternas legales.
- Construcción (`bloc`): base (espacio libre, 1 por cuenca), elevación (presa propia, máx. 2, sin puente/jonly), conducto (espacio libre), central (libre, 1 por cuenca); completitud con jugador «rico» (coste del conducto = 2×valor).
- Gestión (`turn`): fila libre, ingenieros, créditos (tasa + coste), nº de jugadores; completitud de filas simples (se excluyen irrigación y puentes/sets de Colorado: tienen precondiciones propias).
- **BUG 17 (real)**: `prodCandidates` ofrecía producir con presas de OTROS jugadores (59 casos en 9 partidas). Reglamento: «presa de tu color o neutral». Corregido en core.js (también en la primera presa de los sistemas conectados de Japón).
- Mutaciones (`mutate3.sh`): M1 presa ajena, M2 base doble en cuenca, M3 elevación máx. 3, M4 conducto ocupado → las 4 detectadas.
- Resultado final: 81 partidas (3 lotes × 27, 9 configuraciones) → 0 violaciones. Falsos positivos del oráculo resueltos: riego/puentes/sets, coste del conducto, jonly de Japón.

## Pasada frase a frase nº 4 (lectura directa del reglamento OCR contra core.js)
Secciones leídas y contrastadas, sin discrepancias nuevas: costes de Base/Elevación/Central/Conducto (2×valor), recursos y rueda, espacios izquierda/derecha del tablero de gestión (ambos ocupables por el mismo jugador), Banco no exclusivo, producción (presa propia/neutral, conducto ajeno 1 crédito + 1 PV por gota, energía < 1 prohibida, sin acumular contratos, un contrato por acción), contratos nacionales, flujo de agua, oficina de contratos (máx. 3, reposición al final del turno), patentes (5 créditos según la imagen de la p.19; el OCR leía 6 por error; reposición al final de ronda), puntuación de ronda, créditos por pista, tabla de bonus (la lista del apéndice 5 muestra «2 PV/central» por error de OCR; el ejemplo del propio reglamento dice 5 PV por central y el motor usa 5), fin de ronda (orden: menos energía primero, empate = invertir orden previo), puntuación final (15/10/5, 1 PV/5 recursos sin contar la rueda, 1 PV/gota en presas propias, desempate por energía de la última ronda) y los 7 objetivos base.
Pendiente de fuente: a qué cuenca pertenece un conducto para los objetivos por cuenca/área (el motor usa la cuenca de origen).

## Oráculo 4 (audit/oracle4.js) — invariantes físicos y de flujo
Método distinto de 1 (costes/efectos), 2 (fases) y 3 (conjunto de opciones): leyes de conservación y de secuencia, comprobadas en cada punto de decisión.
- Rueda: 6 segmentos; segmento abierto vacío entre acciones; modelo independiente del giro (cada ficha avanza n segmentos y sale al pasar el 6º).
- Conservación: la maquinaria (excavadoras/hormigoneras) y las losetas de tecnología nunca se pierden; nada negativo.
- Piezas: nº en el mapa == construido (bases+elevaciones sumadas por Adler/Japón; conductos; centrales); no se supera el límite del tablero.
- Turnos: juega el siguiente del orden con ingenieros; sin ingenieros no se decide; nadie actúa tras pasar. Excepciones documentadas: acciones gratuitas de oficial (Sekibo, Alberti, «turno extra» del Arquitecto de Lee).
- Resultado: 81 partidas (3 lotes × 27, 9 configuraciones) → 0 violaciones; no ha encontrado fallos nuevos del motor. Falsos positivos resueltos: Adler construye base con la acción de elevación, obra externa de Lee consume maquinaria (regla), turnos extra de oficiales.
- Mutaciones (mutate4.sh): hormigoneras no devueltas, 5 segmentos, loseta perdida, construir sin girar → las 4 detectadas.

## Oráculo 5 (audit/oracle5.js) — integridad, determinismo, guardado/carga y efectos colaterales
- S1: el estado es JSON puro (sin NaN/undefined/Set/Map/funciones) y todos los contadores son enteros; ida y vuelta JSON idéntica.
- S2 (guardar/cargar): clonar el estado en mitad de la partida y continuar con las mismas decisiones da EXACTAMENTE el mismo estado final.
- S3 (determinismo): misma semilla + mismas decisiones = partida idéntica (sin Math.random ni estado oculto).
- F1 (marco): en la fase de acciones, una decisión no cambia maquinaria/ingenieros/rueda/contratos/piezas de otro jugador; créditos/PV/energía de terceros solo en producción/contratos/efectos (conducto ajeno, flujo USA).
- F2: los PV no bajan en fase de acciones (juego base). F4: lo construido nunca desaparece ni cambia de dueño.
- Resultado: 63 partidas en niveles fácil/medio/difícil → 0 violaciones; sin fallos nuevos. Falso positivo resuelto: las rentas de la fase de ingresos se encadenan tras una decisión (no se comprueba el marco fuera de la fase de acciones).
- Mutaciones (mutate5.sh): rotar da maquinaria a otro, Math.random, Set en el estado, PV fraccionarios, estado global oculto → detectadas (la mutación «presa cambia de dueño» es equivalente tras el BUG 17: ya no es alcanzable).

## Pasada en nivel DIFÍCIL (IA 3, mayor variedad de partidas)
Oráculos 1, 2, 3, 4 y 5 ejecutados con la IA en nivel difícil (offsets 2000 y 2500; oráculo 3: 4 partidas, 4: 4, 5: 2+4, 2: 2, 1: 3) → 0 violaciones en todos. Nota: los procesos en segundo plano se detienen al acabar la respuesta; las pasadas largas se lanzan en primer plano (≤10 min) con pocas partidas.

## Ronda "Hazlo todo" (técnicas adicionales)
- **Oráculo 6 `modcheck.py`**: compara `data.js` con `save.json`/`mod.lua` del mod. Halló 2 fallos reales ya corregidos: (a) datos de las fichas de cabecera (headstream) base de91b3 y afe209 con valores cruzados por GUID duplicados en el mod (Nile/Duel); (b) preparación Geológica: 5 fichas en blanco (2 solo en Duel), el motor usaba 2. Resultado actual: 0 fallos.
- **`examples_test.js`**: ejemplos numéricos del reglamento como tests (puntuación de ronda, empate a 3 por el 1.º con redondeo hacia arriba, bonus de ronda 3, 18 recursos = 3 PV, producción con conducto ajeno, desempate de orden, energía >30, créditos por casilla, contratos nacionales por nº de jugadores, presas neutrales). 30 ok / 0 fallos.
- **`force.js`**: `FORCE="japan,brazil,octavius,..."` obliga al draft a elegir esas compañías/oficiales para ejercitar rutas raras. Escenarios probados con oráculos 1–5: 0 violaciones.
- **Cobertura (c8)**: 92 % de líneas en total (core 92,4 %). Sin cubrir en partidas normales: cadena de producción de Japón, producción de Octavius, Brasil `bz*`, opciones de Amir, construcciones de Gennaro (se ejercitan con FORCE).
- **Mutaciones `mutate_all.py`**: 20 mutaciones de reglas clave. Dos supervivientes revelaron huecos que se cerraron: el Banco no se comprobaba por exceso (oráculo 1 ahora exacto dentro de la fase de acciones) y faltaban tests de empate triple, contratos nacionales, agua de presas neutrales y créditos en la casilla 30. M14 es equivalente (solo presas/centrales llevan `red`). Resultado: 19 detectadas + 1 equivalente.
- Ajustes de oráculo 2: HS1/HS2 omitido con USA/Japón/Brasil; Japón exento del bonus base/elevación.
- **Sin verificar con fuente pública**: costes K3/S1–S3, coste/efecto Heliport, costes de obras externas de Colorado, puntos de irrigación del Nile por ficha, texto exacto del tablero extra de 5 jugadores, y a qué cuenca pertenece un conducto en los objetivos por cuenca/área (el motor usa la de origen).
- **Pendiente humano**: partida de prueba real (no la puede hacer Claude).

## Cobertura al 100 % de líneas
- Nuevo fuzzer `audit/cover.js` (todas las combinaciones de mapa/expansión/jugadores, empresas y oficiales forzados al azar, decisiones aleatorias + IA), `audit/ai_test.js` (autojuego, aprendizaje, nivel difícil), `audit/defensive_test.js` (ramas defensivas) y el escenario dirigido de la cadena de Japón en `examples_test.js` (31 ok).
- Resultado: 100 % de líneas del motor, la IA y todas las expansiones (excluido `data.js`); ramas ≈ 93 % (funciones 98 %). Solo queda una condición desconocida de Duel marcada con `c8 ignore`; el muestreo de la IA se reescribió sin ramas inalcanzables.
- **Fallo real hallado por el fuzzer**: en partidas de 5 jugadores sin Far Companies solo había 4 compañías y el draft se bloqueaba (decisión con 0 opciones). El mod incluye siempre Netherlands; ahora entra con Leeghwater o con 5 jugadores, y su poder (3.ª central) ya no depende de la bandera Lee.
- Código muerto eliminado: `techAdvId`, `rowSpaces` y ramas de cadena imposibles en la producción de Japón.
- Oráculos 1–5, modcheck y mutaciones siguen limpios tras los cambios.

## Ronda "todo lo que depende de mí" (16-dic)
Nuevas técnicas, todas sin fallos sobre el motor actual:
- **`enum_test.js` — referencia independiente + enumeración exhaustiva**: flujo de agua en 3 687 936 configuraciones de presas (dueños, niveles, agua, cuenca inicial), energía de producción (1 260 + Fiesler), créditos por casilla de la pista (46). 0 fallos.
- **`cost_enum.js`**: costes de construcción (base, elevación, central, conducto) contra una referencia del reglamento en 979 200 combinaciones de zona, valor de conducto, casilla roja, oficial (Adler, McDowell, Jordan), compañía (Brasil con huecos, Japón), técnica avanzada (67b4ee, bf97fa, cacb87, 2eb9ec) y recursos disponibles. 0 fallos.
- **`objective_enum.js`**: los 6 objetivos finales del texto del apéndice en 30 000 tableros aleatorios + reparto 15/10/5 con empates en 20 000 casos. 0 fallos.
- **`props_test.js`**: Gennaro (un espacio extra por ronda, 2 ingenieros) y Brasil (huecos 0–4) en partidas forzadas.
- **`props_general.js`**: propiedades tras cada decisión (enteros, sin recursos negativos, agua ≤ capacidad, límites de piezas, 5 rondas exactas, nunca una decisión sin opciones) con **reducción del caso** al prefijo mínimo de decisiones reproducible.
- **`mutate_auto.py`**: mutaciones automáticas (operadores y constantes) con clasificación diferencial: DET (detectada), HUECO (cambia partidas pero ningún oráculo lo vio) o EQUIV? (sin efecto observable). Hallazgos que cerraron huecos reales de los oráculos: Franz (retención de energía), Gennaro, Brasil (huecos y coste), técnica bf97fa, variantes de pago con 67b4ee, objetivo 13aa5e, Fiesler, duración de 5 rondas, límites de piezas, 3 fichas de patentes, fichas avanzadas con/sin Lee, Krylov, bloqueo de la cadena de Japón. Tras reforzar la batería esos mutantes se detectan.
- `examples_test.js` ahora tiene 44 comprobaciones; `run_all.sh` ejecuta toda la batería.
- Cobertura final: 100 % de líneas, 93,3 % de ramas, 98 % de funciones.
- **Límites que siguen**: una segunda implementación completa e independiente del juego no se hizo (las referencias cubren agua, producción, costes, objetivos, pista y reparto, pero no todo el flujo de turnos); las mutaciones EQUIV? restantes (p. ej. Sekibo copiando Gennaro con 1 ingeniero, Octavius+Fiesler) son escenarios casi inalcanzables; y sigue pendiente lo que no tiene fuente pública y la partida humana.

## Ronda 16-dic (2): segunda implementación del flujo + mutantes equivalentes
- `refgame.js`: segunda implementación independiente del flujo de turnos (jugador activo, pases, ocupación de filas, ingenieros, Banco, compras, rotación, patentes, orden de fin de ronda, reinicio de ronda, descartes, 5 rondas), en lockstep con el motor. 160 partidas base y con expansiones: 0 discrepancias. Detecta mutantes (ingenieros 12→11, desempate de orden, Banco). Construir/producir/agua/contratos se comparan por coste de fila y el resto lo cubren oráculos y enumeraciones; efectos de Sekibo/Alberti/Gennaro-build se resincronizan.
- `directed2_test.js` (30 ok): Sekibo+Gennaro con 1 ingeniero, tasa de Sekibo, límite de Luciani, Luciani con sobrante 1, construcción gratis roja, Franz r×6, gotas de agua exactas.
- Equivalentes resueltos eliminando código muerto: `damCap>0` (5f585f), Fiesler en Octavius (imposible coincidir), duplicado `fs0`, `round===1` de Franz, centinela -1 de `inform`.
- Límite: la referencia no reimplementa construir/producir/contratos completos (están en cost_enum, enum_test, objective_enum y oráculos 1-5).

## Auditoría 16-dic (3): oráculos 6 y 7 (nuevos, independientes)
- **Oráculo 6 (`oracle6.js`) — Construir.** Recalcula desde el reglamento, antes y después de cada construcción: construcciones legales ofrecidas (tecnología, tipo, límite 5/5/5/4, ingenieros 1/2/3/3, tasa de 3 créditos del 4.º espacio, coste en maquinaria y tasa roja), localizaciones legales, y el resultado (ingenieros, créditos, maquinaria a la rueda, giro y devolución, tecnología, pieza, contador e ingreso del tablero de compañía: PV, créditos, energía, excavadoras, hormigoneras, giros). 150+40 partidas, ≈1.000 construcciones y 7.700 comprobaciones de oferta: 0 violaciones; detecta 6/6 mutantes reales (ingenieros, coste de central, coste de elevación, columna de ingreso, tasa roja de central, devolución de tecnología).
- **Oráculo 7 (`oracle7.js`) — Producir, agua y contratos.** Candidatas presa→conducto→central, gotas y energía (gotas×valor + fila + bono de centrales; Fiesler), agua de TODAS las presas tras producir (la gota sigue por el río), pago y PV al dueño de un conducto ajeno, contratos ofrecidos (necesidad ≤ energía; nacionales) y efecto del contrato. 150 partidas: ≈460 producciones, 0 violaciones; detecta 6/6 mutantes (bono de centrales, Fiesler, PV al dueño, capacidad de presa, límite de gotas por créditos, necesidad del contrato).
- Alcance/limitaciones: oráculo 6 sin Brasil/Japón/Jordan/McDowell/Krylov/Sekibo/Gennaro y, en Adler, sin la elevación-como-base; oráculo 7 sin Octavius/Franz/Luciani y centrales ≥3 (poderes de 3.ª central en examples_test); las acciones que cierran la ronda se omiten (puntuación posterior). Sin expansiones.
- Falsos positivos del propio oráculo corregidos: lectura del mapa del 5.º jugador (río distinto), comparación tras cambio de ronda, contador de centrales tras construir.
- Fallos reales del motor hallados: ninguno.

## Auditoría 16-dic (4): regla de ingresos del tablero de compañía incluida en el oráculo 6
- El supuesto "el ingreso se cobra según las piezas construidas" SÍ está en el reglamento (p. 12 y p. 21: la 2.ª pieza activa el 1.er ingreso, la 4.ª el 2.º, la 5.ª el 3.º, igual para todas las compañías = 7 PV; "se recibe de inmediato y otra vez en la fase de Ingresos"; la central no da ingreso). El oráculo 6 ahora lo comprueba de forma independiente en tres niveles:
  1. **Datos**: en USA, Italia, Alemania, Francia y Países Bajos solo existen ingresos en las casillas 2.ª/4.ª/5.ª de Base/Elevación/Conducto, el 3.er ingreso es exactamente 7 PV y la central no tiene ingreso (30 comprobaciones).
  2. **Al construir**: el ingreso inmediato se calcula por la regla (n-ésima pieza), no por el índice del motor; además avisa si el motor da ingreso en otra pieza.
  3. **Fase de Ingresos**: en cada ronda se compara, por tipo de efecto, lo que el motor encola con lo que dicta la regla según las piezas construidas (≈430 comprobaciones sin violaciones).
- Detecta 3/3 mutantes (ingreso desplazado una casilla, fase de ingresos con una pieza de menos o de más).
- Excepción documentada: Japón (ingresos en las 5 casillas de Elevación) y Brasil son tableros de Far Companies y no figuran en el reglamento base; se verificaron contra la imagen del mod (modcheck.py), no contra el reglamento.

## Auditoría 16-dic (5): oráculo 8 — componentes impresos y textos, sin interpretación
Fuente primaria para cada comprobación (nada se toma del motor):
- **Tablero de gestión** (imagen mgmt0/1.png): 16 filas (ingenieros izq./dcha., tasa roja, coste, resultado, nº mín. de jugadores) + Banco ilimitado. 0 discrepancias.
- **Mapa** (imagen + consejo del reglamento «las presas más altas reciben agua primero»): 12 cuencas, espacios de presa/central, bordes rojos, orden y río. 0 discrepancias.
- **Ingresos de compañía**: casillas 1/3/4 (Japón elevaciones y Brasil: las cinco, según Far Companies). 0 discrepancias.
- **71 contratos**: intérprete independiente del texto inglés → efectos; comparado con los datos Y ejecutado en el motor (PV, créditos, energía, maquinaria, giros, gotas inmediatas/cabecera, construcciones gratis con sus restricciones, tasa roja). Contratos de Nile/Colorado contra su texto. 0 discrepancias tras la corrección.
- **Filas de Nile (irrigación) y Colorado (puente)** contra los reglamentos de las expansiones.
**Fallo real corregido (2):** el reglamento dice que el jugador «obtiene inmediatamente la recompensa»; el motor dejaba omitir (a) la colocación de gotas de contratos/ingresos y (b) la construcción gratis. Ahora son obligatorias cuando hay opción legal (solo W2/W1 admiten «una sola gota»). El oráculo lo detecta (mutantes: 5/5 detectados).
**Sin fuente impresa accesible (no verificable, sin suponer):** filas X5 y T0b del tablero extra de 5 jugadores; reparto 1/2 ingenieros por cada uno de los 10 asentamientos productivos de Colorado (solo en la imagen del mapa, que no está en los PDF).

## Auditoría 16-dic (6): oráculo 9 — puntuación y tablas impresas
Verifica, con partidas completas (mapas base, 5 jug., Nile y Colorado, con Leeghwater) y 2.160 escenarios sintéticos (casilla 0–35 × ronda 1–5 × 4 losetas de bonus × empates):
- **Pista de energía** (imágenes en0/en1): créditos por casilla (0:3 y −3 PV, 1:1, 2:2, 4:3, 7:4, 11:5, 16:6, 22:7, 29:8), secciones I–V desde 6/12/18/24/30. PV de 1.º (6) y 2.º (2), empates (suma repartida redondeando arriba; empate por el 2.º: 1 PV).
- **Bonus de ronda**: sin recompensa por debajo de 6, completa, reducida (−4 por sección de retraso) y nunca negativa. Valor de las 10 losetas según su texto del mod.
- **Fin de partida**: 8 objetivos + 2 de expansión (texto), reparto 15/10/5 con empates, recursos/5 sin contar la rueda, 1 PV por gota en presas propias, PV de edificios privados, desempate por energía de la última ronda.
- **Tablas impresas**: los 12 edificios privados (VP, coste, ingenieros, tasa, coste de acción; Heliport leído del reglamento Colorado, Pump Station del de Nile) y las 20 obras externas comprobadas (15 base + 3 Nile + 2 Colorado), textos del mod y costes de las imágenes.
Resultado: 0 discrepancias. Mutantes detectados: 12/12 (los no equivalentes). 
**Sigue sin verificarse por falta de fuente legible:** coste de excavadoras de la obra externa nº 3 de Colorado (la cifra superior es ilegible en el PDF), filas X5/T0b del tablero del 5.º jugador, reparto 1/2 ingenieros de los asentamientos de Colorado.
**Aclaración de fuente:** el reglamento no define a qué cuenca pertenece un conducto para los objetivos por cuencas; el motor usa la cuenca donde está impreso su origen (mapa), el texto del objetivo solo fija que las centrales pertenecen a la cuenca de debajo.
Efectos de tecnologías avanzadas y oficiales: ya cubiertos por los oráculos 1 y 6 (costes y efectos).

## Auditoría 16-dic (7): oráculo 10 (Leeghwater: edificios y obras externas)
Independiente del motor; transcribe de las imágenes (priv_sheet.png, ext_sheet.png, p-5.png) los costes, ingenieros, tasas y efectos.
- (A) Oferta de turno `pb`/`ew` en estados fabricados al azar. (B) Efectos de los 10 edificios y de las 15 obras externas. (B′) Costes impresos.
- (C) Obligatoriedad: «cumplir un contrato» y «coger Tecnología Especial gratis» no son opcionales (corregido en `exp_lee.js`).
- (D) Construcción de edificios: ubicaciones ofrecidas (una pieza por loseta, espacio TR marcado 3/3/3/4/4 jugadores, máx. 5 edificios), ingenieros 1/2/3/3, tasa del 4.º espacio, coste exc/mix, ficha D y maquinaria a la rueda, dueño del espacio, contadores.
Fallos reales corregidos: (1) el espacio rojo de edificios (BL/BR) no cobraba +3 créditos en la oferta/pago (`redFee`, core.js); (2) cumplir contrato y coger tecnología gratis eran opcionales.
Referencia (refgame): dos falsos positivos corregidos en el oráculo (resincronización tras turno extra con decisiones pendientes; crédito de la loseta geológica «catch1c» por agua ajena).
Mutantes detectados: sin cobro rojo, ROWMIN (2 variantes), contador de edificios.
Sin fuente legible (no se inventa): filas X5/T0b del tablero del 5.º jugador, ingenieros por Asentamiento Productivo de Colorado, dígito exc de la obra externa Colorado 3, conducto→cuenca en objetivos por cuenca.

## Auditoría 16-dic (8): los 4 puntos «sin fuente legible» → verificados con fuentes primarias
El mod de Steam trae las imágenes originales a resolución nativa (el PDF de Colorado solo a 100 ppi). Con ellas:
1. **Tablero extra del 5.º jugador (X5, T0b)**: textura 1482×774 del objeto `ae3d91`. X5 = «elige 1 de 4» (Taller: girar 1; Tienda: **3 créditos → 1 maquinaria a elegir**; Agua: 1 gota que fluye ya; Contratos: tomar 1), 2 ing. izq. / 3 der. sin tasa. T0b = turbina sin bono, 2 izq. / 3 der. con borde rojo (+3).
   **Fallo real corregido**: el motor cobraba 2 créditos por excavadora o 4 por hormigonera (valores de la tienda del tablero principal); el tablero extra dice 3 créditos por 1 maquinaria. Oráculo 8 (F) lo comprueba (opciones y pago).
2. **Ingenieros de cada Asentamiento Productivo (Colorado)**: leídos del mapa nativo 2466×3499: Montañas A1 B1 C2 C1; Colinas A1 B2 C2; Llanuras A2 B2 C2. Coinciden con el motor; oráculo 8 los comprueba uno a uno.
3. **Obra externa Colorado 3**: textura 1024×1024 de la ficha en el mod = **3 excavadoras / 3 hormigoneras** (7 PV + Elevación). Coincide con el motor; Colorado 1 (2/1) y 2 (1/2) también. Oráculo 9 ya no la marca «sin verificar». También confirmadas las Nile (2/0, 2/2, 2/3).
4. **Conducto → cuenca en objetivos por cuenca**: el reglamento dice «un Conducto activo conecta todas las Presas de la cuenca **de origen** con todas las Centrales de la cuenca de destino» y el objetivo cuenta «cuencas donde has construido piezas de cualquier tipo»; el conducto cuenta en la cuenca de origen (así lo lee también la comunidad de BGG). Es lo que hace el motor.
Falso positivo del oráculo 3 corregido (2.ª producción de Alemania excluye la central ya usada).

## (9) Oráculo 11 — Colorado: Puentes, Asentamientos y «hasta N» frente a «N»
Fuente: reglamento Colorado (pdf/r6), mapa nativo del mod (ingenieros por casilla), textos del mod. Nada se calcula con código del motor.
- (A) Oferta de Puente y de los 10 Asentamientos (ingenieros, créditos totales por cuencas cruzadas, casilla exclusiva, presa propia sin Puente en la cuenca): 300 escenarios aleatorios, 0 violaciones.
- (B) Las 10 fichas de Puente: deltas de créditos, energía, excavadoras, hormigoneras, PV, contratos privados, gotas (no fluyen / fluyen) y producción.
- (C) Pago de Asentamiento: 3 a la reserva por cuenca sin Puente, 0 si es tuyo, n al dueño rival (+1 PV para él), ingenieros por casilla.
- (D) Efecto de las 24 losetas de Asentamiento (A/B/C × 8).
- (E) Obligatorio vs «hasta N».
**Fallos reales del motor corregidos:**
1. Puente 3 («hasta 3 gotas»), Puente 4 («hasta 2 gotas que fluyen») y Asentamiento A7 («hasta 2 gotas») no permitían colocar menos: ahora ofrecen «No colocar más» (opción `upto`).
2. Asentamiento A5 («efecto de un Puente») y contrato «efecto de dos Puentes distintos» permitían no repetir: el reglamento no dice «hasta», ahora es obligatorio.
Mutaciones detectadas: coste del Puente, 2X créditos de B4, 3 PV/Puente de C5, `upto` de A7, ingenieros de H2. 
**Interpretaciones documentadas (no verificables con más fuente):** B2 «puedes colocar 1 gota en cada una de tus presas que pueda contenerla» se trata como automático (la cláusula limita la elegibilidad).


## (10) Oráculo 12 — Geological, Far Companies (Japón/Brasil), Duel y Nile (irrigación)
Fuentes: ocr7 (Geological), pdf/ocr3 + apéndice p.6 (Far Companies), r4 (Duel), r5 (Nile), imágenes nativas de las 8 losetas geológicas, las 24 de irrigación, los tableros Japón/Brasil/Duel y el mapa del Nilo. Nada se calcula con código del motor. `node audit/oracle12.js N` (≈1 min con N=100).
- (G) 13 losetas geológicas (10 en mapas de 2-4: 8 con efecto + 2 vacías), coste y efecto de cada una al construir, +1 crédito por gota, producción con 71f7c9/54d26d/b1e6c0/cad8fa.
- (J/BZ) Japón: elevación sin base, 2/3/4 excavadoras, nivel 1 y capacidad 1, 3 créditos en casilla roja salvo 2eb9ec, máx. 1 elevación sobre Base, ingresos de las 5 elevaciones, sistemas conectados (cadenas de 2 y 3, presas/centrales propias, bloqueo por presa rival), Japón+Geological (4 casos). Brasil: columnas, pérdida de maquinaria 3/4/5, ingresos, rotación, negociación.
- (D) Duel: mapa, tablas de premios y condiciones, orden de comprobación (agua → comprobar → puntuar, pistas de arriba abajo con premios ya cobrados), puntuación final, valores de contratos.
- (N) Nile: preparación (4 montones de 2 por zona, 5 losetas de puntuación con malus −1,−1,−2,−2), puntos de riego y efecto de las 24 losetas (comparadas con la imagen), fila de riego (ingeniero, casilla roja 3 créditos, presa propia no neutra con gota, quitar 1 gota, tomar loseta visible), activación (1 por turno antes o después, girada no se reutiliza, no se ofrece si no puede cumplirse), puntuación de irrigación (150 escenarios aleatorios: ganador, empates, segundo, mínimo −2, todos iguales, malus, +2 permanente), +2 gotas en la 2.ª cabecera (rondas 1-4), contratos, obras externas A/B/C, bonus, objetivo, Estación de bombeo.
**Fallos reales del motor corregidos:**
1. Loseta geológica de conducto 54d26d: el coste era valor+1; es el valor (el +1 es solo de producción, «except for the cost»).
2. Loseta 430d97: ahora coloca gotas en cabeceras que fluyen de inmediato (1.ª elevación = 1, 2.ª = 2), no «flowhere».
3. Preparación Geological: 13 losetas solo en el mapa de 4-5 jugadores; en los demás se retiran 3 vacías (quedan 10).
4. Japón: máx. 1 elevación sobre una Base; elevación sin base también en la construcción gratuita; paga 3 en casilla roja (salvo 2eb9ec).
5. Japón: sistemas conectados de 3 o más (cadenas) no estaban implementados.
6. Estación de bombeo (Nile): permitía una tercera acción de riego; el edificio da como máximo dos (la segunda desde la misma presa).
7. Geological 1ff34d: la gota era automática; el reglamento dice «can» (opcional): popup.
8. Japón: una presa neutral encima de la presa japonesa no bloqueaba la cadena de sistemas conectados.
Mutaciones detectadas: puntos de riego de una loseta, +2 gotas HS2, redondeo del 2.º puesto, −2 al último, estación de bombeo, contrato ≤8, gotas de la loseta de Montañas, coste rojo de Japón, coste de 54d26d y efecto de 430d97.
**Las «interpretaciones» anteriores quedaron resueltas con fuente (ya sin interpretación):**
- Duel, fichas de preparación: el PDF descargable dice «aumenta el coste», pero está sustituido por el reglamento impreso definitivo de la caja: «Each Setup tile forbids to build in that building space» (BGG, archivo 264591, comentarios de usuarios que recibieron la caja; rulespal.com/barrage-duel/rulebook lo recoge igual; la reseña de BGG «cannot be built on» también). Las fichas del mod muestran una X roja. El motor bloquea la casilla; oráculo D6.
- Obra externa Nile C: la propia ilustración del reglamento (pdf/r5, p.4) y la loseta del mod muestran 3 PV (laurel) + el contador de losetas visibles; la frase «total current number of visible VPs» es un resumen. Motor y oráculo (N9): 3 + PV visibles.
- Geological 430d97: el reglamento (ocr7 p.2) imprime el icono (gota con número y flecha ↓) y dice «(i.e., ① for the first Elevation, ② for the second)»; es el icono de «colocar gotas que fluyen de inmediato» del reglamento base. Motor y oráculo G1: 1.ª elevación 1 gota, 2.ª 2 gotas.
- Geological 1ff34d: el reglamento dice «you can place a Water Drop» → es OPCIONAL (antes el motor la ponía solo). Ahora sale un popup al construir y al empezar cada ronda («Colocar / No colocar»). Oráculo G4 (fallo real corregido nº 7).
- Japón, presa neutral en el espacio superior: el reglamento dice que la presa interpuesta impide la conexión porque el agua se detiene tras la primera presa (reglamento base: «If a Water Drop reaches a Dam… it will stop behind it»); una presa neutral es una Dam igual. Ahora bloquea la cadena (fallo real corregido nº 8). Oráculo J4 modo «neutral».
**Único dato sin segunda fuente:** las cifras de ingresos de los tableros de Japón y Brasil. El reglamento solo incluye una miniatura de ~100 px y no hay otra fuente pública; se verificaron una a una contra la imagen del mod (1694×1065) y el oráculo J0 las compara con esa lectura.

## (11) Oráculo 13 — invariantes, determinismo, serialización y cierre de todas las opciones
Independiente de los otros 12: no recalcula reglas concretas, sino leyes de conservación y de reglamento sobre partidas con **elecciones aleatorias** (no IA; 3 de cada 4 partidas) y partidas IA fácil/media, en 15 configuraciones (mapas base/Nile/Colorado/Duel/5 jugadores × Leeghwater/Far/Geological/promo) y 2-5 jugadores. `node audit/oracle13.js N [semilla]`.
- Invariantes cada 5 pasos y al final: enteros no negativos (créditos, maquinaria, ingenieros ≤12, PV), piezas construidas = piezas del mapa (bases+elevaciones, conductos, centrales; Japón/Adler cuentan elevación sin base), límites 5/5/5/4, no dos presas propias en una cuenca, elevaciones ≤2, dueños válidos, agua 0..capacidad, cabeceras ≥0, orden de turno = permutación, ronda 0-5, energía en la pista.
- Cierre de opciones: en 1 de cada 23 estados, **cada** opción ofrecida se ejecuta sobre una copia, sin excepción, dejando un estado válido y con opciones (no hay callejones sin salida).
- Serialización: una copia JSON y el original evolucionan idénticos tras la misma elección.
- Determinismo: repetir las elecciones desde la misma semilla da el mismo estado final.
- Textos: ninguna opción sin texto o con undefined/NaN/[object.
- Terminación: todas las partidas acaban (≤25 000 pasos).
Resultado: 200 partidas (≈18 000 opciones ejecutadas, ≈470 000 textos revisados) y 60 más en la batería: 0 violaciones tras la corrección.
**Fallo real corregido:** las opciones de construcción de edificios privados (Leeghwater) mostraban «Construir undefined con básica D» (faltaba el nombre del tipo `bld`); más de mil casos en las partidas de prueba.
Mutaciones detectadas: nombre de `bld`, contador de conductos construidos.

## (12) Oráculo 14 — estructura y monotonía
- T1 un jugador pasado nunca recibe turno; DUP menús sin opciones duplicadas (8.878 menús); M ronda monótona, energía no retrocede dentro de la ronda, piezas construidas y contratos no disminuyen, el pase no se deshace, motores ajenos intactos; R nadie pasado al empezar la ronda; W pesos aprendidos finitos; TERM todas las partidas terminan.
- ORD2 (Nile): activar una loseta de irrigación antes o después de la acción principal da el mismo estado (≈230 comprobaciones, k0/k1/k7).
- Resultado: 0 violaciones en 60 partidas; mutación de la loseta Llanuras detectada. Sin fallos de motor nuevos.
- Sin verificar: cifras de ingreso de los tableros Japón/Brasil (solo existe la imagen del mod).

## (13) Oráculo 15 — tableros de Japón y Brasil (antes «sin verificar»)
- Fuente única: las imágenes del mod (1694×1065, comprobadas por tamaño y GUID). El reglamento solo trae una miniatura, por lo que no hay segunda fuente escrita; la transcripción casilla a casilla (3 filas × 5 columnas × 2 compañías) está dentro del oráculo, independiente del motor.
- INC1/INC2/INC3: datos del motor == transcripción, incluidas las casillas vacías (Japón base 3 ingresos, elevación 5, conducto 3; Brasil 5/5/5; 5.ª casilla de Japón = 7 PV).
- INC4: cobro real en la fase de ingresos de cada casilla simple (créditos, PV, energía, excavadoras, hormigoneras), Japón acumulando las anteriores y Brasil solo la columna elegida.
- INC6: los hexágonos rojos de Brasil salen como popup con su coste (1/2/2); pagar cuesta, no pagar no cuesta.
- BZX: coste adicional por columna de Brasil (0,0,+1 exc,+1 hormigonera,+1 y +1); se exporta `brazilExtra`.
- Mutaciones detectadas 5/5 (créditos Brasil, coste del hex rojo, PV Japón, energía Japón, columna 4 de Brasil). 0 violaciones sin mutar.
- Límite que persiste: la imagen es fan-made («Made by Ender V0.1»); si el mod fuese erróneo, el oráculo lo reproduciría. No hay fuente oficial legible.

## (14) Pasada frase a frase nº 5 — lectura íntegra del reglamento base (ocr1, 64.000 caracteres) + oráculo 16
Método: leído de principio a fin (componentes, objetivo, conceptos, preparación, 5 fases, acciones de construcción y de gestión, flujo de agua, puntuación, fin de ronda, fin de partida, apéndices 1–6). Cada frase se contrastó con el motor y con el oráculo que ya la cubría (1–15); las frases sin comprobación explícita previa pasaron a `oracle16.js`.
**Hallazgo:** la frase «Pay 6 Credits» de la Oficina de patentes es un error de OCR; la imagen de la p.19 dice «Pay 5 Credits». El motor (5 créditos, 2 ingenieros) ya era correcto; se corrige la nota de la pasada nº 4, que repetía el 6. No hay cambios de motor.
**Nuevas comprobaciones (36 partidas/configuraciones cada una, 2–4 jugadores):**
- Banco: créditos = ingenieros, cualquier cantidad, no exclusivo (BANK1/BANK2). Espacios de gestión: se ocupan una vez por ronda y el mismo jugador puede ocupar izquierda y derecha (MG1/MG2).
- Sin ingenieros ⇒ pasa y no recibe turno (PASS1/2).
- Patentes: coste 5, la loseta queda en su poder, el hueco no se repone en la ronda ni se ofrece, y al final de ronda siempre 3 losetas, las no compradas se descartan y se roban del mazo I antes que del II y III (PAT1–7).
- Contratos: máximo 3 abiertos, los cumplidos no cuentan, descarta el jugador, reposición a 2 por nivel al acabar el turno (CTR1–4).
- Energía > 30: cuenta como casilla 30 para créditos y bonus, y la clasificación usa la energía total (ENE1/2).
Mutantes detectados 3/3 (energyPos, límite de contratos, créditos del Banco). 0 violaciones.
**Riesgo residual identificado:** los OCR del reglamento tienen errores de cifras (6 por 5; «9 VPs» por 5 en el 3.er puesto del objetivo). Todas las cifras del motor se contrastaron con la imagen de la página o con el mod; no queda ninguna cifra tomada solo del OCR sin contraste conocida.

## (15) Verificación de cifras del reglamento: triple lectura independiente + comprobación visual
Objetivo: que ninguna cifra del reglamento (leído por OCR) esté mal leída sin que se note. Método (script `ocr_triple_check.py`, recorte visual con `ocr_crop.py`):
1. Tres lecturas independientes de las 44 páginas escaneadas (reglamento base 28 p., Leeghwater 8, Far Companies 6, Geological 2): (O) OCR original a 200 ppp; (A) 300 ppp, segmentación automática; (C) 400 ppp en blanco y negro con realce, segmentación por columnas. Los reglamentos Duel, Nile y Colorado tienen capa de texto (no pasan por OCR).
2. Cada cifra (número o palabra-número) se compara con su contexto de 2 palabras antes y 2 después en las tres lecturas. 524 contextos numéricos; **cualquier desacuerdo entre dos lecturas se mira en la imagen original de la página.**
3. Resultado: 28 desacuerdos; los relevantes para las reglas se resolvieron en imagen:
   - Oficina de patentes: **5 créditos** (OCR: 6) — el motor ya usaba 5. Corregida la nota antigua.
   - Loseta de bonus de Central: **5 PV** por central (las lecturas dieron 2 y 3, ambas mal) — el motor usa 5.
   - Coste de Base 3/4/5 excavadoras (llanura/colinas/montaña) y «no pagar 3 créditos extra» al elevar sobre espacio rojo — coinciden con el motor.
   - Leeghwater: 5 piezas de construcción, 5 losetas de bonus a repartir, espacios 1/3 ingenieros, «pagar 3 créditos para cumplir un contrato», «pagar 2 créditos para producir 5 unidades» — coinciden.
   - Far Companies: los elevaciones sin base no cuentan como Bases/Elevaciones (niveles 1–2) — coinciden con oracle12.
   - El resto son ejemplos ilustrativos, números de página o recuentos de componentes (ya verificados contra el mod por el oráculo 8) y ruido de OCR.
**Lo que esto garantiza y lo que no:** toda cifra con desacuerdo entre lecturas está comprobada en imagen y coincide con el motor; las cifras en que las tres lecturas coinciden solo podrían estar mal si las tres fallaran igual (probabilidad muy baja, pero no nula: el caso de la loseta de Central muestra que el OCR sí se equivoca). Las tablas de datos (costes, contratos, losetas, tableros de compañía y de energía) no salen del OCR sino del mod o de las imágenes de los tableros y están verificadas por los oráculos 6, 8, 9, 10 y 15.

## (16) Oráculo 17 — conductos y ríos de los 5 mapas (hueco descubierto por mutación masiva)
**Cómo se encontró:** técnica nueva respecto a los oráculos 1–16: mutación masiva dirigida a los ficheros de expansión (`mutate_auto.py … exp_nile.js`). Cambiar el valor de producción de un conducto del mapa de Nile (`C('M1R','M1','H2',4)` → 5) **sobrevivía a los 16 oráculos**: ninguno comprobaba la tabla de conductos (origen, destino, valor) de ningún mapa; el oráculo 8 solo verificaba cuencas, espacios y el río del mapa base.
**Qué verifica `oracle17.js`:** transcripción independiente de las imágenes nativas de los mapas del mod (2466×3499): base, Nile, Colorado, Duel y 5 jugadores = **102 conductos** (20+20+20+16+26) y los **ríos** de cada mapa. Cada conducto se leyó por dos canales: el dígito de la etiqueta y el color del tubo (rojo 5, naranja 4, amarillo 3, verde 2, gris 1); el destino se siguió hasta la caja de centrales de la cuenca de llegada. Además: origen = cuenca del identificador, los conductos solo bajan de nivel (M→H→P→B), cada cuenca con espacios de conducto tiene sus dos puertos L/R, la copia del mapa de una partida nueva coincide y la **producción real** (`prodCandidates` + `prodEnergy`) usa el valor de la imagen (5 gotas × valor).
**Resultado:** 0 discrepancias — la tabla del motor era correcta en los 102 conductos y en los 5 ríos; lo que faltaba era la prueba. Mutaciones detectadas 8/8 (valor Nile, destino Nile, río Nile, valor Colorado, destino Duel, valor 5p, valor base, río base).
**Mutación masiva restante:** en Colorado sobrevivieron 2 mutantes de 2 evaluados, ambos equivalentes (un bucle que se vuelve a sobrescribir y una condición redundante `d.bridge || hasBridge`). La mutación completa es lenta (~75 s por mutante con los 17 oráculos); queda pendiente ampliarla al resto de `exp_*.js`.

## (17) Oráculos 18 y 19, barrido de mutación de datos
- Oráculo 18: espacios de construcción y cabeceras de los mapas Nile/Colorado/Duel/5p (0 violaciones, 5/5 mutantes detectados).
- Barrido `mutate_data.py` sobre `data.js`: el único superviviente (Alemania base col.1 PV 3→4) reveló que los 5 tableros estándar no tenían comprobación estática.
- Oráculo 19: transcripción independiente de los ingresos de USA/Italia/Alemania/Francia/Países Bajos desde las imágenes (3 mutantes detectados).
- **Fallo real corregido (datos):** icono marrón+gris = "maquinaria a elegir" (mach), no hormigonera. Casillas: USA conductos col.3 (2), Alemania bases col.3 (2), Japón elevaciones col.3 (1). Ahora el jugador elige por popup. Oráculos 12/15/oracle.js tenían la misma lectura errónea y se corrigieron.

## (18) Ronda de mutación sobre exp_lee / exp_nile / exp_duel + fallo del propio arnés
- Mutación (seed 77–79): Leeghwater 2/2 detectados; Nile 4/6 detectados, 2 equivalentes (`bs(1,0)`→`bs(2,0)` y bono de producción 1→2 que no cambia la viabilidad); Duel 5/6 detectados.
- **Hueco del arnés encontrado:** los oráculos 15–19 tenían la ruta del motor fija y no leían `ENGINE`, así que `mutate_auto.py` nunca los aplicaba a la copia mutada (el mutante H3L=2→3 de Duel «sobrevivía»). Corregido: ahora todos leen `ENGINE`; con el mutante el oráculo 17 lo detecta (valor, uso y energía 10→15).
- Los 18 Oficiales Ejecutivos ya tenían cobertura dirigida (oráculos 6, 7, 10, 12, directed2); no se detectaron huecos nuevos.
- Pendiente (lento, ~75 s/mutante): repetir la mutación con el arnés corregido en exp_geo, exp_far, exp_5p, exp_promo y exp_colorado.

## (19) Oráculo 20 y cierre de la ronda de mutación (Geological, Far, 5p, promo, Colorado)
- Mutación con el arnés corregido: Geological 4 detectados + 1 equivalente (comprobación defensiva inalcanzable); Far Companies 3/3; 5 jugadores 2 detectados + 1 equivalente (`bs(2,…)` = rojo igual que `bs(1,…)`); Colorado 3 detectados + 1 equivalente + 1 hueco.
- **Huecos reales encontrados (cobertura, no fallos del motor):** (1) oficial Wu Fang: coste de 1 ingeniero, oferta solo con gotas propias e ingeniero, una vez por ronda, copia por Sekibo sin ingeniero extra; (2) Colorado «Elevación gratis»: solo sobre presas propias con elevación < 2 (Japón < 1).
- Oráculo 20 (nuevo, independiente; fuente: texto del mod para Wu Fang): WU1–WU13 y COL1; 0 violaciones; los 5 mutantes de estos huecos se detectan (4/4 en exp_promo, 1/1 en exp_colorado). Añadido a run_all.sh y a la batería de mutate_auto.py.
- Motor sin cambios en esta ronda; artefacto sin cambios.

## (20) Oráculo 21 — requisito de energía de los 71 contratos, leído de la imagen
- Barrido `mutate_data.py` (190 mutantes, semillas 102–103, batería ampliada con oráculos 19 y 20): únicos supervivientes: Alemania condutos col.1 (cubierto por el oráculo 19, ya en la batería) y el `need` del contrato verde abb3bf (3→4), que ningún oráculo comparaba con la imagen.
- Oráculo 21 (`oracle21.js` + `ctr_ocr.py`): aísla el relleno morado del número de cada loseta de contrato y lo lee con OCR, independiente de los datos. 69/71 coinciden; los 2 restantes (7f5089 = 8, f85073 = 9) se confirmaron a ojo en la imagen y quedan como excepción documentada. 0 violaciones; el mutante abb3bf 3→4 se detecta.
- Resultado: los 71 `need` del motor son correctos. Motor y artefacto sin cambios.

## (21) Oráculo 22 — mutación de core.js (seeds 111–112): 4 huecos de cobertura cerrados
- 14 mutantes de core.js: 10 detectados, 4 huecos reales (no fallos del motor): (1) Elevación gratis por contrato solo en mis presas; (2) límite de la acción Producir (1 energía basta); (3) Base gratis por contrato: espacio rojo cuesta 3 créditos (se ofrece con 3, no con 2); (4) habilidad de Italia (+3 energía tras producir) y Alemania (2.ª producción) solo con ≥3 Centrales, apéndice 2 del reglamento.
- Oráculo 22: PR1–2, FB1–2, PA1–5; 0 violaciones; los 4 mutantes se detectan. Añadido a run_all.sh y mutate_auto.py.
- Motor y artefacto sin cambios.

## (22) Oráculo 23 — Brasil (Far Companies): columnas libres, pérdida permanente y construcciones gratuitas
- Origen: el mutante `bzIdx` (`&&`→`||`) de la ronda de mutación de core.js (semilla 131) sobrevivió como «equivalente» porque ninguna prueba de la batería forzaba a Brasil. Se escribió un oráculo dirigido, independiente del motor, con la fuente del reglamento Far Companies (ocr3): «para construir Bases, Elevaciones y Conductos de la 3.ª, 4.ª y 5.ª columna hay que devolver a la reserva (y perder permanentemente) 1 excavadora / 1 hormigonera / ambas; también al construir por efectos; no se puede evitar pagando créditos».
- Comprobaciones (6 semillas con Brasil × base/elev/cond × 6 patrones de columnas usadas × 8 niveles de maquinaria, ramificando cada columna): BZ1 solo columnas libres; BZ2 toda columna ofrecida es pagable; BZ3 columna usada y built+1; BZ4 la maquinaria total (reserva+rueda) baja exactamente la pérdida de la columna más el ingreso de la casilla; BZ5 sin maquinaria no se ofrece construir (ni excepciones); BZ6 si alguna columna libre es pagable, sí se ofrece (orden libre); BZ7–BZ8b lo mismo en construcción gratuita (freebuild); BZ10–BZ13 Elevación gratuita de Colorado.
- **Fallo real encontrado y corregido (motor):** la Elevación gratuita de Colorado (`TASK.colelev`) llamaba directamente a `placePiece` para Brasil: (1) no dejaba elegir columna (el motor usaba la siguiente libre; el jugador debe elegir), (2) la pérdida permanente de maquinaria de las columnas 3.ª–5.ª nunca se pagaba (se restaba de un segmento de la rueda vacío). Ahora pregunta la columna entre las libres y pagables (`bzfcol`), paga la pérdida de la reserva (`bzPayReserve`) y no deja `bzSel` colgado. El motor exporta ahora `bzIdx/bzFree/bzCanPay/bzPayReserve`.
- Mutantes: 5 de 6 detectados; el sexto (`placePiece`: `w.exc−ex.E`) era código muerto una vez corregido (todas las rutas fijan `brPaid`). Con el motor anterior el oráculo marca 3 violaciones (BZ10, BZ11, BZ12).
- Regresión completa tras el cambio: 0 violaciones en ejemplos (44), dirigidas (30), oráculos 6–23, props (1160 comprobaciones, Brasil 386), defensivas, IA.

## (23) Oráculo 24 — Japón: sistemas conectados y producción encadenada
- Fuente: reglamento Far Companies (ocr3, «Connected Systems»): presa de origen propia o neutral; cadena de 2+ sistemas; la central aguas arriba debe estar en la misma cuenca que la presa del siguiente; una presa de otro jugador o neutral en el espacio superior rompe la conexión; centrales y presas que conectan propias; valor = gotas × suma de TODOS los conductos cruzados; 1 crédito por gota y conducto ajeno (ejemplo del reglamento: 2 gotas, 2 monedas).
- Método independiente: DFS hacia abajo desde cada presa de origen (el motor construye la cadena hacia arriba) sobre 500 configuraciones aleatorias legales (como mucho una presa propia por cuenca): JC1 conjunto exacto de candidatos (2.472 cadenas ejercitadas), JC1b sin 3.ª central o sin ser Japón solo existen los directos, JC3 valor, JC4 conductos ajenos a pagar, JC5 máximo de gotas, JC6 sin candidatos duplicados, copiedJapan (Sekibo) incluido.
- **Defecto real corregido (motor):** con dos o más centrales propias en la misma cuenca de una presa propia, la cadena de Japón se generaba una vez por central, es decir, la misma opción de producción aparecía duplicada en el menú (150 de 500 configuraciones). Ahora se cuenta una sola vez. La lógica de conexión, bloqueo, valor y pago ya era correcta.
- Mutantes: 9 de 9 detectados (cadena de 1, bloqueo por neutral, bloqueo por presa inferior, central ajena, presa inicial solo propia, sin 3.ª central, copiedJapan, valor del primer conducto, pago por conducto neutral). Con el motor anterior: JC6.
- Regresión completa: 0 violaciones (ejemplos 44, dirigidas 30, oráculos 6–24, enum 3,69 M, objetivos 560.000, props 1.160, IA, defensivas, modcheck).

## (24) Oráculo 25 — Brasil: Negociación (Far Companies)
- Fuente: reglamento Far Companies, «Negotiation»: tras una acción de producción (directa o por efecto), 1 ingeniero para cumplir un contrato de la exhibición EN LUGAR de uno propio o nacional; uso opcional; el contrato se cumple al instante; apéndice Luciani: puede sumarse a los contratos de la misma producción.
- **Fallo real del motor corregido:** la Negociación era una decisión previa e independiente, y después seguía ofreciéndose además un contrato propio/nacional con la misma energía. Ahora es una opción más de la decisión de contrato de la producción (`RULES.ctrDisp`); solo con Luciani queda un segundo contrato con la energía restante, sin repetir la Negociación.
- Comprueba NG1 oferta solo con Brasil, ≥3 centrales y ≥1 ingeniero y alguna necesidad ≤ energía; NG2 contratos ofrecidos exactos; NG3 1 ingeniero, contrato cumplido, sale de la exhibición; NG4 sin Luciani no hay segundo contrato; NG5 propio/nacional no gasta ingeniero; NG6 Luciani con energía restante y sin doble Negociación; NG8 no se ofrece fuera de una producción. 180 escenarios, 0 violaciones; 9 de 9 mutantes detectados (`mutate_o25.py`); el motor anterior falla NG1/NG2.
- Sin verificar/límite: la reposición de la exhibición al final del turno depende del flujo general de turno (verificado por oráculo 16), no por este oráculo.

## (25) Oráculo 26 — USA: gota que fluye por la central
- Fuente: tablero USA (Apéndice 2): «si una gota fluye naturalmente por una de tus centrales, avanzas 1 en energía»; el ejemplo dice que la presa blanca «no podrá recogerlas y pasarán por la central roja»; y las reglas de flujo: la gota se detiene en la presa con hueco y solo si está llena «pasa y continúa».
- **Fallo real del motor corregido:** la USA cobraba +1 por la central de una cuenca ANTES de que la presa de esa cuenca retuviera la gota (cobraba aunque la gota quedara almacenada). Ahora la presa con hueco retiene primero; solo si todas las presas de la cuenca están llenas (o no hay) la gota pasa por las centrales.
- El oráculo recalcula el recorrido de ríos del mapa impreso por su cuenta en 4000 gotas aleatorias (presas con propietario/nivel/agua, centrales de varios dueños, con y sin «skipPh» tras producir): US1 energía de todos, US2 agua de presas, US3 solo USA con ≥3 centrales cobra. 0 violaciones; 7/7 mutantes detectados (`mutate_o26.py`); el motor anterior falla US1.
- Lectura de la regla (a confirmar si se tiene otra fuente): la central queda aguas abajo de las presas de su cuenca, según el ejemplo del reglamento.

## (26) Oráculo 27 — Alemania: segunda producción
- Fuente: tablero Alemania (Apéndice 2): segunda producción con OTRA central tras la primera, sin bonus de símbolo de acción ni de tu tablero (solo gotas × valor del conducto), producciones separadas para contratos; activa con la 3.ª central; ejemplo 7 + 6.
- Comprueba GE1 solo Alemania con ≥3 centrales, GE2 opcional, GE3 otra central, GE4 sin bonus, GE5 la primera sí lleva bonus, GE6 sin tercera producción, GE7 cada decisión de contrato usa la energía de su producción. 600 escenarios, 0 violaciones, 8/8 mutantes detectados (`mutate_o27.py`; un mutante exigió afinar el oráculo para usar menos gotas en la primera). Sin cambios en el motor.
- Sin verificar: interacción de la segunda producción con oficiales (Fiesler fija mínimo 4 también en la segunda, por texto del oficial); sin fuente adicional.

## (27) Oráculo 28 — efectos especiales de las Tecnologías Avanzadas
- Fuente: Apéndice 4 del reglamento (efectos de las losetas avanzadas) y texto del mod. Cada efecto de rueda, agua, créditos, energía (usable para contratos), llenar presa, producción +2, PV por avanzadas/elevaciones/centrales se dispara directamente sobre 900 estados aleatorios y se compara con la fórmula impresa calculada en el oráculo.
- Resultado: 0 violaciones, 12/12 mutantes detectados (`mutate_o28.py`), sin cambios en el motor. Un falso positivo propio: la capacidad 4 de las presas de nivel 3 corresponde a Graziano del Monte (el apéndice lo confirma al decir «si copias a Graziano Del Monte: tus presas de nivel 3 recogen hasta 4 gotas»).
- Sin verificar aquí: los efectos de coste/construcción de las avanzadas restantes (sin Ingenieros, sin maquinaria, sin penalización roja, cambio de maquinaria, tope de 5 excavadoras del conducto, edificio privado) los cubren cost_enum y los oráculos 1 y 6.

## (28) Oráculo 29 — oficiales de Leeghwater y su copia por Mahiri Sekibo
- Fuente: Leeghwater, Apéndice 4 «New Executive Officers» y la lista «Sekibo con los nuevos oficiales».
- **Fallo real del motor corregido:** Sekibo podía «copiar» a Leslie, Margot, Luciani o Tommaso pero la copia no hacía nada (el motor comprobaba solo el oficial propio). Implementado según el apéndice: Tommaso → usar un ingeniero como Arquitecto (turno extra en acciones de 1 ingeniero); Luciani → varios contratos con una producción de la Estación de turbinas y límite temporal de 4 contratos hasta cumplir uno (luego 3); Margot → acción de un Edificio privado con 1 ingeniero en el Banco sin créditos del Banco; Leslie → Obra externa sin la loseta (maquinaria al segmento abierto y giro de 1).
- Comprueba (124 escenarios): LT1/LT2 Arquitecto propio y copiado (solo 1 ingeniero, turno extra del mismo jugador, una vez por ronda, la copia caduca), LL1 límite de contratos (4 / 3 / temporal), LL2 contratos múltiples (propio, copia en Estación de turbinas, copia fuera de ella, sin oficial), LM1/LM2 Margot, LS1 Leslie (ingenieros, rueda, reserva, loseta). 0 violaciones; 15/15 mutantes detectados (`mutate_o29.py`); el motor anterior falla 5 comprobaciones.
- Interpretación (a confirmar): con Sekibo→Luciani los contratos múltiples se limitan a producciones de la Estación de turbinas (así lo dice el apéndice); el límite temporal de 4 se aplica al terminar el turno con ≥4 contratos y se pierde al cumplir uno.

## (29) Oráculo 30 — 1500 partidas completas con Sekibo y los oficiales de Leeghwater
- Partidas de 3 jugadores (Leeghwater, con Geological y promo en parte) con Sekibo y dos oficiales de {Tommaso, Luciani, Margot, Leslie, Del Monte, Adler}; las decisiones son aleatorias pero sesgadas a usar las copias (≈9000 copias, 2800 Arquitectos, 60 Margot y 57 Leslie copiadas). Tras cada decisión: contadores enteros y no negativos, capacidad de presas (salvo las 4 gotas de Del Monte), ninguna decisión sin opciones; al final: la partida acaba en la ronda 5, determinismo (misma semilla + decisiones = mismo estado) y clon idéntico. 4,5 millones de comprobaciones.
- **Fallo real del motor corregido:** Krylov (o Sekibo→Krylov) podía «copiar» la loseta especial de Leslie colocada en la rueda tras una Obra externa; esa loseta no tiene tipo de construcción y el motor lanzaba una excepción al elegir la ubicación. Ahora la loseta de Leslie no se ofrece como copia de construcción.
- Un falso positivo propio, corregido en el arnés: al forzar el oficial tras el sorteo las opciones del primer turno se habían calculado con el oficial anterior.
- Límite: sin mutación sistemática de este oráculo (es de propiedades); detecta el fallo antiguo (10 excepciones con el motor previo).

## (30) Oráculo 31 — partidas completas en todas las configuraciones
- Partidas de 2–5 jugadores sobre los 5 mapas, con Leeghwater/Far Companies/Geological/promo al azar, oficiales forzados al azar entre todos los disponibles (con Sekibo en la mitad de las partidas) y decisiones sesgadas hacia las acciones especiales; una de cada cinco partidas la juega la IA (fácil/media) para comprobar que nunca devuelve un índice inválido ni lanza excepciones.
- Tras cada decisión: contadores enteros y no negativos, capacidad de presas, propietarios válidos, límites de piezas, ninguna decisión sin opciones y ningún «undefined»/«NaN» en los textos; al final: fin en la ronda 5, determinismo, serialización JSON ida y vuelta.
- Resultado: 6700 partidas (≈23 millones de comprobaciones), 0 violaciones; sin cambios en el motor. Con el motor previo a la corrección de Krylov/Leslie detecta 13 textos «undefined» y 3 excepciones.
- Límite: es un oráculo de propiedades (no calcula puntuaciones ni reglas por su cuenta; eso lo hacen los oráculos 1–30); la IA «difícil» no se incluye por tiempo.

## (31) Oráculo 32 — agua: fase de flujo, acciones W1/W2 y fase de cabeceras
- Fuente: reglamento base («Water Management», «Water Flow», fase de cabeceras): W2 = 2 gotas en una o dos cabeceras (o solo una), fluyen en la fase de flujo; W1 = 1 gota que fluye al instante; sin límite por cabecera; la fase de flujo termina cuando todas las gotas se han colocado o salido; en la ronda 5 no se añaden gotas de cabecera.
- Comprueba WF1 reparto de agua en presas tras la fase de flujo (recorrido de ríos del mapa base transcrito aquí, con las cabeceras procesadas en ORDEN ALEATORIO: el resultado no depende del orden), cabeceras a 0 y energía de USA; WF2 W1 (todas las cabeceras posibles, la gota fluye ya); WF3 W2 (conjunto exacto de resultados de todas las secuencias de decisiones: una gota o dos, una o dos cabeceras, sin flujo inmediato); WF4 gotas por ronda y por ficha de cabecera, ronda 5 sin gotas.
- Resultado: 920 escenarios, 0 violaciones, 7/8 mutantes detectados (el otro, «ronda ≤5», es equivalente: las fichas solo tienen 4 valores); sin cambios en el motor.
- Límite: la correspondencia cabecera → cuenca y los mapas distintos del base se toman de DATA (verificados por los oráculos 17 y 18).

## (32) Oráculo 33 — puntuación de fin de ronda, fin de ronda y puntuación final
Independiente del motor (recalcula desde el texto: «Scoring», «End of Round», «End of Game», Apéndice 5). 3500 escenarios aleatorios (2–4 jugadores, 5 rondas, empates por el 1.º/2.º, fichas de Bonus de las 6 clases) y 25 600 comprobaciones; mutaciones 12/12 detectadas (`audit/mutate_o33.py`).
- SC1 PV del Energy Track (6/2; empate por el 1.º: 8 repartidos redondeando arriba; empate por el 2.º: 1 PV; solo con ≥1 energía). SC2 créditos por casilla alcanzada y −3 PV en la casilla 0. SC3 ficha de Bonus completa/reducida (−4 PV por sección de retraso, nunca negativa) y nada con energía <6; valores 5/4/4/4/4/2.
- OR1 orden de turno ascendente por energía con empates invertidos respecto a la ronda anterior. OR2 marcadores a 0 y mercado de patentes con 3 fichas.
- FN1–FN4 objetivo 15/10/5 (quien no cumple, 0), 1 PV por 5 recursos, 1 PV por gota en presas propias, ganador y desempate por energía de la última ronda.
- **Fallo real corregido (`core.js`, `TASK.final`)**: los comodines de maquinaria de la reserva personal (`p.xm`, p. ej. las 8 piezas «a elegir» de Elon Audia) no contaban como recursos en el 1 PV por cada 5. Ahora cuentan; la rueda sigue excluida.
- Se ajustó el modelo del oráculo 1 (ABL1/USA): la presa retiene la gota antes de que llegue a la central, como en el ejemplo del reglamento (misma lectura que el oráculo 26).
- Límites que quedan: la interpretación de «la rueda no cuenta» (solo la maquinaria colocada en la rueda de construcción) y el reparto del objetivo cuando nadie cumple (0 PV para todos) se toman del texto, sin FAQ que los contradiga.

## (33) Oráculo 34 — tablero de gestión, Taller (rueda), Tienda de maquinaria, Banco y Patentes
Independiente del motor (transcripción propia del tablero + simulación propia de la rueda). 2900 escenarios, 53 100 comprobaciones, 0 violaciones; mutaciones 11/11 (`mutate_o34.py`). Sin cambios en el motor.
- MG0 la tabla impresa del motor coincide con la transcripción (ingenieros, tasa roja +3, coste, mínimo de jugadores). MG1 conjunto exacto de opciones del Taller/Tienda (ingenieros, créditos, ocupación, nº de jugadores), Banco 1..ing y patentes (2 ing + 5 créditos); el resto de filas nunca más permisivas.
- MG2 ingenieros y créditos gastados; MG3 giro segmento a segmento con devolución de maquinaria y fichas de tecnología al segmento abierto; MG4 compra; MG5 Banco (1 crédito por ingeniero); MG6 patente a la reserva (cuenta como avanzada); MG7 ocupación del espacio.
- Límite: las filas de producción, agua y contratos solo se verifican como «no más permisivas» aquí (su exactitud la cubren los oráculos 7, 25–28 y 32).

## (34) Oráculo 35 — Oficina de contratos y límite de 3 contratos
Independiente del motor (transcripción propia de C1/C2/C3 y reglas de «Contract Office»). 2500 escenarios, 39 300 comprobaciones, 0 violaciones; mutaciones 10/10 (`mutate_o35.py`). Sin cambios en el motor.
- CT0 tabla impresa (1 gratis / 2 por 1 crédito; ingenieros, tasa roja +3, mínimo de jugadores). CT1 conjunto exacto de filas ofrecidas (ingenieros, créditos, jugadores, hay contratos) y ofertas = solo los privados boca arriba, nunca nacionales. CT2 ingenieros/créditos y nº de contratos tomados (acotado por los disponibles). CT3 reposición a 2 por nivel solo al final del turno, no entre las dos tomas. CT4 descarte inmediato hasta 3 abiertos, elige el jugador, los cumplidos no cuentan ni se tocan; sin descarte con ≤3.
- Límite: el límite de 4 de Luciani/Sekibo se verifica en los oráculos 29 y 30.

## (35) Oráculo 36 — preparación de la partida
Independiente del motor (texto de «General Setup», «Player Setup» y «Turn Order»). 1200 partidas (2–5 jugadores, mapas base/Nile/Colorado/5p, con y sin Leeghwater y promos; elección del draft aleatoria) y 53 500 comprobaciones, 0 violaciones; mutaciones 14/14 (`mutate_o36.py`). Sin cambios en el motor.
- SU1 6 créditos / 6 excavadoras / 4 hormigoneras (Audia: 8 comodines), 12 ingenieros, 10 PV, energía 0, rueda vacía, tecnologías básicas B/E/C/P (+D con Leeghwater, +K Krylov, +L Leslie), sin estructuras. SU2 compañías, oficiales y contratos iniciales distintos. SU3 elección horaria desde un primer jugador y turno inverso. SU4 5 bonus distintos de conjuntos válidos, 1 objetivo, cabeceras. SU5 nacionales = jugadores − 1 (2–4), 2 privados boca arriba por nivel, ningún contrato duplicado. SU6 3 presas neutrales (nivel 1 Montaña, 2 Colina, 3 Llanura) con 1 gota. SU7 3 patentes del mazo I. SU8 mapa sin estructuras de jugadores.
- Límites: el número de contratos nacionales con 5 jugadores (el motor usa 3) no está en el texto OCR disponible; las 4 fichas de cabecera elegidas se comprueban por número y unicidad, no por la tabla del Apéndice.

## (36) Oráculo 37 — recompensas de las losetas de contrato
Independiente del motor: analizador propio del texto impreso de cada loseta y ejecución de su efecto (`TASK.fx`) sobre un estado controlado, 12 repeticiones por loseta (780 ejecuciones, 8 900 comprobaciones), 0 violaciones; mutaciones 13/13 (`mutate_o37.py`). Sin cambios en el motor.
- CF1 PV, créditos, excavadoras y hormigoneras exactos (el coste rojo de una base/central gratis resta 3 créditos solo si la ubicación elegida es roja); avance de energía. CF2 rueda: giro segmento a segmento y devolución al almacén. CF3 maquinaria «a elegir»: nº de decisiones y total. CF4 gotas: nº de decisiones a cabecera y de flujo inmediato, y gotas añadidas a cabeceras. CF5 construcción gratuita: tipo de pieza, zona (Llanura / Llanura o Colina), valor máximo del conducto y pieza colocada.
- Fuera de este oráculo (cubiertas por los oráculos 8, 11 y 12): losetas de riego, puentes y «losetas C» de Colorado. CF6 avisa si aparece un texto de recompensa nuevo sin analizar.

## (37) Oráculo 38 — ingresos de las compañías estándar
Independiente del motor (tabla de los tableros transcrita de las imágenes + reglas «income»). 900 escenarios (USA, Italia, Alemania, Francia, Países Bajos), 35 800 comprobaciones, 0 violaciones; mutaciones 7/7 (`mutate_o38.py`). Sin cambios en el motor.
- IN1 ingreso inmediato al colocar cada pieza (2.ª/4.ª/5.ª de Bases, Elevaciones y Conductos) con sus efectos. IN2 fase de ingresos = suma de los activos para combinaciones arbitrarias de 0..5 piezas. IN3 efectos exactos: PV, créditos, energía, rueda (devolución al almacén), maquinaria a elegir, gotas a cabecera e inmediatas. IN4 las centrales no dan ingreso.
- Límite: los tableros de Japón y Brasil (columnas libres, pagos opcionales) se cubren en los oráculos 15, 23 y 24; los ingresos de oficiales y tecnologías, en 28 y 29.

## (38) Oráculo 39 — cobertura de datos de la interfaz 3D
Independiente del motor y de la UI (lee los anclajes, texturas y `src.html` del artefacto). 5 mapas + 70 partidas reales en 7 configuraciones, 39 300 comprobaciones, 0 violaciones tras la corrección; mutaciones 12/12 (`mutate_o39.py`).
- **Fallo real corregido (UI, `src.html`)**: 24 tipos de decisión (`advfree`, `cofferdam`, `colbrd`, `colbrt`, `colct`, `colelev`, `colrep`, `colwh`, `devoffice`, `fulfill`, `geodrop`, `irrbuild`, `irrd`, `irrfree`, `irrpost`, `irrt`, `labm`, `labseg`, `loan`, `nether`, `nlflip`, `octmore`, `pumpd`, `x5pick`) no tenían rótulo y la ventana mostraba el identificador interno (p. ej. «advfree»). Ahora todos tienen su título en español.
- UI1 anclajes de todas las presas y centrales de cada mapa; nodos L/R de cada cuenca de origen de los conductos; central anclada en la cuenca de destino. UI2 textura existente y proporción declarada = real (±1 %). UI3 Nile (3 áreas × 4 pilas + espacio de acción) y Colorado (10 asentamientos, puentes). UI4 rótulo para cada tipo de decisión del código. UI5 en partidas reales: opciones con texto legible y referencias (`loc`, `dam`, `h`) con anclaje. UI6 coordenadas dentro de la imagen.
- Límite: sigue sin probarse en un navegador real (dibujo, toques); aquí solo se verifica que los datos que la UI necesita existen.

## (39) Oráculo 40 — paquete PWA y modo sin conexión
Independiente del motor y de la UI (lee el paquete `pwa/` tal como lo servirá GitHub Pages y ejecuta `sw.js` en un entorno simulado). 43 comprobaciones, 0 violaciones; mutaciones 18/18 (`mutate_o40.py`). Sin cambios en el motor ni en la UI.
- PW1 todo fichero del paquete está en la precaché y viceversa; PW2 todo recurso local que pide la página (scripts, importmap, imágenes, `fetch`, PDFs) existe y está precacheado; PW3 ninguna URL externa (sin red no cargaría); PW4 manifiesto (standalone, `start_url` relativo, iconos con su tamaño real) y etiquetas iOS; PW5 registro con `updateViaCache:'none'`, búsqueda al volver a primer plano y cada 30 min, barra «Hay una versión nueva / Actualizar» sin recarga automática.
- PW6 service worker simulado: instalación atómica (si falla un fichero no se activa), `skipWaiting`, activación que borra solo versiones viejas `barrage-*`, respuesta desde caché ignorando `?query`, navegación → `index.html`, 503 sin red y sin caché, red si hay conexión, no intercepta otros orígenes. PW7 la versión es determinista y cambia al modificar un fichero o una imagen. PW8 tamaño total ≤ 60 MB.
- Límite: no hay navegador real; el comportamiento de iOS (cuota de caché, comprobación solo al abrir) es el descrito en la skill de actualización y no puede verificarse aquí. GitHub Pages sigue sin estar activado.

## (40) Oráculo 41 — IA de 3 niveles con autoaprendizaje
Independiente del motor de reglas (usa solo la API pública de `ai.js` y mide el comportamiento en partidas reales de 7 configuraciones: 2–5 jugadores, Leeghwater/Far/Geological/Promo, Nile, Colorado, Duel). 2264 elecciones de IA, 22 tipos de decisión, 146 comprobaciones, 0 violaciones; mutaciones 13/13 (`mutate_o41.py`). Sin cambios en el motor ni en la UI.
- AI1 el vector de rasgos `phi` tiene 64 valores finitos y acotados en todas las configuraciones; AI2 `weights.json` tiene 64 pesos finitos y acotados y no son los de fábrica (hay aprendizaje); AI3 tres niveles con temperatura y exploración decrecientes (fácil > medio > difícil) y solo el difícil simula el resto de la ronda.
- AI4 toda elección es un índice válido (con una sola opción, 0), es determinista con la misma semilla en los tres niveles y las partidas de IA avanzan sin excepción; AI5 el autojuego termina, aporta muestras y el aprendizaje reduce el error frente al resultado; AI6 la selección inicial se guía por lo aprendido y el autojuego deja preferencias que puntúan más a la combinación ganadora; AI7 fácil se aleja de la mejor opción más que medio, medio la elige mucho más que el azar y fácil explora; AI8 toda decisión opcional pasa por la política softmax sobre el valor (no hay atajo fijo).
- Límite incluido en el oráculo: la fuerza de juego (que la IA gane más cuanto más nivel) no se mide aquí, solo que la política responde al valor aprendido; la exploración épsilon se verifica por el código (AI8) además de por la conducta, porque su efecto queda tapado por la temperatura.

## (41) Oráculo 42 — integridad del estado, guardado/carga y determinismo
Independiente de las reglas (solo mira el estado y la API pública). 21 partidas en 7 configuraciones (2–5 jugadores, expansiones, Nile, Colorado, Duel), 2771 pasos, 10 563 comprobaciones, 0 violaciones; mutaciones 11/11 (`mutate_o42.py`). Sin cambios en el motor ni en la UI.
- SE1 el estado es JSON puro (sin NaN, Infinity, undefined ni funciones) a lo largo de la partida; SE2 guardar a mitad de partida, cargar desde el JSON y continuar da exactamente el mismo estado final que seguir con el original; SE3 `B.clone` es idéntico al JSON y totalmente independiente; SE4 misma semilla y mismas elecciones → mismo estado final; SE5 semillas distintas → partidas distintas; SE6 créditos, recursos, energía, ingenieros y tuberías son enteros ≥ 0 y los PV son enteros; SE7 la partida termina y no queda decisión pendiente; SE8 toda decisión tiene opciones y son JSON.
- Límite incluido: los PV pueden ser negativos (la casilla 0 de energía resta 3 PV y el reglamento no fija suelo en la pista de puntos); el oráculo solo exige entero y > −60. No se verifica la serialización a disco ni el guardado del navegador (no hay navegador real).

## (42) Oráculo 43 — exploración exhaustiva de decisiones (robustez)
Independiente de las reglas (solo mira que el motor no se rompa). 27 partidas en 9 configuraciones (2–5 jugadores, todas las expansiones, Nile, Colorado, Duel), 624 decisiones (cada tipo de decisión muestreado al menos 14 veces), 4599 opciones elegidas una por una, 10 293 combinaciones de profundidad 2 y 182 finales forzados; 25 520 comprobaciones, 0 violaciones; mutaciones 8/8 (`mutate_o43.py`). Sin cambios en el motor ni en la UI.
- EX1 elegir cualquier opción nunca lanza excepción; EX2 tras elegirla el estado sigue siendo JSON válido y hay nueva decisión o fin de partida (sin bloqueos); EX3 las opciones de una decisión son distintas; EX4 elegir en un clon no altera el original; EX5 lo mismo en profundidad 2; EX6 desde cada estado visitado la partida termina eligiendo siempre la primera o siempre la última opción (sin bucles infinitos); EX7 toda elección cambia el estado.
- Límites incluidos en el oráculo: se exploran como máximo 12 opciones por decisión en profundidad 1 y 6 en profundidad 2; las decisiones muy raras (p. ej. pago de ingreso) solo se alcanzan si salen en las partidas de muestra. Una propiedad con valor `undefined` (p. ej. `pending.neg` en `prodn`) se acepta porque JSON la descarta y equivale a ausente; no es un fallo de reglas.

## (43) Oráculo 44 — cordura estadística del juego completo
Independiente de las reglas concretas (mide partidas enteras). 240 partidas aleatorias de 2–4 jugadores + 60 con Leeghwater y Far Companies; 1205 comprobaciones, 0 violaciones; mutaciones 8/8 (`mutate_o44.py`). Sin cambios en el motor ni en la UI.
- ST1 toda partida recorre las rondas 1..5 en orden, sin saltos ni repeticiones, y termina en la 5; ST3 PV finitos y plausibles y el ganador tiene los PV máximos; ST5 equidad entre asientos: con juego aleatorio ningún asiento gana más del 55 % ni menos del 8 %; ST6 las 4 compañías del juego base, ≥ 5 oficiales y, con las expansiones, Netherlands, Japan y Brazil salen alguna vez (no hay datos inalcanzables); ST7 duración acotada (20–4000 pasos).
- Límites incluidos: la equidad se mide con juego aleatorio, no con IA fuerte (el reglamento no garantiza equilibrio exacto entre asientos); los umbrales de PV (−40..400) son de cordura, no de regla; el reglamento de 5 jugadores no está en el OCR, por eso la equidad solo se mide de 2 a 4.

## (44) Oráculo 45 — calidad de los textos que ve el jugador
Independiente de las reglas: lee los textos de las decisiones, los avisos informativos y el registro. 88 partidas en 11 configuraciones con todos los jugadores como humanos (avisos activos), 218 895 opciones, 3467 avisos, 2870 líneas de registro, 35 tipos de decisión; 1 124 066 comprobaciones, 0 violaciones tras las correcciones; mutaciones 11/11 (`mutate_o45.py`). Regresión completa (`run_all.sh`): 0 violaciones.
- **Fallos reales corregidos (motor)**: (1) el aviso «Efecto automático» mostraba «undefined fulfill», «undefined adv» y los identificadores internos `prodE`, `colRepeat2`, `colFreeBridge`; ahora dice «cumplir contratos», «tecnología avanzada gratis», «producir energía con hasta N gotas», «repetir hasta 2 veces la acción de un puente» y «puente gratis», y nunca imprime `undefined`. (2) «Descartar contrato N» no distinguía contratos con la misma necesidad: ahora muestra su texto. (3) La selección inicial («USA + oficial + contrato N») repetía textos: ahora incluye el contrato inicial. (4) Las opciones de Obra externa (pagar con préstamo, Leslie, Leslie copiada, normal) eran indistinguibles: ahora indican coste en excavadoras/hormigoneras y recompensa.
- TX1 toda opción tiene texto; TX2 ningún texto con `undefined`, `NaN`, `null`, `[object`, `Infinity` ni llaves sin sustituir; TX3 textos distintos entre opciones distintas; TX4 avisos con texto y botón único «OK»; TX5 registro limpio; TX6 ni identificadores crudos ni nombres internos de tareas; TX7 ≤ 400 caracteres para que quepa en un popup móvil.
- Límites incluidos: los textos de cartas, contratos y tecnologías son los originales en inglés del mod (no se traducen) y por eso el chequeo de nombres internos se omite en frases inglesas; los nombres de oficiales/compañías (`wufang`, `italy`) se aceptan; no se mide el desbordamiento visual real del popup (sin navegador).

## (45) Oráculo 46 — la promesa del texto = el efecto
Independiente del motor: para cada opción cuyo texto anuncia un coste o una consecuencia numérica, elige esa opción en un clon y compara el cambio real del estado con lo anunciado. 56 partidas en 7 configuraciones, 89 492 opciones verificadas (ingenieros 50 962, banco 29 517, contratos tomados 4683, descartados 2053, cabeceras 2112, pagos de construcción 146, ingresos de pago 16, obras externas con préstamo 3); 87 999 comprobaciones, 0 violaciones; mutaciones 8/8 (`mutate_o46.py`). Sin cambios en el motor ni en la UI.
- PR1 «Pagar X exc, Y horm, Z créditos»: se pagan exactamente Z créditos; PR2 «Banco: N ingenieros → M créditos»: −N ingenieros y +M créditos; PR3 obra externa con préstamo: se paga al menos lo anunciado; PR4 «Taller/Tienda/… (k ing)»: se gastan exactamente k ingenieros; PR5 el contrato elegido pasa a la mano; PR6 el contrato descartado es el elegido y sale de la mano; PR7 «Cabecera HSn» recibe una gota; PR9 «Pagar N créditos para recibir el ingreso» paga N y recibe exactamente el ingreso listado (créditos netos = N − ingreso).
- Límites incluidos: (a) en PR1 solo se comparan los créditos y solo en las 4 compañías estándar, sin Conductos ni tecnologías avanzadas, porque las construcciones devuelven maquinaria y créditos por ingresos de compañía (Japón, Brasil, Países Bajos, Francia en Conductos, tecnologías avanzadas); esos ingresos se verifican en los oráculos 37 y 38, no aquí; (b) las excavadoras y hormigoneras netas no se comparan (parte del pago pasa a la rueda); (c) PR2, PR4 y PR7 se omiten si la elección cierra la ronda (se reponen ingenieros); (d) las construcciones «Central/Base en X» no se comprueban aquí (las cubren los oráculos de construcción).

## (46) Oráculo 47 — los avisos automáticos salen ANTES del efecto y dicen la verdad
Independiente del motor. Cumple la norma «lo que el motor hace solo se anuncia con un popup + OK antes de que ocurra». 42 partidas en 7 configuraciones con jugadores humanos (1 o todos), 1301 avisos (181 de efecto automático y 168 de ronda), 3379 comprobaciones, 0 violaciones; mutaciones 8/8 (`mutate_o47.py`). Sin cambios en el motor ni en la UI.
- AV1 «Efecto automático: N créditos, M PV, …»: antes del OK el jugador no ha recibido nada y tras el OK recibe exactamente lo anunciado (créditos, PV, excavadoras, hormigoneras); AV2 «Ronda N: se añaden gotas…»: el número de ronda es el real y tras el OK el agua de las cabeceras sube exactamente según las fichas de ronda (más extras del mapa); AV4 el aviso solo se muestra a un jugador humano; AV5 con avisos desactivados no sale ninguno; AV6 los avisos son meros observadores: la misma partida con y sin avisos tiene el mismo estado de jugadores en cada punto de control y al final y las mismas decisiones.
- Límites incluidos: si hay más efectos encolados para el mismo jugador (p. ej. Luciani repite el efecto de un contrato) el OK arrastra también los siguientes y solo se exige ≥ lo anunciado; los efectos no numéricos (construcción gratis, tecnología avanzada, contratos) solo se comprueba que el aviso avance, su resultado lo verifican otros oráculos; el aviso de ronda se muestra al primer jugador humano (los demás humanos no ven un aviso propio).

## (47) Oráculo 48 — ninguna opción ofrecida es ilegal por falta de recursos
Independiente del motor. Elige TODAS las opciones (hasta 14 por decisión) de TODAS las decisiones de 88 partidas en 11 configuraciones: 12 149 decisiones, 119 539 opciones, 37 363 con precio anunciado; 156 990 comprobaciones, 0 violaciones; mutaciones 8/8 (`mutate_o48.py`). Sin cambios en el motor ni en la UI.
- OF1 tras elegir cualquier opción, créditos, excavadoras, hormigoneras, ingenieros, comodines y energía de todos los jugadores son enteros ≥ 0 y los PV enteros; OF3 el agua de cada cabecera y presa nunca es negativa; OF4 la maquinaria de la rueda es entera ≥ 0; OF5 una opción con precio anunciado («pagando C créditos», «Pagar … Z créditos», «Banco: N ingenieros») solo se ofrece si el jugador puede pagarlo.
- Límites incluidos: se exploran como máximo 14 opciones por decisión; el estado final de cada partida se valida igual; las opciones de préstamo de Loan Agency son raras (3 por 88 partidas) y su cobertura la da el mutante de obras externas; no se comprueban piezas de reserva por jugador (lo cubren los oráculos de construcción).

## (48) Oráculo 49 — el mapa y las reservas de cada jugador son coherentes en cada paso
Independiente del motor. 70 partidas en 8 configuraciones (2–5 jugadores, Leeghwater, Far Companies, Duel, Nile, Colorado; 30 de ellas con política «constructora»): 11 030 pasos, 1 628 903 comprobaciones, 0 violaciones, sin cambio de motor.
- MP1 las piezas de cada jugador en el mapa (presas, elevaciones, conductos, centrales) coinciden con lo construido en su reserva; la Elevación directa sobre un hueco vacío (Adler/Japón) cuenta como Elevación, no como Base; MP2 límites 5 Bases, 5 Elevaciones, 5 Conductos, 4 Centrales; MP3 máximo 2 Elevaciones por presa y solo con dueño (jugador o presa neutral de preparación, dueño −1); MP4 dueños válidos; MP5 el dueño de una pieza no cambia; MP6 valor y cuencas de cada conducto inmutables; MP7 agua y cabeceras enteras ≥ 0.
- Mutantes: 8/8 detectados (límite de piezas, doble elevación, conducto con valor alterado, dueño erróneo, reserva sin contar centrales, agua negativa).
- Límites incluidos: no se exige presa propia para un conducto porque el reglamento solo pide que conecte estructuras; el rendimiento de juego no se mide.

## (49) Oráculo 50 — monotonía y estructura temporal: lo que nunca puede deshacerse
Independiente del motor. 60 partidas en 8 configuraciones (30 con política «constructora»): 9 520 pasos, 304 841 comprobaciones, 0 violaciones, sin cambio de motor. Compara cada estado con el anterior.
- ML1 la ronda no baja y está en 1..5; ML2 el registro solo crece (prefijo intacto); ML3 las piezas construidas y advN nunca bajan, y sekN (copias de Sekibo, se reinicia cada ronda por diseño) solo baja al cambiar de ronda; ML4 un contrato cumplido sigue cumplido; ML5 las tecnologías (reserva + rueda) no se pierden; ML6 «pasó» no se reinicia dentro de la ronda; ML7 el fin de partida es irreversible y sin decisión pendiente; ML8 np, versión, conjunto de presas/centrales/conductos y orden de turno inmutables.
- Mutantes: 8/8 detectados (ronda que retrocede, log reescrito, construcción que baja, contrato que se deshace, partida que «revive», «pasó» que se reinicia, sekN que se reinicia, presa que desaparece).
- Límites incluidos: el motor recorta el registro a 400 líneas, así que el prefijo solo se compara por debajo de ese tamaño; no se comprueba la monotonía de créditos, energía ni PV (suben y bajan legítimamente).

## (50) Oráculo 51 — trazabilidad reglamento → oráculos (método distinto: no juega partidas)
Lee las frases de regla de los reglamentos (base, Leeghwater, Far Companies, Geological: 625 frases tras filtrar historia, créditos y ruido de OCR), las clasifica en 30 temas (`oracle51_temas.js`) y comprueba qué oráculos vigilan cada tema. Genera `audit/COBERTURA.md` con la matriz y la lista de frases sin tema.
- TR1 cada tema tiene ≥1 oráculo que existe, está en `run_all.sh` y contiene la prueba (evidencia) que dice cubrir el tema; TR2 cada `mutate_oNN.py` tiene su oráculo; TR3 frases sin tema ≤ 0; TR4 ningún tema fantasma (todos tienen frases).
- Primera pasada: 56 frases sin tema. Eran 9 de reglas (losetas de objetivo, efectos de tecnologías avanzadas, recompensas de contrato, montones de losetas de la preparación, Leslie Spencer, coste de la 5.ª columna, Geological, conductos compartidos, bonus del 2.º puesto) y 47 de historia/créditos. Las 9 ya estaban vigiladas por oráculos existentes pero no figuraban en ninguna lista; ahora sí. Ninguna frase de regla quedó sin oráculo.
- Mutantes: 8/8 detectados (oráculo borrado, oráculo fuera de run_all, evidencia borrada, tema sin frases, frase nueva sin tema, mutate sin oráculo).
- Límites incluidos: la clasificación es por TEMA (palabras clave), no por frase: que una frase pertenezca a un tema vigilado no prueba que su detalle concreto se compruebe; la matriz marca con ⚠ los temas con ≤1 oráculo con script de mutación propio (los antiguos se prueban con `mutate_auto.py`/`mutate*.sh`); el reglamento de 5 jugadores no tiene OCR y queda fuera de esta lista; las frases ruidosas del OCR (<80 % de palabras legibles) se descartan.

## (51) Oráculo 52 — tabla frase a frase: cada frase de regla → regla estrecha → comprobación concreta
Método distinto: no juega. Para cada una de las 603 frases de regla (tras quitar historia/créditos) busca una regla estrecha (`oracle52_reglas.js`, 58 reglas con patrón de frase + oráculo + identificador de comprobación que debe existir en el código y estar en `run_all.sh`) o una cita literal en los comentarios de los oráculos. Escribe `audit/COBERTURA_FRASES.md`.
- Resultado: **587 de 603 frases probadas (97,3 %)**; 16 solo por tema (fragmentos de OCR y texto de ambientación); 0 sin ninguna vigilancia. Antes de añadir reglas estrechas la cifra era 69 %: las 186 restantes ya tenían oráculo, pero no estaban ligadas a un identificador concreto.
- FS1 toda comprobación citada existe; FS2 ≥ 97 % de frases probadas; FS3 cada regla casa con ≥1 frase. Mutantes 8/8.
- Límites incluidos: «probada» significa que existe una comprobación del tema ligada por patrón, no que cubra todos los matices de la frase; el reglamento de 5 jugadores no tiene OCR. Ver `AMBIGUEDADES.md` para lo que requiere confirmación humana.

## (52) Pasada frase a frase nº 6 — oráculo 53 y un fallo real del motor corregido
Lectura secuencial del reglamento base (preparación, las 5 fases, acciones de construcción/gestión, producción, contratos, agua, puntuación, fin de partida y los Apéndices 1–6) y del apéndice de Far Companies, comparando cada regla con el motor.
- Preparación comprobada contra el estado inicial (2–4 jugadores): 6 créditos/6 excavadoras/4 hormigoneras/12 ingenieros, 10 PV, contratos nacionales = jugadores − 1, 5 losetas de bonus, 4 cabeceras, presas neutrales de nivel 1/2/3 en Montañas/Colinas/Llanuras con 1 gota. Objetivo 15/10/5: el OCR del reglamento lee «9» en una frase pero el Apéndice 6 dice «5» (lectura directa del texto).
- **Fallo real corregido (`core.js`)**: a un jugador con el oficial **Wilhelm Adler** de cualquier compañía se le ofrecía «Elevación sin Base» (Elevación directa en un hueco vacío). Esa mecánica es de **Japón** (Far Companies); la ficha de Adler dice solo «Your Bases always cost 3 Excavators, regardless of where you build them», y la frase del apéndice de Far («el coste de las Elevaciones no cambia aunque se coloquen directamente») es la interacción Japón+Adler. Lo destapó el oráculo 49 (una presa «jonly» de USA+Adler). Ahora solo Japón puede.
- Oráculo 53: 90 partidas en 6 configuraciones, 15 359 pasos, 31 partidas con Adler no japonés, 7 543 presas sin base de Japón: AD1 ninguna compañía que no sea Japón tiene presas «sin base» ni se le ofrece la opción; AD3 cobertura; AD4 a Adler no japonés nunca se le ofrece. Con el motor anterior detecta 5 891 violaciones. Mutantes 5/5.
- Ajustes de oráculos al cambiar los caminos de las partidas: oráculo 46 (PR3) descuenta de la pérdida de créditos los créditos de la recompensa anunciada de la obra externa (falso positivo); oráculo 42 acepta `undefined` directo en `pending` (límite ya documentado en el 43; SE2 comprueba guardar/cargar), SE5 compara sin `opts` y se añade SE9 (pagos de ingresos) porque los mutantes 7 y 8 dejaron de detectarse; vuelven a 11/11.
- Regresión completa (`run_all.sh`): 0 violaciones tras los ajustes. PWA reconstruida (`barrage-175cae0ddb`).
- Límites: la lectura secuencial de Leeghwater (ocr2) y Geological (ocr7) no se repitió en esta pasada: dependen de los oráculos 10, 12, 29 y 30 y de la tabla `COBERTURA_FRASES.md`; lo que requiere confirmación humana está en `AMBIGUEDADES.md`.

## (53) Pasada frase a frase nº 7 — expansiones y apéndices (cierre de la lectura secuencial)
Lectura secuencial de todos los reglamentos y comparación con el motor: Leeghwater (ocr2, completo), Far Companies (ocr3, completo), Geological (ocr7, completo), Duel (r4), Nile (r5, tablas y puntuación) y los apéndices del reglamento base (1–6). Sin discrepancias nuevas.
- Leeghwater: los 10 edificios privados existen con su acción (Relé: 1 crédito → +4 energía sin contratos; Parque eólico: 2 créditos → 5 energía válida para contratos; Agencia de préstamos: créditos = maquinaria × 2; Presa de contención: gota en presa neutral o propia; Financiera +5; Fábrica de robots 1 crédito → 2 maquinarias; etc.), las 3 acciones nuevas, las obras externas (2 ingenieros, maquinaria solo de la reserva) y el poder de Países Bajos (tras producir, 1 gota de la reserva en una presa propia distinta de la usada; desde la 3.ª central). Cubiertos por los oráculos 10, 29 y 30.
- Geological: las 8 losetas con efecto (coste y efecto de cada una), las 5 vacías (se quitan 3 salvo mapa de 4-5 jugadores) y la retirada de las losetas de central en Montañas coinciden con el motor (oráculo 12, G0–G4).
- Duel: neutrales (Base y Base+Elevación), fase de comprobación (diferencia de valores, empate no mueve, premios al alcanzar la casilla, extremo ignora pasos extra), 6 condiciones con sus valores, puntuación final por casilla. Las losetas de preparación BLOQUEAN la casilla (regla impresa definitiva; el PDF descargable está desfasado): decisión ya documentada.
- Nile: +2 gotas en el nacimiento, riego solo con presa propia (nunca neutral), losetas de puntuación con malus −1/−1/−2/−2, reparto (3 PV + visibles; mitad redondeada abajo; −2 al último; empates) comprobados por el oráculo 12 (N0–N11).
- Hallazgo de esta ronda: ver sección (52) (Elevación sin Base solo Japón). Nada más.
- Límites incluidos: Colorado (r6) no se releyó frase a frase en esta pasada (lo cubren el oráculo 11 y la tabla `COBERTURA_FRASES.md`); el reglamento de 5 jugadores no tiene OCR; la prueba visual en el iPhone y la comparación con partidas reales de mesa siguen pendientes.

## (54) Pasada frase a frase nº 8 — Colorado (r6.txt), lectura completa
Leído entero el reglamento Colorado contra `exp_colorado.js`: acción Puente (1 ingeniero, espacio no exclusivo, coste 1 + 2 por Puente ya construido, solo presa propia sin Puente, un Puente por cuenca, sin Elevación sobre Puente), Asentamientos (coste por cuenca cruzada: 3 a la reserva / 0 propio / n al dueño + 1 PV), las 10 fichas de Puente, las 24 losetas de Asentamiento (A/B/C), contratos, obras externas, bonus (5 PV por Puente), objetivo (Bases y Elevaciones de presas con Puente) y el Heliport.
- **Fallo real corregido**: loseta de Asentamiento tipo B nº 8 («Mueve tu marcador 3 pasos por cada Central… PUEDES usar esa cantidad de Energía para cumplir Contratos», con el ejemplo del contrato de 5 cumplido con 6). El motor movía la energía pero no ofrecía cumplir contratos. Ahora se ofrece (exp_colorado.js, setFx B7). Oráculo nuevo 54 (CB1–CB5) con 192 escenarios y 5 mutantes (5/5); con el motor antiguo falla.
- Contraste comprobado (CB5): la ficha de Puente «Mover 5 de energía» y las demás losetas de energía sin esa frase NO permiten contratos.
- Regresión completa `run_all.sh`: 0 fallos.
- Límites (siguen en AMBIGUEDADES.md, sección B): posición exacta de los espacios de Asentamiento e ingenieros (leídos de la imagen del mapa), reglamento de 5 jugadores sin OCR.
