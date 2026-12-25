# Diccionario de datos de AutiPal

Generado por `node tools/diccionario.mjs` desde las tablas del README (la regla de cada columna) y los datos que produce la aplicación (el tipo). No editar a mano. Los esquemas JSON (2020-12) están en [`esquemas/`](esquemas/); `test/formato-abierto.test.js` valida contra ellos los archivos que exporta la aplicación.

Convenciones: los tiempos van en milisegundos desde el inicio de la página (`performance.now()`), redondeados a 0.1 ms; las fechas, en ISO 8601 (UTC). En los CSV, un objeto o una lista va como JSON en su celda y un valor vacío queda vacío. Ninguna columna identifica al niño (RNF-07): `codigo_nino` es un código seudónimo aleatorio de 128 bits.

## Registro por ensayo (registro-*.csv o .json; ensayos de los lotes)

| Columna | Tipo (además de vacío) | Unidad | Regla |
| --- | --- | --- | --- |
| `sesion_id` | string |  | Identificador aleatorio de la sesión. Empieza con `S-` (niño inscrito), `DEMO-` (demostración) o `EXP-` (modo experto). |
| `bloque` | number |  | Número de bloque en la sesión y de ensayo en el bloque. |
| `ensayo` | number |  | Número de bloque en la sesión y de ensayo en el bloque. |
| `codigo_nino` | string |  | Código seudónimo aleatorio de 128 bits (32 caracteres hexadecimales) del niño inscrito; `DEMO` en demostración y en modo experto. |
| `dispositivo` | string |  | Modelo de la tableta (de `navigator.userAgentData`, porque Chrome para Android ya no lo trae en el userAgent; «desconocido» si el navegador no lo da), userAgent y tamaño de pantalla (`src/dispositivo.js`). |
| `version_app` | string |  | Versiones y actividad. |
| `actividad` | string |  | Versiones y actividad. |
| `version_ficha` | string |  | Versiones y actividad. |
| `version_parametros` | string |  | Versión de los umbrales del motor: anticipatoria (150 ms), toque repetido (100 ms), tope del audio (5 s), tope de la decodificación (1 s), periodo de cuadro máximo (20 ms) la regla de fuera de tarea (3 MAD escaladas, mínimo 10 ensayos) y los de la referencia motora (6 a 8 apariciones, esperas de 800 a 1,500 ms, permanencia de 5 s (decisión R19), anticipatoria de 150 ms y mínimo de 5 toques válidos). Vale `0.4.0` desde la tanda 11 (la anticipatoria se decide con el tiempo corregido cuando hay latencia del dispositivo; una consigna sin inicio ni fin es fallo técnico; los cuadros perdidos se cuentan uno por uno). |
| `item` | string |  | Código del ítem, por ejemplo `ACT01-B2-05`. En ACT-07 incluye la secuencia y el ensayo: `ACT07-B2-04-07`. |
| `banda` | string |  | Banda y modalidad (`V` o `AV`). |
| `modalidad` | string |  | Banda y modalidad (`V` o `AV`). |
| `modo_fase` | string |  | En la sesión con un niño, su modo de fase: `familiarizacion`, `fase1`, `fase2`, `fase3` o `cierre` (Arquitectura 14). En los bloques sueltos de la demostración y del modo experto, `prototipo`. |
| `tema_imagenes` | string |  | Tema de imágenes de la sesión (H2.7; `fichas/temas.json`). Por ahora solo existe `general`, el banco sin cambios; también en los bloques sueltos. |
| `n_opciones` | number |  | Número de opciones. |
| `disposicion` | string |  | Filas x columnas de las opciones: `1x2`, `1x3`, `1x4` o `2x2`. |
| `pos_correcta` | number |  | Posición de la opción correcta. |
| `pos_distractores` | array |  | Lista JSON de `{id, pos}`: qué distractor quedó en qué posición. |
| `t_consigna_inicio` | number | ms | Cuadro en que aparece la consigna y fin de ese estado. |
| `t_consigna_fin` | number | ms | Cuadro en que aparece la consigna y fin de ese estado. |
| `t_audio_inicio` | number | ms | Inicio programado del audio y su evento de fin. Las columnas de audio (de `t_audio_inicio` a `audio_fin_por_tope`) quedan vacías en modalidad V. |
| `t_audio_fin` | number | ms | Inicio programado del audio y su evento de fin. Las columnas de audio (de `t_audio_inicio` a `audio_fin_por_tope`) quedan vacías en modalidad V. |
| `audio_fuente` | string |  | `archivo`, `sintesis` (voz del navegador, de inicio impreciso) o `ninguna`. |
| `audio_latencia_ms` | number | ms | Latencia de salida de audio del dispositivo, si el navegador la informa. |
| `audio_fin_por_tope` | boolean |  | `true` si el evento de fin del audio no llegó en 5 s. En ese caso `t_audio_fin` queda vacío. Vacío en V y si el audio no arrancó. |
| `t_opciones_insercion` | number | ms | Inserción de las opciones y cuadro en que aparecen en pantalla. |
| `t_opciones` | number | ms | Inserción de las opciones y cuadro en que aparecen en pantalla. |
| `decodificacion_ok` | boolean |  | `true` si las imágenes de las opciones se decodificaron durante la consigna; `false` si fallaron o no terminaron en 1 s después de la consigna (las opciones aparecen de todos modos). Vacío en ACT-07, que no usa imágenes. |
| `t_toque` | number | ms | `event.timeStamp` del primer `pointerdown` sobre una opción. |
| `t_retro_inicio` | number | ms | Retroalimentación. |
| `t_retro_fin` | number | ms | Retroalimentación. |
| `opcion_elegida` | number |  | Posición tocada; si fue la correcta; si no hubo respuesta en 10 s. |
| `opcion_elegida_id` | string |  | Identificador de la opción tocada, por ejemplo `gato-1` o, en ACT-07, `barco-amarillo`. |
| `acierto` | boolean |  | Posición tocada; si fue la correcta; si no hubo respuesta en 10 s. |
| `omision` | boolean |  | Posición tocada; si fue la correcta; si no hubo respuesta en 10 s. |
| `toques_fuera` | array |  | Lista JSON de `{t, x, y}` de los toques fuera de las opciones. |
| `toques_repetidos` | number |  | Toques sobre una opción ignorados por llegar a menos de 100 ms de la respuesta, incluido el segundo dedo en un toque multitáctil. |
| `perdida_foco` | boolean |  | `true` si la página se ocultó o perdió el foco durante el ensayo. |
| `cuadros_perdidos` | number |  | Cuadros que debieron dibujarse y no se dibujaron (un intervalo de k periodos cuenta k − 1, cuando pasa de 1.5 periodos), y total de cuadros esperados en el ensayo. Desde la tanda 11; antes, cada pausa contaba como un solo cuadro perdido. |
| `cuadros_total` | number |  | Cuadros que debieron dibujarse y no se dibujaron (un intervalo de k periodos cuenta k − 1, cuando pasa de 1.5 periodos), y total de cuadros esperados en el ensayo. Desde la tanda 11; antes, cada pausa contaba como un solo cuadro perdido. |
| `periodo_cuadro_ms` | number | ms | Mediana de los intervalos entre cuadros (`requestAnimationFrame`) durante el ensayo: unos 16.7 ms a 60 Hz y 33.3 ms a 30 Hz. |
| `interrumpido` | boolean |  | `true` si el terapeuta pausó durante el ensayo. Ese ensayo no se repite. |
| `fallo_tecnico` | boolean |  | `true` si el audio de la consigna AV no arrancó o falló, o si el navegador nunca confirmó que empezó a sonar y tampoco avisó el fin (llegó al tope de 5 s: no se sabe si el niño oyó la consigna). En las actividades que requieren la voz grabada (ACT-15), también si la consigna sonó con la voz del navegador (`audio_fuente = sintesis`): ese ensayo nunca queda como válido. |
| `tr_bruto_ms` | number | ms | `t_toque − t_opciones`. |
| `latencia_dispositivo_ms` | vacío en la muestra | ms | Latencia del toque a la pantalla del modelo de la tableta: la media de `config/latencias.json` (prueba `#latencia` con montaje externo; Arquitectura 5.3 y 13.2). Vacía si el modelo no está medido, no se admitió (desviación estándar de más de 8 ms, RNF-02) o se midió con otra versión mayor de Android. |
| `tr_corregido_ms` | vacío en la muestra | ms | `tr_bruto_ms − latencia_dispositivo_ms`. Vacío si no hay latencia. |
| `anticipatoria` | boolean |  | `true` si el tiempo de respuesta es menor de 150 ms: `tr_corregido_ms` si hay latencia del dispositivo y, si no, `tr_bruto_ms` (Modelo 3.3; Arquitectura 5.2). |
| `fuera_de_tarea` | boolean |  | `true` si ln(RT) está a más de 3 MAD de la mediana, según el Modelo matemático (3.2 y 3.3). Detalles abajo. |
| `fuera_de_tarea_provisional` | boolean |  | `false` si `fuera_de_tarea` se calculó al cerrar la sesión; `true` si la sesión seguía abierta al exportar. |
| `peso_calidad` | number |  | Foco (0 o 1) × proporción de cuadros a tiempo × técnico (0 si hubo fallo técnico). Desde la decisión P6 (parámetros 0.5.0) la respuesta anticipatoria no lo reduce: ya sale de las latencias y cuenta en A4. |
| `t_muestra_fin` | vacío en la muestra | ms | Solo ACT-09: cuadro en que la muestra ya no se ve. La quita el motor, no la pantalla: en cada cuadro (`requestAnimationFrame`) mira si el siguiente llega a `t_consigna_inicio` + 2 s, con medio cuadro de margen; en ese cuadro la quita y guarda el timestamp del cuadro siguiente, como `t_opciones`. La pausa en blanco real es `t_opciones − t_muestra_fin`. Vacía en las demás actividades y si se pausó mientras se veía la muestra. Va al final para que las columnas anteriores no cambien de lugar. |
| `mitad_fase2` | string |  | Solo en la fase 2, en ACT-02: la mitad de conceptos del ítem (`A` o `B`). En las sesiones 1 a 6 la mitad A va en V y la B en AV; en las 7 a 12, al revés. Vacía en lo demás. |
| `sonda` | boolean |  | `true` si el ensayo es una sonda de generalización (Catálogo 7.3): la opción correcta es el ejemplar reservado de un concepto dominado y la retroalimentación no señala ninguna opción. Su `item` es el del ítem de práctica con `-S3` al final. |
| `reaparicion` | vacío en la muestra |  | 1, 3 o 7 si el ensayo es una reaparición de la presentación distribuida (Catálogo 7.2): ese concepto alcanzó el dominio hace ese número de sesiones. Vacía en lo demás. |
| `apoyo` | vacío en la muestra |  | Nivel de apoyo del ensayo (`ninguno`, `gestual`, `verbal` o `fisico`) si el terapeuta lo marcó con el apoyo por ensayo (modo clínico, tanda 11); vacía si no se marcó y siempre vacía en modo de estudio. |

## Sesiones (sesiones-*.csv o .json; sesiones de los lotes)

| Columna | Tipo (además de vacío) | Unidad | Regla |
| --- | --- | --- | --- |
| `sesion_id` | string |  | Como en el registro por ensayo. |
| `codigo_nino` | string |  | Como en el registro por ensayo. |
| `dispositivo` | string |  | Como en el registro por ensayo. |
| `inicio` | string |  | Fecha y hora en ISO 8601, en UTC y con «Z» (por ejemplo, `2026-10-30T02:30:04.785Z`), del inicio del primer bloque y del fin del último. Solo identifican la sesión; las duraciones se miden con `performance.now()`. |
| `fin` | vacío en la muestra |  | Fecha y hora en ISO 8601, en UTC y con «Z» (por ejemplo, `2026-10-30T02:30:04.785Z`), del inicio del primer bloque y del fin del último. Solo identifican la sesión; las duraciones se miden con `performance.now()`. |
| `ensayos` | number |  | Ensayos registrados en la sesión, incluidos los interrumpidos. |
| `pausas` | array |  | Lista JSON de `{bloque, ensayo, duracion_ms}`: en qué ensayo se pausó y cuánto duró la pausa. `bloque` 0 es la referencia motora, y entonces `ensayo` es el número de aparición del objetivo. |
| `terminada_antes` | boolean |  | `true` si el adulto terminó un bloque o la sesión desde el menú del terapeuta. |
| `motivo_terminacion` | vacío en la muestra |  | Motivo elegido al terminar el bloque o la sesión: «Desregulación o malestar del niño», «Cansancio o falta de interés», «Petición del niño o de la familia», «Fallo técnico», «Decisión clínica» u «Otro». |
| `nota_terminacion` | vacío en la muestra |  | Nota opcional de hasta 80 caracteres, sin nombres ni datos personales. |
| `nivel_apoyo` | array |  | Lista JSON de `{bloque, nivel}`. El adulto lo elige en el resumen de cada bloque (en la sesión con un niño, en la pantalla de registros): `ninguno`, `verbal`, `gestual` o `físico`. |
| `frecuencia_hz` | vacío en la muestra | Hz | Frecuencia de la pantalla: 1000 / mediana de `periodo_cuadro_ms` de la sesión, redondeada. |
| `proporcion_periodo_lento` | vacío en la muestra |  | Proporción de ensayos con `periodo_cuadro_ms` mayor de 20 ms. |
| `advertencia_frecuencia` | vacío en la muestra |  | `true` si el adulto continuó después del aviso de frecuencia baja. |
| `referencia_motora_ms` | vacío en la muestra | ms | Mediana, en ms, del tiempo del toque al objetivo desde el cuadro en que aparece, con los toques válidos. Es bruta (no se le resta la latencia del dispositivo) y se reporta junto a la latencia de las actividades sin restarse. Vacía si hubo menos de 5 toques válidos («no disponible»), en el modo experto o si la sesión se terminó durante la referencia. |
| `referencia_motora_n` | vacío en la muestra |  | Toques válidos: con tiempo, sin anticipar y sin pausa. El mínimo para tener referencia es 5. |
| `referencia_motora_anticipados` | vacío en la muestra |  | Toques de menos de 150 ms desde la aparición (mismo umbral de respuesta anticipatoria del Modelo matemático 3.3). Se registran y se cuentan aparte; no entran en la mediana ni en el mínimo. |
| `referencia_motora_toques` | vacío en la muestra |  | Lista JSON de las 6 a 8 apariciones: `aparicion`, `pos` (celda, por filas), `tr_ms` (vacío si no hubo toque), `x`, `y` (del toque), `anticipatorio`, `omision`, `interrumpida` (pausa) y `fuera`, los toques fuera del objetivo, con `t_ms` respecto de la aparición (o del inicio de la espera si `antes` es verdadero), `x` e `y`. |
| `modo_fase` | string |  | Modo de fase de la sesión con un niño (el de su padrón). Vacío en los bloques sueltos de la demostración y del modo experto. |
| `fase2_version` | string |  | Solo en la fase 2: `protocolo` (dos bloques de 15, uno por modalidad) o `catalogo` (un bloque de 30 con V y AV mezclados), según la ficha de ACT-02. |
| `fase2_sesion` | number |  | Solo en la fase 2: número de la sesión de fase 2 del niño (1 a 12), contado con las sesiones anteriores de este dispositivo. |
| `fase2_bloque` | number |  | Solo en la fase 2: bloque del análisis, 1 (sesiones 1 a 6) o 2 (7 a 12). |
| `fase2_primera` | string |  | Solo en la fase 2: modalidad que abrió la sesión, sorteada sin que una abra más de 2 sesiones seguidas. |
| `plan_sesion` | array |  | Lista JSON de los bloques planeados, en orden: `actividad`, `banda`, `modalidad` (`V`, `AV` o `mixta`), `ensayos` y, en la fase 2, `mitad` o `mitades`. |
| `pasos_sesion` | vacío en la muestra |  | Lista JSON de los pasos de la sesión con un niño, en orden: `paso` (`rutina-inicio`, `referencia`, `bloque`, `transicion` o `rutina-cierre`), `inicio_ms` y `fin_ms` desde el inicio de la sesión y, según el paso, `bloque`, `actividad`, `modalidad` o `siguiente`. |
| `ordenes_terapeuta` | array |  | Lista JSON de las órdenes del menú del terapeuta: `hora` (ISO 8601, solo para identificarla), `ms` desde el inicio de la sesión, `accion` (`pausar`, `reanudar`, `terminar_bloque`, `terminar_sesion`, `fijar_banda`, `desactivar_adaptacion`, `reactivar_adaptacion`, `anular_cambio_banda` o `episodio_desregulacion`), `detalle` (el motivo, o el cambio de banda `{actividad, de, a}`), `bloqueada` (el invariante que la bloqueó, por ejemplo `INV-7`, o vacío), y el estado en ese momento: `bloque` (0 en la referencia; vacío en las rutinas), `ensayo`, `modo`, `banda` y `adaptacion`. Para reproducir la sesión (H6.4): `propuestas_previas` (decisiones de la regla que había), `ensayos_validos` (de la actividad en la sesión) y `actividad`. |
| `limite_15_min` | vacío en la muestra | min | `true` si la sesión llegó a los 15 minutos de uso (INV-8). |
| `bloques_omitidos` | vacío en la muestra |  | Lista JSON de los bloques planeados que no se hicieron, con `actividad`, `modalidad` y `motivo`: `limite_15_min` o `sesion_terminada` (desde el menú). |
| `duracion_uso_ms` | number | ms | Tiempo de uso de la sesión con un niño, de la rutina de inicio al fin de la rutina de cierre. |
| `participacion` | vacío en la muestra |  | Participación según la PRPS adaptada, de 1 a 6 (H2.6; decisión R9). Vacía hasta registrarla. |
| `episodios_confirmados` | vacío en la muestra |  | Lista JSON de los episodios marcados con el menú: `hora`, `ms`, `bloque`, `ensayo` y `confirmado` (`true` si el terapeuta lo confirmó al cerrar). |
| `episodios_no_marcados` | vacío en la muestra |  | Episodios de desregulación que el terapeuta no marcó durante la sesión (0 o más). |
| `eventos_adversos` | vacío en la muestra |  | Lista JSON de eventos: `hora` (HH:MM), `descripcion` (hasta 120 caracteres, sin datos personales), `actividad` (o `fuera` si ocurrió en las 24 horas siguientes), `banda`, `duracion_min`, `medidas`, `gravedad` (`leve`, `moderado` o `grave`) y `relacion` (`no_relacionado`, `improbable`, `posible` o `probable`). |
| `consulto_panel` | vacío en la muestra |  | Solo en la fase 3: `true` o `false`. |
| `decision_informada` | vacío en la muestra |  | Solo en la fase 3: `true` si la información del panel contribuyó a alguna decisión. |
| `tipo_decision` | vacío en la muestra |  | Solo en la fase 3 y con decisión: `ajustar el objetivo`, `cambiar el material`, `cambiar el nivel de apoyo`, `cambiar la duración de la actividad`, `comentar con la familia` u `otra`. |
| `registros_completos` | vacío en la muestra |  | En la sesión con un niño: `false` desde que empieza hasta que se guardan los registros completos; `true` después. Vacío en las demostraciones y el modo experto. |
| `registros_hora` | vacío en la muestra |  | Fecha y hora (ISO 8601) del último guardado de los registros, completos o no. |
| `tema_imagenes` | string |  | Tema de imágenes elegido para la sesión con un niño (el mismo de cada ensayo). |
| `banda_inicial_fase1` | vacío en la muestra |  | Solo en la familiarización: objeto JSON `{actividad: banda}` con la banda inicial de la fase 1 que el terapeuta confirmó o eligió al cerrar (por ejemplo, `{"ACT-02":"B2","ACT-07":"B1"}`). La misma banda queda en el padrón del niño. |
| `version_indicadores` | string |  | Versión de los indicadores con que se calcula la sesión (`VERSION_INDICADORES`, Arquitectura 6.2). |
| `adaptacion_propuestas` | array |  | Solo en los modos adaptativos (fase 3): lista JSON de propuestas de la regla de adaptación, una por ventana de 10 ensayos válidos (y una sin ventana por una orden de malestar al final del bloque): `bloque`, `actividad`, `ventana`, `ensayos` (primero y último), `precision`, `omisiones`, `prematuras`, `senal` (`omisiones`, `prematuras`, `terapeuta` o vacío), `criterio_senal`, `accion` (`subir`, `mantener`, `bajar` o `pausa_y_bajar`), `motivo`, `regla`, `banda_actual`, `banda_propuesta`, `ejecutada` (`true` si la envolvente la ejecutó; `false` si la bloqueó o no había banda a la cual moverse), `invariante` (el que la bloqueó, o vacío), `motivo_no_ejecutada`, `pausa_ofrecida`, `banda_resultante`, `ensayos_validos` (de la actividad en la sesión), `uso_ms` (tiempo de uso de la sesión, para INV-8), `adaptacion_activa` y `version_regla`. |
| `escalera_familiarizacion` | array |  | Solo en la familiarización: lista JSON de las bandas de la escalera, en orden: `actividad`, `banda`, `ensayos`, `aciertos` y `aprobada` (decisión R6). |
| `banda_inicial_propuesta` | object |  | La banda inicial de la fase 1 que propuso la plataforma por actividad: la última aprobada, o B1. |
| `banda_inicial_cambios` | vacío en la muestra |  | Lista JSON de los cambios del terapeuta a la propuesta: `actividad`, `propuesta`, `elegida` y `motivo`. Vacía si confirmó todas. |
| `ensayos_inclusion` | number |  | Solo en la familiarización: ensayos con respuesta, acertados o no y sin los interrumpidos, de toda la sesión (ACT-01, ACT-02 y ACT-07 juntas; decisión R6b). |
| `aviso_inclusion` | boolean |  | `true` si `ensayos_inclusion` es menor de 10 (criterio de inclusión, Protocolo 4.2, criterio 4; se decide al cerrar la sesión). |
| `huella_parametros` | string |  | Huella SHA-256 (hexadecimal) de los parámetros de la regla de adaptación y de la envolvente cargados al iniciar la sesión con un niño (INV-6; H4.5). |
| `envolvente_bloqueos` | number |  | Acciones automáticas que la envolvente bloqueó en la sesión. |
| `aviso_bloqueos` | boolean |  | `true` desde el tercer bloqueo: el panel avisa al terapeuta (Arquitectura 7.4). |
| `alerta_temprana` | array |  | Solo observación (H4.4; decisión R13; INV-9): lista JSON por actividad con `residuos`, `ventana`, `ventanas`, `tau_rho`, `tau_v`, `c_rho`, `c_v`, `cuantil`, `senal`, `sensibilidad` (lo mismo con ventanas de 1/4 y 3/4), `tres_errores_seguidos` (`senal`, `ensayo`, `bloque`), `version` y `solo_observacion`. Nunca se muestra ni se usa. |
| `marcas_observacion` | vacío en la muestra |  | Marcas del panel (H5.5): lista JSON de `actividad`, `indicador`, `coincide` (`true` o `false`), `comentario` y `hora`. Solo datos: no cambian parámetros ni indicadores. |
| `autoprueba` | vacío en la muestra |  | Resultado de la autoprueba de la tableta vigente al iniciar la sesión (tanda 13): `apta`, `motivos`, `fecha` y `version`; desde la v5, también `detalle` (periodo de la pantalla, cuadros perdidos, resolución del reloj y retraso del audio), `calibracion` (px por cm y fecha) y `banco` (versión del banco de ítems), para el certificado de medición. Con `apta` = `false`, la sesión no tiene indicadores de tiempo (A2, A3, A6 y A7). Vacía en las sesiones anteriores a la tanda 13. |
| `persona` | vacío en la muestra |  | Identificador de la persona que abrió la tableta con su PIN (tanda 13). Su nombre y su rol están solo en la tableta; la auditoría registra el mismo identificador en cada entrada. |
| `cambio_tableta` | vacío en la muestra |  | `true` si la sesión anterior del mismo niño fue en otra tableta (otro modelo o pantalla). El panel no compara sus tiempos con una línea base medida en otra tableta. |
| `apoyo_segundo_observador` | vacío en la muestra |  | Modo clínico: nivel de apoyo que anotó un segundo observador, lista JSON de `bloque`, `ensayo` y `nivel`. El del terapeuta va en la columna `apoyo` del registro. |

## Indicadores (indicadores-*.csv)

| Columna | Tipo (además de vacío) | Unidad | Regla |
| --- | --- | --- | --- |
| `sesion_id` | string |  | La sesión. |
| `codigo_nino` | string |  | La sesión. |
| `modo_fase` | string |  | La sesión. |
| `actividad` | string |  | La actividad; vacía en A11 y A12, que son de la sesión. |
| `indicador` | string |  | `A1` a `A12` y su nombre. |
| `nombre` | string |  | `A1` a `A12` y su nombre. |
| `valor` | number |  | Valor, intervalo de 95 % y número de datos con que se calculó (ensayos, válidos, errores, oportunidades, actividades o sesiones, según el indicador). Valor e intervalo vacíos si no está disponible. A9 no tiene intervalo. |
| `ic_inferior` | number |  | Valor, intervalo de 95 % y número de datos con que se calculó (ensayos, válidos, errores, oportunidades, actividades o sesiones, según el indicador). Valor e intervalo vacíos si no está disponible. A9 no tiene intervalo. |
| `ic_superior` | number |  | Valor, intervalo de 95 % y número de datos con que se calculó (ensayos, válidos, errores, oportunidades, actividades o sesiones, según el indicador). Valor e intervalo vacíos si no está disponible. A9 no tiene intervalo. |
| `n` | number |  | Valor, intervalo de 95 % y número de datos con que se calculó (ensayos, válidos, errores, oportunidades, actividades o sesiones, según el indicador). Valor e intervalo vacíos si no está disponible. A9 no tiene intervalo. |
| `disponible` | boolean |  | Si cumple el mínimo de datos y la calidad de 0.80; si no, por qué. |
| `motivo` | string |  | Si cumple el mínimo de datos y la calidad de 0.80; si no, por qué. |
| `calidad_sesion` | number |  | Media de `peso_calidad` de la sesión, sin los ensayos pausados. |
| `version_definicion` | string |  | Versión de la definición del indicador y del conjunto (Arquitectura 6.2). |
| `version_indicadores` | string |  | Versión de la definición del indicador y del conjunto (Arquitectura 6.2). |
| `detalle` | object |  | JSON con datos de apoyo: aciertos y azar (A1), minutos (A6), aciertos tras error y tras acierto (A7), unidades dominadas en la sesión y en total, θ* y confianza (A9), etc. |
| `ambito` | string |  | `sesion` para A1 a A10; `fase` para A11 y A12, que son un resumen de la fase y no entran en la detección de cambios por sesión (decisión R8). |

## Lote (lote-autipal-*.json, antes de cifrar)

El archivo que sale de la tableta es un sobre cifrado (ECDH P-256, HKDF-SHA-256 y AES-GCM de 256 bits; `src/transporte/cripto.js`). Dentro va este objeto:

| Campo | Tipo | Unidad | Regla |
| --- | --- | --- | --- |
| `formato` | string | | Siempre «nbm-lote». |
| `version` | string | | Versión del formato del lote (1.0.0). |
| `lote_id` | string | | Identificador del lote: el de la tableta, un guion y el número. |
| `dispositivo` | string | | Identificador aleatorio de la tableta (32 caracteres hexadecimales); no es el modelo. |
| `numero` | number | | Número del lote en la tableta; crece de uno en uno. |
| `creado` | string | | Fecha y hora de creación (ISO 8601, UTC). |
| `version_app` | string o null | | Versión de la aplicación. |
| `commit` | string o null | | Commit publicado, si se conoce. |
| `huella_auditoria` | string | | SHA-256 del último eslabón de la cadena de auditoría (copia de la huella, Arquitectura 10.1). |
| `registros` | array | | Registros: cada uno con `id` (`E:<sesion_id>:<n>`, `S:<sesion_id>` o `A:<n>:<huella>`), `tipo` (ensayo, sesión o auditoría), `version` del registro, `suma` SHA-256 y `datos` (la fila, con las columnas de este diccionario). |
| `suma` | string | | SHA-256 del lote sin este campo. |
