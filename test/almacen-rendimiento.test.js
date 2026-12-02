// Revisión integral, COD-01: con cada ensayo se volvía a cifrar y pasar a base64 todo el registro en
// el hilo principal (unos 240 a 380 ms por ensayo con 3,000 filas en una computadora). Ahora:
// - las escrituras de una misma clave que esperan en la cola se juntan en una (la última);
// - lo cifrado se guarda en IndexedDB como bytes, sin base64; lo guardado antes en base64 se sigue
//   leyendo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearAlmacen, memoriaIDB, derivarLlave, descifrar } from '../src/almacen.js';

const CLAVES = ['neuro-blueminds.registro'];
const RAPIDO = { iteraciones: 1000 };

function criptoContado() {
  let n = 0;
  const subtle = new Proxy(globalThis.crypto.subtle, {
    get(t, p) {
      const f = t[p];
      if (p === 'encrypt') return (...a) => (n++, f.apply(t, a));
      return typeof f === 'function' ? f.bind(t) : f;
    },
  });
  return { cripto: { subtle, getRandomValues: (a) => globalThis.crypto.getRandomValues(a) }, cuenta: () => n };
}

test('varias escrituras seguidas de la misma clave se cifran una o dos veces, y queda la última', async () => {
  const db = memoriaIDB();
  const { cripto, cuenta } = criptoContado();
  const a = crearAlmacen({ db, claves: CLAVES, cripto });
  await a.crearPin('48291573', RAPIDO);
  await a.listo();
  const antes = cuenta();
  for (let i = 1; i <= 20; i++) a.storage.setItem('neuro-blueminds.registro', JSON.stringify({ i }));
  await a.listo();
  assert.ok(cuenta() - antes <= 2, `cifrados: ${cuenta() - antes}`);
  const b = crearAlmacen({ db, claves: CLAVES });
  assert.equal(await b.desbloquear('48291573'), true);
  assert.equal(b.storage.getItem('neuro-blueminds.registro'), JSON.stringify({ i: 20 }));
});

test('lo cifrado se guarda como bytes (sin base64)', async () => {
  const db = memoriaIDB();
  const a = crearAlmacen({ db, claves: CLAVES });
  await a.crearPin('48291573', RAPIDO);
  a.storage.setItem('neuro-blueminds.registro', '[1,2,3]');
  await a.listo();
  const sobre = db.mapa.get('neuro-blueminds.registro');
  assert.ok(sobre.iv instanceof Uint8Array && sobre.datos instanceof Uint8Array);
});

test('un valor guardado en base64 por una versión anterior se sigue leyendo', async () => {
  const sal = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const llave = await derivarLlave('48291573', sal, 1000);
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const datos = await globalThis.crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode('k') }, llave, new TextEncoder().encode('hola'));
  const viejo = { iv: Buffer.from(iv).toString('base64'), datos: Buffer.from(datos).toString('base64') };
  assert.equal(await descifrar(llave, 'k', viejo), 'hola');
});
