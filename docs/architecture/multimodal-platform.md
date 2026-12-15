# Plataforma multimodal

Etapa 8F (biblioteca y modalidades) y 8G (3D). Cada modalidad responde a un objetivo educativo; ninguna se agrega por novedad.

## Modalidades implementadas

| Modalidad | Objetivo educativo | Dónde | Estado |
| --- | --- | --- | --- |
| Pictogramas e imágenes | Identificación, asociación, secuencias, elección | Motor de ensayos; ACT-18 y ACT-19 | En uso / prototipo |
| Audio (consigna hablada, sonidos) | Comprensión con apoyo auditivo; discriminación | Motor de ensayos (AV) | En uso |
| Voz de petición (síntesis del sistema) | Comunicación funcional | ACT-19, opcional y apagada por defecto | Prototipo |
| CAA: selección de pictograma y frase «Quiero» | Pedir con su forma de comunicación | ACT-19 | Prototipo |
| Dos interruptores sin temporizador | Acceso motor alternativo | ACT-19 (y ACT-18 por registro del adulto) | Prototipo |
| Registro del adulto | Aceptar señalar, habla, señas o dispositivo propio como respuesta | ACT-18 y ACT-19 | Prototipo |
| Secuencias interactivas | Ordenar pasos de rutinas | ACT-18 | Prototipo |
| Registro fuera de la tableta | Generalización a la vida diaria | ACT-20 | Prototipo |
| Objeto 3D opcional | Ver un objeto cotidiano desde varios ángulos antes de la tarea 2D | `docs/design/3d-experiences.md` | Evaluado; ver ese documento |

## Biblioteca de recursos

`src/biblioteca/recursos.js` normaliza `items/licencias.csv` y `items/conceptos.json`: cada recurso con tipo (pictograma, imagen, audio, escena), concepto y categoría, licencia, procedencia (origen y autor), versión (id de origen) y estado de revisión (verificado, propuesta, por revisar, retirado, sin revisión). Los recursos sin licencia o retirados no son «usables» y el constructor de variantes los rechaza. Vista: `#biblioteca?vista=recursos` con filtros por tipo, revisión y texto. Materiales generados o propios se agregarán marcados «generado» o «propio» y «sin revisión», nunca mezclados con los aprobados.

## Sensores: interfaces preparadas, nada activado

No se incorpora cámara, micrófono ni biometría. No se infieren emociones, atención, comprensión ni intención por rostro o mirada. No hay vigilancia continua. Cualquier sensor futuro entra como un **proveedor de eventos** opcional que emite eventos discretos con un contrato explícito (qué mide, qué no, validez, privacidad, consentimiento) y pasa su propia evaluación de impacto antes de una línea de código. La tabla de evaluación está en `docs/education/personalized-learning.md`.

## Realidad aumentada

Evaluada y descartada para 2027: exige cámara (ver arriba) y no hay un objetivo educativo que no se cubra con la alternativa 2D.
