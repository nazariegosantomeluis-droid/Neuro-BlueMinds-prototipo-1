// Tanda 13: personas con PIN propio. Una llave de datos aleatoria, envuelta una vez por persona; el
// administrador da de alta y de baja; cada quien cambia su PIN; un almacén de un solo PIN (versión
// 0.1.0) se convierte al abrirlo sin volver a cifrar los registros.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearAlmacen, memoriaIDB, derivarLlave, cifrar } from '../src/almacen.js';

const CLAVES = ['neuro-blueminds.registro'];
const R = { iteraciones: 1000 };
const nuevo = async () => {
  const db = memoriaIDB();
  const a = crearAlmacen({ db, claves: CLAVES });
  await a.crearPin('11112222', { ...R, nombre: 'Luis' });
  a.storage.setItem('neuro-blueminds.registro', '[{"x":1}]');
  await a.listo();
  return { db, a };
};

test('el primer PIN es del administrador, con su nombre; nada de los PIN se guarda', async () => {
  const { db, a } = await nuevo();
  assert.deepEqual(a.persona.nombre, 'Luis');
  assert.equal(a.persona.rol, 'administrador');
  const meta = JSON.stringify(db.mapa.get('__meta__'));
  assert.ok(!meta.includes('11112222'));
  assert.deepEqual((await crearAlmacen({ db, claves: CLAVES }).personas()).map((p) => p.nombre), ['Luis']);
});

test('alta de una terapeuta: abre con su PIN, lee lo mismo y no puede dar de alta a nadie', async () => {
  const { db, a } = await nuevo();
  await assert.rejects(a.agregarPersona({ nombre: 'Ana', pin: '33334444' }, { ...R, pinAdministrador: '99999999' }), /Tu PIN no es correcto/);
  await assert.rejects(a.agregarPersona({ nombre: 'Ana', pin: '333' }, { ...R, pinAdministrador: '11112222' }), /al menos 8/);
  const ana = await a.agregarPersona({ nombre: 'Ana', pin: '33334444' }, { ...R, pinAdministrador: '11112222' });
  await assert.rejects(a.agregarPersona({ nombre: 'ana', pin: '55556666' }, { ...R, pinAdministrador: '11112222' }), /Ya hay una persona/);
  const b = crearAlmacen({ db, claves: CLAVES });
  assert.equal(await b.desbloquear('11112222', { personaId: ana.id }), false, 'el PIN de otra persona no abre como Ana');
  assert.equal(await b.desbloquear('33334444', { personaId: ana.id }), true);
  assert.equal(b.persona.nombre, 'Ana');
  assert.equal(b.storage.getItem('neuro-blueminds.registro'), '[{"x":1}]');
  await assert.rejects(b.agregarPersona({ nombre: 'Eva', pin: '55556666' }, { ...R, pinAdministrador: '33334444' }), /Solo un administrador/);
  // Cada quien cambia su PIN.
  await b.cambiarPin('33334444', '77778888', R);
  const c = crearAlmacen({ db, claves: CLAVES });
  assert.equal(await c.desbloquear('33334444'), false);
  assert.equal(await c.desbloquear('77778888'), true);
  assert.equal(c.persona.nombre, 'Ana');
});

test('baja: no a sí misma y siempre queda un administrador; la persona dada de baja ya no abre', async () => {
  const { db, a } = await nuevo();
  const ana = await a.agregarPersona({ nombre: 'Ana', pin: '33334444' }, { ...R, pinAdministrador: '11112222' });
  await assert.rejects(a.quitarPersona(a.persona.id, { pinAdministrador: '11112222' }), /a ti misma/);
  await a.quitarPersona(ana.id, { pinAdministrador: '11112222' });
  const b = crearAlmacen({ db, claves: CLAVES });
  assert.equal(await b.desbloquear('33334444'), false);
  assert.deepEqual((await b.personas()).map((p) => p.nombre), ['Luis']);
});

test('un almacén de un solo PIN (versión 0.1.0) se convierte al abrirlo, sin volver a cifrar los registros', async () => {
  const db = memoriaIDB();
  const sal = new Uint8Array(16).fill(7);
  const l = await derivarLlave('123456', sal, 1000);
  await db.put('__meta__', { sal: Buffer.from(sal).toString('base64'), iteraciones: 1000, verificador: await cifrar(l, '__meta__', 'neuro-blueminds: PIN correcto'), version: '0.1.0' });
  const sobre = await cifrar(l, CLAVES[0], 'viejo');
  await db.put(CLAVES[0], sobre);
  const a = crearAlmacen({ db, claves: CLAVES });
  assert.deepEqual(await a.personas(), []);
  assert.equal(await a.desbloquear('123456'), true);
  assert.equal(a.storage.getItem(CLAVES[0]), 'viejo');
  assert.equal(a.persona.rol, 'administrador');
  assert.deepEqual(db.mapa.get(CLAVES[0]), sobre, 'el registro sigue cifrado igual');
  assert.equal(db.mapa.get('__meta__').version, '0.2.0');
  const b = crearAlmacen({ db, claves: CLAVES });
  assert.equal(await b.desbloquear('123456'), true, 'el PIN de antes sigue abriendo');
});

test('la auditoría registra quién abrió la tableta en cada entrada', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /auditoria\.agregar\(tipo, almacen\.persona \? \{ \.\.\.datos, persona: almacen\.persona\.id \} : datos\)/);
});

// Tanda 14 (decisión de Luis, 7 dic 2026): los PIN se generan automáticamente por persona; nadie los
// elige. 8 dígitos al azar con el generador criptográfico, sin PIN triviales.
test('generarPin: 8 dígitos al azar, sin repetidos ni secuencias completas, distribución pareja', async () => {
  const { generarPin, esPinTrivial, PIN_MINIMO } = await import('../src/almacen.js');
  assert.equal(PIN_MINIMO, 8);
  const cuenta = Array(10).fill(0);
  const vistos = new Set();
  for (let i = 0; i < 4000; i++) {
    const p = generarPin();
    assert.match(p, /^\d{8}$/);
    assert.equal(esPinTrivial(p), false);
    vistos.add(p);
    for (const d of p) cuenta[d]++;
  }
  assert.ok(vistos.size > 3990, 'casi sin repetidos');
  // 32,000 dígitos: cada uno cerca de 3,200 (más de 6 errores estándar de holgura: 3,200 ± 340).
  for (const c of cuenta) assert.ok(Math.abs(c - 3200) < 340, `conteo ${c}`);
  for (const t of ['11111111', '12345678', '87654321', '01234567']) assert.equal(esPinTrivial(t), true, t);
});

test('generarPin rechaza bytes de 250 a 255 (sin sesgo hacia los dígitos bajos)', async () => {
  const { generarPin } = await import('../src/almacen.js');
  const secuencia = [255, 250, 3, 14, 25, 36, 47, 58, 69, 71];
  let i = 0;
  const cripto = { getRandomValues: (a) => { for (let k = 0; k < a.length; k++) a[k] = secuencia[i++ % secuencia.length]; return a; } };
  assert.equal(generarPin({ cripto }), '34567891');
});

test('el administrador restablece el PIN de otra persona: el viejo ya no abre y el nuevo sí', async () => {
  const { generarPin } = await import('../src/almacen.js');
  const { db, a } = await nuevo();
  const p = await a.agregarPersona({ nombre: 'TP', pin: '28461937' }, { pinAdministrador: '11112222', iteraciones: 1000 });
  const nuevoPin = generarPin();
  await assert.rejects(a.restablecerPin(p.id, { pinAdministrador: '00000000', pin: nuevoPin, iteraciones: 1000 }), /PIN/);
  await a.restablecerPin(p.id, { pinAdministrador: '11112222', pin: nuevoPin, iteraciones: 1000 });
  const b = crearAlmacen({ db, claves: CLAVES });
  assert.equal(await b.desbloquear('28461937', p.id), false);
  assert.equal(await b.desbloquear(nuevoPin, p.id), true);
});

test('las pantallas no piden elegir un PIN: lo generan y lo muestran una vez', () => {
  const pantalla = readFileSync(new URL('../src/personas-pantalla.js', import.meta.url), 'utf8');
  const bloqueo = readFileSync(new URL('../src/bloqueo.js', import.meta.url), 'utf8');
  assert.doesNotMatch(pantalla, /campoPin\('pin', 'PIN de la persona'\)|campoPin\('nuevo', 'PIN nuevo'\)/);
  assert.doesNotMatch(bloqueo, /name="pin2"/);
  assert.match(pantalla, /generarPin\(\)/);
  assert.match(bloqueo, /generarPin\(\)/);
  assert.match(pantalla, /pinGeneradoHTML\(/);
  assert.match(bloqueo, /data-pin-generado/);
});
