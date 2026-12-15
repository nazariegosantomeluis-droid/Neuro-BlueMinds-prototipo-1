# Registro de decisiones

Una entrada por decisión técnica o de producto que cambia el motor adaptativo, el mapa o sus reglas. Las decisiones anteriores del proyecto están en `docs/revision/`.

## 2026-12-14 · Etapa 7: motor de inteligencia adaptativa 0.1.0

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 7-01 | El motor recomienda solo para la sesión siguiente; dentro de la sesión sigue la regla C8 con su envolvente C9 | No cambiar el protocolo ni lo verificado (1 millón de sesiones por propiedades) | Un adaptador en la sesión con IA |
| 7-02 | Código nuevo en `src/inteligencia/`; `app.js` solo gana la ruta (+12 líneas, 1,996) | Decisión de la etapa 1b: no dividir `app.js` | Separar la orquestación |
| 7-03 | Motor apagado en modo de estudio (R1) | Protocolo | Mostrarlo en modo lectura |
| 7-04 | Dominio en la tarea = A9 (θ* 0.70, 95 %) + BKT ≥ 0.95 + 20 respuestas en 2 sesiones; consolidado = + retención tras 7 días + generalización | Distinguir dominio estadístico de competencia (sección 5.1) | Solo BKT, o solo precisión |
| 7-05 | BKT con parámetros declarados y un intervalo de sensibilidad | No hay datos para estimarlos; no se simula validación | Estimar con datos simulados |
| 7-06 | Umbrales de dificultad relativos al azar de cada tarea | Una precisión de 70 % no significa lo mismo con 2 que con 4 opciones | Umbral fijo |
| 7-07 | El tiempo de respuesta no decide nada | La velocidad no es competencia (sección 19) | Usar τ o la mediana para subir |
| 7-08 | Solo respuestas sin apoyo para la precisión; el apoyo se mira aparte | Doble canal (E-04) | Mezclarlas |
| 7-09 | Registro de 27 componentes; solo 8 (MOD-17 a 22, 25, 26) pueden respaldar recomendaciones | Reglas transparentes y modelos con incertidumbre | Habilitar los exploratorios |
| 7-10 | Descartados: DKT y bandido contextual con niños | Datos insuficientes, opacidad y experimentación automática | — |
| 7-11 | El perfil no se guarda; se recalcula | Evitar etiquetas fijas | Guardar el estado del niño |
| 7-12 | Lo del profesional (objetivos, plan, contexto, registros, decisiones) en el almacén cifrado, por niño, exportable y borrable | Privacidad y derechos | Guardarlo con las sesiones del estudio |
| 7-13 | Mapa de 20 dominios (los 19 del plan + académicas iniciales) y 25 habilidades; atención conjunta e imitación fuera de la tableta | Lo que la tableta puede observar | Inferirlas de la interacción |
| 7-14 | ACT-18 a ACT-20 diseñadas, no implementadas | Requieren revisión clínica y fotos reales | Implementarlas con contenido sin revisar |
| 7-15 | Pantalla con el sistema de diseño AutiPal existente (Apple como referencia, aprobado por Luis) | Coherencia con la marca aprobada | Un lenguaje visual nuevo solo para esta pantalla |
| 7-16 | Borrar al niño de demostración borra también sus datos de aprendizaje | No dejar restos | — |

## 2026-12-14 · Etapa 8A: siguiente mejor oportunidad (motor 0.2.0)

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 8A-01 | Alternativas (máximo 3) con ventaja y límite, no una sola recomendación | El plan pide proponer alternativas y explicar sus diferencias, sin itinerario universal | Una «mejor» actividad única |
| 8A-02 | Orden lexicográfico con criterios declarados, sin puntuación numérica | Una puntuación sumada aparenta una precisión que no existe y esconde el porqué | Puntuación ponderada |
| 8A-03 | «Consolidar» solo tras 7 días o más sin práctica | Repetir de inmediato no es retención | Repetir al día siguiente |
| 8A-04 | Recomendaciones solo sobre actividades vigentes | Brecha encontrada al revisar #31 (ACT-01) | Mantenerlas todas |
| 8A-05 | `VERSION_MOTOR` pasa a 0.2.0 | Cambian las recomendaciones y sus ids | — |

## 2026-12-14 · Etapas 8D y 8E: mapa interactivo y seguimiento longitudinal

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 8D-01 | Grafo SVG propio con disposición determinista | Sin dependencias, sin conexión, mismo dibujo siempre | Simulación de fuerzas (d3-force): dibujo distinto en cada visita |
| 8D-02 | Siete estados visuales con forma propia | No transmitir información solo con color | Barras de progreso o semáforo |
| 8D-03 | Panel de instrumento oscuro solo para el mapa | Contraste de nodos y relaciones; el resto conserva la superficie clara | Toda la aplicación oscura |
| 8E-01 | Retención solo tras 7 días o más; repeticiones inmediatas aparte | No confundir repetición con retención | Cualquier sesión posterior |
| 8E-02 | Generalización solo con variación en una dimensión | Repetir la misma tarea no generaliza (prueba encontró y corrigió un error que contaba actividad y modalidad de la misma tarea como dos fuentes) | Contar fuentes sin mirar la dimensión |
| 8E-03 | Informe con cada línea marcada hecho o interpretación | Separar lo observado de lo inferido | Texto corrido |

## 2026-12-14 · Etapas 8B y 8F: actividades nuevas, biblioteca y variantes

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 8B-01 | ACT-18 y ACT-19 con ejecutor propio, fuera del motor de ensayos | No tocar el Protocolo ni su registro; ACT-19 no tiene respuesta correcta | Fichas en el motor de ensayos |
| 8B-02 | Compuerta: prototipos solo en la demostración hasta la aprobación de los dos revisores | No activar funciones clínicas sin revisión | Habilitarlas con aviso |
| 8B-03 | Sin temporizadores en ACT-18 y ACT-19; detenerse no es error | Sin presión ni penalización (sección 5 del plan) | Límite de respuesta |
| 8B-04 | Dos interruptores sin barrido automático | El barrido impone un ritmo | Barrido con temporizador |
| 8B-05 | ACT-20 como registro con fuente y tipo de evidencia; reporte familiar ≠ observación directa | No presentar un reporte como medición | Escala de puntuación |
| 8F-01 | Biblioteca derivada de `items/licencias.csv` | Una sola fuente de licencias | Duplicar metadatos |
| 8F-02 | Variantes con contrato de medición inviolable y verificación automática | La IA no puede cambiar en silencio lo que se mide | Revisión solo humana |
| 8F-03 | Modificar una variante crea una versión nueva sin aprobación | Trazabilidad de qué versión se usó | Editar en sitio |

## 2026-12-14 · Etapa 8C: asistente educativo con IA

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 8C-01 | Evolucionar el redactor y su intermediario | No duplicar; conserva E-01 y E-02 | Un segundo cliente de IA |
| 8C-02 | Proveedor elegido en el intermediario (anthropic u openai compatible) | Intercambiar modelos sin tocar la tableta | SDK del proveedor en la tableta |
| 8C-03 | Salida en bloques tipados y verificación de números | Distinguir hechos de interpretaciones e impedir resultados inventados | Texto libre |
| 8C-04 | Consentimiento por niño solo para tareas con sus datos | Minimizar fricción sin bajar la protección | Consentimiento global |
| 8C-05 | Versión local sin IA para 6 de 10 tareas | La plataforma funciona sin proveedor | Depender de la IA |
| 8C-06 | Nunca texto libre del profesional ni fechas en la entrada | Pueden contener datos identificables | Filtrar nombres con heurística |

## 2026-12-14 · Etapas 8G y 8H: diseño, movimiento y preparación de lanzamiento

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 8G-01 | Ajuste «Reducir movimiento» en Personas, además de `prefers-reduced-motion` | Quien usa la tableta puede no controlar la configuración del sistema | Depender solo del sistema operativo |
| 8G-02 | `app.js` solo aplica la preferencia; las animaciones viven en las pantallas | No mezclar movimiento con el motor de actividades ni con el registro de respuestas | Animar desde el enrutador |
| 8G-03 | Experiencia 3D no implementada en esta entrega | Ninguna actividad revisada la necesita todavía; añade peso y riesgo sensorial; condiciones documentadas en `docs/design/3d-experiences.md` | Objeto 3D decorativo en el inicio |
| 8G-04 | Las alternativas de «siguiente oportunidad» se rotulan siempre «Siguiente actividad» | El rótulo «Objetivos» aparecía sin objetivo asociado y confundía | Rótulo según exista objetivo |
| 8H-01 | Paquete de revisión generado desde el código (`tools/paquete-revision.mjs`) | Lo que revisan los especialistas es exactamente lo que ejecuta la aplicación | Documento escrito a mano |
| 8H-02 | Seis niveles de validación por función en `release-readiness.md`; ninguna marcada como revisada o validada | No inventar aprobaciones | Estado único «listo» |
