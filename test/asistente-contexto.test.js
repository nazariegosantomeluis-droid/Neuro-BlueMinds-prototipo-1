// Rediseño R7: el asistente se ordena por lo que busca el terapeuta y se abre desde donde surge la
// pregunta. Siguen siendo las diez tareas de la PR #35: ninguna se quita ni se agrega.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GRUPOS_TAREAS } from '../src/ia/asistente-pantalla.js';
import { TAREAS_EDUCATIVAS } from '../src/ia/tareas.js';
import { atajosAsistenteHTML } from '../src/panel/modelos-interpretables.js';

test('los tres grupos contienen exactamente las diez tareas, una vez cada una', () => {
  const enGrupos = GRUPOS_TAREAS.flatMap(([, , t]) => t);
  assert.equal(enGrupos.length, 10);
  assert.deepEqual([...enGrupos].sort(), Object.keys(TAREAS_EDUCATIVAS).sort());
  // «Preparar materiales» no usa datos del niño.
  for (const k of GRUPOS_TAREAS[2][2]) assert.equal(TAREAS_EDUCATIVAS[k].usaNino, false, k);
});

test('atajos: abren la tarea elegida del niño correcto y no piden nada por su cuenta', () => {
  const html = atajosAsistenteHTML('demo-nino');
  assert.match(html, /href="#aprendizaje\?nino=demo-nino&vista=asistente&tarea=resumir_sesiones"/);
  assert.match(html, /todo lo que propone pasa por ti/);
  assert.equal(atajosAsistenteHTML(null), '');
  const ficha = readFileSync(new URL('../src/inteligencia/mapa-pantalla.js', import.meta.url), 'utf8');
  assert.match(ficha, /tarea=explicar_recomendacion&recomendacion=\$\{encodeURIComponent\(r\.id\)\}/);
  // Abrir la tarea solo lleva la vista y el foco: pedir al asistente sigue necesitando el botón.
  const js = readFileSync(new URL('../src/ia/asistente-pantalla.js', import.meta.url), 'utf8');
  const enlace = js.slice(js.indexOf('export function enlazarAsistente'), js.indexOf("for (const d of app.querySelectorAll('[data-previa]'))"));
  assert.doesNotMatch(enlace, /pedirTarea/);
});
