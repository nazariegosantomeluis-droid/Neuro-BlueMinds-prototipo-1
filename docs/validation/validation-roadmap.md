# Hoja de ruta de validación

Etapa 7. Qué está comprobado, qué no, y cómo se valida cada parte. Regla: no se usan datos ficticios para aparentar validación; las pruebas sintéticas comprueban cálculos, no validez.

## Estado (14 dic 2026)

| Parte | Comprobado | Falta |
| --- | --- | --- |
| Cálculo del motor | 31 pruebas automáticas; 709 de 709 en toda la aplicación | — |
| Reglas de nivel 1 | Una prueba por regla | Revisión de los especialistas |
| Mapa de habilidades | Validación estructural contra las fichas | Revisión de definiciones, criterios y prerrequisitos por el especialista de revisión clínica |
| Umbrales de dificultad | Comportamiento en casos sintéticos | Revisión clínica y comparación con el juicio del terapeuta |
| BKT | Fórmula y sensibilidad | Estimación de parámetros con datos del estudio; recuperación en simulación con el diseño real |
| Interfaz | Chrome sin errores en 1180×820 y 390×844, claro y oscuro; sin desplazamiento horizontal | Usabilidad con 5 terapeutas; lector de pantalla real |
| Rendimiento | ~30 ms en la computadora de desarrollo | Medición en la tableta del estudio |
| Privacidad | Escapado, minimización del contexto, borrado por niño | Revisión MASVS de las claves nuevas |

## Plan

### V1. Revisión de contenido (enero 2027)

Mapa de habilidades, reglas REC-01 a REC-12 y umbrales, con dos especialistas (revisión clínica y educativa; revisión de medición y modelo matemático). Los primeros invitados (noviembre de 2026) no respondieron; los nuevos se buscan con el perfil del paquete de revisión. Salida: cada habilidad pasa a «revisada» o se corrige; cambios en una versión nueva del motor.

### V2. Concordancia con el terapeuta (piloto clínico)

Por cada recomendación, ¿el terapeuta la acepta, modifica o rechaza, y por qué? Medida: proporción de acuerdo por regla y motivos de rechazo. Criterio propuesto para mantener una regla sin cambios: acuerdo de 70 % o más y ningún motivo de seguridad.

### V3. Recuperación de parámetros (simulación)

Con el simulador del motor real (`tools/simular-sesiones.mjs`) y el diseño de cada actividad: ¿BKT y el perfil de dificultad recuperan estados conocidos? Esto valida el cálculo, no a los niños.

### V4. Fiabilidad y validez con datos del estudio

Cuando existan: fiabilidad de los estados de habilidad entre sesiones cercanas; concordancia del dominio en la tarea con la observación del profesional fuera de la tableta (HAB-AF-01); calibración de BKT por actividad.

### V5. Utilidad educativa (n-de-1)

Para una pregunta concreta (por ejemplo, «¿bajar la banda cuando el motor dice difícil mejora la participación de este niño?»), un plan n-de-1 alternante del modo clínico. Es la única vía para hablar de efecto.

### V6. Accesibilidad

WCAG 2.2 AA con lector de pantalla (TalkBack en la tableta del estudio), navegación por teclado y tamaños de toque.

## Condiciones para pasar un componente a «validado»

Revisión clínica + datos reales + criterio de la tabla de cada componente en `docs/models/catalogo-ampliado.md`. Hasta entonces, la pantalla dice «propuesta, sin validar con niños».
