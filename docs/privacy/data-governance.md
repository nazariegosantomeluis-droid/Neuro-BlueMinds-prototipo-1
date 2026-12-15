# Gobernanza de datos

Etapa 7. Conserva todas las protecciones existentes (`docs/verificacion/masvs.md`) y documenta lo que agrega el motor adaptativo.

## Datos nuevos del motor

| Dato | Para qué | Dónde | Sale de la tableta |
| --- | --- | --- | --- |
| Objetivos (habilidad, texto del profesional, criterio, apoyos, estado) | Plan individualizado | Almacén cifrado, `neuro-blueminds.aprendizaje.objetivos` | No; solo con «Descargar (JSON)» |
| Estado del plan con su historial de aprobación | Trazabilidad | `…aprendizaje.plan` | No |
| Contexto (comunicación, intereses, materiales, preferencias sensoriales, accesibilidad, contexto educativo, apoyos, fuente) | Personalizar la presentación | `…aprendizaje.contexto` | No |
| Observaciones del profesional de habilidades que la tableta no mide | Perfil completo | `…aprendizaje.registros` | No |
| Decisiones (copia mínima de la recomendación, decisión, cambio, motivo, persona, versión) | Evaluar y aprender | `…aprendizaje.decisiones` | No |
| Perfil y recomendaciones | — | **No se guardan**: se recalculan del historial | — |

Todo va por código seudónimo del niño. El almacén es el de `src/almacen.js` (AES-GCM de 256 bits con la llave de datos envuelta por persona; PBKDF2-SHA-256 de 600,000 iteraciones). Nada del motor va en los lotes del estudio.

## Minimización

- El contexto acepta solo campos de una lista cerrada; un campo desconocido (por ejemplo, «diagnóstico») se descarta (prueba automática).
- Los textos libres tienen tope de 300 a 500 caracteres y la pantalla pide no escribir datos que identifiquen.
- La auditoría registra eventos del motor (`aprendizaje_decision`, `_objetivo`, `_plan`, `_contexto`, `_registro`, `_preparar`, `_exportar`, `_borrar`) con el código, la regla y el estado, **nunca el texto libre**.

## Derechos y ciclo de vida

| Acción | Cómo |
| --- | --- |
| Exportar | «Decisiones» → «Descargar (JSON)» (formato `autipal-aprendizaje`, versión 1) |
| Borrar | «Decisiones» → «Borrar los datos de aprendizaje» (dos toques); las sesiones del niño no se tocan |
| Borrar al niño de demostración | Borra también sus datos de aprendizaje |
| Retención | Mientras el niño esté inscrito en la tableta; la política de retención por plazo queda para la versión con servidor |

## Separación de roles

Hoy: personas con PIN propio (terapeuta o administrador) en la misma tableta; cada decisión guarda quién la tomó. No hay acceso remoto ni cuentas en la nube.

## Colaboración con familias y escuelas (diseño futuro, no publicado)

| Rol | Puede ver | No puede |
| --- | --- | --- |
| Terapeuta responsable | Todo lo del niño | Ver niños de otro terapeuta sin permiso |
| Docente | Objetivos y actividades que el terapeuta comparte explícitamente | Ver el perfil, los indicadores o las decisiones |
| Familia | Objetivos en lenguaje sencillo, actividades para casa compartidas | Recibir interpretaciones clínicas automáticas |
| Centro educativo (administración) | Lista de alumnos con autorización | Datos de aprendizaje |

Requisitos antes de publicar: servidor con cifrado en tránsito y en reposo, autorización explícita por elemento compartido (nada por defecto), registro de cada acceso, revocación, y evaluación de impacto de privacidad propia. Ningún acceso entre cuentas por defecto.

## Servicios externos

El único es el intermediario del redactor (opcional), que recibe resúmenes sin identificadores. Los datos infantiles no se usan para entrenar modelos externos: verificar las condiciones del proveedor antes de activar y elegir la opción sin retención.

## Requisitos legales por verificar con asesoría (antes de habilitar servicios externos o servidor)

En México, la ley federal de protección de datos personales en posesión de particulares (LFPDPPP, verificar el texto vigente tras su reforma de 2025 y su reglamento): datos de salud como datos sensibles con consentimiento expreso; consentimiento de quien ejerce la patria potestad o tutela para menores; aviso de privacidad; derechos ARCO; transferencias a proveedores en el extranjero. Si se atiende a niños fuera de México, revisar la normativa local (por ejemplo, RGPD en la Unión Europea o COPPA en EE. UU.). Esta sección no es asesoría legal.

## Nuevas modalidades

Cualquier sensor, cámara o micrófono requiere su propia evaluación de impacto de privacidad antes de una línea de código (`docs/education/personalized-learning.md`).
