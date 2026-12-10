// Publica (o quita) el servidor intermediario del redactor con IA (etapa 1, hallazgo E-02).
//
//   node tools/redactor-origen.mjs https://ia.consultorio.mx/borrador   lo publica
//   node tools/redactor-origen.mjs --quitar                              lo quita
//
// Escribe la dirección en config/redactor.json y deja en la política de seguridad del contenido de
// index.html solo `connect-src 'self'` más el origen de ese servidor. Después: node tools/generar-sw.mjs,
// npm test y commit.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { servicioValido } from '../src/modelos/redactor.js';

const RAIZ = new URL('../', import.meta.url);

export function conectarA(html, origen) {
  const fuentes = ["'self'", ...(origen ? [origen] : [])].join(' ');
  const nuevo = html.replace(/connect-src [^;"]*;/, `connect-src ${fuentes};`);
  if (nuevo === html && !html.includes(`connect-src ${fuentes};`)) throw new Error('No encontré connect-src en la política de seguridad de index.html.');
  return nuevo;
}

export function publicar(servicio, { raiz = RAIZ } = {}) {
  if (servicio !== null && !servicioValido(servicio)) throw new Error('La dirección debe empezar con https:// y no llevar espacios.');
  const origen = servicio ? new URL(servicio).origin : null;
  const rutaIndex = new URL('index.html', raiz);
  writeFileSync(rutaIndex, conectarA(readFileSync(rutaIndex, 'utf8'), origen));
  const rutaConfig = new URL('config/redactor.json', raiz);
  const config = JSON.parse(readFileSync(rutaConfig, 'utf8'));
  writeFileSync(rutaConfig, JSON.stringify({ ...config, servicio }, null, 1) + '\n');
  return origen;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2];
  if (!arg) {
    console.error('Uso: node tools/redactor-origen.mjs https://servidor/ruta | --quitar');
    process.exit(1);
  }
  try {
    const origen = publicar(arg === '--quitar' ? null : arg);
    console.log(origen ? `Redactor publicado: ${arg}. La política de seguridad solo deja conectar con ${origen}.` : 'Redactor quitado: la política de seguridad solo deja conexiones propias.');
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
