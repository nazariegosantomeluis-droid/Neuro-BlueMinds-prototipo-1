# AutiPal

> **Actividades fuera del piloto ocultas por defecto.** El repositorio tiene las 14 actividades del Catálogo que no son del piloto (sección 6), como prototipos para que el equipo revise su mecánica. Con el **modo experto** apagado, que es el valor por defecto (también en GitHub Pages), la aplicación muestra solo ACT-01, ACT-02 y ACT-07.

[![Verificación](https://github.com/nazariegosantomeluis-droid/Neuro-BlueMinds-prototipo-1/actions/workflows/verificacion.yml/badge.svg)](https://github.com/nazariegosantomeluis-droid/Neuro-BlueMinds-prototipo-1/actions/workflows/verificacion.yml)

**AutiPal** es la aplicación de Neuro-BlueMinds: una herramienta de apoyo y medición para el terapeuta que trabaja con niñas y niños autistas de 4 a 10 años. Registra cada ensayo, con sus tiempos y su calidad, de lo que el niño hace en actividades breves de selección en una pantalla táctil (la precisión de los tiempos en cada tableta se medirá con H8.2).

> **Herramienta de apoyo y medición para el terapeuta. No es una herramienta diagnóstica.**
> No es una intervención ni un instrumento de diagnóstico. No calcula puntajes, niveles ni perfiles del niño.

Este prototipo sirve para que un panel de expertos (terapia de lenguaje, terapia ocupacional, psicología y terapia conductual) revise en vivo si las actividades son relevantes y claras; la validez de contenido se fundamenta con la literatura ([`docs/validez/contenido.md`](docs/validez/contenido.md)). La aplicación del estudio será esta misma web, instalable (PWA) en tabletas Android; la decisión es provisional hasta medir la latencia de cada tableta (hoja de ruta, H8.2). Las fichas de las actividades y el formato del registro son archivos de datos independientes del código.

## Actividades

| Código | Nombre | Ensayos por bloque | Bandas |
|---|---|---|---|
| ACT-01 | Igual a la muestra (familiarización) | 10 | B1 a B3 |
| ACT-02 | Pictograma e imagen | 30 | B1 a B4 |
| ACT-07 | Cambia la regla | 30 | B1 a B4 |

Son las tres del estudio piloto (Catálogo de actividades, sección 5) y las únicas que se usan en una sesión con un niño.

**Uso posterior, con prototipo.** El Catálogo las habilita después del piloto y de su propia validez de contenido. Desde la tanda 15 se usan con niños en el **modo clínico**; en el **modo de estudio** solo se abren en la demostración (sus sesiones llevan `EXP-`). Sus ítems no entran en la revisión clínica de la muestra.

| Código | Nombre | Qué hace el niño | Modalidad | Bandas |
|---|---|---|---|---|
| ACT-03 | Palabra escrita e imagen | Lee una palabra o una frase de dos palabras y toca su dibujo | V y AV | B1 a B3 |
| ACT-04 | Oración e imagen | Lee o escucha una oración y toca la escena que la muestra; en B5 dice con una palomita o un tache si la oración dice lo que muestra la escena | V y AV | B1 a B5 |
| ACT-05 | Sonido e imagen | Escucha un sonido que no es habla (un maullido, un tren) y toca lo que lo produce | Solo AV | B1 a B3 |
| ACT-06 | Clasifica por categoría | Pone cada dibujo en la caja de su categoría (2 o 3 cajas) | V y AV | B1 a B3 |
| ACT-08 | Busca el objetivo | Encuentra un dibujo entre 4, 8, 12 o 16 | V y AV | B1 a B4 |
| ACT-09 | Recuerda y encuentra | Ve un dibujo 2 s y lo encuentra después de una pausa de 0, 2, 5 o 10 s | Solo V | B1 a B4 |
| ACT-10 | Ordena la secuencia | Toca en orden los momentos de una historia (V) o los dibujos que nombra una instrucción de varios pasos (AV); de 2 a 5 tarjetas | V y AV | B1 a B4 |
| ACT-11 | Completa el patrón | Elige la figura que sigue en una serie: AB, AAB, ABC o dos reglas a la vez | V y AV | B1 a B4 |
| ACT-14 | Reconoce la emoción | Elige el pictograma de la emoción de un rostro dibujado con rasgos realistas; los pictogramas son esquemas de trazos | V y AV | B1 a B3 (falta B4) |
| ACT-15 | Sonidos de las palabras | Escucha una palabra y toca la que rima o la que empieza igual; en B4 dice si dos palabras suenan igual | Solo AV | B1 a B4 |
| ACT-16 | Forma la palabra | Forma el nombre de un dibujo tocando sus sílabas o sus letras en orden, o una frase con sus palabras; una pieza sobra | V y AV | B1 a B4 |
| ACT-17 | Pausa guiada | Mira un globo que se infla y se desinfla despacio. No mide nada. Solo en una sesión en modo experto | — | Sin bandas |

**En investigación, con prototipo.** El Catálogo deja dos actividades en investigación: antes de usarlas hay que definir sus indicadores en el Modelo matemático. Su prototipo sirve para que el equipo revise la mecánica. Van aparte en el inicio, en un grupo plegado; desde la tanda 15 se usan con niños en el modo clínico y no entran en el estudio de validación.

| Código | Nombre | Qué hace el niño | Modalidad | Bandas |
|---|---|---|---|---|
| ACT-12 | Elige y descubre | Elige entre dos cofres; uno tiene la estrella más veces que el otro (9, 8 o 7 de cada 10). En B3 y B4, en las 80 elecciones de dos bloques esa ventaja pasa al otro cofre una vez, en la elección 41 | Solo V | B1 a B4 |
| ACT-13 | Espera la señal | Toca el pez cuando aparece y deja sin tocar la nube. Las bandas cambian la proporción de nubes (de 5 a 2 de cada 10) y el ritmo | Solo V | B1 a B4 |

Todo el contenido clínico de las 14 actividades (oraciones, palabras, rimas, historias, emociones, ejemplares poco típicos, objetivos y contraindicaciones propias) es una **propuesta**: cada ficha lo dice en `notaPrototipo` y lista en `pendientesClinicos` las decisiones que faltan. Todas tienen `revisionClinica` vacío. Desde la tanda 15 se usan con niños en el modo clínico; en el modo de estudio, solo en la demostración.

Ensayos por bloque (Arquitectura 4.4: de 20 a 40, 30 por defecto). Donde la mecánica no lo permite, la ficha lo explica en `ensayosExcepcion`:

| Actividades | Ensayos por bloque | Por qué |
|---|---|---|
| ACT-03, 04, 05, 06, 08, 09, 11, 13 y 15 | 30 | El valor por defecto. |
| ACT-12 | 40 | Dos bloques de 40 de la misma banda se juntan en la sesión para llegar a las 80 elecciones que pide el Catálogo (`juntarBloques`). |
| ACT-14 | 40 | 10 presentaciones por emoción en B2 y B3, el mínimo del Catálogo para la matriz de confusión. |
| ACT-10 y ACT-16 | 10 secuencias | Un ensayo es una secuencia completa (Arquitectura 4.5); 20 secuencias serían hasta 80 toques y repetirían secuencias. A1 necesita 20: dos bloques. |
| ACT-17 | Sin ensayos | Es una pausa sin respuesta evaluable. |

Cada actividad se describe en una ficha técnica en [`fichas/`](fichas/). El motor ejecuta la ficha: la secuencia del ensayo y el registro son iguales para todas las actividades; cada actividad solo aporta cómo se dibuja su pantalla.

## Privacidad

- Sin cuentas, sin servidor y sin analítica (decisión D6: el piloto va sin servidor).
- **La correspondencia entre el código del niño y su identidad nunca está en la tableta.** No se pide ni se guarda nombre, fecha de nacimiento, correo ni ningún dato que lo identifique. El niño es un código seudónimo aleatorio de 128 bits, con un ícono y un color para confirmar que es el correcto, su edad en meses y su estado de consentimiento. La lista que vincula códigos e identidades la guarda cifrada el investigador responsable, fuera de la aplicación (Arquitectura 9.1; Protocolo 9.5).
- Los registros (ensayos, sesiones, padrón de niños y auditoría) se guardan solo en el dispositivo, cifrados con el PIN del terapeuta (ver «Datos y seguridad en la tableta»). Salen solo en lotes cifrados para el investigador responsable, que la tableta no puede abrir (ver «Salida de datos»). Nada se envía a ningún servidor.

## Datos y seguridad en la tableta (H6)

- **Aplicación instalable sin conexión (H6.1).** `manifest.webmanifest` (AutiPal, pantalla completa, íconos de 192 y 512 px) y el trabajador de servicio `sw.js`, que al instalarse guarda todos los archivos de `sw-archivos.json` (la aplicación, las fichas, el banco y las imágenes; nunca datos de niños). Cada pedido va primero a la red y, sin red o si tarda más de 3 s, se sirve lo guardado. Si agregas, quitas o cambias un archivo, corre `node tools/generar-sw.mjs` (la prueba `test/instalable.test.js` lo comprueba): escribe la lista y la huella de los archivos en `sw.js` (`VERSION`). Así cada cambio publicado cambia `sw.js`, el navegador instala la versión nueva con los archivos nuevos y, al activarla, borra las cachés anteriores. Falta medir en la tableta más lenta que arranque en menos de 10 s sin red (H8.2).
- **Almacén cifrado y PIN (H6.2; Arquitectura 9.3; RNF-06).** `src/almacen.js` guarda los registros en IndexedDB cifrados con AES-GCM de 256 bits (WebCrypto), con un vector inicial aleatorio por escritura y la clave del registro como dato autenticado. Lo cifrado se guarda como bytes (sin pasar por base64, que con varios MB bloqueaba la pantalla en cada ensayo) y las escrituras de un mismo registro que esperan en la cola se juntan en una sola, la última; lo guardado en base64 por versiones anteriores se sigue leyendo. La llave se deriva del PIN del terapeuta (8 dígitos o más al crearlo, decisión P12; un PIN de 6 o 7 dígitos creado antes sigue abriendo la tableta) con PBKDF2-SHA-256 de 600,000 iteraciones y una sal aleatoria de 16 bytes; no se exporta y solo vive en memoria mientras la aplicación está desbloqueada. El PIN no se guarda en ninguna parte y no se puede recuperar. La primera vez se crea el PIN y los registros sin cifrar de versiones anteriores (en `localStorage`) pasan al almacén y se borran de donde estaban. Las pantallas con datos de niños (inicio, sesiones, niños inscritos y panel) piden el PIN; la galería, la revisión clínica, los créditos y la calibración se abren sin él. El modo del terapeuta se bloquea tras 5 minutos sin uso, pero nunca con la pantalla del niño a la vista: el bloqueo llega al volver al adulto. Después de 5 PIN equivocados seguidos hay que esperar 30 s, y la espera se duplica con cada fallo hasta 15 min; se guarda en IndexedDB, así que recargar la página no la reinicia (H8.5).
- **Desviaciones de Arquitectura por la decisión D1 (aplicación web):**
  - **La web no puede bloquear capturas de pantalla** (Arquitectura 9.3: «no permite hacer capturas de pantalla del panel»). Lo cubren el bloqueo de la tableta con código, el bloqueo por inactividad y la capacitación de los terapeutas.
  - **La llave se deriva del PIN** (Arquitectura 9.3: «la llave se guarda en el almacén seguro de llaves del sistema operativo»). El navegador no tiene acceso a ese almacén; la seguridad depende de que el PIN no sea trivial y del bloqueo de la tableta.
  - **Una página estática no puede declarar la cabecera `frame-ancestors`.** La aplicación no arranca si se abre dentro de un marco de otra página (H8.5). Si se aloja en un servidor propio (H7), se agrega la cabecera.
- **Registro de auditoría encadenado (H6.3; Arquitectura 10.1).** `src/auditoria.js`: solo admite agregar entradas; cada una lleva la huella SHA-256 de la anterior y la suya (del JSON canónico de la entrada). Registra el inicio de cada sesión con las versiones en uso y el modo de fase, cada decisión de la regla de adaptación (ejecutada o bloqueada y el invariante), cada orden del terapeuta, cada cálculo de indicadores (huella de los datos de entrada, versión y resultado), qué plantillas mostró el panel y cuándo, y cada borrado del registro (que no borra la auditoría) y, con la decisión D6, cada exportación, cada recibo y cada configuración cargados o rechazados. La cadena se verifica al desbloquear y, fuera del modo de estudio, se descarga con su verificación («Descargar auditoría (JSON)»). Cada lote lleva la cadena entera con la huella de su último eslabón, y la importación comprueba que continúa la ya importada: es la copia de la huella que pide Arquitectura 10.1, hecha en cada exportación en lugar de cada día.
- **Reproducción (H6.4; Arquitectura 10.2; RNF-08).** `node tools/reproducir.mjs registro.json sesiones.json auditoria.json [n] [semilla]` (los tres archivos se descargan en el panel del registro) elige n sesiones al azar (20 por defecto), vuelve a calcular desde los ensayos crudos las decisiones de la regla y de la envolvente, las señales de alerta temprana y los indicadores, y los compara con lo registrado. Toma del registro solo lo que no sale de los ensayos: las órdenes del terapeuta en el punto en que se dieron (`propuestas_previas` y `ensayos_validos`) y el tiempo de uso de cada decisión (`uso_ms`, para INV-8). Una sesión con la huella de parámetros de otra versión se reporta para reproducirla con el commit de esa versión. La decisión en línea vive en `src/adaptacion-en-linea.js`, la misma para la aplicación, el simulador y la reproducción. `test/reproducir.test.js` simula 20 sesiones de 2 niños (familiarización, 4 de fase 1 y 5 de fase 3 cada uno, con cambios de banda, bloqueos y órdenes del terapeuta al azar; `tools/simular-sesiones.mjs`, con el motor real en tiempo simulado) y reproduce exactamente 20 de 20; también comprueba que un acierto, una decisión o un indicador cambiados se detectan.

## Salida de datos (decisión D6)

El piloto va sin servidor (decisión D6, 24 nov 2026). Todo lo que sale o entra a la tableta pasa por un transporte intercambiable (`src/transporte/`): «archivo» en el piloto y «servidor» después, con el mismo formato. El resto de la aplicación no sabe cuál se usa (`TRANSPORTE_DEL_PILOTO` en `src/transporte/index.js`).

- **Formato (`src/transporte/formato.js`).** Cada registro (ensayo, sesión o entrada de auditoría) lleva identificador único (`E:<sesion_id>:<n>`, `S:<sesion_id>`, `A:<n>:<huella>`), versión del formato y suma SHA-256 de su contenido. Un lote reúne los registros de los niños (nunca los de la demostración ni del modo experto, ni la sesión en curso) y la cadena de auditoría entera, con la huella de su último eslabón (Arquitectura 10.1), un número que crece en cada tableta y la suma del lote.
- **Exportar (Inicio y Sesiones, «Salida de datos»).** «Exportar lote cifrado» cifra el lote con la llave pública del investigador responsable (`config/investigador.json`): ECDH P-256 efímero, HKDF-SHA-256 y AES-GCM de 256 bits (`src/transporte/cripto.js`). La tableta no puede abrir lo que exporta. El terapeuta entrega el archivo `lote-autipal-….json` al investigador.
- **Importar (`tools/importar.mjs`, en la computadora del investigador).** `node tools/importar.mjs --llaves investigador-privadas.json --base <carpeta> lote*.json`: descifra, comprueba las sumas y la cadena de auditoría (que continúe la ya importada de esa tableta), descarta duplicados y guarda en `<carpeta>/base.json` (con `ensayos.csv` y `sesiones.csv`). Un lote alterado, cortado o de otra llave se rechaza entero. Importar otra vez el mismo lote no cambia nada y deja el mismo recibo. Escribe un recibo firmado (ECDSA P-256) en `<carpeta>/recibos/`.
- **Recibo.** El terapeuta lo carga en «Cargar recibo o configuración». Si la firma es válida y el recibo es de un lote pendiente de esa tableta con los mismos ensayos, la tableta borra esos ensayos del registro (Arquitectura 9.3). De cada sesión del lote queda solo su resumen (Arquitectura 6.1; `src/historia.js`; `neuro-blueminds.resumenes`, cifrado), no sus ensayos: actividades y bandas recorridas, ensayos, válidos y calidad; los indicadores ya calculados; los bloques con las líneas que muestra «Sesiones»; por actividad, las proporciones de omisiones y prematuras de cada ventana con su calidad (línea base de la regulación), aciertos y respuestas (lectura de ACT-02), los contadores de dominio por ítem o concepto acumulados y los conceptos ya sondeados. Lo mínimo que se agrega, porque no sale de un resumen: la última presentación de cada ítem (si fue error, si fue sonda y la opción elegida; A10 mira la anterior aunque sea de otra sesión), de cada ensayo de ACT-07 que cuenta si la regla cambió, si acertó y su tiempo (el intervalo bootstrap de P10 necesita los ensayos en orden) y las medidas de la ficha de calidad. Con eso el panel, los indicadores, la regla de adaptación, el dominio, las sondas, la ficha de calidad y «Sesiones» dan lo mismo que con los ensayos (`test/historia.test.js` y `test/transporte.test.js`). El historial por ensayo con columnas reducidas que guardaban las versiones anteriores (`neuro-blueminds.historial`) se sigue leyendo, pero ya no se escribe. Una sesión que cambia después de exportarse (registros completados, marcas del panel) sale otra vez como versión nueva, sin duplicarse.
- **Aviso.** Si hay datos de niños sin recibo y pasaron 7 días o más sin exportar, el inicio lo avisa (Arquitectura 9.4). Además, si hay sesiones de niños que empezaron después de la última exportación, «Salida de datos» pide exportar el lote del día antes de guardar la tableta. Como la huella del último eslabón de la auditoría va en cada lote, exportar cada día con sesiones deja copia diaria de la auditoría en los días de trabajo: es la desviación de Arquitectura 10.1, que pide una copia diaria fuera del dispositivo.
- **Almacenamiento persistente (tanda 10).** Al crear o escribir el PIN, la aplicación pide al navegador que no borre los datos del sitio aunque le falte espacio (`navigator.storage.persist`), y «Salida de datos» dice si se concedió. Instalar la aplicación en la tableta suele permitirlo.
- **Configuración firmada (`tools/configuracion.mjs`).** `node tools/configuracion.mjs --llaves investigador-privadas.json entrada.json configuracion.json` firma el padrón (código, ícono, color, edad en meses, consentimiento, video, modo de fase y banda fija; nada más) y los resultados del entorno de análisis (modalidad con mejor desempeño y nivel B, con fecha). Al cargarla, la tableta queda en **modo de estudio**: el padrón, el consentimiento y el modo de fase son los de la configuración y el terapeuta no los cambia ni inscribe niños; el panel muestra esos resultados (plantillas MOD-01, MOD-02 y NVB-01). Una firma inválida, una configuración igual o más vieja o una para otra tableta se rechazan y quedan en la auditoría.
- **Modo de estudio y descargas.** En modo de estudio, las descargas sin cifrar (registro, sesiones, indicadores y cada sesión) solo llevan datos ficticios (demostración y modo experto), la auditoría no se descarga y «Borrar» solo borra lo ficticio (Arquitectura 9.2). La banda fija de cada niño la trae la configuración: en «Niños inscritos» el selector queda desactivado. Si no cargan las llaves del investigador, la tableta no sabe si tiene una configuración y se comporta como en modo de estudio (`modoEstudio` en `src/transporte/salida.js`). Sin configuración (prototipo para la revisión de expertos), las descargas siguen como antes, salvo la de indicadores, que en cualquier modo solo lleva las sesiones en las que el panel los muestra (la fase 3, la demostración y el modo experto; decisión R16).
- **Modo clínico (tanda 15; `src/modo-uso.js`).** Para usar AutiPal con los pacientes de un consultorio, fuera del estudio. Lo activa el administrador en «Ajustes → Personas y tableta» («Activar el modo clínico»; queda en la auditoría como `modo_uso`). En el modo clínico el terapeuta inscribe niños en «Niños inscritos» (código seudónimo, edad en meses, video y consentimiento; ningún dato que identifique), fija su modo de fase y su banda, y hace sesiones con las 17 actividades; los registros quedan cifrados con los PIN de las personas y el consultorio puede descargarlos. El modo de estudio (configuración firmada) manda sobre el clínico. Sin ninguno de los dos, la tableta está en **demostración**: solo el niño de demostración, la demostración y el modo experto. Reemplaza fuera del estudio la decisión P14.
- **Llaves.** El investigador genera las suyas con `node tools/llaves.mjs <carpeta privada>` y copia la pública a `config/investigador.json` antes de etiquetar la versión del estudio. Las del repositorio son de prueba (su privada está en `test/fixtures/llaves-prueba.json`); con ellas la tableta rechaza toda configuración firmada (no entra al modo de estudio) y «Salida de datos» avisa que no se usen con datos de niños reales.
- **Servidor (después del piloto).** `docs/servidor/contrato.yaml` (OpenAPI 3) define los mismos lotes, recibos y configuración como recursos; `docs/servidor/plan.md` dice qué cambia (solo el transporte), qué requisitos de Arquitectura 9.1 a 9.6 tendrá que cumplir el servidor y la lista de verificación de despliegue. `test/servidor-prueba.mjs` implementa el contrato en Node, sin dependencias, solo para las pruebas: `test/sincronizacion.test.js` comprueba cero pérdidas y cero duplicados con cortes de red al azar. No hay nada desplegado.

## Verificación (H8)

- **Integración (H8.3; Arquitectura 13.1; RF-02).** `test/integracion.test.js` simula 500 sesiones de 25 niños ficticios con la secuencia del estudio, más corta (familiarización, 5 sesiones de la fase 1, 4 de la fase 2, 8 de la fase 3 y 2 de cierre), con el motor real en tiempo simulado, la regla de adaptación, la envolvente, la alerta temprana y la auditoría, y comprueba que ningún campo obligatorio quede vacío. Qué campo es obligatorio y en qué condición está en `tools/campos-obligatorios.mjs`. `node tools/integracion.mjs` escribe el resultado en [`docs/verificacion/integracion.json`](docs/verificacion/integracion.json).
- **Verificación de la evolución (etapas 0 a 5, 10 dic 2026):** [`docs/verificacion/2026-12-evolucion.md`](docs/verificacion/2026-12-evolucion.md): pruebas, navegador, invariantes intactas y lo que queda sin verificar (publicar el intermediario, borradores reales, tabletas Android).
- **Seguridad (H8.5; Arquitectura 9.5).** Revisión con OWASP MASVS, perfil básico, adaptada a la web: [`docs/verificacion/masvs.md`](docs/verificacion/masvs.md), con sus hallazgos. Las comprobaciones automáticas están en `test/seguridad.test.js`. Desde esta revisión: espera creciente tras 5 PIN equivocados, política de seguridad del contenido en `index.html` (solo recursos propios y sin scripts en línea; conexiones solo propias, más el servidor intermediario del redactor si se publica, hallazgo H-10), sin referente al salir y sin arrancar dentro de un marco ajeno.
- **Informe de verificación (H8.6, borrador).** [`docs/verificacion/informe-verificacion.md`](docs/verificacion/informe-verificacion.md): requisito por requisito (RF-01 a RF-12 y RNF-01 a RNF-10), cómo se verificó, con qué prueba y qué queda pendiente de H7 (servidor), H8.2 (latencia), H8.4 (usabilidad) y H3.7 (R). `test/requisitos.test.js` agrega las pruebas de RF-01 (una actividad nueva solo con su ficha) y RNF-01 (reloj monótono).

## Cómo correrlo localmente

Los módulos de JavaScript no cargan desde `file://`, así que se necesita un servidor estático. Desde la carpeta del proyecto:

```
python3 -m http.server 8000
```

En Windows, el comando suele ser `python -m http.server 8000`. Después abre <http://localhost:8000>. Para probar en una tableta conectada a la misma red, abre `http://<IP-de-la-computadora>:8000`.

## Uso

1. **Inicio (para el adulto).** Tiene tres pasos: la actividad; los ajustes del bloque (modalidad, banda inicial y número de ensayos, y el volumen en AV), y la sesión (el participante y el modo experto). El participante es un niño inscrito (ver «Niños inscritos», más abajo) o la demostración, sin niño; no hay ningún campo de texto. Después se toca «Empezar», en la barra de abajo, que siempre está a la vista.
   - Solo aparecen las tres actividades del piloto, cada una en una tarjeta con un esquema de su pantalla y una línea que dice qué hace el niño.
   - «Así lo verá el niño» dibuja en chico un ítem de ejemplo de la banda elegida.
   - Si las opciones de la banda no caben en la pantalla a 2 cm, se avisa antes de empezar. El adulto puede volver o continuar de todos modos.
   - Mientras la ficha de la actividad no tenga revisión clínica registrada, el inicio avisa que solo sirve para demostración y pruebas.
   - Con niños inscritos hay que elegir a uno de forma deliberada; no hay ninguno preseleccionado.
   - Con un niño, antes del primer bloque aparece «¿Es este niño?» con su ícono y su color; hay que confirmar.
   - El consentimiento se comprueba al empezar cada bloque: si no está vigente, no se inicia.
2. **Referencia motora.** Al empezar cada sesión, antes del primer bloque, aparece un círculo liso en una celda de la pantalla (4 columnas por 3 filas) de 6 a 8 veces, con esperas de 800 a 1,500 ms, y el niño lo toca. La mediana de esos tiempos queda en `sesiones.csv` (`referencia_motora_ms`) y se reporta junto a la latencia de las actividades: no se resta.
   - Se hace en las sesiones con niño y en la demostración; **no** en el modo experto.
   - Si el niño no lo toca, el objetivo permanece 5 s y se registra como omisión (decisión R19, 8 dic 2026). En niños autistas de 3 a 6 años, el tiempo de respuesta a una luz que se toca fue de 1,551 ± 500 ms y a un estímulo visual, de 1,835 ± 758 ms (Yaseen et al., 2024); 5 s queda unas 4 desviaciones estándar por arriba de la media visual, así que casi ninguna respuesta lenta pero real se pierde como omisión. Se informa a los clínicos, que pueden objetar.
   - Los toques de menos de 150 ms (anticipatorios, el mismo umbral del Modelo matemático 3.3; decisión R19) se registran con su marca, se cuentan aparte y no entran en la mediana ni en el mínimo. Con tiempos de respuesta de un segundo o más a esta edad (Yaseen et al., 2024), un toque de menos de 150 ms no puede ser respuesta al estímulo; además, la pantalla táctil y el navegador alargan el tiempo medido (Pronk et al., 2020), así que el umbral sobre el tiempo bruto es conservador. La mediana, y no la media, protege la referencia de los valores extremos (Ratcliff, 1993).
   - Con menos de 5 toques válidos la referencia queda «no disponible» (`referencia_motora_ms` vacía) y la sesión continúa.
   - La pausa del terapeuta funciona igual: descarta la aparición en curso, que no se repite. Si se termina desde ahí, la sesión termina sin bloques.
3. **Sesión.** Es la pantalla del niño: fondo neutro y sin texto.
   - Antes de cada bloque se mide un segundo de cuadros. Si la pantalla dibuja a menos de 50 Hz (periodo mayor de 20 ms; suele ser el ahorro de energía), se avisa al adulto, que puede volver a medir o continuar de todos modos. Si continúa, la sesión queda con `advertencia_frecuencia` = `true`.
   - El botón del terapeuta está en la esquina superior derecha. **Se mantiene pulsado 0.8 s** y abre el **menú del terapeuta** (H2.4), que pausa la sesión. Ver «Menú del terapeuta», más abajo.
   - El ensayo en curso queda registrado como interrumpido y no se repite.
4. **Fin de bloque.** Aparece una pantalla de «terminamos», igual sin importar el desempeño. El adulto toca dos veces el botón de la esquina para ver el resumen.
5. **Resumen (para el adulto).** Es descriptivo: aciertos, omisiones y mediana del tiempo de respuesta, sin puntajes. Ahí el adulto elige el nivel de apoyo que dio en el bloque (ninguno, verbal, gestual o físico). Desde ahí se inicia otro bloque de la misma sesión o se termina la sesión.

En iPad, el sonido se activa con el toque en «Empezar»; antes de eso, Safari no permite reproducir audio.

**Sesión con un niño (H2.3).** Con un niño inscrito, el inicio no pide actividad, banda ni modalidad: muestra la **sesión completa** que corresponde a su modo de fase y el botón «Empezar la sesión». La estructura está en [`fichas/sesion.json`](fichas/sesion.json) y la lógica, en `src/fases.js`.
- **Modo de fase.** Cada niño tiene uno: familiarización, fase 1, fase 2, fase 3 o cierre (Arquitectura 14). Lo fija el investigador responsable en «Niños inscritos», junto con la banda fija de ACT-02 y ACT-07. En el estudio vendrán del servidor (decisión D6 pendiente). Un niño nuevo empieza en la familiarización.
- **Familiarización y banda inicial (decisión R6, 23 nov 2026; Protocolo 3.1, 3.2 y 4).** Primero ACT-01 en la banda mínima, con sus 10 ensayos. Criterio de inclusión (decisión R6b; Protocolo 4.2, criterio 4): al cerrar la sesión se cuentan los ensayos con respuesta, acertados o no y sin los interrumpidos, de toda la familiarización (ACT-01, ACT-02 y ACT-07 juntas; `ensayos_inclusion`); si son menos de 10 (`minimoEnsayosInclusion`), la pantalla de registros lo avisa (`aviso_inclusion`). Después, ACT-02 y ACT-07 por una escalera: desde B1, bloques de 10 ensayos por banda; con 8 aciertos o más de 10 sube a la banda siguiente, y se detiene en la primera banda no aprobada (o en B4). Al azar, 8 de 10 con 2 opciones tiene probabilidad 56/1024 ≈ 0.055; con 3, 201/59049 ≈ 0.003. La banda inicial de la fase 1 que propone la plataforma es la última aprobada (B1 si ninguna); al cerrar, el terapeuta la confirma o la cambia, y si la cambia escribe el motivo (`banda_inicial_cambios`). Queda en el padrón (la banda fija del niño) y en `banda_inicial_fase1`. A los 15 minutos la escalera no empieza otra banda, y la propuesta es la última aprobada hasta ahí. En la escalera, la banda B2 de ACT-07 se prueba como 5 + 5: una secuencia de 10 ensayos con cambio de regla en el ensayo 6 (decisión R6b; `escalera.composicion`); fuera de la escalera, B2 sigue siendo 15 + 15. Durante la escalera el menú no fija la banda (INV-7). Los parámetros están en `escalera` de `fichas/sesion.json`. Esto resuelve el Protocolo: 3.1 («fija, mínima») se refiere a ACT-01; 3.2 (elegir el nivel), a ACT-02 y ACT-07.
- **Plan.** Rutina de inicio, referencia motora, ACT-02 y después ACT-07 (en la familiarización, antes ACT-01 con 10 ensayos), y rutina de cierre. En la familiarización la banda es la mínima; en las fases 1, 2 y 3 y en el cierre, la fija del niño (o la mínima si no tiene). Fuera de la fase 2 la modalidad es AV, la presentación multimodal (pendiente de confirmar en `fichas/sesion.json`).
- **Fase 2, versión del Protocolo 3.3 (la que se usa).** ACT-02 se hace en dos bloques de 15 ensayos, uno en V y otro en AV, en la misma banda. La modalidad que abre se sortea en cada sesión, sin que una abra más de 2 sesiones seguidas. En las sesiones 1 a 6 los conceptos de la mitad A van en V y los de la B en AV; en las 7 a 12 se invierte. Los bloques de 15 son una excepción documentada al mínimo de 20 ensayos por bloque (Arquitectura 4.1).
- **Fase 2, versión del Catálogo 5.2 (alternativa).** Un bloque de 30 ensayos en el que cada mitad de conceptos va en su modalidad, en orden al azar. Se elige en la ficha de ACT-02 (`fase2.version`). Cada sesión registra qué versión usó (`fase2_version`).
- Todos los bloques se preparan antes de empezar: si falta una imagen o la voz, la sesión no empieza.

**Menú del terapeuta (H2.4; Arquitectura 8.1).** Se abre manteniendo pulsado 0.8 s el botón de la esquina, en los bloques, en la referencia motora y en las rutinas (`src/menu-terapeuta.js`). Abrirlo pausa la sesión. Cada acción toma uno o dos toques:
- **Reanudar** (1 toque).
- **Terminar el bloque** o **terminar la sesión** (2 toques): primero el motivo, de la lista, y después el botón. Sin motivo no se termina. Con «Terminar la sesión», la sesión con un niño salta a la rutina de cierre; en un bloque suelto, el resumen ya no ofrece otro bloque. Fuera de un bloque solo está «Terminar la sesión».
- **Fijar la banda** (1 toque): se usa desde el bloque siguiente de esa actividad; en la sesión con un niño, el bloque se arma de nuevo en esa banda. En la fase 3, desde ese momento la adaptación ya no cambia la banda de esa actividad (INV-5).
- **Desactivar o reactivar la adaptación** (1 toque). Desactivada, la envolvente bloquea todo cambio automático de banda (INV-5); las pausas se siguen ofreciendo.
- **Anular el último cambio de banda** (1 toque): revierte el último cambio, sea de la regla de adaptación o del terapeuta; la adaptación sigue como estaba. Decisión R14: anular una subida cuenta como bajada para INV-4 (no se vuelve a subir antes de 30 ensayos) y la subida anulada sigue contando entre las 4 de INV-3.
- **Marcar un episodio de desregulación** (1 toque): registra la hora (Protocolo 8.4). Al cerrar la sesión, el terapeuta los confirma (H2.6).
- En la fase 3 y en los bloques sueltos se puede fijar la banda. En la familiarización (la mueve la escalera, decisión R6), en las fases 1 y 2 y en el cierre la dificultad es fija (INV-7; Arquitectura 7.4): el menú no muestra los controles de banda, adaptación ni anular, y dice «En este modo de fase la banda es fija». Si llegara una orden así, no se ejecuta y queda registrada como bloqueada por INV-7.
- Para salir de la pantalla del niño al final, cuando aparece la pantalla de cierre, se toca dos veces el mismo botón de la esquina; el inicio lo explica junto a la pulsación prolongada (la pantalla del niño no lleva texto).
- Un aviso que devuelve al inicio (por ejemplo, sin audio) aparece arriba, debajo del título, y recibe el foco. Sin audio, la sesión completa pide subir el volumen y quitar el modo silencio (no deja elegir la modalidad, decisión R2).
- El menú también tiene el volumen de la voz, una nota opcional y, solo en modo experto fuera del piloto, la pausa guiada.
- Cada orden, incluida la de pausar al abrir el menú, queda en `ordenes_terapeuta` con su hora y el estado de la sesión.

**Límite de 15 minutos (H2.5; INV-8).** El uso de la plataforma se cuenta desde que empieza la sesión (`performance.now()`).
- Al llegar a 15 minutos no empieza ningún bloque nuevo: en la sesión con un niño se omiten los bloques que faltan, y su transición, y se pasa a la rutina de cierre; en los bloques sueltos, el inicio no deja empezar otro y el resumen no lo ofrece.
- El bloque que ya empezó termina. El niño no ve ningún aviso; el adulto lo ve en el menú del terapeuta y en el resumen.
- En `sesiones.csv` quedan `limite_15_min`, `bloques_omitidos` y `duracion_uso_ms`.

**Registros del terapeuta al cerrar (H2.6; Arquitectura 8.4).** Después de la rutina de cierre, el adulto toca dos veces la esquina y ve, en una sola pantalla, el resumen de cada bloque con su nivel de apoyo y los registros del terapeuta (`src/registros-terapeuta.js`). Los campos son los del Protocolo de validación (5.4 y 8):
- **Participación**, con la Pittsburgh Rehabilitation Participation Scale adaptada (PRPS), de 1 a 6 (decisión R9, 23 nov 2026). Cada valor se muestra con su ancla: 1 Ninguna, rechazó toda la sesión o no participó en ninguna actividad; 2 Escasa, rechazó o no participó en al menos la mitad de la sesión; 3 Regular, participó en la mayoría o en todas, pero sin esfuerzo sostenido o sin terminar la mayoría, o necesitó mucho estímulo; 4 Buena, participó en todas con buen esfuerzo y terminó la mayoría, pero no todas; 5 Muy buena, participó en todas con esfuerzo sostenido y las terminó todas, siguiendo las indicaciones de forma pasiva; 6 Excelente, además mostró interés activo (se acercó, inició o pidió seguir). La PRPS está validada en adultos en rehabilitación, con acuerdo entre evaluadores alto (Lenze, E. J., et al. (2004). The Pittsburgh Rehabilitation Participation Scale: reliability and validity of a clinician-rated measure of participation in acute rehabilitation. *Archives of Physical Medicine and Rehabilitation, 85*(3), 380–384); en niños se comprueba con el acuerdo que calcula el piloto.
- **Episodios de desregulación** (Protocolo 8.4): cada episodio marcado con el menú del terapeuta se confirma o no; los que no se marcaron durante la sesión se cuentan aparte.
- **Eventos adversos** (Protocolo 8.1 y 8.2): uno por uno, con hora, qué pasó (sin nombres ni datos personales), actividad en curso, banda, duración, medidas tomadas, gravedad (leve, moderado o grave) y relación con la plataforma (no relacionado, improbable, posible o probable).
- **Solo en la fase 3** (Protocolo 6.6): si consultó el panel, si la información contribuyó a alguna decisión y de qué tipo.
- «Guardar y terminar» pide lo que falte. «Completar después» guarda lo que haya y deja la sesión **incompleta**: en «Sesiones» aparece con la etiqueta «Incompleta» y el botón «Completar los registros». Las demostraciones y los bloques del modo experto no piden registros. Un evento adverso que aparece después (en las 24 horas siguientes o en el aviso semanal de la familia; Protocolo 8) se agrega desde «Sesiones» con «Agregar un evento adverso posterior». Cada campo de texto libre avisa que no lleve nombres ni datos personales (RNF-07).

**Sondas de generalización y presentación distribuida (Catálogo 5.2, 7.2 y 7.3).** Solo en ACT-02 y, en el piloto, solo en la fase 3 (`src/sondas.js`; `sondas` en la ficha de ACT-02 y `presentacionDistribuida` en `fichas/sesion.json`).
- El dominio se cuenta por concepto (`dominio.unidad` en la ficha), con el criterio de A9 y las sesiones anteriores del niño en este dispositivo.
- **Sondas:** en cada tramo de 10 ensayos, uno al azar se cambia por una sonda: el ítem de un concepto ya dominado, en la banda del bloque, con su tercer ejemplar como opción correcta. Cada concepto se sondea una sola vez, porque el ejemplar 3 deja de ser nuevo. La retroalimentación de la sonda no marca ninguna opción y dura lo mismo que la de un ensayo normal (decisión R5, 23 nov 2026): las pruebas de generalización se hacen sin corrección ni ayuda, marcar la correcta enseñaría el ejemplar 3 y con la misma duración el niño no distingue la sonda.
- **Presentación distribuida:** un concepto que alcanzó el dominio en una sesión de la fase 3 vuelve a aparecer 1, 3 y 7 sesiones después (contadas entre las sesiones del niño con ACT-02). Si ya estaba en el bloque solo se marca; si no, reemplaza un ensayo.
- El bloque sigue con 30 ensayos. Las sondas no entran en A1 a A10 ni en el dominio (parámetro `sondasEnIndicadoresDeSesion`; decisión R4).
- **IG** (precisión en sondas / precisión en práctica de las mismas bandas) e **IRet** (precisión en las reapariciones, por demora) son indicadores del nivel B: se calculan con `indiceGeneralizacion` y `retencion` para exportarlos y no se muestran.
- En una sesión cada concepto aparece una sola vez (Catálogo 5.2), así que el máximo de presentaciones por sesión de Arquitectura 4.7 es 1 y el dominio se acumula entre sesiones.

**Tema de imágenes (H2.7; Arquitectura 4.8).** En la sesión con un niño, el inicio tiene el selector «Tema de imágenes» (`src/temas.js`). Un tema solo reemplaza la ruta de cada imagen del banco por la de su tema: los ítems, el número y el orden de las opciones, la respuesta correcta y la banda no cambian (lo comprueba `test/temas.test.js` con ensayos reales de ACT-01 y ACT-02; ACT-07 dibuja sus tarjetas y ningún tema la cambia). Los temas están en [`fichas/temas.json`](fichas/temas.json). Por ahora solo existe `general`: los temas por intereses esperan las imágenes del banco. El tema queda en `tema_imagenes` de cada ensayo y de la sesión.

**Rutinas de la sesión (Catálogo 7.1).** La sesión con un niño siempre sigue el mismo orden, para que el niño anticipe lo que sigue (`src/rutinas.js`). La pantalla del niño no tiene texto.
- **Rutina de inicio** (6 s): con pictogramas, la secuencia de la sesión: la referencia motora (un dedo que toca un círculo), el esquema de cada actividad y el pictograma de «terminar», unidos por flechas. Es igual en todas las sesiones de un modo: en la fase 2, ACT-02 aparece una vez aunque tenga dos bloques.
- **Referencia motora**, como siempre.
- **Actividades en orden fijo**, con una **transición de 5 s** entre ellas que muestra el esquema de la actividad que sigue.
- **Rutina de cierre** (5 s): el pictograma de «terminar», que aparece con una transición de 300 ms. Es igual en todas las sesiones y no depende del desempeño; aparece aunque la sesión termine antes. El Catálogo pide «una animación breve»; para cumplir RNF-05 (nada destella ni se repite) es una sola transición.
- Después del cierre, el adulto toca dos veces la esquina para ver el resumen de la sesión, bloque por bloque, con el nivel de apoyo de cada uno.
- Los 6 s del inicio y los 5 s del cierre son una propuesta (`fichas/sesion.json`); el Catálogo solo fija la transición.

**Modo experto de la aplicación.** Es el interruptor «Modo experto» del encabezado de las pantallas del adulto (`src/modo-experto.js`). Empieza apagado y se guarda en este dispositivo (`localStorage`, clave `nbm.modoExperto`). Encendido, en el inicio aparece la casilla de la sesión en modo experto. Desde la tanda 15 ya no esconde actividades: las 17 se ven siempre.

**Sesión en modo experto.** Con el modo experto de la aplicación encendido, se elige en el inicio, antes de empezar la sesión, y solo con la demostración (sin niño). Permite elegir cualquier actividad, banda y modalidad. No hace la referencia motora.
- Durante el ensayo muestra el código del ítem en la esquina inferior izquierda.
- El botón «Siguiente» pasa al ítem siguiente sin esperar los tiempos; el ensayo en curso queda como interrumpido.
- Sus registros llevan un `sesion_id` que empieza con `EXP-`.

**Galería de ítems** (`#galeria`). Muestra todos los ítems por actividad y banda: el código, la consigna, las opciones con la correcta marcada y el estado de revisión. También incluye la ficha técnica de la actividad.
- Por defecto muestra solo la muestra para expertos; una casilla muestra todos.
- Los filtros quedan en el enlace, así que una vista se puede compartir. Por ejemplo, `#galeria?actividad=ACT-02&banda=B4&todos=1` o `#galeria?actividad=ACT-07&banda=B2&pareja=1`.

**Sesiones** (`#sesiones`). Cada sesión guardada en el dispositivo es una tarjeta con su fecha, su participante (por su ícono y su código abreviado, nunca por un dato personal), la referencia motora, sus pausas y el resumen de cada bloque, con las mismas líneas descriptivas del fin de bloque.

**Revisión clínica** (`#revision`). Dos clínicos califican los ítems de muestra antes del panel de expertos. Ver [Revisión clínica](#revisión-clínica).

**Niños inscritos** (`#ninos`). Es el padrón local del prototipo; en el estudio lo entrega el servidor (hoja de ruta, H7.4) y el terapeuta no cambia el consentimiento. La pantalla lo dice en una línea: la tableta no guarda quién es cada niño.
- Para inscribir solo se pide la edad en meses (de 48 a 131, es decir, de 4 a 10 años) y si la familia autorizó el video. El código, el ícono y el color los asigna la aplicación. No hay ningún campo de texto.
- El código tiene 128 bits (32 caracteres hexadecimales) y se muestra abreviado (por ejemplo, `7F3A-91C2`). El código completo está en cada fila, para que el investigador lo anote fuera de la aplicación; el registro guarda siempre el completo.
- El ícono es una forma (círculo, cuadrado, triángulo, estrella, rombo, corazón, luna o hexágono) con un color de una paleta apta para daltonismo. Mientras haya formas sin usar no se repite ninguna, así que la forma identifica al niño aunque no se distinga el color.
- El consentimiento es `vigente`, `suspendido` o `retirado`. Un niño nuevo queda vigente. Suspendido puede volver a vigente; retirado no se revierte en la tableta. Solo con consentimiento vigente se puede iniciar una sesión.
- El modo de fase y la banda fija de ACT-02 y ACT-07 se eligen en cada fila; los fija el investigador responsable (Arquitectura 14). Ver «Sesión con un niño».
- El padrón se guarda en el navegador del dispositivo y no se borra con «Borrar registro».
- Las sesiones empiezan con `S-` (niño inscrito), `DEMO-` (demostración) o `EXP-` (modo experto).
- No incluye todavía lo que decide la familia al retirar el consentimiento (conservar o eliminar los datos): necesita el servidor.

**Calibración** (`#calibracion`). Se hace una vez en cada dispositivo, antes de la primera sesión: se pone una regla física sobre la regla de 5 cm de la pantalla y se ajusta hasta que coincidan. Ver [Accesibilidad y seguridad sensorial](#accesibilidad-y-seguridad-sensorial).

**Créditos y licencias** (`#creditos`). Contiene el equipo, la marca y sus tipografías, los pictogramas propios y la licencia de cada parte del prototipo.

## Revisión clínica

Antes del panel de expertos, dos clínicos revisan los ítems de muestra (Catálogo, sección 5.4) en `#revision`, enlazada desde el menú del inicio y de la galería.

1. **Revisor.** Se escriben las iniciales y se elige la profesión: terapia de lenguaje, terapia ocupacional, psicología, terapia conductual u otra.
   - Las iniciales se guardan en mayúsculas y sin acentos.
   - El avance se guarda en el navegador por revisor: con las mismas iniciales se continúa donde se quedó, y dos revisores pueden usar el mismo dispositivo («Cambiar de revisor»).
   - Nada se envía a ningún servidor.
2. **Ítems.** Se recorren uno por uno los 70 ítems con `muestraExpertos` de ACT-01 (30) y ACT-02 (40).
   - Cada ítem se muestra como en la galería: código, concepto, consigna y opciones, con la correcta marcada.
   - **Estado** (obligatorio): Aprobado, Corregir o Retirar.
   - **Tipo de problema**, si es Corregir o Retirar (se pueden elegir varios): Ambiguo, otra opción también podría ser correcta; Imagen poco reconocible; Demasiado difícil para su banda; Demasiado fácil para su banda; No adecuado para niños de México; Molesto o aversivo; Otro.
   - **Comentario**, opcional.
   - «Anterior» y «Siguiente», una barra de avance (por ejemplo, «23 de 71 · 40 de 71 calificados») y la casilla «Ver solo los pendientes», que salta las tarjetas ya calificadas.
3. **Figuras de ACT-07.** Una tarjeta con las cuatro figuras en azul y en amarillo y los símbolos de regla (la mancha de color y la silueta gris de cada figura), con la misma calificación: ¿son reconocibles y se distinguen sin dudar?
4. **Decisiones.** Al final:
   - «el camión»: autobús urbano, camión de carga o quitar el concepto;
   - «el short»: se queda o cambiar por otra prenda (y cuál);
   - el pictograma de «tortilla»: sirve o no sirve;
   - un comentario general, opcional.
5. **Descarga.** «Descargar revisión (CSV)» guarda `revision-clinica-<iniciales>-<fecha>.csv`. Solo descarga cuando las 71 tarjetas tienen estado y las tres decisiones están elegidas; si falta algo, dice qué.

Columnas del CSV:

| Columna | Contenido |
|---|---|
| `revisor_iniciales`, `revisor_profesion` | El revisor. |
| `fecha_utc` | Momento de la descarga, en ISO 8601 UTC con «Z». |
| `version_app` | Versión de la aplicación. |
| `commit` | Commit publicado que vio el revisor; vacío en una copia local. |
| `item`, `actividad`, `banda`, `concepto` | El ítem. |
| `estado` | `Aprobado`, `Corregir` o `Retirar`. |
| `problemas` | Tipos de problema separados por «;». Vacío si el estado es Aprobado. |
| `comentario` | Comentario del revisor. |

Después de los 70 ítems vienen, en este orden, las filas `DECISION-camion`, `DECISION-short` (el comentario es la prenda propuesta), `DECISION-tortilla`, `FIGURAS-ACT07` y `COMENTARIO-GENERAL`. En las decisiones, `estado` es la opción elegida.

**Unir las revisiones.** Con dos o más archivos:

```
node tools/unir-revisiones.mjs revision-clinica-AB-2026-11-03.csv revision-clinica-CD-2026-11-04.csv
```

Escribe `revision-consolidada.csv` en la carpeta actual, con una fila por ítem: el estado, los problemas y el comentario de cada revisor (columnas con sus iniciales) y la decisión. También muestra en la terminal cuántos ítems quedan en cada caso.

- **Ítems y figuras de ACT-07:**
  - `Aprobado` si todos aprueban;
  - `Corregir` si alguno pide corregir y nadie pide retirar;
  - `Revisar en reunión` si alguno pide retirar o si a algún revisor le falta el ítem.
- **Decisiones** (camión, short, tortilla): la opción elegida si todos coinciden; si no, `Revisar en reunión`.

**Aplicar la revisión al banco.** Primero se resuelven en una reunión con los clínicos los casos `Revisar en reunión`, y la decisión acordada se escribe en la columna `decision` de `revision-consolidada.csv`: `Aprobado`, `Corregir` o `Retirar` en los ítems y las figuras, y la opción elegida en las decisiones. Después:

```
node tools/aplicar-revision.mjs revision-consolidada.csv \
  --revisor "AB=Nombre Apellido, terapia de lenguaje" \
  --revisor "CD=Nombre Apellido, psicología" \
  --fecha 2026-11-15
```

- Hay un `--revisor` por cada columna de iniciales del CSV, con el nombre completo y la profesión (el CSV solo trae las iniciales). La fecha es la de la revisión; si se omite, se usa la de hoy.
- Con `--prueba` muestra el resumen sin escribir nada.
- No aplica nada mientras quede un caso sin decisión final, falte el nombre de un revisor o el CSV mencione un ítem que no existe.

Qué hace:

- Escribe [`items/revision.json`](items/revision.json): el estado de cada ítem revisado (`aprobado`, `corregir` o `retirado`), con sus problemas, los comentarios de cada revisor y la fecha; el de las figuras de ACT-07; las tres decisiones, y las rondas de revisión. Una segunda ronda sustituye solo los ítems que revisa.
- Anota en la ficha de cada actividad revisada el revisor y la fecha (`revisionClinica`), sin cambiar nada más.
- Regenera `items/items.json`: cada ítem de ACT-01 y ACT-02 lleva `estadoRevision`.
- Muestra un resumen: cuántos ítems quedan en cada estado, los retirados y por corregir con sus motivos, y las decisiones.

Efecto en la aplicación:

- **Retirado:** el ítem no se usa en ninguna sesión, aunque siga en el banco y en la galería. Solo se retira ese ítem. Si el motivo apunta al concepto o a su imagen («Imagen poco reconocible», «No adecuado para niños de México», «Molesto o aversivo»), el resumen lo señala para decidir si se retira el concepto completo; eso se hace en `conceptos.json`.
- **Por corregir:** sigue en las sesiones mientras se corrige (por ejemplo, otra fotografía). Una vez corregido, vuelve a revisarse en una ronda nueva.
- **Sin revisión clínica:** los ítems fuera de la muestra (200 de 270). Arquitectura 13.4 pide revisar cada ítem antes del estudio: **ronda 2** (`#revision?ronda=2`, tanda 14; enlace en la pantalla del revisor) recorre esos 200 ítems igual que la ronda 1, sin figuras ni decisiones, con su propio avance guardado, y descarga `revision-clinica-ronda2-<iniciales>-<fecha>.csv`. Se une y se aplica con las mismas herramientas (`unir-revisiones.mjs` y `aplicar-revision.mjs`); la revisión de la ronda 1 se conserva.
- **Figuras de ACT-07 y decisiones:** se registran, pero no cambian nada solas. Cambiar figuras, colores, conceptos o pictogramas es una decisión clínica y se hace aparte, en la ficha o en `conceptos.json`.
- La galería muestra el estado de cada ítem, las notas de los clínicos y, en ACT-07, el estado de las figuras; se puede filtrar por estado (`#galeria?actividad=ACT-02&estado=retirado&todos=1`).
- Mientras una ficha no tenga revisor y fecha, el inicio avisa que la actividad solo sirve para demostración. Arquitectura 4.4 pide que la aplicación se niegue a cargarla; ese bloqueo se activará con el modo de fase del estudio (hoja de ruta, H2.3), para no impedir las demostraciones.

## Personas, autoprueba y cambio de tableta (tanda 13)

- **Personas con PIN propio (`src/almacen.js`; `#ajustes`).** Los registros se cifran con una llave de datos aleatoria de 256 bits, envuelta una vez por persona con la llave de su PIN (PBKDF2-SHA-256, 600,000 iteraciones, sal propia). **Los PIN los genera la tableta (tanda 14); nadie elige el suyo:** 8 dígitos con el generador criptográfico del navegador (cada dígito con la misma probabilidad; se descartan los triviales, como 11111111 o 12345678), mostrados una sola vez en dos grupos de 4 para anotarlos en papel; no se guardan ni entran a la auditoría. El primer PIN es del administrador, con su nombre o iniciales: la tableta lo muestra y pide escribirlo una vez para comprobar que quedó anotado. En «Personas y tableta» el administrador da de alta a cada terapeuta (con su PIN de administrador; la tableta genera el de la persona para entregárselo) o de baja (debe quedar al menos un administrador), genera un PIN nuevo para quien lo olvidó (el anterior deja de abrir), y cada quien puede pedir un PIN nuevo para sí con el actual. Con varias personas, la pantalla del PIN pide elegir quién es. Nombre y rol se guardan sin cifrar: no son datos de niños. La auditoría registra en cada entrada quién abrió la tableta, y la sesión, en `persona`. Una tableta de un solo PIN (versiones anteriores) se convierte al abrirla: su PIN pasa a ser el del administrador, sin volver a cifrar los registros.
- **Autoprueba de la tableta (`src/autoprueba.js`).** El retraso del dedo a la pantalla se mide con hardware una vez por modelo de tableta (H8.2), no en cada tableta. En cada tableta, al iniciar una sesión si no hay una autoprueba vigente (cambia la versión de la aplicación, el navegador o el modelo), se miden en 3 s los cuadros de la pantalla (menos de 2 % perdidos, RNF-03; 50 Hz o más) y la resolución del reloj (1 ms o menos); el retraso del audio que reporta el navegador se guarda sin ser criterio. Si no pasa, el adulto puede seguir, pero las sesiones de esa tableta no tienen indicadores de tiempo (A2, A3, A6 y A7; plantilla IND-07); los aciertos, las omisiones y el dominio se calculan igual. Resultado en la sesión (`autoprueba`) y en «Personas y tableta», con el botón para repetirla.
- **Latencia por modelo de tableta (tanda 14; H8.2; RNF-02; Arquitectura 5.3 y 13.2).** `#latencia` (enlace en «Personas y tableta») es la pantalla de la medición, que se hace una vez por modelo y nunca con niños. Modo **toque** (la medición oficial): pantalla negra; al tocar la mitad de abajo, el cuadro de arriba a la izquierda se pone blanco. Un montaje que no depende de la aplicación mide del toque al cambio: un Arduino con un piezo en el vidrio (el momento del toque) y un sensor de luz sobre el cuadro (`tools/hardware/latencia/latencia.ino`; los toques, con el dedo o con un servo y un lápiz capacitivo), o una cámara de 240 cuadros por segundo. Modo **audio**: el toque suena un clic y un micrófono sustituye al sensor de luz. Modo **aparicion** (comprobación): el cuadro aparece solo, con el mismo reloj que las actividades, y se mide lo que de verdad se le suma a `tr_bruto_ms`. Antes de los ensayos, la pantalla mide su frecuencia y sus cuadros perdidos (la autoprueba). La tableta descarga sus mediciones en un CSV; `node tools/latencia.mjs <tableta.csv> <arduino.csv o video.csv> [--fps 240] --responsable "Nombre"` las une ensayo por ensayo (al menos 100) y escribe en `config/latencias.json` lo que pide Arquitectura 5.3: modelo, versión de Android, frecuencia de pantalla, cuadros perdidos, media y desviación estándar del toque a la pantalla, si se admite (8 ms o menos), retraso del audio, método, fecha y responsable. Cada tableta toma la media de su modelo (`navigator.userAgentData`) como `latencia_dispositivo_ms`; un modelo sin medir, no admitido o medido con otra versión mayor de Android la deja vacía. «Personas y tableta» dice en cuál de esos casos está. Paso a paso en [`docs/pendientes-del-equipo.md`](docs/pendientes-del-equipo.md).
- **Cambio de tableta.** La tableta es el modelo y la pantalla (no el navegador). Si la sesión anterior del niño fue en otra tableta, la sesión lo guarda (`cambio_tableta`), y el panel no compara sus tiempos con una línea base medida en otra tableta (plantilla PNL-10). Los aciertos se siguen comparando.

## Decisiones de la tanda 12

Aplicadas en diciembre de 2026 con la recomendación de `Pendientes_clinicos_y_del_Modelo.md` (sección 3):

- **P6.** `peso_calidad` = foco × a tiempo × técnico; la anticipatoria ya no lo baja (parámetros 0.5.0).
- **P7 y P8.** Banda binomial para A4 y A5; banda mediana ± 3 MAD solo con las 5 sesiones de línea base (ver «Línea base y cambio»).
- **P9.** Con línea base, la señal de regulación pide además al menos 2 eventos del mismo tipo en la ventana.
- **P10.** Las lecturas de ACT-07 se calculan con los ensayos acumulados de la fase 3 hasta la sesión, cuando hay al menos 20 de cambio y 20 de repetición; llevan su intervalo de 95 % (bootstrap con semilla fija) y su n, y solo se dicen si el intervalo deja fuera el 0.
- **P11.** Si la regla cambió la banda durante el bloque, el resumen del bloque lo dice y ofrece anularlo con un toque (orden `anular_cambio_banda`, igual que desde el menú).
- **P12.** PIN nuevo de 8 dígitos o más.
- **P13.** El motivo del cambio de banda inicial (familiarización) y las medidas tomadas ante un evento adverso se eligen de listas cerradas (`MOTIVOS_BANDA` y `MEDIDAS` en `src/registros-terapeuta.js`); quedan por validar con el equipo clínico.
- **P14.** Sin la configuración firmada no se inscriben niños reales: solo el niño de demostración, la demostración y el modo experto.
- **P15.** La ficha de ACT-07 dice que en B1 la regla alterna entre color y forma de una sesión a otra (ya lo hacía `src/alternancia.js`).
- **P16.** La comparación con la línea base solo se dice cuando el cambio persiste 2 sesiones.

## Modo clínico y formato abierto (tanda 11)

Funciones del horizonte 1 del análisis de novedad. Lo que no está en el Protocolo queda en **modo clínico**: solo fuera del modo de estudio (sin configuración firmada), hasta que el Protocolo lo incluya. En modo de estudio no cambia nada de lo que se registra ni se mide. Sus textos salen de plantillas fijas (`src/clinico/plantillas.json`); nunca texto generado.

- **Ficha de calidad del dato (`src/clinico/ficha-calidad.js`).** Al cerrar cada sesión, en el resumen: ensayos válidos, cuadros perdidos, latencia del dispositivo (o «todavía no medida») y, donde el panel muestra indicadores (decisión R16), fuera de tarea, acierto con intervalo de Wilson y mediana del tiempo de respuesta con su intervalo por estadísticos de orden. Sin colores: cada dato lleva uno de tres estados con texto neutral, comparado con las sesiones anteriores del mismo niño (al menos 5; mediana ± 3 MAD): «supera la variación habitual», «dentro de la variación habitual» o «faltan datos». El índice de cambio fiable (Jacobson y Truax, 1991) está preparado y apagado (`RCI_ACTIVO = false`) hasta tener la fiabilidad del piloto (R12 y R17).
- **Comparaciones n-de-1 (`src/clinico/n-de-1.js`).** Lista cerrada de preguntas (fotografía o pictograma; con o sin audio; nivel de apoyo). Las dos condiciones se alternan al azar entre bloques (diseño de tratamientos alternantes; mitad de cada una y no más de 2 bloques seguidos de la misma), y el resultado es la diferencia con su intervalo de 95 % (bootstrap por bloques con semilla fija) y una prueba de aleatorización exacta sobre todas las secuencias posibles, con el texto «Comparación de condiciones de la tarea, no prueba de un tratamiento». La fase 2 (V frente a AV) usa el mismo cálculo con el esquema pareado (en cada sesión se intercambian las dos modalidades). La pregunta del nivel de apoyo es micro-aleatorización: el Protocolo 3.7 la excluye del estudio. Pantalla `#clinico?nino=…` (tanda 12; enlace desde el panel del niño, solo fuera del modo de estudio): el terapeuta elige la pregunta, la actividad y 4, 6 u 8 bloques; el plan sale al azar entre las secuencias válidas con semilla fija. «Preparar ese bloque» deja listo el inicio con el niño, la actividad y la modalidad. Cada bloque nuevo del niño en la actividad ocupa el lugar siguiente si su condición es la que toca; si no, queda fuera del plan con su motivo (con la pregunta del apoyo, el bloque espera a que se marque su nivel de apoyo). El resultado sale con todos los bloques del plan, con las plantillas NDE. La pregunta de fotografía o pictograma no se puede crear todavía: ninguna actividad del piloto cambia la imagen de la consigna.
- **Apoyo por ensayo (`src/clinico/apoyo.js`; columna `apoyo`).** Nivel de apoyo de cada ensayo (ninguno, gestual, verbal o físico), desempeño con y sin apoyo (acierto con Wilson) y, con dos observadores, acuerdo y kappa de Cohen. Opcional y siempre apagado en modo de estudio (el Protocolo 5.4 registra el apoyo por bloque, `nivel_apoyo`). En `#clinico` se elige el nivel que marca el botón (o se apaga). Durante el bloque, un botón discreto abajo a la izquierda marca el ensayo en curso; al terminar el bloque, los ensayos marcados quedan con ese nivel y los demás con «ninguno» en la columna `apoyo`. El toque no llega al motor. Un segundo observador anota después, ensayo por ensayo, en `#clinico` (fila de la sesión, `apoyo_segundo_observador`); la pantalla muestra el desempeño con y sin apoyo y el acuerdo (plantillas APO).
- **Formato abierto (`docs/datos/`).** `diccionario.md` (cada columna del registro, de sesiones, de indicadores y de los lotes, con tipo, unidad y regla) y los esquemas JSON en `docs/datos/esquemas/`, generados con `node tools/diccionario.mjs` desde las tablas de este README y los datos de la aplicación. `test/formato-abierto.test.js` falla si no están al día, si una columna exportada no tiene descripción o si un archivo exportado no cumple su esquema. `CITATION.cff` y `docs/datos/licencia-propuesta.md` quedan como propuesta: la licencia del código y el DOI los decide Luis.
- **Investigación (`docs/investigacion/`).** `prerregistro-alerta-temprana.md` (idea 6: hipótesis, variables ya registradas, análisis de R13 recalculado solo con los ensayos previos a cada episodio y criterios de éxito, listo para OSF; nada se muestra durante el piloto, INV-9) y `consejo-asesor.md` (idea 8: papel, composición, qué revisa y cómo se reconoce la participación; sin datos personales).

## Modelos del modo clínico (tanda 15)

Por decisión de Luis (8 dic 2026), los modelos del anexo M del Documento Maestro se calculan en la tableta, **solo fuera del modo de estudio** y en un Web Worker (`src/modelos/trabajador.js`), para que no detengan la interfaz (Arquitectura 6.1 los dejaba al entorno de análisis; el estudio sigue usando solo los indicadores del Protocolo). Pantalla `#modelos?nino=…` (botón «Modelos del niño» en el panel). Todo sale del registro local, con semilla fija (el mismo registro da los mismos resultados). Cada resultado lleva su intervalo de 95 % y su n; por debajo de su mínimo dice «No disponible» y por qué. **Describen; no deciden ni cambian nada de la sesión** (como la alerta temprana, INV-9), y no diagnostican.

El **catálogo de modelos** ([`docs/modelos/catalogo.md`](docs/modelos/catalogo.md), etapa 4) da para cada uno su pregunta, variables, supuestos, mínimo, estimación, incertidumbre, prueba sintética, límites, criterio de validación y condición para habilitarlo, y los modelos que se evaluaron y no se agregaron (estados latentes, jerárquicos, clasificación). `test/etapa4.test.js` comprueba que sus mínimos sean los del código. El entrenamiento de la predicción guarda también su calibración en la validación por niño (pendiente e intercepto de la recalibración logística).

| Modelo | Dónde | Qué da | Mínimo | Archivo |
| --- | --- | --- | --- | --- |
| Ex-Gaussiana (M2.1) | Cada actividad | μ, σ y τ (cola lenta) en ms, máxima verosimilitud e intervalo bootstrap | 150 tiempos válidos (τ depende de la cola) | `src/modelos/tiempos.js` |
| Difusión EZ (M2.2; Wagenmakers et al., 2007) | Ensayos de dos opciones | Deriva v, separación a y tiempo no decisional; reproduce el ejemplo del artículo (v = .100, a = .140, Ter = .300) | 100 ensayos | `src/modelos/tiempos.js` |
| Curva de adquisición (M4.1) | Cada actividad | Techo λ y ritmo α por presentación, con el azar g de cada ítem | 60 presentaciones | `src/modelos/aprendizaje.js` |
| Refuerzo de dos tasas (M4.3) | ACT-12 | α⁺, α⁻ y β por máxima verosimilitud, intervalos por aproximación de Laplace | 40 elecciones | `src/modelos/aprendizaje.js` |
| Retención (M4.5) | Reapariciones a 1, 3 y 7 sesiones | Aciertos por demora, R∞ y constante T | 3 demoras con 5 o más | `src/modelos/aprendizaje.js` |
| Matriz de confusión (M7.3) | ACT-14 | Emoción del rostro → emoción elegida | 20 respuestas | `src/modelos/datos.js` |
| Tendencia con filtro de Kalman (M8.1) y puntos de cambio (M8.4) | A1 a A5 por actividad | Nivel y pendiente con intervalo; sesiones donde empieza un tramo nuevo (segmentación binaria con BIC) | 4 sesiones | `src/modelos/longitudinal.js` |
| Cambio fiable (M8.2) | A1 y A2 | RCI de Jacobson y Truax | Solo con la fiabilidad test-retest del piloto ≥ 0.75 (Modelo 6.3); hoy no disponible | `src/modelos/longitudinal.js` |
| Red de indicadores (M13) | Entre sesiones | Correlaciones parciales con contracción; solo los pares con intervalo que deja fuera el 0. Exploratoria | 15 sesiones | `src/modelos/longitudinal.js` |
| IRT (M14) | Cada actividad | Habilidad θ (EAP, 3PL con g = 1/opciones) | Banco calibrado fuera de la tableta (`node tools/calibrar-irt.mjs registro-*.csv` → `config/modelos.json (campo banco)`, Rasch); hoy no disponible | `src/modelos/irt.js` |
| Red bayesiana de estado | Última sesión por actividad | Probabilidad de cansancio y de desregulación con cinco señales que ya se miden (enlentecimiento, sin respuesta, anticipatorias, variabilidad y señal de regulación), inferencia exacta. **Parámetros propuestos, sin validar**: se calibran con los episodios que marque el terapeuta | Una señal con datos | `src/modelos/estado.js` |
| Predicción entrenada (M8.3) | Próxima sesión | Probabilidad de terminar antes, regresión logística. **La aplicación no trae modelo**: se entrena fuera con datos reales (`node tools/entrenar-prediccion.mjs --sesiones … --indicadores …` → `config/modelos.json (campo prediccion)`, validación cruzada agrupada por niño) y solo se usa con 200 sesiones o más y AUC ≥ 0.70 | — | `src/modelos/prediccion.js` |

**Redactor con IA (`src/modelos/redactor.js`; reforzado en la etapa 1).** Capa opcional: AutiPal mide, guarda y muestra todo sin conexión y sin IA. La tableta **nunca** guarda ni manda la clave del servicio de IA: habla solo con un servidor intermediario (del consultorio o de Neuro-BlueMinds) que guarda la clave, fija las instrucciones y el modelo, vuelve a limpiar lo que recibe, limita el uso y no registra el contenido. Hay uno de referencia, sin dependencias, en [`docs/servidor/redactor/`](docs/servidor/redactor/), con dos formas de correrlo sobre el mismo núcleo (`nucleo.mjs`): gratis en Cloudflare Workers (`worker.mjs`, `wrangler.toml`) o en un servidor propio con Node (`servidor.mjs`). Su guía explica paso a paso la opción gratuita; el servidor es gratis, pero el servicio de IA se paga por uso. Su dirección se publica con la aplicación (`node tools/redactor-origen.mjs https://…` escribe `config/redactor.json` y autoriza solo ese origen en la política de seguridad del contenido); sin ella, el redactor no aparece. El administrador lo activa en «Personas y tableta» y, si el servidor lo pide, escribe el código de acceso del consultorio (no es la clave del servicio de IA). En `#modelos`, el terapeuta elige una de ocho tareas fijas (etapa 5; `DEFINICION_TAREAS` en `src/modelos/redactor.js`): informe descriptivo, resumen de lo observado en las sesiones, qué mide cada indicador, explicar la incertidumbre, comparar periodos (medianas de la primera y la segunda mitad, calculadas en la tableta), diferencias entre condiciones (planes n-de-1 cerrados, con su aviso), hallazgos para la reunión clínica y preguntas para el terapeuta. Cada tarea manda solo los datos que usa, sin el código del niño, fechas ni notas, y se ve antes lo que se manda; las tareas sin datos aparecen deshabilitadas con el motivo. El intermediario acepta solo esas tareas y pone su texto fijo; el servicio de IA no calcula nada. El borrador sale marcado como asistido por IA, no se guarda en el registro y en la auditoría queda solo cuántos caracteres salieron y a qué servidor. Nunca en el modo de estudio.

**Correcciones de la etapa 1** ([auditoría](docs/revision/2026-12-auditoria-evolucion.md)): los modelos usan solo ensayos sin apoyo del terapeuta y dicen cuántos dejaron fuera (doble canal); la ex-Gaussiana y EZ usan una sola banda, la de más ensayos, y la dicen; el cambio fiable se mide contra la línea base del Protocolo (D3); la red bayesiana (0.2.0-propuesta) juzga A3 a A5 con la misma banda de línea base del panel, no lee sesiones de calidad menor de 0.80 y dice cuánto movió cada señal cada probabilidad.

**Límites.** τ resume las respuestas muy lentas y se asocia con momentos de distracción, pero no mide un solo proceso; los parámetros de difusión dependen de la tarea. Con un solo niño y pocas sesiones, la red y los puntos de cambio son inestables. Un tramo nuevo puede venir de otra tableta, una pausa larga o un cambio de banda. Nada de esto se ha validado todavía con niños: se valida en el piloto.

## Plan de aprendizaje: motor de inteligencia adaptativa (etapa 7)

En el modo clínico y en la demostración, el panel de cada niño tiene **Plan de aprendizaje** (`#aprendizaje?nino=CÓDIGO`). El motor (`src/inteligencia/`) lee el historial del niño, estima el estado de cada habilidad del mapa (`config/mapa-habilidades.json`) y la dificultad de cada actividad, y propone para la sesión siguiente qué hacer, por qué, con qué datos, con qué incertidumbre y cómo se sabrá si sirvió. El profesional acepta, modifica o rechaza cada propuesta; la decisión queda registrada con lo que se observe después (descriptivo, no causal). Dentro de la sesión no cambia nada: la única adaptación automática sigue siendo la regla C8 con su envolvente. Apagado en el modo de estudio. Todo es propuesta sin validar con niños.

Documentos: `docs/architecture/adaptive-learning-engine.md` (contratos y uso), `docs/architecture/skills-graph.md`, `docs/ai/recommendation-engine.md`, `docs/ai/guardrails.md`, `docs/models/catalogo-ampliado.md` (27 componentes; se genera con `node tools/catalogo-ampliado.mjs`), `docs/decisiones/registro.md` y los demás de `docs/vision`, `docs/education`, `docs/privacy`, `docs/validation` y `docs/launch`.

## Revisión de expertos (tanda 10; tanda 15)

Desde la tanda 15 (decisión de Luis, 8 dic 2026) ya no hay formularios para los especialistas (el F3 y el de opinión se quitaron con sus herramientas): ellos ven la plataforma completa en vivo y dicen qué está bien, qué está mal y qué cambiar. Lo que decidan sobre cada ítem e imagen se registra con la revisión clínica (`#revision`, desde Ajustes → Personas y tableta). La validez de contenido se fundamenta con la literatura ya investigada, sin índice I-CVI (decisión de Luis, 10 dic 2026): [`docs/validez/contenido.md`](docs/validez/contenido.md).


- **Niño de demostración.** «Crear niño de demostración» (inicio) siembra un niño ficticio (código `demo-nino`, ícono de estrella verde) con 12 sesiones del simulador con el motor real: familiarización, 5 de la fase 1 (la línea base), 2 de la fase 2 y 4 de la fase 3 (`config/demo-historia.json`, generado con `node tools/demo-historia.mjs`). Así el experto ve el panel con indicadores, comparación con la línea base y adaptaciones sin hacer 15 sesiones, y puede seguir haciendo sesiones con él. Sus sesiones son `DN-…`: tienen historia de niño, pero nunca salen en un lote y en modo de estudio se descargan como datos ficticios. «Borrar el niño de demostración» lo quita con sus sesiones y sus ensayos. Al cargar una configuración firmada se quita con toda su historia, y en modo de estudio no se puede crear: no convive con los niños del estudio.

## Pruebas

Requiere Node.js 20 o posterior. No hay dependencias que instalar.

```
npm test
```

(equivale a `node --test`). Las pruebas cubren:

- la máquina de estados: los seis estados, la omisión, los toques, la pausa, el audio y el fallo técnico;
- partes de `src/app.js`, que monta la aplicación al importarse: `test/ayudas/extraer-funcion.mjs` extrae una función y la ejecuta con dobles mínimos (`test/app-ejecucion.test.js`, `test/resumen-bloque.test.js`);
- el registro, el selector, la validación de fichas y el resumen;
- las reglas de las bandas y de los conceptos;
- las secuencias de ACT-07 y `check-items`;
- los requisitos de tamaño y movimiento de la hoja de estilos;
- fuera de tarea y la frecuencia de la pantalla;
- la referencia motora con tiempo simulado: plan de 6 a 8 apariciones, esperas, mediana, toques anticipatorios, mínimo de 5 toques válidos, permanencia, toques fuera, pausa y terminar;
- el padrón de niños: código de 128 bits, ícono y color sin repetirse, edad, consentimiento, quién puede participar y que el padrón no tiene ni puede recibir un dato que identifique al niño;
- la exportación de la revisión clínica, la regla para unir revisiones y su aplicación al banco (con el CSV de ejemplo `test/revision-consolidada-ejemplo.csv`): estados, casos sin resolver, rondas, fichas anotadas y que ningún ítem retirado entre en una sesión.
- la envolvente de seguridad: cada invariante, la huella SHA-256 (vectores de FIPS 180-4) y la prueba por propiedades con 1 millón de sesiones simuladas (tarda unos 30 segundos);
- las señales de alerta temprana y que ninguna salida depende de ellas;
- el panel del terapeuta: cada frase contra su plantilla, lecturas no permitidas, qué se ve en cada fase, banda de variación (a mano y por simulación) y marcas.
- la reproducción de 20 de 20 sesiones simuladas y la integración con 500 sesiones sin campos obligatorios vacíos (tarda unos 2 minutos);
- la seguridad: PIN con espera creciente, política de seguridad del contenido, qué se guarda fuera del almacén cifrado, escape de lo que escribe el terapeuta y sin conexiones a otros sitios.

Antes de publicar, corre también `npm run check-items`.

**Verificación automática.** En cada envío a cualquier rama y en cada pull request, GitHub Actions ([`.github/workflows/verificacion.yml`](.github/workflows/verificacion.yml)) corre, en Node 20 y 22:

1. `npm test`;
2. `npm run check-items`;
3. `node tools/build-items.mjs` y `node tools/build-posteriores.mjs`, y falla si cambia algún archivo de `items/` o `assets/`: así detecta un banco desactualizado o editado a mano, el del piloto o el de las actividades posteriores.

El resultado aparece en la pestaña Actions y en cada pull request. Para que GitHub no permita unir a `main` un cambio con la verificación fallida, el dueño del repositorio activa una regla en Settings → Rules → Rulesets (rama `main`, «Require status checks to pass», con las dos verificaciones de Node).

## Arquitectura

El motor ejecuta la ficha. La secuencia del ensayo y el registro no tienen código propio por actividad; cada actividad solo aporta cómo se dibuja su pantalla.

```
index.html                    Página única
src/app.js                    Sesión, pausa, fin de bloque y resumen; rutas
src/catalogo.js               Actividades del piloto y pantalla de cada una
src/inicio.js                 Inicio en tres pasos
src/previa.js                 «Así lo verá el niño»: ítem de ejemplo en chico
src/ajuste-pantalla.js        Aviso cuando las opciones no caben a 2 cm
src/sesiones.js               Página #sesiones
src/resumen.js                Líneas del resumen de un bloque
src/html.js                   Utilidades para armar HTML (escape, miniaturas)
src/paginas.js                Encabezado, galería, calibración y créditos
src/revision.js               Revisión clínica de ítems (pantalla; ronda 1, la muestra, y ronda 2, el resto del banco)
src/revision-datos.js         Revisión clínica: ítems, faltantes y CSV
src/revision-estado.js        Estado de revisión clínica para el inicio y la galería
src/revision.css              Estilos de la revisión clínica
src/latencia.js               Prueba de latencia (#latencia) y latencia por modelo de tableta
src/ninos.js                  Padrón de niños: código, ícono, color, edad, consentimiento, modo de fase y banda fija
src/fases.js                  Modos de fase, plan de la sesión con un niño, fase 2 y límite de 15 minutos
src/plan-pantalla.js          La sesión completa que el inicio muestra para un niño
src/rutinas.js                Rutinas de inicio y de cierre y transición entre actividades
src/menu-terapeuta.js         Menú del terapeuta: pulsación prolongada, acciones y su registro
src/registros-terapeuta.js    Registros del terapeuta al cerrar: participación, episodios, eventos adversos y decisiones
src/temas.js                  Tema de imágenes por intereses: elegirlo y aplicarlo sin cambiar el ítem
src/sondas.js                 Sondas de generalización y presentación distribuida; IG e IRet
src/adaptacion.js             Regla de adaptación (propone) y señal de regulación
src/envolvente.js             Envolvente de seguridad: INV-1 a INV-9, órdenes del terapeuta y huella de los parámetros
src/huella.js                 SHA-256 y JSON canónico (huella de los parámetros, INV-6)
src/alerta.js                 Señales de alerta temprana: solo observación, nunca se muestran ni se usan
src/panel/                    Panel del terapeuta: plantillas fijas, historial, línea base, gráficas (fuera del estudio), pantallas y marcas
src/version.js                Versión y commit publicados (pie del adulto y CSV de expertos)
src/indicadores/              Indicadores del núcleo: parámetros, estadística, A1 a A10 y dominio
src/ninos-pantalla.js         Pantalla #ninos y confirmación «¿Es este niño?»
src/ninos.css                 Estilos del padrón
src/referencia.css            Estilos del objetivo de la referencia motora
src/frecuencia.js             Aviso de frecuencia de pantalla baja antes de cada bloque
src/styles.css                Estilos: marca AutiPal en el adulto, pantalla del niño neutra, temas claro y oscuro, unidad --cm
src/engine/trial.js           Máquina de estados del ensayo y ejecución del bloque
src/engine/clock.js           Medición del tiempo: performance.now, cuadros, foco
src/engine/audio.js           Audio de las consignas: Web Audio y voz del navegador
src/voz-grabada.js            Aviso y resumen de las actividades que requieren la voz grabada (ACT-15)
src/pausa-permiso.js          Cuándo se puede abrir la pausa guiada (ACT-17)
src/modo-experto.js           Modo experto de la aplicación: qué actividades se muestran
src/engine/logger.js          Registro por ensayo; almacenamiento local; CSV y JSON
src/engine/selector.js        Selección de ítems por banda, con semilla
src/engine/quality.js         Reglas de calidad y resumen descriptivo
src/engine/referencia.js      Referencia motora: plan, ejecución y resumen
src/engine/ficha.js           Carga y validación de fichas
src/activities/seleccion.js   Pantalla de consigna y opciones (ACT-01 y ACT-02)
src/activities/cambia-regla.js  Pantalla de tarjeta y cajas, y figuras SVG (ACT-07)
src/activities/referencia.js  Pantalla del objetivo de la referencia motora
src/activities/demora.js      Pantalla de ACT-09: muestra, pausa en blanco y opciones
fichas/                       Ficha técnica de cada actividad (JSON), estructura de la sesión (sesion.json) y temas de imágenes (temas.json)
config/latencias.json         Latencia del toque a la pantalla por modelo de tableta (tools/latencia.mjs). Hoy, vacía
config/investigador.json      Llaves públicas del investigador (cifrar lotes; comprobar recibos y configuración). Hoy, de prueba
src/demo.js                   Niño de demostración: crearlo con su historia y borrarlo
config/demo-historia.json     Historia sembrada del niño de demostración (tools/demo-historia.mjs)
src/transporte/               Salida y entrada de datos (D6): formato, cifrado y firmas, transportes «archivo» y «servidor», importación
items/                        Conceptos, banco de ítems generado y licencias de cada archivo
tools/build-items.mjs         Genera items/items.json y los marcadores provisionales
tools/check-items.mjs         Verifica archivos y licencias del banco
tools/ejemplo-registro.mjs    Genera docs/ejemplo-registro.csv
tools/simular-piloto.mjs      Simula bloques del piloto; test/fixtures guarda lo que registraba el motor antes de la tanda 2
tools/build-posteriores.mjs   Genera items/items-posteriores.json (actividades de uso posterior)
tools/medir-escenas.mjs       Mide a tamaño real si las escenas de ACT-04 se distinguen
tools/sonidos.mjs             Mide y corrige la sonoridad y el inicio de los sonidos de ACT-05
tools/unir-revisiones.mjs     Une las revisiones clínicas en revision-consolidada.csv
tools/aplicar-revision.mjs    Aplica la revisión consolidada al banco y a las fichas
tools/demo-historia.mjs       Genera config/demo-historia.json
tools/llaves.mjs              Genera las llaves del investigador responsable
tools/latencia.mjs            Une la prueba #latencia con el montaje y escribe config/latencias.json
tools/redactor-origen.mjs     Publica el servidor intermediario del redactor y lo autoriza en la política de seguridad
tools/hardware/latencia/      Programa del Arduino para medir la latencia (piezo, sensor de luz o micrófono, servo opcional)
tools/importar.mjs            Importa lotes cifrados y escribe los recibos firmados (computadora del investigador)
tools/configuracion.mjs       Prepara y firma la configuración de las tabletas
assets/                       Imágenes, pictogramas, audios, marca (assets/marca) y tipografías (assets/fonts)
docs/                         Registro de ejemplo, medidas de escenas (ACT-04) y sonidos (ACT-05), verificación (docs/verificacion) y servidor posterior (docs/servidor)
test/                         Pruebas (node --test)
.github/workflows/            Verificación automática en GitHub Actions
```

Cada tipo de pantalla (`src/activities/`) aporta dos funciones: `toTrials` convierte los ítems de un bloque en ensayos, y `createView` dibuja la consigna, las opciones y la retroalimentación. Todo lo demás (tiempos, toques, audio, registro) lo hace el motor.

### Estructura del ensayo

| Estado | Qué ocurre | Duración |
|---|---|---|
| 1. Intervalo | Pantalla neutra | `intervaloMs` (1000 ms) |
| 2. Consigna | Pictograma o muestra; en AV, además la voz | V: `consignaVMs` (1500 ms). AV: hasta que termina el audio (tope de 5 s) |
| 3. Opciones | Aparecen las opciones; la consigna sigue visible | Hasta la respuesta o `limiteRespuestaMs` (10 s) |
| 4. Respuesta | Primer toque sobre una opción, o la omisión | — |
| 5. Retroalimentación | Un marco suave alrededor de la opción correcta, igual en acierto, error u omisión | `retroalimentacionMs` (1000 ms) |
| 6. Cierre | Se guarda el registro completo del ensayo | — |

Reglas de toque:

- Un toque fuera de las opciones nunca anula una respuesta; solo se registra en `toques_fuera`.
- El primer toque sobre una opción es la respuesta. Otro toque sobre una opción a menos de 100 ms de la respuesta se ignora y se cuenta en `toques_repetidos`.
- Si dos dedos tocan a la vez opciones distintas, cuenta el de `event.timeStamp` más temprano y el otro se cuenta como repetido.

Audio en AV:

- Si el dispositivo no tiene audio (ni archivos ni voz del navegador), el bloque AV no empieza y se avisa al adulto: «No hay audio disponible en este dispositivo. Use la modalidad visual o revise el volumen.»
- Si el audio no arranca o falla a mitad del bloque, el ensayo continúa, pero se registra con `fallo_tecnico` = `true` y `peso_calidad` = 0. Si no arrancó, `audio_fuente` es `"ninguna"`.

### Fichas técnicas

Cada ficha es un archivo JSON. La aplicación rechaza cargar una ficha incompleta y muestra en pantalla qué campo falta.

| Campo | Descripción |
|---|---|
| `id`, `version`, `nombre` | Identificación de la actividad y de la versión de la ficha. |
| `objetivo` | Qué registra la actividad. |
| `paradigma` | Paradigma experimental en que se basa. |
| `tipoRespuesta` | Siempre `"seleccion_unica"`: el primer toque sobre una opción es la respuesta. |
| `bandas` | Lista de bandas. Cada una tiene `id`, `opciones` (número de opciones), `descripcion` y sus parámetros propios. |
| `modalidades` | `["V", "AV"]`: solo visual, o visual con voz. |
| `ensayosPorBloque` | Ensayos de un bloque. |
| `limiteRespuestaMs` | Tiempo máximo para responder, desde que aparecen las opciones (10000). |
| `intervaloMs` | Pantalla neutra entre ensayos (1000). |
| `consignaVMs` | Duración de la consigna en modalidad V (1500). |
| `retroalimentacionMs` | Duración de la retroalimentación (1000). |
| `consignaAV` | Texto de la voz. Puede ser un texto o un objeto con variantes. |
| `lecturasPermitidas` | Qué se puede decir a partir del registro. |
| `lecturasNoPermitidas` | Qué no se puede concluir. El resumen de la aplicación nunca usa estas frases. |
| `contraindicaciones` | Cuándo no usar la actividad o cuándo los datos no son interpretables. |
| `revisionClinica` | `{ "revisor": "", "fecha": "" }`. Vacío hasta la revisión clínica; lo llena `tools/aplicar-revision.mjs`. |

Campos opcionales que usa el motor:

- `fases`: fases y número de ensayos, según el Catálogo de actividades.
- `pantalla`: tipo de pantalla que dibuja la actividad.
- `resumen`: frase descriptiva del fin de bloque.
- `itemsPorBanda`.
- `repetirItems`: si es `false`, ningún ítem se repite en la sesión.
- `barajarOpciones`: si es `false`, las opciones conservan su posición.
- `disposicion`, en cada banda: filas x columnas de las opciones, por ejemplo `"1x4"` o `"2x2"`.

Los textos clínicos (objetivo, paradigma, fases, lecturas y contraindicaciones) se copian tal cual del Catálogo de actividades (sección 5). `revisionClinica` queda vacío hasta la revisión clínica, y solo lo cambia `tools/aplicar-revision.mjs`.

**Versión de cada ficha.** Cualquier cambio de contenido de una ficha (`fichas/*.json`) crea una versión nueva (Arquitectura 6.2), porque cada ensayo guarda `version_ficha`. `fichas/huellas.json` anota la versión y el SHA-256 del contenido de cada ficha, con las claves ordenadas y sin `version` ni `revisionClinica`. La prueba `test/huellas-fichas.test.js` falla si el contenido cambió y la versión no. Al cambiar una ficha: sube su `version` y corre `node tools/huellas-fichas.mjs`; la herramienta no anota una ficha que cambió sin subir de versión. ACT-02 pasó a 0.2.0 por el campo `fase2` de la tanda 3.

### Registro

Hay dos archivos de exportación:

- **Registro por ensayo:** una fila por ensayo. Se descarga con «Descargar registro (CSV)» y «(JSON)».
- **Sesiones:** una fila por sesión. Se descarga con «Descargar sesiones (CSV)» (ver [Sesiones](#sesiones)).

Ambos viven en memoria y en el almacenamiento local del navegador. Cualquier campo que no esté en sus listas de columnas se descarta antes de guardar. Si una columna no tiene valor, queda vacía.

[`docs/ejemplo-registro.csv`](docs/ejemplo-registro.csv) es una sesión simulada de 10 ensayos de ACT-01, para revisar el formato sin correr la aplicación. A propósito incluye:

- un error y una omisión;
- un toque fuera de las opciones y un toque repetido;
- una respuesta anticipatoria y una pausa;
- un audio sin evento de fin y un fallo de audio.

Se regenera con `node tools/ejemplo-registro.mjs`.

**Posiciones.** Las opciones se numeran por filas, de izquierda a derecha y de arriba abajo, empezando en 1. En `1x4` las posiciones son 1, 2, 3 y 4 de izquierda a derecha; en `2x2`, 1 y 2 son la fila de arriba, y 3 y 4 la de abajo. `pos_correcta`, `pos_distractores` y `opcion_elegida` usan esta numeración.

Todos los tiempos `t_*` están en milisegundos, en el reloj monótono del navegador (`performance.now()`; el cero es la carga de la página). Sirven para restarse entre sí dentro de la misma sesión.

Al exportar (CSV y JSON), los tiempos se redondean a 0.1 ms: las columnas `t_*` y `*_ms`, y los tiempos dentro de `toques_fuera` y `pausas`. En memoria y en el almacenamiento del dispositivo se guarda el valor completo.

| Columna | Contenido |
|---|---|
| `sesion_id` | Identificador aleatorio de la sesión. Empieza con `S-` (niño inscrito), `DEMO-` (demostración) o `EXP-` (modo experto). |
| `bloque`, `ensayo` | Número de bloque en la sesión y de ensayo en el bloque. |
| `codigo_nino` | Código seudónimo aleatorio de 128 bits (32 caracteres hexadecimales) del niño inscrito; `DEMO` en demostración y en modo experto. |
| `dispositivo` | Modelo de la tableta (de `navigator.userAgentData`, porque Chrome para Android ya no lo trae en el userAgent; «desconocido» si el navegador no lo da), userAgent y tamaño de pantalla (`src/dispositivo.js`). |
| `version_app`, `actividad`, `version_ficha` | Versiones y actividad. |
| `version_parametros` | Versión de los umbrales del motor: anticipatoria (150 ms), toque repetido (100 ms), tope del audio (5 s), tope de la decodificación (1 s), periodo de cuadro máximo (20 ms) la regla de fuera de tarea (3 MAD escaladas, mínimo 10 ensayos) y los de la referencia motora (6 a 8 apariciones, esperas de 800 a 1,500 ms, permanencia de 5 s (decisión R19), anticipatoria de 150 ms y mínimo de 5 toques válidos). Vale `0.4.0` desde la tanda 11 (la anticipatoria se decide con el tiempo corregido cuando hay latencia del dispositivo; una consigna sin inicio ni fin es fallo técnico; los cuadros perdidos se cuentan uno por uno). |
| `item` | Código del ítem, por ejemplo `ACT01-B2-05`. En ACT-07 incluye la secuencia y el ensayo: `ACT07-B2-04-07`. |
| `banda`, `modalidad` | Banda y modalidad (`V` o `AV`). |
| `modo_fase` | En la sesión con un niño, su modo de fase: `familiarizacion`, `fase1`, `fase2`, `fase3` o `cierre` (Arquitectura 14). En los bloques sueltos de la demostración y del modo experto, `prototipo`. |
| `tema_imagenes` | Tema de imágenes de la sesión (H2.7; `fichas/temas.json`). Por ahora solo existe `general`, el banco sin cambios; también en los bloques sueltos. |
| `n_opciones` | Número de opciones. |
| `disposicion` | Filas x columnas de las opciones: `1x2`, `1x3`, `1x4` o `2x2`. |
| `pos_correcta` | Posición de la opción correcta. |
| `pos_distractores` | Lista JSON de `{id, pos}`: qué distractor quedó en qué posición. |
| `t_consigna_inicio`, `t_consigna_fin` | Cuadro en que aparece la consigna y fin de ese estado. |
| `t_audio_inicio`, `t_audio_fin` | Inicio programado del audio y su evento de fin. Las columnas de audio (de `t_audio_inicio` a `audio_fin_por_tope`) quedan vacías en modalidad V. |
| `audio_fuente` | `archivo`, `sintesis` (voz del navegador, de inicio impreciso) o `ninguna`. |
| `audio_latencia_ms` | Latencia de salida de audio del dispositivo, si el navegador la informa. |
| `audio_fin_por_tope` | `true` si el evento de fin del audio no llegó en 5 s. En ese caso `t_audio_fin` queda vacío. Vacío en V y si el audio no arrancó. |
| `t_opciones_insercion`, `t_opciones` | Inserción de las opciones y cuadro en que aparecen en pantalla. |
| `decodificacion_ok` | `true` si las imágenes de las opciones se decodificaron durante la consigna; `false` si fallaron o no terminaron en 1 s después de la consigna (las opciones aparecen de todos modos). Vacío en ACT-07, que no usa imágenes. |
| `t_toque` | `event.timeStamp` del primer `pointerdown` sobre una opción. |
| `t_retro_inicio`, `t_retro_fin` | Retroalimentación. |
| `opcion_elegida`, `acierto`, `omision` | Posición tocada; si fue la correcta; si no hubo respuesta en 10 s. |
| `opcion_elegida_id` | Identificador de la opción tocada, por ejemplo `gato-1` o, en ACT-07, `barco-amarillo`. |
| `toques_fuera` | Lista JSON de `{t, x, y}` de los toques fuera de las opciones. |
| `toques_repetidos` | Toques sobre una opción ignorados por llegar a menos de 100 ms de la respuesta, incluido el segundo dedo en un toque multitáctil. |
| `perdida_foco` | `true` si la página se ocultó o perdió el foco durante el ensayo. |
| `cuadros_perdidos`, `cuadros_total` | Cuadros que debieron dibujarse y no se dibujaron (un intervalo de k periodos cuenta k − 1, cuando pasa de 1.5 periodos), y total de cuadros esperados en el ensayo. Desde la tanda 11; antes, cada pausa contaba como un solo cuadro perdido. |
| `periodo_cuadro_ms` | Mediana de los intervalos entre cuadros (`requestAnimationFrame`) durante el ensayo: unos 16.7 ms a 60 Hz y 33.3 ms a 30 Hz. |
| `interrumpido` | `true` si el terapeuta pausó durante el ensayo. Ese ensayo no se repite. |
| `fallo_tecnico` | `true` si el audio de la consigna AV no arrancó o falló, o si el navegador nunca confirmó que empezó a sonar y tampoco avisó el fin (llegó al tope de 5 s: no se sabe si el niño oyó la consigna). En las actividades que requieren la voz grabada (ACT-15), también si la consigna sonó con la voz del navegador (`audio_fuente = sintesis`): ese ensayo nunca queda como válido. |
| `tr_bruto_ms` | `t_toque − t_opciones`. |
| `latencia_dispositivo_ms` | Latencia del toque a la pantalla del modelo de la tableta: la media de `config/latencias.json` (prueba `#latencia` con montaje externo; Arquitectura 5.3 y 13.2). Vacía si el modelo no está medido, no se admitió (desviación estándar de más de 8 ms, RNF-02) o se midió con otra versión mayor de Android. |
| `tr_corregido_ms` | `tr_bruto_ms − latencia_dispositivo_ms`. Vacío si no hay latencia. |
| `anticipatoria` | `true` si el tiempo de respuesta es menor de 150 ms: `tr_corregido_ms` si hay latencia del dispositivo y, si no, `tr_bruto_ms` (Modelo 3.3; Arquitectura 5.2). |
| `fuera_de_tarea` | `true` si ln(RT) está a más de 3 MAD de la mediana, según el Modelo matemático (3.2 y 3.3). Detalles abajo. |
| `fuera_de_tarea_provisional` | `false` si `fuera_de_tarea` se calculó al cerrar la sesión; `true` si la sesión seguía abierta al exportar. |
| `peso_calidad` | Foco (0 o 1) × proporción de cuadros a tiempo × técnico (0 si hubo fallo técnico). Desde la decisión P6 (parámetros 0.5.0) la respuesta anticipatoria no lo reduce: ya sale de las latencias y cuenta en A4. |
| `t_muestra_fin` | Solo ACT-09: cuadro en que la muestra ya no se ve. La quita el motor, no la pantalla: en cada cuadro (`requestAnimationFrame`) mira si el siguiente llega a `t_consigna_inicio` + 2 s, con medio cuadro de margen; en ese cuadro la quita y guarda el timestamp del cuadro siguiente, como `t_opciones`. La pausa en blanco real es `t_opciones − t_muestra_fin`. Vacía en las demás actividades y si se pausó mientras se veía la muestra. Va al final para que las columnas anteriores no cambien de lugar. |
| `mitad_fase2` | Solo en la fase 2, en ACT-02: la mitad de conceptos del ítem (`A` o `B`). En las sesiones 1 a 6 la mitad A va en V y la B en AV; en las 7 a 12, al revés. Vacía en lo demás. |
| `sonda` | `true` si el ensayo es una sonda de generalización (Catálogo 7.3): la opción correcta es el ejemplar reservado de un concepto dominado y la retroalimentación no señala ninguna opción. Su `item` es el del ítem de práctica con `-S3` al final. |
| `reaparicion` | 1, 3 o 7 si el ensayo es una reaparición de la presentación distribuida (Catálogo 7.2): ese concepto alcanzó el dominio hace ese número de sesiones. Vacía en lo demás. |
| `apoyo` | Nivel de apoyo del ensayo (`ninguno`, `gestual`, `verbal` o `fisico`) si el terapeuta lo marcó con el apoyo por ensayo (modo clínico, tanda 11); vacía si no se marcó y siempre vacía en modo de estudio. |

Solo `tr_bruto_ms`, `tr_corregido_ms`, `anticipatoria`, `fuera_de_tarea` y `peso_calidad` se calculan a partir de otras columnas; todo lo demás se guarda tal como se midió.

**Fuera de tarea.**

- RT es `tr_corregido_ms`; si está vacío, `tr_bruto_ms`.
- MAD = 1.4826 × mediana de |ln(RT) − mediana(ln RT)|. Un ensayo queda fuera de tarea si |ln(RT) − mediana| > 3 × MAD.
- La mediana y la MAD se calculan por actividad dentro de la sesión (todos los bloques de esa actividad), sin mezclar actividades.
- Solo entran, y solo se marcan, los ensayos con respuesta, no anticipatorios, sin interrupción ni fallo técnico. Los demás quedan vacíos.
- Si la actividad tiene menos de 10 ensayos válidos en la sesión, la columna queda vacía.
- Se calcula una sola vez, al tocar «Terminar sesión», y ese valor ya no cambia. Si se exporta una sesión que sigue abierta (o que nunca se terminó, por ejemplo porque se cerró la página), el valor se calcula solo para el archivo y se marca como provisional.

**Columnas agregadas a la especificación original** (aprobadas en la revisión del motor):

| Columna | Motivo |
|---|---|
| `disposicion` | Hace explícito cómo se numeran las posiciones. |
| `audio_latencia_ms` | La medición del audio pide registrar `outputLatency`, que no tenía columna. |
| `audio_fin_por_tope` | Distingue un audio sin evento de fin; en ese caso `t_audio_fin` queda vacío y no se rellena con la hora del tope. |
| `cuadros_total` | Permite recalcular `peso_calidad` desde el CSV. |
| `fallo_tecnico` | Marca los ensayos AV en que el audio no arrancó o falló. |
| `decodificacion_ok` | Muestra si las imágenes de las opciones estaban decodificadas antes de insertarlas. |

### Sesiones

Una fila por sesión, en este orden:

| Columna | Contenido |
|---|---|
| `sesion_id`, `codigo_nino`, `dispositivo` | Como en el registro por ensayo. |
| `inicio`, `fin` | Fecha y hora en ISO 8601, en UTC y con «Z» (por ejemplo, `2026-10-30T02:30:04.785Z`), del inicio del primer bloque y del fin del último. Solo identifican la sesión; las duraciones se miden con `performance.now()`. |
| `ensayos` | Ensayos registrados en la sesión, incluidos los interrumpidos. |
| `pausas` | Lista JSON de `{bloque, ensayo, duracion_ms}`: en qué ensayo se pausó y cuánto duró la pausa. `bloque` 0 es la referencia motora, y entonces `ensayo` es el número de aparición del objetivo. |
| `terminada_antes` | `true` si el adulto terminó un bloque o la sesión desde el menú del terapeuta. |
| `motivo_terminacion` | Motivo elegido al terminar el bloque o la sesión: «Desregulación o malestar del niño», «Cansancio o falta de interés», «Petición del niño o de la familia», «Fallo técnico», «Decisión clínica» u «Otro». |
| `nota_terminacion` | Nota opcional de hasta 80 caracteres, sin nombres ni datos personales. |
| `nivel_apoyo` | Lista JSON de `{bloque, nivel}`. El adulto lo elige en el resumen de cada bloque (en la sesión con un niño, en la pantalla de registros): `ninguno`, `verbal`, `gestual` o `físico`. |
| `frecuencia_hz` | Frecuencia de la pantalla: 1000 / mediana de `periodo_cuadro_ms` de la sesión, redondeada. |
| `proporcion_periodo_lento` | Proporción de ensayos con `periodo_cuadro_ms` mayor de 20 ms. |
| `advertencia_frecuencia` | `true` si el adulto continuó después del aviso de frecuencia baja. |
| `referencia_motora_ms` | Mediana, en ms, del tiempo del toque al objetivo desde el cuadro en que aparece, con los toques válidos. Es bruta (no se le resta la latencia del dispositivo) y se reporta junto a la latencia de las actividades sin restarse. Vacía si hubo menos de 5 toques válidos («no disponible»), en el modo experto o si la sesión se terminó durante la referencia. |
| `referencia_motora_n` | Toques válidos: con tiempo, sin anticipar y sin pausa. El mínimo para tener referencia es 5. |
| `referencia_motora_anticipados` | Toques de menos de 150 ms desde la aparición (mismo umbral de respuesta anticipatoria del Modelo matemático 3.3). Se registran y se cuentan aparte; no entran en la mediana ni en el mínimo. |
| `referencia_motora_toques` | Lista JSON de las 6 a 8 apariciones: `aparicion`, `pos` (celda, por filas), `tr_ms` (vacío si no hubo toque), `x`, `y` (del toque), `anticipatorio`, `omision`, `interrumpida` (pausa) y `fuera`, los toques fuera del objetivo, con `t_ms` respecto de la aparición (o del inicio de la espera si `antes` es verdadero), `x` e `y`. |
| `modo_fase` | Modo de fase de la sesión con un niño (el de su padrón). Vacío en los bloques sueltos de la demostración y del modo experto. |
| `fase2_version` | Solo en la fase 2: `protocolo` (dos bloques de 15, uno por modalidad) o `catalogo` (un bloque de 30 con V y AV mezclados), según la ficha de ACT-02. |
| `fase2_sesion` | Solo en la fase 2: número de la sesión de fase 2 del niño (1 a 12), contado con las sesiones anteriores de este dispositivo. |
| `fase2_bloque` | Solo en la fase 2: bloque del análisis, 1 (sesiones 1 a 6) o 2 (7 a 12). |
| `fase2_primera` | Solo en la fase 2: modalidad que abrió la sesión, sorteada sin que una abra más de 2 sesiones seguidas. |
| `plan_sesion` | Lista JSON de los bloques planeados, en orden: `actividad`, `banda`, `modalidad` (`V`, `AV` o `mixta`), `ensayos` y, en la fase 2, `mitad` o `mitades`. |
| `pasos_sesion` | Lista JSON de los pasos de la sesión con un niño, en orden: `paso` (`rutina-inicio`, `referencia`, `bloque`, `transicion` o `rutina-cierre`), `inicio_ms` y `fin_ms` desde el inicio de la sesión y, según el paso, `bloque`, `actividad`, `modalidad` o `siguiente`. |
| `ordenes_terapeuta` | Lista JSON de las órdenes del menú del terapeuta: `hora` (ISO 8601, solo para identificarla), `ms` desde el inicio de la sesión, `accion` (`pausar`, `reanudar`, `terminar_bloque`, `terminar_sesion`, `fijar_banda`, `desactivar_adaptacion`, `reactivar_adaptacion`, `anular_cambio_banda` o `episodio_desregulacion`), `detalle` (el motivo, o el cambio de banda `{actividad, de, a}`), `bloqueada` (el invariante que la bloqueó, por ejemplo `INV-7`, o vacío), y el estado en ese momento: `bloque` (0 en la referencia; vacío en las rutinas), `ensayo`, `modo`, `banda` y `adaptacion`. Para reproducir la sesión (H6.4): `propuestas_previas` (decisiones de la regla que había), `ensayos_validos` (de la actividad en la sesión) y `actividad`. |
| `limite_15_min` | `true` si la sesión llegó a los 15 minutos de uso (INV-8). |
| `bloques_omitidos` | Lista JSON de los bloques planeados que no se hicieron, con `actividad`, `modalidad` y `motivo`: `limite_15_min` o `sesion_terminada` (desde el menú). |
| `duracion_uso_ms` | Tiempo de uso de la sesión con un niño, de la rutina de inicio al fin de la rutina de cierre. |
| `participacion` | Participación según la PRPS adaptada, de 1 a 6 (H2.6; decisión R9). Vacía hasta registrarla. |
| `episodios_confirmados` | Lista JSON de los episodios marcados con el menú: `hora`, `ms`, `bloque`, `ensayo` y `confirmado` (`true` si el terapeuta lo confirmó al cerrar). |
| `episodios_no_marcados` | Episodios de desregulación que el terapeuta no marcó durante la sesión (0 o más). |
| `eventos_adversos` | Lista JSON de eventos: `hora` (HH:MM), `descripcion` (hasta 120 caracteres, sin datos personales), `actividad` (o `fuera` si ocurrió en las 24 horas siguientes), `banda`, `duracion_min`, `medidas`, `gravedad` (`leve`, `moderado` o `grave`) y `relacion` (`no_relacionado`, `improbable`, `posible` o `probable`). |
| `consulto_panel` | Solo en la fase 3: `true` o `false`. |
| `decision_informada` | Solo en la fase 3: `true` si la información del panel contribuyó a alguna decisión. |
| `tipo_decision` | Solo en la fase 3 y con decisión: `ajustar el objetivo`, `cambiar el material`, `cambiar el nivel de apoyo`, `cambiar la duración de la actividad`, `comentar con la familia` u `otra`. |
| `registros_completos` | En la sesión con un niño: `false` desde que empieza hasta que se guardan los registros completos; `true` después. Vacío en las demostraciones y el modo experto. |
| `registros_hora` | Fecha y hora (ISO 8601) del último guardado de los registros, completos o no. |
| `tema_imagenes` | Tema de imágenes elegido para la sesión con un niño (el mismo de cada ensayo). |
| `banda_inicial_fase1` | Solo en la familiarización: objeto JSON `{actividad: banda}` con la banda inicial de la fase 1 que el terapeuta confirmó o eligió al cerrar (por ejemplo, `{"ACT-02":"B2","ACT-07":"B1"}`). La misma banda queda en el padrón del niño. |
| `version_indicadores` | Versión de los indicadores con que se calcula la sesión (`VERSION_INDICADORES`, Arquitectura 6.2). |
| `adaptacion_propuestas` | Solo en los modos adaptativos (fase 3): lista JSON de propuestas de la regla de adaptación, una por ventana de 10 ensayos válidos (y una sin ventana por una orden de malestar al final del bloque): `bloque`, `actividad`, `ventana`, `ensayos` (primero y último), `precision`, `omisiones`, `prematuras`, `senal` (`omisiones`, `prematuras`, `terapeuta` o vacío), `criterio_senal`, `accion` (`subir`, `mantener`, `bajar` o `pausa_y_bajar`), `motivo`, `regla`, `banda_actual`, `banda_propuesta`, `ejecutada` (`true` si la envolvente la ejecutó; `false` si la bloqueó o no había banda a la cual moverse), `invariante` (el que la bloqueó, o vacío), `motivo_no_ejecutada`, `pausa_ofrecida`, `banda_resultante`, `ensayos_validos` (de la actividad en la sesión), `uso_ms` (tiempo de uso de la sesión, para INV-8), `adaptacion_activa` y `version_regla`. |
| `escalera_familiarizacion` | Solo en la familiarización: lista JSON de las bandas de la escalera, en orden: `actividad`, `banda`, `ensayos`, `aciertos` y `aprobada` (decisión R6). |
| `banda_inicial_propuesta` | La banda inicial de la fase 1 que propuso la plataforma por actividad: la última aprobada, o B1. |
| `banda_inicial_cambios` | Lista JSON de los cambios del terapeuta a la propuesta: `actividad`, `propuesta`, `elegida` y `motivo`. Vacía si confirmó todas. |
| `ensayos_inclusion` | Solo en la familiarización: ensayos con respuesta, acertados o no y sin los interrumpidos, de toda la sesión (ACT-01, ACT-02 y ACT-07 juntas; decisión R6b). |
| `aviso_inclusion` | `true` si `ensayos_inclusion` es menor de 10 (criterio de inclusión, Protocolo 4.2, criterio 4; se decide al cerrar la sesión). |
| `huella_parametros` | Huella SHA-256 (hexadecimal) de los parámetros de la regla de adaptación y de la envolvente cargados al iniciar la sesión con un niño (INV-6; H4.5). |
| `envolvente_bloqueos` | Acciones automáticas que la envolvente bloqueó en la sesión. |
| `aviso_bloqueos` | `true` desde el tercer bloqueo: el panel avisa al terapeuta (Arquitectura 7.4). |
| `alerta_temprana` | Solo observación (H4.4; decisión R13; INV-9): lista JSON por actividad con `residuos`, `ventana`, `ventanas`, `tau_rho`, `tau_v`, `c_rho`, `c_v`, `cuantil`, `senal`, `sensibilidad` (lo mismo con ventanas de 1/4 y 3/4), `tres_errores_seguidos` (`senal`, `ensayo`, `bloque`), `version` y `solo_observacion`. Nunca se muestra ni se usa. |
| `marcas_observacion` | Marcas del panel (H5.5): lista JSON de `actividad`, `indicador`, `coincide` (`true` o `false`), `comentario` y `hora`. Solo datos: no cambian parámetros ni indicadores. |
| `autoprueba` | Resultado de la autoprueba de la tableta vigente al iniciar la sesión (tanda 13): `apta`, `motivos`, `fecha` y `version`; desde la v5, también `detalle` (periodo de la pantalla, cuadros perdidos, resolución del reloj y retraso del audio), `calibracion` (px por cm y fecha) y `banco` (versión del banco de ítems), para el certificado de medición. Con `apta` = `false`, la sesión no tiene indicadores de tiempo (A2, A3, A6 y A7). Vacía en las sesiones anteriores a la tanda 13. |
| `persona` | Identificador de la persona que abrió la tableta con su PIN (tanda 13). Su nombre y su rol están solo en la tableta; la auditoría registra el mismo identificador en cada entrada. |
| `cambio_tableta` | `true` si la sesión anterior del mismo niño fue en otra tableta (otro modelo o pantalla). El panel no compara sus tiempos con una línea base medida en otra tableta. |
| `apoyo_segundo_observador` | Modo clínico: nivel de apoyo que anotó un segundo observador, lista JSON de `bloque`, `ensayo` y `nivel`. El del terapeuta va en la columna `apoyo` del registro. |

## Indicadores del núcleo (H3)

Funciones puras en `src/indicadores/`, sin DOM, para calcular en la tableta lo que pide Arquitectura 6.1: A1 a A8 y A10 por actividad, A9 acumulando las sesiones previas del niño, y A11 y A12 sobre sus actividades y sesiones. El terapeuta los ve en el panel solo en la fase 3 (ver «Panel del terapeuta»). «Descargar indicadores (CSV)», en el panel del registro, los calcula desde el registro por ensayo y `sesiones.csv`.

- **Parámetros** (`src/indicadores/parametros.js`). Todos los umbrales, mínimos de datos y constantes, cada uno con la sección del Modelo matemático o la decisión de la que sale. El código de los indicadores no tiene números propios; una prueba lo revisa. Cada indicador tiene su versión de definición (`VERSIONES`, Arquitectura 6.2).
- **Resultado.** Cada indicador da `{ id, nombre, valor, ic, n, disponible, motivo, version }`. Si no cumple su mínimo de datos (Modelo 4.1) o la calidad media de la sesión es menor de 0.80 (Modelo 3.4 y 7.2), queda `disponible: false`, sin valor ni intervalo, y `motivo` dice por qué (por ejemplo, «19 ensayos; el mínimo es 20»).
- **Ensayos que entran.** Se excluyen de todos los indicadores los ensayos con interrupción técnica (Modelo 3.3; Arquitectura 5.2): pausa, pérdida de foco o fallo técnico. Los cuadros perdidos no excluyen el ensayo (decisión R7, 23 nov 2026): no cambian si la respuesta fue correcta y solo bajan el peso de calidad (Modelo 3.4). Para las latencias (A2, A3, A6 y A7) el ensayo sale solo si las opciones aparecieron tarde, con más de 2 cuadros entre `t_opciones_insercion` y `t_opciones` (con el `periodo_cuadro_ms` del ensayo, o 1000/60 ms si falta); las pérdidas de cuadros importan sobre todo en el momento de aparición (Anwyl-Irvine et al., 2021). El umbral por tableta se fija con H8.2. Las sondas de generalización tampoco entran (parámetro `sondasEnIndicadoresDeSesion`). Para la latencia, además, se excluyen las omisiones, las anticipatorias, las fuera de tarea y las de aparición tardía; el tiempo es `tr_corregido_ms` si existe y si no `tr_bruto_ms`. La calidad de la sesión es la media de `peso_calidad` de sus ensayos, sin los interrumpidos por la pausa.

| Indicador | Cálculo | Intervalo (decisión D2) | Mínimo |
|---|---|---|---|
| A1 PA | (p − azar)/(1 − azar), azar = 1/G (con G distinto entre ensayos, la media de 1/G), sobre los ensayos con respuesta: las omisiones no entran (decisión R3) | Wilson sobre p, transformado | 20 ensayos con respuesta |
| A2 LPR | exp(mediana de ln RT), en ms | Estadísticos de orden sobre ln RT | 20 válidos |
| A3 IVI | 1.4826 · mediana \|ln RT − mediana\| | Bootstrap | 30 válidos |
| A4 IRP | Anticipatorias / ensayos | Wilson | 20 ensayos |
| A5 IOM | Omisiones / ensayos. Se reporta siempre junto a A1 (decisión R3) | Wilson | 20 ensayos |
| A6 IFC | Pendiente de Theil-Sen de ln RT sobre el tiempo, en ln(ms) por minuto desde el primer ensayo de la actividad; solo con la banda constante | Tau de Kendall (Sen, 1968) | 30 válidos en 5 min |
| A7 PES | Mediana del RT de aciertos tras error − la de aciertos tras acierto, en el mismo bloque; error = respuesta incorrecta | Bootstrap estratificado | 10 de cada tipo |
| A8 IRPE | Aciertos en el ensayo siguiente a un error / errores | Wilson | 10 errores |
| A9 DOM | Unidades que alcanzan el criterio en la sesión por cada 100 presentaciones | — | El criterio |
| A10 TEP | Repetir la misma opción incorrecta que en la presentación anterior del mismo ítem (aunque sea de otra sesión) tras un error con retroalimentación correctiva / esas presentaciones | Wilson | 10 oportunidades |
| A11 IPF | Actividades (bloques) completadas / iniciadas, en las sesiones del niño dentro de su fase actual (decisión R8). Un bloque se completa si no se terminó desde el menú | Wilson | 5 actividades |
| A12 IA | Sesiones terminadas desde el menú («Terminar la sesión») / sesiones del niño dentro de su fase actual (decisión R8). El límite de 15 minutos no cuenta | Wilson | 5 sesiones |

**Dominio (A9; Modelo 4.3; decisión D5).** Con a aciertos y e errores de una unidad, θ ~ Beta(1 + a, 1 + e); la unidad está dominada si P(θ > θ*) > 0.95. θ* = 0.70 por defecto; la ficha puede cambiarlo en `dominio.thetaEstrella`, y 0.80 queda solo como análisis de sensibilidad. La unidad es el ítem, o el concepto si la ficha dice `dominio.unidad: "concepto"`. El estado se acumula sesión tras sesión y guarda la presentación en que la unidad alcanzó el criterio; un error posterior no la borra del ritmo. Reproduce la tabla del Modelo: 8 aciertos seguidos con θ* = 0.70 y 13 con 0.80; con 0.80, 28 de 30 da 0.96 y 27 de 30 da 0.89. Las omisiones no cuentan ni como aciertos ni como errores (decisión R3).

**indicadores.csv (H3.6).** Una fila por sesión, actividad e indicador:

| Columna | Contenido |
|---|---|
| `sesion_id`, `codigo_nino`, `modo_fase` | La sesión. |
| `actividad` | La actividad; vacía en A11 y A12, que son de la sesión. |
| `indicador`, `nombre` | `A1` a `A12` y su nombre. |
| `valor`, `ic_inferior`, `ic_superior`, `n` | Valor, intervalo de 95 % y número de datos con que se calculó (ensayos, válidos, errores, oportunidades, actividades o sesiones, según el indicador). Valor e intervalo vacíos si no está disponible. A9 no tiene intervalo. |
| `disponible`, `motivo` | Si cumple el mínimo de datos y la calidad de 0.80; si no, por qué. |
| `calidad_sesion` | Media de `peso_calidad` de la sesión, sin los ensayos pausados. |
| `version_definicion`, `version_indicadores` | Versión de la definición del indicador y del conjunto (Arquitectura 6.2). |
| `ambito` | `sesion` para A1 a A10; `fase` para A11 y A12, que son un resumen de la fase y no entran en la detección de cambios por sesión (decisión R8). |
| `detalle` | JSON con datos de apoyo: aciertos y azar (A1), minutos (A6), aciertos tras error y tras acierto (A7), unidades dominadas en la sesión y en total, θ* y confianza (A9), etc. |

Las sesiones de demostración y del modo experto no tienen historia de un niño: su A9 y su A10 solo miran la propia sesión y no tienen A11 ni A12. Los indicadores del nivel B (μ, σ, τ, EZ, α, λ, IG, IRet, ICS, ICM) no van en este archivo: Arquitectura 6.1 los deja al entorno de análisis, que los calcula con las columnas del registro por ensayo (`sonda` y `reaparicion` para IG e IRet; `modalidad` y `mitad_fase2` para ICM; el ítem de ACT-07 para ICS).

**Vectores de prueba (H3.6).** `test/vectores/indicadores.json` trae nueve casos (una sesión típica de ACT-02 y ACT-07, una sesión larga con A3, A6, A7 y A8 disponibles, pocos ensayos, calidad baja, seis sesiones de un niño para A9 a A12, una demostración y, desde la tanda 11, una fase 3 con sondas, pérdida de foco y latencia del dispositivo, el mínimo exacto con todos aciertos y una sesión de solo omisiones), cada uno con sus entradas (las columnas del registro y de `sesiones.csv` que usan los indicadores) y sus salidas (las filas de `indicadores.csv`), además de los parámetros, las versiones y el generador con una comprobación (semilla y primeros cinco números). Lo genera `node tools/vectores-indicadores.mjs`; la prueba falla si el archivo no coincide con lo que dan las funciones, y reimplementa el generador con enteros grandes para comprobar que su descripción basta. Criterio de comparación con R (Arquitectura 6.3): 1 ms en latencias y exacto en proporciones. Los percentiles del bootstrap usan p = 0.025 y 0.975 exactos (el valor 50.º y el 1950.º de 2,000 réplicas; antes, por redondeo en coma flotante, se tomaba el 51.º). `test/vectores/regla-y-banda.json` (`node tools/vectores-regla.mjs`) agrega casos de la regla de adaptación (subir, mantener, bajar, pausa y bajar) y de la banda de variación del panel (continua, proporción con MAD cero y tres valores de línea base).

**A11 y A12 por fase (decisión R8, 23 nov 2026).** Se acumulan por niño dentro de su fase actual y la cuenta se reinicia al cambiar de fase (también al volver a una fase anterior), porque las fases tienen estructura distinta y mezclarlas confundiría estructura con persistencia. Están disponibles desde 5 actividades o 5 sesiones y se exportan como resumen de fase (`ambito = fase`, con la fase y su número de sesiones en `detalle`).

**Omisiones (decisión R3, 23 nov 2026).** A1 y A9 se calculan sobre los ensayos con respuesta: la corrección por azar supone que el niño eligió una opción, y puntuar una omisión como error sesga la estimación de la habilidad cuando la omisión no se debe a no saber (Pohl, Gräfe y Rose, 2014). Las omisiones solo entran en A5, que va siempre junto a A1: en `indicadores.csv` la fila de A5 sigue a la de A1, y el detalle de A1 trae cuántas omisiones hubo. Si un niño omite sobre todo los ítems difíciles, A1 sale alta; por eso se leen juntas. Versión de definición de A1 y A9: 0.2.0.

**Reproducir los intervalos en otro programa (R, H3.7).**
- Wilson: z = 1.959963984540054; límites recortados a [0, 1].
- Mediana: rangos l y u = n − l + 1, con l el mayor entero tal que P(B ≤ l − 1) ≤ 0.025, B ~ Bin(n, 1/2). Con menos de 6 datos no hay intervalo.
- Theil-Sen: C = z·√Var(S), Var(S) = [n(n − 1)(2n + 5) − Σ g(g − 1)(2g + 5)]/18, con g el tamaño de cada grupo de valores de y empatados; límites en las posiciones (N − C)/2 y (N + C)/2 + 1 de las N pendientes ordenadas, interpolando y acotando a [1, N].
- Bootstrap: 2,000 remuestras, percentiles con cuantil tipo 1 (el ⌈p·B⌉-ésimo valor ordenado; en R, `quantile(x, p, type = 1)`). Generador: mulberry32 (`src/engine/selector.js`, `rng`) sembrado con FNV-1a de 32 bits del texto `sesion_id:actividad:indicador` (`seedOf`). Cada remuestra toma, para cada grupo y cada posición, el índice ⌊u · n⌋. En A7, los grupos son primero los aciertos tras error y después los aciertos tras acierto.

## Regla de adaptación, envolvente de seguridad y señales de alerta temprana (H4)

`src/adaptacion.js` (regla y señal de regulación) y `src/envolvente.js` (envolvente), con los parámetros en `src/indicadores/parametros.js` (Modelo 9.1, 9.2, 10.1 y 13.7; Arquitectura 7.1 a 7.4). La adaptación solo corre en los modos con `adaptacion: true` en `fichas/sesion.json` (la fase 3). En las demás fases con niño (familiarización, fases 1 y 2, cierre) la regla solo vigila la señal de regulación y, si aparece, ofrece la pausa sin proponer cambios de banda ni registrar propuestas (Arquitectura 14: «Las pausas se ofrecen, pero la banda no cambia»; Protocolo 8.5); la pausa queda en `pausas` con `ofrecida_por: 'regla'`.

- **Ventanas:** de 10 ensayos válidos (sin interrupción técnica), seguidas; la última incompleta no cuenta.
- **Regla (C8):** precisión mayor de 0.85 en dos ventanas consecutivas → subir una banda; entre 0.70 y 0.85 → mantener; menor de 0.70 en una ventana → bajar una banda. Después de un cambio, la cuenta de ventanas empieza de nuevo. En la banda más alta o más baja se propone mantener, con el motivo.
- **Señal de regulación:** con línea base, la proporción de omisiones o de respuestas prematuras de la ventana supera el percentil 90 (tipo 7) de esa proporción en las ventanas de la línea base del niño. La línea base son las primeras 5 sesiones de la fase 1 con calidad de 0.80 o más en la actividad (decisión D3). Sin línea base: 3 o más omisiones, o 3 o más prematuras, en la ventana. En cualquier caso, también es señal un episodio de desregulación marcado o terminar el bloque o la sesión por «Desregulación o malestar del niño». Con señal, la regla propone ofrecer pausa y bajar una banda, y no subir en el resto de la sesión.
- **En línea (Arquitectura 7.1).** Al cerrar cada ventana de 10 ensayos válidos, la regla propone y la envolvente decide. Si la envolvente ejecuta un cambio de banda, el bloque termina después de ese ensayo y los ensayos que faltan siguen en la banda nueva, en otro bloque (`continuacion` en `pasos_sesion`). Una pausa ofrecida abre el menú del terapeuta con el aviso; el niño no ve nada distinto. El motor solo recibió un aviso después de cada ensayo (`alTerminarEnsayo`); lo que registra no cambió (`test/trial.test.js`).
- **Envolvente (C9, H4.3).** Una propuesta se ejecuta solo si ningún invariante la bloquea:
  - INV-1: un nivel por vez y al menos 10 ensayos válidos entre dos cambios automáticos de una actividad;
  - INV-2: después de una señal de regulación (de la regla o un episodio marcado), no sube en el resto de la sesión;
  - INV-3: no más de 4 subidas por sesión;
  - INV-4: después de una bajada, no sube antes de 30 ensayos válidos de la actividad;
  - INV-5: con la banda fijada por el terapeuta (en esa actividad) o la adaptación desactivada, ningún cambio automático;
  - INV-6: la huella de los parámetros de la regla debe ser la del inicio de la sesión (H4.5);
  - INV-7: en los modos con dificultad fija o escalera, ningún cambio de banda, solo pausa;
  - INV-8: a los 15 minutos de uso no sube, y no empieza otro bloque;
  - INV-9: ninguna acción cuya evidencia incluya señales de alerta temprana.

  Ningún invariante bloquea una pausa, y solo INV-5 e INV-7 bloquean una bajada (Arquitectura 7.4). Las únicas excepciones son propuestas que la regla no puede producir (saltar dos niveles, una banda que no existe, una evidencia con alerta temprana), que se bloquean siempre. Cada acción bloqueada queda en `adaptacion_propuestas` con su invariante; desde el tercer bloqueo de la sesión, el panel avisa al terapeuta. Prueba por propiedades (`test/envolvente.test.js`): generador propio con semilla (xorshift32), 1 millón de sesiones simuladas con acciones al azar, ruido y patrones extremos (siempre subir, alternar, saltos de varios niveles, parámetros alterados, más de 15 minutos, órdenes del terapeuta), y 20 000 sesiones con la regla real: ninguna violación ni ciclo de bajada y subida en menos de 30 ensayos.
- **Huella de los parámetros (H4.5; INV-6).** Al iniciar la sesión con un niño se calcula la huella SHA-256 (`src/huella.js`, sin dependencias) del JSON canónico de los parámetros de la regla, de la señal de regulación, de la línea base y de la envolvente, con sus versiones (`huella_parametros`). Antes de cada subida se vuelve a calcular; si no coincide, la subida se bloquea por INV-6.
- **Señales de alerta temprana (H4.4; decisión R13; solo observación).** `src/alerta.js` calcula, al cerrar la sesión y por actividad, el residuo de ln TR sin la media ni la tendencia lineal de la actividad en la sesión (ensayos válidos para latencia), y en una ventana móvil de la mitad de esos ensayos (mínimo 10) la autocorrelación de orden 1 y la varianza, con el τ de Kendall de cada serie contra el tiempo (Modelo 10.1 y 13.7). Los umbrales c_ρ y c_V se calibran con 500 permutaciones de los propios residuos (series sin transición, semilla fija): el mismo cuantil para las dos τ, el menor con el que 5 % o menos de las permutaciones dan señal (falsas alertas por sesión). La señal es τ(ρ1) > c_ρ y τ(V) > c_V. Se repite con ventanas de 1/4 y 3/4 (sensibilidad a la ventana) y se registra al lado la regla simple de 3 errores seguidos (las omisiones cortan la racha). Se guardan en `alerta_temprana` y nunca se muestran ni se usan: solo `app.js` importa el módulo, para escribir el resultado, y la envolvente rechaza cualquier acción que dependa de ellas. Con sesiones de unos 60 ensayos su potencia es baja; la decisión R18 lo acepta, porque el componente solo se evalúa en observación y medir su sensibilidad y sus falsas alertas es justo lo que pide el Modelo 10.1.

## Panel del terapeuta (H5)

`#panel?nino=CÓDIGO`, desde el botón «Panel» de cada niño en «Niños inscritos» (`src/panel/`). Funciona sin conexión: todo sale del registro del dispositivo.

- **Historial (H5.1):** las sesiones del niño en el dispositivo, una fila por sesión, con su número, modo, ensayos válidos, calidad y duración; cada una se abre con «Ver la sesión». No muestra ensayos ni identidad: el niño aparece por su ícono y su código.
- **Qué se ve en cada fase (H5.4; decisión R16: manda la tabla del Protocolo 3.1).** Fuera de la fase 3 el terapeuta no ve indicadores en ninguna pantalla: ni en el panel, ni en el resumen de los bloques al cerrar la sesión, ni en «Sesiones», que en esos modos solo cuentan los ensayos (aciertos, omisiones y tiempos quedan en el registro). La escalera de la familiarización sí muestra los aciertos de cada banda, porque con ellos el terapeuta confirma la banda inicial (Protocolo 3.2; decisión R6). La prueba `test/funciones-por-fase.test.js` compara cada modo con la tabla. En la familiarización, las fases 1 y 2 y el cierre, solo el resumen de la sesión: actividades, ensayos válidos, calidad y duración. En la fase 3, el panel completo: resumen (con bandas recorridas y pausas), indicadores del núcleo con su intervalo y la comparación con la línea base, cambios que persisten, ítems dominados (lista y ritmo), resumen de la fase (A11 y A12), modalidad con mejor desempeño y resultados del nivel B (se calculan en el entorno de análisis y llegan con la configuración firmada, con su fecha; sin ella, el panel dice que todavía no hay resultado) y las adaptaciones de la sesión (cada cambio con su regla, cada bloqueo con su invariante, y el aviso desde el tercer bloqueo). Con calidad de la sesión menor de 0.80 no se muestra ningún indicador.
- **Línea base y cambio (H5.2; Modelo 6.3 y 6.4; Arquitectura 6.4).** La línea base son las 5 primeras sesiones de la fase 1 con calidad de 0.80 o más (decisión D3). Hasta tenerla, los valores se muestran sin comparar. La banda de variación de cada indicador es la mediana ± 3 MAD de sus valores en esas sesiones, solo con un valor de cada una de las 5 (decisión P8). Para A4 (prematuras) y A5 (omisiones), que suelen estar cerca de 0, la banda es binomial exacta (decisión P7): con la proporción de la línea base, p0 = (eventos + 0.5)/(ensayos + 1), un valor sale si su cola binomial es menor de 0.2, y como siempre hace falta que salga 2 sesiones seguidas hacia el mismo lado; en simulación, la peor tasa de falsas señales es de 3.2 % (`node tools/simular-banda-binomial.mjs`). La frase que compara con la línea base solo aparece cuando el cambio persiste (decisión P16). La MAD es la **escalada** (mediana de las desviaciones absolutas por 1.4826, comparable a una desviación estándar con datos normales). k = 3 viene de la decisión R12: es el menor k con menos de 5 % de falsas señales por indicador, con las 2 sesiones consecutivas, con ruido normal (4.68 %) y con ruido t de 5 grados de libertad (4.41 %), exigido con el límite superior del intervalo de Wilson (`node tools/simular-banda.mjs 400000`). Sensibilidad con k = 3: un cambio real de 1 desviación estándar da señal en 11 % (normal) o 13 % (t5) de los casos, y uno de 2, en 29 % o 36 %. Dentro de la banda dice «dentro de su variación habitual» y nunca «sin cambio» ni nada que lo sugiera (decisión R17: la poca sensibilidad de la banda se acepta en la etapa 1). Fuera de la banda, el panel dice «por arriba» o «por abajo de su variación habitual», sin calificar; con LPR y con IVI usa las frases del Modelo 4.4 y sus pares simétricos (más lento o más rápido; más o menos variables). Un cambio se señala solo si el valor sale de la banda, hacia el mismo lado, en esta sesión y en la anterior del niño. No hay índice de cambio fiable: ningún indicador tiene todavía fiabilidad test-retest de 0.75. Los valores están en `bandaVariacion` de `parametros.js`.
- **Plantillas fijas (H5.3; Arquitectura 8.3; decisión R15).** Todo texto del panel sale de `src/panel/plantillas.json` (76 plantillas, versión 0.3.0; MOD-01, MOD-02 y NVB-01, de la decisión D6, muestran los resultados del entorno de análisis), por identificador. Cada frase con sentido tiene su par simétrico y neutral (`sentido` y `par`: más lento y más rápido, más y menos errores al cambiar de regla, más despacio y más rápido hacia el final, por arriba y por abajo de su variación habitual), y la prueba revisa que cada par exista, apunte de vuelta, tenga el sentido opuesto y los mismos huecos; el código solo llena los huecos con números, códigos y nombres de las fichas. Las frases que interpretan datos son las de la tabla de interpretación permitida (Modelo 4.4) y las lecturas permitidas de las fichas (ACT-02: conceptos identificados, conceptos con dominio; ACT-07: más errores al cambiar de regla, diferencia de tiempo; las de IFC y PES solo con el intervalo por encima de cero). La prueba revisa cada frase del HTML contra su plantilla, rechaza cualquier otro texto y comprueba que ninguna lectura no permitida (de las fichas, del Modelo 4.4 y del Anexo C del Protocolo) aparece.
- **Describe, no califica:** sin verde ni rojo, sin flechas ni palabras de mejora o retroceso (`src/panel/panel.css` solo usa los colores neutros). Nunca muestra las señales de alerta temprana ni compara con otros niños.
- **Gráficas (etapa 3 de la evolución; `src/panel/graficas.js`).** Solo fuera del modo de estudio (modo clínico y demostración); en el estudio el panel queda con sus frases fijas y la prueba `test/graficas.test.js` comprueba que las gráficas solo se agregan, sin cambiar ninguna frase. SVG propio, sin bibliotecas, en el azul de la marca con la variación habitual en gris; cada una dice qué representa, su unidad y su n, tiene su texto para lectores de pantalla y dice «Faltan datos» cuando no alcanza.
  - **Evolución de los indicadores** (arriba de la lista de sesiones): PA, IOM, LPR e IRP de cada actividad, un punto por sesión con indicadores (en el estudio, la fase 3: R16) con su intervalo de 95 % y la franja de variación habitual de la línea base. «Ver los datos» abre la tabla. Explica que una variación dentro de la franja no indica cambio y que un punto fuera no basta.
  - **En cada sesión:** el valor de cada indicador con su intervalo sobre la franja de la línea base, la distribución de los tiempos de respuesta de cada actividad (con la mediana; desde 10 tiempos válidos) y, arriba, la ficha de calidad del dato (tanda 11) comparada con las sesiones anteriores del niño.
- **«Coincide / no coincide con mi observación» (H5.5; Arquitectura 8.5):** en cada indicador de la fase 3, con un comentario opcional. Se guarda en `marcas_observacion` de la sesión y nunca cambia parámetros ni indicadores.

## Banco de ítems

- [`items/conceptos.json`](items/conceptos.json) tiene los 60 conceptos de ACT-02, cada uno con:
  - artículo y categoría;
  - mitad (`A` o `B`, para la fase 2);
  - color típico (provisional, hasta tener las fotografías);
  - notas y conceptos que nunca aparecen juntos en una pantalla (`excluir`). Su pictograma es `assets/picto/<id>.svg`.
- [`items/items.json`](items/items.json) se genera con `npm run build-items` a partir de los conceptos, de las reglas de bandas de las fichas y de [`items/revision.json`](items/revision.json). El azar usa semillas fijas, así que el resultado es reproducible. No se edita a mano: se cambian los conceptos, las fichas o la revisión y se regenera.
- Códigos: `ACT01-B2-05` significa actividad, banda y número.
  - ACT-01 tiene 10 ítems por banda.
  - ACT-02 tiene un ítem por concepto y banda; el número sigue el orden de `conceptos.json` (`ACT02-B3-01` a `ACT02-B3-60`). Un bloque de ACT-02 usa 30 conceptos distintos, elegidos al azar. En una misma sesión ningún concepto se repite, aunque cambie la banda: con 60 conceptos caben dos bloques de 30.
  - ACT-07 tiene 10 secuencias de 10 ensayos por banda, generadas con la semilla fija de la ficha (`semilla`). Cada ensayo tiene código propio (`ACT07-B2-04-07`: secuencia 04, ensayo 7) y guarda:
    - la regla (`color` o `forma`);
    - la tarjeta: `forma` y `color` dicen con qué caja comparte cada atributo (1 es la izquierda y 2 la derecha);
    - la caja correcta.

    En cada secuencia la caja correcta no se repite más de 3 veces seguidas y es la correcta en 4 a 6 de los 10 ensayos.
- Composición de los bloques de ACT-07 (campo `composicion` de cada banda):
  - B1 usa tres secuencias de una sola regla; la regla se sortea una vez por sesión.
  - B2 usa una secuencia de la primera regla, una que cambia a la mitad y una de la segunda regla. Así cambia en el ensayo 16, que va precedido por una pantalla breve con el nuevo símbolo.
  - B3 y B4 usan tres secuencias mezcladas: la regla cambia en cerca del 30 % y del 50 % de los ensayos.
- Con un niño, las dos parejas de cajas de ACT-07 y la regla de B1 (color o forma) alternan entre las sesiones del propio niño con la actividad (Catálogo 5.3 y 5.4; `src/alternancia.js`); la primera regla sale de la semilla del código del niño. Sin niño (demostración y modo experto), la pareja alterna con el contador de la tableta y la regla se sortea. Las cajas no cambian de lugar dentro del bloque, y `pos_distractores` registra cuál era la caja (por ejemplo, `barco-amarillo`).
- `muestraExpertos`: en ACT-02, 10 ítems por banda, cerca de 2 por categoría y con las dos mitades representadas. Es la muestra que revisa el panel.
- `revisionPendiente` y `motivosRevision` marcan lo que un clínico debe confirmar:
  - los distractores «de aspecto parecido» de B4;
  - el color en ACT-01 B1;
  - los conceptos pendientes (`short`, `camión`).
- `estadoRevision` (ACT-01 y ACT-02): `sin-revisar`, `aprobado`, `corregir` o `retirado`, según la revisión clínica (ver «Aplicar la revisión al banco»). Los retirados no entran en las sesiones. Las secuencias de ACT-07 no tienen estado propio: sus figuras se revisan en conjunto.
- Ejemplares: el 1 y el 2 se usan en la práctica; el 3 se reserva para sondas de generalización y no aparece en los ensayos normales.

### Banco de las actividades de uso posterior

[`items/items-posteriores.json`](items/items-posteriores.json) va aparte del banco del piloto, que no cambia. Se genera con `npm run build-posteriores` a partir de `conceptos.json` y de las fichas nuevas, con semillas fijas: 829 ítems, todos con `revisionPendiente`. En ACT-10 y ACT-16 un ítem es una secuencia completa, con sus pasos; en ACT-12 y ACT-13, el programa o la serie de un bloque, con sus ensayos.

| Actividad | Ítems | Cómo se arman |
|---|---|---|
| ACT-03 | 130 | B1 y B2: un ítem por concepto; la consigna es el nombre escrito. B3: 10 frases de objeto y color (lista `frases` de la ficha), con el mismo objeto en otro color, otro objeto del mismo color y otro objeto de otro color |
| ACT-06 | 84 | Un ítem por dibujo y juego de cajas. Las cajas no cambian de lugar; cada una lleva dos pictogramas de su categoría, y el dibujo nunca es uno de ellos. El juego de cajas alterna entre sesiones |
| ACT-08 | 40 | 10 por banda. El objetivo es la misma imagen de la muestra; en B3 y B4, 2 y 4 distractores son de su categoría |
| ACT-09 | 40 | 10 por banda. La opción correcta es la misma imagen de la muestra |
| ACT-11 | 40 | 10 por banda. Figuras (círculo, cuadrado, triángulo y estrella) en azul y amarillo; la opción correcta es la que sigue según la regla |
| ACT-14 | 60 | Cada uno de los 6 personajes muestra una vez cada emoción de la banda. Los pictogramas de emoción no cambian de lugar |
| ACT-04 | 88 | Escenas de una niña o un niño que duerme, come, bebe, corre, salta, se peina, barre, habla por teléfono o abraza a un animal, y de un animal u objeto dentro, arriba, abajo o al lado de una caja o una mesa. En B2 cada distractor cambia una sola parte de la oración: la persona, la acción o el objeto. En B5, la mitad de las oraciones dicen lo que muestra la escena |
| ACT-05 | 66 | Un ítem por grabación (12 sonidos, 2 grabaciones de cada uno) y banda. Los distractores también tienen sonido: de otro grupo en B1 y B2, del mismo grupo en B3 (todos animales o todos vehículos) |
| ACT-10 | 96 | V: 7 historias de 5 momentos (la planta que crece, la manzana que se come, el sándwich, el pollito, la vela, el vaso que se llena y el helado), cada una en 2 órdenes revueltos. AV: 10 instrucciones por banda con dibujos del banco de categorías distintas |
| ACT-12 | 36 | 6 programas de 40 ensayos por banda; en B3 y B4, 6 para el primer bloque y 6 para el segundo. Antes y después del cambio de ventaja el cofre favorable tiene la estrella en la proporción exacta de la banda, nunca más de 2 ensayos seguidos en el otro, y el cofre que empieza premiando alterna entre programas |
| ACT-13 | 24 | 6 series de 30 presentaciones por banda, con la proporción de nubes de la banda. Nunca empiezan con una nube ni ponen más de 2 seguidas |
| ACT-15 | 75 | Rimas (B1 y B2; en B2 un distractor empieza igual que la palabra, pero no rima), inicios con la misma sílaba (B3) y pares que cambian en un solo sonido, dichos iguales o distintos (B4) |
| ACT-16 | 50 | Palabras de 2 y 3 sílabas (B1 y B2), de 3 o 4 letras (B3) y las frases de objeto y color de ACT-03 (B4). Una pieza sobra (en B3, una o dos), y nunca repite una pieza de la palabra |

- Ningún ítem usa el ejemplar 3, reservado para las sondas de generalización de ACT-02, ni junta en una pantalla conceptos que se excluyen.
- ACT-03, 05, 06, 08, 09, 10 (en AV), 15 y 16 usan los dibujos y pictogramas del banco. Las figuras de ACT-11, los rostros y pictogramas de emoción de ACT-14, las escenas de ACT-04, las historias de ACT-10, los cofres de ACT-12, el pez y la nube de ACT-13 (no el globo de la pausa guiada), y las figuras de «igual» y «diferente» de ACT-15 se dibujan con código.
- Las escenas de ACT-04 son personas dibujadas con código, con objetos y animales recortados de los dibujos del banco (`assets/escenas/`). Cada ítem fija el tono de piel, el pelo y la ropa de la persona, así que en sus opciones solo cambia lo que dice la oración.
- **Tamaño de las escenas de ACT-04.** Miden al menos 4.5 cm (`opcionMinCm` de la ficha) y crecen hasta 8 cm si la pantalla lo permite. Si no caben a 4.5 cm (por ejemplo, las 4 escenas de B2 en una tableta en vertical), el inicio lo avisa antes de empezar.
- **Medición de las escenas.** `node tools/medir-escenas.mjs` (necesita Playwright con Chromium; no corre en la verificación de GitHub) dibuja, con la densidad de una tableta de 10 pulgadas (59 px CSS por cm), cada par de escenas que puede ir junto en un ítem: dos acciones, dos objetos de la misma acción, el niño y la niña, y dos relaciones de lugar. Mide la mayor zona en que cambian y la compara con un umbral propuesto (4 mm de lado menor y 25 mm²). Escribe [`docs/medicion-escenas.json`](docs/medicion-escenas.json) y [`docs/escenas-tamano-real.png`](docs/escenas-tamano-real.png). Es un filtro para la revisión, no un criterio clínico: «come» y «bebe», y todas las demás acciones, lo pasan a 4.5 cm.
- **Escenas que siguen siendo ambiguas** (revisión a ojo a 4.5 cm, lista `accionesAmbiguas` de la ficha): «se peina» frente a «habla por teléfono»; «dentro» frente a «arriba» de la caja con el pato, el pollito y el zapato; «abraza al conejo» frente a «abraza al pato»; y «arriba» frente a «abajo» de la mesa con el conejo y el pato, que a ojo se distinguen pero no pasan el filtro por debajo de 6 cm. Quedan para la revisión clínica.
- En la secuencia, las tarjetas se revuelven de modo que con 3 o más nunca quedan ya en orden.
- **ACT-10 y ACT-16: la secuencia completa es el ensayo** (Catálogo 6.2: A1 por secuencia completa, o por palabra).
  - El resumen del bloque empieza por las secuencias hechas completas y en orden. Las cortadas por una pausa o un salto no entran en la cuenta y se informan aparte. Los pasos van después, como detalle.
  - Los tiempos entre toques no son tiempos de respuesta comparables (Arquitectura 4.5): el resumen no da su mediana y sus filas quedan con `fuera_de_tarea` vacío.
  - El registro sigue guardando una fila por paso, con su código (`ACT10-B2-03-1`).
  - Un paso solo es ensayo si quedan al menos 2 tarjetas posibles. En ACT-10 no sobra ninguna: la última pasa sola a su lugar y no tiene fila. En ACT-16 siempre sobra una pieza, así que la última también se elige y es un ensayo.
  - Un bloque propone 10 secuencias; A1 necesita 20 (Modelo matemático 4.1), que se juntan con dos bloques.
- **ACT-14: rostro realista frente a pictograma esquemático.** El Catálogo dice «elige el pictograma de la emoción», así que las opciones son pictogramas con rostro. Para que no se resuelvan copiando la forma de la boca, el estímulo y las opciones tienen estilos claramente distintos: el rostro tiene rasgos realistas (piel con sombra, nariz, labios de color, dientes y lengua) y el pictograma es un esquema de trazos negros sobre un círculo, sin color ni relleno en la boca (`estiloPictograma: "esquema"`). Las figuras de cuerpo entero quedan como alternativa (`"postura"`) en `estilosPictograma`; el estilo final es una decisión clínica pendiente. Falta la banda B4, la emoción a partir de una situación, que necesita escenas de situaciones.
- **ACT-17, la pausa guiada, solo se abre en una sesión en modo experto**, y nunca durante una sesión del piloto ni en un bloque de una actividad del piloto (`src/pausa-permiso.js`). No aparece en el panel de pausa de las sesiones con niños ni en la referencia motora; la página «Pausa guiada» y el inicio solo la ofrecen con una sesión en modo experto en curso, y queda anotada en esa sesión.
- **ACT-15 requiere la voz grabada** (`requiereVozGrabada` en la ficha), que todavía no existe. Con la voz del navegador, antes del bloque aparece un aviso y el adulto decide si la abre solo para revisar la mecánica. El motor deja cada ensayo con `audio_fuente = sintesis` como fallo técnico (`fallo_tecnico = true`, `peso_calidad = 0`): nunca queda como válido, y el resumen del bloque no lo cuenta.
- **ACT-12: dos bloques de 40 se juntan en 80 elecciones.** El Catálogo pide 80 elecciones o más para verificar que se recuperan los parámetros del modelo de aprendizaje, y un bloque tiene como mucho 40 ensayos (Arquitectura 4.4). Por eso (`juntarBloques` de la ficha):
  - El segundo bloque de la misma banda en la sesión sigue el mismo programa de 80 elecciones. En B1 y B2 el mismo cofre premia más todo el tiempo. En B3 y B4, el Catálogo dice que «la ventaja se invierte» sin decir cuántas veces: se invierte una sola vez, en la elección 41 (al empezar el segundo bloque). El lugar se configura en la ficha (`juntarBloques.inversionEnEleccion`) y queda como pendiente para que lo confirme el Modelo matemático cuando defina α_RL. Cada ensayo del banco lleva su número de elección (`eleccion`) y su fase (1 antes del cambio, 2 después).
  - El resumen de cada bloque, al terminarlo y en «Sesiones», cuenta las elecciones de esa banda en la sesión y, si son menos de 80, pide otro bloque. Las omisiones y los ensayos interrumpidos no cuentan como elecciones.
  - Este prototipo no calcula los parámetros.
- Los rostros de ACT-14 son dibujos, como pide el Catálogo para empezar: 6 personajes de distinta edad, género y tono de piel, con 4 emociones (alegría, tristeza, enojo y miedo) en 2 intensidades.
- Las frases de ACT-03 B3 dependen del color de cada dibujo. Si se cambia una imagen del banco, hay que revisar la lista `frases` de la ficha.

`npm run check-items` verifica que todo archivo usado exista y tenga su fila en [`items/licencias.csv`](items/licencias.csv), y falla si no. También lista los marcadores provisionales que siguen en uso, los audios que faltan y cuántos ítems hay en cada estado de revisión clínica.

## Imágenes, pictogramas y audio

**Imágenes provisionales (tanda 11).** Los ejemplares 1 y 2 de cada concepto son dibujos provisionales hechos con IA (`assets/img/<concepto>/1.jpg` y `2.jpg`, de José Miguel Fausto Tapia), con estado «propuesta» y su procedencia en `items/licencias.csv`. El ejemplar 3, reservado para las sondas, sigue como marcador `.svg` (fondo gris con el nombre del concepto): los dibujos recoloreados no sirven para sondas. Donde se ven (galería y preparación de bloques) un aviso dice «Imágenes provisionales hechas con IA; se reemplazarán por fotografías». En modo de estudio, una actividad no arranca con un niño real si su ficha no tiene revisión clínica o si alguna de sus imágenes, incluidas las de las sondas, está en «propuesta» o es un marcador (`src/compuerta.js`; Arquitectura 4.4). La decisión R11 (fotografías a color para ACT-02, ejemplar 3 de un objeto distinto) sigue vigente. Como un concepto puede tener ejemplares con extensiones distintas, `tools/build-items.mjs` escribe en cada opción de ACT-02 la ruta real del ejemplar de las sondas (`srcEjemplares`).

**Fotografías.** Para reemplazar un ejemplar por una fotografía real con licencia libre:

1. Guarda la fotografía como `assets/img/<concepto>/<n>.jpg` (también sirven `.png` o `.webp`). El identificador del concepto está en `conceptos.json`; por ejemplo, `cepillo-de-dientes`.
2. Borra el dibujo o el marcador anterior y su fila en `items/licencias.csv`.
3. Agrega la fila de la fotografía en `items/licencias.csv`: origen, autor, licencia y dirección de origen.
4. Corre `npm run build-items` (el banco pasa a usar la fotografía) y `npm run check-items`.

No se usan fotografías inventadas ni generadas. Respeta las notas de cada concepto; por ejemplo, el pollito sin gallina y la misma forma de paleta en sus tres ejemplares.

**Lista y herramienta (tanda 13).** `docs/imagenes/fotografias.csv` (`node tools/lista-fotos.mjs`) dice, para cada uno de los 180 ejemplares, el archivo de destino, qué buscar, palabras de búsqueda en inglés y su estado actual. `node tools/foto.mjs <concepto> <1|2|3> <archivo> --autor "…" --licencia "…" --url "…" [--origen "…"]` hace los pasos 1 a 4: convierte la foto a JPG de 1024 px como máximo, borra el dibujo o el marcador del ejemplar y su fila, agrega la fila de la foto (estado «propuesta») y regenera el banco.

**Audio.** Cada consigna tiene una clave, y su archivo va en `assets/audio/<clave>.mp3`; por ejemplo, `cual-es-igual.mp3` o `donde-esta-el-perro.mp3`. `npm run check-items` lista las claves que faltan. Cada archivo necesita su fila en `licencias.csv`. Mientras falte, la aplicación usa la voz del navegador en español de México y lo registra como `audio_fuente` = `sintesis`.

**Voz grabada (tanda 13).** [`docs/voz/guion.md`](docs/voz/guion.md) explica cómo grabar y lista las 63 frases del piloto; `docs/voz/guion.csv` tiene las 345 (`node tools/guion-voz.mjs` los regenera desde el banco). Con los archivos grabados en una carpeta, uno por frase con el nombre de su clave, `node tools/voz.mjs <carpeta> --autor "Nombre"` quita el silencio del inicio (menos de 50 ms) y del final, iguala la sonoridad (−20 LUFS, pico de −1 dBTP o menos), los guarda en `assets/audio/` en MP3 mono de 44.1 kHz y 96 kbps y agrega su fila en `licencias.csv`. Necesita ffmpeg.

**Recortes para las escenas de ACT-04.** Los 16 archivos de `assets/escenas/<concepto>.png` son dibujos sin el fondo blanco (manzana, plátano, galleta, paleta, naranja, leche, peine, escoba, teléfono, almohada, perro, gato, conejo, pato, pollito y zapato), para ponerlos dentro de una escena. Cada uno tiene su fila en `licencias.csv`, que dice de qué dibujo sale.

**Sonidos de ACT-05.** Los 24 archivos `assets/audio/sonido-<concepto>-<1|2>.mp3` (el perro, el gato, la vaca, el pájaro, el tren, el avión, el helicóptero, el claxon del carro, la sirena del camión de bomberos, el cepillo de dientes, unas manos que aplauden y el agua que se sirve en un vaso) son grabaciones reales de [Freesound](https://freesound.org) reunidas en el conjunto ESC-50 (K. J. Piczak, 2015). Solo se usaron grabaciones con licencia CC0 o CC BY; cada una tiene su fila en `licencias.csv` con su autor, su licencia y su dirección en Freesound, como pide CC BY.

- Primero se recortaron a 2.1 s, mono, con 15 ms de entrada y 250 ms de salida. Ese paso decía dejar un volumen parejo, pero no lo dejó: la sonoridad iba de −29.2 a −20.8 LUFS, algunos picos llegaban a −1.4 dBTP, y ocho grabaciones tenían de 70 a 355 ms de ruido de fondo antes del sonido (carro-2, gato-2, mano-1, pájaro-1, perro-1, perro-2, vaca-1 y vaso-1).
- Ahora `node tools/sonidos.mjs` los mide con ffmpeg y `node tools/sonidos.mjs --corregir` los corrigió. Se corrió una sola vez sobre las grabaciones originales:
  - **Sonoridad:** todos quedan en −27 LUFS ± 1 (EBU R128), con pico verdadero de −3 dBTP o menos. −27 es el objetivo más alto en el que el sonido con más picos, el cepillo de dientes 2, no pasa de −3 dBTP.
  - **Inicio:** el sonido empieza en la primera ventana de 5 ms que está a 20 dB o menos de la ventana más fuerte del archivo. Así el ruido de fondo de la grabación no cuenta como inicio. Se recorta lo que hay antes de 15 ms del inicio y se pone una entrada suave de 10 ms. Todos empiezan antes de 50 ms (de 5 a 20 ms). Si un navegador no quita el retardo del codificador MP3 (unos 26 ms), siguen por debajo de 50 ms.
  - Duran ahora de 1.76 a 2.1 s, en MP3 mono de 44.1 kHz y 96 kbps.
- `docs/medicion-sonidos.json` guarda la medida de cada archivo y su huella SHA-256. Las pruebas comprueban que todos cumplen y que los archivos son los medidos. Si se cambia un sonido, hay que volver a correr `node tools/sonidos.mjs`.
- Ninguno es un sonido de error ni de premio: son el estímulo.
- `silencio.mp3` es un archivo sin sonido. Lo usan los pasos de ACT-10 y ACT-16 después del primero, para que la instrucción no se repita en cada paso de la secuencia.
- Las consignas habladas de ACT-04, ACT-10, ACT-15 y ACT-16 todavía usan la voz del navegador.

**Pictogramas.** Son dibujos propios de Neuro-BlueMinds (desde el banco 0.2.0, decisión C-04): `assets/picto/<concepto>.svg`, uno por concepto más `terminar.svg`, con su fila en `licencias.csv`. El estilo está en [`docs/design/pictogramas-propios.md`](docs/design/pictogramas-propios.md). Para cambiar uno:

1. Redibuja el `.svg` con el mismo estilo y revísalo a 260 px y a 96 px.
2. Sube la versión de las fichas que lo usan (ACT-02, ACT-06), corre `node tools/huellas-fichas.mjs`, `npm run build-items`, `npm run build-posteriores` y `node tools/generar-sw.mjs`.
3. Regístralo en `docs/decisiones/registro.md`; si cambia el estímulo de un ítem, pasa por revisión de los especialistas.

## Accesibilidad y seguridad sensorial

- **Tamaño de las opciones (RNF-04).** Cada opción tocable mide al menos 2 cm de lado (hasta 4 cm, según la pantalla) y hay al menos 1 cm entre opciones; las cajas de ACT-07 están separadas por 3 cm. Los tamaños se expresan con la variable `--cm`:
  - En una tableta, el `cm` de CSS no mide un centímetro real; en un iPad de 10" mide unos 0.7 cm.
  - Por eso `--cm` se estima suponiendo una tableta de 10" (pantalla táctil) o un monitor de 96 ppp (computadora), y se ajusta en la página de Calibración.
  - En pruebas en Chromium de escritorio con los tamaños de pantalla de un iPad de 10", una tableta Android de 10" y un iPad mini, las opciones midieron de 2.97 a 4 cm; falta medirlo en tabletas reales.
- **Sin destellos (RNF-05).**
  - No hay animaciones en bucle ni parpadeos.
  - Las únicas transiciones (el marco de retroalimentación y el botón de pausa) duran de 200 a 300 ms y se desactivan con `prefers-reduced-motion`.
  - Las opciones aparecen sin transición y con opacidad completa, para que el cuadro registrado como aparición sea el real. Sus imágenes se decodifican durante la consigna y se insertan ya decodificadas (`decodificacion_ok`).
- **Pantalla del niño.** Fondo neutro, sin texto y sin elementos que distraigan. Las excepciones son los marcadores provisionales, que muestran el nombre del concepto hasta que lleguen las fotografías, y el código del ítem en modo experto.
- **Retroalimentación.** Sin sonidos de error, sin la palabra «Incorrecto» y sin recompensas que dependan del desempeño: siempre se señala la opción correcta con el mismo marco.
- **Contraste.** Los pictogramas y las figuras van sobre un fondo claro también en el tema oscuro. El azul y el amarillo de ACT-07 llevan contorno oscuro.
- **Volumen.** Se ajusta en el inicio y en la pausa.

## Marca e interfaz

**AutiPal** es la aplicación de Neuro-BlueMinds. Desde la tanda 15 (decisión de Luis, 8 dic 2026) la interfaz toma como referencia el diseño de Apple (iPadOS): la tipografía del sistema, superficies neutras como las listas agrupadas, un solo color de acción (el azul 7700 C de la marca), botones en píldora, controles segmentados y una barra de pestañas translúcida fija arriba. Lo distintivo va en un solo lugar: «Así lo verá el niño» se dibuja dentro de una tableta. La marca (isotipo, logotipo y azul) solo va en un tipo de pantalla:

- **Pantallas del adulto** (inicio, niños inscritos, panel, modelos, sesiones, galería, ajustes, revisión clínica, calibración, créditos y resumen): llevan el isotipo, el logotipo y el azul de AutiPal. El encabezado de todas muestra el modo de uso de la tableta (demostración, modo clínico o modo de estudio), «Herramienta de apoyo y medición para el terapeuta» y siempre el aviso «No es una herramienta diagnóstica.». Pestañas: Inicio, Niños, Sesiones, Galería y Ajustes; la calibración y los créditos están en Ajustes.
- **Pantalla del niño** (la referencia motora, la sesión y la pantalla de «terminamos»): queda neutra. Fondo liso, sin logotipo, sin colores de la marca, sin texto, sin premios y sin decoración. Respecto a la versión anterior cambiaron el color del marco de retroalimentación y, en la tanda 15, las esquinas de las opciones (más redondeadas) y una sombra muy suave que las separa del fondo; los colores y los tamaños no cambian.

**Colores.** Todo el estilo vive en variables al inicio de [`src/styles.css`](src/styles.css), con valores para tema claro y oscuro.

| Variable | Uso | Claro | Oscuro |
|---|---|---|---|
| `--acento` | Botones principales, enlaces, pestaña activa (Pantone 7700 C; en oscuro, 2169 C) | `#16587B` | `#84B3CE` |
| `--acento-texto` | Texto sobre el botón principal | `#FFFFFF` | `#04141D` |
| `--acento-suave` | Fondo de los botones secundarios y de la pestaña activa | `#E8F0F5` | `#16303E` |
| `--fondo` | Fondo de las pantallas del adulto | `#F5F5F7` | `#000000` |
| `--tarjeta` | Tarjetas y paneles | `#FFFFFF` | `#1C1C1E` |
| `--texto` | Texto principal | `#1D1D1F` | `#F5F5F7` |
| `--titulo` | Títulos | `#1D1D1F` | `#F5F5F7` |
| `--suave` | Texto secundario | `#6E6E73` | `#A1A1A6` |
| `--borde-campo` | Contorno de campos y casillas (3 a 1 o más) | `#86868B` | `#8E8E93` |
| `--problema` | Mensajes de error de los formularios y «Borrar registro» | `#B3261E` | `#FF8F85` |
| `--barra` | Barra de pestañas translúcida | `rgba(245,245,247,.78)` | `rgba(22,22,24,.78)` |
| `--marca-2` | Solo decoración (Pantone 2169 C) | `#84B3CE` | `#5C93B5` |
| `--marco` | Marco de retroalimentación en la pantalla del niño | `#1F2937` | `#F3F4F6` |

- Todo texto tiene un contraste de al menos 4.5 a 1 con su fondo, en los dos temas (lo comprueba `test/estilo-autipal.test.js`).
- Ninguna pantalla usa verde ni rojo para aciertos o errores.
- `--fondo-nino`, `--opcion-fondo`, `--control` y `--cm` son los mismos de la versión anterior y no llevan colores de la marca.
- El marco de retroalimentación es gris muy oscuro (casi blanco en tema oscuro) y no azul, para que no se confunda con el azul que el niño clasifica en «Cambia la regla».

**Tipografías.**

| Dónde | Tipografía | Si no está instalada |
|---|---|---|
| Títulos (`--fuente-titulos`) | La del sistema: SF Pro Display en Apple, Segoe UI Variable en Windows, Roboto en Android | Noto Sans |
| El nombre «AutiPal» dentro de un texto (`.nombre-marca`) | More Sugar | Noto Sans |
| Encabezado | Logotipo oficial | — |
| Texto, campos y botones (`--fuente-texto`) | La del sistema (SF Pro Text, Segoe UI Variable, Roboto), a 17 px | Noto Sans |

- **Noto Sans y Noto Serif** están en [`assets/fonts/`](assets/fonts/). Son de The Noto Project Authors, con licencia SIL Open Font License 1.1; el texto de la licencia está en [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt) y cada archivo tiene su fila en `items/licencias.csv`.
- **Roca Two y More Sugar** son las del Manual de marca. No son de distribución libre, así que **no están en el repositorio**: la hoja de estilos solo las busca con `local()`, en la computadora donde se abre la aplicación. En el prototipo se usan solo para pruebas; antes de un uso comercial hay que comprar sus licencias para web y aplicación.
- Ninguna tipografía se carga de un servidor externo. La pantalla del niño usa la tipografía del sistema.

**Logotipo.** Está en [`assets/marca/`](assets/marca/): isotipo y logotipo en versión positiva (`#7496BB`) e invertida (blanco, para el tema oscuro), `logo.png` y los íconos del navegador. Son propiedad de Neuro-BlueMinds, con todos los derechos reservados, y cada archivo tiene su fila en `items/licencias.csv` con los autores del manual. Según el manual, el logotipo no se deforma, no cambia de color, no lleva sombras ni efectos y no se pone sobre fondos que reduzcan su contraste.

**Íconos.** Los íconos de las pantallas del adulto son de [Phosphor Icons](https://phosphoricons.com) (estilo regular, licencia MIT, incluida en `src/styles.css`). Se dibujan con máscaras de CSS, así que toman el color del texto en los dos temas.

**Medidas del adulto.** Espaciado en pasos de 4 y 8 px (`--esp-1` a `--esp-7`); letra de 14 px para ayudas, 16 px para el texto, 20 px para subtítulos y de 26 a 32 px para el título de cada pantalla; todo lo que se toca mide al menos 44 × 44 px (`--toque`); los párrafos llegan a unos 75 caracteres por renglón (`--medida`).

## Publicación en GitHub Pages

El prototipo es un sitio estático; no necesita compilación.

1. Sube la rama `main` al repositorio de GitHub.
2. En GitHub, abre **Settings → Pages**.
3. En **Build and deployment**, elige **Source: Deploy from a branch**, la rama `main` y la carpeta `/ (root)`. Guarda.
4. Después de uno o dos minutos, el sitio queda en `https://<usuario>.github.io/<repositorio>/`. Para este repositorio: `https://nazariegosantomeluis-droid.github.io/Neuro-BlueMinds-prototipo-1/`.
5. Comparte con el panel el enlace directo a la galería: `…/Neuro-BlueMinds-prototipo-1/#galeria`.

Notas:

- Todas las rutas son relativas, así que el sitio funciona dentro de la subcarpeta del repositorio.
- El registro se guarda en el navegador de cada dispositivo. Descárgalo antes de borrar los datos del navegador.
- Después de publicar cambios, el navegador puede mostrar la versión anterior por unos minutos. Recarga la página sin caché para ver la nueva.
- **Versión publicada.** El pie de cada pantalla del adulto dice «AutiPal 0.1.0 · commit abc1234»: la versión (`VERSION_APP`) y el commit publicado. GitHub Pages pasa `version.json` por Jekyll, que escribe ahí el commit (`site.github.build_revision`); por eso el repositorio no tiene `.nojekyll`. En una copia local el archivo queda sin llenar y el pie dice «copia local, sin commit publicado». El CSV de la revisión clínica lleva `version_app` y `commit` en cada fila, para saber qué versión vio cada experto (`src/version.js`). La pantalla del niño no muestra el pie.

## Pendientes

Lo que falta ya no es código: depende de personas, de tabletas reales o de material grabado. La guía paso a paso, con cómo hacerlo y cómo se integra, está en [`docs/pendientes-del-equipo.md`](docs/pendientes-del-equipo.md). En resumen:

- **Voz:** grabar las frases del piloto que faltan (`docs/voz/guion.md`; `node tools/voz.mjs`).
- **Fotografías:** reemplazar los dibujos provisionales y los marcadores del banco por fotografías con licencia (decisión R11; `docs/imagenes/fotografias.csv`; `node tools/foto.mjs`). Mientras tanto, en modo de estudio ACT-01 y ACT-02 no arrancan con niños.
- **Revisión clínica:** aplicar la de la muestra (`tools/aplicar-revision.mjs`), revisar los 200 ítems fuera de ella (`#revision?ronda=2`), los pictogramas de `tortilla` y `camión`, las listas cerradas de P13 y las plantillas MOD-01, MOD-02 y NVB-01 (P17).
- **Tabletas reales:** medir la latencia de cada modelo con `#latencia` y el Arduino o la cámara lenta (H8.2; `tools/latencia.mjs`); con eso se llena `latencia_dispositivo_ms` y se confirma o replantea D1. La autoprueba corre sola en cada tableta.
- **Verificación (H8.6):** usabilidad con 5 terapeutas (H8.4) e implementación independiente en R (H3.7).
- **Llaves reales del investigador** (`tools/llaves.mjs`) antes de etiquetar la versión del estudio: con las de prueba la tableta no entra al modo de estudio.

## Referencias citadas en este README

- Pronk, T., Wiers, R. W., Molenkamp, B., y Murre, J. (2020). Mental chronometry in the pocket? Timing accuracy of web applications on touchscreen and keyboard devices. *Behavior Research Methods, 52*(3), 1371–1382. https://doi.org/10.3758/s13428-019-01321-2
- Ratcliff, R. (1993). Methods for dealing with reaction time outliers. *Psychological Bulletin, 114*(3), 510–532. https://doi.org/10.1037/0033-2909.114.3.510
- Yaseen, Y. A., Saleem, A. M. T., Bari, D. S., Nayef, R. T., y Yacoob Aldosky, H. Y. (2024, en línea). Evaluating mental chronometry as a quantitative measure of information processing in early childhood autism. *Applied Neuropsychology: Child, 15*(3), 271–277. https://doi.org/10.1080/21622965.2024.2394178

## Autoría y licencia

© 2026 Luis Nazariego Santome y equipo Neuro-BlueMinds. Todos los derechos reservados.

Equipo del prototipo:

- **Luis Nazariego Santome**, fundador y CEO de Neuro-BlueMinds: Catálogo de actividades y fichas técnicas, motor de medición y registro, banco de ítems y revisión clínica.
- **José Miguel Fausto Tapia**, cofundador y co-CEO de Neuro-BlueMinds: interfaz del terapeuta y del niño, y marca AutiPal en la aplicación.

La marca AutiPal (isotipo, logotipo y Manual de marca) es propiedad de Neuro-BlueMinds. Las tipografías Noto conservan su licencia SIL Open Font License 1.1.

### Pictogramas

Los pictogramas de `assets/picto/` son dibujos propios de Neuro-BlueMinds y están bajo los derechos anteriores. Hasta el banco 0.1.0 (ACT-02 0.5.0) la aplicación usaba pictogramas de ARASAAC; se retiraron el 24 de diciembre de 2026 porque su licencia no permite el uso comercial (`docs/legal/auditoria-licencias.md`).
