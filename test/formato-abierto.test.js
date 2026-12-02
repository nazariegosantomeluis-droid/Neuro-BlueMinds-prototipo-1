// Formato abierto (tanda 11, idea 5): el diccionario y los esquemas están al día, cada columna que
// exporta la aplicación está documentada y los archivos exportados cumplen los esquemas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { generar, validar, RUTA_DICCIONARIO, CARPETA_ESQUEMAS } from '../tools/diccionario.mjs';

const g = await generar();
const esquema = (id) => JSON.parse(readFileSync(new URL(`${id}.schema.json`, CARPETA_ESQUEMAS), 'utf8'));

test('docs/datos/diccionario.md y los esquemas están al día (node tools/diccionario.mjs)', () => {
  assert.equal(readFileSync(RUTA_DICCIONARIO, 'utf8'), g.md);
  for (const [id, e] of Object.entries(g.esquemas)) assert.deepEqual(esquema(id), JSON.parse(JSON.stringify(e)), id);
});

test('ninguna columna exportada queda sin descripción', () => {
  assert.deepEqual(g.sinDescripcion, []);
});

test('el registro, las sesiones, los indicadores y el lote exportados cumplen sus esquemas', () => {
  const casos = [['ensayo', g.muestra.ensayos], ['sesion', g.muestra.sesiones], ['indicador', g.muestra.indicadores], ['lote', [g.muestra.lote]]];
  for (const [id, filas] of casos) {
    assert.ok(filas.length > 0, id);
    const errores = filas.flatMap((f) => validar(esquema(id), f));
    assert.deepEqual(errores.slice(0, 5), [], id);
  }
});

test('el validador detecta una columna sin documentar y un tipo equivocado', () => {
  const e = esquema('ensayo');
  const fila = { ...g.muestra.ensayos[0], extra: 1, acierto: 'sí' };
  const errores = validar(e, fila);
  assert.ok(errores.some((x) => /extra: columna no documentada/.test(x)));
  assert.ok(errores.some((x) => /acierto: tipo string/.test(x)));
});

test('CITATION.cff y la propuesta de licencia existen; la licencia del código y el DOI quedan como propuesta', () => {
  const cff = readFileSync(new URL('../CITATION.cff', import.meta.url), 'utf8');
  assert.match(cff, /^cff-version: 1\.2\.0$/m);
  assert.match(cff, /family-names: Nazariego Santome/);
  assert.match(cff, /PROPUESTA/);
  assert.ok(existsSync(new URL('../docs/datos/licencia-propuesta.md', import.meta.url)));
});
