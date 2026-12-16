// Hallazgo del lote L8 (15 de diciembre de 2026): el almacén solo volvía a cargar, al desbloquear, las
// claves de una lista fija. Lo que se agregó después (plan de aprendizaje, decisiones, ACT-20,
// consentimiento y registro de la IA, variantes, registros de prototipos, resumen para la familia) se
// guardaba cifrado pero se perdía al recargar o bloquear la tableta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearAlmacen, memoriaIDB } from '../src/almacen.js';
import { CLAVES as CLAVES_APRENDIZAJE } from '../src/inteligencia/almacen-aprendizaje.js';

const R = { iteraciones: 1000 };

test('todo lo guardado en el almacén cifrado vuelve al desbloquear, esté o no en la lista inicial', async () => {
  const db = memoriaIDB();
  const a = crearAlmacen({ db, claves: ['neuro-blueminds.registro'] });
  await a.crearPin('11112222', R);
  const valores = {
    'neuro-blueminds.registro': 'R',
    ...Object.fromEntries(Object.values(CLAVES_APRENDIZAJE).map((k) => [k, `[${JSON.stringify(k)}]`])),
    'neuro-blueminds.ia.consentimiento': '{"A-07":true}',
    'neuro-blueminds.biblioteca.variantes': '[]',
    'neuro-blueminds.prototipos.registros': '[]',
  };
  for (const [k, v] of Object.entries(valores)) a.storage.setItem(k, v);
  await a.listo();
  await a.bloquear();
  for (const k of Object.keys(valores)) assert.equal(a.storage.getItem(k), null, 'bloqueado no hay datos');
  assert.equal(await a.desbloquear('11112222'), true);
  for (const [k, v] of Object.entries(valores)) assert.equal(a.storage.getItem(k), v, k);
});

test('lo guardado sigue cifrado en la base, y las claves internas no se exponen', async () => {
  const db = memoriaIDB();
  const a = crearAlmacen({ db, claves: [] });
  await a.crearPin('11112222', R);
  a.storage.setItem('neuro-blueminds.aprendizaje.objetivos', 'secreto-del-plan');
  await a.listo();
  const sobre = JSON.stringify(await db.get('neuro-blueminds.aprendizaje.objetivos'));
  assert.doesNotMatch(sobre, /secreto-del-plan/);
  await a.bloquear();
  await a.desbloquear('11112222');
  assert.equal(a.storage.getItem('__meta__'), null);
  assert.equal(a.storage.getItem('__intentos__'), null);
});

test('una clave borrada no vuelve al desbloquear', async () => {
  const db = memoriaIDB();
  const a = crearAlmacen({ db, claves: [] });
  await a.crearPin('11112222', R);
  a.storage.setItem('neuro-blueminds.aprendizaje.plan', 'x');
  a.storage.removeItem('neuro-blueminds.aprendizaje.plan');
  await a.listo();
  await a.bloquear();
  await a.desbloquear('11112222');
  assert.equal(a.storage.getItem('neuro-blueminds.aprendizaje.plan'), null);
});
