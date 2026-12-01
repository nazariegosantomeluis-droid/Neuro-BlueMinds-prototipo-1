// Revisión integral, MOD-01: (1 − 0.95)/2 da 0.025000000000000022 en coma flotante, y el cuantil tipo
// 1 tomaba el valor 51.º de 2000 como límite inferior. El README (y la versión en R con
// quantile(x, 0.025, type = 1)) dice el 50.º.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootstrap } from '../src/indicadores/estadistica.js';

test('con 2000 remuestras y 95 %, los límites son el valor 50.º y el 1950.º de las réplicas ordenadas', () => {
  let b = 0;
  const ic = bootstrap([[1, 2, 3]], () => ++b, { remuestras: 2000, semilla: 'x' });
  assert.deepEqual(ic, [50, 1950]);
});

test('con 90 % y 1000 remuestras: el 50.º y el 950.º', () => {
  let b = 0;
  assert.deepEqual(bootstrap([[1]], () => ++b, { remuestras: 1000, semilla: 'y', confianza: 0.9 }), [50, 950]);
});
