# Motor de recomendaciones

Etapa 7. Código: `src/inteligencia/recomendador.js` (MOD-19). Versión del motor 0.1.0.

## Qué recomienda

Para la **sesión siguiente**, nunca durante una sesión: actividad, objetivo, dificultad (un nivel), apoyo, modalidad, duración y pausas, repaso, generalización y recoger datos. El número de ensayos y la duración siguen las fichas y el límite de 15 minutos del Protocolo.

## Las siete preguntas

Cada recomendación lleva estos campos; la regla R11 bloquea cualquiera que no los tenga.

| Pregunta | Campo |
| --- | --- |
| Qué recomienda | `que` |
| Por qué | `porque` |
| Qué datos usó | `datos` (cada uno con su procedencia) |
| Qué evidencia la respalda | `fundamento` de la regla y `evidencia` |
| Qué incertidumbre tiene | `incertidumbre` (baja, media, alta, con detalle) |
| Qué se espera observar | `esperado` |
| Cómo se sabrá si fue útil | `evaluacion` (criterio, sesiones, medida) |

Además: `regla`, `version`, `huellaMotor`, `modelos` (componentes citados, todos habilitados) e `id` estable (SHA-256 de regla, tipo, actividad, habilidad, bandas, ancla y versión), que permite saber si ya se decidió.

## Reglas de recomendación

| Regla | Cuándo | Recomienda | Componentes |
| --- | --- | --- | --- |
| REC-01 | 2 sesiones seguidas terminadas por malestar o cansancio, o las omisiones suben 20 puntos de la primera a la segunda mitad; o 2 terminaciones a petición del niño | Sesión más corta y pausa guiada; o hablar con el niño y su familia y ofrecer elegir | — |
| REC-02 | Banda «difícil» y no es la más fácil | Bajar un nivel | MOD-20 |
| REC-03 | Banda «difícil» y es la más fácil | Ajustar apoyo, modalidad o duración | MOD-20 |
| REC-04 | Banda «fácil» y no es la más difícil | Subir un nivel | MOD-20 |
| REC-05 | Apoyo en 30 % o más de los ensayos | Desvanecer el apoyo un nivel | MOD-20 |
| REC-06 | Menos de 12 respuestas sin apoyo en la banda | Seguir hasta tener datos | MOD-20 |
| REC-07 | Calidad del dato menor de 0.80 | Revisar condiciones y repetir la banda | MOD-25 |
| REC-08 | Dominio en la tarea, retención sin comprobar y 7 días sin práctica | Repaso breve | MOD-17, 18, 22 |
| REC-09 | Dominio en la tarea y generalización sin comprobar | Otra modalidad, sonda u otra actividad | MOD-17, 18, 21 |
| REC-10 | Objetivo activo sin práctica en 14 días, o con su habilidad consolidada | Retomar, o revisar si se logró | MOD-18 |
| REC-11 | Ningún objetivo activo | Definir objetivos individualizados | — |
| REC-12 | Sin contexto registrado | Registrar el contexto | — |

Orden de presentación: pausa, bajar, apoyo, datos, subir, repaso, generalización, objetivo, siguiente actividad. Primero lo que cuida al niño.

## Flujo del profesional

1. La recomendación aparece con su explicación plegada.
2. El profesional elige **aceptar**, **modificar** (escribe qué cambia) o **rechazar** (motivo opcional).
3. Se guarda la decisión con una copia mínima de la recomendación, la versión del motor y quién decidió, y queda en la auditoría (`aprendizaje_decision`).
4. Si aceptó un cambio de banda, «Preparar la sesión» deja la actividad y la banda en el inicio.
5. Tras 3 sesiones con esa actividad (y banda), «Decisiones» describe lo observado antes y después con intervalos de Wilson, si se aplicó tal cual y la advertencia de que no prueba causa.

## Aprender de los resultados sin convertir correlación en causa

- El resumen por regla cuenta aceptadas, modificadas, rechazadas, con resultado descrito y en la dirección esperada.
- Una tasa alta de rechazos o modificaciones de una regla es una señal para revisarla con los especialistas en la versión siguiente.
- El motor **no** ajusta umbrales solo. No hay bandido contextual ni aprendizaje en línea con niños: toda comparación causal se hace con un plan n-de-1 del modo clínico que decide el profesional.
