# Lo que falta y depende del equipo

Actualizado: 8 de diciembre de 2026 (tanda 14). Lo que queda ya no es código: son grabaciones, fotografías, mediciones con tabletas reales, revisiones de personas y decisiones. Cada sección dice qué hacer, con qué, paso a paso, cómo entra a la aplicación y cómo saber que quedó bien.

Al terminar cualquier paso que cambie archivos del repositorio: `npm test`, `npm run check-items`, `node tools/generar-sw.mjs` (si cambió algo de la aplicación), commit y pull request hacia `main`.

## Resumen y orden sugerido

| # | Qué | Quién | Bloquea | Sección |
| --- | --- | --- | --- | --- |
| 1 | Medir la latencia de cada modelo de tableta del estudio | Luis o quien arme el montaje (H8.2) | Los tiempos corregidos y la admisión de cada modelo (RNF-02) | [Latencia](#1-latencia-de-las-tabletas-h82) |
| 2 | Grabar las 63 frases del piloto | Quien preste la voz; Luis integra | La modalidad AV con voz grabada (H1.2) | [Voz](#2-voz-grabada-h12) |
| 3 | Reemplazar dibujos y marcadores por fotografías | Miguel; revisión clínica | ACT-01 y ACT-02 con niños en modo de estudio (R11; P18) | [Fotografías](#3-fotografías-r11-p18) |
| 4 | Revisión clínica: aplicar la ronda 1, hacer la ronda 2, pictogramas, listas de P13, plantillas de P17 | Dos clínicos; Luis | El estudio (Arquitectura 4.4 y 13.4) | [Revisión clínica](#4-revisión-clínica) |
| 5 | Revisión de los especialistas sobre la plataforma completa | Especialistas; Luis | Lo que cambie del producto | [Especialistas](#5-revisión-de-los-especialistas) |
| 6 | Usabilidad con 5 terapeutas | Luis | H8.4; RF-07 y RF-12 | [Usabilidad](#6-usabilidad-con-5-terapeutas-h84) |
| 7 | Implementación independiente en R | Angel | H3.7; publicar resultados | [R](#7-implementación-en-r-h37) |
| 8 | Llaves reales, configuración firmada e importación | Investigador responsable | Entrar al modo de estudio | [Llaves](#8-llaves-reales-configuración-firmada-e-importación) |
| 9 | GitHub: proteger `main` y comprobar la versión publicada | Luis | P5 | [GitHub](#9-github) |
| 10 | Decidir D7 (autoprueba por tableta y latencia por modelo; recomendación: aprobarla) y, con las primeras mediciones, P19 | Luis | Corregir Arquitectura 2.2 y 13.2 | `claude/Pendientes_clinicos_y_del_Modelo.md` del proyecto |

## 1. Latencia de las tabletas (H8.2)

**Qué se mide.** Lo que tarda la tableta del toque del dedo al cambio en la pantalla (Arquitectura 13.2; RNF-02). La aplicación resta esa latencia de cada tiempo de respuesta (`tr_corregido_ms`). Se mide **una vez por modelo** de tableta, y otra vez si cambia la versión mayor de Android (Arquitectura 5.3). Un modelo se admite si la desviación estándar de las repeticiones es de 8 ms o menos.

**Por qué no basta con lo que dice el navegador.** El retraso de las aplicaciones web varía entre dispositivos y navegadores, y en las pantallas táctiles los tiempos registrados salen más largos que los reales; por eso se valida cada dispositivo con hardware externo (Pronk et al., 2020; Bridges et al., 2020; Anwyl-Irvine et al., 2021).

### Opción A: Arduino (recomendada; más precisa)

**Material** (por equipo de medición, sirve para todos los modelos):

- Arduino Uno o Nano (con su cable USB).
- Módulo de sensor de luz **TEMT6000** (trae su resistencia; tiene tres pines: VCC, GND y SIG).
- Disco **piezoeléctrico** de 27 mm (el de los zumbadores, con dos cables) y una resistencia de **1 MΩ** (café, negro, verde).
- Para el audio: módulo de micrófono **MAX4466** (o uno parecido con salida analógica).
- Opcional, para no tocar con el dedo: servo **SG90** y un lápiz capacitivo con cuerpo metálico.
- Cables de conexión macho-hembra, cinta de aislar negra y una computadora con el **Arduino IDE** (gratuito, de arduino.cc).

**Armado** (con el Arduino desconectado):

1. **Sensor de luz:** VCC → 5V, GND → GND, SIG → A0.
2. **Piezo:** cable rojo → A1, cable negro → GND. La resistencia de 1 MΩ va entre A1 y GND (una pata en cada uno). Sirve para descargar el piezo; sin ella la lectura «flota».
3. **Servo (opcional):** naranja → D9, rojo → 5V, café → GND. Pega el lápiz al brazo del servo y une el cuerpo metálico del lápiz con un cable a GND (si no, la pantalla no lo siente).
4. Conecta el Arduino a la computadora. En el Arduino IDE: Herramientas → Placa → Arduino Uno; Herramientas → Puerto → el que aparezca.
5. Abre `tools/hardware/latencia/latencia.ino`. Arriba, deja `PRUEBA = 'T'` y `USAR_SERVO = false` (o `true` si usas el servo). Súbelo con la flecha (→).

**Preparar la tableta:**

1. Conéctala a la corriente, quita el ahorro de energía, brillo al máximo, modo avión, cierra las demás aplicaciones.
2. Abre la aplicación en Chrome (la versión instalada del estudio), entra con un PIN y ve a **Ajustes → Personas y tableta**. Anota el **modelo** que muestra. Toca «Prueba de latencia».
3. Con la pantalla de instrucciones, pega el **sensor de luz** con cinta negra, boca abajo, sobre la esquina de arriba a la izquierda (el cuadro blanco mide 160 por 160 píxeles a 24 píxeles del borde); tapa bien la luz de fuera. Pega el **piezo** con cinta en una esquina de abajo del vidrio, fuera de donde vas a tocar.

**Medir (modo «toque», el oficial):**

1. En la computadora: Herramientas → Monitor serie, 115200 baudios. Debe decir `ensayo,ms`.
2. En la tableta: «Del toque a la pantalla» → **Empezar**. Espera 2 segundos (mide la pantalla).
3. Toca la mitad de abajo de la pantalla con la yema del dedo, firme y sin arrastrar, **una vez por segundo**, hasta que la tableta diga «Prueba de latencia terminada» (110 toques). Cada toque pone blanco el cuadro y el Arduino imprime una línea, por ejemplo `17,63.42`.
4. Si casi todas las líneas salen vacías (`17,`), el sensor no ve el cuadro: revisa que esté sobre él. Si salen líneas sin haber tocado, sube `UMBRAL_PIEZO` (por ejemplo a 100) y vuelve a subir el programa; si no detecta los toques, bájalo a 30.
5. Copia todo el texto del monitor serie a un archivo `arduino.csv` (la primera línea, `ensayo,ms`). En la tableta toca **Descargar las mediciones** (`latencia-toque-<modelo>-<fecha>.csv`) y pásalo a la computadora.
6. En la carpeta del repositorio:

   ```bash
   node tools/latencia.mjs latencia-toque-SM-X200-2026-12-10.csv arduino.csv --responsable "Nombre Apellido" --fabricante "Samsung"
   ```

   Dice la media, la desviación estándar y si el modelo se admite, y lo guarda en `config/latencias.json`. Si dice «NO admitido», revisa el montaje (cinta, piezo, ahorro de energía) y repite; si sigue igual, ese modelo no sirve para el estudio.

**Audio (mismo montaje, otro sensor):** cambia el sensor de luz por el micrófono (VCC → 5V, GND → GND, OUT → A0), pégalo a la bocina, volumen al máximo. En la tableta elige «Del toque al sonido». El programa del Arduino no cambia. Luego `node tools/latencia.mjs latencia-audio-….csv arduino-audio.csv`. Queda en la tabla (Arquitectura 5.3); no se resta de nada.

**Comprobación (recomendada una vez):** en el Arduino pon `PRUEBA = 'A'`, súbelo; en la tableta elige «Comprobación: de la aparición al toque» y toca cuando aparezca el cuadro. `node tools/latencia.mjs latencia-aparicion-….csv arduino.csv` guarda la diferencia con la media del modo «toque». Si es de más de unos 10 ms, avísame: significaría que restar la latencia del toque a la pantalla no corrige del todo el tiempo de respuesta (ver la corrección propuesta a Arquitectura 13.2).

### Opción B: cámara lenta (si no hay Arduino)

Arquitectura 13.2 la acepta, con resolución de unos 4 ms.

1. Un celular que grabe a **240 cuadros por segundo** o más (cámara lenta), en un tripié o apoyado, que vea a la vez el dedo y el cuadro de arriba a la izquierda. Buena luz sobre la mano, sin reflejos en la pantalla.
2. Haz la prueba en la tableta («Del toque a la pantalla») mientras grabas. El número del ensayo sale abajo a la derecha, para ubicarte en el video.
3. Comprueba la velocidad real del video: `ffprobe -v error -select_streams v:0 -show_entries stream=avg_frame_rate archivo.mov` (debe dar 240 o más).
4. Abre el video en un programa que avance cuadro por cuadro y muestre el número de cuadro (por ejemplo, Kinovea, gratuito). En cada ensayo anota el cuadro en que **el dedo toca el vidrio** (`cuadro_inicio`) y el primero en que **el cuadro se ve blanco** (`cuadro_fin`), en una hoja con las columnas `ensayo,cuadro_inicio,cuadro_fin`. Guárdala como `video.csv`.
5. `node tools/latencia.mjs latencia-toque-….csv video.csv --fps 240 --responsable "Nombre"`.

### Cómo entra a la aplicación

`config/latencias.json` viaja con la aplicación. Después de `node tools/latencia.mjs`: `node tools/generar-sw.mjs`, `npm test`, commit («Agrega la latencia del modelo SM-X200») y pull request. Al instalarse la versión nueva, cada tableta de ese modelo pone su latencia en `latencia_dispositivo_ms` y `tr_corregido_ms`, y «Personas y tableta» dice «latencia del toque a la pantalla de … ms». Las sesiones ya registradas no cambian.

**La autoprueba** (cuadros perdidos, frecuencia y reloj) no necesita nada: corre sola en cada tableta al iniciar la primera sesión y se repite si cambia la versión o el navegador. Si una tableta no la pasa, «Personas y tableta» dice por qué; prueba con la tableta conectada a la corriente y sin ahorro de energía.

## 2. Voz grabada (H1.2)

**Qué falta:** las **63 frases del piloto** (ACT-01, ACT-02 y ACT-07); los 24 archivos que ya hay en `assets/audio/` son sonidos, no la voz. Después, las 282 de las actividades de uso posterior. Mientras falten, la modalidad AV usa la voz del navegador y lo marca como «sintesis».

**Paso a paso:**

1. Abre [`docs/voz/guion.md`](voz/guion.md): trae las 63 frases con el nombre de archivo de cada una y las reglas de grabación (una sola voz adulta, cálida y clara, de México; cuarto pequeño con cortinas o ropa; celular a 20 o 30 cm, un poco de lado; WAV o M4A; medio segundo de silencio antes y después; misma entonación en todas las preguntas).
2. Graba primero 3 frases de prueba, escúchalas con audífonos y corrige el lugar o la distancia.
3. Graba las 63, **un archivo por frase**, con el nombre exacto de la columna «archivo» (por ejemplo, `donde-esta-el-perro.wav`). Ponlas en una carpeta.
4. Instala ffmpeg si no lo tienes (Windows: `winget install ffmpeg`; Mac: `brew install ffmpeg`).
5. `node tools/voz.mjs <carpeta> --autor "Nombre de quien grabó" --solo-revisar` dice qué falta o sobra sin escribir nada. Luego, sin `--solo-revisar`: recorta el silencio inicial (menos de 50 ms), iguala la sonoridad, guarda en `assets/audio/` en MP3 y agrega su fila en `items/licencias.csv`.
6. `npm run check-items` ya no debe listar audios del piloto. `node tools/generar-sw.mjs`, `npm test`, commit y pull request.
7. **Permiso:** quien preste la voz firma una cesión de derechos de uso de su grabación para el proyecto (incluido un uso comercial posterior). No es necesario subir ese documento al repositorio.

## 3. Fotografías (R11; P18)

**Qué falta:** [`docs/imagenes/fotografias.csv`](imagenes/fotografias.csv) lista las 180 imágenes del banco (60 conceptos × 3 ejemplares): **119 son dibujos provisionales** (ejemplares 1 y 2, hechos con IA, de Miguel, en estado «propuesta») y **60 son marcadores** (los ejemplares 3, de las sondas); 1 está para revisar. R11 pide **fotografías a color** y que el ejemplar 3 sea **otro objeto** del mismo concepto (otra forma, color o raza), no la misma foto recoloreada. Mientras haya dibujos o marcadores, en modo de estudio ACT-01 y ACT-02 no arrancan con niños (la pantalla del niño dice «Imágenes provisionales hechas con IA; se reemplazarán por fotografías»).

**Dónde buscar:** bancos con licencia que permite este uso, y anotar la licencia y la dirección de cada foto: Unsplash (Unsplash License), Pexels (Pexels License), Wikimedia Commons (CC0 o CC BY; con CC BY se cita al autor). O fotos propias: un objeto solo, sobre fondo liso y claro, con luz de día, sin marcas ni texto.

**Reglas:** columna «que_buscar» del CSV (el objeto típico, solo, completo y centrado, de frente o de tres cuartos, fondo liso y claro, a color, sin texto). En las partes del cuerpo (ojo, dientes, panza, etc.), que no se vea una cara reconocible, y **nunca fotos de niños**.

**Paso a paso, por cada imagen:**

1. Descarga la foto (JPG) a una carpeta fuera del repositorio.
2. `node tools/foto.mjs perro 1 ~/Descargas/perro.jpg --autor "Nombre del fotógrafo" --licencia "Unsplash License" --url "https://unsplash.com/photos/…" --origen "Unsplash"`. Con una foto propia: `--licencia "Propia, cedida a Neuro-BlueMinds"` y tu nombre como autor. La herramienta la reduce a 1024 px, quita el dibujo o marcador anterior, agrega su fila a `items/licencias.csv` (estado «propuesta») y regenera el banco.
3. Al terminar un grupo: `npm run check-items`, revisar en `#galeria` que se vea bien, `node tools/generar-sw.mjs`, `npm test`, commit y pull request.
4. Las fotos nuevas quedan «propuesta» hasta la revisión clínica (sección 4): ahí los clínicos las aprueban, piden corregirlas o las retiran.

## 4. Revisión clínica

1. **Ronda 1 (la muestra de 70 ítems, las figuras de ACT-07 y las decisiones de camión, short y tortilla).** Cada clínico la hace en `#revision` y descarga su CSV. Une: `node tools/unir-revisiones.mjs revision-clinica-AB-….csv revision-clinica-CD-….csv`. Los casos «Revisar en reunión» se deciden en reunión y se escriben en la columna `decision` de `revision-consolidada.csv`. Aplica: `node tools/aplicar-revision.mjs revision-consolidada.csv --revisor "AB=Nombre Apellido, terapia de lenguaje" --revisor "CD=Nombre Apellido, psicología" --fecha AAAA-MM-DD` (primero con `--prueba`).
2. **Ronda 2 (los 200 ítems fuera de la muestra; nueva en la tanda 14).** Igual, en `#revision?ronda=2`. Descarga `revision-clinica-ronda2-<iniciales>-<fecha>.csv`; se une y se aplica con las mismas dos herramientas. La ronda 1 se conserva.
3. **Pictogramas** (juego propio desde el banco 0.2.0): `camion` es un autobús urbano; si los clínicos deciden «camión de carga», se dibuja uno propio. `tortilla` son tortillas de maíz apiladas. Lo deciden en la ronda 1, junto con los puntos de `docs/design/pictogramas-propios.md`.
4. **Listas cerradas de P13** (`src/registros-terapeuta.js`): motivo del cambio de banda inicial (cansancio, ya conoce, difícil, fácil, problema técnico, otro) y medidas ante un evento adverso (pausa, apoyo verbal, cambio o fin de actividad, fin de sesión, apoyo físico, atención médica, aviso a la familia o al investigador, otra). Que los clínicos digan si falta o sobra alguna; el cambio lo hago yo con su lista.
5. **Plantillas MOD-01, MOD-02 y NVB-01 (P17)** de `src/panel/plantillas.json`: el texto que ve el terapeuta con los resultados del entorno de análisis. Revisarlas junto con el Catálogo.
6. **Fichas:** al aplicar la revisión, `aplicar-revision.mjs` anota revisor y fecha en cada ficha revisada; sin eso, la actividad solo sirve para demostración.

## 5. Revisión de los especialistas

Desde la tanda 15 ya no hay formularios: los especialistas ven la plataforma completa y dicen qué está bien, qué está mal y qué cambiar.

- Envíales el enlace del entorno de revisión en Cloudflare (`https://autipal-revision.pages.dev`), con su correo dado de alta en Cloudflare Access y en `ACCESS_CORREOS` (`docs/deployment/cloudflare-preparation.md`). Para que vean el panel con datos: «Crear niño de demostración» en el inicio. Para que prueben con pacientes ficticios: Ajustes → Personas y tableta → «Activar el modo clínico».
- Anota lo que digan por pantalla y por actividad (qué, dónde, qué tan grave) y pásamelo: lo corrijo y lo vuelvo a publicar.
- Lo que decidan sobre ítems e imágenes concretos se registra en la revisión clínica (sección 4).

## 6. Usabilidad con 5 terapeutas (H8.4)

Arquitectura 13.3: **al menos 5 terapeutas que no participarán en el estudio** hacen, en una sesión simulada con el niño de demostración, las tareas críticas: iniciar con el niño correcto, pausar, fijar la banda, anular un cambio, terminar con motivo y completar los registros. Criterios: todas sin ayuda; pausar en 3 segundos o menos desde que se decide.

1. Prepara una tableta con el niño de demostración y una hoja por terapeuta con las 6 tareas, una casilla «sin ayuda / con ayuda» y el tiempo de la pausa (cronómetro desde que dices «ahora pausa»).
2. No les expliques la aplicación; solo lee cada tarea. Anota dónde dudan y qué dicen.
3. Cada problema se corrige y se vuelve a probar (me lo pasas y lo corrijo). Con los 5, se llena la fila de RF-07 y RF-12 del informe de verificación (`docs/verificacion/informe-verificacion.md`).

## 7. Implementación en R (H3.7)

Arquitectura 6.3: los indicadores se programan otra vez, de forma independiente, en el entorno de análisis; deben coincidir con 1 ms de tolerancia en latencias y exactos en proporciones. Para Angel:

- Entradas y salidas esperadas: `test/vectores/indicadores.json` (9 casos) y `test/vectores/regla-y-banda.json`; definición de cada columna: `docs/datos/diccionario.md`; definiciones de los indicadores: Modelo 4 y la sección «Indicadores del núcleo» del README.
- Que no lea el código de `src/indicadores/` antes de terminar (si no, deja de ser independiente).
- Al terminar: un script de R que lea cada caso y compare; las diferencias se resuelven antes de publicar resultados.

## 8. Llaves reales, configuración firmada e importación

Antes de etiquetar la versión del estudio (las llaves de hoy son de prueba y con ellas la tableta no entra al modo de estudio):

1. El investigador responsable, en su computadora: `node tools/llaves.mjs <carpeta privada>`. Guarda `investigador-privadas.json` cifrado y con respaldo, **fuera del repositorio y del Drive compartido** (Protocolo 9.5).
2. Copia `investigador.json` (las públicas) a `config/investigador.json`, `node tools/generar-sw.mjs`, `npm test`, commit y pull request.
3. Para inscribir a los niños: `node tools/configuracion.mjs --llaves investigador-privadas.json entrada.json configuracion.json` y cargarla en la tableta («Cargar recibo o configuración»). Solo códigos seudónimos; ningún dato que identifique al niño.
4. Cada semana: `node tools/importar.mjs --llaves investigador-privadas.json --base <carpeta> lote*.json` y cargar el recibo en la tableta.

## 9. GitHub

- **Proteger `main`:** Settings → Branches → Add rule → `main`: «Require a pull request before merging» y «Require status checks to pass» (la verificación de las pruebas).
- **Versión publicada (P5):** abre `https://nazariegosantomeluis-droid.github.io/Neuro-BlueMinds-prototipo-1/version.json` y comprueba que el `commit` sea el último de `main`.

## Referencias

- Anwyl-Irvine, A., Dalmaijer, E. S., Hodges, N., y Evershed, J. K. (2021). Realistic precision and accuracy of online experiment platforms, web browsers, and devices. *Behavior Research Methods, 53*, 1407–1425. https://doi.org/10.3758/s13428-020-01501-5
- Bridges, D., Pitiot, A., MacAskill, M. R., y Peirce, J. W. (2020). The timing mega-study: comparing a range of experiment generators, both lab-based and online. *PeerJ, 8*, e9414. https://doi.org/10.7717/peerj.9414
- Polit, D. F., Beck, C. T., y Owen, S. V. (2007). Is the CVI an acceptable indicator of content validity? Appraisal and recommendations. *Research in Nursing & Health, 30*(4), 459–467.
- Pronk, T., Wiers, R. W., Molenkamp, B., y Murre, J. (2020). Mental chronometry in the pocket? Timing accuracy of web applications on touchscreen and keyboard devices. *Behavior Research Methods, 52*(3), 1371–1382. https://doi.org/10.3758/s13428-019-01321-2
