// Revisión integral, MOD-13: los vectores de la regla de adaptación y de la banda de variación están
// al día con el código y cubren las ramas (subir, mantener, bajar, pausa y bajar; banda con MAD cero y
// con 3 valores de línea base).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generarVectoresRegla, RUTA_VECTORES_REGLA } from '../tools/vectores-regla.mjs';

const archivo = JSON.parse(readFileSync(RUTA_VECTORES_REGLA, 'utf8'));

test('test/vectores/regla-y-banda.json está al día (regenerar con node tools/vectores-regla.mjs)', () => {
  assert.deepEqual(archivo, JSON.parse(JSON.stringify(generarVectoresRegla())));
});

test('los casos de la regla cubren subir, mantener, bajar y pausa y bajar', () => {
  const acciones = new Set(archivo.regla.flatMap((c) => c.salidas.map((s) => s.accion)));
  for (const a of ['subir', 'mantener', 'bajar', 'pausa_y_bajar']) assert.ok(acciones.has(a), a);
});

test('la banda incluye el caso de MAD cero, el de 3 valores (sin banda, P8) y la banda binomial (P7)', () => {
  const mad0 = archivo.banda.find((b) => b.nombre === 'proporcion-mad-cero');
  assert.equal(mad0.banda.minimo, mad0.banda.maximo);
  assert.equal(archivo.banda.find((b) => b.nombre === 'tres-valores').banda, null);
  const casiCero = archivo.binomial.find((b) => b.nombre === 'omisiones-casi-cero');
  assert.deepEqual(casiCero.lados, [null, 'arriba', 'arriba']);
  assert.equal(casiCero.banda.tipo, 'binomial');
});
