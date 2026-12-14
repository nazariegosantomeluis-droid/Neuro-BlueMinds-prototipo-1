# ACT-20 «Lo uso en mi día»

Estado: **prototipo técnicamente probado, pendiente de revisión**. Contrato: `config/actividades-prototipo.json`. Código: `src/inteligencia/almacen-aprendizaje.js` (`nuevaGeneralizacion`) y la vista «Lo uso en mi día» del plan de aprendizaje. Pruebas: `test/biblioteca.test.js`.

## Para qué

Registrar oportunidades de generalización: cuándo y dónde el niño usó fuera de la tableta una habilidad trabajada. No hay pantalla para el niño: es un registro del adulto.

## Campos

| Campo | Valores |
| --- | --- |
| Habilidad | Cualquiera del mapa (salvo las fuera de alcance) |
| Contexto | Casa, aula, comunidad, terapia fuera de la tableta, otro |
| Situación | Texto breve (obligatorio) |
| Tipo de apoyo | Sin apoyo, visual, gestual, verbal, físico |
| Observación | Texto opcional, sin datos que identifiquen |
| Fuente | Observado por el profesional, reportado por la familia, reportado por el docente |
| Fecha | No puede estar en el futuro |
| Evidencia | Observación directa, reporte de otra persona, producto o registro escrito (no se guarda el archivo) |

Regla de coherencia: un reporte de la familia o del docente **no** puede marcarse como observación directa del profesional.

## Cómo se usa la información

En «Evolución» → «Generalización», cada registro aparece como **contexto** con su fuente, nunca como una precisión ni una puntuación. La generalización se afirma solo si hay variación de al menos una dimensión (otra actividad, otra modalidad, sondas o un registro fuera de la tableta). Un registro familiar no es una medición estandarizada, y la pantalla lo dice.

## Compuerta

Con un niño real, la vista muestra el registro bloqueado hasta la revisión de los especialistas; con el niño de demostración se puede usar y cada registro queda marcado «demostración».

## Preguntas para los revisores

1. ¿Los contextos y apoyos son suficientes y comprensibles para familias y docentes?
2. ¿Conviene un formato guiado para la familia (por ejemplo, tres preguntas cerradas) en lugar de texto libre?
3. ¿Qué acuerdo entre fuentes (familia y profesional) considerarían suficiente para hablar de generalización observada?
