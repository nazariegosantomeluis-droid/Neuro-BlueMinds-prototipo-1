# Auditoría visual previa al rediseño (fase 3)

Fecha: 2026-12-14. Rama: `revision-especialistas`.

Fuentes de la auditoría:

- Las capturas de `docs/design/redesign/antes/` (12, a 1440, 1180 y 390 px).
- El código de las siete pantallas: `src/inicio.js`, `src/panel/panel-pantalla.js`, `src/ninos-pantalla.js`, `src/sesiones.js`, `renderGaleria` en `src/paginas.js`, `src/modelos/modelos-pantalla.js` y `src/personas-pantalla.js`.
- Las hojas de estilo `src/styles.css` (3169 líneas) y `src/diseno/sistema.css` (capa Sinapsis).

La gravedad usa tres niveles:

- **Alta:** impide o confunde una tarea principal.
- **Media:** cuesta tiempo o induce a error.
- **Baja:** pulido.

## 1. Problemas transversales

| # | Problema | Dónde | Gravedad |
| --- | --- | --- | --- |
| T-1 | **Dos lenguajes visuales.** Las pantallas de la etapa 8 (plan de aprendizaje, mapa, biblioteca) usan la capa Sinapsis (`nb-*`). Las siete antiguas usan `.panel`, `.aviso` y `h1` sueltos. Parecen dos aplicaciones | Todas | Alta |
| T-2 | **Navegación en dos filas en el móvil.** Seis pestañas que se parten (captura `antes-movil-inicio`). No hay barra inferior y la pestaña activa se pierde | `navHTML` | Alta |
| T-3 | **Navegación redundante y desordenada.** «Galería» (ítems) y «Biblioteca» (recursos, variantes y prototipos) muestran las actividades dos veces. «Modelos» no está en la navegación y solo se llega desde el panel de un niño | `navHTML` | Media |
| T-4 | **Cabecera muy alta.** Logotipo, modo, modo experto, la línea de la herramienta y el aviso ocupan unos 150 px antes del contenido | `marcaHTML` | Media |
| T-5 | **Mensajes informativos en el rojo de error.** «Elige un niño desde Niños inscritos» sale con la clase `.mensaje` (rojo) en Panel y en Modelos | Panel, Modelos | Media |
| T-6 | **Sin componentes de estado.** No hay estados vacíos, de carga ni de error reutilizables: cada pantalla escribe su `<p>` | Todas | Media |
| T-7 | **Tablas no adaptables.** En el móvil desbordan o se comprimen: `nino-tabla`, `catalogo` | Niños, Biblioteca | Media |
| T-8 | **Faltan ajustes de accesibilidad.** No hay contraste alto ni tamaño de texto (solo movimiento, desde la etapa 8) | Ajustes | Media |

## 2. Por pantalla

### Inicio (`src/inicio.js`)

- **Jerarquía.** El título dice «Preparar el bloque», pero la pantalla mezcla cuatro cosas: preparar una sesión, revisión de expertos, registro con 6 descargas y salida de datos. No orienta: no dice qué está pendiente ni qué pasó hace poco. (Alta)
- **Exceso de información.** Seis botones de descarga y la salida de datos siempre visibles. En el móvil la pantalla mide unos 5200 px. (Media)
- **Flujo.** Los pasos 1, 2 y 3 (actividad, ajustes y sesión) ponen el participante al final, aunque con un niño inscrito la sesión sigue su plan y los pasos 1 y 2 no aplican. (Media)
- **Superposición en el móvil.** La barra «Empezar» fija puede tapar la primera tarjeta en pantallas cortas. (Baja)

### Panel (`src/panel/panel-pantalla.js`)

- **Jerarquía.** El nombre del niño aparece como una línea suelta. No hay resumen: sesiones, última sesión, calidad, consentimiento. (Media)
- **Seguimiento longitudinal incompleto.** Muestra la evolución de los indicadores y la lista de sesiones. La retención, la generalización y el estado de las habilidades están en otra pantalla (el plan de aprendizaje), sin un resumen aquí. (Alta)
- **Gráficas.** Tienen unidad y escala, pero la leyenda (punto = sesión, línea = intervalo de 95 %, franja = variación de la línea base) solo está en un párrafo largo encima. No hay periodo. (Media)
- **Naturaleza del dato.** No distingue medición, inferencia y decisión del profesional. (Media)
- **Orden de los enlaces.** El plan de aprendizaje, los modelos y el modo clínico quedan al final, después de toda la lista de sesiones. (Media)

### Niños (`src/ninos-pantalla.js`)

- **Jerarquía.** El aviso de identidad (un texto legal) es lo primero y se presenta como advertencia. (Baja)
- **Tabla de 7 columnas.** En el móvil no cabe; las acciones (Panel, Suspender, Retirar) mezclan navegar con cambiar el consentimiento, con el mismo peso visual. (Alta: «Retirar» al lado de «Panel» invita al error)
- **No hay acceso directo** al plan de aprendizaje ni a los modelos de cada niño. (Media)
- **Sin resumen** de cuántos niños hay ni en qué estado de consentimiento. (Baja)

### Sesiones (`src/sesiones.js`)

- **Repetición.** Cada tarjeta repite tres botones. Con 12 sesiones son 36 controles. (Media)
- **No dice qué falta.** No se ve, sin abrir la sesión, si faltan los registros del terapeuta, cuántas respuestas tuvieron apoyo ni qué se midió. (Alta)
- **Sin el flujo de una sesión.** No explica el recorrido: perfil, objetivo, actividad, adaptaciones, ejecución, registro, revisión y cierre. (Media)
- **El registro con sus 6 descargas se repite** en el lateral. (Media)

### Galería (`renderGaleria` en `src/paginas.js`)

- **No es una biblioteca educativa.** Es un visor de ítems por actividad y banda. No muestra la habilidad, el objetivo, la complejidad, las adaptaciones, el estado de revisión ni la procedencia de cada actividad. (Alta)
- **Filtros como chips** de las 17 actividades seguidas. (Media)
- **ACT-18, ACT-19 y ACT-20 no aparecen.** Están en Biblioteca. (Media)

### Modelos (`src/modelos/modelos-pantalla.js`)

- **Sin niño, la pantalla está vacía** y el aviso sale en rojo. El catálogo de 27 componentes (`registro-modelos.js`) solo existe en documentación. (Alta)
- **Con niño:** tarjetas de resultados correctas. No enlazan con la ficha del modelo ni dicen su estado de validación. (Media)

### Ajustes (`src/personas-pantalla.js`)

- **Organización.** Una sola columna con ocho secciones de peso igual: personas, PIN, modo de uso, redactor, autoprueba, revisión clínica, pantalla y créditos, movimiento. Sin índice. (Media)
- **Faltan secciones.** Contraste, tamaño de texto y privacidad (qué guarda la tableta y cómo se borra). La exportación y la importación están en Inicio, no aquí. (Media)

## 3. Experiencia infantil (revisión sin cambios de medición)

Revisé `src/engine`, `src/activities`, `src/biblioteca/prototipo-pantalla.js` y las pruebas `estilo-autipal`:

- **Sin marca ni color de acento.** La pantalla del niño no lleva la marca ni el color de acento (lo exige una prueba). No muestra señales de acierto o error con color (marco igual), ni recompensas. Bien.
- **Animaciones.** Las de la capa Sinapsis no se usan en la pantalla del niño. `prefers-reduced-motion` y el ajuste «Reducir movimiento» aplican a las pantallas del adulto. (Bien)
- **Detenerse sin penalización.** ACT-18 y ACT-19 no tienen temporizador, y terminar no es un error. Las actividades del Protocolo mantienen sus tiempos, que forman parte de la medición y **no se cambian**.
- **Pendiente:** el contraste alto y el tamaño de texto nuevos son para el adulto. La pantalla del niño tiene sus propias preferencias por niño (contexto: audio, animación), y cambiar su tamaño alteraría la medición (tamaños calibrados en cm). Por eso no se aplican a ella. (Documentado, no corregido: es una decisión)

## 4. Accesibilidad

- **Bien:** objetivos de toque de 44 px, «Saltar al contenido», foco visible y contraste de 4.5 a 1 en el texto (tokens comentados).
- **Mal:** mensajes informativos con el estilo de error (T-5); tablas sin etiquetas de columna en el móvil (T-7); el rojo «Retirar» al lado de «Panel» (Niños); sin control de tamaño de texto ni de contraste (T-8).

## 5. Lo que no se toca

Se conservan sin cambios:

- Los criterios de medición y los umbrales del motor.
- La regla C8 y su envolvente.
- Los datos históricos y los algoritmos.
- Las reglas de seguridad y las compuertas de los modos.
- El cifrado y la auditoría.
- El consentimiento y el funcionamiento sin conexión.

El rediseño solo cambia la presentación, la navegación y la composición. También añade dos preferencias del adulto (contraste y tamaño de texto) que no afectan a la pantalla del niño.
