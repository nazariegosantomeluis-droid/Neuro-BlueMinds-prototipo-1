// Lista de archivos de la aplicación instalable (H6.1; RF-09, parte local; RNF-10). El trabajador
// de servicio (sw.js) la lee al instalarse y guarda todos esos archivos, para que la aplicación
// arranque y funcione sin conexión. Si se agrega o se quita un archivo, corre
// `node tools/generar-sw.mjs` (la prueba test/instalable.test.js falla si la lista no está al día).
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const CARPETAS = ['src', 'fichas', 'items', 'assets', 'config'];
const SUELTOS = ['index.html', 'manifest.webmanifest', 'version.json'];

const recorrer = (dir) =>
  readdirSync(join(RAIZ, dir)).flatMap((n) => {
    const ruta = join(dir, n);
    return statSync(join(RAIZ, ruta)).isDirectory() ? recorrer(ruta) : [relative('.', ruta).split('\\').join('/')];
  });

export const listaDeArchivos = () => ['./', ...SUELTOS, ...CARPETAS.flatMap(recorrer)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

// Huella de los archivos de la aplicación (revisión integral, COD-02): va en sw.js, así cualquier
// cambio en un archivo cambia sw.js y el navegador instala la versión nueva. version.json no entra:
// GitHub Pages lo reescribe al publicar.
export function huellaDeArchivos(archivos = listaDeArchivos()) {
  const h = createHash('sha256');
  for (const a of archivos) {
    if (a === './' || a === 'version.json') continue;
    h.update(a).update('\0').update(readFileSync(join(RAIZ, a))).update('\0');
  }
  return h.digest('hex').slice(0, 16);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const archivos = listaDeArchivos();
  writeFileSync(join(RAIZ, 'sw-archivos.json'), JSON.stringify({ archivos }, null, 1) + '\n');
  const ruta = join(RAIZ, 'sw.js');
  writeFileSync(ruta, readFileSync(ruta, 'utf8').replace(/^const VERSION = '[0-9a-f]*';$/m, `const VERSION = '${huellaDeArchivos(archivos)}';`));
  console.log(`sw-archivos.json: ${archivos.length} archivos.`);
}
