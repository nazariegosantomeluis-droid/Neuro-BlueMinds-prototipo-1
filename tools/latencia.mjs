// Tabla de latencias por modelo de tableta (H8.2; RNF-02; Arquitectura 5.3 y 13.2; tanda 14). Une,
// ensayo por ensayo, lo que descargó la tableta en la prueba #latencia con lo que midió el montaje
// (Arduino o cámara lenta) y guarda el resultado en config/latencias.json.
//
//   Arduino (arduino.csv: ensayo,ms; lo imprime tools/hardware/latencia/latencia.ino):
//     node tools/latencia.mjs latencia-toque-SM-X200-2026-12-10.csv arduino.csv --responsable "Nombre"
//   Cámara lenta (video.csv: ensayo,cuadro_inicio,cuadro_fin):
//     node tools/latencia.mjs latencia-toque-SM-X200-2026-12-10.csv video.csv --fps 240 --responsable "Nombre"
//
// La prueba (toque, audio o aparicion) sale del archivo de la tableta:
// - toque: guarda la media, la desviación estándar y si el modelo se admite (8 ms o menos, RNF-02);
// - audio: agrega al modelo la latencia del toque al sonido;
// - aparicion: compara lo que se le suma de verdad a tr_bruto_ms con la media de «toque» y lo guarda
//   como comprobación.
// Opciones: --modelo "…" y --sistema 13 (si la tableta no los informó), --fabricante "Samsung",
// --minimo 100. Después: node tools/generar-sw.mjs, npm test y commit.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parsearCSV } from '../src/compuerta.js';
import { medirPrueba, MINIMO_ENSAYOS, DE_MAXIMA_MS } from '../src/latencia.js';

export const RUTA_LATENCIAS = new URL('../config/latencias.json', import.meta.url);

export function guardarLatencia({ tableta, anotaciones, fps = null, responsable = null, fabricante = null, modelo = null, sistema = null, minimo = MINIMO_ENSAYOS, fecha = new Date().toISOString().slice(0, 10), ruta = RUTA_LATENCIAS }) {
  const m = modelo || tableta.find((f) => f.modelo)?.modelo;
  if (!m) throw new Error('El archivo de la tableta no trae el modelo: pásalo con --modelo "…" («Personas y tableta» lo muestra).');
  const r = medirPrueba(tableta, anotaciones, { fps, minimo });
  if (r.prueba === 'toque' && !responsable) throw new Error('Falta --responsable "Nombre" (Arquitectura 5.3).');
  const metodo = fps ? `cámara a ${fps} cuadros por segundo` : 'Arduino con piezo y sensor';
  const t0 = tableta[0] ?? {};
  const tabla = JSON.parse(readFileSync(ruta, 'utf8'));
  const antes = tabla.modelos[m] ?? {};
  if (r.prueba === 'toque') {
    tabla.modelos[m] = {
      ...antes,
      fabricante: fabricante ?? antes.fabricante ?? null,
      sistema: sistema ?? (t0.sistema || null),
      navegador: t0.navegador || null,
      pantalla: t0.pantalla || null,
      hz: t0.hz === '' || t0.hz == null ? null : Number(t0.hz),
      cuadros_perdidos_pct: t0.cuadros_perdidos_pct === '' || t0.cuadros_perdidos_pct == null ? null : Number(t0.cuadros_perdidos_pct),
      latencia_ms: r.media_ms,
      de_ms: r.de_ms,
      mediana_ms: r.mediana_ms,
      n: r.n,
      admitido: r.admitido,
      metodo,
      fecha,
      responsable,
      version_app: t0.version_app || null,
    };
  } else if (r.prueba === 'audio') {
    tabla.modelos[m] = { ...antes, audio_ms: r.media_ms, audio_de_ms: r.de_ms, audio_n: r.n, audio_reportado_ms: t0.audio_reportado_ms === '' || t0.audio_reportado_ms == null ? null : Number(t0.audio_reportado_ms), audio_metodo: fps ? metodo : 'Arduino con piezo y micrófono', audio_fecha: fecha };
  } else {
    tabla.modelos[m] = { ...antes, comprobacion: { media_ms: r.media_ms, de_ms: r.de_ms, n: r.n, diferencia_con_toque_ms: Number.isFinite(antes.latencia_ms) ? Math.round((r.media_ms - antes.latencia_ms) * 10) / 10 : null, metodo, fecha } };
  }
  tabla.modelos = Object.fromEntries(Object.entries(tabla.modelos).sort(([a], [b]) => (a < b ? -1 : 1)));
  writeFileSync(ruta, JSON.stringify(tabla, null, 1) + '\n');
  return { modelo: m, ...r, entrada: tabla.modelos[m] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opcion = (n) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : null);
  const archivos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
  if (archivos.length !== 2) {
    console.error('Uso: node tools/latencia.mjs <latencia-de-la-tableta.csv> <arduino.csv o video.csv> [--fps 240] --responsable "Nombre" [--fabricante "…"] [--modelo "…"] [--sistema 13] [--minimo 100]');
    process.exit(1);
  }
  try {
    const [tableta, anotaciones] = archivos.map((a) => parsearCSV(readFileSync(a, 'utf8')));
    const r = guardarLatencia({ tableta, anotaciones, fps: opcion('fps') ? Number(opcion('fps')) : null, responsable: opcion('responsable'), fabricante: opcion('fabricante'), modelo: opcion('modelo'), sistema: opcion('sistema'), minimo: opcion('minimo') ? Number(opcion('minimo')) : MINIMO_ENSAYOS });
    const base = `${r.modelo}, prueba «${r.prueba}»: media ${r.media_ms} ms, desviación estándar ${r.de_ms} ms, mediana ${r.mediana_ms} ms (${r.min_ms} a ${r.max_ms}), ${r.n} ensayos.`;
    const extra = r.prueba === 'toque' ? (r.admitido ? ' Modelo admitido.' : ` NO admitido: la desviación estándar pasa de ${DE_MAXIMA_MS} ms (RNF-02). Revisa el montaje y repite; si sigue igual, ese modelo no sirve para el estudio.`) : r.prueba === 'aparicion' && r.entrada.comprobacion.diferencia_con_toque_ms !== null ? ` Diferencia con la media de «toque»: ${r.entrada.comprobacion.diferencia_con_toque_ms} ms.` : '';
    console.log(`${base}${extra}${r.sin_pareja.length ? ` Sin medir: ensayos ${r.sin_pareja.join(', ')}.` : ''} Guardado en config/latencias.json.`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
