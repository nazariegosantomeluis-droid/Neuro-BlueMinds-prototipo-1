# Auditoría del catálogo de modelos y plan para conectar más

**Estado:** propuesta (etapa 2, sección D). No cambia el registro ni el motor hasta que se apruebe.
**Fuente de los datos:** `src/inteligencia/registro-modelos.js` (campos `estado`, `uso`, `modulo`, `datos`, `minimo`) y `src/inteligencia/recomendador.js` (qué componente cita cada recomendación). Ningún componente está validado con niños.

## 1. Resumen

| Uso en el registro | Estado | Cuántos | Componentes |
| --- | --- | --- | --- |
| `recomendaciones` (respaldan el motor) | `motor` | 8 | MOD-17, 18, 19, 20, 21, 22, 25 y 26 |
| `descriptivo` (solo describen) | `implementado` | 11 | MOD-01 a 08, 10, 12 y 28 (MOD-28, agregado en el lote L10) |
| `descriptivo` | `requiere_datos` | 3 | MOD-09, 11 y 13 |
| `ninguno` | `documentado` | 4 | MOD-14, 15, 23 y 27 |
| `ninguno` | `descartado` | 1 | MOD-16 |
| `ninguno` | `requiere_datos` | 1 | MOD-24 |

La regla R7 (`src/inteligencia/reglas.js`) ya impide que una recomendación cite un componente cuyo uso no sea `recomendaciones`.

## 2. Componente por componente

En la columna «¿Alimenta el motor?», «Sí» significa que el componente aparece en el campo `modelos` de alguna recomendación. La «decisión que influye» es la decisión **del profesional** a la que aporta información.

| ID | Componente | ¿Alimenta el motor? | Datos que usa | Decisión que influye | Propuesta para la vista de usuarios |
| --- | --- | --- | --- | --- | --- |
| MOD-17 | Seguimiento bayesiano del conocimiento (BKT) | Sí: REC-08, 09 y 10, junto con MOD-18 | Respuestas sin apoyo, ensayo por ensayo | Si una habilidad parece dominada en la tarea → repaso, generalización o revisar el objetivo | Se queda |
| MOD-18 | Dominio de habilidades (Beta–Bernoulli) | Sí: REC-08, 09 y 10 | Aciertos y errores sin apoyo; 20 respuestas en 2 sesiones | Igual que MOD-17; es el criterio principal de dominio | Se queda |
| MOD-19 | Recomendador por reglas explicables | Sí: es el motor | Perfil, dificultad, objetivos y contexto | Todas las recomendaciones REC-01 a REC-12 | Se queda, como «cómo se arman las recomendaciones» |
| MOD-20 | Patrones de dificultad | Sí: REC-02, 03, 04, 05 y 06 | Últimas 20 respuestas sin apoyo en la banda (mínimo 12) | Bajar, mantener o subir la banda; ajustar o desvanecer el apoyo | Se queda |
| MOD-21 | Generalización | Sí: REC-09 | Sondas, modalidades y actividades | Proponer una prueba con otro ejemplar, otra modalidad u otra actividad | Se queda |
| MOD-22 | Retención y olvido | Sí: REC-08 | Fechas de práctica y acierto tras 7 días | Proponer un bloque de repaso | Se queda |
| MOD-25 | Anomalías en la calidad del dato | Sí: REC-07 y la regla R5 | Observaciones por sesión | Revisar las condiciones antes de decidir; bloquea los cambios de dificultad | Se queda |
| MOD-26 | Evaluación descriptiva de decisiones | Sí, pero no recomienda: describe qué pasó después de cada decisión | Decisiones y 3 sesiones posteriores | Revisar si una decisión anterior se sostiene (sin atribuir causas) | Se queda, como línea de tiempo (B.7) |
| MOD-01 | Ex-Gaussiana de los tiempos | No | 150 tiempos válidos de una actividad y banda | Ninguna automática; describe la cola de respuestas lentas | Se queda, «Solo describe», exploratorio |
| MOD-02 | Difusión EZ | No | 100 ensayos de dos opciones | Ninguna; describe rapidez frente a cautela | Se queda, exploratorio |
| MOD-03 | Curva de adquisición | No | 60 presentaciones por ítem | Ninguna; describe el ritmo de aprendizaje de cada ítem | Se queda |
| MOD-04 | Refuerzo con dos tasas | No | 40 elecciones de ACT-12 | Ninguna; solo en investigación | Se queda en la vista de especialistas, no en la de terapeutas |
| MOD-05 | Retención por reaparición | No | 3 demoras con 5 ensayos | Ninguna; complementa la lectura de la retención | Se queda |
| MOD-06 | Matriz de confusión | No | Respuestas por estímulo y opción | Ninguna; muestra qué opciones se confunden | Se queda |
| MOD-07 | Tendencia con filtro de Kalman | No | 4 sesiones de un indicador | Ninguna; alimenta la gráfica de evolución | Se queda |
| MOD-08 | Puntos de cambio | No | 3 sesiones por tramo | Ninguna; marca dónde cambió el nivel | Se queda |
| MOD-10 | Red de indicadores | No | 15 sesiones | Ninguna; exploratoria | Se queda y se dibuja como red (B.6) |
| MOD-28 | Robustez de la decisión de dificultad (lote L10) | No: describe junto a REC-02 a REC-06 sin entrar en `modelos` | Los mismos de MOD-20 | Ninguna automática; dice qué tan firme es la decisión de dificultad o apoyo | Se queda; aparece dentro de cada recomendación |
| MOD-12 | Red bayesiana de estado en la sesión | No | Señales de la sesión y la banda del panel; calidad de 0,80 | Ninguna automática; señal para mirar la sesión | Se queda, solo para el terapeuta |
| MOD-09 | Cambio fiable (RCI) | No | Línea base y fiabilidad test-retest del piloto | Ninguna hasta tener la fiabilidad | Sale del catálogo de usuarios hasta tener datos; aparece en la vista de especialistas |
| MOD-11 | Teoría de respuesta al ítem (Rasch) | No | Banco calibrado con muchos niños | Ninguna | Igual que MOD-09 |
| MOD-13 | Regresión logística (terminar antes) | No | 200 sesiones y AUC de 0,70 o más | Ninguna | Igual que MOD-09 |
| MOD-14 | Crecimiento longitudinal multinivel | No (no implementado) | Muchos niños con 8 sesiones o más | — | Sale de la vista de usuarios; queda en la documentación y en la vista de especialistas |
| MOD-15 | Jerárquico bayesiano | No (no implementado) | Datos de investigación con consentimiento | — | Igual que MOD-14; es el candidato para dar previas a BKT después del piloto |
| MOD-16 | Knowledge Tracing profundo (DKT) | No (descartado) | Miles de secuencias | — | Sale de toda vista; solo en la documentación, con el motivo del descarte |
| MOD-23 | Secuencias de aprendizaje | No (no implementado) | Secuencias de muchos niños | — | Igual que MOD-14 |
| MOD-24 | Dificultad empírica de los ítems | No | 30 respuestas por ítem de muchos niños | — | **Se adapta:** «dificultad observada de cada ítem en este niño», con el n de cada ítem y solo descriptiva. La versión entre niños espera el piloto |
| MOD-27 | Estados latentes de atención (Markov oculto) | No (no implementado) | Ensayos de una sesión | — | Igual que MOD-14. Si alguna vez se implementa, nunca se presenta como «atención» del niño, sino como «tramos con otro patrón de respuesta» |

**REC-01 (pausa), REC-11 (definir objetivos) y REC-12 (registrar el contexto)** no citan ningún modelo: son reglas sobre omisiones, terminaciones y datos que faltan.

**Resultado en la vista de usuarios:** 19 fichas (8 que respaldan el motor y 11 que describen), con una línea al final: «9 componentes más esperan datos del piloto o están en diseño; los revisan los especialistas». Nada queda expuesto sin uso.

## 3. Plan para conectar más modelos como apoyo a la decisión

### 3.1 Candidatos

| Candidato | Qué aportaría | A qué decisión | Requisito antes de conectarlo |
| --- | --- | --- | --- |
| MOD-12, red bayesiana | Una señal más para REC-01 (planear una sesión más corta) | Pausa y duración | Medir en el piloto, contra las terminaciones que marca el terapeuta, sus aciertos y sus falsas alertas por 10 sesiones. Umbral fijado antes de mirar los datos |
| MOD-07 y MOD-08, tendencia y puntos de cambio | Una condición de prudencia para REC-04: no proponer subir si hubo un cambio hacia abajo en las últimas 3 sesiones | Subir de banda | Revisión de especialistas: es una regla nueva, no un ajuste |
| MOD-05, retención por reaparición | Una segunda evidencia para REC-08 | Repaso | Acuerdo de los especialistas sobre qué demoras cuentan |
| MOD-15, jerárquico bayesiano | Previas de BKT informadas por el piloto, en lugar de fijas | Dominio | Datos del piloto con consentimiento para este uso; comparación con las previas actuales |
| MOD-13, regresión logística | Probabilidad de terminar antes la siguiente sesión | Planear la sesión | 200 sesiones; AUC de 0,70 o más validada con niños distintos a los de entrenamiento; calibración aceptable |

Ninguno se entrena con datos simulados para aparentar validez. Ninguno compara niños entre sí en lo que ve el usuario. Ninguno se conecta antes del piloto (abril a octubre de 2027).

### 3.2 Camino de validación, igual para todos

1. **Recuperación con simulación.** El modelo recupera parámetros conocidos. Esto prueba el código, no al niño.
2. **Evaluación retrospectiva con datos del piloto,** dividida por niño, para que el mismo niño no esté en el entrenamiento y en la prueba.
   - Si es probabilístico: calibración (puntaje de Brier y gráfica de calibración).
   - Si detecta algo: sensibilidad y falsas alertas por cada 10 sesiones.
3. **Modo sombra prospectivo.** Calcula y guarda su salida, pero no la muestra ni influye en nada. Se compara después con lo que decidió el profesional.
4. **Revisión de especialistas** (Cervantes-Saldaña y González Ureña) de los resultados y de cómo se explica.
5. **Habilitación versionada.** Cambia su `uso` en el registro, con número de versión y fecha. La regla R7 lo admite como evidencia. Se puede revertir con un commit.

Nada cambia sus propios parámetros críticos sin pasar otra vez por este camino.

### 3.3 Cómo se explica cada modelo conectado

Cada recomendación que cite un modelo muestra cinco cosas:
- **Qué datos usó,** con su n y sus fechas.
- **Qué incertidumbre tiene:** un intervalo, o una frecuencia natural («en 10 sesiones con señales parecidas, en unas 3 se terminó antes»). Nunca un porcentaje solo.
- **Qué no puede concluir:** no es un estado ni una capacidad del niño, ni una causa.
- **Su versión y su estado de validación.**
- **Cómo se sabrá si sirvió:** el criterio de evaluación que ya exige R11.

La decisión sigue siendo del profesional: aceptar, modificar o rechazar, y queda en la bitácora (MOD-26).
