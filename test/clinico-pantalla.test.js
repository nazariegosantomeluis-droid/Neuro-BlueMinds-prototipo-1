// Tanda 12: pantalla del modo clínico (#clinico). Plan n-de-1 (idea 2) y apoyo por ensayo con dos
// observadores (idea 3). En modo de estudio la pantalla solo avisa que está apagada.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nuevoPlan, condicionDeBloque, bloquesDelNino, avanzarPlan, resultadoDelPlan, actividadesPara, NO_DISPONIBLE, secuenciasValidas } from '../src/clinico/n-de-1.js';
import { filasDelSegundo, conMarcas, desempenoPorApoyo } from '../src/clinico/apoyo.js';
import { renderClinico, resultadoHTML, apoyoHTML, leerPlanes, guardarPlanes } from '../src/clinico/clinico-pantalla.js';
import { filas } from '../tools/filas-prueba.mjs';

const plantillas = JSON.parse(readFileSync(new URL('../src/clinico/plantillas.json', import.meta.url), 'utf8'));
const P = plantillas.plantillas;
const fichas = Object.fromEntries(['ACT-01', 'ACT-02', 'ACT-07'].map((id) => [id, JSON.parse(readFileSync(new URL(`../fichas/${id}.json`, import.meta.url), 'utf8'))]));
const CREADO = '2026-12-01T10:00:00.000Z';

// Bloques simulados de un niño: uno por sesión, con su modalidad y aciertos.
function historia(condiciones, { aciertos = (c) => (c ? 8 : 5), codigo = 'N1', actividad = 'ACT-02', nivel = null } = {}) {
  const sesiones = [];
  const ensayos = [];
  condiciones.forEach((c, k) => {
    const sesion_id = `S-${k}`;
    sesiones.push({ sesion_id, codigo_nino: codigo, inicio: `2026-12-0${2 + Math.floor(k / 4)}T1${k % 10}:00:00.000Z`, nivel_apoyo: nivel ? [{ bloque: 1, nivel: nivel(c) }] : [] });
    for (const r of filas(10, (i) => ({ acierto: i <= aciertos(c) }))) ensayos.push({ ...r, sesion_id, codigo_nino: codigo, actividad, bloque: 1, modalidad: c ? 'AV' : 'V' });
  });
  return { sesiones, ensayos };
}

test('preguntas: la de fotografía o pictograma no se puede crear; con la voz, solo actividades con V y AV', () => {
  assert.ok(NO_DISPONIBLE['foto-pictograma']);
  assert.throws(() => nuevoPlan({ codigo: 'N1', pregunta: 'foto-pictograma', actividad: 'ACT-02', bloques: 6, creado: CREADO }));
  assert.throws(() => nuevoPlan({ codigo: 'N1', pregunta: 'audio', actividad: 'ACT-02', bloques: 5, creado: CREADO }));
  assert.deepEqual(actividadesPara('audio', fichas), ['ACT-01', 'ACT-02', 'ACT-07']);
  const p = nuevoPlan({ codigo: 'N1', pregunta: 'audio', actividad: 'ACT-02', bloques: 6, creado: CREADO });
  assert.ok(secuenciasValidas(6).some((s) => s.join() === p.plan.join()), 'el plan es una secuencia válida');
  assert.deepEqual(nuevoPlan({ codigo: 'N1', pregunta: 'audio', actividad: 'ACT-02', bloques: 6, creado: CREADO }).plan, p.plan, 'misma semilla, mismo plan');
});

test('condición de cada bloque: modalidad para la voz; nivel de apoyo (o pendiente) para el apoyo', () => {
  assert.equal(condicionDeBloque('audio', { modalidad: 'V' }), 0);
  assert.equal(condicionDeBloque('audio', { modalidad: 'AV' }), 1);
  assert.equal(condicionDeBloque('apoyo', { nivel: null }), null);
  assert.equal(condicionDeBloque('apoyo', { nivel: 'ninguno' }), 0);
  assert.equal(condicionDeBloque('apoyo', { nivel: 'verbal' }), 1);
});

test('el plan avanza con los bloques que siguen el orden; los demás quedan fuera con su motivo; al completarse da el resultado', () => {
  const plan = nuevoPlan({ codigo: 'N1', pregunta: 'audio', actividad: 'ACT-02', bloques: 4, creado: CREADO });
  // Un bloque de la condición equivocada al principio, después el plan completo.
  const otra = 1 - plan.plan[0];
  const h = historia([otra, ...plan.plan]);
  const bloques = bloquesDelNino({ ...h, codigo: 'N1', actividad: 'ACT-02', desde: CREADO });
  assert.equal(bloques.length, 5);
  const r = avanzarPlan(plan, bloques);
  assert.equal(r.fuera.length, 1);
  assert.equal(r.fuera[0].motivo, 'no sigue el plan');
  assert.equal(r.plan.hechos.length, 4);
  assert.equal(r.plan.cerrado, true);
  const res = resultadoDelPlan(r.plan);
  assert.equal(res.disponible, true);
  assert.ok(Math.abs(res.diferencia - 0.3) < 1e-9, 'AV menos V: 0.8 − 0.5');
  assert.equal(res.asignaciones, secuenciasValidas(4).length);
  // Avanzar otra vez no cambia nada (los hechos se conservan aunque los ensayos ya no estén).
  assert.deepEqual(avanzarPlan(r.plan, []).plan, r.plan);
  const html = resultadoHTML(r.plan, P);
  for (const id of ['NDE-01', 'NDE-02', 'NDE-03', 'NDE-05', 'NDE-06']) assert.match(html, new RegExp(`data-plantilla="${id}"`));
});

test('con la pregunta del apoyo, un bloque sin su nivel de apoyo espera y detiene el avance', () => {
  const plan = nuevoPlan({ codigo: 'N1', pregunta: 'apoyo', actividad: 'ACT-02', bloques: 4, creado: CREADO });
  const h = historia(plan.plan, { nivel: (c) => (c ? 'verbal' : 'ninguno') });
  h.sesiones[1].nivel_apoyo = [];
  const r = avanzarPlan(plan, bloquesDelNino({ ...h, codigo: 'N1', actividad: 'ACT-02', desde: CREADO }));
  assert.equal(r.plan.hechos.length, 1);
  assert.equal(r.esperan.length, 1);
  assert.equal(resultadoDelPlan(r.plan).disponible, false);
  assert.doesNotMatch(resultadoHTML(r.plan, P), /NDE-02/);
});

test('bloques anteriores al plan no cuentan', () => {
  const plan = nuevoPlan({ codigo: 'N1', pregunta: 'audio', actividad: 'ACT-02', bloques: 4, creado: '2026-12-31T00:00:00.000Z' });
  const h = historia(plan.plan);
  assert.equal(bloquesDelNino({ ...h, codigo: 'N1', actividad: 'ACT-02', desde: plan.creado }).length, 0);
});

test('apoyo por ensayo: el segundo observador se guarda por bloque y da el acuerdo', () => {
  const fs = filas(10, (i) => ({ bloque: 1, acierto: i <= 7, apoyo: i <= 4 ? 'gestual' : 'ninguno' }));
  let marcas = conMarcas([], fs.map((r) => ({ bloque: 1, ensayo: r.ensayo, nivel: r.ensayo <= 5 ? 'gestual' : 'ninguno' })), 1);
  marcas = conMarcas(marcas, [{ bloque: 1, ensayo: 1, nivel: 'gestual' }], 1);
  assert.equal(marcas.length, 1, 'reemplaza las del bloque');
  marcas = conMarcas([], fs.map((r) => ({ bloque: 1, ensayo: r.ensayo, nivel: r.ensayo <= 5 ? 'gestual' : 'ninguno' })), 1);
  const segundo = filasDelSegundo(fs, marcas);
  const html = apoyoHTML(fs, segundo, P);
  for (const id of ['APO-01', 'APO-02', 'APO-03', 'APO-04', 'APO-05']) assert.match(html, new RegExp(`data-plantilla="${id}"`));
  assert.match(html, /Acuerdo entre los dos observadores: 0\.90/);
  const d = desempenoPorApoyo(fs);
  assert.deepEqual([d.conApoyo.n, d.sinApoyo.n], [4, 6]);
});

test('en modo de estudio la pantalla solo avisa que está apagada', () => {
  const app = { innerHTML: '' };
  renderClinico(app, { estudio: true, plantillas, ninos: [], fichas, sesiones: { rows: () => [] }, ensayos: () => [], storage: null, prefs: null, params: new URLSearchParams() });
  assert.match(app.innerHTML, /data-clinico-apagado/);
  assert.doesNotMatch(app.innerHTML, /data-nuevo-plan|apoyo-nivel/);
});

test('los planes se guardan y se leen del almacén', () => {
  const m = new Map();
  const storage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  assert.deepEqual(leerPlanes(storage), []);
  const p = nuevoPlan({ codigo: 'N1', pregunta: 'audio', actividad: 'ACT-02', bloques: 4, creado: CREADO });
  guardarPlanes(storage, [p]);
  assert.deepEqual(leerPlanes(storage), [p]);
});

test('el botón del apoyo no llega al motor y solo existe fuera del modo de estudio', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /activoEn\(\{ estudio: enEstudio\(\), pedido:/);
  assert.match(app, /botonApoyo\?\.addEventListener\('pointerdown', \(e\) => \{\n\s+e\.preventDefault\(\);\n\s+e\.stopPropagation\(\);/);
});
