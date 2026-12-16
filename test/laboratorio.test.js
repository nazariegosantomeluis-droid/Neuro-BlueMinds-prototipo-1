// F1 · Laboratorio de reglas (entorno de revisión). Escenarios FICTICIOS de docs/review/escenarios.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { AJUSTABLES, parametrosCon, compararEscenario, resumenTexto, valorActual, LaboratorioError } from '../src/revision/laboratorio.js';
import { PARAMETROS_MOTOR } from '../src/inteligencia/parametros.js';
import { huellaDelMotor } from '../src/inteligencia/parametros.js';
import { observaciones } from '../src/inteligencia/observaciones.js';
import { historialDelNino } from '../src/panel/panel.js';
import { NINO_DEMO } from '../src/ninos.js';
import { laboratorioHTML, filasHTML } from '../src/revision/laboratorio-pantalla.js';

const j = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const fichas = Object.fromEntries(readdirSync(new URL('../fichas/', import.meta.url)).filter((f) => /^ACT-\d+\.json$/.test(f)).map((f) => [f.slice(0, 6), j(`fichas/${f}`)]));
const items = j('items/items.json').items;
const escenarios = j('docs/review/escenarios/indice.json').escenarios.map((m) => {
  const e = j(`docs/review/escenarios/${m.id}.json`);
  return { id: m.id, observaciones: observaciones(historialDelNino({ codigo: NINO_DEMO, sesiones: e.historia.sesiones, ensayos: e.historia.ensayos, fichas, items })) };
});
const todas = (cambios) => escenarios.flatMap((e) => compararEscenario(e, fichas, cambios));

test('con los valores del motor no cambia ninguna decisión', () => {
  const filas = todas({});
  assert.ok(filas.length >= 10);
  assert.equal(filas.filter((f) => f.cambia).length, 0);
  const iguales = Object.fromEntries(AJUSTABLES.map((aj) => [aj.id, valorActual(aj)]));
  assert.equal(todas(iguales).filter((f) => f.cambia).length, 0);
});

test('una certeza menor y una ventana mayor cambian decisiones concretas, y el motor real no cambia', () => {
  const huella = huellaDelMotor();
  const antes = JSON.stringify(PARAMETROS_MOTOR);
  const filas = todas({ certeza: 0.7, respuestas: 30 });
  const cambian = filas.filter((f) => f.cambia).map((f) => `${f.escenario} ${f.actividad} ${f.banda} ${f.antes.estado}→${f.despues.estado}`);
  assert.deepEqual(cambian, ['E3-apoyos ACT-02 B1 adecuada→demasiado_dificil', 'E3-apoyos ACT-07 B1 adecuada→demasiado_dificil']);
  assert.equal(JSON.stringify(PARAMETROS_MOTOR), antes, 'los parámetros del motor quedan intactos');
  assert.equal(huellaDelMotor(), huella, 'la huella del motor no cambia');
  assert.match(resumenTexto({ certeza: 0.7, respuestas: 30 }, filas), /Decisiones que cambiarían \(2 de \d+\)/);
});

test('rechaza valores fuera de rango o incoherentes', () => {
  assert.throws(() => parametrosCon({ certeza: 0.99 }), LaboratorioError);
  // Los rangos ya impiden que el umbral alto quede bajo el bajo (bajo ≤ 0.5 < 0.6 ≤ alto).
  assert.throws(() => parametrosCon({ bajoSobreAzar: 0.5, altoSobreAzar: 0.5 }), /entre 0.6 y 0.95/);
  assert.throws(() => parametrosCon({ minimo: 20, respuestas: 14 }), /mínimo no puede ser mayor/);
  assert.throws(() => parametrosCon({ respuestas: 'x' }), LaboratorioError);
});

test('la pantalla avisa que es una copia de prueba con datos ficticios, y la ruta solo existe en revisión', () => {
  const h = laboratorioHTML();
  assert.match(h, /DATOS FICTICIOS DE DEMOSTRACIÓN/);
  assert.match(h, /el motor no cambia y nada se guarda/);
  assert.equal((h.match(/type="range"/g) ?? []).length, AJUSTABLES.length);
  assert.match(filasHTML(todas({ certeza: 0.7, respuestas: 30 })), /<strong>⇄ Parece difícil<\/strong>/);
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /else if \(ruta === 'laboratorio'\) \{\s*\/\/[^\n]*\n\s*if \(!enRevision\(\)\) \{/);
});

test('la marca aparece una sola vez (navHTML ya la incluye)', () => {
  assert.equal((laboratorioHTML().match(/<header class="marca">/g) ?? []).length, 1);
});
