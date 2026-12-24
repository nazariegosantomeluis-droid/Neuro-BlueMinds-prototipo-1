# Incidencias de la fase 4 (dispositivos)

Formato y gravedades: `protocol.md`, secciones 8 y 9.

- **Origen:** E = encontrada en emulación (Chromium + Playwright); F = encontrada en un dispositivo físico. DISP-15 a DISP-20 son **hallazgos en tableta física**: los informó Luis el 2026-12-15 tras probar en una Galaxy Tab A9+ con Chrome conectado por USB. Sus correcciones se verificaron en emulación; falta repetirlas en esa tableta.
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
| DISP-15 | Media | **F · hallazgo en tableta física** | P-02 | La ficha del dispositivo no muestra el modelo ni el sistema y no deja escribirlos | Corregida; verificada (E); falta F |
| DISP-16 | Media | **F · hallazgo en tableta física** | P-08 | El constructor de variantes solo ofrece ACT-18 y ACT-19 | Corregida; verificada (E); falta F |
| DISP-17 | Baja | **F · hallazgo en tableta física** | P-08 | «Generar con reglas (sin IA)» queda encimado sobre el aviso «asistente IA no configurado» | Corregida; verificada (E) en vertical y horizontal; falta F |
| DISP-18 | **Alta** | **F · hallazgo en tableta física** | P-08 | No se pueden abrir las actividades desde Actividades | Corregida; verificada (E); falta F |
| DISP-19 | Media | **F · hallazgo en tableta física** | P-08 | «Ver ítems» muestra todo el catálogo y el recuadro de las del piloto, no solo la actividad elegida | Corregida; verificada (E); falta F |
| DISP-20 | Media | **F · hallazgo en tableta física** | P-05, P-13 | No se encuentran las gráficas de evolución ni las redes | Corregida (existían; ahora se ven desde el perfil y la sesión); verificada (E); falta F |

Etapa 2 (propuesta de rediseño, 15 de diciembre): no abre incidencias. DISP-13 (primera carga pesada) queda como referencia de la línea base de rendimiento en `docs/propuesta/propuesta.md`, sección C.2.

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

## DISP-15 · Ficha sin modelo ni sistema (Media · hallazgo en tableta física · P-02) · Corregida

- **Obtenido (Galaxy Tab A9+, Chrome por USB):** «Modelo: no lo da el navegador» y sin sistema, sin forma de escribirlos.
- **Causa:** la ficha solo leía `navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion'])`, que en esa tableta devolvió vacío. El agente de usuario de Chrome viene recortado («Linux; Android 10; K»): no trae el modelo y fija la versión en 10.
- **Corrección:**
  - Tres campos editables en Ajustes → Tableta y revisión → Ficha: modelo, sistema y navegador. Son de una línea y de hasta 80 caracteres.
  - Se guardan en el dispositivo (`localStorage`, clave `nbm.ficha`) y entran en la ficha copiada como «(anotado a mano)», junto a lo que dé el navegador.
  - No cambian la firma de la autoprueba, que sigue usando lo que detecta el navegador.
  - La prueba de claves de almacenamiento (MASVS-STORAGE) sigue exigiendo la lista exacta, ahora con `nbm.ficha`. Son datos del dispositivo, no de personas.
- **Prueba repetida (E, 1280 × 800 y 800 × 1280):** lo escrito se copia, sobrevive a la recarga y a pedir el PIN. Pruebas: `test/ficha-dispositivo.test.js`.

## DISP-16 · Variantes solo de ACT-18 y ACT-19 (Media · hallazgo en tableta física · P-08) · Corregida

- **Causa:** `variantesHTML` recibía solo `prototipos.actividades` y quitaba ACT-20. Las 16 fichas y ACT-17, que se carga aparte porque no tiene ensayos, nunca llegaban.
- **Corrección:**
  - El constructor lista las 20 actividades en dos grupos: Catálogo (17) y Nuevas (3).
  - Solo ACT-18 y ACT-19 se prueban con una variante, y solo en la demostración.
  - En las demás, la variante es un **borrador de revisión**: se genera, se verifica contra el contrato de medición y se puede retirar. No se aprueba, ni en la interfaz ni en la lógica (`aprobar` lo rechaza), y no entra en ninguna sesión.
  - Para las actividades del Catálogo, el generador por reglas propone **contextos cotidianos de generalización** (casa, escuela y comunidad), sin tocar ítems ni medición. Se apoya en Stokes y Baer (1977), *An implicit technology of generalization*, J Appl Behav Anal 10:349-367.
  - ACT-18, ACT-19 y ACT-20 siguen cerradas para niños reales.
- **Prueba repetida (E):** 20 opciones; los borradores de ACT-05 salen sin «Aprobar» y con la nota. Pruebas: `test/biblioteca.test.js` (2 nuevas).

## DISP-17 · Botón encimado sobre el aviso de IA (Baja · hallazgo en tableta física · P-08) · Corregida

- **Causa:** la regla `.acciones + .ayuda { margin-top: calc(-1 * var(--esp-3)) }` (12 px hacia arriba) está pensada para la disposición normal. En el formulario en rejilla del constructor, con 8 px de separación, subía el aviso 4 px sobre los botones.
- **Corrección:** el margen negativo se anula dentro de los formularios en rejilla (`.formulario-motor`, `[data-generar]`, `.ficha-manual`). La regla general no cambia.
- **Prueba repetida (E):**
  - 8 px de separación entre los botones y el aviso, en 1280 × 800 y en 800 × 1280.
  - **Revisión de solapamientos** entre elementos de bloque en 18 rutas y en las dos orientaciones: ninguno. Las únicas coincidencias son piezas internas de las gráficas SVG y textos en línea que ocupan dos renglones, que no son solapamientos visibles.

## DISP-18 · No se podían abrir las actividades (Alta · hallazgo en tableta física · P-08) · Corregida

- **Causa (dos partes):**
  1. **No era la compuerta ni un error.** «Ver sus ítems» sí cambiaba de actividad, pero los ítems estaban unos 5000 px más abajo, en la misma página. La galería hacía `scrollIntoView` y justo después `route()` hacía `scrollTo(0, 0)`, el mismo patrón que DISP-12. En la tableta parecía que el toque no hacía nada (medido en emulación: `scrollY` pasaba de 1600 a 0).
  2. **No existía «abrir la actividad».** Solo había ítems sueltos debajo de un catálogo largo, y la pantalla del niño del prototipo (ACT-18 y ACT-19) no pasaba por la compuerta de calibración.
- **Corrección:** se separan las dos cosas.
  - **«Ver la actividad» (adulto, siempre permitido):** abre una vista propia, arriba de la página, con la ficha y los ítems (ver DISP-19). Para ACT-18 y ACT-19, su página muestra la actividad aunque el modo o la calibración bloqueen la pantalla del niño.
  - **«Iniciar con un niño» (con compuerta):** lleva a Nueva sesión con la actividad ya elegida (`#inicio?ir=nueva-sesion&actividad=…`). Ahí siguen DISP-07 y DISP-08.
  - En el prototipo, «Empezar» queda desactivado con el motivo si la pantalla no es apta. Al enviarlo se vuelve a comprobar con la decisión auditada.
  - ACT-18, ACT-19 y ACT-20 no tienen «Iniciar con un niño».
- **Prueba repetida (E, Tab A9+ en las dos orientaciones):**
  - «Ver la actividad» abre ACT-05 con el título visible.
  - «Iniciar con un niño» llega con ACT-05 elegida y «Empezar» desactivado (sin calibrar).
  - El prototipo, sin calibrar, muestra la actividad con «Empezar» desactivado.
  - Pruebas: `test/hallazgos-tableta.test.js`.

## DISP-19 · «Ver ítems» mostraba todo (Media · hallazgo en tableta física · P-08) · Corregida

- **Corrección:**
  - Con `ver=items`, la galería muestra solo la actividad elegida: su cabecera, «← Volver a Actividades», «Iniciar con un niño», el filtro de banda, la ficha técnica y sus ítems.
  - Desaparecen el catálogo, los chips de las demás actividades (el recuadro de las del piloto y los de uso posterior o investigación) y el recuadro de las 17 actividades.
  - Cambiar la banda conserva la vista enfocada.
  - La vista normal de `#galeria` no cambia.
- **Prueba repetida (E):** sin catálogo ni recuadro del piloto, con «Volver», y la banda B2 conserva `ver=items`. Pruebas: `test/hallazgos-tableta.test.js`.

## DISP-20 · Gráficas y redes difíciles de encontrar (Media · hallazgo en tableta física · P-05 y P-13) · Corregida

- **Lo que existía y dónde estaba:**
  - **Gráficas de evolución de los indicadores:** en el **panel** de cada niño (Niños → Panel), bajo «Evolución de los indicadores». Son 12 gráficas con el niño de demostración.
  - **Evolución por habilidad:** en **Plan de aprendizaje → Evolución**, con 16 gráficas.
  - **Red de habilidades:** en **Plan de aprendizaje → Mapa**, un grafo interactivo de 45 nodos.
  - **Red de indicadores (modelo M13):** en **Modelos del niño → Entre actividades**. Es una **tabla** de correlaciones parciales, no un dibujo de red, y es exploratoria.
  - Fuera del modo de estudio, como siempre. En el modo de estudio no se muestran.
- **Causa:** nada las anunciaba. Desde Niños solo había «Panel», «Plan» y «Modelos». La vista de una sesión no enlazaba a ninguna gráfica, y la red de indicadores quedaba al final de Modelos.
- **Corrección:**
  - Un bloque **«Gráficas y redes»** en el perfil del niño (el panel), con Evolución por habilidad, Red de habilidades y Red de indicadores.
  - El mismo bloque en la vista de cada sesión, que además enlaza a «Evolución de los indicadores».
  - «Red de indicadores» lleva directo a su tarjeta (`#modelos?nino=…&ir=red`).
- **Prueba repetida (E):** el bloque se ve en el panel (3 accesos) y en la sesión (4). La red de indicadores queda a la vista al llegar. Pruebas: `test/hallazgos-tableta.test.js`.
- **Pendiente para la etapa 2:** dibujar la red de indicadores como red, con explicación en lenguaje claro.

### COD-02 · Lo agregado desde la etapa 7 se perdía al recargar o bloquear la tableta (gravedad alta; hallazgo en código, 15 de diciembre de 2026)

- **Qué pasaba:** al desbloquear, el almacén cifrado solo volvía a cargar las 9 claves de una lista fija (`app.js`). Lo que se agregó después se escribía cifrado en IndexedDB, pero nunca se leía de vuelta, así que después de recargar la página o bloquear la tableta parecía perdido:
  - los objetivos, el plan, el contexto, los registros de ACT-20 y las decisiones;
  - el registro y los consentimientos del asistente de IA;
  - las variantes de la biblioteca y los registros de los prototipos.
- **Por qué no se vio antes:** las pruebas y los pases emulados trabajaban dentro de una misma carga de página. La demostración rehace al niño ficticio en cada carga.
- **Causa raíz:** `cargar()` en `src/almacen.js` iteraba la lista fija.
- **Corrección:** `cargar()` recupera **todas** las claves guardadas en la base, salvo las internas `__meta__` e `__intentos__`. Todo sigue cifrado, con la misma regla de integridad: una clave que no descifra hace fallar el desbloqueo. Los datos escritos antes de la corrección **no se perdieron**, porque estaban en IndexedDB: vuelven en el siguiente desbloqueo.
- **Prueba:** `test/almacen-recarga.test.js`, con 3 pruebas: todo vuelve al desbloquear, sigue cifrado, las claves internas no se exponen y lo borrado no vuelve. Antes de la corrección, la primera fallaba.
- **Estado:** corregida (E). Falta comprobarla en la tableta física: crear un objetivo, recargar y ver que sigue ahí.


### COD-03 · «Lo uso en mi día» contado por la familia no se podía guardar (gravedad media; hallazgo en el recorrido emulado de L8, 15 de diciembre de 2026)

- **Qué pasaba:** el formulario nuevo de la familia mandaba el registro como «observación directa». El almacén lo rechaza, con razón: un reporte de la familia no es una observación del profesional. La familia veía un mensaje técnico sobre «Reporte de otra persona» que no podía resolver, porque ella no elige el tipo de evidencia.
- **Por qué no se vio antes:** las pruebas de L8 cubrían el resumen y la pantalla, pero no el guardado del registro de la familia. Apareció en el recorrido de extremo a extremo antes del commit.
- **Corrección:** el registro se arma en una función pura, `usoFamiliar` (`src/familia-resumen.js`), que fija siempre `fuente: familia` y `evidencia: reporte`, y solo acepta habilidades de objetivos activos. La regla del almacén no cambió.
- **Prueba:** `test/familia-resumen.test.js` comprueba la fuente, la evidencia, la actividad ACT-20, el rechazo de habilidades ajenas y que la validación del almacén sigue aplicándose.
- **Estado:** corregida (E) antes de llegar al repositorio. Verificado en emulación: el terapeuta lo ve como «Reportado por la familia · Reporte de otra persona · demostración».

### COD-04 · Las fechas de «Lo uso en mi día» se guardaban un día antes en México (gravedad media; hallazgo en el recorrido emulado de L8, 15 de diciembre de 2026)

- **Qué pasaba:** el calendario entrega «2026-11-20» sin hora. `Date.parse` lo lee como medianoche UTC, que en México (UTC−6) es el 19 a las 18:00. Todo registro de ACT-20, del terapeuta o de la familia, aparecía con el día anterior. Además, el valor y el máximo del calendario salían de la fecha UTC: después de las 18:00 proponían el día siguiente. Lo mismo pasaba con la fecha de la ficha del dispositivo.
- **Por qué no se vio antes:** las pruebas corren en UTC, donde no hay diferencia. El navegador emulado usa la zona de México.
- **Corrección:** una fecha sin hora se guarda como el mediodía local de ese día (`almacen-aprendizaje.js`). Los calendarios y la ficha usan la fecha local (`src/fecha-local.js`). Las marcas de tiempo con hora completa, como el inicio de las sesiones, no cambian.
- **Datos ya guardados:** no se modifican. Un registro anterior puede seguir mostrando el día previo; solo afecta a registros de demostración hechos con esta rama.
- **Prueba:** dos pruebas fijan la zona `America/Mexico_City` y fallaban antes de la corrección.
- **Estado:** corregida (E). Falta comprobarla en la tableta física: registrar un uso con la fecha de hoy después de las 18:00 y ver que conserva el día.

### A11Y-05 · Tabla longitudinal del Panel inalcanzable con el teclado en tableta vertical (gravedad media; hallazgo en el pase emulado de L5, 15 de diciembre de 2026)

- **Qué pasaba:** a 800 px la tabla por habilidad del Panel se desplaza a los lados, pero su contenedor no podía recibir el foco. Quien usa teclado o un lector de pantalla no podía ver las columnas ocultas (axe: `scrollable-region-focusable`). Las otras dos tablas anchas, la del catálogo y la de registros de prototipos, tenían el mismo defecto.
- **Por qué no se vio antes:** los pases anteriores auditaban el Panel a 1440 px, donde la tabla cabe.
- **Corrección:** las tres tablas anchas son una región con nombre y `tabindex="0"`. Una prueba revisa todo `src/` para que ninguna tabla ancha nueva lo olvide.
- **Estado:** corregida (E). Falta comprobarla con TalkBack en la tableta física.

### A11Y-06 · El número de cada filtro del mapa de habilidades no llegaba al contraste AA (gravedad baja; hallazgo en el pase emulado de L5)

- **Qué pasaba:** la cuenta de cada estado tenía opacidad 0,75 y quedaba en 3,8:1, por debajo de 4,5:1.
- **Corrección:** sin opacidad y en negrita. Una prueba impide volver a atenuarla.
- **Estado:** corregida (E).

### COD-05 · El resumen para la familia decía «por arriba» o «por abajo» con una sola sesión fuera de la franja (gravedad alta; hallazgo en código durante L6, 15 de diciembre de 2026)

- **Qué pasaba:** L8 comparaba solo la última sesión con la variación habitual. Si esa sesión salía de la franja, la familia leía «En la última sesión estuvo por arriba de su variación habitual». Eso contradice la decisión P16 (Modelo 6.4; MOD-11): el Panel solo describe un lado cuando la sesión y la anterior salen de la franja hacia el mismo lado. Con una banda de 3 MAD, una sesión suelta fuera puede ser ruido.
- **Por qué no se vio antes:** la prueba de L8 daba por buena la frase. No estaba conectada con la regla del Panel.
- **Causa raíz:** dos implementaciones de la misma lectura, una sin la regla de las dos sesiones.
- **Corrección:** una sola función, `lecturaDeSerie` (`src/panel/graficas.js`), que usan las gráficas del Panel y el resumen para la familia. Con una sola sesión fuera, la familia lee «La última sesión fue distinta de lo habitual; una sola sesión no basta para describirlo», sin decir el lado. Con dos seguidas, lee «En las dos últimas sesiones estuvo por arriba (o por abajo) de su variación habitual».
- **Prueba:** la prueba de L8 ahora exige `una_fuera` con una sesión suelta y con dos sesiones hacia lados opuestos, y `arriba` o `abajo` solo con dos seguidas. Las pruebas de L6 cubren lo mismo en las gráficas.
- **Alcance:** el resumen no llegó a ninguna familia real: solo existe en esta rama, con datos ficticios. Un resumen ya compartido con la frase anterior queda como se compartió; se puede retirar y volver a compartir.
- **Estado:** corregida (E).

### PERF-02 · El módulo de movimiento de L9 hacía más lenta la navegación (gravedad media; hallazgo en la medición emulada de L9, 16 de diciembre de 2026)

- **Qué pasaba:** con 4G lento y la CPU 4 veces más lenta, la suma de las 7 navegaciones pasó de 1550 ms (L1) a 2044 ms, la mediana de 4 corridas. Sin el módulo bajaba a 1489 ms, así que la causa era el módulo.
- **Causa raíz:** el observador recorría toda la pantalla buscando gráficas y rutas en cada cambio del DOM, también con el movimiento reducido.
- **Corrección:** solo revisa los nodos que se agregan y no hace nada con el movimiento reducido. Además esconde la línea nueva antes del primer cuadro, para que no aparezca completa, desaparezca y se vuelva a dibujar.
- **Medición después:** 1507 ms con el módulo frente a 1491 ms sin él (mediana de 3, alternadas). La primera carga sigue en 20,5 s, igual que en L1.
- **Estado:** corregida (E). Falta medir en la tableta física (P-20).

### A11Y-07 · Pestañas del perfil escondidas a los lados en un teléfono con texto muy grande (gravedad baja; hallazgo en el pase emulado de L9)

- **Qué pasaba:** a 390 px con texto «muy grande», tres pestañas del perfil quedaban fuera de la vista dentro de una barra que se desplazaba a los lados (WCAG 1.4.10, reflujo).
- **Corrección:** las pestañas y las secciones bajan de línea. Una prueba impide volver a la barra con desplazamiento.
- **Lo que sigue igual que en L1:** los encabezados de la tabla de Niños y los enlaces de «Por periodo» con texto muy grande. Ninguna página tiene desplazamiento horizontal.
- **Estado:** corregida (E).

### HER-01 · El arnés de estabilidad no calibraba la tableta después de DISP-07 (herramienta de prueba, sin efecto en la aplicación)

- **Qué pasaba:** las pruebas sin conexión y de interrupción no podían iniciar una sesión, porque «Empezar» estaba desactivado. Era la compuerta DISP-07 funcionando.
- **Corrección:** el arnés declara la tableta como «no móvil», como Chrome en una tableta Android, la calibra como en `compuerta.py` y vuelve al Inicio antes de recargar.
- **Resultado:** sin conexión abren las 7 pantallas, arranca una sesión con el niño ficticio y la aplicación se recupera al volver la red, con 0 errores. La interrupción sigue pidiendo el PIN y vuelve al Inicio.

## Revisión de Josesito en la plataforma publicada (20 de diciembre de 2026)

Hallazgos del documento «Cositas a revisar», en el entorno de revisión (`revision-v2`). Cada uno marcado «hallazgo de revisión».

### DISP-21 · El ajuste fino de la calibración sacaba la tarjeta de la pantalla (gravedad baja; hallazgo de revisión)
- **Qué pasaba:** el ajuste llegaba a 120 px (píxeles) por centímetro y el rectángulo de la tarjeta de 8,56 cm crecía fuera del panel.
- **Corrección:** el ajuste no pasa de lo que deja caber la regla de 5 cm en esa pantalla. Si la tarjeta ya no cabe, se oculta y un aviso pide comparar con la regla, para no comparar nunca con algo cortado. El valor guardado y la prueba de que la calibración no cambia siguen intactos (rango de 20 a 120).
- **Estado:** corregida (E). Falta comprobarla en la tableta física.

### DISP-22 · La autoprueba rechazaba un reloj que sí cumplía: «mide de 1 ms en 1 ms (el máximo es 1 ms)» (gravedad media; hallazgo de revisión)
- **Causa raíz:** la resolución del reloj se calcula restando dos lecturas grandes de `performance.now()`. Por redondeo de punto flotante, la resta da 1,0000000002 ms y la comparación «> 1» la rechazaba, aunque en pantalla se leía «1 ms».
- **Corrección:** tolerancia de una millonésima de milisegundo. Además, los motivos se escriben completos, con cada abreviatura explicada: «ms (milisegundos)», «Hz (hercios)».
- **Prueba:** `test/autoprueba.test.js` falla con el código anterior.
- **Estado:** corregida (E). La tableta de Josesito debería pasar la autoprueba al repetirla.

### DISP-23 · Al terminar el bloque no se encontraba cómo salir (gravedad media; hallazgo de revisión)
- **Qué pasaba:** en la pantalla de cierre, con el pictograma «terminar», el acceso del adulto era un «⋯» tenue en la esquina que había que tocar dos veces.
- **Corrección:** abajo a la derecha hay un botón con texto: «Para el adulto · tocar 2 veces». Sigue pidiendo dos toques, para que un toque del niño no lo abra. Pasa axe en tema claro y oscuro. El Inicio explica este gesto.
- **Estado:** corregida (E).

### DISP-24 · La pausa había que mantenerla 2 o 3 s (gravedad media; hallazgo de revisión)
- **Causa probable:** el botón mide 1,2 cm. El mínimo movimiento del dedo lo sacaba del botón (`pointerleave`) y la cuenta de 0,8 s volvía a empezar.
- **Corrección:** el botón captura el puntero, así que solo se cancela al soltar o si el sistema cancela el toque. Mientras se mantiene, aparece un anillo: el toque se está contando. La duración sigue en 0,8 s.
- **Prueba:** en emulación, el menú se abre aunque el dedo se salga del botón. Prueba automática en `test/menu-terapeuta.test.js`.
- **Estado:** corregida (E). Falta comprobarla con el dedo en la tableta física.

### DISP-25 · «Lo fijé a 10 ejercicios y nunca pararon» (gravedad media; hallazgo de revisión, no reproducido)
- **Lo que se comprobó:** en emulación, un bloque de ACT-04 con 10 ensayos termina en la pantalla de cierre, y el resumen dice «de 10 ensayos». Los primeros toques son la referencia motora.
- **Causa más probable:** con un niño inscrito (no con «Demostración»), la sesión sigue el plan fijo de su fase. En la familiarización ese plan es una escalera de **10 ensayos por banda** (B1, B2, B3), más otros bloques: «10» se convierte en 30 o más.
- **Corrección:**
  - El plan de la sesión dice el total de ensayos («entre X y Y»).
  - El menú del terapeuta dice en qué ensayo va el bloque («ensayo 4 de 10»).
  - El plan explica la referencia motora.
- **Pendiente:** preguntar a Josesito qué participante eligió, para confirmar la causa.

### DISP-26 · Texto encimado sobre los botones en la ficha de una actividad (gravedad baja; hallazgo de revisión)
- **Causa raíz:** la regla general `.acciones + .ayuda` subía la ayuda con margen negativo. Ya había causado DISP-17, que se corrigió solo en tres formularios.
- **Corrección:** ninguna regla sube la ayuda. Una prueba revisa las dos hojas de estilo.
- **Medido:** la ayuda queda 8 px debajo de los botones (antes, 12 px encima).
- **Estado:** corregida (E).

### DISP-27 · «Solo en un ejercicio se escucha audio» (gravedad baja; hallazgo de revisión)
- **Causa:** casi todas las actividades empiezan en la modalidad «V» (solo visual, sin voz), la primera opción. Solo ACT-05 (Sonido e imagen) es siempre con voz. No es una falla del audio: la etiqueta «V · solo visual» no decía que no habla.
- **Corrección:** las opciones dicen «Sin voz (V, solo visual)» y «Con voz (AV, audiovisual: dice la consigna)», con una ayuda debajo.
- **Pendiente aparte:** faltan 63 grabaciones de consignas. Mientras falten se usa la voz del navegador.
- **Estado:** corregida (E).

### Respuesta a la pregunta de la referencia motora
El círculo que aparece, se toca y cambia de lugar es la referencia motora (RF-03). Corre **una vez por sesión**, no antes de cada actividad. Mide la rapidez del toque para no confundirla con la rapidez de comprensión. En el modo experto de la demostración no se hace.


## Revisión de Luis del 20 de diciembre de 2026 · rediseño R1 a R8

Hallazgos de la revisión de la plataforma desplegada (`revision-v2`) y de la emulación hecha al rediseñar. Todo se verificó en emulación: **falta confirmarlo en la Galaxy Tab A9+** (pasos P-26 a P-29 del protocolo). El pase emulado está en `final-report.md`, sección 22.

### RED-01 · Terapeuta y familia no se distinguían bien (gravedad media; hallazgo de revisión)
- **Causa:** la entrada tenía dos casillas iguales y el espacio de la familia usaba los colores y la cabecera del terapeuta.
- **Corrección (R1, `4fddc4a`):**
  - En la entrada, dos tarjetas con icono, nombre y lo que ve cada espacio.
  - Un rótulo en la cabecera («Espacio del terapeuta» / «Espacio de la familia»).
  - El espacio de la familia tiene su propia paleta (contraste AA comprobado), una portada, cifras de participación y una gráfica de minutos.
- **Estado:** corregida (E).

### RED-02 · El Inicio era una sola pantalla larguísima (gravedad media; hallazgo de revisión)
- **Causa:** el centro de orientación, el formulario de la sesión y los datos estaban uno debajo del otro (4 820 px a 1280 de ancho).
- **Corrección (R2, `4fddc4a`):** «Nueva sesión» es su propia vista (`#inicio?ir=nueva-sesion`) y la barra marca cuál está abierta. Desde el plan, «Preparar» abre esa vista.
- **Estado:** corregida (E).

### RED-03 · Los nombres de la ruta de cada niño se enciman (gravedad baja; hallazgo de emulación)
- **Causa:** la fila de la ruta tenía un ancho máximo de lectura (`--medida`). A 1280 px, siete pasos cabían en unos 150 px.
- **Corrección (R2):** la lista de rutas usa todo el ancho. Cada paso tiene un mínimo de 4,5 rem y, si no caben, la ruta se desplaza de lado y se puede recorrer con el teclado.
- **Estado:** corregida (E).

### RED-04 · El mapa de habilidades era difícil de leer (gravedad media; hallazgo de revisión)
- **Causa:** en la red radial oscura los nombres quedaban encima de los nodos, los estados se distinguían poco y no se explicaba qué significaba cada uno.
- **Corrección (R4, `45bc278`):**
  - El mapa abre «Por dominios»: tarjetas con cada habilidad como botón, su forma de estado y el estado escrito.
  - La red sigue disponible.
  - «¿Qué significa cada estado?» explica la escalera de evidencia.
- **Estado:** corregida (E).

### RED-05 · Faltaba un tutorial y la explicación de las abreviaturas (gravedad media; hallazgo de Josesito)
- **Corrección (R5, `45bc278`):**
  - Ayuda y glosario con búsqueda, que incluye los indicadores A1 a A12.
  - Recorrido guiado de seis pasos en el Inicio: se ofrece la primera vez y se repite desde Ayuda.
- **Estado:** corregida (E).

### RED-06 · El recorrido no arrancaba después de redibujar el Inicio (gravedad baja; hallazgo de emulación)
- **Causa:** el propio Inicio se redibuja (por ejemplo, al crear el niño de demostración) sin pasar por app.js, y la invitación quedaba sin enlazar.
- **Corrección (R5):** inicio.js llama a `ctx.alDibujar` al terminar cada dibujo. Hay una prueba que lo exige.
- **Estado:** corregida (E).

### RED-07 · Pocas gráficas para el terapeuta y modelos poco interpretables (gravedad media; hallazgo de revisión)
- **Corrección (R3 `4fddc4a` y R6 `cb69492`):**
  - «Resumen visual» con dona, histograma y barras con intervalo, en colores validados para daltonismo y sin verde ni rojo.
  - «Resumen del consultorio» para quien coordina.
  - Dos modelos interpretables nuevos: MOD-30 (préstamo entre actividades) y MOD-31 (rachas).
- **Estado:** corregida (E).

### RED-08 · El asistente era una lista de diez tareas sin contexto (gravedad baja; hallazgo de revisión)
- **Corrección (R7, `5aca932`):**
  - Las tareas quedan en tres grupos plegables.
  - Hay atajos desde el panel y desde cada recomendación, que abren la tarea elegida.
  - Sigue simulado por omisión.
- **Estado:** corregida (E).

### RED-09 · La ruta del perfil ensanchaba la página en el teléfono (gravedad media; hallazgo de emulación a 390 px)
- **Causa:** el mínimo de 4,5 rem por paso de RED-03 también se aplicaba a la ruta compacta de la cabecera del perfil. Con 7 pasos, la página quedaba 143 px más ancha que la pantalla en el mapa y en el panel. Además, al abrir «Ver los datos» de las gráficas nuevas, la tabla se salía de la tarjeta.
- **Corrección (R8):**
  - La ruta del perfil conserva su reparto anterior, con nombres más chicos en pantallas angostas.
  - Las tablas de las gráficas van en un contenedor que se desplaza de lado y se alcanza con el teclado.
- **Estado:** corregida (E). A 390, 800 y 1280 px: 0 desbordes.

### Pendiente de Josesito
¿Con qué participante probó «fijé 10 ejercicios pero nunca pararon» (DISP-25)? Con un niño inscrito, el plan por fases suma varias bandas de 10. Desde el rediseño, el plan dice el total antes de empezar.


## Prueba física del 23 de diciembre de 2026 · Galaxy Tab A9+ · `revision-v3`

### TAB-01 · P-28: Niños y el mapa no forman un camino (gravedad media; hallazgo en tableta física)
- **Lo que vio Luis:** para elegir un niño tuvo que cargar un escenario; Niños no explica cómo funciona; el mapa no es parte de un flujo; «Datos y revisión» en el Inicio se ve vacío.
- **Causa:**
  - En el entorno de revisión (modo demostración), Niños no ofrece inscribir y solo dice «crea el niño de demostración en el inicio» (`ninos-pantalla.js`, el formulario aparece solo en modo clínico).
  - El mapa está a cuatro pantallas: Niños → perfil → Plan → Mapa, sin un enlace que lleve a él.
  - «Datos y revisión» no tiene estado vacío diseñado cuando no hay sesiones.
- **Lote 1.1 (fase 1):**
  - Primeros pasos en el Inicio (niño ficticio, objetivo en su plan, calibrar), que se marcan solos y desaparecen al terminar.
  - En Niños, «Cómo funciona esta sección» y el niño ficticio con un toque, que abre su perfil (decisión F1-01).
  - El recorrido se abre solo la primera vez, sin mover el foco (decisión R-09).
  - Verificado en emulación a 1280, 800 y 390 px, en el entorno de revisión y fuera de él: 0 desbordes, 0 errores de consola y 0 violaciones de axe. Falta repetirlo en la tableta.
- **Lote 1.2 (fase 1):** un solo componente de estado vacío (`src/diseno/vacio.js`) con qué irá ahí, un boceto atenuado y la acción que lo llena, en «Datos y revisión», Sesiones, actividad reciente del Inicio, el panel y Evolución. Sin sesiones ya no se muestra el resumen del consultorio lleno de ceros. Emulado a 1280 y 390 px: 0 desbordes, 0 errores y 0 violaciones de axe.
- **Lote 1.3 (fase 1, también P-27 y P-11):** «Nueva sesión» paso a paso (`src/sesion-guiada.js`): Niño → Actividad → Ajustes → Empezar, con barra de progreso, «Paso N de M», validación al salir de cada paso y resumen final. Con un niño inscrito su plan decide la actividad y los ajustes, y la guía pasa de «Niño» a «Empezar». El formulario completo sigue en el documento («Ver todo en una página») y la compuerta de calibración no cambia. Emulado a 1280, 800 y 390 px: 0 desbordes, 0 errores y 0 violaciones de axe.
- **Lote 1.5 (fase 1):** el mapa ya estaba a un toque desde el perfil (pestaña «Mapa»); ahora abre con «Cómo se lee el mapa» en tres pasos, que dice que los estados no son niveles del niño y cómo se llega al plan. El modo experto se movió a Ajustes → Modo de uso (P-01).
- **Estado:** resuelta en emulación; falta repetir P-28 y los pasos P-30 a P-33 en la tableta.

### TAB-02 · P-29: el asistente no se encuentra (gravedad media; hallazgo en tableta física)
- **Causa:** no está en la barra de navegación; es la sexta pestaña del Plan de aprendizaje (`aprendizaje-pantalla.js`), y los atajos están al final del panel.
- **Lote 1.4 (fase 1):** botón «Asistente» en la cabecera del terapeuta, en todas sus pantallas. Abre un panel lateral (diálogo modal) con las tres tareas útiles en la pantalla abierta, cada una con qué hace, qué datos usa y si tiene versión sin IA, y un enlace a la misma tarea de siempre en el plan del niño. El panel no envía nada. Emulado a 1280 y 390 px: foco dentro del panel, Escape lo cierra, 0 errores y 0 violaciones de axe.
- **Estado:** resuelta en emulación; falta repetir P-29 en la tableta.

### TAB-03 · P-11: el campo de nota no existe y no se pueden pedir cambios a la IA (gravedad baja; hallazgo en tableta física)
- **Causa:**
  - **Error del protocolo:** el menú del terapeuta no tiene campo de nota; el paso pedía algo que no existe. Corregido en `protocol.md` v3.4.
  - Con un niño inscrito, el número de ensayos lo fija el plan y el campo solo aparece en la demostración y en modo experto.
  - Luis quiere escribirle a la IA para ajustar una actividad a los intereses del niño (por ejemplo, dinosaurios). Hoy el constructor de variantes existe, pero no está conectado a esa petición.
- **Estado:** protocolo corregido; la función queda como idea 1 del informe (lote C, sujeta a revisión de especialistas).

### TAB-04 · Faltaban las medidas con regla (gravedad media para la evidencia; hallazgo en tableta física)
- P-03c, P-03d, P-03e, P-12a y P-12b se marcaron «Pasa» sin anotar el número medido, y P-20 sin hercios ni % de cuadros perdidos.
- **23 de diciembre:** Luis anotó las medidas: 5 cm, 8,55 cm, 11", 2,5 cm y 2 cm. Todas dentro del criterio (`results.md`, sección 11).
- **P-20:** 60 Hz, 0,0 % de cuadros perdidos, reloj de 0,1 ms y audio de 10 ms según el navegador.
- **Estado:** cerrada. Queda como detalle para la próxima prueba confirmar en P-12b la opción más chica al milímetro, la orientación y la separación entre opciones.
