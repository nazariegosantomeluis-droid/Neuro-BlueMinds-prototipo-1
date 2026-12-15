// Servidor local para las pruebas en dispositivos físicos (fase 4): solo lee, no sale de la raíz,
// no sirve carpetas prohibidas y exige HTTPS en la red local.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { crearServidor, rutaSegura, leerArgumentos } from '../tools/servir-local.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');

test('rutaSegura no sale de la raíz ni entra en carpetas prohibidas', () => {
  assert.ok(rutaSegura(RAIZ, '/index.html').endsWith('index.html'));
  assert.ok(rutaSegura(RAIZ, '/').endsWith('index.html'));
  // La URL ya normaliza «..»: se queda dentro de la raíz.
  assert.ok(rutaSegura(RAIZ, '/%2e%2e/%2e%2e/etc/passwd').startsWith(RAIZ));
  // Barras codificadas: tras decodificar saldría de la raíz, y se rechaza.
  for (const u of ['/..%2f..%2fetc%2fpasswd', '/..%5c..%5cetc', '/.git/config', '/node_modules/x.js', '/dist-revision/index.html', '/docs/servidor/redactor/worker.mjs', '/a%00b']) {
    assert.equal(rutaSegura(RAIZ, u), null, u);
  }
});

test('leerArgumentos: solo localhost por omisión; la red local exige certificado', () => {
  assert.deepEqual(leerArgumentos([]), { puerto: 8080, raiz: '.', lan: false, cert: null, key: null });
  assert.throws(() => leerArgumentos(['--lan']), /HTTPS/);
  assert.equal(leerArgumentos(['--lan', '--cert', 'c', '--key', 'k']).puerto, 8443);
  assert.throws(() => leerArgumentos(['--puerto', '0']), /Puerto/);
  assert.throws(() => leerArgumentos(['--borrar']), /desconocido/);
});

test('crearServidor sirve la aplicación con su tipo y rechaza lo demás', async () => {
  const s = crearServidor({ raiz: RAIZ });
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${s.address().port}`;
  try {
    const i = await fetch(`${base}/index.html`);
    assert.equal(i.status, 200);
    assert.match(i.headers.get('content-type'), /text\/html/);
    assert.equal(i.headers.get('x-robots-tag'), 'noindex, nofollow');
    const js = await fetch(`${base}/src/app.js`);
    assert.match(js.headers.get('content-type'), /text\/javascript/);
    const m = await fetch(`${base}/manifest.webmanifest`);
    assert.match(m.headers.get('content-type'), /manifest\+json/);
    assert.equal((await fetch(`${base}/.git/HEAD`)).status, 404);
    assert.equal((await fetch(`${base}/no-existe.js`)).status, 404);
    assert.equal((await fetch(`${base}/index.html`, { method: 'POST' })).status, 405);
    assert.equal((await fetch(`${base}/index.html`, { method: 'DELETE' })).status, 405);
  } finally {
    await new Promise((r) => s.close(r));
  }
});
