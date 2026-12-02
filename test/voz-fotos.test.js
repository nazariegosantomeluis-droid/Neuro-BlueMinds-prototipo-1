// Tanda 13: guion de la voz grabada y lista de fotografías, generados desde el banco.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guion } from '../tools/guion-voz.mjs';
import { lista, EN_INGLES } from '../tools/lista-fotos.mjs';
import { finMs } from '../tools/voz.mjs';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');

test('el guion tiene cada consigna hablada una vez, con su texto; las 63 del piloto primero; sin el silencio', () => {
  const g = guion();
  assert.equal(new Set(g.map((x) => x.clave)).size, g.length);
  assert.ok(g.every((x) => x.texto), 'todas con texto');
  assert.ok(!g.some((x) => x.clave === 'silencio'));
  const piloto = g.filter((x) => x.piloto);
  assert.equal(piloto.length, 63);
  assert.ok(g.slice(0, 63).every((x) => x.piloto));
  assert.ok(g.some((x) => x.clave === 'cual-es-igual' && x.texto === '¿Cuál es igual?'));
});

test('docs/voz/guion.csv está al día con el banco', () => {
  const filas = leer('docs/voz/guion.csv').trim().split('\n');
  assert.equal(filas.length - 1, guion().length, 'si falla: node tools/guion-voz.mjs');
});

test('lista de fotografías: 3 ejemplares de cada concepto, con palabras de búsqueda y al día', () => {
  const l = lista();
  const conceptos = JSON.parse(leer('items/conceptos.json')).conceptos;
  assert.equal(l.length, 3 * conceptos.length);
  assert.ok(conceptos.every((c) => EN_INGLES[c.id]), 'cada concepto tiene sus palabras en inglés');
  assert.ok(l.filter((x) => x.ejemplar === 3).every((x) => /objeto distinto/.test(x.que_buscar)));
  assert.equal(leer('docs/imagenes/fotografias.csv').trim().split('\n').length - 1, l.length, 'si falla: node tools/lista-fotos.mjs');
});

test('fin del habla: el último tramo con sonido, sin el silencio final', () => {
  const m = new Float32Array(44100); // 1 s
  for (let i = 4410; i < 22050; i++) m[i] = Math.sin(i / 10) * 0.3; // sonido de 100 a 500 ms
  const fin = finMs(m);
  assert.ok(fin >= 495 && fin <= 505, `${fin}`);
});
