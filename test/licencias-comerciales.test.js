// El producto se ofrecerá en pilotos pagados (decisión R-01): ningún archivo del banco puede tener
// una licencia que prohíba el uso comercial (NC), y los pictogramas son todos propios (decisión
// C-04, 24 de diciembre de 2026: se quitó ARASAAC).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const csv = readFileSync(new URL('../items/licencias.csv', import.meta.url), 'utf8').trim().split('\n');
const campos = csv[0].split(',');
const filas = csv.slice(1).map((l) => {
  const v = l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((x) => x.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'));
  return Object.fromEntries(campos.map((c, i) => [c, v[i] ?? '']));
});

test('ningún archivo del banco tiene una licencia no comercial', () => {
  const nc = filas.filter((f) => /\bNC\b|no comercial|noncommercial/i.test(f.licencia));
  assert.deepEqual(nc.map((f) => f.archivo), []);
});

test('los pictogramas son todos propios: SVG en assets/picto, sin rastro de ARASAAC', () => {
  const archivos = readdirSync(new URL('../assets/picto/', import.meta.url));
  assert.ok(archivos.length >= 61);
  assert.ok(archivos.every((a) => a.endsWith('.svg')), 'solo SVG propios');
  const pictos = filas.filter((f) => f.archivo.startsWith('assets/picto/'));
  assert.equal(pictos.length, archivos.length);
  for (const f of pictos) {
    assert.match(f.origen, /^Archivo propio/, f.archivo);
    assert.doesNotMatch(Object.values(f).join(' '), /arasaac/i, f.archivo);
  }
  const conceptos = readFileSync(new URL('../items/conceptos.json', import.meta.url), 'utf8');
  assert.doesNotMatch(conceptos, /arasaac/i);
});

test('los créditos ya no citan un banco de pictogramas externo', () => {
  const paginas = readFileSync(new URL('../src/paginas.js', import.meta.url), 'utf8');
  assert.doesNotMatch(paginas, /arasaac|BY-NC/i);
  assert.match(paginas, /data-pictogramas-propios/);
});
