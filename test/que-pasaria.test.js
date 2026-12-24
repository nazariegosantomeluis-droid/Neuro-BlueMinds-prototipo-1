// Fase 2 (lote 2.4): «Qué tendría que pasar» sale de las mismas reglas del motor, sin cambiarlas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { quePasaria, ENSAYOS_HIPOTETICOS } from '../src/inteligencia/que-pasaria.js';
import { perfilDeDificultad } from '../src/inteligencia/dificultad.js';
import { PARAMETROS_MOTOR } from '../src/inteligencia/parametros.js';

const sesion = (id, aciertos, m = 10, extra = {}) => ({
  actividad: 'ACT-01', banda: 'B2', sesion_id: id, resumida: false,
  secuencia: Array.from({ length: m }, (_, k) => ({ banda: 'B2', acierto: k < aciertos, opciones: 2 })),
  ensayos: m, n: m, omisiones: 0, prematuras: 0, apoyoMarcado: false, conApoyo: 0, calidad: 1, nSinApoyo: m, aciertosSinApoyo: aciertos, rtMediana: 900, ...extra,
});

test('con datos suficientes da los límites para «fácil» y «difícil», coherentes con el motor', () => {
  const obs = [sesion('S1', 7), sesion('S2', 8)];
  const antes = JSON.stringify(obs);
  const q = quePasaria(obs);
  assert.equal(q.tipo, 'hipotesis');
  const { facilDesde, dificilHasta } = q.limites;
  assert.ok(facilDesde === null || dificilHasta === null || facilDesde > dificilHasta, 'los límites no se cruzan');
  if (facilDesde !== null) {
    assert.equal(perfilDeDificultad([...obs, sesion('H', facilDesde)]).estado, 'demasiado_facil');
    if (facilDesde > 0) assert.notEqual(perfilDeDificultad([...obs, sesion('H', facilDesde - 1)]).estado, 'demasiado_facil');
  }
  if (dificilHasta !== null) assert.equal(perfilDeDificultad([...obs, sesion('H', dificilHasta)]).estado, 'demasiado_dificil');
  assert.match(q.texto, new RegExp(`próxima sesión de ${ENSAYOS_HIPOTETICOS} ensayos en B2`));
  assert.match(q.texto, /Supone que no hay omisiones ni apoyo/);
  assert.equal(JSON.stringify(obs), antes, 'no modifica las observaciones');
});

test('con pocos datos o calidad baja dice qué falta, sin límites', () => {
  const pocas = quePasaria([sesion('S1', 5, 6)]);
  assert.equal(pocas.limites, null);
  assert.match(pocas.texto, /Con 6 respuestas sin apoyo más en B2, el motor podrá juzgar la dificultad\./);
  const baja = quePasaria([sesion('S1', 8, 12, { calidad: 0.1 })]);
  assert.match(baja.texto, new RegExp(`calidad ${PARAMETROS_MOTOR.calidadMinima} o más`));
  assert.equal(quePasaria([]), null);
});

test('no es una regla nueva: no define umbrales propios y se muestra como hipótesis', () => {
  const js = readFileSync(new URL('../src/inteligencia/que-pasaria.js', import.meta.url), 'utf8');
  assert.match(js, /perfilDeDificultad\(\[\.\.\.obs, sesionHipotetica\(actual, k\)\], \{ parametros, bandaFijada \}\)/);
  assert.doesNotMatch(js, /0\.\d+\s*[<>]|certeza\s*[<>]/, 'sin umbrales propios');
  const ui = readFileSync(new URL('../src/inteligencia/aprendizaje-pantalla.js', import.meta.url), 'utf8');
  assert.match(ui, /<span class="etiqueta">hipótesis<\/span>/);
});
