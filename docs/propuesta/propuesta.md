# Propuesta de la etapa 2: AutiPal como recorrido guiado

**Estado:** **aprobada por Luis el 15 de diciembre de 2026**, con estas decisiones de la sección 0:
- Concepto A.
- En el estudio, la familia solo ve participación.
- El perfil de familia vive en la tableta de la clínica.
- Se usa Atkinson Hyperlegible.
- Los lotes van en orden.

Se implementa por lotes (sección E). Luis pidió además más modelos que robustezcan cada decisión y propuestas para distinguir a AutiPal: están en `innovacion.md`, y los lotes L10 a L13 se agregaron a la sección E.
**Rama:** `revision-especialistas`. **Fecha:** 15 de diciembre de 2026.
**Archivos de esta propuesta:**

| Archivo | Qué contiene |
| --- | --- |
| `propuesta.md` (este) | Arquitectura y flujo (A), dirección visual (B), restricciones (C), resumen de modelos (D) y plan por lotes (E) |
| `modelos-auditoria.md` | Auditoría de los 27 componentes y el plan para conectar más modelos (D completo) |
| `conceptos.html` | Tablero con los tres conceptos visuales, en claro y en oscuro. Se abre sin conexión |
| `capturas/` | Capturas del tablero: escritorio, tableta y cada concepto |
| `diagramas/` | Diagramas Mermaid (`.mmd`) y su versión dibujada (`.svg`) |

## 0. Decisiones que necesito de ti

1. **Concepto visual:** A «Sereno», B «Instrumento», C «Ruta» o una mezcla. Recomiendo A como base, con la ruta gruesa de C en el perfil del niño y las cifras monoespaciadas de B en la vista de especialistas (sección B.1).
2. **Perfil de familia en el modo de estudio.** El Protocolo (R16) limita lo que ve el terapeuta fuera de la fase 3. Propongo que, en el estudio, la familia solo vea **participación** (fechas y duración de las sesiones) y nada de desempeño. Hay que confirmarlo con el comité de ética.
3. **Dónde entra la familia.** Sin servidor, el perfil de familia vive en la misma tableta de la clínica: la familia lo consulta en la tableta, normalmente con el terapeuta presente. Un acceso desde el teléfono de la familia necesitaría sincronización y queda fuera de esta propuesta.
4. **Fuente Atkinson Hyperlegible** (solo para el concepto A): agrega unos 35 KB, el 0,8 % de la primera carga actual. ¿Se agrega?
5. **Orden de los lotes** (sección E): propongo empezar por los tokens y los perfiles, y dejar la animación para el final.

## 0.1 Bases clínicas y normativas

Cada restricción de diseño de esta propuesta se apoya en una de estas fuentes. Las de artículos se tomaron de PubMed y sus DOI están verificados. Las del proyecto son documentos aprobados del propio Neuro-BlueMinds.

| Fuente | Qué dice | Qué implica para el diseño |
| --- | --- | --- |
| Robertson y Baron-Cohen (2017), *Nat Rev Neurosci* 18:671-684, [doi:10.1038/nrn.2017.112](https://doi.org/10.1038/nrn.2017.112) | Las diferencias sensoriales son parte central del autismo (criterio diagnóstico desde el DSM-5), con hiper- e hiporreactividad que varían mucho entre personas | Estimulación baja por omisión, y ajustes individuales de contraste, sonido y movimiento. Ningún estilo es «el adecuado para el autismo» |
| Remington et al. (2009), *Psychol Sci* 20:1388-1393, [doi:10.1111/j.1467-9280.2009.02454.x](https://doi.org/10.1111/j.1467-9280.2009.02454.x) | Los adultos autistas necesitaron más carga perceptiva para dejar de procesar distractores irrelevantes (mayor capacidad perceptiva) | Lo que rodea al estímulo sí se procesa: en la pantalla del niño no puede haber nada alrededor. En las del adulto, un elemento focal por vista |
| Tillmann y Swettenham (2017), *Neuropsychology* 31:181-190, [doi:10.1037/neu0000329](https://doi.org/10.1037/neu0000329) | La mayor capacidad perceptiva también opera entre modalidades: los adolescentes autistas siguieron detectando sonidos con carga visual alta | Ningún sonido de fondo ni automático mientras hay una tarea visual |
| Liu et al. (2022), metaanálisis, *Autism* 26:33-50, [doi:10.1177/13623613211045029](https://doi.org/10.1177/13623613211045029) | Alrededor de 1 de cada 10 personas autistas tiene epilepsia; la prevalencia es mayor en preescolares y con discapacidad intelectual | Cero destellos, por debajo del límite de WCAG 2.3.1. No hay datos de fotosensibilidad específica en esta población: se aplica el criterio más estricto por prudencia |
| Hume et al. (2021), *J Autism Dev Disord* 51:4013-4032, [doi:10.1007/s10803-020-04844-2](https://doi.org/10.1007/s10803-020-04844-2) | Lista 28 prácticas basadas en evidencia, entre ellas los apoyos visuales, el apoyo y su desvanecimiento (*prompting*) y la instrucción asistida por tecnología | Justifica los apoyos visuales en la experiencia del niño y el registro del apoyo ensayo por ensayo. No convierte a AutiPal en intervención: sigue siendo una herramienta de medición |
| Stokes y Baer (1977), *J Appl Behav Anal* 10:349-367, [doi:10.1901/jaba.1977.10-349](https://doi.org/10.1901/jaba.1977.10-349) | La generalización no ocurre sola: hay que programarla y comprobarla | La evolución separa siempre el dominio en la tarea de la generalización observada |
| Documento Maestro, 49.2 | Interpretación intrasujeto, nunca contra otros niños; la regulación precede al aprendizaje | Ninguna vista compara niños. La familia ve a su niño respecto de sí mismo |
| Pendientes clínicos R15 y R17 | Frases neutrales y simétricas («por arriba» o «por abajo» de su variación habitual), sin calificar de progreso o retroceso; dentro de la banda, «dentro de su variación habitual» | Las gráficas, la lectura en lenguaje claro y el resumen para familias usan solo esas frases |
| Pendientes clínicos R16 | En el estudio manda la tabla de funciones del Protocolo | El perfil de familia en el estudio queda sujeto al Protocolo (decisión 2) |
| Resumen de evidencia sobre fiabilidad test-retest en tableta (documento del proyecto «Bottom line») | La evidencia directa es limitada; los ICC van de 0,28 a 0,88 | Toda cifra se muestra con su n y su incertidumbre. El cambio fiable (MOD-09) espera la fiabilidad del piloto |
| Resumen sobre actividades de calma en pantalla (documento del proyecto) | Evidencia preliminar y débil de que las actividades de respiración o calma en pantalla reduzcan el malestar | La pausa guiada (ACT-17) se presenta como pausa, nunca como intervención que calma |
| WCAG 2.2 (W3C) | 1.4.3 contraste de 4,5:1; 1.4.11 contraste de 3:1 en controles; 2.3.1 tres destellos; 2.3.3 animación por interacción; 2.5.5 objetivos de 44 px; 2.4.7 foco visible; 1.4.4 y 1.4.10 texto al 200 % sin romper el diseño | Criterios de aceptación automáticos en cada lote (sección C) |

**Pendiente de leer antes del lote 1:** la guía GAIA de accesibilidad web para personas autistas (Britto y Pizzolato, UFSCar). Es una guía de práctica, no un ensayo. No se usa como respaldo en esta propuesta hasta leerla completa.

---

## A. Arquitectura y flujo

### A.1 Cómo se conectan las partes

El diagrama está en `diagramas/arquitectura.mmd` y dibujado en `diagramas/arquitectura.svg`.

```mermaid
flowchart LR
  subgraph Entrada["Entrada"]
    P0["Elegir perfil<br/>Terapeuta · Familia"]
    PIN["PIN de la persona<br/>(almacén cifrado)"]
  end
  subgraph Terapeuta["Espacio del terapeuta"]
    I["Inicio<br/>rutas de cada niño"]
    N["Niños<br/>inscripción y consentimiento"]
    PL["Plan<br/>objetivos y actividades"]
    NS["Nueva sesión<br/>niño · objetivo · actividad · banda"]
    S["Sesiones<br/>registro y revisión"]
    EV["Evolución<br/>indicadores · mapa · red"]
    ACT["Actividades<br/>biblioteca y variantes"]
    MOD["Modelos<br/>catálogo y modelos del niño"]
  end
  subgraph Nino["Pantalla del niño"]
    G{"Compuerta<br/>calibración · tableta ≥ 7″ · modo"}
    E["Motor de actividades<br/>ensayos con tiempo por cuadro"]
  end
  subgraph Datos["Datos locales cifrados"]
    R[("Registro de ensayos<br/>y sesiones")]
    AU[("Auditoría")]
  end
  subgraph Inteligencia["Motor adaptativo (fuera del modo de estudio)"]
    M1["Nivel 1 · reglas<br/>R1–R11"]
    M2["Nivel 2 · modelos<br/>8 respaldan · 10 describen"]
    REC["Recomendaciones<br/>el profesional acepta, modifica o rechaza"]
  end
  subgraph Familia["Espacio de la familia"]
    F["Avance · registro · desempeño<br/>en lenguaje sencillo, de su niño"]
    F20["ACT-20 · Lo uso en mi día<br/>observación de la familia"]
  end
  IA["Asistente IA (opcional)<br/>servidor intermediario, apagado por defecto"]

  P0 --> PIN
  PIN -->|terapeuta| I
  PIN -->|familia| F
  I --> N --> PL --> NS --> G
  G -->|apta| E --> R
  G -->|no apta| NS
  R --> S --> EV
  R --> M2
  M1 --> REC
  M2 --> REC
  REC --> PL
  EV --> MOD
  ACT --> PL
  R --> F
  F20 --> R
  REC -.->|borrador revisado| IA
  N --> AU
  S --> AU
  REC --> AU
```

Tres cosas no cambian:
- La compuerta de calibración y de tamaño de pantalla (DISP-07 y DISP-08) sigue entre la nueva sesión y la pantalla del niño.
- El motor adaptativo sigue apagado en el modo de estudio (R1).
- La IA sigue fuera del camino de los datos: solo redacta borradores que el profesional revisa.

### A.2 El flujo principal en ocho pasos

El diagrama está en `diagramas/flujo.mmd`.

| Paso | Pantalla | Quién | Qué queda registrado | Compuerta o regla |
| --- | --- | --- | --- | --- |
| 1. Inscribir al niño | Niños | Terapeuta (modo clínico) o configuración firmada (estudio) | Código seudónimo, consentimiento y fecha | Sin consentimiento vigente no se planean sesiones (R2) |
| 2. Plan de aprendizaje | Niño › Plan | Terapeuta | De 1 a 3 objetivos, con su contexto, aprobados por el profesional | El motor sugiere; el profesional decide (REC-11) |
| 3. Asignar actividades | Niño › Plan, desde Actividades | Terapeuta | Actividad y banda inicial por objetivo | ACT-18, ACT-19 y ACT-20 siguen como prototipos bloqueados para niños reales |
| 4. Sesión | Nueva sesión → pantalla del niño | Terapeuta prepara; niño participa | Ensayos con su tiempo medido por cuadro | Compuerta DISP-07/08; modo; autoprueba |
| 5. Registro | Al terminar la sesión | Terapeuta | Apoyos, eventos y motivo de terminación | Lo que falta se marca como «falta», nunca se inventa |
| 6. Revisión | Sesiones › sesión | Terapeuta | Calidad del dato y cierre | Con calidad baja no se cambia la dificultad (R5) |
| 7. Evolución | Niño › Evolución | Terapeuta; familia en lenguaje sencillo | Nada nuevo: es lectura | Frases neutrales R15 y R17; sin comparar niños |
| 8. Modelos | Niño › Modelos | Terapeuta | Nada nuevo: es lectura | Solo los 8 componentes habilitados respaldan recomendaciones (R7) |

### A.3 Perfiles y qué ve cada uno

**Entrada.** Al abrir AutiPal aparece una sola pregunta, «¿Quién usa la tableta?», con dos opciones grandes: **Terapeuta** y **Familia**. Cada opción pide el PIN de su persona. El PIN de terapeuta es el actual. El PIN de familia es nuevo: lo genera el administrador o el terapeuta para **un solo código de niño**, con el consentimiento de la familia registrado. El rol «administrador» sigue existiendo y entra por «Terapeuta».

| Función | Terapeuta | Administrador | Familia |
| --- | --- | --- | --- |
| Ver la lista de niños | Sí | Sí | No: solo su niño |
| Inscribir niños y registrar consentimientos | Sí | Sí | No (ve su propio consentimiento) |
| Plan, objetivos y asignación de actividades | Sí | Sí | Ve los objetivos activos en lenguaje sencillo; no los cambia |
| Iniciar la pantalla del niño | Sí, con compuerta | Sí, con compuerta | No |
| Registro de sesiones | Completo | Completo | Fechas, duración, actividades hechas y si terminó antes. Sin ensayos sueltos |
| Desempeño y evolución | Gráficas completas con n e incertidumbre | Igual | Resumen en lenguaje sencillo con plantillas cerradas, respecto de su propia variación habitual |
| Recomendaciones del motor | Sí; decide | Sí | No: son para el profesional |
| Modelos | Sí | Sí | No |
| Borradores de la IA | Sí, si está activada | Sí | Solo un texto que el terapeuta revisó y decidió compartir |
| ACT-20 «Lo uso en mi día» | Registra y revisa | Igual | Registra observaciones, marcadas como «observación de la familia» |
| Ajustes del dispositivo, personas, modos y exportación | Ajustes propios | Todo | Solo tamaño de texto, contraste y movimiento |
| Modo de estudio | Lo que fija el Protocolo | Igual | Solo participación (decisión 2) |

**Lo que la familia nunca ve:** otros niños, comparaciones con otros niños, cifras sin explicación, etiquetas o niveles, predicciones, salidas de los modelos, inferencias de estado del niño y textos generados sin revisar.

**Límite técnico honesto.** En una tableta compartida, hoy la separación entre perfiles sería de interfaz y de auditoría: la persona que abre la tableta desbloquea la llave del almacén cifrado. Para que la familia no pueda descifrar los datos de otros niños ni siquiera con herramientas de desarrollador, hace falta una llave por niño. La propongo como lote aparte (L3b), porque toca el cifrado y necesita su propia revisión.

### A.4 Inicio y navegación

**Navegación del terapeuta, seis destinos:** Inicio · Niños · Nueva sesión · Sesiones · Actividades · Modelos.

| Lo que hay hoy | Dónde queda |
| --- | --- |
| Panel (`#panel`) | Dentro del niño, en la pestaña «Evolución». La ruta antigua redirige ahí |
| Biblioteca (`#biblioteca`) | Dentro de Actividades, en la pestaña «Variantes y recursos» |
| Ajustes (`#ajustes`) | En el menú de la persona, arriba a la derecha, con «Cambiar de perfil» y «Cerrar» |
| Plan y Mapa (`#aprendizaje`) | Pestañas del niño: Ruta · Plan · Evolución · Mapa · Modelos · Consentimiento |

En el teléfono (solo para el espacio del adulto, DISP-08), la barra inferior lleva cinco destinos; «Modelos» se alcanza desde cada niño.

**Inicio** tiene tres franjas, en este orden:
1. **Rutas de los niños.** Cada niño en una fila con su ruta (inscrito → plan → actividades → sesión → registro → revisión → evolución), el paso en que está y un botón con el **siguiente paso**.
2. **Pendientes.** Registros por completar, sesiones sin revisar y recomendaciones sin decidir, cada uno con su enlace.
3. **Todas las actividades.** Una franja compacta con las 20 actividades y su estado de revisión, que lleva a Actividades.

Los avisos del dispositivo (sin calibrar, autoprueba vencida) van arriba de todo, solo si existen.

### A.5 Recorrido guiado sin itinerario universal

La ruta describe **el trabajo del profesional con ese niño**, no un orden de desarrollo ni un itinerario educativo. El paso actual se calcula con reglas deterministas a partir de datos que ya existen:
- Hay objetivos activos.
- Esos objetivos tienen actividades.
- Hay sesiones y registros pendientes.
- Hay sesiones sin revisar.
- Hay suficientes sesiones para leer la evolución.

No la calcula la IA ni ningún modelo.

El «siguiente paso» siempre se puede ignorar, y la ruta nunca bloquea ir directamente a otra pantalla.

---

## B. Dirección visual y de experiencia

### B.1 Tres conceptos

Las muestras están en `conceptos.html`, con capturas en `capturas/concepto-A.png`, `concepto-B.png` y `concepto-C.png`. Los tres conceptos conservan:
- El isotipo, el logotipo y el azul 7700 C (`#16587B`) del Manual de marca.
- Las seis señales de estado de una habilidad (icono y texto, nunca solo color).
- La misma gráfica con la banda de la variación habitual.

| | A · Sereno | B · Instrumento | C · Ruta |
| --- | --- | --- | --- |
| Idea | Claridad y calma | Precisión técnica | Recorrido guiado |
| Tipografía | Atkinson Hyperlegible (OFL, Braille Institute) en todo | Noto Sans; cifras en Noto Sans Mono | Noto Sans; títulos en Noto Serif |
| Fondo claro / superficie | `#F5F7F9` / `#FFFFFF` | `#F2F4F7` / `#FFFFFF` con cuadrícula tenue | `#F6F4EF` (papel cálido) / `#FFFFFF` |
| Fondo oscuro / superficie | `#0F151A` / `#172028` | `#0A111C` / `#111B2A` | `#16181B` / `#1F2226` |
| Primario claro / oscuro | `#16587B` / `#84B3CE` | `#16587B` / `#7FB8D8` | `#16587B` / `#8FBBD3` |
| Superficies | Sombra muy suave, sin bordes | Líneas de 1 px, sin sombra | Sombra suave, radios grandes |
| Radios (tarjeta / control) | 14 / 10 px | 6 / 6 px | 20 px / redondo |
| Densidad | Media | Alta | Baja |
| Iconos | Trazo de 2 px, redondeados; SVG en línea | Igual, trazo de 1,75 px | Igual, trazo de 2 px |
| Fuerte en | Lectura de códigos (I l 1 O 0), calma, cercano a lo actual | Revisión experta, tablas, cifras alineadas | Familias, sensación de recorrido |
| Riesgo | Fuente nueva (+35 KB) | La cuadrícula y la densidad pueden cansar en tableta | El papel cálido y el serif se alejan de la estética tecnológica que buscas |

**Contraste.** Calculado con la fórmula de WCAG 2.2; el script está en la sección C.3.

| Par | A claro | A oscuro | B claro | B oscuro | C claro | C oscuro |
| --- | --- | --- | --- | --- | --- | --- |
| Texto / fondo | 15,25 | 15,57 | 15,96 | 15,75 | 14,41 | 15,07 |
| Texto secundario / superficie | 7,29 | 7,97 | 7,69 | 6,99 | 7,20 | 7,46 |
| Primario / superficie | 7,73 | 7,32 | 7,73 | 8,03 | 7,73 | 7,77 |
| Texto sobre primario | 7,73 | 8,29 | 7,73 | 8,70 | 7,73 | 8,76 |
| Estado «consistente» / superficie | 6,40 | 7,81 | 6,04 | 8,70 | 6,19 | 7,98 |
| Estado «atención» / superficie | 6,33 | 8,72 | 6,80 | 9,50 | 6,36 | 8,37 |
| Estado «problema» / superficie | 6,54 | 7,32 | 6,57 | 8,16 | 6,62 | 7,35 |
| Borde de control / superficie (mín. 3) | 3,63 | 3,90 | 4,97 | 3,19 | 3,83 | 3,54 |
| Foco / fondo (mín. 3) | 7,20 | 8,16 | 4,86 | 9,51 | 7,03 | 8,65 |

Todos los textos superan 4,5:1 (AA), y casi todos llegan a 7:1 (AAA). Los bordes de control y el foco superan 3:1. El verde de «consistente» y el rojo de «problema» no se distinguen bien con daltonismo rojo-verde: por eso **ningún estado depende del color**, y cada uno lleva su icono y su texto.

**Recomendación:** A como base, por varias razones:
- Es el más legible para códigos como `ACT-01`, `B2` o `A-07`.
- Es el más tranquilo.
- Es el que menos se aleja de lo que ya pasó la revisión de accesibilidad.

Tomaría dos elementos de los otros: la ruta gruesa de C en el perfil del niño, y las cifras monoespaciadas de B en las tablas de la vista de especialistas.

### B.2 Tokens

No se crea un segundo sistema: se conservan los nombres actuales de `src/styles.css` (`--fondo`, `--texto`, `--acento`, `--borde`, `--toque`, `--esp-*`) y se cambian sus valores al concepto elegido. Los nuevos se agregan al mismo archivo.

| Grupo | Tokens |
| --- | --- |
| Color | `--fondo`, `--superficie`, `--superficie-2`, `--texto`, `--texto-2`, `--acento`, `--acento-texto`, `--acento-suave`, `--borde`, `--borde-control`, `--foco`, `--estado-consistente`, `--estado-atencion`, `--problema`, `--banda-habitual`, y `--fondo-nino` (sin cambios) |
| Espaciado (base 4 px) | `--esp-1` 4 · `--esp-2` 8 · `--esp-3` 12 · `--esp-4` 16 · `--esp-5` 24 · `--esp-6` 32 · `--esp-7` 48 |
| Radios | `--r-chip` 999 px · `--r-ctrl` 10 px · `--r-tarjeta` 14 px · `--r-panel` 20 px |
| Sombras | `--sombra-1` (tarjeta) y `--sombra-2` (diálogo). En oscuro, ninguna: las superficies se separan por tono |
| Movimiento | `--dur-0` 0 ms · `--dur-1` 120 ms (presión, foco) · `--dur-2` 200 ms (paneles, pestañas) · `--dur-3` 280 ms (entre pantallas, progreso) · `--curva` `cubic-bezier(.2,0,0,1)` · `--curva-salida` `cubic-bezier(.4,0,1,1)`. Con movimiento reducido, todas valen 0 |
| Toque | `--toque` 44 px (2,75 rem), sin cambios. Separación mínima entre objetivos: 8 px |
| Tipografía | `--fuente-texto`, `--fuente-titulos`, `--fuente-cifras`. Escala: 13 · 14 · 16 · 18 · 22 · 28 px; interlineado de 1,5 en texto y 1,2 en títulos |

### B.3 Biblioteca de componentes

Se reutilizan los `nb-*` de `src/diseno/sistema.css` y se agregan cinco:

| Componente | Estado | Uso |
| --- | --- | --- |
| `nb-boton` (primario, secundario, peligro) | Existe | Se ajusta a los tokens |
| `nb-tarjeta`, `nb-tesela`, `nb-aviso`, `nb-tono`, `nb-ficha`, `nb-info` | Existen | Igual |
| `nb-pestanas` | Existe parcialmente | Pestañas del niño, con `role=tablist` y flechas del teclado |
| `nb-dialogo` | Nuevo | Sobre el `<dialog>` nativo: confirmaciones de acciones delicadas |
| `nb-ruta` | Nuevo | La ruta del niño: pasos con icono, texto y `aria-current="step"` |
| `nb-estado` | Nuevo | Las seis señales de una habilidad: icono más texto |
| `nb-serie` | Nuevo | Gráfica por sesión con la banda habitual, n por punto, última sesión con otra forma y la lectura en lenguaje claro |
| `nb-vacio` y `nb-carga` | Nuevos | Estado vacío con una acción clara; carga estable con `aria-busy`, sin parpadeo |

### B.4 Pantalla de carga

Solo aparece cuando la carga tarda más de 300 ms, para que no parpadee en las cargas rápidas. Lleva:
- El isotipo y el logotipo, quietos.
- Una línea: «Preparando AutiPal para usarse sin conexión».
- En la primera instalación, una barra de progreso **real**: archivos guardados sobre el total (hoy 486), tomados del service worker. Nunca un porcentaje inventado.

No lleva giros ni pulsos repetidos. Con movimiento reducido, la barra salta sin transición. Tampoco hay sonido.

### B.5 Plan de animaciones (solo el espacio del adulto)

| Qué | Animación | Duración | Para qué | Con movimiento reducido |
| --- | --- | --- | --- | --- |
| Cambio de pantalla | Fundido y 8 px de desplazamiento (View Transitions; si no hay soporte, sin animación) | 280 ms | Saber que se cambió de lugar | Cambio instantáneo |
| Paso de la ruta | El tramo se rellena hasta el paso actual, una vez | 280 ms | Ver dónde está el niño | Estático |
| Pestañas y paneles | Fundido del contenido | 200 ms | Continuidad | Instantáneo |
| Presión de un botón | Escala 0,98 | 120 ms | Confirmar el toque | Solo cambio de color |
| Gráfica, primera vez que entra en la vista | La línea se dibuja de izquierda a derecha, una vez | 400 ms | Leer la serie en orden temporal | Aparece completa |
| Cambio de periodo en la gráfica | Los puntos se mueven a su nueva posición | 280 ms | Seguir el mismo dato | Instantáneo |
| Estado vacío | Aparece con un fundido, una sola vez | 200 ms | Que no se lea como error | Estático |

**Lo que no se anima:**
- Las cifras medidas. Un contador que «sube» muestra valores intermedios que nunca existieron.
- Nada en bucle, nada con destellos y nada que se mueva solo después de 5 s (WCAG 2.2.2).
- **Nada en la pantalla del niño**: los estímulos aparecen en un solo cuadro, porque el tiempo de respuesta se mide desde ese cuadro. Un fundido de entrada sesgaría la medición.

### B.6 Visualizaciones

Todas llevan unidades, escala, leyenda, el n de cada punto, la lectura en lenguaje claro con las frases R15 y R17, y una tabla equivalente para lector de pantalla.

| Vista | Hoy | Propuesta | Cómo se explica |
| --- | --- | --- | --- |
| Evolución de un indicador | Panel, 12 SVG | `nb-serie`: puntos por sesión, banda de la variación habitual (mediana ± 3 MAD de la línea base) y última sesión con forma distinta | «La última sesión está por arriba / dentro / por abajo de su variación habitual. Es una descripción, no una causa.» |
| Mapa de habilidades | Plan › Mapa, 45 nodos | Se conserva el grafo y se le agregan los iconos de `nb-estado`, más una lista navegable con teclado como alternativa | «Cada habilidad muestra qué evidencia hay en las tareas de la tableta; no es un nivel del niño.» |
| Red de indicadores (MOD-10) | Tabla de correlaciones parciales | Se dibuja como red: el grosor de la arista es la magnitud y el estilo (continuo o discontinuo) es el signo, no el color. Solo con 15 sesiones o más | «Muestra qué indicadores suben y bajan juntos en este niño. Es exploratoria: no indica causas.» |
| Bandas por actividad | Disperso en el registro | Línea de tiempo B1 → B4 por actividad, con la fecha y quién decidió cada cambio (motor aceptado, profesional o C8) | «Qué dificultad tuvo cada actividad y por qué cambió.» |
| Predicciones (MOD-12, MOD-13) | Modelos del niño | Solo para el terapeuta, como frecuencia («en 10 sesiones con señales parecidas…») y con su calibración. MOD-13 se oculta hasta tener datos. La familia nunca las ve | «Es una señal para mirar la sesión, no un estado del niño.» |

### B.7 Ideas diferenciadoras

Ninguna promete un efecto clínico. Ninguna se presenta como superior a otras plataformas: no tenemos una comparación que lo sostenga.

| Idea | Qué es | Esfuerzo | Riesgo | Evidencia que hace falta antes de usarla |
| --- | --- | --- | --- | --- |
| Ruta del niño | El recorrido del trabajo con cada niño y su siguiente paso (A.5) | Medio | Bajo | Prueba de usabilidad con 3 a 5 terapeutas: tareas completadas y tiempo |
| Resumen para familias | Una página en lenguaje sencillo con plantillas cerradas (sin IA), revisada por el terapeuta antes de mostrarse | Medio | Medio: que se lea como evaluación | Prueba de comprensión con familias; revisión del comité de ética |
| Vista de revisión para especialistas | Cada cifra con su procedencia: qué ensayos, qué regla y qué versión | Medio | Bajo | Retroalimentación de Cervantes-Saldaña y González Ureña |
| «¿De dónde sale este número?» | Desde cualquier cifra, un toque lleva a los ensayos que la producen | Medio | Bajo | Ninguna clínica; prueba técnica |
| Bitácora de decisiones como línea de tiempo | MOD-26 en una vista: qué se recomendó, qué se decidió y qué se observó después | Bajo | Bajo: ya dice que no prueba causas | Ninguna clínica |
| Comparación de dos periodos del mismo niño | Elegir dos rangos de fechas y verlos lado a lado | Bajo | Medio: leerlo como efecto de una intervención | Texto fijo: «no atribuye causas» |
| Agenda visual «primero / después» para el niño | Entre bloques, nunca durante el estímulo; apagada por defecto | Alto | Alto: toca la pantalla del niño | Revisión de especialistas y el piloto. Los apoyos visuales son práctica basada en evidencia (Hume et al., 2021), pero su uso aquí no está probado |

---

## C. Restricciones sensoriales y de accesibilidad

### C.1 Reglas

| Regla | Cómo se cumple | Cómo se prueba |
| --- | --- | --- |
| Movimiento reducido del sistema y propio | Ya existe el ajuste «Reducir movimiento» (`nbm.movimiento`, PR #36). Se amplía para que ponga en 0 todos los `--dur-*` y desactive las View Transitions y el dibujo de gráficas | Prueba nueva: con el ajuste o con `prefers-reduced-motion`, ninguna regla calcula una animación de más de 0 ms (`getAnimations()` vacío) |
| Cero destellos | Ningún elemento cambia de luminancia más de una vez por segundo; no hay bucles | Revisión del CSS en la prueba (sin `infinite` en el espacio del adulto ni en el del niño) |
| Ningún sonido automático | El audio solo suena por acción de la actividad o del adulto | Prueba: al cargar cada ruta no se crea ni se reanuda ningún `AudioContext` |
| Pantalla del niño más calmada | No cambia en esta etapa: sin marca, sin navegación, sin transiciones, fondo `--fondo-nino` | Las pruebas de tamaño en centímetros que ya existen (`pantallas.test.js`, `act04-escenas.test.js`), más una nueva en L1 que fija el objetivo en 2,50 cm y las opciones de 2,23 a 4,00 cm, y que ningún estilo del espacio del adulto alcanza el escenario del niño; la compuerta, intacta |
| Contraste AA | Tokens de la sección B.1 | Prueba nueva que lee los tokens del CSS y calcula cada par; axe en el pase emulado |
| Objetivos de 44 px y separación de 8 px | `--toque` | Prueba nueva en el navegador: ningún control interactivo visible mide menos de 44 × 44 px |
| Foco visible y teclado | Anillo de 3 px de `--foco`; pestañas con flechas | axe y recorrido con Tab en el pase emulado |
| Texto al 200 % | Unidades `rem`; diseño con `minmax` | Pase emulado con la fuente al 200 %: sin desborde horizontal |

### C.2 Rendimiento

La línea base se midió hoy en emulación, con el perfil Galaxy Tab S4 en horizontal, el service worker desactivado y el harness `docs/testing/physical-devices/herramientas/estabilidad.py`.

| Medida | 4G lento (150 ms, 1,6 Mb/s) y CPU ×4 | Sin limitar |
| --- | --- | --- |
| Primera carga, hasta el formulario | 20,5 s | 0,9 s |
| Bytes y peticiones de la primera carga | 4,36 MB, 186 | 4,36 MB, 186 |
| Navegación Inicio / Panel / Niños / Sesiones / Actividades / Modelos / Ajustes | 213 / 432 / 60 / 175 / 218 / 80 / 15 ms | 52 / 99 / 12 / 47 / 50 / 24 / 46 ms |
| Errores de consola | 0 | 0 |

**Criterio para cada lote:**
- La primera carga no crece más de un 5 % en bytes. La fuente Atkinson suma el 0,8 %.
- Ninguna navegación empeora más de un 10 % con el mismo perfil.
- Las estadísticas de cuadros de la autoprueba no cambian.

Sin conexión sigue siendo obligatorio: cada archivo nuevo entra en la lista del service worker (`tools/generar-sw.mjs`, verificado por `test/instalable.test.js`).

**Queda para la Galaxy Tab A9+ física:**
- Fluidez de las transiciones a 60 Hz.
- La primera carga con 4G real.
- Cómo se ve Atkinson en la pantalla.
- La comodidad de los objetivos táctiles.
- TalkBack.
- Que la autoprueba siga en 60 Hz con menos del 1 % de cuadros perdidos después del rediseño.

### C.3 Script de contraste

Por ahora está en el espacio de trabajo. En el lote L1 se convierte en la prueba `test/contraste.test.js`, que lee los tokens de `src/styles.css`: así ningún cambio de color puede bajar del mínimo sin que la suite falle.

---

## D. Modelos y motor (resumen)

El detalle de los 27 componentes y el plan para conectar más modelos están en `modelos-auditoria.md`.

| Grupo | Cuántos | Qué hacen | Qué se propone en la vista de usuarios |
| --- | --- | --- | --- |
| Respaldan el motor (`motor`) | 8: MOD-17 a 22, 25 y 26 | Alimentan las recomendaciones REC-02 a REC-10 y la regla R5 | Se quedan, con una ficha que diga qué recomendación respaldan |
| Describen, implementados | 10: MOD-01 a 08, 10 y 12 | Se ven en «Modelos del niño»; no recomiendan | Se quedan, marcados «Solo describe» |
| Describen, esperan datos | 3: MOD-09, 11 y 13 | No producen nada hasta tener datos del piloto | Salen del catálogo de usuarios; aparecen en la vista de especialistas, en «Esperan datos del piloto» |
| Sin uso | 6: MOD-14, 15, 16, 23, 24 y 27 | No implementados o descartados | Salen de la vista de usuarios. MOD-24 se adapta a «dificultad observada de cada ítem en este niño» |

---

## E. Plan de implementación por lotes

Cada lote es un commit (o dos) en `revision-especialistas`, con sus pruebas, la suite completa en verde y la posibilidad de revertirlo solo. En **todos** los lotes se vuelven a correr, sin debilitarlas:
- Las pruebas de tamaño en centímetros de los estímulos (`pantallas.test.js`, `act04-escenas.test.js` y la nueva de L1).
- Las 9 pruebas de la compuerta y las 10 de aptitud de pantalla.
- La lista exacta de claves de almacenamiento.
- Las pruebas de seguridad de la herramienta de construcción.

| Lote | Alcance | Pruebas nuevas | Riesgo |
| --- | --- | --- | --- |
| L1 · Tokens y concepto | Valores del concepto elegido en los tokens actuales; fuente (si se aprueba); tokens de movimiento | `contraste.test.js` (cada par contra su mínimo), `movimiento.test.js` (duraciones en 0 con el ajuste), `estimulos-cm.test.js` (objetivo de 2,50 cm, opciones de 2,23 a 4,00 cm, escenario del niño sin tokens del adulto) | Bajo |
| L2 · Pantalla de carga | `nb-carga` con progreso real del service worker | Sin animación con movimiento reducido; aparece solo después de 300 ms | Bajo |
| L3 · Perfiles | Pantalla «¿Quién usa la tableta?»; rol `familia` en `almacen.js` ligado a un código; guardas de ruta por rol; auditoría de cada entrada | `perfiles.test.js`: la familia no abre `#ninos`, `#modelos`, `#sesiones`, la pantalla del niño ni otro código, tampoco escribiendo la dirección. El terapeuta conserva todo | Medio |
| L3b · Llave por niño | Cifrado separado por niño para que la familia no descifre otros datos | Pruebas de cifrado y migración | Alto: revisión aparte |
| L4 · Navegación e Inicio | Seis destinos, rutas de los niños, pendientes, franja de actividades y redirecciones de las rutas antiguas | Las rutas antiguas llevan a su nuevo lugar; objetivos de 44 px en la barra | Medio |
| L5 · Perfil del niño | Pestañas Ruta · Plan · Evolución · Mapa · Modelos · Consentimiento y componente `nb-ruta` | Paso actual calculado con datos ficticios en cada caso | Medio |
| L6 · Visualizaciones | `nb-serie`, red de indicadores dibujada, línea de tiempo de bandas | Tabla equivalente para lector de pantalla; frases solo de R15 y R17 | Medio |
| L7 · Catálogo de modelos | Vista de usuarios con 18 componentes; vista de especialistas con los 27 | Ningún componente `ninguno` aparece en la vista de usuarios | Bajo |
| L8 · Vista de familia | Resumen con plantillas cerradas, registro y ACT-20 | La familia no ve modelos, recomendaciones ni otro niño; en el estudio, solo participación | Medio |
| L10 · Robustez de la decisión (MOD-28) | Margen, sensibilidad a la previa y predicción beta-binomial en cada recomendación de dificultad o apoyo. **Hecho** | `robustez.test.js` (resultados cerrados y escenario ficticio E4) | Bajo |
| L11 · Calibración del motor (MOD-29) · **aprobado** | Comparar lo observado con el intervalo predicho | Proporción dentro del intervalo con datos sintéticos de calibración conocida | Bajo |
| L12 · Concordancia de evidencia · **aprobado** | Lo que dicen MOD-03, 07, 08 y 12 junto a cada recomendación, sin cambiarla | Ningún modelo descriptivo entra en `modelos` (R7) | Medio |
| L13 · Caso único · **aprobado, sujeto a especialistas y ética** | Fases A y B con inicio aleatorizado, prueba de aleatorización y Tau-U | Resultados contra ejemplos publicados; revisión de especialistas y ética | Alto |
| F4 · Nivel de evidencia · **aprobado** | Origen de cada regla (práctica basada en evidencia, consenso de expertos o propuesta sin validar), con icono y texto | Cada regla tiene un nivel; ninguna dice «validada con niños» | Bajo |
| F1 · Laboratorio de reglas · **aprobado** | En el entorno de revisión, mover umbrales sobre una copia del motor y ver cómo cambian las recomendaciones de los escenarios ficticios | El motor real no cambia; la copia no se guarda como parámetros del niño | Medio |
| L9 · Movimiento y cierre | View Transitions, dibujo de gráficas, pase emulado completo (tabletas, computadoras, axe, sin conexión), medición contra la línea base y documentación | Las de la sección C, más la comparación de rendimiento | Bajo |

Cada lote actualiza `issues.md`, `protocol.md` y `final-report.md` cuando corresponde, y separa lo verificado en emulación de lo que queda para la tableta.
