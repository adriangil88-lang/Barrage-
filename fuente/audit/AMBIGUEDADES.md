# Decisiones de interpretación y límites de fuente — para revisión humana

Cada punto es algo que el motor hace por interpretación, por la filosofía del juego o con una fuente no oficial. Para confirmar o corregir basta responder «vale» o «debe ser X».

## A. Interpretaciones por filosofía de diseño (el reglamento no es explícito)
1. **Geological Factor, loseta de conducto «eq»**: coste valor+1 excavadoras y valor+1 hormigoneras (McDowell: solo hormigoneras). Texto: «considera que su valor ha aumentado en 1».
2. **Sekibo copiando a Luciani**: los contratos múltiples se limitan a producciones de la Estación de turbinas (así lo dice el apéndice); el límite temporal de 4 contratos se aplica al terminar el turno con ≥4 y se pierde al cumplir.
3. **Sekibo copiando a Del Monte**: puede dejar 4 gotas en una presa de nivel 3; al terminar el turno la capacidad vuelve a 3 y las gotas permanecen.
4. **Fiesler (mínimo 4 de energía) en la 2.ª producción de Alemania**: se aplica por el texto del oficial; no hay ejemplo oficial.
5. **Conducto → cuenca en objetivos por cuenca**: cuenta en la cuenca de origen (lectura del reglamento y de la comunidad de BGG).
6. **Oficiales promo (RulesPal)**: Wu Fang sin bonos; Octavius con ficha alemana solo en la 1.ª producción; Audia con Sekibo cuenta como excamixers solo ese turno; Gennaro con Sekibo = 2 ingenieros al banco sin créditos.
7. **Negociación (Brasil)**: es una opción más dentro de la decisión de contrato de la producción (no una decisión previa).

8. **Duel, fichas de preparación**: bloquean el espacio (regla impresa definitiva de la caja y RulesPal); el PDF descargable dice «aumenta el coste». Si prefieres el PDF, basta cambiar `blocked` por un coste de 3 créditos.
9. **Elevación sin Base**: solo Japón. Corregido en el motor (antes también se ofrecía a Adler); la ficha de Adler solo fija el coste de la Base.

## B. Fuentes no oficiales o no legibles
8. **Costes K3 del Taller y S1–S3 de la Tienda de maquinaria** (ilegibles en la imagen): tomados del mod.
9. **Tablero extra del 5.º jugador**: el texto impreso exacto no es público; leído de la textura del mod (X5 y T0b). **El reglamento de 5 jugadores no tiene OCR**, por lo que no entra en la trazabilidad frase a frase.
10. **Ingresos de Japón y Brasil**: solo existen en imágenes fan-made del mod («Made by Ender V0.1»). Si el mod tiene un error, el oráculo lo reproduce.
11. **Heliport y obras externas de Colorado**: sin fuente pública; leídas del mod.
12. **Dos contratos (7f5089 = 8, f85073 = 9)**: confirmados a ojo en la imagen, no por OCR.

## C. Límites de la propia auditoría
13. La trazabilidad frase a frase (`COBERTURA_FRASES.md`) liga cada frase a una regla estrecha y a comprobaciones concretas por patrón de palabras: demuestra que existe una prueba del tema, no que cubra cada matiz de la frase.
14. No se ha probado el juego contra partidas reales de mesa ni contra otra implementación completa de las reglas escrita por otra persona.
15. La interfaz 3D (desbordes de ventanas, arrastre, dados visibles) se verificó solo con comprobaciones de código; no se ha abierto en un navegador real.
