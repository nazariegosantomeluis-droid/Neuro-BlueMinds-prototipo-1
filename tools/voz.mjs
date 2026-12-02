// Procesa la voz grabada (H1.2; tanda 13). Toma una carpeta con un archivo por frase del guion
// (docs/voz/guion.csv), con el nombre de su clave (donde-esta-el-perro.wav, .m4a, .mp3…), y para cada
// uno: quita el silencio del inicio (empieza antes de 50 ms) y del final, pone una entrada y una salida
// suaves, deja la misma sonoridad en todas (OBJETIVO_LUFS, con pico verdadero de −1 dBTP o menos) y lo
// guarda en assets/audio/<clave>.mp3, MP3 mono de 44.1 kHz y 96 kbps. Agrega o actualiza su fila en
// items/licencias.csv (grabación propia, estado «propuesta» hasta que la escuche el equipo clínico).
// Avisa de los archivos que no están en el guion y de las frases del piloto que faltan.
// Necesita ffmpeg. Uso: node tools/voz.mjs <carpeta> --autor "Nombre" [--solo-revisar]
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { ROOT } from './build-items.mjs';
import { ffmpeg, muestras, sonoridad, inicioMs } from './sonidos.mjs';
import { guion } from './guion-voz.mjs';

export const OBJETIVO_VOZ_LUFS = -20;
export const PICO_VOZ_DBTP = -1;
const ANTES_MS = 15;
const DESPUES_MS = 150; // la cola de las consonantes finales («pez», «Por forma») no se corta
const ENTRADA_MS = 10;
const SALIDA_MS = 40;

// Fin del habla, en ms: el inicio de las muestras al revés.
export const finMs = (m, frecuencia = 44100) => Math.round((m.length / frecuencia) * 1000) - inicioMs(Float32Array.from(m).reverse(), frecuencia);

function procesar(origen, destino) {
  const m = muestras(origen);
  const desde = Math.max(0, inicioMs(m) - ANTES_MS);
  const hasta = Math.min(Math.round((m.length / 44100) * 1000), finMs(m) + DESPUES_MS);
  const dur = (hasta - desde) / 1000;
  const tmp = `${destino}.tmp.wav`;
  ffmpeg(['-y', '-v', 'error', '-i', origen, '-ss', String(desde / 1000), '-t', String(dur), '-af', `afade=t=in:d=${ENTRADA_MS / 1000},afade=t=out:st=${Math.max(0, dur - SALIDA_MS / 1000)}:d=${SALIDA_MS / 1000}`, '-ac', '1', '-ar', '44100', tmp]);
  const { lufs, picoDbtp } = sonoridad(tmp);
  const ganancia = Math.min(OBJETIVO_VOZ_LUFS - lufs, PICO_VOZ_DBTP - picoDbtp);
  ffmpeg(['-y', '-v', 'error', '-i', tmp, '-af', `volume=${ganancia.toFixed(2)}dB`, '-c:a', 'libmp3lame', '-b:a', '96k', '-ac', '1', '-ar', '44100', destino]);
  spawnSync('rm', ['-f', tmp]);
  const final = muestras(destino);
  return { inicioMs: inicioMs(final), duracionMs: Math.round((final.length / 44100) * 1000), ...sonoridad(destino) };
}

const csv = (v) => (/[",\n]/.test(String(v ?? '')) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? ''));
function parseCSV(texto) {
  const filas = [];
  let fila = [];
  let campo = '';
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') (campo += '"'), i++;
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ',') fila.push(campo), (campo = '');
    else if (c === '\n') fila.push(campo), filas.push(fila), (fila = []), (campo = '');
    else if (c !== '\r') campo += c;
  }
  if (campo || fila.length) fila.push(campo), filas.push(fila);
  return filas;
}

export function actualizarLicencias(rutaCSV, nuevas) {
  const [cabeza, ...resto] = parseCSV(readFileSync(rutaCSV, 'utf8'));
  const i = cabeza.indexOf('archivo');
  const porArchivo = new Map(resto.filter((f) => f.length > 1).map((f) => [f[i], f]));
  for (const n of nuevas) porArchivo.set(n.archivo, cabeza.map((c) => n[c] ?? ''));
  const filas = [...porArchivo.values()].sort((a, b) => a[i].localeCompare(b[i]));
  writeFileSync(rutaCSV, [cabeza, ...filas].map((f) => f.map(csv).join(',')).join('\n') + '\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [carpeta] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const autor = process.argv[process.argv.indexOf('--autor') + 1];
  if (!carpeta || !process.argv.includes('--autor') || !autor) {
    console.error('Uso: node tools/voz.mjs <carpeta> --autor "Nombre de quien grabó" [--solo-revisar]');
    process.exit(1);
  }
  const g = new Map(guion().map((x) => [x.clave, x]));
  const archivos = readdirSync(carpeta).filter((f) => /\.(wav|m4a|mp3|ogg|flac|aac)$/i.test(f));
  const ajenos = archivos.filter((f) => !g.has(basename(f, extname(f))));
  const licencias = [];
  for (const f of archivos.filter((x) => !ajenos.includes(x))) {
    const clave = basename(f, extname(f));
    const destino = join(ROOT, `assets/audio/${clave}.mp3`);
    if (process.argv.includes('--solo-revisar')) continue;
    const m = procesar(join(carpeta, f), destino);
    console.log(`${clave}: ${m.duracionMs} ms, inicio ${m.inicioMs} ms, ${m.lufs} LUFS, pico ${m.picoDbtp} dBTP`);
    licencias.push({ archivo: `assets/audio/${clave}.mp3`, tipo: 'audio', origen: 'Grabación propia', autor, propietario: 'Equipo Neuro-BlueMinds', licencia: 'Todos los derechos reservados', estado: 'propuesta', notas: `Consigna «${g.get(clave).texto}» (${g.get(clave).actividades}). Recortada y con sonoridad igualada con tools/voz.mjs. Escucharla antes de usarla con niños.` });
  }
  if (licencias.length) actualizarLicencias(join(ROOT, 'items/licencias.csv'), licencias);
  const faltan = [...g.values()].filter((x) => x.piloto && !existsSync(join(ROOT, x.archivo)));
  if (ajenos.length) console.log(`No están en el guion (no se usaron): ${ajenos.join(', ')}`);
  console.log(faltan.length ? `Faltan ${faltan.length} frases del piloto: ${faltan.map((x) => x.clave).join(', ')}` : 'Están todas las frases del piloto.');
}
