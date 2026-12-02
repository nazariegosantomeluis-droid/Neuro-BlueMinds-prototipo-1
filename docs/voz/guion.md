# Guion de la voz grabada

Generado por `node tools/guion-voz.mjs` desde el banco de ítems. No editar a mano: si cambia el banco, se vuelve a generar.

**345 frases**: 63 del piloto (ACT-01, ACT-02 y ACT-07; graba estas primero) y 282 de las actividades de uso posterior. Ya grabadas: 24. La lista completa, con las actividades de cada frase, está en [`guion.csv`](guion.csv).

## Cómo grabar

1. **Una sola voz para todo**, adulta, cálida y clara, en español de México; la misma persona en todas las sesiones de grabación.
2. **Lugar:** un cuarto pequeño con muebles, cortinas o ropa colgada (absorben el eco), lejos de ventanas, refrigerador y aire acondicionado. Celular en modo avión.
3. **Equipo:** un celular sirve. Ponlo a 20 o 30 cm de la boca, un poco de lado (para que las «p» no golpeen el micrófono). Graba en el formato de mejor calidad que tenga (WAV o M4A, no compresión de mensajería).
4. **Forma de decirlo:** tono neutro y amable, sin exagerar, a un ritmo un poco más lento que el normal; la misma entonación de pregunta en todas («¿Dónde está…?»). Sin «muy bien» ni nada que no esté en el texto.
5. **Un archivo por frase**, con el nombre de la columna «archivo» sin la carpeta ni la extensión (por ejemplo, `donde-esta-el-perro.wav`). Deja medio segundo de silencio antes y después; el recorte lo hace la herramienta.
6. **Toma de prueba:** graba 3 frases, escúchalas con audífonos y corrige el lugar o la distancia antes de grabar todo.
7. **Procesar:** pon los archivos en una carpeta y corre `node tools/voz.mjs <carpeta> --autor "Nombre de quien grabó"` (necesita ffmpeg). Quita el silencio inicial (menos de 50 ms, como pide H1.2), deja la misma sonoridad en todas, las guarda en `assets/audio/` en MP3 y agrega su fila en `items/licencias.csv`. Después, `npm run check-items` debe decir que no falta ningún audio del piloto.
8. **Permiso:** quien preste la voz firma una cesión de derechos de uso de su grabación para el proyecto (también para un uso comercial posterior).

## Frases del piloto

| # | Archivo | Texto |
| --- | --- | --- |
| 1 | `cual-es-igual` | ¿Cuál es igual? |
| 2 | `donde-esta-el-avion` | ¿Dónde está el avión? |
| 3 | `donde-esta-el-barco` | ¿Dónde está el barco? |
| 4 | `donde-esta-el-caballo` | ¿Dónde está el caballo? |
| 5 | `donde-esta-el-calcetin` | ¿Dónde está el calcetín? |
| 6 | `donde-esta-el-camion` | ¿Dónde está el camión? |
| 7 | `donde-esta-el-camion-de-bomberos` | ¿Dónde está el camión de bomberos? |
| 8 | `donde-esta-el-carro` | ¿Dónde está el carro? |
| 9 | `donde-esta-el-cepillo-de-dientes` | ¿Dónde está el cepillo de dientes? |
| 10 | `donde-esta-el-conejo` | ¿Dónde está el conejo? |
| 11 | `donde-esta-el-gato` | ¿Dónde está el gato? |
| 12 | `donde-esta-el-helicoptero` | ¿Dónde está el helicóptero? |
| 13 | `donde-esta-el-huevo` | ¿Dónde está el huevo? |
| 14 | `donde-esta-el-jabon` | ¿Dónde está el jabón? |
| 15 | `donde-esta-el-ojo` | ¿Dónde está el ojo? |
| 16 | `donde-esta-el-pajaro` | ¿Dónde está el pájaro? |
| 17 | `donde-esta-el-pan` | ¿Dónde está el pan? |
| 18 | `donde-esta-el-pantalon` | ¿Dónde está el pantalón? |
| 19 | `donde-esta-el-pastel` | ¿Dónde está el pastel? |
| 20 | `donde-esta-el-pato` | ¿Dónde está el pato? |
| 21 | `donde-esta-el-peine` | ¿Dónde está el peine? |
| 22 | `donde-esta-el-pelo` | ¿Dónde está el pelo? |
| 23 | `donde-esta-el-perro` | ¿Dónde está el perro? |
| 24 | `donde-esta-el-pie` | ¿Dónde está el pie? |
| 25 | `donde-esta-el-platano` | ¿Dónde está el plátano? |
| 26 | `donde-esta-el-plato` | ¿Dónde está el plato? |
| 27 | `donde-esta-el-pollito` | ¿Dónde está el pollito? |
| 28 | `donde-esta-el-short` | ¿Dónde está el short? |
| 29 | `donde-esta-el-sombrero` | ¿Dónde está el sombrero? |
| 30 | `donde-esta-el-sueter` | ¿Dónde está el suéter? |
| 31 | `donde-esta-el-telefono` | ¿Dónde está el teléfono? |
| 32 | `donde-esta-el-tren` | ¿Dónde está el tren? |
| 33 | `donde-esta-el-vaso` | ¿Dónde está el vaso? |
| 34 | `donde-esta-el-vestido` | ¿Dónde está el vestido? |
| 35 | `donde-esta-el-zapato` | ¿Dónde está el zapato? |
| 36 | `donde-esta-la-almohada` | ¿Dónde está la almohada? |
| 37 | `donde-esta-la-arana` | ¿Dónde está la araña? |
| 38 | `donde-esta-la-bicicleta` | ¿Dónde está la bicicleta? |
| 39 | `donde-esta-la-boca` | ¿Dónde está la boca? |
| 40 | `donde-esta-la-cabeza` | ¿Dónde está la cabeza? |
| 41 | `donde-esta-la-carreola` | ¿Dónde está la carreola? |
| 42 | `donde-esta-la-cuchara` | ¿Dónde está la cuchara? |
| 43 | `donde-esta-la-escoba` | ¿Dónde está la escoba? |
| 44 | `donde-esta-la-falda` | ¿Dónde está la falda? |
| 45 | `donde-esta-la-galleta` | ¿Dónde está la galleta? |
| 46 | `donde-esta-la-leche` | ¿Dónde está la leche? |
| 47 | `donde-esta-la-mano` | ¿Dónde está la mano? |
| 48 | `donde-esta-la-manzana` | ¿Dónde está la manzana? |
| 49 | `donde-esta-la-mariposa` | ¿Dónde está la mariposa? |
| 50 | `donde-esta-la-moto` | ¿Dónde está la moto? |
| 51 | `donde-esta-la-naranja` | ¿Dónde está la naranja? |
| 52 | `donde-esta-la-nariz` | ¿Dónde está la nariz? |
| 53 | `donde-esta-la-oreja` | ¿Dónde está la oreja? |
| 54 | `donde-esta-la-paleta` | ¿Dónde está la paleta? |
| 55 | `donde-esta-la-panza` | ¿Dónde está la panza? |
| 56 | `donde-esta-la-playera` | ¿Dónde está la playera? |
| 57 | `donde-esta-la-tortilla` | ¿Dónde está la tortilla? |
| 58 | `donde-esta-la-vaca` | ¿Dónde está la vaca? |
| 59 | `donde-estan-las-llaves` | ¿Dónde están las llaves? |
| 60 | `donde-estan-los-dientes` | ¿Dónde están los dientes? |
| 61 | `donde-estan-los-lentes` | ¿Dónde están los lentes? |
| 62 | `por-color` | Por color |
| 63 | `por-forma` | Por forma |
