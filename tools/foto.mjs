// Agrega una fotografía al banco (decisión R11; tanda 13). Copia la foto a
// assets/img/<concepto>/<n>.jpg en JPG de 1024 px como máximo por lado (con ffmpeg), borra el dibujo o
// el marcador anterior de ese ejemplar y su fila de items/licencias.csv, agrega la fila de la foto
// (estado «propuesta» hasta que la revise el equipo clínico) y regenera el banco con
// tools/build-items.mjs. Uso:
//   node tools/foto.mjs <concepto> <1|2|3> <archivo> --autor "Nombre" --licencia "Unsplash License" --url "https://…" [--origen "Unsplash"]
import { readFileSync, writeFileSync, existsSync, readdirSync, rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { ROOT } from './build-items.mjs';
import { actualizarLicencias } from './voz.mjs';

const opcion = (n) => (process.argv.includes(`--${n}`) ? process.argv[process.argv.indexOf(`--${n}`) + 1] : null);

export function agregarFoto({ concepto, ejemplar, archivo, autor, licencia, url, origen = 'Banco de imágenes', root = ROOT }) {
  const { conceptos } = JSON.parse(readFileSync(join(root, 'items/conceptos.json'), 'utf8'));
  if (!conceptos.some((c) => c.id === concepto)) throw new Error(`No hay un concepto «${concepto}» en items/conceptos.json.`);
  if (![1, 2, 3].includes(ejemplar)) throw new Error('El ejemplar es 1, 2 o 3.');
  if (!existsSync(archivo)) throw new Error(`No existe ${archivo}.`);
  if (!autor || !licencia || !url) throw new Error('Faltan --autor, --licencia o --url: la licencia pide citar al autor y el origen.');
  const dir = join(root, 'assets/img', concepto);
  mkdirSync(dir, { recursive: true });
  const anteriores = readdirSync(dir).filter((f) => f.startsWith(`${ejemplar}.`)).map((f) => `assets/img/${concepto}/${f}`);
  const destino = `assets/img/${concepto}/${ejemplar}.jpg`;
  const tmp = join(dir, `${ejemplar}.nueva.jpg`);
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', archivo, '-vf', "scale='min(1024,iw)':'min(1024,ih)':force_original_aspect_ratio=decrease", '-q:v', '3', tmp]);
  if (r.error || r.status) throw new Error(`ffmpeg no pudo convertir la foto: ${r.stderr?.toString() || r.error?.message}`);
  for (const a of anteriores) rmSync(join(root, a));
  spawnSync('mv', [tmp, join(root, destino)]);
  // Quita las filas de los archivos anteriores y agrega la de la foto.
  const csvRuta = join(root, 'items/licencias.csv');
  const lineas = readFileSync(csvRuta, 'utf8').split('\n');
  const quitar = new Set(anteriores.filter((a) => a !== destino));
  writeFileSync(csvRuta, lineas.filter((l) => !quitar.has(l.split(',')[0])).join('\n'));
  actualizarLicencias(csvRuta, [{ archivo: destino, tipo: 'imagen', concepto, ejemplar: String(ejemplar), origen, autor, propietario: autor, licencia, url_origen: url, estado: 'propuesta', notas: `Fotografía${ejemplar === 3 ? ' para las sondas (objeto distinto de los ejemplares 1 y 2)' : ''}. Revisar con el equipo clínico antes de usarla con niños.` }]);
  spawnSync(process.execPath, [join(root, 'tools/build-items.mjs')], { stdio: 'inherit', cwd: root });
  return { destino, quitados: [...anteriores] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [concepto, n, archivo] = process.argv.slice(2).filter((a, i, xs) => !a.startsWith('--') && !xs[i - 1]?.startsWith('--'));
  try {
    const r = agregarFoto({ concepto, ejemplar: Number(n), archivo, autor: opcion('autor'), licencia: opcion('licencia'), url: opcion('url'), origen: opcion('origen') ?? 'Banco de imágenes' });
    console.log(`Listo: ${r.destino}. Corre npm run check-items.`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
