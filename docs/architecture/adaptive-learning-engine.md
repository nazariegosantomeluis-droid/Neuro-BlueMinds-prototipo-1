# Adaptive Learning Intelligence Engine

Etapa 7. Versión del motor 0.1.0 (`src/inteligencia/parametros.js`, `VERSION_MOTOR`). Estado: propuesta implementada y probada con datos sintéticos y con el niño de demostración; **sin validar con niños**.

## Responsabilidad

Transformar el historial de aprendizaje de un niño en recomendaciones educativas individualizadas para la sesión siguiente, explicadas, con su incertidumbre, y registrar qué decidió el profesional y qué se observó después.

## Límites (lo que el motor no hace)

- No actúa dentro de una sesión. La única adaptación automática en la sesión sigue siendo la regla C8 con la envolvente C9. Una prueba comprueba que ningún módulo del motor importa `adaptacion.js`, `envolvente.js` ni `src/engine/`.
- No funciona en el modo de estudio (R1).
- No compara niños ni usa datos de un niño para otro: `analizar` se niega a recibir sesiones de dos niños.
- No llama a la red ni guarda nada por su cuenta: es lógica pura. La pantalla guarda lo que decide el profesional.
- No cambia sus propios parámetros. Un cambio de regla o de umbral es una versión nueva con su entrada en `docs/decisiones/registro.md`.

## Módulos y contratos

| Módulo | Contrato | Paso del ciclo |
| --- | --- | --- |
| `observaciones.js` | `observaciones(historial) → Observacion[]` por sesión y actividad; `sesionesDe(historial)` | Observar |
| `calidad.js` | `anomalias(obs) → [{ sesion_id, actividad, motivos }]` (MOD-25) | Observar |
| `mapa.js` | `validarMapa(mapa, fichas) → problemas[]`, `cobertura`, `brechas`, `habilidadesDe` | Comprender |
| `bkt.js` | `seguimiento(secuencia) → { pL, sensibilidad, n }` (MOD-17) | Comprender |
| `dificultad.js` | `perfilDeDificultad(obs, { ficha, bandaFijada }) → { estado, razones, datos, … }` (MOD-20) | Comprender |
| `perfil.js` | `estadoDeHabilidad(h, obs, mapa)` (MOD-18, 21, 22); `construirPerfil(entrada) → Perfil` | Comprender |
| `reglas.js` | `aplicarReglas(candidatas, ctx) → { pasan, bloqueadas }` (nivel 1) | Planificar |
| `recomendador.js` | `recomendar(entrada) → { recomendaciones, bloqueadas }` (MOD-19) | Planificar |
| `decisiones.js` | `nuevaDecision`, `evaluarDecision`, `resumenPorRegla` (MOD-26) | Evaluar, aprender |
| `almacen-aprendizaje.js` | Objetivos, plan, contexto, registros y decisiones por niño en el almacén cifrado | Planificar |
| `registro-modelos.js` | `MODELOS`, `habilitadoParaRecomendar(id)` | Todos |
| `motor.js` | `analizar({ historial, fichas, mapa, nino, guardado, estudio, ahora }) → Analisis` | Orquesta |
| `aprendizaje-pantalla.js` | `renderAprendizaje(app, ctx)`; ruta `#aprendizaje?nino=…&vista=…` | Interfaz |

### Observacion

Una por sesión y actividad: banda más frecuente, modalidades, opciones, ensayos, respuestas, aciertos, omisiones, prematuras, ensayos con apoyo, aciertos sin apoyo, sondas, aciertos por modalidad, calidad, mediana de tiempo (solo informativa), terminación, la secuencia de respuestas sin apoyo (para BKT) y las omisiones por mitad de sesión (para la fatiga). Las sesiones que ya salieron con recibo (historial resumido) solo aportan respuestas, aciertos, calidad y proporciones por ventana; el motor lo dice cuando las deja fuera de un cálculo.

### Perfil

Se recalcula cada vez; no se guarda como etiqueta. Contiene la dificultad de cada actividad, el estado de cada habilidad del mapa, las sesiones, el contexto y los objetivos, y avisos. Cada dato lleva su procedencia:

| Procedencia | Significa | Ejemplo |
| --- | --- | --- |
| Observado | Lo que pasó | «Banda actual B2» |
| Medido | Lo que la tableta contó | «18 de 20 aciertos sin apoyo» |
| Inferencia | Estadística con su incertidumbre | «Precisión 90 % (IC 95 %: 70 a 97 %)» |
| Hipótesis | Supuesto del modelo, puede no ser cierto | «P(L) 0.97 con parámetros declarados» |
| Profesional | Lo que dijo o confirmó el profesional | «Se comunica con pictogramas» |

En la pantalla, inferencias e hipótesis llevan borde punteado y su nombre escrito: nunca se distinguen solo por color.

### Estados de una habilidad

| Estado | Condición |
| --- | --- |
| Sin datos | Ninguna respuesta de sus actividades |
| En aprendizaje | P(θ > θ*) < 0.5 y P(L) < 0.5 |
| Emergente | P(θ > θ*) ≥ 0.5 o P(L) ≥ 0.5, sin cumplir el dominio |
| Dominio en la tarea | 20 respuestas o más en 2 sesiones o más, P(θ > θ*) > 0.95 (criterio A9, θ* = 0.70) y P(L) ≥ 0.95 |
| Consolidada en la tarea | Dominio, más retención sostenida tras 7 días o más sin práctica, más generalización observada si la habilidad la admite |
| La registra el profesional | La tableta no la mide (expresiva, autonomía, atención conjunta…) |

«Dominio» y «consolidada» se refieren a la tarea en la tableta, no a la competencia del niño en su vida diaria.

### Perfil de dificultad

Estados: datos insuficientes, calidad baja, parece fácil, parece adecuada, parece difícil. Usa las últimas 20 respuestas sin apoyo en la banda actual (máximo 3 sesiones) y umbrales relativos al azar de la tarea: bajo = g + 0.3(1 − g), alto = g + 0.8(1 − g). «Fácil» exige P(θ > alto) > 0.8, poco apoyo, pocas omisiones y una tendencia que no baje. «Difícil» lo dicen P(θ < bajo) > 0.8 u omisiones del 30 % o más, y la razón aclara que las omisiones no indican falta de capacidad. El tiempo de respuesta se muestra, pero nunca decide.

## Arquitectura híbrida

| Nivel | Qué hace | Puede | No puede |
| --- | --- | --- | --- |
| 1. Reglas deterministas (`reglas.js`) | Límites, requisitos, seguridad, calidad | Bloquear cualquier recomendación | — |
| 2. Modelos cuantitativos (MOD-17, 18, 20, 21, 22, 25, 26) | Estimar desempeño, dificultad, retención, incertidumbre | Proponer candidatas con su evidencia | Saltarse el nivel 1; usar modelos no habilitados (R7) |
| 3. IA generativa (pendiente, `docs/architecture/ai-orchestration.md`) | Redactar explicaciones y borradores | Reescribir textos de recomendaciones que ya pasaron | Crear recomendaciones, cambiar datos, hablar con el niño |

Con pocos datos el motor lo reconoce: la recomendación es «recoger datos» y su incertidumbre es alta.

## Rendimiento

Con el niño de demostración (12 sesiones, 720 ensayos) el motor completo tarda unos 30 ms en Node en la computadora de desarrollo. Corre en el hilo principal porque no hay sesión en curso cuando se abre la pantalla; si con historiales largos pasa de 100 ms en una tableta lenta, se moverá al Web Worker de los modelos.

## Uso

1. En Ajustes, activa el modo clínico (o usa la demostración).
2. En el panel de un niño, toca **Plan de aprendizaje**.
3. **Resumen**: lo más importante para la próxima sesión, la dificultad de cada actividad y el conteo de habilidades.
4. **Recomendaciones**: abre «Datos, evidencia e incertidumbre», decide (aceptar, modificar con texto, rechazar). Si aceptas un cambio de banda, el botón «Preparar la sesión» deja la actividad y la banda listas en el inicio.
5. **Habilidades**: el mapa por dominio, con la definición operacional y los datos de cada estado. Abajo, registra observaciones de habilidades que la tableta no mide.
6. **Plan**: agrega objetivos (habilidad, objetivo con tus palabras, criterio, apoyos), cambia su estado y aprueba el plan.
7. **Contexto**: comunicación, intereses, materiales, preferencias sensoriales y de accesibilidad.
8. **Decisiones**: registro con lo observado después, resumen por regla, exportar y borrar los datos de aprendizaje del niño.

## Pruebas

`test/inteligencia.test.js` (31 pruebas): mapa, BKT (fórmula y sensibilidad), dificultad (incluida la de que la velocidad no decide), perfil, cada regla R1 a R11, recomendaciones (siete campos, ids estables), decisiones, almacén, registro de modelos y catálogo, motor completo con el niño de demostración, aislamiento de C8/C9 y la pantalla (modo de estudio, vistas, escapado).

## Siguiente mejor oportunidad (etapa 8A, motor 0.2.0)

Código: `src/inteligencia/oportunidades.js` (regla OPO-01). Aparece primero en «Resumen».

Propone de 1 a 3 alternativas para comparar, no un itinerario. Cada una tiene las siete respuestas más **qué aporta** y **qué limita**, y se decide como cualquier recomendación (aceptar, modificar, rechazar; queda en «Decisiones»). Tipos: **consolidar** (retención pendiente tras 7 días o más; repetir de inmediato no cuenta), **practicar** (banda adecuada o ajustable), **generalizar** (otra modalidad, ejemplar o actividad) y **observar más** (datos insuficientes).

Orden lexicográfico declarado, sin puntuaciones opacas ni datos de otros niños: (0) propuesta parecida rechazada hace menos de 14 días va al final y lo dice; (1) objetivo activo; (2) calidad del dato suficiente; (3) tipo (consolidar, practicar, generalizar, observar); (4) habilidad principal de la actividad; (5) más días sin práctica. Una alternativa por actividad y tipo. Sin objetivos, solo habilidades que ya se trabajan y actividades vigentes; nunca actividades de investigación ni de solo audio si el contexto dice «evitar el audio». Pasa por las reglas R1 a R11.

«Panorama» resume qué habilidades se trabajaron (con n y sesiones), cuáles tienen evidencia consistente en la tarea, cuáles necesitan más observación y qué objetivos están activos.

### Brecha corregida de la etapa 7

El recomendador generaba propuestas para actividades que el niño ya no practica (ACT-01, solo de familiarización). Ahora solo recomienda sobre actividades **vigentes**: practicadas en las 3 últimas sesiones o incluidas en un objetivo activo (`actividadVigente`). Pruebas en `test/oportunidades.test.js`.
