# Informe final del rediseño (fase 3)

Fecha: 2026-12-14. Rama: `revision-especialistas`. Sin integrar en `main`, sin desplegar, sin llamadas reales a Claude (gasto: 0 USD).

La auditoría previa está en [`audit.md`](audit.md). Las capturas están en [`antes/`](antes/) (12) y [`despues/`](despues/) (24).

## 1. Qué cambió

### Base compartida (problemas T-1 a T-8 de la auditoría)

- **Un solo sistema visual.** Las siete pantallas usan ahora la capa Sinapsis (`src/diseno/sistema.css`) con los tokens de `src/styles.css`. No se creó una segunda hoja de estilos ni un sistema paralelo. Los componentes nuevos se añadieron a la misma capa con el prefijo `nb-` y se documentan en [`../design-system.md`](../design-system.md).
- **Navegación.** Una sola fuente, `NAVEGACION` en `src/paginas.js`, con cinco destinos principales (Inicio, Niños, Sesiones, Actividades, Ajustes) y dos secundarios (Biblioteca, Modelos).
  - En el móvil, la navegación es una barra inferior fija de cinco destinos. La pestaña activa se ve con fondo, peso y `aria-current`, no solo con color. Los secundarios se alcanzan desde Inicio.
  - «Modelos» entra en la navegación (antes solo se llegaba desde el panel de un niño).
  - «Galería» pasa a llamarse «Actividades».
- **Cabecera de página común** (`cabeceraHTML`): supratítulo de contexto, título, descripción de una frase y, como mucho, una acción principal.
- **Estados reutilizables.** Vacío (`nb-vacio`), carga (`nb-cargando`), aviso informativo (`nb-info`, que sustituye al rojo de error en mensajes que no son errores) y error.
- **Tablas apilables** (`nb-tabla-apilable`). En el móvil cada fila se convierte en una ficha con sus etiquetas, así que ya no hay desbordamiento horizontal.
- **Ajustes de accesibilidad nuevos:** contraste alto y tamaño de texto (normal, grande, muy grande). Se suman al ajuste de movimiento de la etapa 8 y solo afectan al espacio del adulto (`.adulto`). La pantalla del niño mantiene sus propios ajustes de presentación.

### Por pantalla

| Pantalla | Antes | Después |
| --- | --- | --- |
| **Inicio** | Título «Preparar el bloque»; mezclaba la preparación, la revisión de expertos, seis descargas y la salida de datos. En el móvil medía unos 5200 px | **Centro de orientación** con tres cifras (modo, niños, sesiones), una lista de **pendientes** con su acción (sesiones sin registro, exportación recomendada, consentimientos suspendidos, almacenamiento no persistente, pantalla sin calibrar, escenario sin cargar en el entorno de revisión), accesos «Ir a» (nueva sesión, niños, plan de aprendizaje, actividades, recursos, modelos) y la actividad reciente. Debajo, «Nueva sesión» con los pasos 1, 3 y 4 del flujo, y los datos y el registro plegados (abiertos en el modo de estudio, que los necesita) |
| **Panel** | Lista de sesiones y botones sin jerarquía; mensaje en rojo sin niño | **Seguimiento longitudinal**: cifras (sesiones, última sesión, consentimiento), selector de **periodo** (todas, las últimas 8, las últimas 4), **resumen longitudinal** por habilidad (estado de la evidencia, n, intervalo, tendencia, variabilidad, retención, generalización) con la **calidad del dato** (media y mínima), leyenda de la gráfica de evolución y un bloque «Cómo leer este panel» que separa observación, medición, inferencia, hipótesis y decisión profesional, y dice que las asociaciones no prueban causas. Estado vacío propio si no hay niño. El resumen se carga aparte, con sus estados de carga y error, y no existe en el modo de estudio |
| **Niños** | Tabla de siete columnas que desbordaba en el móvil; botones de consentimiento siempre visibles, incluido «Retirar» | Padrón con resumen; la fila se encabeza con el icono y el código; el **consentimiento** muestra su estado con forma y palabra, y los cambios (suspender, retirar, reanudar) quedan plegados en «Cambiar», con «Retirar» marcado como acción destructiva; «Ir a» con Panel como acción principal y Plan y Modelos fuera del modo de estudio. Solo código e icono: no se muestran nombres ni fechas de nacimiento |
| **Sesiones** | Tarjetas con muchas acciones al mismo nivel; no decía qué se midió ni qué faltaba | Flujo de **8 pasos visible** (perfil → objetivo → actividad → adaptaciones → ejecución → registro → revisión → cierre); aquí se marcan del 5 al 8 y en Inicio del 1 al 4. Cada sesión resume **qué midió**, **cuántos ensayos tuvieron respuesta válida**, el **apoyo marcado** y si **faltan registros**. Una sola acción principal («Completar», solo si falta algo); el resto plegado en «Más acciones» |
| **Galería → Actividades** | Cuadrícula de ítems, sin estado de revisión ni relación con habilidades | **Biblioteca educativa**: catálogo de actividades con filtros por estado de revisión, dominio y texto. Cada ficha muestra habilidades, objetivo, complejidad (bandas), adaptaciones, materiales, variantes registradas, procedencia y **estado**. Las actividades de prototipo (ACT-18, ACT-19, ACT-20) llevan borde discontinuo, la palabra «Prototipo» y su compuerta; sus enlaces llevan a la pantalla de prototipo o a «Lo uso en mi día», nunca a una sesión clínica. La galería de ítems se conserva debajo (`#galeria?ver=items`) |
| **Modelos** | Solo existía la vista por niño | **Catálogo de los 27 componentes** con cifras (27 componentes, 8 que pueden respaldar recomendaciones, 13 que solo describen, **0 validados con niños**), filtros por uso y tipo, y una ficha por modelo: propósito, datos, funcionamiento, resultado, limitaciones, requisitos, estado de implementación y estado de validación. Todas las fichas dicen «No validado con niños». La vista por niño se conserva, con enlaces al panel y al catálogo |
| **Ajustes** | Secciones apiladas sin índice | **Siete grupos** con índice lateral fijo en pantallas anchas y enlaces profundos (`#ajustes?seccion=…`): preferencias y accesibilidad (contraste, tamaño de texto, movimiento), personas y seguridad (PIN), modo de uso, privacidad y consentimiento, asistente de IA (con su estado por defecto: simulada), datos (exportar e importar) y tableta y revisión. Los controles nuevos y los de navegación se probaron (sección 4); los que ya existían conservan sus pruebas |

### Experiencia infantil

No se modificó. La revisión de la auditoría (sección 3 de `audit.md`) confirmó que ya cumple lo pedido:

- Instrucciones breves.
- Pantalla neutra, sin la marca y sin movimiento.
- Sin recompensas obligatorias ni temporizadores visibles.
- Botón de pausa siempre disponible.
- Ajustes individuales de presentación.

Tocarla habría puesto en riesgo los criterios de medición (tamaños en centímetros, posiciones y tiempos), así que se dejó fuera a propósito.

## 2. Componentes

**Nuevos** (en `src/diseno/sistema.css`, prefijo `nb-`):

- **Estructura:** `nb-cabecera-pagina`, `nb-seccion`, `nb-mosaico` y `nb-tesela`, `nb-lista`.
- **Estados y avisos:** `nb-tono[data-tono]` y `nb-tonos`, `nb-cargando`, `nb-info`.
- **Flujo y lectura:** `nb-pasos`, `nb-naturaleza[data-naturaleza]`, `nb-leyenda`, `nb-ayuda`.
- **Datos y catálogos:** `nb-tabla-apilable`, `nb-catalogo` y `nb-ficha[data-experimental]`, `nb-filtros`.
- **Ajustes:** `nb-ajustes`, `nb-indice`, `nb-grupo-ajustes`.
- **Navegación:** la barra inferior del móvil.
- **Preferencias:** `html[data-contraste]`, `html[data-texto]`.

**Módulos nuevos:**

- `src/inicio-centro.js`: pendientes, actividad reciente, centro de orientación y los pasos del flujo.
- `src/panel/resumen-longitudinal.js`: une los cálculos que ya existían, sin crear ninguno.
- `src/catalogo-educativo.js`: el catálogo de actividades.

**Reutilizados sin cambios:**

- Componentes: `nb-panel`, `nb-kpis`, `nb-vacio`, `nb-compuerta`, `nb-validacion`, `nb-estado`, `segmentos`, `nb-herramientas` y `nb-filtro`.
- Gráficas: `src/diseno/graficas.js`.
- Iconos: `src/diseno/iconos.js`.
- Movimiento: `src/diseno/movimiento.js`.
- Cálculos: `analizar`, `serieHabilidad`, `tendenciaDe`, `retencionesDe` y `ESTADOS_HABILIDAD` del motor adaptativo, el registro de modelos `MODELOS` y `ESTADOS_MODELO`, y el registro de prototipos.

## 3. Lo que no se tocó (preservación)

El rediseño no exigió cambiar ninguna de estas áreas, así que no hubo que detenerse:

- **Medición:** los criterios de medición, los umbrales adaptativos, la regla C8 y su envolvente, y los algoritmos cuantitativos.
- **Datos y seguridad:** los datos históricos, el cifrado, la cadena de auditoría y el consentimiento.
- **Funcionamiento:** las restricciones de los modos y el funcionamiento sin conexión.

El panel longitudinal **solo lee** lo que el motor ya calculaba, y el selector de periodo **solo recorta la lista de sesiones mostrada**: no cambia ningún cálculo.

Se conservaron también los contratos que las pruebas vigilan:

- `data-plantilla="ETQ-01"`.
- `clinico ? evolucionHTML(`.
- El enlace `#panel?nino=…">Panel</a>`.
- La regla `!enRevision()` de Niños.
- Las compuertas de ACT-18, ACT-19 y ACT-20.

## 4. Pruebas

| Prueba | Resultado |
| --- | --- |
| Suite completa (`npm test`) | **781 de 781** (antes 773; 8 nuevas en `test/rediseno.test.js`) |
| Pruebas nuevas | Navegación única y barra inferior; centro de orientación y pendientes; panel longitudinal (periodos, naturaleza, sin causalidad, desactivado en estudio); resumen de sesiones; compuertas del catálogo educativo; catálogo de modelos (0 validados); preferencias limitadas a `.adulto`; padrón de niños |
| 21 rutas × 3 anchos (1440, 1180, 390 px) en Chromium | **0 errores de consola, 0 desbordamientos horizontales** |
| axe-core 4.10.2, WCAG 2.1 AA, siete pantallas a 1440 y 390 px | **0 violaciones** (se corrigió un fallo de contraste que ya existía en las tarjetas sobre el riel gris) |
| Interacción | Filtro «prototipo» del catálogo: 3 actividades. Filtro «recomendaciones» de modelos: 8. Periodo «Últimas 4»: 4 sesiones y `aria-current`. `#ajustes?seccion=datos`: lleva el foco al grupo. Contraste y tamaño de texto: se aplican (`data-contraste="alto"`, `data-texto="grande"`) y se restablecen |
| Estados vacíos y de error | Panel sin niño, Modelos sin niño (catálogo), padrón vacío, sin pendientes, resumen longitudinal en error (prueba unitaria) |

**Ninguna prueba se hizo en dispositivos físicos.** Todo lo anterior se hizo con Chromium emulando los anchos de pantalla. Las pruebas en Android, iPad y teléfonos reales son la fase 4.

## 5. Rendimiento (Chromium, sin limitar CPU ni red)

| Ruta | Tiempo de pintado, 1440 / 1180 / 390 px |
| --- | --- |
| Inicio | 119 / 126 / 90 ms |
| Panel del niño | 143 / 132 / 108 ms |
| Niños | 77 / 73 / 73 ms |
| Sesiones | 101 / 99 / 94 ms |
| Actividades | 107 / 96 / 104 ms |
| Modelos | 90 / 87 / 78 ms |
| Ajustes | 98 / 83 / 89 ms |

- Ninguna de las 21 rutas supera los 145 ms.
- Memoria del motor de JavaScript: unos 50 MB.
- La capa Sinapsis pasa a 944 líneas (24 KB sin comprimir). No hay dependencias nuevas ni 3D.
- El resumen longitudinal se calcula después del primer pintado, así que no bloquea la pantalla.

Las tabletas de gama baja serán más lentas: hay que medirlas en la fase 4.

## 6. Accesibilidad

- Contraste AA en los temas claro y oscuro. El contraste alto es opcional.
- Los textos pueden ampliarse dos niveles.
- Ningún estado se comunica solo con color: los tonos llevan forma y palabra, y las fichas experimentales llevan borde discontinuo y la palabra «Prototipo».
- Objetivos táctiles de 44 px o más, incluida la barra inferior.
- Foco visible, `aria-current` en la navegación y en el periodo activo, y tablas con encabezados (la del resumen longitudinal, además, con `caption`).
- El salto a una sección de Ajustes lleva el foco a esa sección.
- El movimiento respeta `prefers-reduced-motion` y el ajuste «Reducir movimiento».

## 7. Capturas: antes y después

| Pantalla | Antes | Después |
| --- | --- | --- |
| Inicio (escritorio) | `antes/antes-escritorio-inicio.png` | `despues/despues-escritorio-inicio.png`, oscuro: `despues-oscuro-escritorio-inicio.png` |
| Inicio (tableta / móvil) | `antes-tableta-inicio.png`, `antes-movil-inicio.png` | `despues-tableta-inicio.png`, `despues-movil-inicio.png` |
| Panel | `antes-escritorio-panel.png`, `antes-tableta-panel.png` | `despues-escritorio-panel.png`, `despues-tableta-panel.png`, `despues-tableta-panel-periodo.png`, `despues-movil-panel.png` |
| Niños | `antes-escritorio-ninos.png`, `antes-movil-ninos.png` | `despues-escritorio-ninos.png`, `despues-movil-ninos.png` |
| Sesiones | `antes-escritorio-sesiones.png` | `despues-escritorio-sesiones.png`, `despues-movil-sesiones.png` |
| Galería → Actividades | `antes-escritorio-galeria.png` | `despues-escritorio-galeria.png`, `despues-escritorio-galeria-filtro.png`, `despues-movil-galeria.png` |
| Modelos | `antes-escritorio-modelos.png`, `antes-escritorio-modelos-nino.png` | `despues-escritorio-modelos.png`, `despues-escritorio-modelos-nino.png`, `despues-movil-modelos.png` |
| Ajustes | `antes-escritorio-ajustes.png` | `despues-escritorio-ajustes.png`, `despues-tableta-ajustes-datos.png`, `despues-movil-ajustes.png` |
| Preferencias | — | `despues-tableta-contraste-inicio.png`, `despues-tableta-contraste-texto.png`, `despues-tableta-reponer.png` |

## 8. Problemas pendientes

- **Dispositivos físicos:** sin pruebas (fase 4).
- **Experiencia infantil:** no se rediseñó (decisión justificada en la sección 1). Si los especialistas piden cambios, se tratarán aparte con sus propias pruebas de medición.
- **Títulos anidados:** el registro y la salida de datos, reutilizados dentro de Inicio y Ajustes, conservan algún `h2` dentro de un grupo con `h3`. axe no lo marca como violación, pero no es ideal para los lectores de pantalla.
- **Formulario de nueva sesión:** conserva sus campos y su orden. Solo se le añadió el indicador de pasos, porque cambiarlo afectaba contratos de medición y de estudio.
- **Capturas a página completa:** en el móvil, la barra inferior fija aparece a mitad de imagen. Es un efecto de la captura; en pantalla queda abajo.
- **Gráfica de evolución:** recibió leyenda y lectura, pero su dibujo es el de la etapa 8. Unificarla con las gráficas del plan de aprendizaje queda para otra entrega.
- **Revisión especializada:** nada de lo anterior está revisado por especialistas ni validado con niños.
