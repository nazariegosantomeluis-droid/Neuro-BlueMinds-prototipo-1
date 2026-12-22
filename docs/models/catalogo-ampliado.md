# Catálogo ampliado de modelos y componentes analíticos

Etapa 7 (motor de inteligencia adaptativa). **Este archivo lo genera `node tools/catalogo-ampliado.mjs` desde `src/inteligencia/registro-modelos.js`; no se edita a mano.** `test/inteligencia.test.js` comprueba que cada componente del registro esté aquí.

Amplía el catálogo de la etapa 4 (`docs/modelos/catalogo.md`, los 12 modelos del anexo M, con sus diez campos) a 31 componentes evaluados (27 hasta la etapa 2; MOD-28 y MOD-29 se agregaron en la etapa 3, lotes L10 y L11; MOD-30 y MOD-31, en el rediseño R6 del 20 de diciembre de 2026). Que un componente esté en la lista **no** quiere decir que se use: la lista también registra lo que se evaluó y se descartó, y por qué.

## Reglas comunes

- **Nada está validado con niños.** «Implementado» quiere decir que el cálculo existe y tiene prueba sintética.
- **Solo los componentes con uso «Puede respaldar recomendaciones» entran en el motor** (regla R7 de `docs/ai/guardrails.md`). Todos son reglas transparentes o modelos bayesianos simples con su incertidumbre visible. Los exploratorios solo describen.
- **No se entrena con datos simulados para aparentar validación.** Las pruebas sintéticas comprueban el cálculo (recuperar parámetros conocidos), nada más.
- **Ningún resultado se convierte en una etiqueta del niño.** Cada estado se recalcula con la siguiente sesión.
- **Ningún componente usa datos de un niño para otro.** Los que necesitan datos de muchos niños (MOD-11, MOD-14, MOD-15, MOD-23, MOD-24) solo se estiman fuera de la tableta, en el espacio de investigación, con consentimiento de investigación.
- **La velocidad no decide.** Los modelos de tiempos (MOD-01, MOD-02) describen; ninguna recomendación sube la dificultad por responder rápido.

## Resumen

| Estado | Componentes |
| --- | --- |
| Implementado en el motor adaptativo | 8 |
| Implementado (cálculo y prueba sintética), visible en #modelos | 12 |
| Estructura lista; espera datos reales para estimarse | 4 |
| Diseñado y documentado; no implementado | 4 |
| Evaluado y descartado por ahora | 1 |

Componentes que el motor usa para recomendar: MOD-17, MOD-18, MOD-19, MOD-20, MOD-21, MOD-22, MOD-25, MOD-26.

## Redundancia y coste

- **BKT (MOD-17) y Beta–Bernoulli (MOD-18)** se solapan a propósito: el primero pesa más lo reciente; el segundo es el criterio A9 del Protocolo. El dominio pide que los dos coincidan; si no, la habilidad queda «emergente» y la pantalla explica por qué.
- **Retención (MOD-05 y MOD-22)**: MOD-05 cuenta sesiones (diseño del Catálogo 7.2) y MOD-22 cuenta días. Se mantienen los dos hasta comparar con los datos del piloto cuál sirve más.
- **Knowledge Tracing profundo (MOD-16)** queda descartado: duplica a BKT con más datos de los que habrá y sin incertidumbre.
- **Bandido contextual**: evaluado dentro de MOD-19 y descartado para decisiones, porque experimentaría solo con niños. Toda comparación de estrategias pasa por un plan n-de-1 que decide el profesional.
- **Coste en la tableta**: el motor completo tarda unos 30 ms con 12 sesiones (niño de demostración, Node en la computadora de desarrollo); los modelos del anexo M siguen en su Web Worker.

## Componentes

### MOD-01. Ex-Gaussiana de los tiempos

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe en #modelos |
| Tipo | Exploratorio |
| Módulo | `src/modelos/tiempos.js` |
| Problema que resuelve | Separar la parte central de los tiempos de respuesta de la cola de respuestas lentas. |
| Fundamento | Anexo M2.1; Ratcliff (1979). |
| Datos necesarios | Tiempos válidos de una actividad en una banda. |
| Tamaño mínimo | 150 tiempos |
| Supuestos | Normal más exponencial independientes. |
| Entrenamiento | Máxima verosimilitud por niño. |
| Calibración | No aplica. |
| Incertidumbre | IC 95 % bootstrap. |
| Validación | Fiabilidad test-retest de τ en el piloto. |
| Limitaciones | τ no es un proceso cognitivo por sí mismo. La velocidad no se usa para decidir. |

### MOD-02. Difusión EZ

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe en #modelos |
| Tipo | Exploratorio |
| Módulo | `src/modelos/tiempos.js` |
| Problema que resuelve | Separar rapidez de acumular evidencia, cautela y tiempo no decisional. |
| Fundamento | Wagenmakers, van der Maas y Grasman (2007). |
| Datos necesarios | Acierto y tiempos en tareas de dos opciones. |
| Tamaño mínimo | 100 ensayos |
| Supuestos | Decisión binaria con ruido gaussiano, sin sesgo inicial. |
| Entrenamiento | Fórmulas cerradas. |
| Calibración | No aplica. |
| Incertidumbre | IC 95 % bootstrap. |
| Validación | Recuperación de parámetros; fiabilidad en el piloto. |
| Limitaciones | Solo dos opciones; pierde precisión con 100 % de aciertos. |

### MOD-03. Curva de adquisición

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe en #modelos |
| Tipo | Educativo |
| Módulo | `src/modelos/aprendizaje.js` |
| Problema que resuelve | Ritmo con que sube el acierto con las presentaciones de un ítem. |
| Fundamento | Anexo M4.1. |
| Datos necesarios | Acierto por presentación de cada ítem. |
| Tamaño mínimo | 60 presentaciones |
| Supuestos | Curva exponencial común a los ítems. |
| Entrenamiento | Máxima verosimilitud binomial. |
| Calibración | No aplica. |
| Incertidumbre | Bootstrap de ítems. |
| Validación | Concordancia con el dominio A9. |
| Limitaciones | Mezcla ítems de distinta dificultad. |

### MOD-04. Refuerzo con dos tasas

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe en #modelos |
| Tipo | Exploratorio |
| Módulo | `src/modelos/aprendizaje.js` |
| Problema que resuelve | ¿Aprende más de las ganancias que de las pérdidas en ACT-12? |
| Fundamento | Rescorla–Wagner con dos tasas (anexo M4.3). |
| Datos necesarios | Elecciones de ACT-12. |
| Tamaño mínimo | 40 elecciones |
| Supuestos | Actualización por error de predicción; elección softmax. |
| Entrenamiento | Máxima verosimilitud. |
| Calibración | No aplica. |
| Incertidumbre | Intervalos de Laplace. |
| Validación | Recuperación con el diseño real de ACT-12. |
| Limitaciones | Actividad de investigación; parámetros poco identificables con pocos datos. |

### MOD-05. Retención por reaparición

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe en #modelos |
| Tipo | Educativo |
| Módulo | `src/modelos/aprendizaje.js` |
| Problema que resuelve | Acierto de un ítem dominado cuando reaparece 1, 3 o 7 sesiones después. |
| Fundamento | Anexo M4.5; presentación distribuida (Catálogo 7.2). |
| Datos necesarios | Reapariciones. |
| Tamaño mínimo | 3 demoras con 5 ensayos |
| Supuestos | R(0) = 1. |
| Entrenamiento | Máxima verosimilitud. |
| Calibración | No aplica. |
| Incertidumbre | Bootstrap. |
| Validación | Comparar con la retención del motor (MOD-22). |
| Limitaciones | Cuenta sesiones, no días. |

### MOD-06. Matriz de confusión

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe en #modelos |
| Tipo | Educativo |
| Módulo | `src/modelos/datos.js` |
| Problema que resuelve | Qué opciones se confunden entre sí (ACT-14). |
| Fundamento | Tabla de contingencia. |
| Datos necesarios | Respuestas por estímulo y opción. |
| Tamaño mínimo | Sin mínimo; se muestra el n de cada celda. |
| Supuestos | Ninguno. |
| Entrenamiento | Conteo. |
| Calibración | No aplica. |
| Incertidumbre | n por celda. |
| Validación | Revisión clínica de los estímulos. |
| Limitaciones | Describe errores de la tarea, no cómo reconoce emociones el niño. |

### MOD-07. Tendencia con filtro de Kalman

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe en #modelos |
| Tipo | Educativo |
| Módulo | `src/modelos/longitudinal.js` |
| Problema que resuelve | Nivel y pendiente de un indicador entre sesiones. |
| Fundamento | Modelo de tendencia lineal local (anexo M8.1). |
| Datos necesarios | Serie de un indicador por sesión. |
| Tamaño mínimo | 4 sesiones |
| Supuestos | Ruidos declarados, no estimados. |
| Entrenamiento | Filtro hacia adelante. |
| Calibración | Ruidos fijos documentados. |
| Incertidumbre | Varianza del estado. |
| Validación | Con las series del piloto. |
| Limitaciones | Sensible a los ruidos declarados. |

### MOD-08. Puntos de cambio

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe en #modelos |
| Tipo | Educativo |
| Módulo | `src/modelos/longitudinal.js` |
| Problema que resuelve | ¿En qué sesión cambió el nivel de un indicador? |
| Fundamento | Segmentación binaria con BIC (anexo M8.4). |
| Datos necesarios | Serie por sesión. |
| Tamaño mínimo | 3 sesiones por tramo |
| Supuestos | Tramos de media constante. |
| Entrenamiento | Búsqueda exhaustiva. |
| Calibración | BIC. |
| Incertidumbre | No da intervalo de la ubicación. |
| Validación | Concordancia con los cambios de fase y las decisiones registradas. |
| Limitaciones | Un cambio no tiene causa conocida. |

### MOD-09. Cambio fiable (RCI)

| Campo | Contenido |
| --- | --- |
| Estado | Estructura lista; espera datos reales para estimarse |
| Uso | Solo describe en #modelos |
| Tipo | Educativo |
| Módulo | `src/modelos/longitudinal.js` |
| Problema que resuelve | ¿El cambio supera el error de medida? |
| Fundamento | Jacobson y Truax (1991); anexo M8.2. |
| Datos necesarios | Línea base de la fase 1 y fiabilidad. |
| Tamaño mínimo | Fiabilidad test-retest del piloto |
| Supuestos | Error de medida constante. |
| Entrenamiento | No aplica. |
| Calibración | Con la fiabilidad del piloto. |
| Incertidumbre | Umbral de 1.96. |
| Validación | Con el piloto. |
| Limitaciones | Sin la fiabilidad dice «No disponible». |

### MOD-10. Red de indicadores

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe en #modelos |
| Tipo | Exploratorio |
| Módulo | `src/modelos/longitudinal.js` |
| Problema que resuelve | Cómo se relacionan los indicadores dentro del niño. |
| Fundamento | Correlaciones parciales con contracción (desviación de M13 documentada). |
| Datos necesarios | Indicadores por sesión. |
| Tamaño mínimo | 15 sesiones |
| Supuestos | Relaciones lineales estables. |
| Entrenamiento | Contracción fija. |
| Calibración | No aplica. |
| Incertidumbre | IC bootstrap de cada arista. |
| Validación | Estabilidad entre periodos. |
| Limitaciones | Sin red temporal; exploratoria. |

### MOD-11. Teoría de respuesta al ítem (Rasch)

| Campo | Contenido |
| --- | --- |
| Estado | Estructura lista; espera datos reales para estimarse |
| Uso | Solo describe en #modelos |
| Tipo | Educativo |
| Módulo | `src/modelos/irt.js` |
| Problema que resuelve | Dificultad de los ítems y nivel en una escala común. |
| Fundamento | Rasch (anexo M14, desviación de 2PL documentada). |
| Datos necesarios | Respuestas de muchos niños a los mismos ítems. |
| Tamaño mínimo | Banco calibrado con datos reales |
| Supuestos | Unidimensionalidad; independencia local. |
| Entrenamiento | Fuera de la tableta (tools/calibrar-irt.mjs). |
| Calibración | Máxima verosimilitud conjunta con corrección. |
| Incertidumbre | Error estándar. |
| Validación | Ajuste del modelo y funcionamiento diferencial de ítems. |
| Limitaciones | Necesita datos de investigación con consentimiento; sin banco dice «No disponible». |

### MOD-12. Red bayesiana de estado en la sesión

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe en #modelos |
| Tipo | Exploratorio |
| Módulo | `src/modelos/estado.js` |
| Problema que resuelve | Probabilidad de cansancio o desregulación dadas las señales de la sesión. |
| Fundamento | Red con o ruidoso; parámetros propuestos (tanda 15). |
| Datos necesarios | Señales de la sesión con la banda del panel. |
| Tamaño mínimo | Calidad 0.80 |
| Supuestos | Parámetros propuestos, no estimados. |
| Entrenamiento | Ninguno todavía. |
| Calibración | Contra los episodios marcados por el terapeuta. |
| Incertidumbre | Contribución de cada señal. |
| Validación | Concordancia con los episodios marcados. |
| Limitaciones | No infiere emociones; no decide pausas. |

### MOD-13. Regresión logística (terminar antes)

| Campo | Contenido |
| --- | --- |
| Estado | Estructura lista; espera datos reales para estimarse |
| Uso | Solo describe en #modelos |
| Tipo | Exploratorio |
| Módulo | `src/modelos/prediccion.js` |
| Problema que resuelve | Probabilidad de terminar antes la sesión siguiente. |
| Fundamento | Logística con L2 (objetivo cambiado de M8.3, documentado). |
| Datos necesarios | Indicadores y registros de sesión. |
| Tamaño mínimo | 200 sesiones y AUC 0.70 |
| Supuestos | Relación logística. |
| Entrenamiento | Fuera de la tableta (tools/entrenar-prediccion.mjs). |
| Calibración | Curva de calibración. |
| Incertidumbre | AUC y calibración. |
| Validación | Validación cruzada por niño. |
| Limitaciones | Sin modelo entrenado dice «No disponible». |

### MOD-14. Crecimiento longitudinal multinivel

| Campo | Contenido |
| --- | --- |
| Estado | Diseñado y documentado; no implementado |
| Uso | Sin uso |
| Tipo | Exploratorio |
| Módulo | Ninguno |
| Problema que resuelve | Trayectorias de cambio y su variación entre niños. |
| Fundamento | Modelos de efectos mixtos (Singer y Willett, 2003). |
| Datos necesarios | Series de muchos niños. |
| Tamaño mínimo | Decenas de niños con 8 o más sesiones |
| Supuestos | Efectos aleatorios normales. |
| Entrenamiento | Fuera de la tableta, en el espacio de investigación. |
| Calibración | No aplica. |
| Incertidumbre | Intervalos de los efectos. |
| Validación | Con el estudio. |
| Limitaciones | Requiere juntar datos de niños: solo con consentimiento de investigación, nunca para personalizar a otro niño. |

### MOD-15. Jerárquico bayesiano

| Campo | Contenido |
| --- | --- |
| Estado | Diseñado y documentado; no implementado |
| Uso | Sin uso |
| Tipo | Exploratorio |
| Módulo | Ninguno |
| Problema que resuelve | Previas informadas por la población para los parámetros de cada niño (por ejemplo, de BKT). |
| Fundamento | Gelman et al. (2013). |
| Datos necesarios | Datos de investigación de muchos niños. |
| Tamaño mínimo | Estudio con consentimiento |
| Supuestos | Intercambiabilidad entre niños. |
| Entrenamiento | Fuera de la tableta. |
| Calibración | Previas débilmente informativas. |
| Incertidumbre | Posterior completa. |
| Validación | Comprobación predictiva. |
| Limitaciones | Usar datos de unos niños para personalizar a otros choca con la sección 15 del plan; solo tras decisión documentada y consentimiento específico. |

### MOD-16. Knowledge Tracing profundo (DKT)

| Campo | Contenido |
| --- | --- |
| Estado | Evaluado y descartado por ahora |
| Uso | Sin uso |
| Tipo | Exploratorio |
| Módulo | Ninguno |
| Problema que resuelve | Predecir el siguiente acierto con una red recurrente. |
| Fundamento | Piech et al. (2015). |
| Datos necesarios | Miles de secuencias. |
| Tamaño mínimo | Miles de niños |
| Supuestos | Ninguno explícito. |
| Entrenamiento | Fuera de la tableta. |
| Calibración | No aplica. |
| Incertidumbre | No la da de forma natural. |
| Validación | AUC. |
| Limitaciones | Opaco, sin incertidumbre y sin datos suficientes: incumple la explicabilidad que pide el plan. |

### MOD-17. Seguimiento bayesiano del conocimiento (BKT)

| Campo | Contenido |
| --- | --- |
| Estado | Implementado en el motor adaptativo |
| Uso | Puede respaldar recomendaciones (nivel 2) |
| Tipo | Educativo |
| Módulo | `src/inteligencia/bkt.js` |
| Problema que resuelve | Probabilidad de que una habilidad esté aprendida tras cada oportunidad, dando más peso a lo reciente. |
| Fundamento | Corbett y Anderson (1995). |
| Datos necesarios | Respuestas sin apoyo, ensayo por ensayo, de las actividades de la habilidad. |
| Tamaño mínimo | Una oportunidad; el dominio pide 20 en 2 sesiones |
| Supuestos | Estado binario; sin olvido; G = 1/opciones. |
| Entrenamiento | Ninguno: parámetros declarados (L0 0.2, T 0.1, S 0.1). |
| Calibración | EM por actividad cuando haya datos del estudio. |
| Incertidumbre | Intervalo de sensibilidad sobre una rejilla de 27 combinaciones. |
| Validación | Recuperación en simulación; concordancia con A9 y con la retención. |
| Limitaciones | Hipótesis: con parámetros no estimados es una guía, no una medida. |

### MOD-18. Dominio de habilidades (Beta–Bernoulli)

| Campo | Contenido |
| --- | --- |
| Estado | Implementado en el motor adaptativo |
| Uso | Puede respaldar recomendaciones (nivel 2) |
| Tipo | Educativo |
| Módulo | `src/inteligencia/perfil.js` |
| Problema que resuelve | ¿La precisión en las tareas de una habilidad supera θ*? |
| Fundamento | Criterio A9 del Protocolo (decisión D5) llevado a la habilidad. |
| Datos necesarios | Aciertos y errores sin apoyo; también de sesiones resumidas. |
| Tamaño mínimo | 20 respuestas en 2 sesiones |
| Supuestos | Ensayos intercambiables. |
| Entrenamiento | No aplica. |
| Calibración | Previa uniforme. |
| Incertidumbre | Posterior Beta e intervalo de Wilson. |
| Validación | Concordancia con BKT y con retención y generalización. |
| Limitaciones | Dominio en la tarea, no competencia en la vida diaria. |

### MOD-19. Recomendador por reglas explicables

| Campo | Contenido |
| --- | --- |
| Estado | Implementado en el motor adaptativo |
| Uso | Puede respaldar recomendaciones (nivel 2) |
| Tipo | Educativo |
| Módulo | `src/inteligencia/recomendador.js` |
| Problema que resuelve | Qué conviene hacer en la sesión siguiente: dificultad, apoyo, pausa, repaso, generalización u objetivo. |
| Fundamento | Reglas con su justificación (docs/ai/recommendation-engine.md); desvanecimiento de apoyos y práctica distribuida. |
| Datos necesarios | Perfil, dificultad, objetivos y contexto. |
| Tamaño mínimo | El de cada regla |
| Supuestos | Las reglas son propuestas educativas, no clínicas. |
| Entrenamiento | Ninguno: no aprende solo. |
| Calibración | Por versión, con revisión humana. |
| Incertidumbre | Nivel de incertidumbre en cada recomendación. |
| Validación | Tasa de aceptación y resultados descriptivos por regla (MOD-26). |
| Limitaciones | Un bandido contextual que experimente solo con niños queda descartado: toda prueba la decide el profesional (n-de-1). |

### MOD-20. Patrones de dificultad

| Campo | Contenido |
| --- | --- |
| Estado | Implementado en el motor adaptativo |
| Uso | Puede respaldar recomendaciones (nivel 2) |
| Tipo | Educativo |
| Módulo | `src/inteligencia/dificultad.js` |
| Problema que resuelve | ¿La banda actual parece fácil, adecuada o difícil? |
| Fundamento | Precisión relativa al azar, apoyo, omisiones, tendencia y calidad. |
| Datos necesarios | Últimas 20 respuestas sin apoyo en la banda. |
| Tamaño mínimo | 12 respuestas |
| Supuestos | Umbrales propuestos. |
| Entrenamiento | No aplica. |
| Calibración | Revisión de los umbrales por los especialistas. |
| Incertidumbre | Probabilidades posteriores; Wilson; Theil-Sen. |
| Validación | Comparar con el juicio del terapeuta (aceptación y modificaciones). |
| Limitaciones | Un error no es falta de capacidad; la velocidad no decide. |

### MOD-21. Generalización

| Campo | Contenido |
| --- | --- |
| Estado | Implementado en el motor adaptativo |
| Uso | Puede respaldar recomendaciones (nivel 2) |
| Tipo | Educativo |
| Módulo | `src/inteligencia/perfil.js` |
| Problema que resuelve | ¿Lo aprendido se sostiene con otro ejemplar, otra modalidad u otra actividad? |
| Fundamento | Sondas del Catálogo 7.3; generalización de estímulo. |
| Datos necesarios | Sondas, modalidades y actividades. |
| Tamaño mínimo | 3 sondas o 5 respuestas por modalidad |
| Supuestos | La sonda es comparable en dificultad. |
| Entrenamiento | No aplica. |
| Calibración | No aplica. |
| Incertidumbre | n de cada comparación. |
| Validación | Registro del profesional fuera de la tableta (HAB-AF-01). |
| Limitaciones | Generalizar en la tableta no es generalizar en la vida diaria. |

### MOD-22. Retención y olvido

| Campo | Contenido |
| --- | --- |
| Estado | Implementado en el motor adaptativo |
| Uso | Puede respaldar recomendaciones (nivel 2) |
| Tipo | Educativo |
| Módulo | `src/inteligencia/perfil.js` |
| Problema que resuelve | ¿El acierto se sostiene tras días sin practicar? ¿Conviene un repaso? |
| Fundamento | Práctica distribuida (Cepeda et al., 2006). |
| Datos necesarios | Fechas de práctica y acierto tras el intervalo. |
| Tamaño mínimo | 5 respuestas en la sesión tras 7 días |
| Supuestos | Los días sin práctica son el intervalo relevante. |
| Entrenamiento | No aplica; la curva de olvido por niño queda documentada. |
| Calibración | No aplica. |
| Incertidumbre | n de la sesión de retención. |
| Validación | Con las reapariciones (MOD-05). |
| Limitaciones | No ajusta una curva de olvido: con pocos puntos no sería fiable. |

### MOD-23. Secuencias de aprendizaje

| Campo | Contenido |
| --- | --- |
| Estado | Diseñado y documentado; no implementado |
| Uso | Sin uso |
| Tipo | Exploratorio |
| Módulo | Ninguno |
| Problema que resuelve | ¿Qué orden de actividades se asocia con mejores resultados? |
| Fundamento | Minería de secuencias; cadenas de Markov. |
| Datos necesarios | Secuencias de muchos niños. |
| Tamaño mínimo | Estudio |
| Supuestos | Estacionariedad. |
| Entrenamiento | Fuera de la tableta. |
| Calibración | No aplica. |
| Incertidumbre | Bootstrap. |
| Validación | Solo diseño experimental. |
| Limitaciones | Correlacional; puede imponer un itinerario universal, que el plan prohíbe. |

### MOD-24. Dificultad empírica de los ítems

| Campo | Contenido |
| --- | --- |
| Estado | Estructura lista; espera datos reales para estimarse |
| Uso | Sin uso |
| Tipo | Educativo |
| Módulo | Ninguno |
| Problema que resuelve | Qué ítems son más difíciles para ordenar las bandas. |
| Fundamento | Proporción de aciertos por ítem; Rasch (MOD-11). |
| Datos necesarios | Respuestas de muchos niños. |
| Tamaño mínimo | 30 respuestas por ítem |
| Supuestos | Ítems independientes de la banda. |
| Entrenamiento | Fuera de la tableta. |
| Calibración | Con MOD-11. |
| Incertidumbre | Wilson por ítem. |
| Validación | Revisión clínica. |
| Limitaciones | Con un solo niño confunde dificultad del ítem con aprendizaje. |

### MOD-25. Anomalías en la calidad del dato

| Campo | Contenido |
| --- | --- |
| Estado | Implementado en el motor adaptativo |
| Uso | Puede respaldar recomendaciones (nivel 2) |
| Tipo | Educativo |
| Módulo | `src/inteligencia/calidad.js` |
| Problema que resuelve | Detectar sesiones cuyo dato no debe usarse para decidir. |
| Fundamento | Reglas sobre calidad (Modelo 3.4), omisiones totales, tiempos imposibles y fechas. |
| Datos necesarios | Observaciones por sesión. |
| Tamaño mínimo | Ninguno |
| Supuestos | Las reglas son conservadoras. |
| Entrenamiento | No aplica. |
| Calibración | No aplica. |
| Incertidumbre | No aplica: marca, no estima. |
| Validación | Revisión del terapeuta. |
| Limitaciones | Puede marcar sesiones válidas; no borra nada. |

### MOD-26. Evaluación descriptiva de decisiones

| Campo | Contenido |
| --- | --- |
| Estado | Implementado en el motor adaptativo |
| Uso | Puede respaldar recomendaciones (nivel 2) |
| Tipo | Educativo |
| Módulo | `src/inteligencia/decisiones.js` |
| Problema que resuelve | ¿Qué pasó después de aceptar, modificar o rechazar una recomendación? |
| Fundamento | Comparación antes y después con intervalos; diseño n-de-1 cuando haga falta causalidad. |
| Datos necesarios | Decisiones y observaciones posteriores. |
| Tamaño mínimo | 3 sesiones después |
| Supuestos | Ninguno causal. |
| Entrenamiento | No aplica. |
| Calibración | No aplica. |
| Incertidumbre | Wilson antes y después. |
| Validación | Comparación con n-de-1. |
| Limitaciones | Antes y después no prueba causa: maduración, práctica y otras terapias también cambian. |

### MOD-27. Estados latentes de atención (Markov oculto)

| Campo | Contenido |
| --- | --- |
| Estado | Diseñado y documentado; no implementado |
| Uso | Sin uso |
| Tipo | Exploratorio |
| Módulo | Ninguno |
| Problema que resuelve | ¿Hay tramos de la sesión con otro patrón de respuesta? |
| Fundamento | Modelo de Markov oculto de dos estados (auditoría 2026-12, oportunidad 3). |
| Datos necesarios | Ensayos de una sesión. |
| Tamaño mínimo | Por definir con simulación |
| Supuestos | Dos estados con emisiones estables. |
| Entrenamiento | Baum–Welch por sesión. |
| Calibración | No aplica. |
| Incertidumbre | Probabilidades posteriores por ensayo. |
| Validación | Contra los episodios marcados. |
| Limitaciones | Riesgo de leer «atención» donde hay otra cosa; no se implementa hasta cumplir la sección 6.3 del plan de evolución. |

### MOD-28. Robustez de la decisión de dificultad

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe: no recomienda |
| Tipo | Educativo |
| Módulo | `src/inteligencia/robustez.js` |
| Problema que resuelve | ¿Qué tan firme es la decisión de precisión de MOD-20? ¿Cambiaría con pocas respuestas más o con otra previa? |
| Fundamento | Análisis de sensibilidad bayesiano: margen hasta el umbral de certeza, cuatro previas Beta enteras (uniforme, escéptica, inclinada hacia abajo e inclinada hacia arriba) y predicción beta-binomial posterior de las próximas 10 respuestas (Gelman et al., 2013). |
| Datos necesarios | Los mismos de MOD-20: aciertos y errores sin apoyo en la banda. |
| Tamaño mínimo | El de MOD-20 (12 respuestas). |
| Supuestos | Ensayos intercambiables dentro de la banda; las cuatro previas cubren supuestos razonables. |
| Entrenamiento | No aplica. |
| Calibración | La predicción se compara después con lo observado (calibración del motor, lote L11). |
| Incertidumbre | Es en sí un análisis de la incertidumbre: margen, previas e intervalo predictivo del 80 %. |
| Validación | Prueba técnica con resultados cerrados (beta-binomial uniforme = 1/11). En el piloto: proporción de bloques cuyo resultado cae dentro del intervalo predictivo. |
| Limitaciones | Solo analiza la precisión: las omisiones, el apoyo, la tendencia y la calidad que MOD-20 también usa quedan fuera. No cambia la recomendación ni la respalda (R7). No describe una capacidad del niño. |

**Hallazgo al implementarlo (15 de diciembre de 2026).** Con la ventana de 20 respuestas, el umbral alto de cada banda y la certeza de 0,8, toda decisión «parece fácil» queda a 1 o 2 errores de cambiar, con 2, 3, 4 o 6 opciones (`test/robustez.test.js`). Subir exige casi todo acierto: es prudencia del motor, no un error. Se lleva a la revisión de especialistas, que deben decidir si esa prudencia es la deseada o si conviene otra ventana.

### MOD-29. Calibración del motor

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos |
| Uso | Solo describe: no recomienda |
| Tipo | Educativo |
| Módulo | `src/inteligencia/calibracion.js` |
| Problema que resuelve | ¿Acierta el motor en lo que espera con este niño? ¿Caen alrededor de 8 de cada 10 resultados dentro del intervalo del 80 % que predijo MOD-28? |
| Fundamento | Calibración de predicciones probabilísticas con validación hacia adelante: en cada punto del historial se predice solo con los datos anteriores y se compara con las 10 respuestas siguientes en la misma banda. |
| Datos necesarios | El historial de cada actividad: respuestas sin apoyo por banda. |
| Tamaño mínimo | 10 predicciones comprobables. |
| Supuestos | Las predicciones seguidas comparten respuestas, así que no son independientes. |
| Entrenamiento | No aplica: no se ajusta nada. |
| Calibración | Es en sí la calibración del motor. |
| Incertidumbre | La proporción de resultados dentro del intervalo, con su intervalo de Wilson. Es orientativo, por la dependencia entre predicciones. |
| Validación | Prueba técnica con datos sintéticos de calibración conocida. Con un proceso estable cae cerca del 80 % (20 semillas). Con un cambio brusco se marca «estrecho». En el piloto: la proporción por niño y por actividad. |
| Limitaciones | Describe al motor, no al niño. No cambia recomendaciones ni parámetros: el motor no se ajusta solo. |



### MOD-30. Préstamo entre actividades (Beta–Binomial empírico)

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos y en el panel del niño |
| Uso | Solo describe: no recomienda |
| Tipo | Educativo |
| Módulo | `src/modelos/interpretables.js` |
| Problema que resuelve | Con pocas respuestas, el porcentaje de una actividad salta mucho (3 de 4 es 75 %). ¿Qué estimación es más estable si se toma en cuenta cómo le va al niño en sus otras actividades? |
| Fundamento | Contracción de Stein para proporciones (Efron y Morris, 1975, *JASA* 70: 311–319); modelo jerárquico Beta–Binomial con previa empírica (Gelman et al., 2013, *Bayesian Data Analysis*, 3.ª ed., cap. 5). Solo dentro del niño. |
| Datos necesarios | Aciertos y respuestas por actividad del mismo niño (las mismas respuestas de las barras del tablero). |
| Tamaño mínimo | 3 actividades con respuestas. |
| Supuestos | Las actividades del niño son intercambiables. La fuerza de la previa (a + b) se estima por momentos y se acota entre 2 y 40. |
| Entrenamiento | Previa por momentos; sin iteración. Beta incompleta regularizada por fracción continua (Lentz) y cuantiles por bisección. |
| Calibración | Pendiente: en el piloto, comparar la estimación con el porcentaje de las sesiones siguientes. |
| Incertidumbre | Intervalo creíble de 95 % de la Beta posterior de cada actividad; se muestra cuánto se acercó cada una al promedio. |
| Validación | Prueba técnica: la estimación queda entre el porcentaje bruto y el promedio, y se acerca menos cuanto más respuestas tiene la actividad. |
| Limitaciones | Si una actividad mide algo muy distinto de las demás, su estimación se acerca de más al promedio. No usa datos de otros niños ni compara al niño con nadie. No respalda recomendaciones (R7). |

### MOD-31. Rachas de aciertos y errores

| Campo | Contenido |
| --- | --- |
| Estado | Implementado (cálculo y prueba sintética), visible en #modelos y en el panel del niño |
| Uso | Solo describe: no recomienda |
| Tipo | Educativo |
| Módulo | `src/modelos/interpretables.js` |
| Problema que resuelve | ¿Los errores de una sesión se reparten al azar o vienen juntos? |
| Fundamento | Prueba de rachas de Wald y Wolfowitz (1940, *Annals of Mathematical Statistics* 11: 147–162), con aproximación normal y corrección de continuidad. |
| Datos necesarios | La secuencia de aciertos y errores de la sesión, sin sondas ni omisiones. |
| Tamaño mínimo | 10 respuestas con al menos un acierto y un error. |
| Supuestos | Las respuestas están en orden temporal. La prueba no sabe de cambios de actividad o de banda dentro de la sesión. |
| Entrenamiento | No aplica. |
| Calibración | No aplica. |
| Incertidumbre | Estadístico z frente al corte de 95 % (±1,96). |
| Validación | Prueba técnica con secuencias de rachas conocidas (alternancia perfecta, bloques). |
| Limitaciones | Errores agrupados no dicen por qué: un tramo difícil, cansancio, una distracción o un cambio de regla. Se lee junto con los registros de la sesión. No respalda recomendaciones (R7). |
