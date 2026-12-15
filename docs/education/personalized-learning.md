# Aprendizaje personalizado

Etapa 7. Cómo AutiPal personaliza sin etiquetar, sin comparar y sin quitar el control al profesional.

## Qué se personaliza y con qué

| Qué | Con qué | Quién lo decide |
| --- | --- | --- |
| Objetivos | Fortalezas, necesidades, contexto y preferencias del niño | El profesional (pantalla «Plan») |
| Actividad y banda de la sesión siguiente | Perfil de dificultad del propio niño | El profesional, con la recomendación del motor |
| Apoyo y su desvanecimiento | Apoyo marcado por ensayo | El profesional |
| Duración y pausas | Terminaciones y omisiones recientes | El profesional |
| Modalidad (V o AV) | Contexto del niño (audio a evitar) y generalización | El profesional |
| Repaso | Días sin práctica tras el dominio | El profesional |
| Presentación (tema de imágenes, volumen, animación) | Contexto registrado y Ajustes | El profesional |

**Nunca por diagnóstico.** El contexto solo admite lo que dicen o confirman quienes conocen al niño; el formulario no tiene campo de diagnóstico y el almacén descarta los campos que no conoce.

## Principios que el código hace cumplir

| Principio | Cómo |
| --- | --- |
| No etiquetar | El perfil se recalcula en cada apertura; los estados dicen «en la tarea» y «hoy» |
| No comparar niños | El motor se niega a recibir dos niños; ningún umbral viene de otros niños |
| La velocidad no es competencia | El tiempo de respuesta no entra en ninguna decisión (prueba automática) |
| Un error no es falta de capacidad | Las razones de «difícil» lo dicen; en la banda más fácil se propone ajustar el apoyo, no exigir más |
| Respetar el rechazo | Dos terminaciones a petición del niño → recomendar hablar con él y su familia y ofrecer elegir |
| Detener sin penalización | La pausa y la terminación siguen en el menú del terapeuta; terminar no baja ningún indicador del niño |
| Sin contacto visual como requisito | Ninguna actividad ni habilidad lo pide; atención conjunta no se infiere |
| Sin recompensas coercitivas | Retroalimentación neutra existente (sin verde/rojo, prueba de estilo) |

## Experiencia del niño (sección 8 del plan)

Lo que ya existe y se conserva: pantalla neutra sin marca, opciones de 2 cm o más, sin destellos, transiciones suaves desactivadas con «reducir movimiento», temas de imágenes, volumen, modalidad V o AV, pausa guiada previsible, límite de 15 minutos. Pendiente (etapa 8): conectar el contexto registrado (animación reducida, audio a evitar) con los ajustes de la sesión de forma automática, siempre visible para el profesional antes de empezar.

## Multimodal y sensores (sección 7 del plan): evaluación

Nada nuevo se habilitó en esta etapa. Cada modalidad necesita su propia evaluación de privacidad y validez.

| Modalidad | Qué podría observar | Qué no mide | Privacidad | Decisión |
| --- | --- | --- | --- | --- |
| Toques y tiempos (ya existe) | Respuesta, latencia, toques fuera y repetidos | Comprensión, intención, atención | Local, cifrado | Se mantiene |
| Audio educativo (ya existe, AV) | Efecto de la consigna hablada (n-de-1) | Comprensión del lenguaje por sí sola | Sin grabación | Se mantiene |
| CAA (ACT-19 propuesta) | Elecciones y peticiones | Preferencias estables | Local | Diseñada; espera revisión |
| Historias y secuencias visuales | Orden de pasos | Desempeño en la vida real | Local | ACT-18 diseñada |
| Cámara | Presencia frente a la tableta | Atención, emoción, comprensión | Imagen del niño: alto riesgo | **No**: sin reconocimiento facial ni inferencia de emociones; solo se reconsideraría con procesamiento local, sin guardar imágenes y con validación propia |
| Micrófono | Vocalizaciones durante la tarea | Lenguaje, intención | Voz del niño: alto riesgo | **No** por ahora |
| Seguimiento de mirada | Hacia dónde mira | Comprensión o atención | Biométrico | **No**: el plan prohíbe tomar la mirada como prueba de comprensión |
| Sensores físicos (pulsera, frecuencia cardiaca) | Señales fisiológicas | Bienestar o estado emocional | Biométrico | **No** sin estudio específico y consentimiento |
| Realidad aumentada o virtual | Práctica en contexto simulado | Transferencia a la vida real | Depende | Fuera de alcance en 2027; requiere hardware y estudio |
| Robótica educativa | Interacción social mediada | — | Depende | Solo como integración futura; ninguna dependencia hoy |

## Familias y escuelas (sección 10 del plan)

Diseño futuro en `docs/privacy/data-governance.md`, sección «Colaboración». En esta versión no hay cuentas de familia ni de escuela ni acceso entre cuentas.
