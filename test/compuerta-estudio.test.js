// Revisión integral, CLI-04 y CLI-05, y decisión de la tanda 11 sobre las imágenes provisionales: en
// modo de estudio una actividad no arranca con un niño real si su ficha no tiene revisión clínica
// (Arquitectura 4.4; Catálogo 1) o si alguna de sus imágenes está en «propuesta» o es un marcador.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parsearCSV, estadosDeArchivos, bloqueosDeEstudio, imagenesDeActividad, AVISO_IMAGENES_PROVISIONALES } from '../src/compuerta.js';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');
const items = JSON.parse(leer('items/items.json')).items;
const estados = estadosDeArchivos(parsearCSV(leer('items/licencias.csv')));
const revisada = (id) => ({ id, revisionClinica: { revisor: 'AB', fecha: '2026-11-30' } });
const sinRevisar = (id) => ({ id, revisionClinica: { revisor: '', fecha: '' } });
const plan = [{ tipo: 'bloque', actividad: 'ACT-01' }, { tipo: 'bloque', actividad: 'ACT-02' }, { tipo: 'bloque', actividad: 'ACT-07' }];

test('parsearCSV lee comillas, comas y comillas dobles dentro de un campo', () => {
  assert.deepEqual(parsearCSV('a,b\n"x, y","di ""hola"""\n'), [{ a: 'x, y', b: 'di "hola"' }]);
});

test('licencias.csv: los dibujos 1 y 2 están en «propuesta» y los ejemplares 3 siguen como marcador', () => {
  assert.equal(estados.get('assets/img/zapato/1.jpg'), 'propuesta');
  assert.equal(estados.get('assets/img/zapato/2.jpg'), 'propuesta');
  assert.equal(estados.get('assets/img/zapato/3.svg'), 'marcador');
});

test('con las fichas revisadas, ACT-01 y ACT-02 se bloquean por sus imágenes; ACT-07 (figuras) no', () => {
  const fichas = { 'ACT-01': revisada('ACT-01'), 'ACT-02': revisada('ACT-02'), 'ACT-07': revisada('ACT-07') };
  const b = bloqueosDeEstudio({ plan, fichas, items, estados });
  assert.deepEqual(b.map((x) => x.actividad), ['ACT-01', 'ACT-02']);
  assert.ok(b.every((x) => /imágenes provisionales/.test(x.motivo)));
  assert.ok(imagenesDeActividad(items, 'ACT-02').has('assets/img/zapato/3.svg'), 'incluye los ejemplares de las sondas');
});

test('ficha sin revisión clínica: bloqueada aunque sus imágenes sean definitivas', () => {
  const definitivas = new Map([...estados].map(([k, v]) => [k, k.startsWith('assets/img/') ? 'verificado' : v]));
  const fichas = { 'ACT-01': revisada('ACT-01'), 'ACT-02': revisada('ACT-02'), 'ACT-07': sinRevisar('ACT-07') };
  const b = bloqueosDeEstudio({ plan, fichas, items, estados: definitivas });
  assert.deepEqual(b, [{ actividad: 'ACT-07', motivo: 'su ficha no tiene revisión clínica registrada (Arquitectura 4.4)' }]);
});

test('sin licencias cargadas (falla al leer el archivo) se bloquea todo lo que tenga imágenes', () => {
  const fichas = { 'ACT-01': revisada('ACT-01'), 'ACT-02': revisada('ACT-02'), 'ACT-07': revisada('ACT-07') };
  assert.deepEqual(bloqueosDeEstudio({ plan, fichas, items, estados: null }).map((x) => x.actividad), ['ACT-01', 'ACT-02']);
});

test('el aviso de imágenes provisionales es el texto decidido y aparece donde se ven', () => {
  assert.equal(AVISO_IMAGENES_PROVISIONALES, 'Imágenes provisionales hechas con IA; se reemplazarán por fotografías');
  const app = leer('src/app.js');
  assert.match(app, /const bloqueos = enEstudio\(\) && !esNinoDemo\(p\.nino\) \? bloqueosDeEstudio\(\{ plan, fichas: state\.fichas, items: state\.items, estados: state\.estadosArchivos \}\) : \[\];/);
  for (const r of ['src/paginas.js', 'src/f3.js', 'src/opinion.js', 'src/inicio.js']) assert.match(leer(r), /avisoImagenesHTML\(/, r);
});
