// Arma el entorno de revisión para especialistas en dist-revision/ (fase 2). No publica nada.
//
//   node tools/escenarios-revision.mjs     (si cambiaron el simulador o el motor)
//   node tools/construir-revision.mjs [carpeta]
//
// Copia solo los archivos de la aplicación (los de sw-archivos.json, los mismos que funcionan sin
// conexión), y cambia tres cosas respecto de la publicación normal:
// - config/entorno.json → «revision»: banda de DATOS FICTICIOS, siempre demostración, sin modo
//   clínico, sin configuración de estudio y sin salida de datos.
// - config/redactor.json → «/api/redactor»: la función de Cloudflare Pages del mismo origen, que por
//   omisión responde en modo SIMULADO (docs/servidor/revision/).
// - config/escenarios/: los escenarios ficticios de docs/review/escenarios/.
// Además escribe _headers y robots.txt (noindex). No son la barrera: la barrera es Cloudflare Access
// y el middleware que verifica su token en cada petición (docs/servidor/revision/functions/).
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
export const MARCA_SALIDA = '.autipal-revision';

export function construirRevision(salida = join(RAIZ, 'dist-revision')) {
  const destino = resolve(salida);
  // Seguridad: nunca borrar una carpeta que no sea una salida anterior de esta herramienta. Se rechazan
  // la raíz del sistema, la carpeta personal, el repositorio y cualquier carpeta que lo contenga, y una
  // carpeta existente solo se vacía si lleva la marca que deja esta herramienta.
  const raiz = resolve(RAIZ);
  const prohibidas = new Set([resolve('/'), resolve(homedir())]);
  if (prohibidas.has(destino) || destino === raiz || raiz.startsWith(destino + sep)) throw new Error(`Salida no permitida: ${destino}.`);
  if (existsSync(destino)) {
    const vacia = readdirSync(destino).length === 0;
    if (!vacia && !existsSync(join(destino, MARCA_SALIDA))) throw new Error(`${destino} ya existe y no es una salida de esta herramienta (falta ${MARCA_SALIDA}); no se borra.`);
    rmSync(destino, { recursive: true, force: true });
  }
  mkdirSync(destino, { recursive: true });
  writeFileSync(join(destino, MARCA_SALIDA), 'Salida de tools/construir-revision.mjs. Se puede borrar.\n');
  const { archivos } = JSON.parse(readFileSync(join(RAIZ, 'sw-archivos.json'), 'utf8'));
  const lista = [...new Set([...archivos.filter((a) => a !== './'), 'sw.js', 'sw-archivos.json', 'version.json'])];
  for (const a of lista) {
    const de = join(RAIZ, a);
    if (!existsSync(de)) throw new Error(`Falta ${a} (¿sw-archivos.json desactualizado? node tools/generar-sw.mjs).`);
    mkdirSync(dirname(join(destino, a)), { recursive: true });
    copyFileSync(de, join(destino, a));
  }
  const escribir = (ruta, texto) => {
    mkdirSync(dirname(join(destino, ruta)), { recursive: true });
    writeFileSync(join(destino, ruta), texto);
  };
  escribir('config/entorno.json', JSON.stringify({ nota: 'Entorno de revisión para especialistas: DATOS FICTICIOS DE DEMOSTRACIÓN. Lo escribió tools/construir-revision.mjs.', entorno: 'revision' }, null, 1) + '\n');
  escribir('config/redactor.json', JSON.stringify({ nota: 'Función /api/redactor de Cloudflare Pages en el mismo origen; responde SIMULADO salvo que se autorice la IA real en el servidor.', servicio: '/api/redactor' }, null, 1) + '\n');
  const esc = join(RAIZ, 'docs/review/escenarios');
  const escenarios = readdirSync(esc).filter((f) => f.endsWith('.json'));
  if (!escenarios.includes('indice.json')) throw new Error('Faltan los escenarios: node tools/escenarios-revision.mjs');
  mkdirSync(join(destino, 'config/escenarios'), { recursive: true });
  for (const f of escenarios) {
    const e = JSON.parse(readFileSync(join(esc, f), 'utf8'));
    if (f !== 'indice.json' && (e.ficticio !== true || e.marca !== 'DATOS FICTICIOS DE DEMOSTRACIÓN')) throw new Error(`${f} no está marcado como ficticio.`);
    copyFileSync(join(esc, f), join(destino, 'config/escenarios', f));
  }
  escribir('_headers', ['/*', '  X-Robots-Tag: noindex, nofollow, noarchive', '  Referrer-Policy: no-referrer', '  X-Content-Type-Options: nosniff', '  X-Frame-Options: DENY', '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()', ''].join('\n'));
  escribir('robots.txt', 'User-agent: *\nDisallow: /\n');
  return { destino, archivos: lista.length, escenarios: escenarios.length - 1 };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = construirRevision(process.argv[2]);
  console.log(`Entorno de revisión en ${r.destino}: ${r.archivos} archivos de la aplicación y ${r.escenarios} escenarios ficticios. No se publicó nada.`);
}
