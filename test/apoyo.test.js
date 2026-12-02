// Tanda 11, idea 3: apoyo por ensayo (modo clínico; apagado en modo de estudio).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLUMNS } from '../src/engine/logger.js';
import { NIVELES, activoEn, valorDeApoyo, desempenoPorApoyo, acuerdo } from '../src/clinico/apoyo.js';
import { filas, omision } from '../tools/filas-prueba.mjs';

test('la columna apoyo va al final del registro y queda vacía si no se marca', () => {
  assert.equal(COLUMNS.at(-1), 'apoyo');
  assert.equal(valorDeApoyo(undefined), null);
  assert.equal(valorDeApoyo('verbal'), 'verbal');
  assert.equal(valorDeApoyo('otro'), null);
});

test('apagado en modo de estudio aunque se pida; opcional fuera de él', () => {
  assert.equal(activoEn({ estudio: true, pedido: true }), false);
  assert.equal(activoEn({ estudio: false }), false);
  assert.equal(activoEn({ estudio: false, pedido: true }), true);
});

test('desempeño con y sin apoyo, sin omisiones (R3), con Wilson', () => {
  const fs = filas(20, (k) => ({ apoyo: k <= 10 ? 'ninguno' : 'gestual', acierto: k <= 10 ? k <= 6 : k <= 19, ...(k === 20 ? omision : {}) }));
  const d = desempenoPorApoyo(fs);
  assert.deepEqual([d.sinApoyo.aciertos, d.sinApoyo.n], [6, 10]);
  assert.deepEqual([d.conApoyo.aciertos, d.conApoyo.n], [9, 9]);
  assert.ok(d.sinApoyo.ic[0] < 0.6 && d.sinApoyo.ic[1] > 0.6);
});

test('acuerdo entre observadores: kappa de Cohen calculado a mano', () => {
  // 10 ensayos: 8 coincidencias. Marginales A: ninguno 5, verbal 5; B: ninguno 4, verbal 6.
  const a = ['ninguno', 'ninguno', 'ninguno', 'ninguno', 'ninguno', 'verbal', 'verbal', 'verbal', 'verbal', 'verbal'];
  const b = ['ninguno', 'ninguno', 'ninguno', 'ninguno', 'verbal', 'verbal', 'verbal', 'verbal', 'verbal', 'ninguno'];
  const r = acuerdo(a, b);
  assert.equal(r.acuerdo, 0.8);
  const pe = 0.5 * 0.5 + 0.5 * 0.5;
  assert.ok(Math.abs(r.kappa - (0.8 - pe) / (1 - pe)) < 1e-12);
  assert.ok(NIVELES.includes('fisico'));
});
