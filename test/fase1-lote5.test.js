// Fase 1 (lote 1.5): el mapa explica cómo se lee y el modo experto pasa a Ajustes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COMO_LEER_MAPA, comoLeerMapaHTML } from '../src/inteligencia/mapa-pantalla.js';
import { marcaHTML } from '../src/paginas.js';
import { fijarModoExperto } from '../src/modo-experto.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('el mapa dice en tres pasos cómo se lee, que no es un nivel del niño y cómo lleva al plan', () => {
  assert.equal(COMO_LEER_MAPA.length, 3);
  assert.match(COMO_LEER_MAPA[0], /No es un nivel ni una etiqueta del niño/);
  assert.match(COMO_LEER_MAPA[2], /Crear un objetivo con esta habilidad/);
  assert.match(comoLeerMapaHTML(), /<details class="nb-como-funciona" data-mapa-como-leer open>/);
  assert.match(leer('src/inteligencia/mapa-pantalla.js'), /Crear un objetivo con esta habilidad<\/a>/, 'la ficha sigue llevando al plan');
});

test('el modo experto ya no está en la cabecera: se enciende en Ajustes y la cabecera avisa si está activo', () => {
  fijarModoExperto(false);
  assert.doesNotMatch(marcaHTML({ espacio: 'terapeuta' }), /data-modo-experto|data-experto-activo/);
  fijarModoExperto(true);
  assert.match(marcaHTML({ espacio: 'terapeuta' }), /href="#ajustes\?seccion=experto" data-experto-activo>Modo experto activo</);
  assert.doesNotMatch(marcaHTML({ espacio: 'familia', sinInterruptor: true }), /data-experto-activo/, 'la familia nunca lo ve');
  fijarModoExperto(false);
  const ajustes = leer('src/personas-pantalla.js');
  assert.match(ajustes, /experto: \(\) => `[\s\S]*data-ajuste-experto[\s\S]*\$\{interruptorHTML\(\)\}/);
  assert.match(ajustes, /\['experto', 'Modo experto'\]/, 'tiene su propio renglón en Ajustes');
  assert.match(leer('src/app.js'), /if \(!e\.target\.matches\?\.\('\[data-modo-experto\]'\)\) return;/, 'el interruptor sigue funcionando donde esté');
});
