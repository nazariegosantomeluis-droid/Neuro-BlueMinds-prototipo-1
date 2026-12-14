# Orquestación de la IA

Etapa 7 (diseño) y etapa 6 (implementación de la capa generativa, pendiente). Decisión vigente de Luis (dic 2026): Claude por API es solo una capa **opcional** de redacción e interpretación descriptiva; la plataforma no depende de ella ni de conexión permanente.

## Tres niveles

```
Registro por ensayo ──► Nivel 2: modelos cuantitativos ──► candidatas
                                                            │
                         Nivel 1: reglas deterministas ◄────┘   (bloquea o deja pasar; registra por qué)
                                                            │
                                     recomendaciones que pasaron
                                                            │
             Nivel 3: IA generativa (opcional) ◄────────────┘   (solo redacta; no crea ni cambia)
                                                            │
                                   Profesional: acepta, modifica o rechaza
```

| Nivel | Implementado | Sin conexión | Datos que ve |
| --- | --- | --- | --- |
| 1. Reglas (`src/inteligencia/reglas.js`) | Sí | Sí | Perfil, contexto, objetivos del niño en la tableta |
| 2. Modelos (`src/inteligencia/`, `src/modelos/`) | Sí | Sí | Historial del niño en la tableta |
| 3. Generativa (`src/modelos/redactor.js` + intermediario) | Redactor con 8 tareas fijas (etapa 5); tareas del motor pendientes | No: si no hay red o no está configurada, la pantalla funciona igual sin ella | Solo un resumen sin identificadores, construido por la tarea |

## Contrato del nivel 3

Lo que ya existe (etapa 5, `docs/servidor/redactor/`): la tableta nunca tiene la clave del servicio; manda un resumen sin código del niño, fechas ni notas a un intermediario (Cloudflare Workers, plan gratuito) que agrega la clave y una instrucción de sistema fija. La política de seguridad del contenido solo permite ese origen.

Tareas nuevas propuestas para la etapa 6, con el mismo intermediario y el mismo filtro de resumen:

| Tarea | Entrada | Salida | Guardas |
| --- | --- | --- | --- |
| `explicar_recomendacion` | Campos `que`, `porque`, `esperado`, `incertidumbre` y etiquetas de procedencia de una recomendación ya aprobada por las reglas | Explicación en lenguaje sencillo para el profesional | No puede agregar datos, cifras ni evidencia que no estén en la entrada; marca «Borrador generado por IA» |
| `resumen_periodo_plan` | Objetivos (texto del profesional sin nombres), estados de habilidades, decisiones y evaluaciones descriptivas | Borrador de informe de periodo para revisión | Repite la advertencia «no causal» de cada evaluación |
| `variantes_instruccion` | Consigna de una actividad y contexto de comunicación (lista cerrada) | Variantes de la consigna adaptadas para revisión | Nunca entra en una sesión sin pasar por la revisión clínica de ítems |
| `historia_social_borrador` | Rutina descrita por el profesional | Borrador de historia social en pasos | Contenido marcado como generado; revisión humana obligatoria |

Cada salida guarda: tarea, versión de la plantilla, huella del resumen enviado, fecha y quién la aceptó. Ninguna salida se presenta como validada ni cita evidencia que no esté en la entrada.

## Lo que la IA generativa nunca hace

- Crear una recomendación o cambiar una que dejó pasar el nivel 1.
- Interactuar con el niño. No hay agente generativo abierto en la pantalla del niño.
- Diagnosticar, recomendar tratamientos clínicos o interpretar emociones.
- Recibir imágenes, audio, datos biométricos, nombres, fechas o notas libres.
- Usarse para entrenar modelos externos (configuración del servicio sin retención para entrenamiento; verificar en el contrato del proveedor antes de activar).

## Disponibilidad

Si el servicio no está configurado, no hay red o responde con error, la pantalla dice «No disponible» y todo lo demás funciona. Ninguna decisión depende de la IA generativa.
