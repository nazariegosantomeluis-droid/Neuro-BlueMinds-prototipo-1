# Estado actual del proyecto — Fase 0

Fecha: 2026-12-14. Inspección hecha sobre el código, no sobre los informes anteriores.

AutiPal (Neuro-BlueMinds) es una herramienta de apoyo y medición para terapeutas de niños autistas de 4 a 10 años. **No es una herramienta diagnóstica.**

## 1. Repositorio y ramas

| Elemento | Estado verificado |
| --- | --- |
| `main` | `0fe57b7`. Contiene las PR #29 y #30. |
| PR #29, #30 | Integradas en `main`. |
| PR #31 a #36 | Abiertas y apiladas: cada una tiene como base la rama de la anterior. Ninguna está integrada en `main`. |
| Cabezas | #31 `09f14de`, #32 `835fa4e`, #33 `1d37ecb`, #34 `335999c`, #35 `07e280a`, #36 `706c9f1`. |
| Autoría | 106 commits de Luis Nazariego Santome y 1 de José Miguel Fausto Tapia. |
| Dependencias | Ninguna dependencia de ejecución. `package.json` no declara paquetes: la aplicación son módulos ES servidos tal cual, sin compilación. Las pruebas usan `node --test` (Node 22). |

## 2. Arquitectura actual

- **Frontend:** PWA estática (HTML, CSS y módulos ES) publicada en GitHub Pages.
  - Funciona sin conexión con un *service worker* cuya lista de archivos se genera con `tools/generar-sw.mjs`.
  - Tiene una política CSP estricta: solo recursos propios y ninguna conexión externa salvo el intermediario autorizado.
  - `src/app.js` tiene 2009 líneas y hace de enrutador y orquestador de sesiones.
- **Módulos** (número de archivos):
  - `src/` raíz (50).
  - `activities` (18), `engine` (8), `modelos` (11), `indicadores` (6), `panel` (5).
  - `clinico` (5), `transporte` (7).
  - `inteligencia` (21), `biblioteca` (7), `ia` (3), `diseno` (4).
- **Almacenamiento:** almacén local cifrado con AES-GCM a partir del PIN de la persona. La auditoría es una cadena de eventos con huella.
- **Modos:** estudio, clínico y demostración. El modo de estudio bloquea el motor adaptativo, los prototipos y la IA.
- **Backend:** solo existe el intermediario del redactor con IA (`docs/servidor/redactor/`), que **no está publicado** (`config/redactor.json` → `servicio: null`). Tiene dos formas con el mismo núcleo:
  - `servidor.mjs` para Node.
  - `worker.mjs` y `wrangler.toml` para Cloudflare Workers.

## 3. Qué existe realmente y qué solo está documentado

| Capacidad | Código | Pruebas | Uso con niños reales |
| --- | --- | --- | --- |
| Motor de actividades y Protocolo (ACT-01 a ACT-17) | Sí | Sí | Según el modo y la revisión vigente |
| Motor adaptativo: perfil, BKT, dificultad, reglas R1–R11 y recomendaciones | Sí (#31) | Sí | Solo modos clínico y demostración; nunca en estudio |
| Siguiente mejor oportunidad | Sí (#32) | Sí | Igual que el motor |
| Mapa interactivo de habilidades y evolución longitudinal | Sí (#33) | Sí | Igual que el motor |
| ACT-18 y ACT-19 (ejecutor propio) | Sí (#34) | Sí | **No**: compuerta hasta la aprobación de los dos revisores |
| ACT-20 (registro de generalización) | Sí (#34) | Sí | **No**: solo con el niño de demostración |
| Biblioteca de recursos y generador de variantes | Sí (#34) | Sí | La biblioteca es solo consulta; las variantes requieren aprobación profesional |
| Asistente educativo con 10 tareas | Cliente sí (#35); intermediario sí, sin publicar | Sí, con un proveedor falso | **No** hay servicio publicado; 6 de las 10 tareas tienen versión local sin IA |
| Ajuste «Reducir movimiento» y documentación de diseño | Sí (#36) | Sí | Sí |
| Experiencia 3D | **No** (decisión documentada) | — | — |
| Colaboración con familias y escuelas | **Solo documentada** | — | — |
| Sensores, cámara y micrófono | **Solo documentado** (interfaces futuras) | — | — |
| Rediseño de Inicio, Panel, Niños, Sesiones, Galería, Modelos y Ajustes | **No**: comparten la base de AutiPal sin la capa de diseño nueva | — | — |
| Revisión de especialistas | **No realizada**: el paquete existe y los campos de aprobación están vacíos | — | — |

## 4. Estado de las pruebas

Verificado hoy, integrando una PR tras otra en `revision-especialistas` (detalle en `docs/review/01-integration.md`):

| Paso | Pruebas | Fallos |
| --- | --- | --- |
| `main` + #31 | 709 | 0 |
| + #32 | 715 | 0 |
| + #33 | 727 | 0 |
| + #34 | 736 | 0 |
| + #35 | 743 | 0 |
| + #36 | 745 | 0 |

`npm run check-items` no da errores en ningún paso.

Las pruebas son técnicas: comprueban que el código hace lo que dice. **No son validación educativa ni clínica.**

## 5. Estado de la IA

Lo que existe:

- Diez tareas educativas con entradas mínimas, salida en bloques tipados y verificación de números en el cliente.
- Consentimiento por niño, guardado en la tableta.
- Límite de 40 tareas por día y tableta.
- Dos adaptadores de proveedor (Anthropic y OpenAI compatible), elegidos en el servidor.
- Origen restringido y código de consultorio opcional.
- Límite de 32 KB por petición y de 20 peticiones por minuto por IP.
- Tope diario opcional en el servidor (`REDACTOR_MAXIMO_DIA`).

Lo que **falta** para usar Claude de verdad (se trata en la fase 6):

1. El servidor no registra los tokens de entrada y salida, el modelo, la versión del prompt ni el coste.
2. No hay presupuesto en dólares, ni diario ni mensual: solo un conteo de tareas.
3. La llamada al proveedor no tiene tiempo límite.
4. No hay interruptor de emergencia explícito; hoy solo se puede retirar la clave.
5. El servidor no tiene modo simulado: la simulación solo existe en las pruebas.
6. No hay un tope de tokens de entrada por tarea, solo de bytes.
7. El servidor no puede comprobar el consentimiento: se verifica solo en la tableta.
8. Los contadores del Worker viven en memoria por instancia, así que el tope es aproximado.

**Clave de API:** en este entorno **no hay** ninguna clave de Anthropic configurada (comprobado sin mostrar valores). Por lo tanto, **no se ha hecho ni se puede hacer ninguna llamada real** y el gasto en Claude es 0 USD. Desde aquí tampoco se puede comprobar el saldo de API de la cuenta: hay que verlo en la consola de Anthropic (Billing). El saldo de API es independiente de la suscripción de Claude.

## 6. Problemas encontrados

1. **El orden de integración es obligatorio.** Las PR están apiladas: integrar #33 sin #32 deja la rama sin los módulos que importa.
2. **El entorno de especialistas no tiene acceso restringido.** GitHub Pages sirve todo públicamente y no hay `robots.txt` ni `noindex`.
3. **Siete pantallas antiguas con un lenguaje visual distinto** del de las pantallas nuevas.
4. **Contadores del intermediario en memoria:** en Workers no son un límite duro de gasto.
5. **`app.js` concentra el enrutado.** No hace falta dividirlo sin una razón técnica, pero cada pantalla nueva añade líneas.

## 7. Riesgos

| Riesgo | Efecto | Mitigación |
| --- | --- | --- |
| Gasto de API sin un tope en dólares | Consumir más que los 2.59 USD disponibles | Fase 6: presupuesto en dólares dentro del servidor, con un tope duro inferior al saldo y bloqueo antes de llamar |
| Publicar el entorno de especialistas sin acceso restringido | Exposición e indexación | Fase 2: Cloudflare Pages con acceso restringido o, si no, `noindex` y código de acceso |
| Confundir pruebas técnicas con validación | Afirmaciones falsas sobre la eficacia | Los seis niveles de validación de `docs/launch/release-readiness.md` |
| Datos de niños hacia un proveedor externo | Incumplimiento de privacidad | Minimización en el cliente y en el servidor, consentimiento por niño, revisión legal pendiente (fase 9) |

## 8. Próximos pasos recomendados

1. Fase 2: entorno de especialistas con escenarios ficticios y acceso restringido, sin publicarlo todavía.
2. Fase 6 antes de cualquier llamada real: presupuesto en dólares en el servidor, registro de tokens, tiempo límite, interruptor de emergencia y modo simulado.
3. Fase 3: rediseño de las siete pantallas.
4. Fases 5 y 9 antes de publicar nada.

---

## Actualización 2026-12-14: fase 2 y parte sin coste de la fase 6

Lo hecho en la rama `revision-especialistas` (detalle en `docs/review/02-specialist-environment.md`, `docs/ai/server-controls.md` y `docs/deployment/cloudflare-preparation.md`):

| Problema o riesgo anterior | Estado ahora |
| --- | --- |
| Entorno de especialistas sin acceso restringido | **Preparado, no publicado.** Cloudflare Pages con Access, más un middleware que verifica el token en cada petición. Sin configuración responde 503. Faltan el alta y la configuración de Access por parte del propietario |
| Sin datos para revisar casos | Siete escenarios ficticios generados con el motor real: adquisición, consolidada con retención, apoyos, omisiones y variabilidad, generalización, datos insuficientes y baja calidad. Hay registros de ACT-18, ACT-19 y ACT-20 |
| Sin tokens, modelo ni versión de prompt en el registro | Traza completa por ejecución, sin contenido. La tableta guarda la traza y el estado de revisión |
| Sin presupuesto en dólares | Presupuestos por solicitud, diario y mensual, con reserva del máximo y almacén persistente obligatorio para la IA real |
| Llamada sin tiempo límite | Tiempo límite configurable, sin reintentos |
| Sin interruptor de emergencia | Interruptor en la variable y en el almacén; si no se puede leer, no se llama |
| Sin modo simulado en el servidor | Modo **simulado por omisión**, con las diez tareas y respuestas marcadas SIMULADO |
| Sin tope de tokens por tarea | Límites de entrada y salida por tarea y esquema estricto. Se corrigió que se aceptaran tareas como `constructor` |
| Contadores en memoria (tope aproximado) | Para la IA real se exige KV o un archivo. Sigue siendo casi exacto: el techo duro son los créditos prepagados sin recarga automática |

Sigue pendiente lo siguiente:

- Rediseño de las siete pantallas (fase 3), que no se hizo por indicación expresa.
- Pruebas en dispositivos físicos (fase 4).
- Revisión de privacidad y legal (fase 9). Hasta completarla no hay IA externa con perfiles reales.
- Revisión de especialistas.
- Configuración de Access por el propietario.
- Prueba real con Claude: no hay clave en este entorno y necesita un presupuesto aprobado por lote.

Gasto en Claude: **0 USD**.

## Actualización 2026-12-14: riesgos de seguridad y fase 3

**Riesgos de seguridad corregidos** (commit `e07b3af`; detalle en `docs/ai/server-controls.md` y en el registro de decisiones S-01 a S-03):

- **Política de Access demasiado amplia:** el middleware exige además que el correo esté en la lista secreta `ACCESS_CORREOS`. Sin lista, responde 503.
- **Topes de gasto aproximados:** el gasto se lleva en un Durable Object con reserva atómica, así que el tope es exacto. Esto sustituye al KV y a la nota de la tabla anterior sobre los contadores.
- **Consentimiento sin comprobar en el servidor:** el servidor no envía datos de un niño sin `REDACTOR_DATOS_NINO_EXTERNO=autorizado-tras-revision-legal` y sin la declaración de consentimiento en la petición.

**Fase 3 (rediseño de las siete pantallas):** hecha y documentada en `docs/design/redesign/final-report.md`.

- La suite pasa **781 de 781**.
- Las 21 rutas dan 0 errores de consola y 0 desbordamientos, y axe da 0 violaciones WCAG 2.1 AA.
- Se mantienen pendientes las pruebas en dispositivos físicos (fase 4), la revisión legal (fase 9), la revisión de especialistas y la prueba real con Claude.

Gasto en Claude: **0 USD**.

## Actualización 2026-12-15: fase 4 (dispositivos)

Detalle en `docs/testing/physical-devices/final-report.md`.

- **Pruebas físicas:** ninguna todavía; los cinco tipos de dispositivo están pendientes. Se entregan el protocolo, un servidor local seguro (`tools/servir-local.mjs`) y la ficha del dispositivo en Ajustes.
- **Pase emulado:** 10 perfiles. Encontró 14 incidencias:
  - 9 verificadas o corregidas;
  - 2 que requieren decisión porque tocan la medición (DISP-07 y DISP-08, solo en teléfonos);
  - 3 abiertas de gravedad baja.
- **Suite:** **796 de 796**.
- **Recomendación:** apto para la revisión por especialistas en tableta con datos ficticios. La pantalla del niño no debe usarse en teléfonos.
