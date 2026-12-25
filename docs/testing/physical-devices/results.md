# Resultados de la fase 4 (dispositivos)

Fecha: 2026-12-15 · Rama `revision-especialistas` · Protocolo: `protocol.md` (versión 1).

> **Ningún dispositivo físico se ha probado todavía.** Este entorno de trabajo es un servidor en la nube, sin tabletas ni teléfonos conectados. Todo lo que sigue es **emulado (E)**: Chromium con el tamaño, la escala, el toque y el agente de usuario de cada modelo. Los perfiles «iPad» e «iPhone» usan el motor de Chrome, **no Safari**. Las filas **F** quedan pendientes y se llenan con `protocol.md`.

## 1. Matriz de dispositivos

| # | Tipo | Modelo | Sistema | Navegador y versión | Resolución (CSS · escala) | Orientación | Fecha | Tipo de prueba | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F1 | iPad o tableta equivalente | *por definir* | iPadOS | Safari | — | vertical y horizontal | — | **Física** | **Pendiente** |
| F2 | Tableta Android | Samsung Galaxy Tab A9+ | Android (versión por anotar en la ficha) | Chrome, en `autipal-revision.pages.dev` (`revision-v3`) | por anotar en la ficha | vertical y horizontal | 2026-12-15 y 2026-12-23 | **Física (informada por Luis)** | **Hecha el 23 de diciembre:** 33 de 36 pasos pasan y 3 fallan (P-11, P-28 y P-29). Medidas con regla anotadas; faltan las cifras de P-20 y el detalle de P-12b. Ver la sección 11 |
| F3 | iPhone o equivalente | *por definir* | iOS | Safari | — | vertical y horizontal | — | **Física** | **Pendiente** |
| F4 | Teléfono Android | *por definir* | Android | Chrome | — | vertical y horizontal | — | **Física** | **Pendiente** |
| F5 | Portátil o escritorio | *por definir* | — | Chrome, Edge, Firefox; Safari si es Mac | — | — | — | **Física** | **Pendiente** |
| E1 | Perfil «iPad (gen 7)» | iPad 10,2" (264 ppp) | emulado | Chrome for Testing 158 con el agente de Safari | 810 × 1080 · 2 | vertical y horizontal | 2026-12-15 | Emulada | Hecha |
| E2 | Perfil «Galaxy Tab S4» | Galaxy Tab S4 10,5" (287 ppp) | emulado | Chrome for Testing 158 con el agente de Chrome Android | 712 × 1138 · 2,25 | vertical y horizontal | 2026-12-15 | Emulada | Hecha |
| E3 | Perfil «iPhone 13» | iPhone 13 6,1" (460 ppp) | emulado | Chrome for Testing 158 con el agente de Safari | 390 × 664 · 3 | vertical y horizontal | 2026-12-15 | Emulada | Hecha |
| E4 | Perfil «Pixel 7» | Pixel 7 6,3" (416 ppp) | emulado | Chrome for Testing 158 con el agente de Chrome Android | 412 × 839 · 2,625 | vertical y horizontal | 2026-12-15 | Emulada | Hecha |
| E5 | Portátil | — | emulado | Chrome for Testing 158 | 1280 × 800 · 1, sin toque | — | 2026-12-15 | Emulada | Hecha |
| E6 | Escritorio | — | emulado | Chrome for Testing 158 | 1920 × 1080 · 1, sin toque | — | 2026-12-15 | Emulada | Hecha |

Las densidades (ppp) son las de fábrica de cada modelo y se usan para **calcular** el tamaño físico en la emulación. En un dispositivo real, el tamaño se **mide con una regla** después de calibrar (P-03 y P-12).

Para cada dispositivo físico, pega aquí la ficha que da Ajustes → Tableta y revisión → «Ficha del dispositivo para pruebas» (paso P-02).

## 2. Calibración: lo que supone la aplicación sin calibrar (E · calculado)

Sin calibrar, AutiPal estima los píxeles por centímetro suponiendo una pantalla táctil de 10 pulgadas de diagonal (`cm.estimated()` en `src/app.js`; esta fase no lo cambió). La columna «px CSS/cm (fábrica)» sale de la densidad del modelo.

| Perfil | Viewport CSS | Escala | Toque | px CSS/cm (fábrica) | px/cm estimado sin calibrar | Error de la estimación |
| --- | --- | --- | --- | --- | --- | --- |
| ipad-vertical | 810 × 1080 | 2 | sí | 51.97 | 53.15 | +2 % |
| ipad-horizontal | 1080 × 810 | 2 | sí | 51.97 | 53.15 | +2 % |
| tab-s4-vertical | 712 × 1138 | 2.25 | sí | 50.22 | 52.85 | +5 % |
| tab-s4-horizontal | 1138 × 712 | 2.25 | sí | 50.22 | 52.85 | +5 % |
| iphone-vertical | 390 × 664 | 3 | sí | 60.37 | 30.32 | -50 % |
| iphone-horizontal | 750 × 342 | 3 | sí | 60.37 | 32.45 | -46 % |
| pixel-vertical | 412 × 839 | 2.625 | sí | 62.39 | 36.80 | -41 % |
| pixel-horizontal | 863 × 360 | 2.625 | sí | 62.39 | 36.81 | -41 % |
| portatil | 1280 × 800 | 1 | no | 37.80 | 37.80 | -0 % |
| escritorio | 1920 × 1080 | 1 | no | 37.80 | 37.80 | -0 % |

**Lectura.** En las tabletas de 10" el error es pequeño (+2 % y +5 %). En los teléfonos los estímulos salen a la mitad (DISP-07). En la computadora no hay estimación táctil: 96 ppp por norma de CSS, y la calibración con regla es la que vale.

## 3. Pantallas del adulto, toque y foco (E · instrumental)

Por cada perfil se recorren 15 rutas: las siete pantallas, el plan de aprendizaje (resumen, mapa, evolución y generalización), la biblioteca, los prototipos de ACT-18 y ACT-19 y la calibración. «Foco» es el recorrido con Tab por las siete pantallas: 45 pulsaciones por pantalla, en los perfiles verticales y en la computadora.

**Pase 2** (después de las primeras correcciones, 2026-12-15):

| Perfil | Rutas | Errores de consola | Desbordamiento horizontal | Pintado máx. (ms) | Controles < 24 px (fuera del mapa) | Nodos del mapa < 24 px | Controles 24–43 px | Campos < 16 px | Foco tapado / sin indicador |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ipad-vertical | 15 | 0 | 0 | 158 | 1 | 0 | 15 | 1 | 0 |
| ipad-horizontal | 15 | 0 | 0 | 98 | 1 | 0 | 15 | 1 | — |
| tab-s4-vertical | 15 | 0 | 0 | 110 | 1 | 0 | 15 | 1 | 0 |
| tab-s4-horizontal | 15 | 0 | 0 | 160 | 1 | 0 | 15 | 1 | — |
| iphone-vertical | 15 | 0 | 0 | 118 | 1 | 45 | 15 | 1 | 0 |
| iphone-horizontal | 15 | 0 | 0 | 151 | 1 | 0 | 15 | 1 | — |
| pixel-vertical | 15 | 0 | 0 | 118 | 1 | 45 | 15 | 1 | 0 |
| pixel-horizontal | 15 | 0 | 0 | 125 | 1 | 0 | 15 | 1 | — |
| portatil | 15 | 0 | 0 | 122 | 1 | 0 | 15 | 1 | 0 |
| escritorio | 15 | 0 | 0 | 102 | 1 | 0 | 15 | 1 | 0 |

**Pase 3** (después de corregir las pastillas, las etiquetas de casillas y radios y los selectores del padrón; perfiles iPad vertical, iPhone vertical y escritorio):

| Perfil | Rutas | Errores de consola | Desbordamiento horizontal | Pintado máx. (ms) | Controles < 24 px (fuera del mapa) | Nodos del mapa < 24 px | Controles 24–43 px | Campos < 16 px | Foco tapado / sin indicador |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ipad-vertical | 15 | 0 | 0 | 123 | 1 | 0 | 0 | 0 | 0 |
| iphone-vertical | 15 | 0 | 0 | 114 | 1 | 45 | 0 | 0 | 0 |
| escritorio | 15 | 0 | 0 | 108 | 1 | 0 | 0 | 0 | 0 |

- **El único control de menos de 24 px** es el enlace «Niños inscritos» dentro de una frase de ayuda. Es un enlace en línea, que WCAG 2.5.8 exceptúa.
- **Nodos del mapa:**
  - En las tabletas y la computadora quedan entre 24 y 44 px; antes del pase 2 medían de 13 a 20 px.
  - En los teléfonos en vertical miden de 16 a 17 px de alto; antes del pase 2 medían de 7 a 9 px. Para esos casos están la vista «Perfil» y el zoom (DISP-03).
- **Controles de 24 a 43 px:** en el pase 2 eran 15 por perfil (pastillas, opciones de banda y casillas de 40 px). En el pase 3 son 0 (DISP-05).
- **Campos de menos de 16 px:** en el pase 2 quedaba 1 (los selectores del padrón de Niños). En el pase 3 son 0 (DISP-02).
- **Foco:** 305 elementos enfocados por perfil. Ninguno quedó tapado por la barra y todos tienen indicador visible.
- **Barra superior en tabletas en vertical:** con siete pestañas medía 851 px. Ahora son cinco, y también cabe con la pestaña secundaria actual a 712 y 810 px. A 641 px, con una secundaria activa, todavía hay que deslizarla (DISP-14).
- **axe-core, WCAG 2.1 AA** (siete pantallas a 1440 y 390 px, después de todas las correcciones): 0 violaciones, 0 errores y 0 desbordamientos en las 21 rutas.

## 4. Pantalla del niño (E · calculado con la densidad de fábrica)

Sesión de demostración con 3 ensayos:

- ACT-01 en la banda B3 (cuatro opciones en fila).
- ACT-08 en la banda B4 (búsqueda en 4 × 4).

Cada una se probó dos veces: **sin calibrar** (la estimación de la aplicación) y **«fábrica»** (la calibración que daría una regla, según la densidad del modelo). Se tocó con eventos táctiles y se abrió el menú del terapeuta con una pulsación larga de 1,1 s sobre la esquina.

| Perfil | Calibración | Actividad | Empezó | Aviso «no caben» | Objetivo ref. (cm físicos) | Opciones (cm físicos) | Todo dentro de pantalla | Menú con pulsación larga | Animaciones en la pantalla del niño | Botón de pausa (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ipad-vertical | sin calibrar | ACT-01 B3 | sí | no | 2.56 | 2.62 | sí | sí | 0 | 64 |
| ipad-vertical | sin calibrar | ACT-08 B4 | sí | no | 2.56 | 3.07 | sí | sí | 0 | 64 |
| ipad-vertical | fábrica | ACT-01 B3 | sí | no | 2.50 | 2.65 | sí | sí | 0 | 62 |
| ipad-vertical | fábrica | ACT-08 B4 | sí | no | 2.50 | 3.00 | sí | sí | 0 | 62 |
| ipad-horizontal | sin calibrar | ACT-01 B3 | sí | no | 2.56 | 3.92 | sí | sí | 0 | 64 |
| ipad-horizontal | sin calibrar | ACT-08 B4 | sí | no | 2.56 | 2.52 | sí | sí | 0 | 64 |
| ipad-horizontal | fábrica | ACT-01 B3 | sí | no | 2.50 | 3.95 | sí | sí | 0 | 62 |
| ipad-horizontal | fábrica | ACT-08 B4 | sí | no | 2.50 | 2.55 | sí | sí | 0 | 62 |
| tab-s4-vertical | sin calibrar | ACT-01 B3 | sí | no | 2.63 | 2.23 | sí | sí | 0 | 63 |
| tab-s4-vertical | sin calibrar | ACT-08 B4 | sí | no | 2.63 | 2.89 | sí | sí | 0 | 63 |
| tab-s4-vertical | fábrica | ACT-01 B3 | sí | no | 2.50 | 2.29 | sí | sí | 0 | 60 |
| tab-s4-vertical | fábrica | ACT-08 B4 | sí | no | 2.50 | 2.92 | sí | sí | 0 | 60 |
| tab-s4-horizontal | sin calibrar | ACT-01 B3 | sí | no | 2.63 | 4.21 | sí | sí | 0 | 63 |
| tab-s4-horizontal | sin calibrar | ACT-08 B4 | sí | no | 2.63 | 2.19 | sí | sí | 0 | 63 |
| tab-s4-horizontal | fábrica | ACT-01 B3 | sí | no | 2.50 | 4.00 | sí | sí | 0 | 60 |
| tab-s4-horizontal | fábrica | ACT-08 B4 | sí | no | 2.50 | 2.23 | sí | sí | 0 | 60 |
| iphone-vertical | sin calibrar | ACT-01 B3 | sí | no | 1.26 | 1.00 | sí | sí | 0 | 36 |
| iphone-vertical | sin calibrar | ACT-08 B4 | sí | no | 1.26 | 1.30 | sí | sí | 0 | 36 |
| iphone-vertical | fábrica | ACT-01 B3 | no | sí | — | — | — | — | 0 | — |
| iphone-vertical | fábrica | ACT-08 B4 | no (no medido: el arnés no volvió al inicio tras el aviso) | no | — | — | — | — | 0 | — |
| iphone-horizontal | sin calibrar | ACT-01 B3 | sí | no | 1.34 | 1.76 | sí | sí | 0 | 39 |
| iphone-horizontal | sin calibrar | ACT-08 B4 | no | sí | — | — | — | — | 0 | — |
| iphone-horizontal | fábrica | ACT-01 B3 | sí | no | 2.50 | 2.00 | **no** | sí | 0 | 72 |
| iphone-horizontal | fábrica | ACT-08 B4 | no | sí | — | — | — | — | 0 | — |
| pixel-vertical | sin calibrar | ACT-01 B3 | no | sí | — | — | — | — | 0 | — |
| pixel-vertical | sin calibrar | ACT-08 B4 | no (no medido: el arnés no volvió al inicio tras el aviso) | no | — | — | — | — | 0 | — |
| pixel-vertical | fábrica | ACT-01 B3 | no | sí | — | — | — | — | 0 | — |
| pixel-vertical | fábrica | ACT-08 B4 | no (no medido: el arnés no volvió al inicio tras el aviso) | no | — | — | — | — | 0 | — |
| pixel-horizontal | sin calibrar | ACT-01 B3 | sí | no | 1.48 | 1.70 | sí | sí | 0 | 44 |
| pixel-horizontal | sin calibrar | ACT-08 B4 | no | sí | — | — | — | — | 0 | — |
| pixel-horizontal | fábrica | ACT-01 B3 | sí | no | 2.50 | 2.00 | **no** | sí | 0 | 75 |
| pixel-horizontal | fábrica | ACT-08 B4 | no | sí | — | — | — | — | 0 | — |
| portatil | sin calibrar | ACT-01 B3 | sí | no | 2.50 | 4.00 | sí | sí | 0 | 45 |
| portatil | sin calibrar | ACT-08 B4 | sí | no | 2.50 | 3.00 | sí | sí | 0 | 45 |
| portatil | fábrica | ACT-01 B3 | sí | no | 2.50 | 4.00 | sí | sí | 0 | 45 |
| portatil | fábrica | ACT-08 B4 | sí | no | 2.50 | 3.00 | sí | sí | 0 | 45 |
| escritorio | sin calibrar | ACT-01 B3 | sí | no | 2.50 | 4.00 | sí | sí | 0 | 45 |
| escritorio | sin calibrar | ACT-08 B4 | sí | no | 2.50 | 3.00 | sí | sí | 0 | 45 |
| escritorio | fábrica | ACT-01 B3 | sí | no | 2.50 | 4.00 | sí | sí | 0 | 45 |
| escritorio | fábrica | ACT-08 B4 | sí | no | 2.50 | 3.00 | sí | sí | 0 | 45 |


**Lectura.**

- **Tabletas y computadoras (6 perfiles × 2 actividades × 2 calibraciones = 24 sesiones):**
  - El objetivo de la referencia mide de 2,50 a 2,63 cm.
  - Las opciones miden de 2,19 a 4,21 cm.
  - Todo queda dentro de la pantalla.
  - La pulsación larga abre el menú en todos los casos.
  - 0 animaciones.
  - Sin calibrar, en el Galaxy Tab S4 algunas opciones pasan de 4 cm (4,21) por el +5 % de la estimación. Con la calibración quedan en 4,00.
- **Teléfonos:**
  - Sin calibrar, los estímulos quedan muy por debajo de 2 cm (DISP-07).
  - Calibrados en horizontal, el objetivo de la referencia se sale en parte (DISP-08).
  - En vertical, calibrados, aparece correctamente el aviso de que no caben.
- **«No medido»:** el arnés no volvió al inicio después de ese aviso. Es una limitación de la herramienta y no afecta a la conclusión: esos casos ya muestran el aviso con ACT-01.
- **Toques:** cada toque sintético hizo avanzar la sesión. **No** se verificó, toque por toque, que cada uno quedara registrado exactamente una vez: eso es el paso P-12 en físico. La exactitud temporal del toque real solo se puede medir en físico (`#latencia`).

## 5. Persistencia, sin conexión e interrupciones (E · Galaxy Tab S4 en horizontal)

| Prueba (paso) | Procedimiento emulado | Resultado | Tipo |
| --- | --- | --- | --- |
| Persistencia al cerrar y reabrir (P-14) | Perfil de navegador persistente: crear la persona y la demostración y poner contraste alto; cerrar el navegador; volver a abrirlo | **Supera.** Pide el PIN y conserva: modo «Demostración», 1 niño, 12 sesiones y contraste alto. 0 errores | Instrumental (E) |
| Reiniciar el dispositivo (P-14) | No se puede emular | **Pendiente F** | — |
| Arranque sin red (P-15) | Trabajador de servicio activo con 485 archivos en caché; corte de red en el servidor y en el navegador; recarga | **Supera** después de corregir DISP-01. Arranca, pide el PIN y abre las siete pantallas sin red | Instrumental (E) |
| Sesión sin red (P-15) | Demostración, ACT-01, 2 ensayos, sin red | **Supera.** La pantalla del niño aparece | Instrumental (E) |
| Vuelta de la red (P-15) | Restablecer la red y recargar | **Supera.** Todo sigue igual, sin errores | Instrumental (E) |
| Instalada como aplicación (P-15) | No se puede emular | **Pendiente F** | — |
| Recarga a mitad de una sesión (P-20) | ACT-01 con 5 ensayos; 4 toques; recargar | Pide el PIN y vuelve a Inicio; la sesión queda listada sin ensayos y sin marca de interrumpida (DISP-10) | Observación (E) |
| Llamada o cambio de aplicación (P-20) | No se puede emular | **Pendiente F** | — |

## 6. Rendimiento con red lenta (E · Galaxy Tab S4 en horizontal · instrumental)

La latencia y el ancho de banda los mete el arnés, petición por petición, **sin compresión**. La CPU se limita con Chromium (`Emulation.setCPUThrottlingRate`). La primera carga se mide desde la petición hasta ver el formulario del PIN, con la caché vacía. La navegación se mide desde el cambio de ruta hasta que aparece el título.

| Condición | Primera carga | Peticiones · bytes | Inicio | Panel | Niños | Sesiones | Actividades | Modelos | Ajustes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Sin limitar | 917 ms | 186 · 4,34 MB | 55 ms | 109 ms | 22 ms | 62 ms | 68 ms | 40 ms | 54 ms |
| 150 ms · 1,6 Mbps · CPU × 4 | 20 383 ms | 186 · 4,34 MB | 227 ms | 394 ms | 66 ms | 224 ms | 274 ms | 182 ms | 194 ms |
| 400 ms · 0,4 Mbps · CPU × 4 | 72 159 ms | 186 · 4,34 MB | 222 ms | 399 ms | 56 ms | 236 ms | 229 ms | 129 ms | 226 ms |

- La navegación cumple el criterio (menos de 1 s) en las tres condiciones.
- La primera carga **no** cumple el criterio de 10 s con 4G lento **sin compresión**. Con gzip, el JSON que domina la carga baja al 3 al 7 % de su tamaño (DISP-13). Hay que medirlo en físico.
- No se midió la memoria por perfil; el valor de referencia de la fase 3 es de unos 50 MB de memoria del motor de JavaScript en escritorio. Falta F con `chrome://inspect` y Safari Web Inspector.

## 7. Preferencias, movimiento, datos, errores y estados vacíos (E)

| Prueba (paso) | Resultado | Tipo |
| --- | --- | --- |
| Contraste alto y texto «muy grande» en el iPhone 13 (P-18) | Se aplican (`data-contraste="alto"`, `data-texto="muy-grande"`, letra de 20 px). Ninguna de las 9 rutas tiene desplazamiento horizontal. Las tarjetas de Evolución se corrigieron (DISP-06) | Instrumental (E) |
| «Reducir movimiento» del sistema (P-18) | Con `prefers-reduced-motion: reduce`, 0 elementos con transición o animación en las 9 rutas | Instrumental (E) |
| Animaciones en la pantalla del niño (P-19) | 0 animaciones activas (`document.getAnimations()`) en todas las mediciones de la sección 4 | Instrumental (E) |
| Sonidos inesperados (P-19) | No se pueden comprobar en emulación | **Pendiente F** |
| Descargas ficticias (P-16) | Seis descargas correctas desde Ajustes → Datos: registro en CSV (244 KB) y en JSON (1,0 MB), sesiones en CSV (41 KB) y en JSON (64 KB), indicadores en CSV (15 KB) y auditoría en JSON (1,3 KB). Solo datos de demostración | Instrumental (E) |
| Importar un archivo inválido (P-16) | Mensaje claro, «El archivo no es un recibo ni una configuración de AutiPal (no es JSON).», sin errores y sin salir de Ajustes | Instrumental (E) |
| Estados vacíos (P-17) | Sin datos: Inicio («Todavía no hay sesiones…»), Panel («Elige un niño…»), Niños («Todavía no hay niños inscritos…»), Sesiones («Todavía no hay sesiones guardadas.») y Modelos (catálogo). 0 errores | Instrumental (E) |
| Rutas con datos inexistentes (P-17) | `#panel?nino=NO-EXISTE` y `#aprendizaje?nino=NO-EXISTE` piden elegir un niño; `#modelos?nino=NO-EXISTE` muestra el catálogo; una ruta inexistente vuelve a Inicio. Nunca hay pantalla en blanco | Instrumental (E) |
| Lector de pantalla (P-18) | No se puede emular. axe-core da 0 violaciones en escritorio y móvil (fase 3), lo que **no** garantiza que VoiceOver o TalkBack funcionen bien | **Pendiente F** |
| Teclado virtual (P-11) | No existe en emulación. Los campos de los filtros ya tienen 16 px (DISP-02) | **Pendiente F** |
| Saltos a una sección (P-04, P-10) | Corregidos y verificados en iPad y Galaxy Tab S4 (DISP-11 y DISP-12) | Instrumental (E) |

## 8. Pruebas automáticas

- `npm test`: todas en verde (la cifra final está en `final-report.md`).
- `npm run check-items`: sin errores.
- Nuevas en esta fase:
  - `test/dispositivos.test.js`: las correcciones DISP-02 a DISP-14 y la preservación de los tamaños de los estímulos.
  - `test/servir-local.test.js`.
  - `test/ficha-dispositivo.test.js`.

## 9. Compuerta de la pantalla del niño: DISP-07 y DISP-08 (E · de extremo a extremo · 2026-12-15)

Arnés: `herramientas/compuerta.py`. Para cada caso se mira:

- **Botón:** el estado del botón «Empezar» del inicio.
- **Forzado:** el resultado de **forzar** el inicio, es decir, quitar el `disabled` y enviar el formulario a mano. Así se comprueba que la compuerta de `start()` decide aunque la interfaz se salte.

La calibración se hace desde la página, como un adulto, con el valor de fábrica del modelo y la casilla de confirmación.

| Caso | Dispositivo (emulado) | Modo | Botón | Forzado | Mensaje |
| --- | --- | --- | --- | --- | --- |
| Tableta sin calibrar | Galaxy Tab S4, horizontal | Demostración | Desactivado | **No** abre | «Antes de empezar hay que calibrar… Esta pantalla no está calibrada.» |
| Guardar sin confirmar la medida | Galaxy Tab S4 | Demostración | — | — | «No se guardó. Marca la casilla cuando hayas comprobado la medida…» |
| Tableta calibrada | Galaxy Tab S4, horizontal | Demostración | Activo | **Abre** la pantalla del niño | — |
| Cambio de orientación (sin recalibrar) | Galaxy Tab S4, vertical (712 × 1138) | Demostración | Activo | **Abre** | — |
| Zoom del navegador del 125 % | Galaxy Tab S4 (910 × 570 · 2,81) | Demostración | Desactivado **sin navegar** (el inicio se redibuja) | **No** abre | «…Cambió la resolución de la pantalla desde que se calibró…» |
| Zoom de vuelta al 100 % | Galaxy Tab S4 | Demostración | Activo | — | — |
| Registro roto (`{roto`) | Galaxy Tab S4 | Demostración | Desactivado | — | «…Esta pantalla no está calibrada.» |
| Calibración de la versión anterior (solo `nbm.cm`) | Galaxy Tab S4 | Demostración | Desactivado | — | «…La calibración guardada es de una versión anterior…» |
| Tableta que se declara «móvil» (`userAgentData.mobile`) | Galaxy Tab S4 (perfil sin ajustar) | Demostración | Desactivado | — | «…El navegador indica que este dispositivo es un teléfono.» |
| Teléfono en vertical, calibrado | iPhone 13 | Demostración | Desactivado | **No** abre | «…unas 5 pulgadas…; necesita al menos 7.» |
| Teléfono en vertical, calibrado | Pixel 7 | Demostración | Desactivado | **No** abre | «…unas 5,9 pulgadas…» |
| Teléfono en horizontal, calibrado | iPhone 13 | Demostración | Desactivado | **No** abre | «…unas 5,4 pulgadas…» |
| Teléfono con calibración falseada (25 px/cm, «12,1"») | iPhone 13 | Demostración | Desactivado | **No** abre | «…el lado corto de la pantalla (390 px) es de teléfono…» |
| Navegación directa: `#pausa`, `#nino`, `#sesion`, `#referencia`, `#bloque` | iPhone 13 | Demostración | — | Ninguna abre la pantalla del niño | — |
| Persistencia: calibrar, cerrar el navegador, reabrir | iPad, vertical (perfil persistente) | Demostración | Activo tras el PIN | **Abre** | — |
| Modo de estudio, tableta sin calibrar | Galaxy Tab S4 | Estudio | Desactivado | **No** abre | «…no está calibrada.» |
| Modo de estudio, tableta calibrada | Galaxy Tab S4 | Estudio | Activo | **Abre** | — |
| Modo de estudio, teléfono | iPhone 13 | Estudio | Desactivado | **No** abre | «…unas 5 pulgadas…» |

**Lectura:**

- Las 18 filas se comportan como pide el encargo, y en todos los casos bloqueados sigue la navegación del adulto.
- Errores de consola: ninguno, salvo el 404 de `config/investigador.json` que el propio arnés provoca para entrar en el modo de estudio.

**Diferencias de la emulación:**

- **Diagonal de los teléfonos:** en la emulación `screen` mide lo mismo que la ventana (iPhone 13: 390 × 664), así que la diagonal calculada da unas 5" en lugar de 6,1". En un teléfono real `screen` es la pantalla completa. Bloquea igual, porque las dos están por debajo de 7".
- **Señal «móvil» de la tableta:** los perfiles de tableta de Playwright se declaran «móvil» y la compuerta los bloquea (fila 9). En el resto de las filas se usó el valor real de cada navegador: Chrome en una tableta Android responde `false` y Safari no tiene la señal. Hay que confirmarlo en físico con la ficha del dispositivo (P-02).

**Pruebas automáticas de la compuerta:**

- `test/aptitud-pantalla.test.js` (10), con medidas de fábrica de iPad, Galaxy Tab S4, iPhone 13, Pixel 7 y un portátil:
  - tableta sin calibrar y calibrada;
  - calibración inválida (formato viejo, fuera de rango, ilegible, otra pantalla, zoom, ampliación con dos dedos, sin confirmación);
  - cambio de orientación;
  - teléfono en vertical, en horizontal y con calibración falseada;
  - dispositivo desconocido;
  - persistencia;
  - independencia del modo.
- `test/pantalla-nino-compuerta.test.js` (9):
  - la compuerta va primero en `start()` y `empezarSesion()`, con la última defensa en `montarNino()`;
  - ninguna ruta abre la pantalla del niño;
  - `#pausa` pasa por la compuerta;
  - la misma decisión en todos los modos y sin la estimación;
  - la calibración se guarda y se comprueba;
  - el inicio y sus pendientes;
  - la página de calibración;
  - la preservación de tamaños y de ACT-18, ACT-19 y ACT-20;
  - el redibujado al cambiar el zoom respetando el PIN.

## 10. Pase repetido con la calibración obligatoria (E · 10 perfiles · 2026-12-15)

`herramientas/emulado.py`, actualizado: la calibración se hace desde la página (valor de fábrica y casilla confirmada), y en las tabletas y en Safari la señal «móvil» toma su valor real (sección 9).

**Pantallas del adulto:** sin cambios respecto al pase 3.

| Perfil | Rutas | Errores de consola | Desbordamiento horizontal | Pintado máx. (ms) | Controles < 24 px (fuera del mapa) | Nodos del mapa < 24 px | Controles 24–43 px | Campos < 16 px | Foco tapado / sin indicador |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ipad-vertical | 15 | 0 | 0 | 190 | 1 | 0 | 0 | 0 | 0 |
| ipad-horizontal | 15 | 0 | 0 | 154 | 1 | 0 | 0 | 0 | — |
| tab-s4-vertical | 15 | 0 | 0 | 90 | 1 | 0 | 0 | 0 | 0 |
| tab-s4-horizontal | 15 | 0 | 0 | 146 | 1 | 0 | 0 | 0 | — |
| iphone-vertical | 15 | 0 | 0 | 133 | 1 | 45 | 0 | 0 | 0 |
| iphone-horizontal | 15 | 0 | 0 | 105 | 1 | 0 | 0 | 0 | — |
| pixel-vertical | 15 | 0 | 0 | 86 | 1 | 45 | 0 | 0 | 0 |
| pixel-horizontal | 15 | 0 | 0 | 91 | 1 | 0 | 0 | 0 | — |
| portatil | 15 | 0 | 0 | 98 | 1 | 0 | 0 | 0 | 0 |
| escritorio | 15 | 0 | 0 | 100 | 1 | 0 | 0 | 0 | 0 |

**Pantalla del niño:**

| Perfil | Calibración | Actividad | Empezó | Aviso «no caben» | Objetivo ref. (cm físicos) | Opciones (cm físicos) | Todo dentro de pantalla | Menú con pulsación larga | Animaciones en la pantalla del niño | Botón de pausa (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ipad-vertical | sin calibrar | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| ipad-vertical | sin calibrar | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| ipad-vertical | fábrica | ACT-01 B3 | sí | no | 2.50 | 2.65 | sí | sí | 0 | 62 |
| ipad-vertical | fábrica | ACT-08 B4 | sí | no | 2.50 | 3.00 | sí | sí | 0 | 62 |
| ipad-horizontal | sin calibrar | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| ipad-horizontal | sin calibrar | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| ipad-horizontal | fábrica | ACT-01 B3 | sí | no | 2.50 | 3.94 | sí | sí | 0 | 62 |
| ipad-horizontal | fábrica | ACT-08 B4 | sí | no | 2.50 | 2.55 | sí | sí | 0 | 62 |
| tab-s4-vertical | sin calibrar | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| tab-s4-vertical | sin calibrar | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| tab-s4-vertical | fábrica | ACT-01 B3 | sí | no | 2.50 | 2.29 | sí | sí | 0 | 60 |
| tab-s4-vertical | fábrica | ACT-08 B4 | sí | no | 2.50 | 2.92 | sí | sí | 0 | 60 |
| tab-s4-horizontal | sin calibrar | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| tab-s4-horizontal | sin calibrar | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| tab-s4-horizontal | fábrica | ACT-01 B3 | sí | no | 2.50 | 4.00 | sí | sí | 0 | 60 |
| tab-s4-horizontal | fábrica | ACT-08 B4 | sí | no | 2.50 | 2.23 | sí | sí | 0 | 60 |
| iphone-vertical | sin calibrar | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| iphone-vertical | sin calibrar | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| iphone-vertical | fábrica | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| iphone-vertical | fábrica | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| iphone-horizontal | sin calibrar | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| iphone-horizontal | sin calibrar | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| iphone-horizontal | fábrica | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| iphone-horizontal | fábrica | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| pixel-vertical | sin calibrar | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| pixel-vertical | sin calibrar | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| pixel-vertical | fábrica | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| pixel-vertical | fábrica | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| pixel-horizontal | sin calibrar | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| pixel-horizontal | sin calibrar | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| pixel-horizontal | fábrica | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| pixel-horizontal | fábrica | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| portatil | sin calibrar | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| portatil | sin calibrar | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| portatil | fábrica | ACT-01 B3 | sí | no | 2.50 | 4.00 | sí | sí | 0 | 45 |
| portatil | fábrica | ACT-08 B4 | sí | no | 2.50 | 3.00 | sí | sí | 0 | 45 |
| escritorio | sin calibrar | ACT-01 B3 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| escritorio | sin calibrar | ACT-08 B4 | **no: bloqueada por la compuerta** | no | — | — | — | — | 0 | — |
| escritorio | fábrica | ACT-01 B3 | sí | no | 2.50 | 4.00 | sí | sí | 0 | 45 |
| escritorio | fábrica | ACT-08 B4 | sí | no | 2.50 | 3.00 | sí | sí | 0 | 45 |


**Lectura:**

- **Tabletas y computadoras calibradas (6 perfiles × 2 actividades):**
  - El objetivo de la referencia mide **exactamente 2,50 cm**.
  - Las opciones miden de 2,23 a 4,00 cm.
  - Todo queda dentro de la pantalla.
  - La pulsación larga abre el menú.
  - 0 animaciones.
- **Sin calibrar (los 10 perfiles) y teléfonos calibrados (4 perfiles, en vertical y en horizontal):** la pantalla del niño no se abre nunca. Ya no hay estímulos de 1 cm (DISP-07) ni objetivos cortados (DISP-08).
- **Diagonal que muestra la calibración:**
  - iPad: 10,2".
  - Galaxy Tab S4: 10,5".
  - Portátil: 15,7" y escritorio: 22,9". Corresponden a 96 ppp, la medida de CSS, no a un monitor real.
  - iPhone y Pixel: de 5 a 5,9". Son menores que las de fábrica porque en la emulación `screen` mide lo mismo que la ventana.


## 11. Prueba física en la Galaxy Tab A9+ (F · 2026-12-23 · `revision-v3`)

Hecha por Luis en la tableta, sobre el servidor de revisión, con la hoja «Prueba física AutiPal en tableta» (protocolo v3.3, P-01 a P-29). Los resultados son los que él anotó; no hay capturas de la tableta en el repositorio.

| Resultado | Pasos |
| --- | --- |
| **Pasa (33)** | P-01, P-02, P-03a a P-03e, P-04 a P-10, P-12a a P-12d, P-13 a P-27 |
| **Falla (3)** | P-11 (teclado), P-28 (mapa y tablero), P-29 (asistente). Ver TAB-01 a TAB-03 en `issues.md` |

**Medidas con regla** (anotadas por Luis el 23 de diciembre, después de la hoja):

| Paso | Esperado | Medido | Resultado |
| --- | --- | --- | --- |
| P-03c Regla de la pantalla | 5,0 cm ± 1 mm | 5 cm | Pasa |
| P-03d Tarjeta | 8,56 cm ± 1 mm | 8,55 cm | Pasa (−0,1 mm) |
| P-03e Diagonal calculada | 10,7 a 11,3" | 11" | Pasa |
| P-12a Círculo de referencia | 2,5 cm | 2,5 cm | Pasa |
| P-12b Opciones de ACT-01 | de 2 a 4 cm de lado | 2 cm | Pasa, en el límite inferior |

La calibración queda comprobada en físico: la regla y la tarjeta coinciden al milímetro. En P-12b, el cálculo para una tableta de 10,5 a 11" en vertical da opciones de unos 2,2 a 2,3 cm; los 2 cm medidos están dentro del criterio del protocolo, pero conviene confirmar al milímetro la opción más chica, la orientación y la separación entre opciones (1 cm o más), que no se anotaron.

**P-20, autoprueba** (anotada por Luis el mismo día): pantalla a 60 Hz · 0,0 % de cuadros perdidos · reloj de 0,1 ms · retraso del audio que reporta el navegador: 10 ms. Pasa. Mejora la cifra del 15 de diciembre (0,5 % de cuadros perdidos, audio 4 ms); el audio de 10 ms es el que informa el navegador, no una medición externa.

**Lo que todavía falta:** en P-12b, la opción más chica al milímetro, la orientación y la separación entre opciones.

**Lo que sí queda comprobado en físico:**
- La compuerta (P-03a, P-03b y P-21): sin calibrar no se puede empezar; calibrada, sigue disponible al girar.
- La pantalla del niño sin animaciones, destellos ni sonidos inesperados (P-19).
- La persistencia, el modo sin conexión y la exportación (P-14 a P-16).
- TalkBack en Inicio, Niños y Ajustes (P-18) y la separación de espacios (P-26).

**Comentarios de diseño anotados** (no son fallas de la prueba; están en el informe de propuestas):
- P-01: no se entiende para qué sirve el modo experto y el recorrido debería empezar solo.
- P-02, P-26 y P-27: más color, animación en el espacio del adulto y un flujo que avance paso a paso.
- P-05: el recorrido del panel no se siente natural.
- P-09: modelos más robustos y que expliquen cosas distintas.
- P-12a: las actividades necesitan un orden claro propuesto por el sistema.
- P-23: mejorar cómo se arma el resumen para la familia.

## 12. Prueba física de los pasos nuevos en la Galaxy Tab A9+ (F · 2026-12-24 · `revision-v4`)

Luis probó en su Galaxy Tab A9+ (Chrome) el entorno `revision-v4` (commit `aa01c78`) publicado en Cloudflare, con acceso por correo, y siguió los pasos P-30 a P-36 del protocolo 3.8. Su reporte fue: «Todo está bien».

| Paso | Resultado reportado |
| --- | --- |
| P-30 Primer arranque | Bien |
| P-31 Nueva sesión paso a paso | Bien |
| P-32 Asistente a la vista | Bien |
| P-33 Estados vacíos, mapa y modo experto | Bien |
| P-34 Identidad y explicaciones | Bien |
| P-35 Personalización y síntesis | Bien |
| P-36 Pictogramas propios | Bien |

**Lo que este registro no incluye:** cifras individuales de la regla en P-36 ni la lista de pictogramas que costó reconocer; el reporte fue global. Si los especialistas piden cambios en algún pictograma, la medición se repite con la versión nueva.
