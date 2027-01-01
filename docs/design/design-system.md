# Sistema de diseño Neuro-BlueMinds 3 · «Sinapsis»

Etapa 8. Archivos: `src/styles.css` (marca AutiPal: tokens base, tipografía, controles), `src/diseno/sistema.css` (capa Sinapsis: superficies, profundidad, datos, movimiento y componentes `nb-`), `src/diseno/iconos.js` (iconos SVG), `src/diseno/graficas.js` (gráficas accesibles), `src/diseno/movimiento.js` (movimiento).

## Identidad

Un instrumento científico tranquilo. La marca AutiPal aprobada (azul 7700 C y 2169 C, superficies neutras con Apple como referencia) se conserva; Sinapsis agrega profundidad (sombras azuladas en vez de bordes), un **panel de instrumento** oscuro reservado para la exploración de datos densos (el mapa de habilidades), y un motivo propio: **nodos y conexiones**, presente en el mapa, en los iconos y en los estados de evidencia. Transmite precisión y calma; no usa gradientes decorativos salvo el halo sutil del instrumento.

La herramienta de diseño propuso modo oscuro OLED con acento naranja y un patrón de página de aterrizaje; se descartó porque es una herramienta clínica de uso diurno con marca aprobada. Se adoptó lo aplicable: tipografía de sistema (Noto Sans local; la política de seguridad no permite fuentes externas), escalonado de 300 a 450 ms, foco visible y movimiento reducido.

## Tokens

| Grupo | Tokens | Uso |
| --- | --- | --- |
| Marca y texto | `--acento`, `--acento-fuerte`, `--texto`, `--suave`, `--titulo` | De `styles.css` |
| Superficies | `--nb-lienzo`, `--nb-panel`, `--nb-panel-2`, `--nb-tinta` (instrumento), `--nb-tinta-texto`, `--nb-tinta-suave` | Fondo, paneles, panel secundario, instrumento |
| Líneas | `--nb-linea`, `--nb-linea-fuerte` | Ejes y separadores |
| Profundidad | `--nb-sombra-1` (reposo), `--nb-sombra-2` (interacción), `--nb-sombra-3` (paneles flotantes) | Menos bordes en pantalla |
| Datos | `--nb-dato`, `--nb-dato-banda` (incertidumbre), `--nb-dato-2`, `--nb-atencion`, `--nb-atencion-suave` | Nunca verde ni rojo: el panel describe, no califica |
| Movimiento | `--nb-rapido` 150 ms, `--nb-medio` 240 ms, `--nb-lento` 360 ms, `--nb-curva` | 0 ms con movimiento reducido |
| Espaciado, tipografía, radios, toque | `--esp-1`…`--esp-7`, `--letra-*`, `--radio`, `--radio-control`, `--toque` (44 px) | De `styles.css` |

Tema oscuro: los tokens Sinapsis se redefinen con `prefers-color-scheme: dark`; el contraste de texto sigue el de `styles.css` (4.5 a 1, prueba existente).

## Componentes

| Componente | Clase | Reglas |
| --- | --- | --- |
| Cabecera de espacio | `.nb-cabecera`, `.nb-supra` | Supratítulo en mayúsculas pequeñas con el contexto; una sola columna fluida |
| Panel | `.nb-panel`, `.nb-panel-interactivo` | Sombra en vez de borde; la sombra sube al interactuar |
| Instrumento | `.nb-instrumento` | Solo para exploración de datos densos |
| Cifras clave | `.nb-kpis`, `.nb-kpi`, `.nb-kpi-valor`, `.nb-kpi-etiqueta` | Números tabulares; cada cifra con su etiqueta (y su n donde aplica) |
| Estado de evidencia | `.nb-estado` + glifo | Forma propia por estado, más su nombre escrito |
| Panel contextual | `.nb-contexto` | A la derecha en pantallas anchas, debajo en teléfonos; se cierra con botón y Escape |
| Barra de herramientas | `.nb-herramientas`, `.nb-filtro[aria-pressed]` | Filtros conmutables, 44 px de alto |
| Estado vacío | `.nb-vacio` | Dice qué falta y cómo conseguirlo |
| Compuerta | `.nb-compuerta` | Función bloqueada o en prototipo: qué y por qué |
| Nivel de validación | `.nb-validacion[data-nivel]` | Discontinuo mientras no esté revisado |
| Gráficas | `.nb-grafica`, `.nb-banda`, `.nb-linea`, `.nb-punto[data-calidad][data-apoyo]` | Título, descripción, n, intervalo y tabla de datos |
| Navegación de vistas | `.segmentos` | Barra desplazable; la vista activa con `aria-current` y enlace profundo |
| Procedencia y naturaleza | `.procedencia[data-procedencia]`, `.naturaleza[data-naturaleza]` | Inferencias e interpretaciones con borde punteado y su palabra |

### Añadidos en la fase 3 (rediseño de las siete pantallas)

| Componente | Clase | Reglas |
| --- | --- | --- |
| Cabecera de página | `.nb-cabecera-pagina` (`cabeceraHTML` en `paginas.js`) | Supratítulo, `h1`, una frase y como mucho una acción principal |
| Sección | `.nb-seccion` | Bloque con `h2` propio; `data-ir` para enlaces profundos |
| Mosaico de accesos | `.nb-mosaico`, `.nb-tesela` | Icono, nombre y una línea de para qué sirve |
| Lista de pendientes | `.nb-lista` | Una fila por tarea, con su acción a la derecha |
| Tono | `.nb-tono[data-tono=ok\|atencion\|bloqueo]`, `.nb-tonos` | Punto con forma propia más palabra; nunca solo color |
| Pasos de un flujo | `.nb-pasos`, `[data-paso='aqui']` | Lista ordenada numerada; los pasos de esta pantalla en negrita |
| Naturaleza del dato | `.nb-naturaleza[data-naturaleza]` | Observación, medición, inferencia, hipótesis, decisión profesional |
| Leyenda y ayuda | `.nb-leyenda`, `.nb-ayuda` | Leyenda de gráfica con forma de cada marca; ayuda plegable «Cómo leer» |
| Tabla apilable | `.nb-tabla-apilable` + `data-etiqueta` en cada celda | En el móvil cada fila es una ficha; sin desplazamiento horizontal |
| Catálogo y ficha | `.nb-catalogo`, `.nb-ficha[data-experimental]` | Ficha con `dl`; experimental con borde discontinuo y la palabra «Prototipo» |
| Filtros de catálogo | `.nb-filtros` | Selectores con etiqueta visible y un buscador |
| Ajustes | `.nb-ajustes`, `.nb-indice`, `.nb-grupo-ajustes` | Índice lateral fijo desde 60 rem; enlaces `#ajustes?seccion=` llevan el foco |
| Carga e información | `.nb-cargando`, `.nb-info` | La información no usa el rojo de error |
| Barra inferior (móvil) | `.nav` con `data-nav` | Hasta 40 rem: cinco destinos fijos abajo; los secundarios desde Inicio |
| Preferencias del adulto | `html[data-contraste='alto']`, `html[data-texto='grande'\|'muy-grande']` | Solo dentro de `.adulto`; la pantalla del niño tiene sus propios ajustes |

### Añadidos en la v5 («La escuadra», `redesign/v5-escuadra.md`)

| Componente | Clase | Reglas |
| --- | --- | --- |
| Marco | `.nb-marco` (`navHTML`) | Riel de tinta en ≥ 64 rem, angosto en tableta vertical, barra inferior en teléfono; canto graduado con `--cm` |
| Estado del instrumento | `.nb-instrumento-estado` (`instrumentoHTML`) | Dibuja 1 cm solo con calibración válida; si no, lleva a calibrar |
| Cabecera de página | `.nb-cabecera-pagina`, `.titulo-pagina` | Sobre tinta y graduada; dentro del perfil de un niño queda sobre la hoja |
| Carátula de cifras | `.nb-kpis` | Un solo bloque dividido; nunca tarjetas sueltas |
| Ficha de catálogo | `.nb-ficha`, `.nb-ficha-mas` | Lo secundario se pliega; estado, límites y validación siempre a la vista |
| Certificado de medición | `.nb-certificado` | Lo que falta dice «no registrado» |
| Origen de una cifra | `.nb-origen`, `.nb-origen-dialogo` | «¿De dónde sale?» abre los ensayos que la producen |
| Ficha del equipo | `src/ficha-dispositivo.js` | Croquis con proporción real de la pantalla y grupos de datos |

### v6 («La lista», `redesign/v6-lista.md`)

Sustituye al marco, la cabecera sobre tinta y la carátula de cifras de la v5.

| Componente | Clase | Reglas |
| --- | --- | --- |
| Barra | `.nb-barra` (`navHTML`) | Tres destinos con su nombre; Asistente, Ayuda y Ajustes en texto; en teléfono los tres destinos van abajo |
| Grupo de filas | `.nb-filas > li > .nb-fila` | Nombre, un renglón gris si hace falta, un valor a la derecha y la flecha. Toda la fila se toca (56 px) |
| Página del niño | `cabeceraNinoHTML`, `.nb-perfil-nino` | «Empezar sesión» y una sola lista de secciones; en vertical, regreso con el nombre del destino |
| Sesión directa | `form#inicio.directo` | Con el niño elegido: su plan y «Empezar la sesión» siempre a la vista. Bloqueada, el aviso va primero |
| Bienvenida | `.nb-bienvenida` | Sin niños: qué se verá ahí y un solo botón |
| Tamaño del texto | `--escala` | Todo `font-size` de `lista.css` se multiplica por ella |

## Campo y carátula (v7)

`src/diseno/caratula.css` y `src/caratula.js`. Tokens: `--campo`, `--campo-vivo`, `--campo-tinta`, `--campo-otra`, `--campo-ancho` y `--hoja`. `[data-color-nino]` pone los del niño; dentro de `.nb-campo` los tokens de texto y acento pasan a blanco. `[data-viaja]` marca lo que pasa de una pantalla a la otra. Detalle en `docs/design/redesign/v7-caratula.md`.

## Apoyo a la decisión (v8)

Sección 12 en adelante de `src/diseno/caratula.css`. Diseño y reglas en [redesign/v8-apoyo-a-la-decision.md](redesign/v8-apoyo-a-la-decision.md).

| Componente | Clase | Reglas |
| --- | --- | --- |
| Propuesta | `.nb-proxima`, `.recomendacion` | Qué, por qué y tres botones iguales; nunca uno destacado. Lo técnico, plegado |
| Nota | `.nb-nota` | Texto editable, lo que falta y copiar. No se guarda |
| Pregunta | `.nb-pregunta` | El título es una pregunta; la respuesta se abre en su lugar y separa lo registrado de lo que se lee |
| Tira de ensayos | `.nb-tira` | Una marca por ensayo; partida si fue otra respuesta. Neutra cuando R16 oculta los indicadores |
| Lo que se abre | `details.nb-abre` | Lo que se consulta de vez en cuando, en una lista |

## Reglas

- Ningún estado se comunica solo con color. Todo objetivo táctil mide 44 px o más.
- Una sola acción principal por bloque.
- La pantalla del niño no usa nada de esta capa: sigue neutra, sin marca, sin movimiento (`.proto-nino` y la del motor de ensayos).
- Iconos: SVG con trazo de 1.75 px, `currentColor`, siempre decorativos; nunca emojis.

## Estado de las pantallas

Todas las pantallas del adulto usan Sinapsis desde la fase 3: Inicio, Panel, Niños, Sesiones, Actividades (antes Galería), Biblioteca, Modelos, Ajustes, Plan de aprendizaje y los prototipos de ACT-18 y ACT-19. La pantalla del niño queda fuera a propósito (regla de arriba). Detalle y capturas en `docs/design/redesign/final-report.md`.

## Una hoja por niño (v9)

`src/diseno/hoja.css`, la última hoja de estilos. Diseño y reglas en [redesign/v9-una-hoja.md](redesign/v9-una-hoja.md).

| Pieza | Dónde | Regla |
| --- | --- | --- |
| Índice de la hoja (`.nb-indice-nino`) | `src/perfil-nino.js` | Cinco partes, siempre las mismas. En vertical, una tira que se queda arriba |
| Parte (`.nb-parte`) | `src/perfil-nino.js` | Un título y lo suyo. Sin nada, dice qué hacer |
| Renglón (`filaHTML`) | `src/perfil-nino.js` | Nombre, una línea que dice qué hay y, si ayuda, un valor. Todo el renglón se toca |
| Panel (`dialog.nb-lateral`) | `src/hoja-lateral.js`, `src/lugares.js` | 44rem; `data-amplio` para gráficas y mapas. Nunca dos |
| Cambio de vista (`.nb-lateral-vistas`) | `cabeceraPanelHTML` | Solo para maneras de ver lo mismo |
| Buscador (`dialog.nb-buscador`) | `src/buscador.js` | Enter abre el primero |
| Niños de lado (`[data-cuantos='muchos']`) | `src/arrastre-ninos.js` | Desplazamiento del navegador con ajuste; además botones, teclado y lista |
| Lista de Ajustes | `filasAjustes` | Cada renglón dice su estado; lo que no se sabe no se dice |

Movimiento: el panel entra en 280 ms y sale en 200 ms; el buscador, 240 ms. Con movimiento reducido aparecen puestos.
