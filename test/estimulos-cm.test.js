// Las medidas físicas de los estímulos no cambian con el rediseño (etapa 3, lote L1; regla de Luis:
// objetivo de 2,50 cm y opciones de 2,23 a 4,00 cm en una tableta calibrada). La huella completa de
// las declaraciones con var(--cm) se compara con la de antes del rediseño, y además se fijan a mano
// los tres valores que más importan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { medidasCm, HOJAS } from './ayudas/medidas-cm.mjs';
import { OPCION_MIN_CM } from '../src/ajuste-pantalla.js';

const huella = JSON.parse(readFileSync(new URL('./fixtures/estimulos-cm.json', import.meta.url), 'utf8'));
const actual = medidasCm();

test('ninguna declaración en centímetros cambió respecto de la huella de antes del rediseño', () => {
  for (const hoja of HOJAS) assert.deepEqual(actual[hoja], huella[hoja], `${hoja}: cambió un tamaño en centímetros`);
});

test('el objetivo de la tarea de referencia mide 2,5 cm', () => {
  assert.ok(actual['src/referencia.css'].some((d) => /--objetivo: calc\(var\(--cm\) \* 2\.5\)/.test(d)));
});

test('las opciones van de 2 cm (mínimo de la ficha) a 4 cm', () => {
  assert.equal(OPCION_MIN_CM, 2);
  const opciones = actual['src/styles.css'].find((d) => d.startsWith('.opciones { --opcion: clamp('));
  assert.ok(opciones, 'falta la regla de tamaño de las opciones');
  assert.match(opciones, /clamp\( calc\(var\(--cm\) \* 2\),/);
  assert.match(opciones, /calc\(var\(--cm\) \* 4\) \); }$/);
});

test('las hojas del niño no usan las tipografías ni los tokens de espacio del adulto', () => {
  const ninio = readFileSync(new URL('../src/actividades.css', import.meta.url), 'utf8');
  assert.doesNotMatch(ninio, /var\(--fuente-(texto|titulos)\)/);
  assert.doesNotMatch(ninio, /Atkinson/);
  assert.doesNotMatch(ninio, /var\(--esp-\d\)/);
});
