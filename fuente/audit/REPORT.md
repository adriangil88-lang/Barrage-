# Auditoría por autojuego (IA) — Barrage digital
Script: audit/audit.js (node audit.js N nivel semilla). Cada decisión de la IA se aplica al motor y se comprueban invariantes:
recursos no negativos/finitos, ingenieros ≤ límite, bases/centrales/conductos/elevaciones del tablero = contadores del jugador (con elevaciones sin base de Japón/Adler), una presa propia por cuenca, agua ≤ capacidad, cabeceras ≥ 0, ronda ≤ 5, toda decisión con opciones, toda partida termina.
Configuraciones (12): base/nile/colorado/duel/5p con lee, far, geo, promo.
## Resultados (partidas completas, sin excepciones)
- medium: 156 partidas (≈28 000 decisiones); easy: 60 partidas (≈9 000); hard: pocas (lento).
## Fallos reales hallados y corregidos
1. Edificio privado + tecnología avanzada 742997 (acción gratuita sin ingenieros): se aplicaba el coste en créditos sin comprobar → créditos negativos. Ahora, si no puede pagar el coste o no es factible, no se usa (exp_lee.js, TASK.pbact).
## Falsos positivos descartados
- elev≠built: Adler/Japón construyen elevaciones sin base (p.jon).
- PV negativos: legítimos (casilla 0 de la pista de energía: −3 PV, ocr1.txt).
## Límites
Invariantes estructurales, no comparación frase a frase automática; las reglas por texto se auditaron al implementarlas (ver PROGRESS.md).
