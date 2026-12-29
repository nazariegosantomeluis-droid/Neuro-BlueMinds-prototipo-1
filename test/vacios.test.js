// Fase 1 (lote 1.2, TAB-01): estados vacíos diseñados con un solo componente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { vacioHTML, TIPOS_BOCETO } from '../src/diseno/vacio.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('el estado vacío dice qué irá ahí y ofrece la acción que lo llena', () => {
  const html = vacioHTML({ titulo: 'Todavía no hay sesiones.', texto: 'Aparecerán aquí.', boceto: 'lista', acciones: [{ href: '#inicio?ir=nueva-sesion', texto: 'Preparar una sesión', primario: true }], atributos: 'data-x' });
  assert.match(html, /class="nb-vacio nb-vacio-guia" data-x/);
  assert.match(html, /<strong>Todavía no hay sesiones\.<\/strong>/);
  assert.match(html, /<a class="boton primario" href="#inicio\?ir=nueva-sesion">Preparar una sesión<\/a>/);
});

test('el boceto es decorativo: oculto a los lectores de pantalla y sin números que parezcan datos', () => {
  for (const tipo of TIPOS_BOCETO) {
    const html = vacioHTML({ titulo: 't', boceto: tipo });
    const fig = html.match(/<figure class="nb-vacio-boceto" aria-hidden="true">([\s\S]*?)<\/figure>/);
    assert.ok(fig, tipo);
    assert.doesNotMatch(fig[1].replace(/<[^>]+>/g, ''), /\d/, `${tipo}: sin cifras visibles`);
  }
  assert.doesNotMatch(vacioHTML({ titulo: 't' }), /<figure/, 'sin boceto si no se pide');
});

test('las pantallas usan el componente en sus estados vacíos y las acciones miden 44 px', () => {
  for (const f of ['src/sesiones.js', 'src/panel/panel-pantalla.js', 'src/inteligencia/evolucion-pantalla.js', 'src/app.js']) assert.match(leer(f), /vacioHTML\(\{/, f);
  assert.match(leer('src/inicio-centro.js'), /class="nb-bienvenida" data-sin-ninos-inicio/, 'v6: el inicio vacío es la bienvenida');
  assert.match(leer('src/app.js'), /atributos: 'data-datos-vacio'/);
  assert.match(leer('src/inicio.js'), /\$\{ctx\.datosResumenHTML\?\.\(\) \?\? ''\}/, '«Datos y revisión» ya no queda vacío');
  assert.match(leer('src/diseno/sistema.css'), /\.nb-vacio-guia \.acciones :is\(a\.boton, button\) \{\s*min-height: 44px;/);
  assert.doesNotMatch(leer('src/sesiones.js'), /href="#inicio">Preparar un bloque/, 'la acción lleva a Nueva sesión');
  assert.match(leer('src/sesiones.js'), /\$\{sesiones\.rows\(\)\.length \? consultorioHTML\(/, 'sin sesiones no se muestra un resumen de ceros');
});
