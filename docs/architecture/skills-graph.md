# Mapa de habilidades

Etapa 7. Archivo de datos: `config/mapa-habilidades.json` (versión 0.1.0, estado «propuesta»). Validación: `src/inteligencia/mapa.js` (`validarMapa`), comprobada por `test/inteligencia.test.js`.

## Principios

- **No es un orden de desarrollo.** No hay itinerario universal. El profesional elige qué habilidades trabajar según las fortalezas, necesidades, contexto y preferencias del niño.
- **Prerrequisitos solo sugeridos y justificados.** Cada uno lleva su justificación y la palabra «No se exige»; el motor nunca bloquea una habilidad por ellos. La validación rechaza ciclos y prerrequisitos sin justificación.
- **Cada habilidad es una definición operacional**, es decir, algo que se observa en la tarea, no un constructo. Por ejemplo, «Reconocimiento tras una demora breve» y no «memoria de trabajo».
- **Lo que la tableta no mide lo registra el profesional.** Atención conjunta e imitación están marcadas «fuera de alcance»; la tableta no las infiere (y nunca de la mirada).

## Estructura

20 dominios (los 19 del plan más «Habilidades académicas iniciales») y 25 habilidades. Cada habilidad tiene:

| Campo | Contenido |
| --- | --- |
| `id` | `HAB-XX-00` |
| `dominio` | Uno de los 20 |
| `definicionOperacional` | Qué hace el niño, observable |
| `objetivos` | Ejemplos de objetivos (el profesional escribe los suyos) |
| `actividades` | Actividades que la ejercitan, con peso principal o secundaria, y modalidad si aplica |
| `medida` | `acierto`, `respuesta` (participación) u `observacion_profesional` |
| `criterio` | θ*, confianza, oportunidades y sesiones mínimas, días de retención y si pide generalización (y cómo) |
| `evidencia` | Fundamento, o «pendiente» si no se buscó |
| `prerrequisitos` | Sugeridos, cada uno con justificación |
| `confianza` | baja, media o alta en la definición y su medida |
| `estadoValidacion` | propuesta, investigación, revisada, validada o fuera de alcance |
| `sinActividad` | Propuesta de actividad cuando aún no hay una |

## Cobertura actual

| Dominio | Estado | Actividades |
| --- | --- | --- |
| Comunicación receptiva | Con actividad | ACT-02, ACT-04 |
| Comunicación expresiva | **Brecha** | Propuesta ACT-19 |
| Atención conjunta | Fuera de la tableta | — |
| Atención y participación | Con actividad | ACT-01 |
| Memoria de trabajo | Con actividad | ACT-09 |
| Discriminación visual | Con actividad | ACT-01, ACT-08 |
| Discriminación auditiva | Con actividad | ACT-05, ACT-15 |
| Asociación | Con actividad | ACT-02, ACT-03, ACT-05 |
| Clasificación | Con actividad | ACT-06 |
| Secuenciación | Con actividad | ACT-10 |
| Resolución de problemas | Con actividad | ACT-11 |
| Flexibilidad cognitiva | Con actividad | ACT-07 |
| Funciones ejecutivas | Con actividad (investigación) | ACT-12, ACT-13 |
| Imitación | Fuera de la tableta | — |
| Habilidades adaptativas | **Brecha** | Propuesta ACT-18 |
| Autonomía | **Brecha** | Propuesta ACT-19 |
| Comprensión de instrucciones | Con actividad | ACT-10 (AV) |
| Aprendizaje funcional | **Brecha** (registro del profesional) | Propuesta ACT-20 |
| Social y comunicación funcional | Con actividad | ACT-14 |
| Académicas iniciales | Con actividad | ACT-03, ACT-16 |

La pantalla «Habilidades» muestra esta cobertura en vivo. Las brechas guían la biblioteca (`docs/education/activity-framework.md`).

## Cambiar el mapa

Editar `config/mapa-habilidades.json`, subir la versión, correr `npm test` y anotar el cambio en `docs/decisiones/registro.md`. Una habilidad pasa de «propuesta» a «revisada» solo con la revisión de los especialistas, y a «validada» solo con datos del estudio.
