// Tanda 11, idea 2: comparaciones n-de-1 en modo clínico.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { secuenciasValidas, planAlternante, comparar, compararFase2, PREGUNTAS, AVISO } from '../src/clinico/n-de-1.js';

test('las secuencias válidas tienen la mitad de cada condición y no más de 2 seguidas', () => {
  const s = secuenciasValidas(8);
  assert.ok(s.length > 0);
  for (const x of s) {
    assert.equal(x.filter((c) => c === 0).length, 4);
    assert.doesNotMatch(x.join(''), /000|111/);
  }
  // Conteo hecho a mano para n = 4: 0011, 0101, 0110, 1001, 1010, 1100.
  assert.equal(secuenciasValidas(4).length, 6);
});

test('el plan es reproducible con su semilla y es una secuencia válida', () => {
  const a = planAlternante(10, 'nino-x:audio');
  assert.deepEqual(a, planAlternante(10, 'nino-x:audio'));
  assert.ok(secuenciasValidas(10).some((s) => s.join('') === a.join('')));
});

test('prueba de aleatorización exacta: con separación completa, p = (secuencias igual de extremas) / total', () => {
  const plan = [0, 1, 1, 0, 0, 1, 1, 0];
  const bloques = plan.map((c) => ({ condicion: c, valor: c ? 0.9 : 0.5 }));
  const r = comparar(bloques);
  assert.equal(r.diferencia, 0.4);
  const total = secuenciasValidas(8).length;
  assert.equal(r.asignaciones, total);
  // Solo la secuencia observada y su espejo dan |diferencia| = 0.4.
  assert.equal(r.p, 2 / total);
  assert.ok(r.ic[0] <= 0.4 && r.ic[1] >= 0.4);
});

test('sin diferencia, p = 1; con menos de 2 bloques por condición, no disponible', () => {
  const r = comparar([0, 1, 0, 1].map((c) => ({ condicion: c, valor: 0.7 })));
  assert.equal(r.p, 1);
  assert.equal(comparar([{ condicion: 0, valor: 1 }, { condicion: 1, valor: 0 }, { condicion: 1, valor: 0 }]).disponible, false);
});

test('fase 2 V/AV: mismo cálculo con el esquema pareado (2^sesiones asignaciones)', () => {
  const sesiones = [
    { orden: ['V', 'AV'], V: 0.6, AV: 0.8 },
    { orden: ['AV', 'V'], V: 0.5, AV: 0.7 },
    { orden: ['V', 'AV'], V: 0.6, AV: 0.9 },
  ];
  const r = compararFase2(sesiones);
  assert.equal(r.asignaciones, 8);
  assert.ok(Math.abs(r.diferencia - (0.8 + 0.7 + 0.9 - 0.6 - 0.5 - 0.6) / 3) < 1e-12);
  assert.equal(r.p, 2 / 8, 'solo todo a favor de AV o todo a favor de V es igual de extremo');
});

test('lista cerrada de preguntas y aviso fijo en las plantillas', () => {
  assert.deepEqual(PREGUNTAS.map((p) => p.id), ['foto-pictograma', 'audio', 'apoyo']);
  const pl = JSON.parse(readFileSync(new URL('../src/clinico/plantillas.json', import.meta.url), 'utf8')).plantillas;
  assert.equal(pl['NDE-01'].texto, AVISO);
  assert.ok(pl['NDE-02'] && pl['NDE-03']);
});
