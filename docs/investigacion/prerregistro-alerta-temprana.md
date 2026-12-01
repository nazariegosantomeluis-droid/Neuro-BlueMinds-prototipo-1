# Prerregistro: señales de alerta temprana de desregulación sin sensores

Estado: borrador listo para registrar en OSF antes de analizar datos del piloto. Idea 6 del análisis de novedad. **No es una función de la aplicación**: durante el piloto la señal se calcula y se guarda, pero nunca se muestra ni se usa (INV-9; decisión R13).

## 1. Pregunta

¿Las señales genéricas de alerta temprana (aumento de la autocorrelación y de la varianza del tiempo de respuesta) calculadas con los datos que la tableta ya registra anticipan los episodios de desregulación que el terapeuta marca, mejor que una regla simple?

## 2. Hipótesis

- **H1.** En los ensayos que preceden a un episodio de desregulación marcado, la tendencia (τ de Kendall) de la autocorrelación de orden 1 y de la varianza del residuo de ln TR es mayor que en tramos de la misma actividad sin episodio.
- **H2.** La señal combinada (τ de ρ1 y τ de la varianza por arriba de sus umbrales) distingue los tramos previos a un episodio de los tramos sin episodio mejor que la regla simple de 3 errores seguidos.

Las dos son exploratorias: el piloto (24 niños) no tiene potencia para confirmarlas (decisión R18). El objetivo es estimar su sensibilidad y su tasa de falsas alertas para decidir si vale un estudio confirmatorio.

## 3. Datos (ya registrados; no se agrega nada)

| Variable | Dónde está | Uso |
| --- | --- | --- |
| Episodio de desregulación marcado | `ordenes_terapeuta` con `accion = episodio_desregulacion` (hora, bloque, ensayo) y su confirmación al cerrar (`episodios_confirmados`) | Desenlace: solo los confirmados |
| Terminar el bloque o la sesión por «Desregulación o malestar del niño» | `ordenes_terapeuta`, `motivo_terminacion` | Desenlace secundario |
| Tiempo de respuesta | `tr_corregido_ms` si hay latencia del dispositivo; si no, `tr_bruto_ms` | Serie de ln TR |
| Validez del ensayo | `anticipatoria`, `interrumpido`, `perdida_foco`, `fallo_tecnico`, `peso_calidad` | Solo ensayos válidos para latencia |
| Errores y omisiones | `acierto`, `omision` | Regla simple de comparación |
| Señal calculada durante la sesión | `alerta_temprana` (residuos, ventana, τ, umbrales, señal, regla de 3 errores) | Solo como control de calidad: **no** se usa para el análisis, porque se calculó con toda la sesión, incluidos los ensayos posteriores al episodio |

Nada identifica al niño: los datos se analizan con el código seudónimo, en la base importada por el investigador responsable.

## 4. Análisis (método de R13, recalculado sin mirar el futuro)

1. **Segmentos.** Para cada episodio confirmado, el segmento previo son los ensayos válidos de la misma actividad y la misma sesión antes del ensayo marcado (mínimo 20). Los segmentos control son tramos de la misma longitud de sesiones del mismo niño sin episodio, emparejados por actividad y fase.
2. **Residuo.** ln TR menos la media y la tendencia lineal del segmento.
3. **Ventana.** Móvil, de la mitad de los ensayos del segmento (mínimo 10); sensibilidad con 1/4 y 3/4.
4. **Indicadores.** ρ1 y varianza en cada ventana; τ de Kendall de cada serie contra el orden de la ventana.
5. **Umbrales.** Calibrados con 500 permutaciones de los residuos de cada segmento (semilla fija, generador mulberry32 con semilla FNV-1a, como en el README): el mismo cuantil para las dos τ, el menor con 5 % o menos de falsas alertas.
6. **Comparación.** Sensibilidad (proporción de segmentos previos con señal) y falsas alertas (proporción de segmentos control con señal), con intervalos de Wilson; lo mismo para la regla de 3 errores seguidos. Diferencia de sensibilidades con intervalo por bootstrap por niño (los segmentos del mismo niño no son independientes).
7. **Implementación.** En R, independiente de la aplicación, con los vectores de prueba de R13 (`src/alerta.js` sirve de comparación).

Método de referencia: Dakos et al. (2012).

## 5. Criterios declarados antes de ver los datos

- La señal se considera **prometedora** si su sensibilidad supera la de la regla simple y el intervalo de 95 % de la diferencia (bootstrap por niño) queda por arriba de 0, con falsas alertas de 5 % o menos.
- Se considera **no prometedora** si el intervalo de la diferencia incluye el 0 o si las falsas alertas pasan de 10 %.
- Con menos de 10 episodios confirmados en todo el piloto no se calcula la comparación; se reporta solo el conteo.
- Ningún resultado se usa para cambiar la aplicación durante el piloto.

## 6. Ética y posicionamiento

- No hay cámara, micrófono, rostro ni sensores: solo lo que el niño hace en la tableta.
- La señal no diagnostica ni predice nada para un niño individual; es una pregunta de investigación sobre el método.
- Si en el futuro se mostrara algo al terapeuta, tendría que pasar por el Protocolo, el comité de ética y el consejo asesor.

## Referencia

- Dakos, V., Carpenter, S. R., Brock, W. A., et al. (2012). Methods for detecting early warnings of critical transitions in time series illustrated using simulated ecological data. *PLoS ONE, 7*(7), e41010.
