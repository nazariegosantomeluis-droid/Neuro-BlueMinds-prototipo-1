# Guardas de la inteligencia

Etapa 7. Código: `src/inteligencia/reglas.js` (nivel 1). Cada regla tiene una prueba en `test/inteligencia.test.js`. Una recomendación bloqueada no se descarta en silencio: aparece en «Lo que el motor no recomendó y por qué» con su regla.

## Reglas de nivel 1

| Regla | Qué impide |
| --- | --- |
| R1 | Cualquier recomendación en el modo de estudio (el motor ni siquiera calcula el perfil) |
| R2 | Planear sesiones sin consentimiento vigente |
| R3 | Proponer cambiar una banda que el terapeuta fijó |
| R4 | Cambiar más de un nivel o ir a una banda que no existe |
| R5 | Cambiar la dificultad con datos de calidad baja |
| R6 | Cambiar la dificultad con datos insuficientes |
| R7 | Respaldar una recomendación con un componente no habilitado en el registro de modelos (los exploratorios solo describen) |
| R8 | Proponer por su cuenta actividades de investigación (ACT-12, ACT-13) salvo que estén en un objetivo activo del profesional |
| R9 | Proponer audio si el contexto dice «evitar el audio» |
| R10 | Subir la dificultad cuando hay señales de malestar o cansancio |
| R11 | Mostrar una recomendación sin sus siete respuestas |

## Guardas estructurales (no son reglas, son el diseño)

| Guarda | Dónde |
| --- | --- |
| El motor no actúa en la sesión ni importa C8, C9 o el motor de ensayos | Prueba de importaciones |
| Un solo niño por análisis | `analizar` lanza `MotorError` |
| Sin red, sin escritura | `motor.js` es lógica pura |
| La velocidad no decide | Prueba: mismos aciertos con tiempos distintos dan el mismo estado |
| Procedencia en cada dato | Prueba: todo dato tiene una de las 5 procedencias |
| Lo escrito por el profesional se muestra escapado | Prueba con `<img onerror>` |
| Sin parámetros que se ajusten solos | Parámetros congelados con huella; cambio = versión nueva |
| Sin decisiones de alto impacto autónomas | Toda recomendación espera la decisión del profesional |

## IA generativa (nivel 3)

Ver `docs/architecture/ai-orchestration.md`: solo redacta sobre lo que pasó el nivel 1, sin identificadores, sin hablar con el niño, sin diagnosticar, sin inventar evidencia, siempre marcado como borrador generado y con revisión humana.

## Lenguaje

Lecturas no permitidas en toda la pantalla: diagnósticos, rasgos («tiene buena atención»), comparaciones con otros niños, causalidad desde antes y después, «capacidad» o «potencial». Lo que se dice: lo que hizo en la tarea, con su n y su intervalo.
