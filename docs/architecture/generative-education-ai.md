# IA generativa educativa

Etapa 8C. Evoluciona el redactor de la etapa 5 (no lo duplica): mismo intermediario (`docs/servidor/redactor/`), misma limpieza de claves prohibidas, misma regla de no mandar identificadores. Código: `src/ia/tareas.js` (tareas, entradas, verificación; lo comparten tableta e intermediario), `src/ia/asistente.js` (orquestación del lado de la tableta), `src/ia/asistente-pantalla.js` (vista «Asistente IA» del plan). Pruebas: `test/ia.test.js`.

## Las diez funciones

| Tarea | Usa datos del niño | Versión local sin IA |
| --- | --- | --- |
| Explicar una recomendación | Sí | Sí |
| Resumir las sesiones recientes | Sí | Sí |
| Proponer actividades (solo del catálogo) | Sí | No |
| Crear variantes de una actividad | No | Sí (generador por reglas) |
| Adaptar instrucciones | No | No |
| Proponer apoyos visuales (solo recursos de la biblioteca) | No | No |
| Borrador de plan educativo | Sí | No |
| Oportunidades de generalización | Sí | Sí |
| Redactar el informe longitudinal | Sí | Sí (el informe ya existe sin IA) |
| Ayudar a interpretar patrones (con lecturas alternativas) | Sí | Sí |

## Arquitectura independiente del proveedor

La tableta solo habla con el intermediario. El intermediario elige el proveedor con `REDACTOR_PROVEEDOR` (`anthropic` por omisión, u `openai` para cualquier API compatible) y `REDACTOR_API_URL`. Cambiar de proveedor no toca el núcleo educativo ni la tableta. El motor cuantitativo no depende de la IA: si el proveedor, la red o el presupuesto fallan, las tareas con versión local la ofrecen, etiquetada «Versión local sin IA».

## Protección

| Requisito | Cómo |
| --- | --- |
| Claves solo en servidor | La tableta nunca tiene la clave (E-01); el intermediario la guarda |
| HTTPS | El servicio debe ser `https://`; único origen permitido por la política de seguridad |
| Consentimiento | Por niño, registrado por el profesional tras informar a la familia; se retira en cualquier momento. Las tareas sin datos del niño no lo piden |
| Minimización | Entradas construidas por tarea con datos estructurados: sin código, sin fechas (sesiones numeradas), sin texto libre del profesional (las descripciones de objetivos se reemplazan por «[objetivo del profesional]»); límite de 24 KB; el intermediario vuelve a limpiar |
| Registro | Cada tarea: fecha, tarea, modo (IA o local), bytes, proveedor, resultado y número de avisos. Nunca el contenido |
| Control de costes | 40 tareas de IA por día y tableta; `REDACTOR_MAXIMO_DIA` en el intermediario; 20 por minuto por IP; `max_tokens` por tarea |
| Errores | `pedirTarea` nunca lanza: devuelve un motivo legible y ofrece la versión local |
| Desactivar | Apagado por defecto (Ajustes); nunca en el modo de estudio |

**No se mandan datos infantiles a un proveedor externo sin revisar antes los requisitos legales, contractuales y de consentimiento** (`docs/privacy/data-governance.md`). Hoy `config/redactor.json` no publica ningún intermediario: el asistente funciona solo en su versión local.

## Calidad de las respuestas

El intermediario pide un JSON con bloques tipados: observación, dato, interpretación, propuesta, contenido generado y evidencia externa (sin verificar). `verificarSalida` en la tableta:

- Rechaza respuestas que no son el JSON esperado.
- Descarta observaciones y datos con números que no están en la entrada (la IA no puede inventar resultados); en interpretaciones y propuestas los marca «números sin verificar».
- Descarta bloques con lenguaje clínico o diagnóstico y los que mencionan actividades que no existen.
- Respeta «datos insuficientes» y lo muestra.
- Las variantes propuestas pasan además por la verificación del contrato de medición (`docs/architecture/activity-generator.md`).

Las propuestas nunca se ejecutan sobre el niño: se revisan, y las de dificultad o actividad pasan por las reglas R1 a R11 del motor si el profesional las convierte en decisión.
