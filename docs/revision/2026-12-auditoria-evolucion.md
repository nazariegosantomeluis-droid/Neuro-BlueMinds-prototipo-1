# Auditoría para la evolución de AutiPal (etapa 0)

Fecha: 10 de diciembre de 2026. Sobre `main` en 0f32238 (tanda 15 unida). Responde a la etapa 0 del «Prompt maestro de evolución estratégica»: entender el repositorio, ejecutar las pruebas y documentar el estado real antes de cambiar nada. Las correcciones de la etapa 1 están al final, con su estado.

## 1. Estado inicial medido

| Medida | Resultado |
| --- | --- |
| Pruebas (`npm test`, Node) | 650 de 650, en 2 min 23 s; 101 archivos de prueba |
| Banco de ítems (`npm run check-items`) | Sin errores; avisos ya conocidos (270 ítems sin revisión clínica, pictogramas de camión y tortilla) |
| Código | Unos 28,000 líneas en `src/`, `tools/` y `test/`; sin dependencias de ejecución |
| Verificación de GitHub | En verde en el último commit de `main` |
| Arranque (Chromium, CPU 4 veces más lenta) | Pantalla del PIN en 2.1 s; desbloqueo a inicio en 0.5 s |
| Modelos del niño (misma CPU, niño de demostración, 12 sesiones) | 4.9 s, con el hilo principal **bloqueado 4.5 s** (hallazgo E-03) |

## 2. Arquitectura real

Aplicación web estática (HTML, CSS y módulos ES), instalable y sin conexión (`sw.js` con su lista de archivos y versión por huella). No hay marco de trabajo ni compilación: GitHub Pages sirve el repositorio tal cual.

| Capa | Módulos | Notas |
| --- | --- | --- |
| Motor de ensayos | `src/engine/` (máquina de estados `trial.js`, reloj `clock.js`, audio, selector, calidad, registro) | Aislado de la interfaz; las pantallas de actividad solo dibujan (`src/activities/`) |
| Actividades | 17 fichas en `fichas/`, ítems en `items/` (generados por `tools/build-items.mjs`) | ACT-01, ACT-02 y ACT-07 son el piloto |
| Sesión | `src/app.js` (orquesta), rutinas, referencia motora, menú del terapeuta, fases, sondas, adaptación y envolvente (INV-1 a INV-9), alerta temprana | `app.js` tiene 1,952 líneas: deuda de modularidad (E-08) |
| Indicadores | `src/indicadores/` (A1 a A12, estadística, dominio, exportación) | Vectores de prueba para la implementación en R |
| Panel | `src/panel/` (historial, línea base, bandas, plantillas fijas) | Texto solo de plantillas con identificador |
| Modo clínico | `src/clinico/` (ficha de calidad, n-de-1, apoyo por ensayo), `src/modelos/` (anexo M), `src/modo-uso.js` | Fuera del modo de estudio |
| Datos y seguridad | `src/almacen.js` (IndexedDB, AES-GCM de 256 bits, PBKDF2-SHA-256 de 600,000 iteraciones, llave de datos envuelta por persona, datos asociados = nombre de la clave), `src/auditoria.js` (cadena SHA-256), `src/transporte/` (lotes ECDH P-256 + HKDF + AES-GCM, recibos y configuración firmados con ECDSA P-256) | Revisado con MASVS (tandas 8, 11 y 13) |
| Herramientas | `tools/` (ítems, importación, llaves, configuración, reproducción, simuladores, diccionario, latencia, entrenamiento y calibración) | Node, sin dependencias |

Dependencias entre capas: el motor no importa nada de la interfaz ni de los modelos; los modelos solo leen el registro. Se respeta la separación que pide el prompt (medición, analítica, inteligencia asistida, experiencia).

## 3. Funcionalidades

**Verificadas** (pruebas automáticas y revisión en el navegador en tandas anteriores y en esta): motor y máquina de estados; registro por ensayo y de sesión; referencia motora; rutinas; menú del terapeuta; apoyo por bloque y por ensayo; panel con línea base (D3), bandas (R12, P7) y persistencia de 2 sesiones (P16); indicadores A1 a A12 con mínimos y calidad; regla de adaptación con envolvente (prueba por propiedades de 1 millón de sesiones); huella de parámetros (INV-6); auditoría encadenada; almacén cifrado; personas con PIN generado por la tableta; lotes cifrados, importación con recibo y configuración firmada; reproducción de 20 de 20 sesiones; revisión clínica en dos rondas; modos de estudio, clínico y demostración; compuerta del estudio; autoprueba; prueba de latencia; diccionario de datos y esquemas JSON; PWA sin conexión.

**Implementadas pero sin validar con niños** (exploratorias): los modelos del anexo M, la red bayesiana de estado (parámetros propuestos), la alerta temprana (solo observación) y el redactor con IA.

**Solo estructura, sin modelo** (dicen «No disponible»): predicción entrenada y banco IRT calibrado (esperan datos reales); cambio fiable (espera la fiabilidad del piloto).

**Pendientes del equipo** (`docs/pendientes-del-equipo.md`): voz grabada, fotografías, latencia medida por modelo, revisión clínica, usabilidad con 5 terapeutas, implementación en R, llaves reales.

## 4. Modelos contra su especificación

| Modelo | Especificación | Implementación | Diferencia |
| --- | --- | --- | --- |
| Ex-Gaussiana | M2.1, por condición | Máxima verosimilitud, IC bootstrap, 150 tiempos | Juntaba bandas distintas (E-05) |
| Difusión EZ | M2.2 | Fórmulas de Wagenmakers et al. (2007), reproduce su ejemplo | Igual que arriba (E-05) |
| Curva de adquisición | M4.1 | Máxima verosimilitud binomial, IC bootstrap por ítem | Mezclaba ensayos con apoyo (E-04) |
| Refuerzo | M4.3 | Rescorla–Wagner de dos tasas, IC de Laplace | Ninguna |
| Retención | M4.5 | R(Δ) con R(0) = 1 | Ninguna |
| Tendencia | M8.1 | Kalman de tendencia lineal local, ruidos declarados | Los ruidos no se estiman: documentado |
| Cambio fiable | M8.2, línea base del Protocolo | RCI | Tomaba las 5 primeras sesiones con el indicador, no la línea base de la fase 1 (E-06) |
| Puntos de cambio | M8.4 | Segmentación binaria con BIC | Ninguna |
| Red | M13: lasso gráfico con EBIC y red temporal (VAR) | Correlaciones parciales con contracción fija e IC bootstrap; sin red temporal | Desviación documentada; la red temporal necesita muchas más sesiones (etapa 4) |
| IRT | M14: 2PL o 3PL por MML | Rasch por máxima verosimilitud conjunta con corrección | Desviación documentada; 2PL necesita cientos de niños |
| Red bayesiana | Propuesta (tanda 15) | Inferencia exacta, o ruidoso | Sus señales usaban una regla propia (mediana + 2 MAD de todas las sesiones) distinta de la banda del panel (E-07); no mostraba la contribución de cada señal ni consideraba la calidad |
| Predicción | M8.3 (riesgo de abandono) | Logística de terminar antes la sesión siguiente | Objetivo cambiado y documentado |

## 5. Hallazgos

| # | Gravedad | Hallazgo | Evidencia | Etapa 1 |
| --- | --- | --- | --- | --- |
| E-01 | Crítica | La clave del servicio de IA se escribía en la tableta y el navegador la mandaba al servicio. Rompe la regla «nunca una clave secreta en JavaScript del navegador» | `src/modelos/redactor.js` (cabecera `Authorization`), campo «Clave de acceso» en Ajustes | Corregido |
| E-02 | Importante | La política de seguridad del contenido aceptaba conexiones a cualquier sitio HTTPS (H-10) | `index.html`, `connect-src 'self' https:` | Corregido |
| E-03 | Importante | Los modelos bloqueaban el hilo principal 4.5 s en una tableta lenta | Medición de la sección 1 | Corregido |
| E-04 | Importante | Los modelos mezclaban ensayos con apoyo del terapeuta con los independientes (doble canal) | `src/modelos/datos.js` no miraba la columna `apoyo` | Corregido |
| E-05 | Importante | Ex-Gaussiana y EZ juntaban bandas de dificultad distinta en una sola distribución | `src/modelos/datos.js` | Corregido |
| E-06 | Importante | El cambio fiable no usaba la línea base del Protocolo (D3) | `src/modelos/datos.js` | Corregido |
| E-07 | Importante | La red bayesiana juzgaba «más que antes» con una regla distinta de la del panel, no mostraba qué señal pesó ni descartaba sesiones de calidad baja | `src/modelos/estado.js` | Corregido |
| E-08 | Menor | `src/app.js` concentra la orquestación (1,952 líneas) | Tamaño | Plan de la etapa 1b, sin reescritura |
| E-09 | Menor | El panel es casi todo texto: sin gráficas de evolución, distribución ni intervalos | Revisión visual | Etapa 3 |
| E-10 | Menor | La red de indicadores y el IRT se apartan de M13 y M14 | Sección 4 | Etapa 4 (documentado) |

Sin hallazgos nuevos en el almacén cifrado, la auditoría, los lotes, los recibos ni la configuración firmada: se revisaron las llaves (no exportables, IV aleatorio de 12 bytes, datos asociados con el nombre de la clave) y siguen las pruebas de la tanda 9.

## 6. Riesgos

- **Clínicos:** el contenido de ACT-03 a ACT-17 sigue siendo propuesta sin revisión, y ya se usa con niños en el modo clínico (D8). Mitigación: la revisión de los especialistas; el aviso en cada actividad.
- **Científicos:** los modelos exploratorios pueden leerse como evidencia. Mitigación: «propuesta», intervalos y mínimos visibles; nunca en el modo de estudio; nunca deciden.
- **Privacidad:** el redactor con IA es la única salida de información a otro servicio. Mitigación de la etapa 1: sin clave en la tableta, intermediario obligatorio, origen único autorizado en la política de seguridad, resumen sin identificadores.
- **Tiempos:** sin la latencia medida por modelo (H8.2), `tr_corregido_ms` queda vacío.
- **Mantenimiento:** un solo desarrollador y `app.js` grande.

## 7. Oportunidades de innovación (verificables)

1. Gráficas del panel en SVG propio (sin dependencias): evolución con la banda de línea base, distribución de tiempos, intervalos, n-de-1 y matriz de confusión (etapa 3).
2. Ficha de confiabilidad del dato visible junto a cada indicador, distinguiendo variación habitual, evidencia de cambio y datos insuficientes (etapa 3, sobre `src/clinico/ficha-calidad.js`).
3. Modelo de estados latentes (Markov oculto de dos estados) para la atención dentro de la sesión, con su pregunta, supuestos, mínimo y prueba sintética (etapa 4, solo si cumple los criterios de la sección 6.3 del prompt).
4. Validación de la red bayesiana contra los episodios marcados por el terapeuta (calibración por máxima verosimilitud cuando haya datos).
5. Informes de periodo y preguntas para la reunión clínica con el redactor, con plantillas de tarea fijas (etapa 5).

## 8. Plan por etapas

| Etapa | Qué | Criterio de terminado |
| --- | --- | --- |
| 1 (esta) | E-01 a E-07 corregidos con pruebas | 650 + pruebas nuevas en verde; navegador sin errores |
| 1b | Sacar de `app.js` la orquestación de rutas y de modelos a módulos, sin cambiar comportamiento | Mismas pruebas, sin cambios en el motor |
| 2 | Pantallas de gestión: estados vacíos, iconografía, tabletas verticales | Revisión en 4 tamaños, claro y oscuro |
| 3 | Panel analítico con gráficas SVG accesibles (título, unidad, n, intervalo, datos insuficientes) | Cada gráfica con su prueba de datos y de texto alternativo |
| 4 | Catálogo de modelos (pregunta, supuestos, mínimo, estimación, incertidumbre, prueba sintética, límites, validación, habilitación); estados latentes si cumple | Catálogo publicado; pruebas de recuperación |
| 5 | Redactor: tareas fijas (informe, periodo, preguntas para la reunión) sobre el intermediario | Pruebas de que nada identificable sale |
| 6 | Verificación: integración, reproducción, seguridad, rendimiento en tableta real | Informe de verificación actualizado |

### Etapa 1b: decisión (10 dic 2026)

Se evaluó dividir `src/app.js` y **se conserva como está**. 50 archivos de prueba verifican el contrato de la sesión leyendo `app.js` (por ejemplo, que cada propuesta de adaptación pase por la envolvente, que la referencia motora corra una vez por sesión o que el resumen del bloque se ejecute con dobles); `test/resumen-bloque.test.js` y `test/app-ejecucion.test.js` extraen funciones de ese archivo y las ejecutan. Dividirlo obligaría a reescribir esas comprobaciones sin ganar nada en el comportamiento, y tocaría el camino del ensayo, que el plan pide no mover junto con la interfaz. En su lugar, el código nuevo vive en módulos propios (`src/panel/graficas.js`, `docs/servidor/redactor/nucleo.mjs`) y `app.js` no crece. Se revisará si `app.js` pasa de 2,200 líneas o si una prueba de reproducción cubre el camino del ensayo de punta a punta.

## 9. Decisiones que necesitan a Luis

1. **Dónde vive el intermediario del redactor.** Resuelto (10 dic): Cloudflare Workers, plan gratuito (`docs/servidor/redactor/worker.mjs`, guía en su README). El servicio de IA se paga por uso.
2. **Nombrar el servicio de IA en el código.** Aprobado por Luis (10 dic), solo en el intermediario y su guía.
3. **Validez de contenido sin el F3.** Resuelto (10 dic): se fundamenta con la literatura ya investigada, sin I-CVI (`docs/validez/contenido.md`).
