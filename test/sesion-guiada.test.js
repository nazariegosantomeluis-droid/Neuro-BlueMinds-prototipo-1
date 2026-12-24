// Fase 1 (lote 1.3, TAB-01, P-27): «Nueva sesión» paso a paso sobre el mismo formulario.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PASOS_GUIA, pasosAplicables, barraGuiaHTML, pieGuiaHTML, alEntrarVista, estadoGuia } from '../src/sesion-guiada.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('cuatro pasos; con un niño inscrito su plan decide la actividad y los ajustes', () => {
  assert.deepEqual(PASOS_GUIA.map((p) => p.id), ['nino', 'actividad', 'ajustes', 'empezar']);
  assert.deepEqual(pasosAplicables({ conNino: false }), ['nino', 'actividad', 'ajustes', 'empezar']);
  assert.deepEqual(pasosAplicables({ conNino: true }), ['nino', 'empezar']);
});

test('la guía vuelve al primer paso al entrar a «Nueva sesión» y conserva el paso en los redibujos', () => {
  alEntrarVista('centro');
  alEntrarVista('sesion');
  assert.equal(estadoGuia().paso, 'nino');
  assert.equal(estadoGuia().dentro, true);
});

test('la barra de pasos es navegable, dice el paso con texto y los botones miden 44 px', () => {
  const html = barraGuiaHTML();
  assert.match(html, /<nav class="nb-guia" aria-label="Pasos de la nueva sesión">/);
  assert.match(html, /data-guia-pregunta tabindex="-1"/);
  assert.equal((html.match(/data-guia-ir=/g) ?? []).length, 4);
  assert.match(pieGuiaHTML(), /data-guia-atras>Atrás<\/button>[\s\S]*data-guia-siguiente>Siguiente<\/button>[\s\S]*data-guia-todo>Ver todo en una página/);
  const css = leer('src/diseno/sistema.css');
  assert.match(css, /\.nb-guia button \{[^}]*min-height: 44px;/);
  assert.match(css, /\.nb-guia-pie button \{\s*min-height: 44px;/);
});

test('la entrada de cada paso es un desvanecido corto que se apaga con el movimiento reducido', () => {
  const css = leer('src/diseno/sistema.css');
  assert.match(css, /form\.guiado \[data-guia\] \{\s*transition: opacity var\(--nb-medio\)/);
  assert.match(css, /@starting-style \{\s*form\.guiado \[data-guia\] \{\s*opacity: 0;/);
  assert.match(css, /:root\[data-movimiento='reducido'\] \{\s*--nb-rapido: 0ms;\s*--nb-medio: 0ms;/);
  assert.doesNotMatch(css.slice(css.indexOf('lote 1.3')), /@keyframes/);
});

test('el formulario completo sigue en el documento y la compuerta no cambia', () => {
  const ini = leer('src/inicio.js');
  for (const g of ['data-guia="nino"', 'data-guia="actividad"', 'data-guia="ajustes"', '<div class="barra-empezar" data-guia="empezar">']) assert.ok(ini.includes(g), g);
  assert.match(ini, /<button type="submit" class="primario" \$\{lista && !bloqueoNino \? '' : 'disabled'\}/, 'el botón «Empezar» sigue bloqueado sin aptitud');
  assert.match(ini, /validar: \(id\) => \(id === 'nino' \? revisarParticipante\(form, true\)/);
  const guia = leer('src/sesion-guiada.js');
  assert.doesNotMatch(guia, /\.submit\(|requestSubmit|participante\.value =|actividad\.value =/, 'la guía no elige ni envía nada');
  assert.match(guia, /b\.disabled = j < 0 \|\| j > k;/, 'no se salta pasos hacia adelante');
});
