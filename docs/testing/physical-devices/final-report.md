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
  - **DISP-07 y DISP-08 corregidas el 2026-12-15** por decisión de Luis: calibración obligatoria y pantalla del niño bloqueada en teléfonos. Verificadas en emulación; falta la prueba física y la validación de los umbrales provisionales (7" y 500 px CSS).
  - **Tres abiertas de gravedad baja u observación** (DISP-09, DISP-10 y DISP-13).
- **Recomendación:** apto para que los especialistas lo revisen **en tableta calibrada** con datos ficticios. En teléfonos la pantalla del niño ya no se abre, y el espacio del adulto sigue disponible. Antes de cualquier uso con niños falta la prueba física de las tabletas (sección 7).

## 1 bis. Hallazgos en la tableta física (Galaxy Tab A9+, 2026-12-15)

Luis probó AutiPal en una Galaxy Tab A9+ real, con Chrome por USB:

- La autoprueba pasó: 60 Hz, 0,5 % de cuadros perdidos y audio de 4 ms.
- La calibración se guardó.
- Encontró seis problemas, todos corregidos y verificados en emulación (falta repetirlos en esa tableta). El detalle está en `issues.md`.

| Id | Hallazgo | Causa | Corrección |
| --- | --- | --- | --- |
| DISP-15 | La ficha no muestra el modelo ni el sistema | Chrome recorta el agente de usuario y no dio `userAgentData` | Campos editables (modelo, sistema y navegador) guardados en el dispositivo e incluidos al copiar |
| DISP-16 | Variantes solo de ACT-18 y ACT-19 | El constructor recibía solo los prototipos | Las 20 actividades; solo ACT-18 y ACT-19 se prueban, y en la demostración; las demás son borradores de revisión que no se aprueban |
| DISP-17 | Botón encimado sobre el aviso de IA | Un margen negativo pensado para la disposición en bloque, dentro de un formulario en rejilla | Margen anulado en formularios en rejilla; revisión sin solapamientos en 18 rutas y dos orientaciones |
| DISP-18 | No se abren las actividades | No era la compuerta ni un error: la página volvía arriba después de bajar a los ítems (mismo patrón que DISP-12); y no existía «abrir la actividad» | «Ver la actividad» (adulto, siempre) separado de «Iniciar con un niño» (va a Nueva sesión, con la compuerta); el «Empezar» del prototipo también pasa por la compuerta |
| DISP-19 | «Ver ítems» muestra todo | Los ítems vivían debajo del catálogo | Vista de una sola actividad con «Volver» |
| DISP-20 | No se encuentran gráficas ni redes | Existían (panel, Plan → Evolución y Mapa, Modelos → Red de indicadores), pero nada las anunciaba | Bloque «Gráficas y redes» en el perfil del niño y en cada sesión |

## 2. Validación técnica frente a validación clínica o educativa

Esta fase es **validación técnica**: comprueba si la aplicación funciona, si los estímulos miden lo que deben, si los datos persisten y si funciona sin red. **No** dice si AutiPal enseña o mide bien a un niño. Esa es la validación clínica y educativa, que hacen los especialistas y, después, el estudio. Ninguna función queda «validada con niños» por esta fase.

## 3. Cambios de código

| Archivo | Cambio | Toca la medición |
| --- | --- | --- |
| `tools/servir-local.mjs` (nuevo) | Servidor estático para dispositivos reales: solo localhost por omisión; en la red local exige HTTPS; no sale de la raíz; no sirve `.git`, `node_modules`, `dist-revision` ni `docs/servidor`; solo lee | No |
| `src/ficha-dispositivo.js` (nuevo) y Ajustes → Tableta y revisión | Ficha copiable con modelo, sistema, navegador, pantalla, escala, calibración, contexto seguro, trabajador de servicio y persistencia. No lee personas, niños ni sesiones | No |
| `src/diseno/sistema.css`, `src/styles.css` | DISP-02, 04, 05, 11 y 14: letra de 16 px en los filtros y en el padrón; zonas de toque de 44 px (navegación, enlaces sueltos, pastillas, casillas y radios); margen al saltar a una sección; barra de tableta en vertical sin pestañas cortadas | No |
| `src/inteligencia/mapa-pantalla.js`, `aprendizaje.css` | DISP-03 y 06: zona de toque invisible en los nodos del mapa; tarjetas de Evolución con ancho máximo | No |
| `src/aptitud-pantalla.js` (nuevo) | DISP-07 y DISP-08: una sola decisión. Calibración válida con huella del dispositivo (resolución sin orientación y escala) y clasificación tableta, teléfono o sin confirmar: diagonal calibrada de 7" o más, lado corto de 500 px o más y navegador no móvil. Si no se confirma, bloquea | No: decide si se puede empezar; no cambia tamaños ni criterios |
| `src/app.js` | Compuerta en `start()`, `empezarSesion()`, `montarNino()` y `#pausa`; guardado de la calibración con su huella y comprobación de escritura; el inicio se redibuja si cambia la aptitud (por zoom o pantalla), respetando el PIN | No |
| `src/paginas.js` (calibración) | Pasos numerados, tarjeta estándar de 8,56 cm, confirmación física obligatoria, estado del dispositivo, «Borrar la calibración» en lugar de «Volver al valor estimado» | No |
| `src/ficha-dispositivo.js` | La ficha incluye la decisión: disponible o bloqueada, la clase y la diagonal | No |
| `src/inicio.js`, `src/inicio-centro.js` | DISP-07 y DISP-08: «Empezar» desactivado con el motivo y el enlace a la calibración; pendiente «Pantalla sin calibrar» o «La pantalla del niño no se usa en teléfonos» | No |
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
| Suite automática (`npm test`) | **824 de 824** (781 al empezar la fase 4; 43 nuevas: 20 de DISP-07 y DISP-08 y 8 de DISP-15 a DISP-20). Ninguna prueba se borró ni se debilitó. Tres se ampliaron con la misma exigencia: `seguridad.test.js` admite `nbm.calibracion` y `nbm.ficha` y sigue exigiendo el conjunto exacto; `ficha-dispositivo.test.js` cambia dos etiquetas y añade los campos manuales. Las salvaguardas de la herramienta de construcción siguen intactas | Instrumental |
| Ítems y licencias (`npm run check-items`) | Sin errores | Instrumental |
| 15 rutas × 10 perfiles (pase 2) | 0 errores de consola · 0 desbordamientos horizontales · pintado máximo de 160 ms | Instrumental (E) |
| Toque y legibilidad (pase 3, después de corregir) | 0 controles entre 24 y 43 px y 0 campos de menos de 16 px fuera del mapa, en iPad, iPhone y escritorio | Instrumental (E) |
| Foco con teclado | 305 elementos por perfil: ninguno tapado y todos con indicador visible | Instrumental (E) |
| axe-core, WCAG 2.1 AA (después de todas las correcciones) | 0 violaciones en las siete pantallas a 1440 y 390 px; 0 errores en 21 rutas | Instrumental (E) |
| Estímulos en tabletas y computadoras, calibradas (12 sesiones, `results.md` §10) | Objetivo de 2,50 cm; opciones de 2,23 a 4,00 cm; todo dentro de la pantalla; menú con pulsación larga; 0 animaciones. Sin calibrar, no se abren | Calculado (E) |
| Estímulos en tabletas y computadoras antes de la compuerta (24 sesiones) | Objetivo de 2,50 a 2,63 cm y opciones de 2,19 a 4,21 cm (4,00 como máximo calibrado); todo dentro de la pantalla; menú con pulsación larga; 0 animaciones | Calculado (E) |
| Estímulos en teléfonos | **Antes de la corrección:** sin calibrar, de 1,00 a 1,76 cm (DISP-07); calibrado en horizontal, el objetivo se salía en parte (DISP-08). **Ahora:** la pantalla del niño no se abre en teléfonos, ni en vertical ni en horizontal, ni con una calibración falseada (`results.md`, sección 9) | Calculado e instrumental (E) |
| Persistencia al cerrar y reabrir | Supera: PIN, niño, 12 sesiones y contraste conservados | Instrumental (E) |
| Sin conexión | Supera después de DISP-01: arranque, siete pantallas, sesión de demostración y vuelta de la red | Instrumental (E) |
| Red lenta (sin compresión, CPU × 4) | Navegación por debajo de 0,4 s; primera carga de 20 s con 4G lento y 72 s con 3G (DISP-13) | Instrumental (E) |
| Descargas, archivo inválido, estados vacíos y rutas inexistentes | Todo supera; mensajes claros, sin pantalla en blanco | Instrumental (E) |
| Contraste alto, texto muy grande y movimiento reducido en el teléfono | Sin desplazamiento horizontal; 0 transiciones con movimiento reducido | Instrumental (E) |
| Saltos a secciones | El título ya no queda tapado y «Nueva sesión» sí baja (DISP-11 y DISP-12) | Instrumental (E) |
| Compuerta DISP-07 y DISP-08, de extremo a extremo (18 casos) | Tableta sin calibrar bloqueada; tableta calibrada abre; la rotación no exige recalibrar; el zoom invalida (y el botón se actualiza solo); registro roto o viejo bloqueado; teléfonos bloqueados en las dos orientaciones y con calibración falseada; navegación directa sin acceso; la calibración persiste; el modo de estudio decide igual | Instrumental (E) |
| **Cualquier prueba física** | **Pendiente** | — |

## 5. Dispositivos pendientes

Todos los físicos: F1 a F5 de `results.md`. En cada uno faltan P-01 a P-21. Son críticos para la decisión:

- **P-03 y P-21** (calibración obligatoria y compuerta) en las dos tabletas, en un teléfono y en una computadora con zoom, para validar los umbrales provisionales.
- **P-12 con regla** (tamaño real de los estímulos tras calibrar) en las dos tabletas.
- **P-11** (teclado virtual y ampliación al tocar un campo) en Safari para iPad.
- **P-18** con VoiceOver y TalkBack.
- **P-14 y P-15** (persistencia tras reiniciar y sin conexión instalada como aplicación) en iPadOS, donde Safari puede borrar los datos del sitio que no se usa en siete días si no está instalado como aplicación.
- **P-20:** memoria, batería y fluidez en una tableta de gama media.

## 6. Riesgos residuales

| Riesgo | Por qué sigue | Qué lo reduce |
| --- | --- | --- |
| Safari (iPadOS e iOS) se comporta distinto de Chromium | Aquí solo hay Chromium; WebKit no está instalado | P-01 a P-20 en un iPad real |
| Umbrales de la compuerta (7" de diagonal calibrada, 500 px CSS de lado corto) | Provisionales: no hay dispositivos físicos | P-21 con tabletas de 7 a 8", teléfonos grandes y plegables; cualquier error de clasificación es Crítico |
| Calibración mal hecha por el adulto | La aplicación no puede verificar la medida física; solo exige la confirmación | P-03 mide la regla y la tarjeta con una regla real; la diagonal calculada se compara con la de fábrica (± 0,3"); la comprobación del lado corto impide que una calibración equivocada abra la pantalla en un teléfono |
| Borrado de los datos del sitio por el sistema | Depende del navegador y de si la aplicación está instalada; el almacenamiento persistente se pide, pero el sistema puede negarlo | Instalarla (Añadir a pantalla de inicio), exportar a diario (ya avisado) y P-14 en físico |
| Latencia del dedo a la pantalla | No se mide en emulación | `#latencia` con cámara lenta o Arduino (H8.2), una vez por modelo |
| Red lenta medida con latencia artificial | La espera la mete el arnés; no es una red real | P-20 con datos móviles reales |

## 7. Recomendación

- **Revisión por especialistas en tableta, con datos ficticios: sí.**
  - En emulación, ningún error de consola, ningún desbordamiento horizontal y ningún foco tapado.
  - Los estímulos están dentro de 2 a 4 cm en las dos tabletas, en las dos orientaciones, calibradas o sin calibrar.
  - Funciona sin conexión y los datos persisten.
  - Antes de la reunión conviene hacer, como mínimo, P-01 a P-13 en una tableta física (unos 45 minutos) y anotarlo en `results.md`.
- **Pantalla del niño en teléfonos: no.** Ahora lo impide la aplicación (DISP-08). Los teléfonos sirven para el espacio del adulto.
- **Uso con niños reales: no.** Esta fase no lo autoriza. Faltan la prueba física, la revisión de los especialistas, la revisión legal y las compuertas ya documentadas (ACT-18, ACT-19 y ACT-20 siguen bloqueadas).

## 8. Etapa 2: propuesta de rediseño (15 de diciembre de 2026)

Entregada en `docs/propuesta/`, para aprobación de Luis. **No cambia la aplicación.** Contiene:
- Arquitectura y flujo en ocho pasos, con diagramas Mermaid.
- Perfiles de terapeuta y de familia, con su matriz de visibilidad.
- Tres conceptos visuales con su contraste calculado, en claro y en oscuro.
- Tokens y componentes, el plan de animaciones y las visualizaciones.
- Las restricciones sensoriales, con su respaldo clínico (artículos de PubMed con DOI y documentos del proyecto).
- La auditoría de los 27 componentes analíticos.
- El plan por lotes L1 a L9.

**Línea base de rendimiento en emulación** (perfil Galaxy Tab S4, sin service worker; los datos están en la propuesta, sección C.2):

| Medida | 4G lento y CPU ×4 | Sin limitar |
| --- | --- | --- |
| Primera carga | 20,5 s | 0,9 s |
| Bytes y peticiones | 4,36 MB, 186 | 4,36 MB, 186 |
| Navegación | 15 a 432 ms | 12 a 99 ms |

Todo esto es **emulado**. En la Galaxy Tab A9+ física hay que medir la carga y la fluidez después de cada lote visual (protocolo, sección 7).

Ninguna incidencia nueva. La suite sigue en verde: no se tocó código de la aplicación.

## 9. Etapa 3, lote L1: tokens del concepto A, Atkinson Hyperlegible y movimiento (15 de diciembre de 2026)

Luis aprobó la propuesta con sus cinco decisiones: concepto A, la familia solo ve participación en el estudio, el perfil de familia vive en la tableta de la clínica, se usa Atkinson Hyperlegible y los lotes van en orden.

**Qué cambió:**
- Los tokens actuales de `src/styles.css` y `src/diseno/sistema.css` tienen los valores del concepto A, en claro y en oscuro. No se creó un segundo sistema.
- El texto del adulto usa Atkinson Hyperlegible, servida desde `assets/fonts`, con su licencia OFL y su fila en `items/licencias.csv`.
- **Hallazgo corregido:** el ajuste propio «Reducir movimiento» solo ponía en cero las duraciones de la capa Sinapsis. Las transiciones de `styles.css` seguían activas, porque solo las apagaba la preferencia del sistema operativo. Ahora el ajuste lo apaga todo.
- `contar()` ya no anima cifras: muestra el valor final (decisión E2-05).
- En la tableta en vertical, las teselas de «Gráficas y redes» partían el texto palabra por palabra; ahora el título va arriba y la descripción debajo.

**Pruebas nuevas:**
- `contraste.test.js`: 13 pares por tema contra su mínimo de WCAG; los colores del niño, intactos.
- `estimulos-cm.test.js`: huella de las 101 declaraciones con `var(--cm)` de antes del rediseño, objetivo de 2,5 cm y opciones de 2 a 4 cm.
- `movimiento.test.js`.
- Una más en `hallazgos-tableta.test.js`, y `creditos.test.js` ampliada.
- Se comprobó que las pruebas de contraste y de centímetros **fallan** si se altera un color o un tamaño, y vuelven a pasar al revertirlo.

**Verificado en emulación** (perfil de la Galaxy Tab A9+, 1280 × 800 y 800 × 1280 a DPR 1,5, y escritorio de 1440 px; temas claro y oscuro):
- axe, WCAG 2.1 AA: 0 violaciones en las siete pantallas.
- 0 errores de consola y 0 desbordes en las 21 rutas.
- Con «Reducir movimiento», 0 animaciones vivas y 0 transiciones calculadas en Inicio, Actividades y Evolución.

**Rendimiento, emulado** (4G lento y CPU ×4; mediana de 4 repeticiones, antes y después):

| Medida | Antes | Después |
| --- | --- | --- |
| Primera carga | 20,2 s | 20,0 s |
| Bytes | 4 362 672 | 4 400 673 (+0,87 %) |
| Suma de las 7 navegaciones | 1453 ms | 1325 ms |

Ninguna navegación empeora más de un 10 %; la de Panel es la que más sube (+9 %).

**Queda para la Galaxy Tab A9+ física:** cómo se ve Atkinson en la pantalla real, los colores del tema oscuro con el brillo de la tableta, la autoprueba después del cambio y TalkBack.

Suite: **838 de 838**.

## 10. Etapa 3, lote L10: robustez de cada decisión (MOD-28)

A pedido de Luis («más modelos para robustecer cada decisión»), cada recomendación de dificultad o apoyo dice ahora qué tan firme es:
- Cuántas respuestas en contra la cambiarían.
- Si se sostiene con cuatro previas bayesianas distintas.
- Cuántos aciertos se esperan en las próximas 10 respuestas.

**No cambia ninguna recomendación ni la respalda** (uso «descriptivo»; R7 intacta).

**Hallazgo:** con la ventana de 20 respuestas y la certeza de 0,8, toda decisión «parece fácil» queda a 1 o 2 errores de cambiar. Es prudencia del motor; se lleva a la revisión de especialistas.

**Verificado:**
- 10 pruebas, entre ellas la beta-binomial uniforme (1/11 exacto) y el escenario ficticio E4, cuyas recomendaciones REC-03 llevan el análisis.
- Ninguna recomendación de datos lleva el análisis.
- La demostración por defecto no produce recomendaciones de dificultad, así que la vista se comprobó con las pruebas de la ficha HTML y con el escenario E4.

Las propuestas de producto y los lotes L11 a L13 están en `docs/propuesta/innovacion.md`.

## 11. Etapa 3, lote L2: pantalla de carga y preparación sin conexión con avance real

**Qué cambió:**
- **Pantalla de carga** con el isotipo, el logotipo (invertido en tema oscuro, con `<picture>`) y la línea «No es una herramienta diagnóstica». Quieta: sin giros, sin animación y sin sonido; la regla RNF-05 prohíbe animaciones en esa hoja.
- **El service worker guarda los archivos en lotes de 25** y avisa el avance **real** («120 de 491 archivos»). Al terminar dice «Listo: AutiPal ya funciona sin conexión». Si un archivo falla, la instalación falla entera, como antes.
- **El aviso no aparece encima de la pantalla del niño.** Para un lector de pantalla, solo se anuncian el inicio y el final.

**Dos hallazgos propios, corregidos antes del commit:**
- El estilo del aviso anulaba el atributo `hidden` y dejaba una caja vacía visible.
- El aviso se habría anunciado unas 20 veces con un lector de pantalla.

**Pruebas:**
- `carga.test.js`, con 4 pruebas. Una de ellas **ejecuta `sw.js`** en un contexto aislado y comprueba que se guardan todos los archivos, el avance 25/50/61, «listo» solo al final, y que un fallo impide activar la versión.
- En `instalable.test.js`, la línea literal `addAll(archivos)` pasa a ser la de los lotes. La garantía de guardarlo todo queda probada por comportamiento, que es más estricto.

**En Chrome, emulado, con el service worker activo:** 20 avisos de avance y «Listo» al final, en claro y en oscuro, sin errores. axe sigue en 0 violaciones en las siete pantallas, con 0 errores y 0 desbordes en las 21 rutas.

**Queda para la tableta física:** la primera instalación con red real, en la que el aviso debe verse, y TalkBack, que debe anunciar el inicio y el final.

Suite: **855 de 855**.

## 12. Etapa 3, lote L3: perfiles de terapeuta y de familia

**Qué cambió:**
- **Entrada:** pregunta «¿Quién usa la tableta?», con dos opciones grandes. «Terapeuta» va marcada de inicio, así que el profesional entra como antes. Con «Familia», la lista se limita a los PIN de familia.
- **Rol `familia`** ligado a **un** código de niño. El administrador lo da de alta en Ajustes → Personas, eligiendo al niño, y la tableta genera su PIN.
- **Guarda en el enrutador**, antes de cualquier pantalla: la familia solo abre `#familia` y los créditos. Cualquier otra ruta la devuelve a su espacio y queda en la auditoría como `ruta_denegada`. Esto incluye las que no piden PIN, como la calibración y la pausa del niño.
- **La pantalla del niño** se niega a la familia en la misma compuerta que la calibración.
- **Espacio de la familia:** el código y el icono del niño, y su participación (fecha, duración, ejercicios y si terminó antes). No muestra desempeño, otros niños, modelos, recomendaciones ni el interruptor del modo experto. En el modo de estudio, solo participación. El resumen en lenguaje sencillo llega en L8.

**Límite honesto:** en esta tableta compartida la separación es de interfaz y de auditoría. La llave por niño (L3b) está en el banco de ideas.

**Hallazgos corregidos:**
- Una regla global `[hidden] { display: none !important; }`: el atributo `hidden` perdía contra reglas con `display`.
- La tabla compacta no tenía estilo.
- El icono del niño salía como texto («estrella»).

**Pruebas:** `perfiles.test.js`, con 8 pruebas, cubre:
- El rol de familia exige un niño y conserva su código al generar un PIN nuevo.
- Las 14 rutas prohibidas y las permitidas.
- La pantalla del niño.
- La participación sin desempeño y sin otro niño.
- La guarda antes de cualquier pantalla.

**De extremo a extremo, emulado:**
- Alta de un PIN de familia desde Ajustes.
- Entrada como Familia.
- Once rutas escritas a mano (Inicio, Niños, Sesiones, Modelos, Ajustes, la calibración, la pausa, el plan, el panel, Actividades y el prototipo de ACT-18): todas regresan a `#familia`, y ninguna abre la pantalla del niño.
- axe da 0 violaciones en la entrada y en el espacio de la familia, en claro y en oscuro, a 800 × 1280.

Suite: **863 de 863**.

## 13. Etapa 3, lote L4: navegación de seis destinos e Inicio con la ruta de cada niño

**Qué cambió:**
- **Navegación del terapeuta:** Inicio · Niños · Nueva sesión · Sesiones · Actividades · Modelos. En el teléfono, la barra inferior lleva los cinco primeros. Ajustes queda como enlace propio en la cabecera. La Biblioteca se señala dentro de Actividades. El Panel y el Plan se señalan dentro de Niños.
- **Inicio:** una franja «Rutas de los niños» con la ruta de cada niño, en siete pasos (Inscrito, Plan, Actividades, Sesión, Registro, Revisión y Evolución), y un botón con su siguiente paso. La calculan reglas fijas sobre datos que ya existen (`src/ruta-nino.js`), no un modelo ni la IA. En el modo de estudio la ruta solo tiene Inscrito, Sesión y Registro. Avisa que no es un orden de desarrollo.
- **Inicio:** una franja «Todas las actividades» con las 20 actividades; ACT-18, ACT-19 y ACT-20 marcadas como prototipo.
- **La ruta no depende del color:** cada paso lleva su marca, su texto, «(hecho)» para lectores de pantalla y `aria-current="step"`.

**Pruebas:**
- `ruta-nino.test.js`, con 5 pruebas: la regla de cada paso, que solo cuentan los datos de ese niño, el modo de estudio, la accesibilidad del dibujo y el Inicio.
- La prueba de la navegación (`rediseno.test.js`) se actualizó a la navegación aprobada, con la misma exigencia: orden exacto, seis destinos, una sola página marcada, y la biblioteca y Ajustes en su lugar.

**Verificado en emulación** (Galaxy Tab A9+ en las dos orientaciones y escritorio): axe da 0 violaciones en las siete pantallas, con 0 errores y 0 desbordes en las 21 rutas.

**Pendiente de mejorar (L9):**
- El tramo de la ruta se pinta por paso hecho, aunque el anterior no lo esté. El niño ficticio tiene sesiones sin plan.
- La posición del enlace de Ajustes.

Suite: **868 de 868**.

## 14. F4 (nivel de evidencia) y L7 (catálogo de modelos para usuarios)

**F4:** cada recomendación dice de dónde viene la práctica que propone, con símbolos y texto, nunca solo con color:
- ◆◆◆ Práctica basada en evidencia en autismo: solo REC-03 y REC-05, el apoyo y su desvanecimiento, que están en la lista de Hume et al. (2021).
- ◆◆◇ Evidencia en otras poblaciones: REC-08, la práctica distribuida.
- ◆◇◇ Principio de medición o de práctica clínica.
- ◇◇◇ Propuesta del equipo sin validar.

Siempre se añade que los umbrales son propuestas sin validar. La clasificación está en el paquete para los especialistas (sección 4) para que la confirmen, junto con el hallazgo de MOD-28. Prueba: `evidencia.test.js`, con 3 pruebas.

**L7:** el catálogo de Modelos muestra solo los **19 componentes en uso**: 8 que respaldan el motor y 11 que describen, entre ellos MOD-28. Los 9 que esperan datos del piloto, los no implementados y el descartado ya no se exponen sin uso: una línea dice que existen, y en el entorno de revisión los especialistas los ven aparte, plegados, con lo que los desbloquearía. Prueba: `rediseno.test.js`, actualizada con el conteo exacto de 19, los 9 identificadores ausentes y la vista de especialistas.

Suite: **871 de 871**.

## 15. Etapa 3, lote L11: calibración del motor (MOD-29)

**¿Acierta el motor en lo que espera con este niño?** En cada punto del historial, con solo los datos anteriores, se calcula lo que MOD-28 habría predicho para las 10 respuestas siguientes en la misma banda, y se compara con lo que pasó. Se muestra en Plan → Decisiones. **Describe al motor, no al niño, y no cambia nada:** el motor no se ajusta solo.

**Pruebas** (`calibracion.test.js`, 5, con datos sintéticos y semilla fija):
- Un proceso estable queda cerca del 80 % en 20 semillas.
- Un cambio brusco se marca «estrecho».
- Con pocas predicciones no juzga.
- No mira el futuro: las predicciones pasadas no cambian al agregar datos.
- No respalda recomendaciones (R7).

**Escenarios ficticios de revisión:**

| Escenario | Resultado |
| --- | --- |
| E1, E2, E3 y E5 | Compatible (12/12, 11/11, 10/10 y 11/12) |
| E4, omisiones y variabilidad | Estrecho: 5 de 11. El motor se equivoca más de lo que dice, como cabe esperar con ese perfil |
| E6 y E7 | No juzga: datos insuficientes y de baja calidad |

**Catálogo:** 29 componentes, de los que 20 están en uso.

Suite: **876 de 876**.

## 16. Etapa 3, lote L12: concordancia de evidencia

Junto a cada recomendación de dificultad o apoyo (REC-02 a REC-05), una sección «Qué dicen otros modelos» aplica dos componentes descriptivos a la **misma serie**, la precisión sin apoyo por sesión en esa actividad y banda:
- **MOD-07, tendencia con filtro de Kalman.**
- **MOD-08, puntos de cambio en las últimas 3 sesiones.**

Cada lectura dice si coincide con lo que supone la recomendación, si va en contra o si es neutra, con un símbolo y un texto («✓ Coincide», «✗ En contra», «– Neutra»). Si alguna va en contra, dice: «conviene mirar el registro antes de decidir». **No cambia ni respalda la recomendación** (R7).

**Lo que queda fuera de L12:** MOD-03 (curva de adquisición por ítem) y MOD-12 (red bayesiana de la sesión). Necesitan datos por ítem o por indicador que el motor no calcula en esta vista; se suman cuando se calculen en el mismo hilo.

**Pruebas** (`concordancia.test.js`, 5, con series sintéticas):
- Una precisión que sube coincide con «subir» y va en contra de «bajar».
- Un cambio de nivel reciente hacia arriba va en contra de «bajar».
- Sin sesiones suficientes no hay lectura.
- Solo aplica a REC-02 a REC-05.
- La serie usa solo esa actividad y esa banda.

**Escenarios ficticios:** solo E4 tiene recomendaciones de este tipo, y son de la banda B1, que tiene 3 sesiones. Por eso dicen «Todavía no hay sesiones suficientes»: es lo correcto.

Suite: **881 de 881**.

## 17. F1: laboratorio de reglas para especialistas

Solo existe en el entorno de revisión, en `#laboratorio`, enlazado desde el Inicio de los escenarios; en cualquier otro entorno la ruta lleva al Inicio. El especialista mueve cinco parámetros de la decisión de dificultad (MOD-20) y ve, con los 7 escenarios ficticios, qué decisiones cambiarían y cómo cambia su margen (MOD-28):
- la ventana de respuestas;
- el mínimo para juzgar;
- la certeza;
- el umbral alto;
- el umbral bajo.

Trabaja sobre una **copia**: el motor, su huella y los datos no cambian, y nada se guarda. «Copiar el resumen» deja el texto listo para anotar en el paquete de revisión, y queda en la auditoría.

**Cambio en el motor:** `perfilDeDificultad` y `robustezDificultad` aceptan parámetros opcionales. Sin ellos usan exactamente los de siempre; lo comprueban la huella y la suite completa.

**Ejemplo con los escenarios:** con la certeza en 0,7 y la ventana en 30 respuestas, 2 de 21 decisiones pasan de «parece adecuada» a «parece difícil». Son las de E3-apoyos, en ACT-02 y ACT-07, banda B1.

**Pruebas** (`laboratorio.test.js`, 5):
- Con los valores del motor no cambia nada.
- El ejemplo anterior da exactamente esos 2 cambios, sin tocar `PARAMETROS_MOTOR` ni la huella.
- Los rangos y las incoherencias se rechazan.
- El aviso de copia de prueba aparece en la pantalla, y la ruta solo existe en revisión.
- La marca aparece una sola vez.

**De extremo a extremo, en el entorno de revisión armado con `construir-revision`, a 800 × 1280:** cuenta inicial «ninguna de las 21 cambia»; con los cambios, 2 filas marcadas. axe da 0 violaciones, con 0 desbordes y 0 errores. Un hallazgo propio se corrigió: la marca salía dos veces.

Suite: **886 de 886**.


## 18. L8: espacio de la familia

**Resumen para la familia** (vista «Para la familia» del perfil, solo fuera del estudio):
- El terapeuta genera un borrador con plantillas cerradas, sin IA. Cada línea describe una actividad respecto de la variación habitual del propio niño, con las frases neutrales de R15 y R17. Nunca dice «progreso» ni «retroceso», y nunca compara con otros niños.
- Quita las líneas que no quiera compartir y puede añadir una nota con sus palabras, de hasta 500 caracteres. No puede reescribir las frases.
- Al compartir, la familia ve solo eso, con la fecha y quién lo compartió. Puede retirarlo. Las dos acciones quedan en la auditoría.
- Para decir «dentro», «por encima» o «por debajo» de la variación habitual hacen falta 6 sesiones; con menos, la línea lo dice.

**«Lo uso en mi día» para la familia:**
- La familia cuenta cuándo vio en casa algo que se trabaja. Solo puede elegir habilidades de los objetivos activos.
- Se guarda siempre como reporte de la familia, nunca como observación directa.
- Sigue la compuerta de ACT-20: en demostración se marca como tal, y en el estudio no aparece.

**Preferencias de lectura:** tema, tamaño de texto y movimiento, dentro del espacio de la familia, que sigue sin acceso a Ajustes.

**Dos fallos encontrados y corregidos antes del commit, en el recorrido emulado:**
- COD-03: el registro de la familia se rechazaba porque se mandaba como observación directa.
- COD-04: en México las fechas de ACT-20 quedaban un día antes. Ya ocurría con el formulario del terapeuta.

**De extremo a extremo, a 800 × 1280, en emulación:**
- El terapeuta crea un objetivo, comparte el resumen con una nota y da de alta a la familia.
- La familia entra después de recargar, ve el resumen y la nota, y registra un uso con la fecha correcta.
- El terapeuta lo ve como «Reportado por la familia · Reporte de otra persona».
- axe da 0 violaciones en las dos pantallas, con 0 desbordes y 0 errores de consola.

Captura: `docs/design/redesign/despues/familia-l8-800x1280.png`.

**Pendiente en la tableta física:** compartir y leer el resumen después de bloquear y desbloquear, y registrar un uso después de las 18:00.

Suite: **898 de 898**.

## 19. L5: perfil del niño

**Seis pestañas, una cabecera común:** Ruta · Plan · Evolución · Mapa · Modelos · Consentimiento. No se rehízo ninguna pantalla: Plan de aprendizaje, Panel, Modelos del niño y Modo clínico dibujan la misma cabecera del perfil, con el icono y el código del niño, su ruta, las pestañas y las secciones de la pestaña. Las 12 vistas del plan quedaron repartidas, cada una en exactamente una pestaña; una prueba lo comprueba.

| Pestaña | Secciones |
| --- | --- |
| Ruta | Ruta (nueva) · Perfil de aprendizaje · Recomendaciones · Decisiones |
| Plan | Objetivos y plan · Contexto · Lo uso en mi día · Para la familia |
| Evolución | Panel longitudinal · Por periodo · Informe · N-de-1 y apoyo |
| Mapa | Mapa de habilidades · Lista |
| Modelos | Modelos del niño · Asistente IA |
| Consentimiento | Consentimiento (nueva) |

- **Direcciones:** las antiguas (`#panel`, `#aprendizaje`, `#modelos`, `#clinico`) siguen funcionando, porque ahora son secciones del perfil. «Niños inscritos» abre el perfil (`#perfil`) y conserva su enlace al Panel.
- **Pestañas:** son enlaces en un `<nav>` con `aria-current="page"`, no `role="tablist"`, porque cada una cambia de dirección. Lo registra la decisión E3-17.
- **Ruta:** la ruta grande, el siguiente paso y tres conteos que el texto aclara que no califican al niño. Ningún modelo interviene.
- **Consentimiento:** vista de solo lectura con la participación, el video, el asistente de IA y el resumen para la familia. Cada consentimiento se sigue cambiando en un único lugar, el de siempre.
- **Modo de estudio:** quedan Ruta, Evolución (solo el Panel) y Consentimiento, sin ningún enlace al motor. Lo cubren pruebas automáticas; en el navegador emulado no se puede abrir el estudio sin una configuración firmada.
- **Familia:** sigue sin poder abrir ninguna de estas direcciones.

**Cambios de diseño de paso:**
- El tramo de la ruta solo se colorea si une dos pasos seguidos. En una ruta no lineal, como una sesión hecha sin plan, ya no sugiere una continuidad que no hubo (pendiente de L9).
- El enlace de Ajustes va en su propia línea, a la derecha. Antes flotaba y la cabecera del perfil se acomodaba a su lado (pendiente de L9).
- El código del niño ficticio se leía «DEMO--NIN» y ahora dice «Niño ficticio».
- Las listas de cifras ya no tienen sangría.

**Hallazgos del pase y su corrección:** A11Y-05 (tablas anchas inalcanzables con el teclado) y A11Y-06 (contraste del número de los filtros del mapa). Las dos ya existían antes de L5.

**Pase emulado (no es prueba física):**
- **Perfil:** las 10 secciones en tableta vertical (claro y oscuro), en horizontal oscuro y en escritorio. En todas, la pestaña y la sección correctas, un solo h1 y «Niños» marcado en la barra. axe da 0 violaciones, con 0 desbordes, 0 errores y objetivos de 44 px.
- **Pase general:** 25 rutas a 1440, 1180, 800 y 390 px. 0 desbordes, 0 errores de consola y axe con 0 violaciones en las 25 rutas a 800 px y en las 7 pantallas principales a 1440 px. La ruta más lenta tardó 159 ms en pintarse; el máximo anterior era de 145 ms con 21 rutas.

Capturas: `docs/design/redesign/despues/perfil-*.png`.

**Pendiente en la tableta física:** recorrer las pestañas con el dedo y con TalkBack, y confirmar que la barra de secciones se desplaza a los lados sin esconder la sección actual.

Suite: **914 de 914**.

## 20. L6: visualizaciones

**Serie de un indicador (`nb-serie`, en el Panel):** se conserva la gráfica que ya tenía la banda por sesión, el n, el intervalo y la tabla de datos. Se agregan tres cosas:
- La última sesión se dibuja como **rombo**, una forma distinta y no solo otro color.
- Debajo va una **lectura en lenguaje claro** que sigue la decisión P16: «dentro de su variación habitual»; «por arriba» o «por abajo» solo con dos sesiones seguidas del mismo lado; con una sola fuera, que no basta para compararla. Siempre termina con «Es una descripción, no una causa». Las frases son simétricas (R15) y nunca dicen «sin cambio» (R17).
- La tabla tiene una columna nueva, «Respecto de la franja», y la leyenda incluye el rombo.

**Red de indicadores (MOD-10, en Modelos del niño):** se dibuja como red, solo con los pares estables. El grosor es la magnitud, y el signo se ve en el estilo de la línea (continua o discontinua), no solo en el color. Incluye la leyenda, los nombres de los indicadores y la lectura «Es exploratoria: no indica causas». La tabla de pares se conserva debajo como alternativa para lector de pantalla. Sigue pidiendo 15 sesiones: con el niño de demostración (12) no aparece, y lo cubren las pruebas automáticas.

**Bandas por actividad (en el Panel, fuera del estudio):** una gráfica de escalones con la banda con que empezó cada sesión, una línea discontinua con las bandas recorridas dentro de la sesión, y una lista de cambios en texto que sirve también para lector de pantalla. Quién decidió sale de reglas sobre lo guardado, nunca de un modelo:
- **Durante la sesión:** la escalera de la familiarización, o la regla C8. Si la sesión no guardó su registro, la lista lo dice.
- **Entre sesiones:** el motor, solo si hay una decisión del profesional que coincide en actividad, banda y fechas. Si no, el profesional al preparar la sesión.
- **La forma dice quién decidió:** un rombo es el motor y un cuadrado es el profesional.

**Predicciones:**
- **MOD-13** (terminar antes) ya no muestra una tarjeta «No disponible». Hay una línea que dice que aparecerá con un modelo entrenado y calibrado. Con modelo, se dice como frecuencia: «De cada 10 sesiones con señales parecidas, en unas N se terminó antes».
- **MOD-12** agrega «Es una señal para mirar la sesión, no un estado del niño». No se dice como frecuencia, porque sus parámetros son propuestos y no estimados.
- La familia sigue sin acceso a ninguna de estas pantallas.

**Mapa de habilidades:** no cambió. Cada estado ya tenía una forma propia que se lee sin color, y la «Lista» es la alternativa con teclado.

**Hallazgo corregido:** COD-05. El resumen para la familia de L8 no aplicaba P16. Ahora usa la misma lectura que las gráficas.

**Pase emulado (no es prueba física), en tableta vertical con tema claro y oscuro:**
- Panel: 8 series con rombo y las lecturas «dentro», «una_fuera» y «arriba».
- 3 líneas de bandas con escalera, cambio del profesional y C8.
- Modelos sin la tarjeta de predicción.
- axe da 0 violaciones, con 0 desbordes y 0 errores.

Capturas: `docs/design/redesign/despues/serie-l6.png` y `bandas-act02-l6.png`.

Suite: **923 de 923**.

## 21. L9: movimiento y pase final de la etapa 3

**Movimiento** (todo en `src/diseno/movimiento.js`; `app.js` solo lo instala una vez):
- **Cambio de pantalla:** fundido con 8 px de desplazamiento y View Transitions, 280 ms. Solo al seguir un enlace del espacio del adulto que cambia de pantalla. No hay transición entre secciones de una misma pantalla, con «Saltar al contenido», con anclas de la página, con el movimiento reducido ni sin soporte del navegador. En la pantalla del niño no hay ninguna, porque sus enlaces no están dentro de `.adulto`.
- **Gráficas:** la línea se dibuja una sola vez, 400 ms, la primera vez que entra en la vista. Al volver aparece completa. Antes las trayectorias del plan se redibujaban en cada visita.
- **Ruta del niño:** el tramo hecho se rellena una vez por niño.
- **Sin `@keyframes`:** se usan Web Animations sobre los pseudo-elementos de la transición, para respetar RNF-05 y la prueba del sistema de diseño.

**Comprobado en emulación, a 800 × 1280:**
- **Normal:** 1 transición al abrir el perfil y 2 tramos de la ruta rellenados. Las 4 líneas del Panel se dibujan en la primera visita y 0 en la segunda.
- **Misma pantalla:** cambiar de sección no tiene transición.
- **Movimiento reducido** (del sistema o el ajuste propio): 0 transiciones y 0 animaciones.
- **«Saltar al contenido»:** sigue llevando el foco al título sin cambiar la dirección.

**Hallazgos corregidos:**
- PERF-02: el módulo hacía la navegación un 32 % más lenta; ahora el costo es de +1 %.
- A11Y-07: pestañas escondidas en el teléfono con texto muy grande.
- HER-01: el arnés no calibraba después de DISP-07.

**Pase final emulado (no es prueba física):**

| Prueba | Resultado |
| --- | --- |
| Suite automática | **931 de 931** |
| 25 rutas a 1440, 1180, 800 y 390 px | 0 desbordes y 0 errores de consola |
| axe (WCAG 2.1 AA) en las 25 rutas a 800 px y en las 7 pantallas principales a 1440 px | 0 violaciones en 32 auditorías |
| Primera carga, 4G lento y CPU ×4 (mediana) | 20,5 s; en L1 era 20,6 s, medido en la misma máquina y el mismo día |
| Navegación, suma de 7 pantallas, 4G lento y CPU ×4 | 1507 ms; en L1 eran 1550 ms |
| Bytes de la primera carga | 4,53 MB; en L1 eran 4,40 MB (+3 %) |
| Sin conexión | 7 pantallas, sesión del niño ficticio y recuperación al volver la red; 0 errores |
| Estímulos en cm, compuerta de calibración y bloqueo en teléfonos | Sin cambios (pruebas `estimulos-cm`, `compuerta` y DISP-07/08 en verde) |

**Cierre de la etapa 3** (lotes L1 a L9, más L10, L11, L12, F1 y F4). Lo que queda para la tableta física está en los pasos P-22 a P-25 del protocolo, además de P-01 a P-21. Ningún resultado de esta sección es una prueba física ni una validación clínica o educativa.

## 22. Rediseño R1 a R8 (revisión de Luis, 20 y 21 de diciembre de 2026)

Encargo: «más organización y mejor flujo; terapeuta y familia separados; animaciones bien puestas; más gráficas (histogramas, pastel) y más modelos interpretables; integrar bien la IA; mejor mapa de habilidades; dejarlo listo para venderse después de la revisión clínica». Decisiones de Luis: piloto pagado con clínicas, dos espacios en la tableta, animación solo para el adulto y recorrido guiado.

| Lote | Commit | Qué cambió |
| --- | --- | --- |
| R1–R3 | `4fddc4a` | Espacios separados; Inicio y Nueva sesión como vistas propias; tablero del niño (dona, histograma y barras con intervalo); resumen del consultorio |
| R4–R5 | `45bc278` | Mapa por dominios con estados explicados; Ayuda y glosario; recorrido guiado de seis pasos |
| R6 | `cb69492` | MOD-30 (préstamo entre actividades, Beta–Binomial empírico) y MOD-31 (rachas de Wald y Wolfowitz), descriptivos |
| R7 | `5aca932` | Asistente en tres grupos y con atajos de contexto; sigue simulado |
| R8 | este lote | Paquete para pilotos pagados (`docs/launch/piloto/`), RED-09 y documentación |

**Pase emulado (no es prueba física):**

| Prueba | Resultado |
| --- | --- |
| Suite automática | **964 de 964** |
| axe (WCAG 2.1 AA), pantallas nuevas en claro y oscuro, a 1280, 800 y 390 px | 0 violaciones |
| Desbordes a 1280, 800 y 390 px | 0, después de corregir RED-09 |
| Compuerta de calibración y teléfonos (18 escenarios de `compuerta.py`) | Sin cambios respecto de DISP-07 y DISP-08 |
| Primera carga, 4G lento y CPU ×4 | 19,8 s; en L9 eran 20,5 s, en la misma máquina |
| Bytes de la primera carga | 4,63 MB; en L9 eran 4,53 MB (+2 %) |
| Navegación, suma de 7 pantallas, 4G lento y CPU ×4 | 1 051 ms; en L9 eran 1 507 ms |
| Sin conexión | Arranca sin red, 7 pantallas y una sesión del niño ficticio; 510 archivos en caché, 0 errores |
| Persistencia, interrupción y estados vacíos | Sin cambios; 0 errores |

**Qué se mantiene igual:** las dimensiones de los estímulos (2,50 cm; de 2,23 a 4,00 cm), las compuertas DISP-07 y DISP-08, ACT-18 a ACT-20 bloqueadas, el modo de estudio sin motor, el cifrado, la auditoría y el gasto de API en 0 USD.

**Queda para la tableta física:** los pasos P-26 a P-29 del protocolo (versión 3.3), además de P-01 a P-25.

**Capturas:** `docs/design/redesign/r1-r7/`.


## 23. Fase 1: el flujo (23 de diciembre de 2026)

Respuesta a la prueba en la Galaxy Tab A9+ del 23 de diciembre (TAB-01 a TAB-04). Cinco lotes, cada uno con su commit y sus pruebas:

| Lote | Qué | Commit |
| --- | --- | --- |
| 1.1 | Primeros pasos en el Inicio, niño ficticio con un toque desde Niños, recorrido que se abre solo sin mover el foco (R-09, F1-01) | `16b1644` |
| 1.2 | Estados vacíos con guía, boceto y acción (`src/diseno/vacio.js`) | `d2df319` |
| 1.3 | Nueva sesión paso a paso sobre el mismo formulario (`src/sesion-guiada.js`, F1-02) | `5698bf8` |
| 1.4 | Botón «Asistente» en la cabecera y panel lateral con las tareas de cada pantalla (`src/ia/asistente-lateral.js`) | `e42e5d0` |
| 1.5 | «Cómo se lee el mapa» y el modo experto en Ajustes, con aviso en la cabecera cuando está encendido (F1-03) | este lote |

**Verificado solo en emulación** (Chromium, 1280 × 800, 800 × 1280 y 390 × 844, entorno de revisión y publicación): 0 desbordes, 0 errores de consola y 0 violaciones de axe en todas las pantallas nuevas; recorrido abierto sin foco; foco dentro del panel del asistente y Escape lo cierra; «Empezar» bloqueado sin calibrar.

**Compuerta y centímetros con la sesión guiada** (emulado, 1280 × 800): sin calibrar, «Empezar» queda deshabilitado y aunque se fuerce el envío del formulario la pantalla del niño no se abre; calibrada, la sesión empieza y el objetivo de la tarea de referencia mide 2,50 cm.

**No cambió:** criterios de medición, umbrales, centímetros de los estímulos, la compuerta de calibración (DISP-07) y de teléfonos (DISP-08), el cifrado, la auditoría, el consentimiento, el modo de estudio y ACT-18 a ACT-20.

**Pendiente en la tableta:** P-11, P-28 y P-29 repetidos, y los pasos nuevos P-30 a P-33.


## 24. Fase 2: identidad y pulido (23 de diciembre de 2026)

| Lote | Qué | Commit |
| --- | --- | --- |
| 2.1 | El isotipo pasa de la pantalla de carga a la cabecera (View Transitions, 450 ms) y un color por sección en iconos y marcas (F2-01, F2-02; contraste en `docs/design/redesign/colores-seccion.md`) | `2eba2cc` |
| 2.2 | Recorrido en orden de lectura, con el asistente y los primeros pasos (P-05) | `ca0bbbc` |
| 2.3 | Vista previa del resumen para la familia e invitación a observar en casa (P-23, F2-03) | `0f21b7b` |
| 2.4 | «Qué tendría que pasar» en cada tarjeta de dificultad, calculado con las mismas reglas del motor sobre una sesión hipotética de 10 ensayos (`src/inteligencia/que-pasaria.js`) | este lote |

La ficha del dispositivo no se rediseñó (F2-04). **Verificado solo en emulación** (1280 y 800 px): 0 errores, 0 desbordes, 0 violaciones de axe. Ningún parámetro del motor cambió: «Qué tendría que pasar» llama a `perfilDeDificultad` con `PARAMETROS_MOTOR` y se muestra como hipótesis. **Pendiente en la tableta:** P-34.

## 25. Pictogramas propios en toda la plataforma (24 de diciembre de 2026)

Se retiraron los 61 pictogramas de ARASAAC (licencia no comercial) y su herramienta de descarga. Los ítems de ACT-02 y ACT-06, los prototipos ACT-18 y ACT-19, el fin de bloque y la vista de revisión de conceptos usan ahora los 61 pictogramas propios en `assets/picto/*.svg` (decisión C-04). Versiones: banco 0.2.0, ACT-02 0.6.0, ACT-06 0.3.0, ACT-18 y ACT-19 0.2.0. Ningún ítem cambió de concepto, opciones ni orden: el banco regenerado solo cambia la extensión de las imágenes. Los escenarios ficticios de revisión se regeneraron y solo cambió `version_ficha`.

**Verificado solo en emulación** (Chromium, 1280 × 800, modo demostración): ninguna petición 404; 40 de 40 pictogramas de la vista de ítems de ACT-02, los 8 emblemas de ACT-06 y las tarjetas de ACT-18 y ACT-19 cargan; en una sesión de ACT-02 con la tableta calibrada se ven los pictogramas propios en la consigna, el objetivo mide 2,50 cm y el fin de bloque muestra «terminar»; Créditos ya no cita ARASAAC; 0 errores de consola, 0 desbordes y 0 violaciones de axe. Sin calibrar, «Empezar» de ACT-18 y ACT-19 sigue deshabilitado (DISP-07).

**No cambió:** criterios de medición, umbrales, centímetros de los estímulos, compuertas DISP-07 y DISP-08, cifrado, auditoría, consentimiento, modo de estudio y el bloqueo de ACT-18 a ACT-20 para niños reales.

**Prueba física (24 dic 2026):** Luis probó P-30 a P-36 con `revision-v4` en la Galaxy Tab A9+ y reportó que todo está bien (`results.md`, sección 12; reporte global, sin cifras individuales de la regla). **Pendiente de los especialistas:** revisar el juego completo frente a las fotografías (paquete, sección 10).



## 26. Mejoras v5 (24 de diciembre de 2026)

Rama `mejoras-v5`, desde `revision-especialistas` (`aa01c78`). **Todo lo de esta sección se comprobó solo en emulación (Chromium); nada es una prueba física.**

| Tarea | Qué | Dónde |
| --- | --- | --- |
| 1 | Certificado de medición por sesión: calibración, autoprueba, latencia, versiones y calidad; lo que falta dice «no registrado»; se copia o sale con la sesión | `src/certificado.js` |
| 2 | «¿De dónde sale este número?»: cada cifra del perfil y del panel abre los ensayos que la producen y avisa si no la reproducen | `src/trazabilidad.js`, `src/trazabilidad-pantalla.js` |
| 3 | Ficha del equipo dibujada en Ajustes; contexto del cierre con cuenta y opción de quitar las respuestas | `src/ficha-dispositivo.js`, `src/contexto-sesion.js` |
| 4 | Pase emulado completo | `herramientas/pase_v5.py`, `docs/capturas/v5/` |
| 5 | Rediseño «La escuadra» del espacio del adulto | `src/diseno/escuadra.css`, `docs/design/redesign/v5-escuadra.md` |

### Pase emulado final

40 pantallas y estados, a 1280 × 800, 800 × 1280 y 390 × 844, en claro y oscuro (240 combinaciones):

| Comprobación | Antes del rediseño | Final |
| --- | --- | --- |
| Violaciones de axe (WCAG 2.0, 2.1 y 2.2, A y AA) | 0 | 0 |
| Desbordes horizontales | 0 | 0 |
| Errores de consola | 0 | 0 |
| Enlaces con zona de toque menor de 44 px | 7 enlaces en 4 pantallas | 0 |
| Campos con letra menor de 16 px | 1 (comentario del panel) | 0 |
| Primera carga, 4G lento y CPU ×4 | 20,5 s | 20,3 s |
| Bytes de la primera carga | 4,76 MB | 4,81 MB (+1 %) |
| Abrir el panel del niño, mismo perfil lento | 559 ms | 695 ms |
| Sin conexión | — | 526 de 526 archivos en caché, 8 de 8 pantallas, 0 errores |

Son mediciones de una sola corrida; las diferencias de tiempo entre corridas fueron de hasta 190 ms.

axe no evalúa el texto que va sobre un fondo con degradado, como los cantos graduados del marco. Ese contraste se calcula aparte en `test/escuadra.test.js`: todo el texto sobre la tinta pasa de 4,5:1.

**Compuertas** (`compuerta.py`, 17 escenarios): sin calibrar, con zoom distinto, con una calibración rota o antigua y en teléfonos, «Empezar» sigue bloqueado y forzar el formulario no abre la pantalla del niño; calibrada, abre. El guion se actualizó para el flujo paso a paso (F1-02), que lo dejaba sin terminar desde antes de la v5.

**Pantalla del niño:** se jugó un bloque corto de ACT-01, ACT-02 y ACT-07 en la versión anterior y en esta, a 58 px por cm. Tamaños, colores, márgenes y tiempos de transición de todos los elementos son idénticos: objetivo de 145 px (2,50 cm), opciones de 139 y 232 px (2,40 y 4,00 cm).

### Fallos encontrados y corregidos

| Hallazgo | Venía de antes | Corrección |
| --- | --- | --- |
| Un ajuste de Calibración que no se guardaba seguía activo al salir: los estímulos podían salir de otro tamaño con la compuerta en «válida» | **Sí** | Al cambiar de pantalla vuelve la calibración guardada; mientras se ajusta, el marco dice «Ajuste sin guardar» (V5-08) |
| Una ventana abierta (asistente u origen de una cifra) quedaba encima del PIN al bloquearse por inactividad | En el asistente, sí | Toda ventana se cierra y se vacía al bloquear y al cambiar de pantalla (V5-09) |
| La lista de A7 incluía aciertos tras una omisión, que el indicador no usa; motivos de exclusión que no aplicaban; diferencias calladas si había sesiones resumidas | No | Mismas condiciones que `a7()`, motivos por cifra y aviso con la cifra de pantalla |
| En ventanas bajas, el estado de calibración tapaba «Modelos» en el riel | No | El riel reserva ese espacio |

**Quien haya usado Calibración sin guardar en una sesión anterior** debería saber que el tamaño de esa sesión pudo no ser el certificado. Los registros no guardan el ajuste activo, así que no se puede comprobar después.

**No cambió:** criterios de medición, umbrales, algoritmos, parámetros del motor, dimensiones de los estímulos, cifrado, auditoría, consentimiento, modo de estudio, compuertas DISP-07 y DISP-08 y el bloqueo de ACT-18 a ACT-20. Gasto de API: 0 USD.

**Pendiente en la tableta:** P-37 completo, en especial medir con regla la barra de 1 cm del marco y los estímulos. **Pendiente con personas:** el rediseño no se ha probado con terapeutas ni familias; no hay evidencia todavía de que se use mejor que el anterior.

## 27. Rediseño v6: «La lista» (29 de diciembre de 2026)

Rama `mejoras-v6`, desde `revision-especialistas` (`da9517d`). **Todo lo de esta sección se comprobó solo en emulación (Chromium); nada es una prueba física ni una prueba con terapeutas.**

| Qué | Dónde |
| --- | --- |
| Al abrir, la lista de niños; barra con tres destinos | `src/inicio-centro.js`, `src/paginas.js` |
| Página del niño con «Empezar sesión» y una sola lista de secciones | `src/perfil-nino.js` |
| Sesión en una pantalla cuando el niño ya está elegido | `src/sesion-guiada.js`, `src/inicio.js` |
| Sesiones, Actividades, Modelos y Ajustes en filas, con menos texto | `src/sesiones.js`, `src/catalogo-educativo.js`, `src/modelos/modelos-pantalla.js`, `src/personas-pantalla.js` |
| Bienvenida, recorrido de tres pasos y «Cómo es una sesión» en Ayuda | `src/recorrido.js`, `src/ayuda.js` |
| Diseño, decisiones e investigación | `docs/design/redesign/v6-lista.md`, V6-01 a V6-08, `docs/research/facil-para-terapeutas.md` |

### Resultados

| Comprobación | Resultado |
| --- | --- |
| 42 pantallas y estados × 3 tamaños × claro y oscuro (252) | 0 violaciones de axe (WCAG 2.0, 2.1 y 2.2, A y AA), 0 desbordes, 0 errores de consola, 0 zonas de toque menores de 44 px, 0 botones vacíos |
| Contraste alto y texto muy grande, en el camino a la sesión (tableta calibrada) | 0 violaciones, 0 desbordes; el botón queda a la vista sin desplazarse |
| De la lista a la pantalla del niño (`toques_v6.py`, tableta calibrada) | 4 toques: el niño, «Empezar sesión», «Empezar la sesión» y «Sí, es este niño». La voz del sistema fue simulada, porque el Chrome sin pantalla no trae ninguna |
| Compuertas (`compuerta.py`, 17 escenarios) | Sin calibrar, con zoom distinto, con una calibración rota o antigua y en teléfonos, «Empezar» sigue bloqueado y forzar el formulario no abre la pantalla del niño; calibrada, abre |
| Espacio de la familia, 3 tamaños | 0 violaciones, 0 desbordes |
| Sin conexión | 526 de 526 archivos en caché, 8 de 8 pantallas, 0 errores |
| Primera carga, 4G lento y CPU ×4 (tres corridas de cada versión) | v5: 20,3 a 20,4 s; v6: 20,3 s |
| Abrir «Avance», mismo perfil lento (tres corridas) | v5: 419 a 522 ms; v6: 469 a 507 ms |

**Pantalla del niño:** un bloque corto de ACT-01, ACT-02 y ACT-07, a 58 px por cm, da los mismos tamaños, colores, márgenes y tiempos de transición que antes de la v5.

### Fallos encontrados durante el rediseño y corregidos

| Hallazgo | Corrección |
| --- | --- |
| «Tamaño del texto» de Ajustes no agrandaba la hoja nueva | Todo tamaño se multiplica por `--escala`; prueba nueva |
| Al quitar los iconos de adorno, el botón de cerrar de dos ventanas quedaba vacío a la vista; axe no lo detecta porque conserva su etiqueta | Dice «Cerrar»; el pase emulado busca ahora botones vacíos |
| «Empezar la sesión» quedaba debajo de lo visible en la tableta | Se queda fijo abajo; si la pantalla está bloqueada, el aviso y «Calibrar la pantalla» van primero |
| «Iniciar con un niño» desde Actividades heredaba al último niño abierto | Se vuelve a elegir (V6-07) |

### Pruebas que cambiaron

Se sustituyeron las que fijaban la composición anterior (el riel, seis pestañas, siete pasos del recorrido, rutas y cifras en el inicio) por otras que comprueban lo mismo en el diseño nuevo. `test/escuadra.test.js` pasó a `test/lista.test.js` y conserva sus garantías sobre la calibración, el movimiento, las ventanas al bloquear y los límites a la vista. Se retiraron dos comprobaciones de contraste sobre el fondo de tinta, que ya no existe.

**No cambió:** criterios de medición, umbrales, algoritmos, parámetros del motor, dimensiones de los estímulos, cifrado, auditoría, consentimiento, modo de estudio, compuertas DISP-07 y DISP-08 y el bloqueo de ACT-18 a ACT-20. Gasto de API: 0 USD.

**Pendiente:** P-38 en la tableta física y P-39 con cinco terapeutas. Hasta entonces no hay evidencia de que esta versión se entienda sin ayuda.

## 28. Rediseño v7: «Campo y carátula» (29 de diciembre de 2026)

Rama `mejoras-v7`, desde `mejoras-v6` (`74feb96`). Luis eligió la combinación de dos de las tres propuestas que vio. **Todo lo de esta sección se comprobó solo en emulación (Chromium); nada es una prueba física ni una prueba con terapeutas.**

| Qué | Dónde |
| --- | --- |
| Campo de color de cada niño y carátula de la sesión | `src/caratula.js`, `src/diseno/caratula.css` |
| Niños, página del niño, sesión, «¿Es este niño?», cierre, Sesiones, Actividades, Ajustes, PIN y familia | `src/inicio-centro.js`, `src/perfil-nino.js`, `src/inicio.js`, `src/ninos-pantalla.js`, `src/sesiones.js`, `src/catalogo-educativo.js`, `src/bloqueo.js`, `src/familia-pantalla.js` |
| Entrada del logo y viaje entre pantallas | `src/diseno/movimiento.js` |
| Diseño, decisiones e investigación | `docs/design/redesign/v7-caratula.md`, V7-01 a V7-10, `docs/research/interfaz-clinica-seria.md` |

### Resultados

| Comprobación | Resultado |
| --- | --- |
| 42 pantallas y estados × 3 tamaños × claro y oscuro (252) | 0 violaciones de axe (WCAG 2.0, 2.1 y 2.2, A y AA), 0 desbordes, 0 errores de consola, 0 zonas de toque menores de 44 px, 0 botones vacíos |
| Contraste alto y texto muy grande, en el camino a la sesión (tableta calibrada) | 0 violaciones, 0 desbordes; «Empezar» a la vista sin desplazarse |
| De Niños a la pantalla del niño (`toques_v6.py`, tableta calibrada) | 4 toques: el niño, «Preparar la sesión», «Empezar» y «Sí, es este niño». Voz del sistema simulada |
| Compuertas (`compuerta.py`, 17 escenarios) | Mismas decisiones que antes: sin calibrar, con zoom distinto, con una calibración rota o antigua y en teléfonos, no se abre la pantalla del niño ni forzando el formulario |
| Modo de estudio con el niño ficticio | Carátulas neutras, sin gráfica de aciertos ni la palabra «aciertos» en Niños, su página y Sesiones |
| Blanco sobre los siete colores | De 8,0 a 10,8 a 1; figuras, 3,8 a 1 o más (prueba automática) |
| Espacio de la familia, 3 tamaños | 0 violaciones, 0 desbordes |
| Sin conexión | 530 de 530 archivos en caché, 8 de 8 pantallas, 0 errores |
| Perfil lento (una corrida de cada versión) | Primera carga: v6 20,8 s, v7 20,4 s. Abrir Niños: 198 y 246 ms. Abrir «Avance»: 506 y 494 ms |

**Pantalla del niño:** un bloque corto de ACT-01, ACT-02 y ACT-07, a 58 px por cm, da los mismos tamaños, colores, letra, márgenes y tiempos de transición que antes.

### Fallos encontrados durante el rediseño y corregidos

| Hallazgo | Corrección |
| --- | --- |
| La gráfica nueva usaba un nombre de clase que ya tenían las gráficas de Avance y las descomponía en el teléfono | Nombre propio; se revisó que ninguna otra clase nueva existiera antes |
| El recorrido de la primera vez salía transparente sobre el color y tapaba «Probar con un niño de ejemplo» | Fondo opaco y se abre dentro de la carátula vacía |
| Al cambiar de pantalla, las secciones y el logo se desplazaban | Se quedan quietos mientras viaja el campo |
| La figura de cada sesión tapaba la fecha; axe no lo detecta | Corregido y revisado a la vista |

### Pruebas que cambiaron

Se adaptaron las que fijaban la composición de la v6 o la animación anterior del isotipo: comprueban lo mismo en el diseño nuevo (la entrada, con casos de velo atascado, destino ausente y toque para saltarla). Se añadió `test/caratula.test.js`.

**No cambió:** criterios de medición, umbrales, algoritmos, parámetros del motor, dimensiones de los estímulos, cifrado, auditoría, consentimiento, modo de estudio, compuertas DISP-07 y DISP-08 y el bloqueo de ACT-18 a ACT-20. Gasto de API: 0 USD.

**Pendiente:** P-40 en la tableta física y P-39 con cinco terapeutas. La fluidez de las animaciones en la Galaxy Tab A9+ no se puede afirmar desde la emulación.

## 29. v8: apoyo a la decisión (30 de diciembre de 2026)

Rama `mejoras-v8`, desde `mejoras-v7` (`0c60f19`). Conserva la composición que Luis aprobó y rehace la parte del motor y del asistente. **Todo lo de esta sección se comprobó solo en emulación (Chromium); nada es una prueba física ni una prueba con terapeutas.**

| Qué | Dónde |
| --- | --- |
| «Para la próxima sesión» en la página del niño | `src/inteligencia/proxima-sesion.js` |
| Propuesta con tres respuestas iguales | `src/inteligencia/aprendizaje-pantalla.js` |
| Nota de la sesión | `src/nota-sesion.js` |
| Asistente en preguntas, informe como documento | `src/ia/asistente-pantalla.js`, `src/ia/asistente-lateral.js`, `src/inteligencia/evolucion-pantalla.js` |
| Avance por actividad y tira de ensayos | `src/panel/panel-pantalla.js`, `src/caratula.js` |
| Figuras de los niños, textos sin códigos | `src/ninos-pantalla.js`, `src/llano.js` |
| Diseño, decisiones e investigación | `docs/design/redesign/v8-apoyo-a-la-decision.md`, V8-01 a V8-08, `docs/research/plataforma-ia-para-terapia.md` |

### Resultados

| Comprobación | Resultado |
| --- | --- |
| Las mismas 42 pantallas y estados × 3 tamaños × claro y oscuro | 0 violaciones de axe (A y AA), 0 desbordes, 0 errores de consola |
| Lo nuevo con todo abierto: propuesta y sus respuestas, preguntas, informe, objetivos, avance, sesión y nota (9 estados × 3 tamaños × 2 temas) | 0 violaciones, 0 desbordes, 0 controles de menos de 44 px |
| Cierre de una sesión: registros, nota, copiar y terminar | La nota copiada coincide con los conteos de la sesión |
| De Niños a la pantalla del niño (tableta calibrada) | 4 toques, igual que antes |
| Compuertas (17 escenarios) | Idénticas a la v7 |
| Modo de estudio con el niño ficticio | Sin propuesta, sin nota y sin resultados |
| Espacio de la familia, 3 tamaños | 0 violaciones, 0 desbordes |
| Sin conexión | 533 de 533 archivos en caché, 8 de 8 pantallas |
| Perfil lento (una corrida de cada versión) | Primera carga: v7 20,3 s, v8 20,3 s. Abrir «Avance»: 521 y 396 ms |
| Abrir la página del niño con su propuesta, CPU ×4 (cuatro veces) | De 190 a 225 ms |

**Pantalla del niño:** un bloque corto de ACT-01, ACT-02 y ACT-07, a 58 px por cm, da los mismos tamaños, colores, letra, márgenes y tiempos de transición que antes.

### Fallos encontrados y corregidos

| Hallazgo | Corrección |
| --- | --- |
| Al desplazar la lista de secciones de un niño, el texto pasaba por debajo de «Niños, Sesiones, Actividades» y se encimaban (venía de la v7; axe no lo detecta) | La lista empieza debajo de la navegación |
| El informe decía «en 1 sesiones» y llevaba el código del niño en el título | Corregido |
| El motivo de una propuesta rechazada se pedía con un formulario de cinco controles | Un toque, y es opcional |

### Pruebas que cambiaron

Se añadieron 13 (`test/apoyo-decision.test.js` y una en `test/asistente-lateral.test.js`). Se adaptaron dos que fijaban el orden de «Avance» en el código: siguen comprobando que las gráficas y los modelos solo salen fuera del modo de estudio.

**No cambió:** criterios de medición, umbrales, algoritmos, parámetros y orden del motor, dimensiones de los estímulos, cifrado, auditoría, consentimiento, modo de estudio, compuertas DISP-07 y DISP-08 y el bloqueo de ACT-18 a ACT-20. Gasto de API: 0 USD.

**Pendiente:** P-41 y P-40 en la tableta física, P-39 con cinco terapeutas. Y tres huecos que la investigación pone antes que el diseño y que necesitan decisión, porque tocan el registro o el cifrado: anular un ensayo mal registrado dejando rastro, una copia cifrada que la clínica pueda restaurar en otra tableta, y separar «petición del niño» de «petición de la familia» al terminar una sesión.

## 30. v9: una hoja por niño (31 de diciembre de 2026)

Rama `mejoras-v9`, desde `mejoras-v8` (`1db967c`). Luis eligió la mezcla recomendada en la investigación y pidió subirla directo a `revision-especialistas`. **Todo lo de esta sección se comprobó solo en emulación (Chromium); nada es una prueba física ni una prueba con terapeutas.**

| Qué | Dónde |
| --- | --- |
| La página del niño en una hoja de cinco partes | `src/perfil-nino.js`, `src/app.js` |
| Panel lateral y direcciones de siempre | `src/hoja-lateral.js`, `src/lugares.js` |
| Su historia, con fechas | `src/su-historia.js` |
| «Busca o pregunta» | `src/buscador.js`, `src/ia/asistente-lateral.js` |
| Cinco niños a la vista, arrastre, botones y lista | `src/inicio-centro.js`, `src/arrastre-ninos.js` |
| Ajustes en una lista con su estado | `src/personas-pantalla.js` |
| Diseño, decisiones e investigación | `docs/design/redesign/v9-una-hoja.md`, V9-01 a V9-07, `docs/research/encontrar-todo-en-autipal.md` |

### Resultados

| Comprobación | Resultado |
| --- | --- |
| 59 pantallas y estados × 3 tamaños × claro y oscuro, con paneles, buscador y cada ajuste abiertos | 0 violaciones de axe (A y AA), 0 desbordes, 0 controles de menos de 44 px, 0 errores de consola |
| 1, 4, 5, 12 y 56 niños ficticios (56 es el máximo de figuras y colores) | 0 violaciones, 0 desbordes. Con 56, el inicio se dibuja en unos 60 ms |
| Arrastrar con el ratón, flechas del teclado, «Anteriores» y «Siguientes» | Ajusta a una columna entera; arrastrar no abre a un niño. **Con el dedo falta la tableta (P-42)** |
| Abrir y cerrar paneles: botón, Escape, tocar fuera, «Atrás», panel desde panel y enlace directo | La hoja queda en el mismo punto y el foco vuelve al renglón que lo abrió |
| Agregar un objetivo, decidir una propuesta y completar registros desde la hoja | La hoja se actualiza al cerrar |
| De Niños a la pantalla del niño (tableta calibrada) | 4 toques, igual que antes |
| Contraste alto y texto muy grande | 0 violaciones, 0 desbordes |
| Compuertas (17 escenarios) | Idénticas a la v8 |
| Modo de estudio con el niño ficticio | Resumen, Avance y Su ficha, sin propuesta, sin historia y sin resultados |
| Espacio de la familia, 3 tamaños | 0 violaciones, 0 desbordes |
| Sin conexión | 539 de 539 archivos en caché, 8 de 8 pantallas |
| Perfil lento (4G lento y CPU ×4) | Primera carga: v8 20,3 s, v9 20,4 s. Ajustes: 199 y 93 ms. Llegar directo a «Más gráficas» con un enlace: de 394 a 638 ms, porque ahora dibuja también la hoja |

**Pantalla del niño:** un bloque corto de ACT-01, ACT-02 y ACT-07, a 58 px por cm, da los mismos tamaños, colores, letra, márgenes y tiempos de transición que antes.

### Fallos encontrados y corregidos

| Hallazgo | Corrección |
| --- | --- |
| Al imprimir el informe desde el panel se repetía la primera página y se cortaba el resto | El panel corre de página en página; la hoja de abajo no se imprime |
| En el modo de estudio, Resumen quedaba vacío | Muestra los pasos y dice que el Protocolo fija las sesiones |
| En las fases sin indicadores, Avance parecía vacío | Dice dónde están las sesiones y por qué no hay aciertos |
| Las esquinas del panel salían negras con el mapa | El desplazamiento va dentro del panel |
| Calcular las propuestas al abrir el inicio lo hacía más lento en el perfil lento | Se calcula después, cuando la tableta está desocupada |
| El resumen para la familia decía «ACT-02» delante del nombre de la actividad | Solo el nombre |

### Pruebas que cambiaron

Hay 25 más (`test/hoja.test.js`). Se adaptaron unas 30 que fijaban la composición anterior: tres destinos en la barra, tres grupos de secciones, el botón «Asistente», el orden de los niños y los siete grupos de Ajustes. Siguen comprobando lo mismo en el lugar nuevo: nada se pierde, lo de un niño no sale antes del PIN, el modo de estudio no enlaza el motor y todo ajuste sigue a la vista. La de `ordenarNinos` cambió de regla por la decisión V9-03.

**No cambió:** criterios de medición, umbrales, algoritmos, parámetros y orden del motor, dimensiones de los estímulos, cifrado, auditoría, consentimiento, modo de estudio, compuertas DISP-07 y DISP-08 y el bloqueo de ACT-18 a ACT-20. Gasto de API: 0 USD.

**Pendiente:** P-42, P-41 y P-40 en la tableta física, P-39 con cinco terapeutas. Siguen sin decidirse las tres de la sección 29: anular un ensayo dejando rastro, copia cifrada que se pueda restaurar en otra tableta y separar los motivos de terminación.
