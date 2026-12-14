# Neuro-BlueMinds 2: visión

Versión 0.1, 14 de diciembre de 2026. Responsable: Luis Nazariego Santome. Documento vivo: cada etapa lo actualiza.

## Qué es

AutiPal (la aplicación de Neuro-BlueMinds) es una herramienta de apoyo y medición para el terapeuta o educador de niños autistas de 4 a 10 años. La versión 2 agrega una capa de inteligencia adaptativa que convierte el registro de aprendizaje de cada niño en propuestas educativas individualizadas, explicadas y revisables por el profesional.

La finalidad no es automatizar la educación: es hacer posible una educación más individualizada, consistente y fundamentada. AutiPal no diagnostica, no evalúa la inteligencia ni el potencial del niño, y no decide por el profesional.

## El ciclo

OBSERVAR → COMPRENDER → PLANIFICAR → ENSEÑAR → ADAPTAR → EVALUAR → APRENDER

| Paso | Dónde vive | Quién decide |
| --- | --- | --- |
| Observar | Motor de ensayos (`src/engine/`), registro por ensayo, `src/inteligencia/observaciones.js` | Nadie: es registro |
| Comprender | Perfil dinámico, mapa de habilidades, perfil de dificultad, modelos (`src/inteligencia/perfil.js`, `dificultad.js`, `bkt.js`) | Nadie: describe con incertidumbre |
| Planificar | Recomendador (`recomendador.js`) con reglas de nivel 1 (`reglas.js`); objetivos y plan | **El profesional** acepta, modifica o rechaza |
| Enseñar | Actividades (`src/activities/`), sesión (`src/app.js`) | El profesional prepara la sesión |
| Adaptar | Dentro de la sesión: regla C8 con su envolvente C9, sin cambios. Entre sesiones: las recomendaciones aceptadas | Las reglas del Protocolo; el profesional |
| Evaluar | `decisiones.js`: lo observado antes y después de cada decisión | El profesional, con la advertencia de que no es causal |
| Aprender | Resumen por regla; revisión humana de las reglas en cada versión del motor | Personas; el motor no se ajusta solo |

## Cinco pilares y cómo se conectan

1. **Aprendizaje personalizado.** Objetivos individualizados, contexto del niño dado por quien lo conoce, ningún itinerario universal.
2. **Inteligencia artificial adaptativa.** Arquitectura híbrida de tres niveles (reglas, modelos cuantitativos, IA generativa) donde el nivel 1 manda.
3. **Medición y analítica científica.** Indicadores del Protocolo (A1 a A12), 27 componentes analíticos registrados con su estado, incertidumbre siempre visible.
4. **Experiencias multimodales.** Visual y con audio hoy; CAA, rutinas y sensores solo con evaluación propia (ver `docs/education/personalized-learning.md`).
5. **Supervisión profesional.** Toda recomendación pasa por el profesional y queda registrada con su resultado.

Un solo flujo de datos los une: el registro alimenta el perfil, el perfil informa las recomendaciones, las recomendaciones construyen el plan, el plan define las sesiones y los resultados de las sesiones evalúan las decisiones.

## Lo que no cambia

- El protocolo del estudio de validación, el modo de estudio y sus indicadores. El motor adaptativo está apagado en el modo de estudio (regla R1).
- La regla de adaptación C8 y la envolvente C9 dentro de la sesión.
- El funcionamiento sin conexión, el almacén cifrado y la auditoría encadenada.
- `src/app.js` no se divide (decisión de la etapa 1b): el código nuevo vive en `src/inteligencia/` y `app.js` solo agrega la ruta.

## Ventaja

La combinación de inteligencia adaptativa con incertidumbre visible, trazabilidad completa (qué se recomendó, por qué, qué se decidió, qué pasó), personalización por contexto y no por diagnóstico, y una experiencia cuidada para el niño y para el profesional. No buscamos la plataforma con más funciones, sino la que mejor convierte los datos disponibles en oportunidades de aprendizaje para cada niño.

## Estado por etapa (14 dic 2026)

| Etapa | Estado |
| --- | --- |
| 0. Integración y línea base | Hecha: #29 y #30 ya unidas en `main` (0fe57b7); 678 de 678 pruebas en verde |
| 1. Arquitectura educativa | Hecha: mapa de habilidades, perfil dinámico, objetivos, contexto |
| 2. Motor adaptativo | Hecho: reglas de nivel 1 y modelos de nivel 2 |
| 3. Recomendaciones | Hechas: siete campos de explicación, flujo de decisión, evaluación descriptiva |
| 4. Portafolio analítico | Hecho el registro de 27 componentes; 8 en el motor |
| 5. Biblioteca educativa | Brechas identificadas y 3 actividades diseñadas (ACT-18 a ACT-20); implementación pendiente de revisión clínica |
| 6. IA generativa educativa | Diseño y contrato (`docs/ai/ai-orchestration.md`); implementación pendiente |
| 7. Multimodal | Evaluación documentada; nada nuevo habilitado |
| 8. UI/UX integral | Pantalla nueva del profesional con el sistema de diseño AutiPal; rediseño del resto pendiente |
| 9. Validación | Hoja de ruta (`docs/validation/validation-roadmap.md`) |
| 10. Lanzamiento | Lista de comprobación (`docs/launch/launch-readiness.md`) |
