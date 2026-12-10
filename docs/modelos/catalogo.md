# Catálogo de modelos de AutiPal

Etapa 4 de la evolución (10 dic 2026). Un registro por modelo, con los diez campos que pide el plan: pregunta, variables, supuestos, mínimo, estimación, incertidumbre, prueba sintética, límites, criterio de validación y condición para habilitarlo. Los mínimos son las constantes del código; `test/etapa4.test.js` comprueba que este catálogo y el código digan lo mismo.

Reglas comunes:

- **Dónde se ven.** Solo en el modo clínico y en la demostración (`#modelos`). Nunca en el modo de estudio, que se queda con los indicadores del Protocolo (A1 a A12) y su panel de frases fijas.
- **Qué datos usan.** Solo ensayos sin apoyo del terapeuta (doble canal, E-04); la pantalla dice cuántos quedaron fuera. Los tiempos, de una sola banda de dificultad (E-05).
- **Qué no hacen.** No cambian la sesión, no proponen actividades y no se usan para la regla de adaptación ni para la envolvente. Describen, con su intervalo y su n, o dicen «No disponible» y por qué.
- **Estado.** «Implementado» quiere decir que el cálculo está y tiene prueba sintética, no que esté validado con niños. Ninguno está validado todavía.

Los cálculos se hacen en un Web Worker (`src/modelos/trabajador.js`) para no tocar el hilo de la sesión.

## Tiempos de respuesta

### Ex-Gaussiana (`src/modelos/tiempos.js`, `exGaussiana`)

| Campo | Contenido |
| --- | --- |
| Pregunta | ¿Qué parte del tiempo de respuesta es la componente rápida (μ, σ) y cuánto pesa la cola de respuestas lentas (τ)? |
| Variables | Tiempos válidos (sin omisiones, anticipatorias, interrupciones ni sondas) de una actividad, en una sola banda |
| Supuestos | Los tiempos son la suma de una normal y una exponencial independientes; la banda fija la dificultad |
| Mínimo | `MINIMO_EXGAUSS` = 150 tiempos |
| Estimación | Máxima verosimilitud (Nelder–Mead) |
| Incertidumbre | Intervalo de 95 % por bootstrap (`REMUESTRAS` = 200) |
| Prueba sintética | Recupera μ = 500, σ = 60, τ = 250 (`test/modelos.test.js`) |
| Límites | τ no es un proceso cognitivo por sí mismo; con pocas sesiones mezcla días distintos |
| Validación | Fiabilidad test-retest de τ en el piloto; relación con la variabilidad (A3) |
| Habilitar | Ya visible en el modo clínico con el mínimo; para interpretarlo como rasgo del niño, fiabilidad de 0.75 o más |

### Difusión EZ (`difusion`)

| Campo | Contenido |
| --- | --- |
| Pregunta | ¿El tiempo y el acierto se explican por la velocidad de acumular evidencia (v), la cautela (a) o el tiempo no decisional (Ter)? |
| Variables | Proporción de aciertos, media y varianza de los tiempos de los aciertos, en tareas de dos opciones |
| Supuestos | Una decisión entre dos opciones con ruido gaussiano; sin sesgo inicial (z = a/2); s = 0.1 |
| Mínimo | `MINIMO_EZ` = 100 ensayos con respuesta |
| Estimación | Fórmulas cerradas de Wagenmakers, van der Maas y Grasman (2007) |
| Incertidumbre | Intervalo de 95 % por bootstrap |
| Prueba sintética | Reproduce el ejemplo publicado (v = 0.100, a = 0.140, Ter = 0.300) |
| Límites | Solo actividades de dos opciones; con aciertos de 100 % se corrige y pierde precisión |
| Validación | Recuperación de parámetros con datos simulados por actividad; fiabilidad en el piloto |
| Habilitar | Visible con el mínimo en actividades de dos opciones |

## Aprendizaje

### Refuerzo con dos tasas (`src/modelos/aprendizaje.js`, `refuerzo`)

| Campo | Contenido |
| --- | --- |
| Pregunta | ¿Aprende más de las ganancias (α⁺) que de las pérdidas (α⁻), y qué tan consistente es su elección (β)? |
| Variables | Elecciones y resultados de ACT-12 (cofres) |
| Supuestos | Valores actualizados por error de predicción; elección softmax; α hasta `ALFA_MAXIMA` = 5 en β |
| Mínimo | `MINIMO_REFUERZO` = 40 elecciones |
| Estimación | Máxima verosimilitud (Nelder–Mead, parámetros transformados) |
| Incertidumbre | Intervalos de Laplace (matriz hessiana) y pseudo-R² de McFadden frente al azar |
| Prueba sintética | Recupera α⁺ > α⁻ en un bandido con inversión |
| Límites | Parámetros poco identificables con pocas elecciones; depende del diseño de la tarea |
| Validación | Recuperación en simulación con el diseño real de ACT-12; estabilidad entre sesiones |
| Habilitar | Visible con el mínimo; ACT-12 sigue con contenido propuesto (D8) |

### Curva de adquisición (`curvaDeAdquisicion`)

| Campo | Contenido |
| --- | --- |
| Pregunta | ¿A qué ritmo sube el acierto con las presentaciones de cada ítem y dónde se estabiliza? |
| Variables | Acierto por presentación de cada ítem |
| Supuestos | Curva exponencial común a los ítems de la actividad, desde el acierto por azar (g fijo) hasta un techo |
| Mínimo | `MINIMO_CURVA` = 60 presentaciones con respuesta |
| Estimación | Máxima verosimilitud binomial de la tasa (λ) y el techo (α) |
| Incertidumbre | Bootstrap de ítems (200 remuestras) |
| Prueba sintética | Estima el techo con datos simulados |
| Límites | Mezcla ítems de distinta dificultad; no es el criterio de dominio (A9) |
| Validación | Concordancia con el dominio bayesiano por ítem |
| Habilitar | Visible con el mínimo |

### Retención (`retencion`)

| Campo | Contenido |
| --- | --- |
| Pregunta | ¿Cuánto se mantiene el acierto de un ítem según el tiempo desde su última presentación? |
| Variables | Reapariciones de ítems con su demora |
| Supuestos | Olvido exponencial con la demora hacia un nivel estable; el ítem estaba dominado al inicio |
| Mínimo | `MINIMO_RETENCION` = 3 demoras con 5 reapariciones cada una |
| Estimación | Máxima verosimilitud binomial |
| Incertidumbre | Bootstrap (200 remuestras) |
| Prueba sintética | Estima el olvido con datos simulados |
| Límites | Las demoras dependen del calendario de sesiones, no de un diseño |
| Validación | Sondas de retención del Protocolo |
| Habilitar | Visible con el mínimo |

### Dominio bayesiano por ítem (A9; `src/indicadores/dominio.js`)

Es un indicador del Protocolo, no un modelo exploratorio. Posterior Beta(1 + aciertos, 1 + errores); un ítem está dominado si P(θ > 0.70) > 0.95 (decisión D5). Se cita aquí porque los modelos lo usan, pero se rige por el Protocolo.

## Series de sesiones

### Tendencia (filtro de Kalman; `src/modelos/longitudinal.js`, `tendencia`)

| Campo | Contenido |
| --- | --- |
| Pregunta | ¿Cuál es el nivel y la pendiente de un indicador a lo largo de las sesiones, separados del ruido de cada sesión? |
| Variables | Un indicador (A1 a A5) por sesión |
| Supuestos | Nivel y pendiente locales con ruido gaussiano (`PARAMETROS_TENDENCIA` fijos) |
| Mínimo | `MINIMO_TENDENCIA` = 4 sesiones |
| Estimación | Filtro de Kalman (en una sesión sin dato solo predice) |
| Incertidumbre | Varianza del estado (intervalo de 95 %) |
| Prueba sintética | Sigue una serie simulada con tendencia |
| Límites | Los ruidos son fijos, no estimados; una pendiente no es una mejoría |
| Validación | Comparar con la banda de la línea base en el piloto |
| Habilitar | Visible con el mínimo |

### Cambio fiable (`cambioFiable`)

| Campo | Contenido |
| --- | --- |
| Pregunta | ¿La diferencia entre la línea base y hoy supera el error de medición? |
| Variables | Línea base del Protocolo (D3), valor actual, desviación estándar y fiabilidad |
| Supuestos | Error de medición constante; fiabilidad test-retest conocida |
| Mínimo | Fiabilidad ≥ `FIABILIDAD_MINIMA` = 0.75 |
| Estimación | Índice de Jacobson y Truax |
| Incertidumbre | El propio índice (umbral de 1.96) |
| Prueba sintética | No disponible sin fiabilidad |
| Límites | Sin fiabilidad del piloto no se calcula |
| Validación | Fiabilidad test-retest del piloto |
| Habilitar | Cuando el piloto dé la fiabilidad del indicador |

### Puntos de cambio (`puntosDeCambio`)

| Campo | Contenido |
| --- | --- |
| Pregunta | ¿En qué sesiones cambió el nivel de un indicador? |
| Variables | Un indicador por sesión |
| Supuestos | Tramos de nivel constante con ruido gaussiano |
| Mínimo | Tramos de 3 sesiones (6 sesiones en total); hasta 3 cortes |
| Estimación | Segmentación binaria con criterio BIC |
| Incertidumbre | No da intervalo del punto de corte (límite declarado) |
| Prueba sintética | Encuentra un salto simulado |
| Límites | Sin intervalo; un corte no explica su causa |
| Validación | Concordancia con las fases del Protocolo y las notas del terapeuta |
| Habilitar | Visible con el mínimo |

### Red de indicadores (`redDeIndicadores`)

| Campo | Contenido |
| --- | --- |
| Pregunta | ¿Qué indicadores varían juntos de una sesión a otra, descontando a los demás? |
| Variables | A1 a A5 por sesión, sin datos faltantes |
| Supuestos | Relación lineal; contracción fija (λ = 0.2) |
| Mínimo | `MINIMO_RED` = 15 sesiones completas |
| Estimación | Correlaciones parciales |
| Incertidumbre | Bootstrap de sesiones (300 remuestras) |
| Prueba sintética | Encuentra un par relacionado simulado |
| Límites | Una correlación no es una causa; con pocas sesiones es inestable |
| Validación | Estabilidad entre mitades de la serie |
| Habilitar | Visible con el mínimo |

## Estado de la sesión

### Red bayesiana de estado (`src/modelos/estado.js`, versión `0.2.0-propuesta`)

| Campo | Contenido |
| --- | --- |
| Pregunta | Con las señales de la sesión, ¿qué tan probable es un estado de cansancio o de desregulación? |
| Variables | Enlentecimiento (A6), omisiones (A5), anticipatorias (A4) y variabilidad (A3) por arriba de su banda, y la pausa por la señal de regulación |
| Supuestos | Dos estados ocultos; cada señal por «o ruidoso»; parámetros declarados, no entrenados |
| Mínimo | Calidad de la sesión ≥ `CALIDAD_MINIMA` = 0.8 y al menos una señal con dato |
| Estimación | Inferencia exacta (enumeración de los 4 estados) |
| Incertidumbre | La probabilidad misma; cuánto movió cada señal (contribución al quitarla) |
| Prueba sintética | Una señal de regulación sube la desregulación; las contribuciones suman |
| Límites | Las probabilidades dependen de parámetros propuestos; no es un diagnóstico ni una alerta |
| Validación | Calibrar con los episodios que marque el terapeuta (máxima verosimilitud) y medir su acuerdo (κ) |
| Habilitar | Visible como propuesta; dejará de serlo cuando esté calibrada y su acuerdo con el terapeuta sea aceptable |

## Predicción y calibración de ítems

### Predicción de terminación anticipada (`src/modelos/prediccion.js`)

| Campo | Contenido |
| --- | --- |
| Pregunta | ¿Qué tan probable es que la siguiente sesión del niño termine antes de tiempo? |
| Variables | De la última sesión: A1, A3, A4, A5, duración y participación |
| Supuestos | Relación logística; sesiones de un mismo niño no independientes (por eso la validación agrupa por niño) |
| Mínimo | `REQUISITOS` = 200 sesiones y AUC de validación ≥ 0.70 |
| Estimación | Regresión logística con penalización L2, entrenada fuera de la tableta (`tools/entrenar-prediccion.mjs`) |
| Incertidumbre | AUC, Brier y calibración (pendiente e intercepto) de la validación cruzada de 5 pliegues por niño |
| Prueba sintética | La validación nunca pone a un niño en entrenamiento y prueba; la calibración recupera pendiente 1 con datos calibrados y menor de 1 con probabilidades exageradas |
| Límites | Sin datos reales no hay modelo; la probabilidad no dice por qué |
| Validación | Validación externa con otro consultorio o periodo |
| Habilitar | Con el mínimo; además, se propone exigir pendiente de calibración entre 0.8 y 1.2 (decisión pendiente de Luis) |

### IRT (`src/modelos/irt.js`)

| Campo | Contenido |
| --- | --- |
| Pregunta | ¿Cuál es la habilidad del niño (θ) en el banco de ítems, en una escala común a los ítems? |
| Variables | Respuestas a ítems calibrados |
| Supuestos | Unidimensionalidad; el banco se calibra con Rasch y θ se estima con acierto por azar de 1 entre el número de opciones |
| Mínimo | `MINIMO_IRT` = 20 respuestas a ítems calibrados y un banco calibrado |
| Estimación | θ por EAP; banco por Rasch JML con la corrección de Wright y Douglas, fuera de la tableta (`tools/calibrar-irt.mjs`) |
| Incertidumbre | Error estándar posterior de θ |
| Prueba sintética | Rasch ordena los ítems por dificultad simulada |
| Límites | JML sesga las dificultades con pocos niños aun con la corrección |
| Validación | Ajuste de ítems y unidimensionalidad con datos del piloto |
| Habilitar | Con el banco calibrado en `config/modelos.json` |

## Modelos evaluados y no agregados

| Modelo | Por qué no ahora | Qué haría falta |
| --- | --- | --- |
| Estados latentes entre sesiones (modelo oculto de Markov) | Pide muchas sesiones por niño y episodios marcados para darle sentido a los estados; hoy repetiría la red bayesiana con más supuestos | 20 o más sesiones por niño y marcas del terapeuta para validar los estados |
| Modelos jerárquicos longitudinales | Necesitan muchos niños; la tableta trabaja con un niño a la vez | Los datos del piloto en el entorno de análisis (no en la tableta) |
| Clasificación exploratoria | Sin una pregunta clínica definida ni etiquetas, solo produciría grupos sin significado | Una pregunta y etiquetas del Protocolo |

Ninguno de estos entra al producto solo para que parezca más avanzado.

## Referencias

- Wagenmakers, E.-J., van der Maas, H. L. J. y Grasman, R. P. P. P. (2007). An EZ-diffusion model for response time and accuracy. *Psychonomic Bulletin & Review, 14*(1), 3–22. https://doi.org/10.3758/BF03194023
