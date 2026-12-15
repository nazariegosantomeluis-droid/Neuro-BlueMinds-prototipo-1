# Inteligencia longitudinal

Etapa 8E. Código: `src/inteligencia/longitudinal.js` (lógica pura) y `src/inteligencia/evolucion-pantalla.js` (vistas «Evolución» e «Informe» de `#aprendizaje`). Pruebas: `test/longitudinal-mapa.test.js`.

## Qué responde

| Pregunta | Función | Regla que la protege |
| --- | --- | --- |
| ¿Cómo evolucionó una habilidad sesión a sesión? | `serieHabilidad` | Precisión **sin apoyo** con intervalo de Wilson por sesión; calidad y apoyo marcados en cada punto |
| ¿Sube, baja o se mantiene? | `tendenciaDe` | Theil-Sen con IC 95 %; solo sesiones con 5 respuestas o más y calidad suficiente; con menos de 4, «insuficiente» |
| ¿Cuánto varía? | `tendenciaDe.variabilidad` | Desviación absoluta mediana de las proporciones |
| ¿En qué periodo de observación? | `periodosDe` | Tramos por fase del Protocolo o modo clínico |
| ¿Se retiene? | `retencionesDe` | Solo cuenta una sesión tras **7 días o más** sin práctica; las repeticiones del mismo día o del siguiente se cuentan aparte y **no** son retención |
| ¿Se generaliza? | `generalizacionDe` | Exige variación en al menos una dimensión (otra actividad, otra modalidad, sondas con otro ejemplar o un registro fuera de la tableta). Repetir la misma tarea → «solo misma tarea» |
| ¿Cómo va un objetivo? | `evolucionObjetivo` | Desde su creación: actividades usadas, evidencia, primeras y últimas 3 sesiones, cambios del plan y decisiones, incertidumbre por n |
| ¿Qué estrategias se aplicaron y qué se observó? | `compararEstrategias` | Descriptiva; cada fila lleva sus limitaciones («antes y después no prueba causa») |
| Informe | `informeLongitudinal` | Cada línea marcada como **hecho** o **interpretación**; las recomendaciones del sistema siempre son interpretación |

## Pantallas

- **Evolución**: carrusel de habilidades trabajadas con su mini trayectoria; cifras clave animadas; trayectoria con banda de 95 % y referencia θ*; periodos; retención; generalización por fuente; objetivos; comparación de estrategias. Cada gráfica tiene título, descripción y su tabla de datos («Ver los datos»).
- **Informe**: imprimible (o guardar como PDF desde el navegador) y descargable como HTML autocontenido. Hechos con borde continuo, interpretaciones con borde punteado y su palabra.

## Límites

Con pocas sesiones casi todo dice «insuficiente», y es lo correcto. Los registros fuera de la tableta (ACT-20) entran como observaciones con su fuente (profesional o familia), nunca como mediciones estandarizadas.
