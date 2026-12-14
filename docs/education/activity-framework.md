# Marco de actividades

Etapa 7 (marco y brechas) y etapa 5 (biblioteca). Las actividades existentes (ACT-01 a ACT-17) siguen su ficha en `fichas/` y su motor de ensayos; este marco define cómo se agrega una nueva sin reescribir el motor central.

## Una actividad nueva no entra sin estos 16 campos

| # | Campo | Dónde vive |
| --- | --- | --- |
| 1 | Objetivo educativo | `objetivo` de la ficha |
| 2 | Habilidad asociada | `config/mapa-habilidades.json` (`actividades` de la habilidad) |
| 3 | Fundamentación | `evidencia` de la ficha, con referencias o «pendiente» |
| 4 | Instrucciones | `mecanica` y consignas (`consignaAV`) |
| 5 | Materiales | Ítems en `items/` con licencia en `items/licencias.csv` |
| 6 | Estímulos | Ítems generados por `tools/build-items.mjs` |
| 7 | Respuestas | `tipoRespuesta` |
| 8 | Criterios de corrección | Del motor de ensayos según `tipoRespuesta` |
| 9 | Niveles de dificultad | `bandas`, del más fácil al más difícil |
| 10 | Adaptaciones | `modalidades`, apoyos, límites de tiempo |
| 11 | Reglas de finalización | `ensayosPorBloque`, límite de 15 minutos (INV-8), pausa |
| 12 | Registro de datos | Columnas del registro por ensayo (no se agregan columnas sin decisión) |
| 13 | Indicadores asociados | A1 a A12 que aplican, `lecturasPermitidas` y `lecturasNoPermitidas` |
| 14 | Requisitos de validación | Revisión clínica de ítems; estado del Catálogo |
| 15 | Referencias | En `evidencia` y en el Catálogo |
| 16 | Revisión humana | `items/revision.json` y aviso «sin revisión clínica» hasta aprobarla |

Versionado: cada ficha tiene `version` y su huella en `fichas/huellas.json`; una prueba falla si cambia sin actualizar la huella.

Para enchufar una actividad: ficha + ítems + módulo de pantalla en `src/activities/` registrado en `PANTALLAS` (`src/catalogo.js`) + habilidad en el mapa. El motor adaptativo la toma sola: lee las observaciones por actividad y las relaciona con las habilidades del mapa.

## Brechas del mapa (14 dic 2026)

Calculadas por `brechas(mapa)`: **comunicación expresiva, autonomía, habilidades adaptativas y aprendizaje funcional** no tienen actividad. Atención conjunta e imitación quedan fuera de la tableta a propósito.

## Tres actividades diseñadas para las brechas

Diseño para la revisión de los especialistas. **No están implementadas**: el contenido clínico necesita revisión antes de llegar a un niño, y la fotografía de rutinas reales la consigue el equipo.

### ACT-18 «Mi rutina» (habilidades adaptativas, HAB-HA-01)

| Campo | Propuesta |
| --- | --- |
| Objetivo | Describir si el niño ordena los pasos de una rutina diaria conocida representados con imágenes. |
| Fundamentación | Apoyos visuales y horarios visuales como práctica con evidencia (búsquedas del proyecto, oct 2026); reutiliza la mecánica de ACT-10. |
| Instrucciones | Aparecen los pasos desordenados; el niño los toca en orden. El terapeuta elige la rutina que el niño vive. |
| Materiales | Fotografías o pictogramas ARASAAC de 4 rutinas (lavarse las manos, vestirse, guardar juguetes, prepararse para comer). |
| Respuestas | Secuencia (`unidadDelBloque` como ACT-10). |
| Corrección | Orden igual al de la rutina; se registra la primera posición fallida. |
| Bandas | B1 2 pasos; B2 3; B3 4; B4 4 pasos con uno que no pertenece. |
| Adaptaciones | V o AV; el terapeuta puede mostrar el primer paso. |
| Finalización | 6 rutinas por bloque o la pausa. |
| Indicadores | Acierto por rutina; lectura no permitida: «Es independiente en su rutina». |
| Generalización | La rutina real la registra el profesional (HAB-HA-01, fuera de la tableta). |

### ACT-19 «Elige y pide» (comunicación expresiva y autonomía, HAB-CE-01 y HAB-AU-01)

| Campo | Propuesta |
| --- | --- |
| Objetivo | Ofrecer al niño elegir entre opciones y pedir con un pictograma; registrar sus elecciones. |
| Fundamentación | Comunicación aumentativa y alternativa (PECS, dispositivos generadores de voz) con evidencia para la comunicación funcional en niños mínimamente verbales, con calidad de estudios variable (búsquedas del proyecto, oct 2026). |
| Diferencia clave | **No hay respuesta correcta.** No tiene precisión ni criterio de dominio; mide elecciones y si se usó el pictograma. El motor no la usa para dificultad. |
| Instrucciones | Aparecen 2 a 4 pictogramas de cosas que el terapeuta tiene a la mano; el niño toca uno y la tableta lo dice en voz alta (opcional). El terapeuta entrega lo elegido. |
| Bandas | B1 2 opciones; B2 3; B3 4; B4 frase «Quiero + objeto». |
| Registro | Elección, tiempo, si el terapeuta entregó; sin calificar. |
| Lectura no permitida | «Prefiere X»: una elección en la tableta no es una preferencia estable. |

### ACT-20 «Lo uso en mi día» (aprendizaje funcional, HAB-AF-01)

Registro del profesional, no una actividad en pantalla: para cada concepto dominado en ACT-02, una casilla «lo usó fuera de la tableta» con contexto (casa, aula, otro). Alimenta la generalización funcional que la tableta no puede medir.

## Lo que no se agrega

Actividades sin objetivo ni habilidad, actividades que solo suben el número del catálogo, actividades con recompensas coercitivas, comparaciones con otros niños o presión por velocidad.
