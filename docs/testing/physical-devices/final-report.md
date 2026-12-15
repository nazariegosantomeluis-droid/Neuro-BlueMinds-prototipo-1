# Informe final de la fase 4 (dispositivos)

Fecha: 2026-12-15 · Rama `revision-especialistas` · Sin integrar en `main`, sin desplegar, sin llamadas a Claude ni a otro proveedor (gasto: 0 USD) · Solo datos ficticios de demostración.

Documentos de esta fase:

- [`protocol.md`](protocol.md): el procedimiento.
- [`results.md`](results.md): las mediciones.
- [`issues.md`](issues.md): las incidencias.
- [`herramientas/`](herramientas/): el arnés reproducible.
- [`capturas/`](capturas/): las evidencias.

## 1. Lo esencial

- **Dispositivos físicos probados: ninguno.** Este entorno de trabajo es un servidor en la nube, sin tabletas ni teléfonos. Las cinco filas físicas de la matriz (iPad, tableta Android, iPhone, teléfono Android y computadora) están **pendientes**. Nada de lo emulado se presenta como físico.
- **Lo que sí se hizo:**
  - El protocolo reproducible.
  - Las herramientas para probar en dispositivos reales sin publicar nada: un servidor local seguro y la ficha del dispositivo.
  - Un pase **emulado** con 10 perfiles (cuatro modelos en dos orientaciones, más portátil y escritorio).
  - Pruebas de persistencia, sin conexión, red lenta, interrupción, preferencias, descargas, errores y estados vacíos.
- **Catorce incidencias encontradas en emulación:**
  - **Nueve verificadas o corregidas** (DISP-01 a 06, 11, 12 y 14).
  - **Dos requieren decisión** porque tocan la medición: DISP-07 y DISP-08, las dos solo en teléfonos.
  - **Tres abiertas de gravedad baja u observación** (DISP-09, DISP-10 y DISP-13).
- **Recomendación:** apto para que los especialistas lo revisen **en tableta** con datos ficticios. **No apto** todavía para la pantalla del niño en teléfonos. Falta la prueba física de las tabletas antes de cualquier uso con niños (sección 7).

## 2. Validación técnica frente a validación clínica o educativa

Esta fase es **validación técnica**: comprueba si la aplicación funciona, si los estímulos miden lo que deben, si los datos persisten y si funciona sin red. **No** dice si AutiPal enseña o mide bien a un niño. Esa es la validación clínica y educativa, que hacen los especialistas y, después, el estudio. Ninguna función queda «validada con niños» por esta fase.

## 3. Cambios de código

| Archivo | Cambio | Toca la medición |
| --- | --- | --- |
| `tools/servir-local.mjs` (nuevo) | Servidor estático para dispositivos reales: solo localhost por omisión; en la red local exige HTTPS; no sale de la raíz; no sirve `.git`, `node_modules`, `dist-revision` ni `docs/servidor`; solo lee | No |
| `src/ficha-dispositivo.js` (nuevo) y Ajustes → Tableta y revisión | Ficha copiable con modelo, sistema, navegador, pantalla, escala, calibración, contexto seguro, trabajador de servicio y persistencia. No lee personas, niños ni sesiones | No |
| `src/diseno/sistema.css`, `src/styles.css` | DISP-02, 04, 05, 11 y 14: letra de 16 px en los filtros y en el padrón; zonas de toque de 44 px (navegación, enlaces sueltos, pastillas, casillas y radios); margen al saltar a una sección; barra de tableta en vertical sin pestañas cortadas | No |
| `src/inteligencia/mapa-pantalla.js`, `aprendizaje.css` | DISP-03 y 06: zona de toque invisible en los nodos del mapa; tarjetas de Evolución con ancho máximo | No |
| `src/inicio.js`, `src/inicio-centro.js` | DISP-07: aviso «Pantalla sin calibrar» destacado y pendiente «Atender» (solo texto) | No |
| `src/app.js` | DISP-12: el salto a una sección del inicio va después de subir la página; la ficha del dispositivo se conecta a Ajustes | No |
| `src/paginas.js`, `src/app.js`, `src/inicio-centro.js` | Clase `nb-enlace` en tres enlaces sueltos | No |
| `sw-archivos.json`, `sw.js` | Lista regenerada (485 archivos) | No |

Pruebas automáticas nuevas:

- `test/servir-local.test.js` (3): rutas, argumentos y servidor real en un puerto efímero.
- `test/ficha-dispositivo.test.js` (3).
- `test/dispositivos.test.js` (9): las correcciones y la **preservación** de los tamaños de los estímulos y de la estimación sin calibrar.

## 4. Pruebas

Las cifras vienen de `results.md`. Lo que se midió con instrumentos se distingue de lo observado.

| Prueba | Resultado | Tipo |
| --- | --- | --- |
| Suite automática (`npm test`) | **796 de 796** (antes 781; 15 nuevas). Ninguna prueba existente se borró ni se debilitó, incluidas las de seguridad de la herramienta de construcción (`construirRevision('/')`, la marca `.autipal-revision`) | Instrumental |
| Ítems y licencias (`npm run check-items`) | Sin errores | Instrumental |
| 15 rutas × 10 perfiles (pase 2) | 0 errores de consola · 0 desbordamientos horizontales · pintado máximo de 160 ms | Instrumental (E) |
| Toque y legibilidad (pase 3, después de corregir) | 0 controles entre 24 y 43 px y 0 campos de menos de 16 px fuera del mapa, en iPad, iPhone y escritorio | Instrumental (E) |
| Foco con teclado | 305 elementos por perfil: ninguno tapado y todos con indicador visible | Instrumental (E) |
| axe-core, WCAG 2.1 AA (después de todas las correcciones) | 0 violaciones en las siete pantallas a 1440 y 390 px; 0 errores en 21 rutas | Instrumental (E) |
| Estímulos en tabletas y computadoras (24 sesiones) | Objetivo de 2,50 a 2,63 cm y opciones de 2,19 a 4,21 cm (4,00 como máximo calibrado); todo dentro de la pantalla; menú con pulsación larga; 0 animaciones | Calculado (E) |
| Estímulos en teléfonos | Sin calibrar, de 1,00 a 1,76 cm (**DISP-07**). Calibrado en horizontal, el objetivo se sale en parte (**DISP-08**). En vertical, calibrado, aparece el aviso de que no caben | Calculado (E) |
| Persistencia al cerrar y reabrir | Supera: PIN, niño, 12 sesiones y contraste conservados | Instrumental (E) |
| Sin conexión | Supera después de DISP-01: arranque, siete pantallas, sesión de demostración y vuelta de la red | Instrumental (E) |
| Red lenta (sin compresión, CPU × 4) | Navegación por debajo de 0,4 s; primera carga de 20 s con 4G lento y 72 s con 3G (DISP-13) | Instrumental (E) |
| Descargas, archivo inválido, estados vacíos y rutas inexistentes | Todo supera; mensajes claros, sin pantalla en blanco | Instrumental (E) |
| Contraste alto, texto muy grande y movimiento reducido en el teléfono | Sin desplazamiento horizontal; 0 transiciones con movimiento reducido | Instrumental (E) |
| Saltos a secciones | El título ya no queda tapado y «Nueva sesión» sí baja (DISP-11 y DISP-12) | Instrumental (E) |
| **Cualquier prueba física** | **Pendiente** | — |

## 5. Dispositivos pendientes

Todos los físicos: F1 a F5 de `results.md`. En cada uno faltan P-01 a P-20. Son críticos para la decisión:

- **P-12 con regla** (tamaño real de los estímulos tras calibrar) en las dos tabletas.
- **P-11** (teclado virtual y ampliación al tocar un campo) en Safari para iPad.
- **P-18** con VoiceOver y TalkBack.
- **P-14 y P-15** (persistencia tras reiniciar y sin conexión instalada como aplicación) en iPadOS, donde Safari puede borrar los datos del sitio que no se usa en siete días si no está instalado como aplicación.
- **P-20:** memoria, batería y fluidez en una tableta de gama media.

## 6. Riesgos residuales

| Riesgo | Por qué sigue | Qué lo reduce |
| --- | --- | --- |
| Safari (iPadOS e iOS) se comporta distinto de Chromium | Aquí solo hay Chromium; WebKit no está instalado | P-01 a P-20 en un iPad real |
| Teléfonos sin calibrar: estímulos a la mitad (DISP-07) | Corregirlo cambia la medición | Decisión de Luis y los especialistas; mientras tanto, la pantalla del niño solo en tabletas y calibrada |
| Referencia fuera de la pantalla en teléfonos en horizontal (DISP-08) | Corregirlo cambia la regla de inicio de sesión | Igual que DISP-07 |
| Borrado de los datos del sitio por el sistema | Depende del navegador y de si la aplicación está instalada; el almacenamiento persistente se pide, pero el sistema puede negarlo | Instalarla (Añadir a pantalla de inicio), exportar a diario (ya avisado) y P-14 en físico |
| Latencia del dedo a la pantalla | No se mide en emulación | `#latencia` con cámara lenta o Arduino (H8.2), una vez por modelo |
| Red lenta medida con latencia artificial | La espera la mete el arnés; no es una red real | P-20 con datos móviles reales |

## 7. Recomendación

- **Revisión por especialistas en tableta, con datos ficticios: sí.**
  - En emulación, ningún error de consola, ningún desbordamiento horizontal y ningún foco tapado.
  - Los estímulos están dentro de 2 a 4 cm en las dos tabletas, en las dos orientaciones, calibradas o sin calibrar.
  - Funciona sin conexión y los datos persisten.
  - Antes de la reunión conviene hacer, como mínimo, P-01 a P-13 en una tableta física (unos 45 minutos) y anotarlo en `results.md`.
- **Pantalla del niño en teléfonos: no**, hasta decidir DISP-07 y DISP-08.
- **Uso con niños reales: no.** Esta fase no lo autoriza. Faltan la prueba física, la revisión de los especialistas, la revisión legal y las compuertas ya documentadas (ACT-18, ACT-19 y ACT-20 siguen bloqueadas).
