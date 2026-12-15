# Incidencias de la fase 4 (dispositivos)

Formato y gravedades: `protocol.md`, secciones 8 y 9.

- **Origen:** E = encontrada en emulación (Chromium + Playwright); F = encontrada en un dispositivo físico. Todavía no hay ninguna física (`results.md`, sección 1).
- **Estados:** abierta · corregida (falta repetir la prueba) · verificada (repetida y superada) · requiere decisión (arreglarla toca una regla de medición o de inicio de sesión, así que no se corrigió).

| Id | Gravedad | Origen | Paso | Resumen | Estado |
| --- | --- | --- | --- | --- | --- |
| DISP-01 | Crítica | E | P-15 | Sin conexión la aplicación se quedaba en «Cargando…» | Verificada (E) |
| DISP-02 | Media | E | P-11 | Campos de los filtros y selectores del padrón a 14 px: Safari en iPhone y iPad amplía la página al tocarlos | Corregida; verificada (E); falta F |
| DISP-03 | Media | E | P-13 | Nodos del mapa de habilidades con zona de toque menor de 24 px | Corregida; verificada (E) en tabletas y computadoras; en teléfonos queda parcial (16–17 px, con alternativa) |
| DISP-04 | Baja | E | P-04 | Navegación superior a 40 px y tres enlaces sueltos de 17 a 25 px | Verificada (E) |
| DISP-05 | Baja | E | P-11 | Pastillas, opciones de banda y de actividad y casillas a 40 px de alto | Verificada (E) |
| DISP-06 | Baja | E | P-18 | Con texto «muy grande», las tarjetas de Evolución ocupan más que la pantalla del teléfono | Verificada (E) |
| DISP-07 | **Crítica en teléfonos** | E | P-12 | Sin calibrar, la estimación supone una tableta de 10" y en un teléfono los estímulos salen a la mitad (opción de 1,0 cm en lugar de 2) | **Corregida (2026-12-15): calibración obligatoria**; verificada (E); falta F |
| DISP-08 | **Alta en teléfonos en horizontal** | E | P-12 | La comprobación de pantalla no incluye la tarea de referencia: con menos de unos 7,5 cm de alto, el objetivo de 2,5 cm queda en parte fuera de la pantalla | **Corregida (2026-12-15): pantalla del niño bloqueada en teléfonos**; verificada (E); umbral de 7" provisional; falta F |
| DISP-09 | Baja | E | P-12 | El menú del terapeuta parte los motivos de pausa en dos renglones y el control segmentado pierde su forma | Abierta |
| DISP-10 | Observación | E | P-20 | Al recargar a mitad de una sesión, esta queda en la lista con «0 ensayos en 0 bloques», sin decir que se interrumpió | Abierta: repetir en un dispositivo físico |
| DISP-11 | Media | E | P-10 | Al saltar a una sección de Ajustes, la barra fija de arriba tapa su título (WCAG 2.4.11) | Verificada (E) |
| DISP-12 | Media | E | P-04 | «Ir a → Nueva sesión» (`#inicio?ir=nueva-sesion`) no baja hasta la sección: el foco va al título, pero la página se queda arriba | Verificada (E) |
| DISP-13 | Baja | E | P-20 | La primera carga pide 4,3 MB sin comprimir (186 peticiones); con un 4G lento emulado tarda unos 20 s | Abierta: medir en físico con compresión |
| DISP-14 | Baja | E | P-04 | En una tableta en vertical (641 a 810 px) la barra de siete pestañas no cabe (851 px) y «Ajustes» queda cortada | Verificada (E) a 712 y 810 px; residuo a 641 px |

---

## DISP-01 · Sin conexión no arrancaba (Crítica · E · P-15) · Verificada (E)

- **Pasos:**
  1. Perfil Galaxy Tab S4 en horizontal, con el trabajador de servicio permitido.
  2. Abrir la aplicación, crear la persona y la demostración.
  3. Cortar la red y recargar.
- **Esperado:** arranca desde la caché.
- **Obtenido:** se quedaba en «Cargando…». Falló una sola petición: `src/ficha-dispositivo.js` (`net::ERR_FAILED`).
- **Causa:** el módulo nuevo de esta fase se añadió sin regenerar la lista del trabajador de servicio (`node tools/generar-sw.mjs`). Nunca llegó a `main` ni a un commit.
- **Por qué no habría llegado a un commit:** la prueba `test/instalable.test.js` («lista al día») falla en ese estado.
- **Corrección:** regenerar la lista (485 archivos).
- **Prueba repetida:**
  - Arranca sin red.
  - Las siete pantallas responden sin red.
  - Una sesión de demostración empieza sin red.
  - Al volver la red, todo sigue igual.
  - 0 errores de consola.
- **Evidencia:** `results.md`, sección 5.

## DISP-02 · Ampliación al tocar los filtros (Media · E · P-11) · Corregida

- **Obtenido:** los selectores y el buscador de Actividades y de Modelos, y los selectores de banda y de modo del padrón de Niños (encontrados en el pase 2), tenían 14 px de letra. Safari para iOS y iPadOS amplía la página al enfocar un campo con menos de 16 px.
- **Corrección:** `font-size: 1rem` en `.nb-filtros :is(input, select)` y en `.adulto .nino-tabla select` (`src/diseno/sistema.css`). La etiqueta se queda chica.
- **Prueba repetida (E):**
  - Pase 2: quedaba solo el selector del padrón.
  - Pase 3: 0 campos de menos de 16 px en iPad, iPhone y escritorio.
- **Falta F:** que la ampliación ya no ocurra solo puede confirmarse en Safari real (paso P-11).
- **Prueba automática:** `test/dispositivos.test.js`.

## DISP-03 · Nodos del mapa demasiado chicos para el dedo (Media · E · P-13) · Corregida

- **Obtenido:**
  - Los nodos de dominio miden de 13 a 16 px en tabletas y 7 px en teléfonos.
  - Las habilidades miden unos 17 px en tabletas y 9 px en teléfonos (el SVG se reduce para caber).
- **Corrección:** un círculo invisible de toque (radio de 22 y 24 unidades) en cada nodo. El dibujo y las etiquetas no cambian.
- **Prueba repetida (E, pase 2):**
  - En tabletas y computadoras, los 45 nodos quedan entre 24 y 44 px (antes medían de 13 a 20 px).
  - En teléfonos en vertical miden de 16 a 17 px (antes, de 7 a 9 px).
- **Lo que queda:** en el teléfono, sin acercar, la zona sigue por debajo de 44 px. Se acepta por la excepción de WCAG 2.5.8 (existe un control equivalente):
  - La vista «Perfil» lista las mismas habilidades con botones grandes.
  - El mapa se puede acercar con pellizco o con sus botones.
- **Prueba automática:** `test/dispositivos.test.js`.

## DISP-04 · Navegación y enlaces sueltos chicos (Baja · E · P-04) · Verificada (E)

- **Obtenido:**
  - Las pestañas de la barra superior medían 40 px: una regla tardía de `styles.css` bajaba `min-height` a 2,5 rem.
  - «Todas las sesiones», «Recursos, variantes y prototipos» y «Ver sesión por sesión» medían de 17 a 25 px de alto.
- **Corrección:**
  - La barra usa `var(--toque)` (44 px).
  - Los tres enlaces usan la clase nueva `nb-enlace`, con 44 px de alto.
  - Los enlaces dentro de una frase (por ejemplo «Niños inscritos» en un texto de ayuda) se dejan como texto, según la excepción de WCAG para enlaces en línea.
- **Prueba automática:** `test/dispositivos.test.js`.

## DISP-05 · Controles de 40 px (Baja · E · P-11) · Verificada (E)

- **Obtenido:** en el pase 1, las tarjetas de actividad del formulario medían 40 px. En el pase 2, además, 15 controles por perfil medían 40 px:
  - las pastillas de contraste, de tamaño de texto y de decisión;
  - las opciones de banda;
  - la casilla «Modo experto».
- **Causa:** una regla tardía, `.adulto .chip span { min-height: 2.5rem }` en `styles.css`, anulaba `--toque`, y las etiquetas de las casillas no tenían alto mínimo.
- **Corrección:**
  - `.adulto .chip span` usa `var(--toque)`.
  - Toda etiqueta del adulto que contiene una casilla o un radio tiene `min-height: var(--toque)`.
- **Prueba repetida (E, pase 3):** 0 controles entre 24 y 43 px fuera del mapa.
- **axe-core, después del cambio:** 0 violaciones en las siete pantallas.

## DISP-06 · Tarjetas de Evolución con texto muy grande (Baja · E · P-18) · Verificada (E)

- **Obtenido:** con «muy grande» en un iPhone, cada tarjeta de habilidad medía 400 px en un carril de 358 px. No se veía que el carril se desplaza de lado.
- **Corrección:** `max-width: min(22rem, 85%)`: la tarjeta siguiente asoma.
- **Notas sobre los falsos positivos de la herramienta:**
  - Los «desbordamientos» del encabezado de la tabla de Niños son del `thead` oculto visualmente en el móvil (solo existe para el lector de pantalla).
  - Los de la barra de vistas son de un carril con desplazamiento lateral, así diseñado.
  - En ninguno de los dos casos hay desplazamiento horizontal de la página.

## DISP-07 · Teléfono sin calibrar: estímulos a la mitad (Crítica en teléfonos · E · P-12) · Corregida; verificada (E)

### Hallazgo (2026-12-15)

- **Pasos:** perfil iPhone 13 en vertical, sin calibrar; Demostración, ACT-01 banda B3, 3 ensayos.
- **Obtenido** (calculado con la densidad de fábrica, 460 ppp con escala 3, que da 60,4 px CSS por cm):
  - Objetivo de referencia: 1,26 cm. Opciones: 1,00 cm.
  - La sesión empezaba sin el aviso de que no caben.
- **Causa:** sin calibrar, `cm.estimated()` supone una diagonal de 10" en cualquier pantalla táctil. El error en un teléfono ronda el 50 %.

### Corrección: calibración obligatoria (decisión de Luis, 2026-12-15)

1. **Bloqueo del inicio sin calibración válida**, en todos los modos (demostración, clínico y estudio):
   - La decisión está en `src/aptitud-pantalla.js` y se aplica en `src/app.js`, en `start()` y `empezarSesion()`, **antes de cualquier otra cosa**.
   - Hay una última defensa en `montarNino()`, el único punto que dibuja la pantalla del niño, y otra en la ruta `#pausa`.
   - En Inicio, «Empezar» queda desactivado y se muestra el motivo, con un enlace a la calibración.
2. **Proceso de calibración comprensible** (`#calibracion`):
   - Cuatro pasos numerados, con regla o con tarjeta estándar (ID-1, 8,56 cm, ISO/IEC 7810).
   - Una casilla obligatoria: «Comprobé con una regla o una tarjeta real…». Se desmarca sola si se mueve el ajuste.
   - El estado del dispositivo aparece arriba: disponible o bloqueado, con el motivo y la diagonal calculada.
3. **Resultado asociado al dispositivo:**
   - Se guarda en `localStorage`, clave `nbm.calibracion`: versión, px por cm, **huella** (lado corto y lado largo de la pantalla en px CSS y escala), método y fecha.
   - Al guardar se relee para comprobar que quedó escrito.
   - Son datos del dispositivo, no de niños. La prueba MASVS-STORAGE se actualizó para admitir esa clave y sigue exigiendo el conjunto exacto.
4. **Invalidación:** la calibración deja de valer si cambian la resolución de la pantalla o la escala (por ejemplo, con el zoom del navegador), si está fuera de rango, si su formato es otro o si es la de antes (solo `nbm.cm`, sin huella). La ampliación con dos dedos no la invalida, pero no deja empezar hasta volver al tamaño normal. Rotar la pantalla **no** la invalida, porque la huella no depende de la orientación.
5. **Sin dimensiones supuestas:** la estimación de 10" ya solo se usa para las pantallas del adulto (vista previa y galería). La pantalla del niño no se abre con ella. «Volver al valor estimado» pasa a ser «Borrar la calibración», que bloquea.
6. **Mensajes:**
   - Sin calibrar.
   - Calibración de otra versión.
   - Fuera de rango.
   - Cambió la resolución.
   - Cambió el zoom o la escala.
   - Página ampliada.
   - No se pudo guardar (almacenamiento bloqueado o lleno).
   - Falta la confirmación física.

**Pruebas:**

- `test/aptitud-pantalla.test.js` (10 pruebas) y `test/pantalla-nino-compuerta.test.js` (9).
- De extremo a extremo (E), con `herramientas/compuerta.py`, en `results.md`, sección 9.

**Queda para la prueba física:**

- Medir con regla, en P-03 y P-12, que la calibración guardada da estímulos de 2 a 4 cm.
- Comprobar en Safari (iPad) que `screen.width` y `screen.height` no cambian con la barra de pestañas y que el zoom del navegador invalida la calibración como en Chromium.

## DISP-08 · Objetivo de referencia fuera de la pantalla (Alta en teléfonos en horizontal · E · P-12) · Corregida; verificada (E)

### Hallazgo (2026-12-15)

- **Pasos:** iPhone 13 y Pixel 7 en horizontal, calibrados con su densidad de fábrica; Demostración, ACT-01.
- **Obtenido:** el objetivo de 2,5 cm de la referencia queda en parte fuera de la pantalla, porque `comprobarPantalla` no incluye la referencia.

### Corrección: la pantalla del niño no se usa en teléfonos (decisión de Luis, 2026-12-15)

1. **Bloqueo en teléfonos:** con la misma compuerta de DISP-07; el espacio del adulto sigue completo (navegación, Niños, Sesiones, Panel, Ajustes y datos).
2. **Vertical y horizontal:** la clasificación usa la pantalla completa sin importar la orientación (lado corto y lado largo), así que da lo mismo en las dos.
3. **No se confía solo en el agente de usuario ni en las dimensiones CSS.** Los píxeles CSS no dicen cuánto mide la pantalla. El dato físico es la **calibración**: diagonal física = √(lado corto² + lado largo²) ÷ px por cm ÷ 2,54.
4. **Clasificación explícita y verificable** (`clasificarDispositivo`):
   - «Tableta» solo si se cumplen las tres condiciones:
     - calibración válida y diagonal calibrada de **7" o más**;
     - lado corto de la pantalla de 500 px CSS o más;
     - el navegador no se declara móvil (`navigator.userAgentData.mobile`; Safari no lo da).
   - Si cualquiera de las tres dice «teléfono», o si falta la calibración, se bloquea.
   - La ficha del dispositivo muestra la clasificación y la diagonal.
5. **Bloqueo si no se puede confirmar:** sin calibración, con calibración inválida o sin datos de pantalla, la clase es «sin confirmar» y se bloquea.

**Umbral provisional, pendiente de validación física:**

- **7"** es el límite de diagonal. Los teléfonos actuales miden de unos 4,7" a 6,9" y las tabletas pequeñas, 8" o más.
- **500 px CSS** es el límite del lado corto. Los teléfonos miden de 360 a 430 px y las tabletas 600 px o más.
- Hay que confirmar los dos en P-02 y P-12 con tabletas pequeñas (8") y con teléfonos grandes o plegables.
- Los teléfonos plegables abiertos (unos 7,6" y lado corto de unos 600 px) **pasarían** como tableta. Queda anotado como riesgo hasta probarlos.

**Pruebas:**

- `test/aptitud-pantalla.test.js`: teléfono en vertical, en horizontal y con calibración falseada; dispositivo desconocido; misma decisión en cualquier modo.
- `test/pantalla-nino-compuerta.test.js`: navegación directa, envío forzado del formulario y la ruta `#pausa`.
- De extremo a extremo (E): `results.md`, sección 9.

**Nota sobre la emulación:** los perfiles de tableta de Playwright se declaran «móvil» (`userAgentData.mobile = true`), y la compuerta los bloquea, que es lo correcto ante esa señal. Chrome en una tableta Android real responde `false`. En el arnés se fija el valor real de cada modelo, y hay que confirmarlo en físico con la ficha del dispositivo (P-02).

## DISP-09 · Motivos de pausa en dos renglones (Baja · E · P-12) · Abierta

- **Obtenido:** en el menú del terapeuta de la tableta, los seis motivos («Fallo técnico», «Malestar»…) ocupan dos renglones. Como control segmentado, el borde redondeado queda solo en los extremos y parece cortado.
- **Por qué sigue abierta:** no impide usarlo y es una pantalla que la fase 3 no rediseñó. Va a la siguiente entrega de interfaz.

## DISP-10 · Sesión interrumpida sin marca (Observación · E · P-20) · Abierta

- **Pasos:** sesión de demostración de ACT-01 con 5 ensayos; 4 toques en la referencia; recargar la página.
- **Obtenido:**
  - Pide el PIN y vuelve a Inicio.
  - En Sesiones aparece «Sesión DEMO-… · sin niño · 0 ensayos en 0 bloques · Esta sesión no tiene ensayos guardados».
  - No se perdió ningún ensayo: los toques de la referencia no son ensayos de la actividad.
  - La tarjeta no dice que la sesión se interrumpió.
- **Pendiente:** repetirlo en un dispositivo físico con una interrupción real (llamada o cambio de aplicación) y decidir si hace falta la marca «interrumpida». Esa marca sería un dato nuevo del registro, así que también toca el formato de los datos.

## DISP-11 · Título tapado al saltar a una sección (Media · E · P-10) · Verificada (E)

- **Obtenido:** en una tableta, `#ajustes?seccion=datos` dejaba el título «Datos: exportar e importar» detrás de la barra fija de arriba. El margen de desplazamiento solo se aplicaba a `section[id]`, y los grupos de Ajustes son `div`.
- **Corrección:** `scroll-margin-top` del alto de la barra en los grupos de Ajustes y en las secciones `[data-ir]`, a partir de 40 rem de ancho. En el teléfono la barra está abajo.
- **Prueba repetida (E, iPad y Galaxy Tab S4):** el título queda en y = 76 px, y la barra termina en 61 px.
- **Prueba automática:** `test/dispositivos.test.js`.

## DISP-12 · «Ir a → Nueva sesión» no bajaba (Media · E · P-04) · Verificada (E)

- **Obtenido:** `#inicio?ir=nueva-sesion` enfocaba el título de «Nueva sesión», pero la página seguía arriba (título en y = 1366 px). En `src/app.js`, `irA()` se ejecutaba antes de `scrollTo(0, 0)`, que lo anulaba.
- **Cómo se escapó en la fase 3:** la prueba de entonces solo comprobó el foco, no la posición.
- **Corrección:** el salto se hace después de subir la página y de enfocar el título de la ruta.
- **Prueba repetida (E, iPad y Galaxy Tab S4):** el título queda en y = 76 px.
- **Prueba automática:** `test/dispositivos.test.js` (orden de las llamadas).

## DISP-13 · Primera carga pesada sin compresión (Baja · E · P-20) · Abierta

- **Medición (E, instrumental):**

  | Condición | Primera carga |
  | --- | --- |
  | Sin limitar | 0,9 s |
  | Latencia de 150 ms, 1,6 Mbps y CPU × 4 | 20,4 s |
  | Latencia de 400 ms, 0,4 Mbps y CPU × 4 | 72,2 s |

  Se cronometró desde la petición hasta ver el formulario del PIN, con 4,34 MB en 186 peticiones. La navegación con la caché ya llena quedó por debajo de 0,4 s en las tres condiciones.
- **Por qué es pesimista:**
  - El arnés sirve los archivos **sin comprimir**.
  - Lo que más pesa es JSON: `items/items-posteriores.json` (2,2 MB), `config/demo-historia.json` (0,83 MB, solo al crear la demostración) e `items/items.json` (0,49 MB). Con gzip quedan en el 2,7 %, el 6,6 % y el 4,4 % de su tamaño (unos 140 KB en total).
  - GitHub Pages y Cloudflare Pages comprimen el JSON solos.
  - El arnés tampoco reparte el ancho de banda entre peticiones simultáneas.
- **Además:** el trabajador de servicio guarda los 485 archivos (16 MB sin comprimir, 11 de ellos de imágenes) la primera vez, en segundo plano.
- **Propuestas** (no se aplican en esta fase porque cambian cómo se cargan el banco de ítems y la demostración):
  1. Cargar `items-posteriores.json` solo al abrir una actividad de uso posterior.
  2. Medir P-20 en físico con la vista previa privada o con un servidor que comprima.
- **Nota:** `tools/servir-local.mjs` tampoco comprime. En una red local eso no importa, pero no sirve para medir la red lenta.

## DISP-14 · Barra superior cortada en tabletas en vertical (Baja · E · P-04) · Verificada (E)

- **Obtenido:** las siete pestañas necesitan 851 px. A 712 px (Galaxy Tab S4) y 810 px (iPad), «Ajustes» quedaba cortada y había que deslizar la barra de lado sin indicación visible.
- **Corrección:** como en el teléfono (fase 3), entre 40 y 60 rem Biblioteca y Modelos salen de la barra, salvo cuando son la página actual, y siguen en «Ir a» del inicio. El espaciado de las pestañas se compacta en ese rango.
- **Prueba repetida (E):**
  - Cabe a 641, 712, 810, 960 y 1080 px.
  - Con Modelos como página actual cabe a 712 px y más.
- **Residuo:** a 641 px, con una pestaña secundaria activa, la barra todavía se desplaza de lado. No hay tabletas comunes con ese ancho en vertical.
