#!/usr/bin/env node
// Servidor estático para probar AutiPal en dispositivos físicos sin publicarla (fase 4,
// docs/testing/physical-devices/protocol.md, sección 4).
//
// - Por omisión escucha solo en 127.0.0.1 (HTTP en localhost ya es un contexto seguro: el cifrado
//   y el trabajador de servicio funcionan). Para Android, con cable: chrome://inspect → Port forwarding.
// - Con --lan escucha en la red local y EXIGE --cert y --key (HTTPS), porque fuera de localhost el
//   navegador no permite el cifrado. Pensado para un certificado propio de mkcert.
// - Solo lee archivos dentro de la carpeta servida, nunca escribe ni borra nada, no tiene registro de
//   peticiones con datos y no sirve dist-revision, .git ni node_modules.
//
// Uso: node tools/servir-local.mjs [--puerto 8080] [--raiz .] [--lan --cert c.pem --key k.pem]
import { createServer as crearHttp } from 'node:http';
import { createServer as crearHttps } from 'node:https';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};
// Carpetas que no se sirven nunca.
export const PROHIBIDAS = ['.git', 'node_modules', 'dist-revision', 'docs/servidor'];

// Ruta del archivo pedido, o null si sale de la raíz o cae en una carpeta prohibida.
export function rutaSegura(raiz, url) {
  let camino;
  try {
    camino = decodeURIComponent(new URL(url, 'http://x').pathname);
  } catch {
    return null;
  }
  // Barras invertidas: en Windows serían separadores; no hay archivos de la aplicación con ellas.
  if (camino.includes('\0') || camino.includes('\\')) return null;
  if (camino.endsWith('/')) camino += 'index.html';
  const base = resolve(raiz);
  const final = resolve(join(base, camino));
  if (final !== base && !final.startsWith(base + sep)) return null;
  const relativa = final.slice(base.length + 1).split(sep).join('/');
  if (PROHIBIDAS.some((p) => relativa === p || relativa.startsWith(`${p}/`))) return null;
  return final;
}

export function crearServidor({ raiz, tls = null }) {
  const manejar = async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { allow: 'GET, HEAD' }).end();
      return;
    }
    const archivo = rutaSegura(raiz, req.url);
    if (!archivo) {
      res.writeHead(404).end('no');
      return;
    }
    try {
      const info = await stat(archivo);
      if (!info.isFile()) throw new Error('no es archivo');
      const cuerpo = await readFile(archivo);
      res.writeHead(200, {
        'content-type': TIPOS[extname(archivo).toLowerCase()] ?? 'application/octet-stream',
        'cache-control': 'no-cache',
        'x-content-type-options': 'nosniff',
        'x-robots-tag': 'noindex, nofollow',
      });
      res.end(req.method === 'HEAD' ? undefined : cuerpo);
    } catch {
      res.writeHead(404).end('no');
    }
  };
  return tls ? crearHttps(tls, manejar) : crearHttp(manejar);
}

export function leerArgumentos(argv) {
  const a = { puerto: null, raiz: '.', lan: false, cert: null, key: null };
  for (let i = 0; i < argv.length; i++) {
    const v = argv[i];
    if (v === '--lan') a.lan = true;
    else if (v === '--puerto') a.puerto = Number(argv[++i]);
    else if (v === '--raiz') a.raiz = argv[++i];
    else if (v === '--cert') a.cert = argv[++i];
    else if (v === '--key') a.key = argv[++i];
    else throw new Error(`Argumento desconocido: ${v}`);
  }
  if (a.lan && !(a.cert && a.key)) throw new Error('Con --lan hacen falta --cert y --key: fuera de localhost el navegador exige HTTPS.');
  a.puerto ??= a.cert ? 8443 : 8080;
  if (!Number.isInteger(a.puerto) || a.puerto < 1 || a.puerto > 65535) throw new Error('Puerto no válido.');
  return a;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let a;
  try {
    a = leerArgumentos(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  const tls = a.cert ? { cert: readFileSync(a.cert), key: readFileSync(a.key) } : null;
  const host = a.lan ? '0.0.0.0' : '127.0.0.1';
  crearServidor({ raiz: a.raiz, tls }).listen(a.puerto, host, () => {
    const esquema = tls ? 'https' : 'http';
    console.log(`AutiPal en ${esquema}://${a.lan ? '<IP de esta computadora>' : 'localhost'}:${a.puerto}`);
    if (a.lan) console.log('AVISO: visible en la red local. Solo datos ficticios. Apágalo (Ctrl+C) al terminar.');
  });
}
