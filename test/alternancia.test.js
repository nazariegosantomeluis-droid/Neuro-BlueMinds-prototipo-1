// Revisión integral, CLI-01 y CLI-02 (Catálogo 5.3 y 5.4): en ACT-07 la regla de B1 y la pareja de
// cajas alternan entre las sesiones del mismo niño, no según el contador de la tableta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sesionesPreviasConActividad, ordenAlterno, parejaAlterna } from '../src/alternancia.js';

const ses = (id, codigo, acts, inicio) => ({ sesion_id: id, codigo_nino: codigo, inicio, plan_sesion: acts.map((a) => ({ tipo: 'bloque', actividad: a })) });
const A = 'a'.repeat(32);
const B = 'b'.repeat(32);

test('cuenta solo las sesiones previas del mismo niño que incluyeron la actividad', () => {
  const filas = [ses('S-1', A, ['ACT-07'], '1'), ses('S-2', B, ['ACT-07'], '2'), ses('S-3', A, ['ACT-02'], '3'), ses('S-4', A, ['ACT-01', 'ACT-07'], '4'), ses('S-5', A, ['ACT-07'], '5')];
  assert.equal(sesionesPreviasConActividad(filas, A, 'ACT-07', 'S-5'), 2);
  assert.equal(sesionesPreviasConActividad(filas, B, 'ACT-07', 'S-9'), 1);
});

test('la regla de B1 alterna color y forma en sesiones consecutivas del niño; la primera depende del niño', () => {
  const dims = ['color', 'forma'];
  const seq = [0, 1, 2, 3, 4, 5].map((k) => ordenAlterno(dims, k, A)[0]);
  for (let k = 1; k < seq.length; k++) assert.notEqual(seq[k], seq[k - 1]);
  assert.equal(seq.filter((d) => d === 'color').length, 3);
  // Dos niños que se turnan en la tableta: cada uno alterna por su cuenta.
  const otros = [0, 1, 2, 3].map((k) => ordenAlterno(dims, k, B)[0]);
  for (let k = 1; k < otros.length; k++) assert.notEqual(otros[k], otros[k - 1]);
});

test('la pareja de cajas alterna entre las sesiones del niño', () => {
  const parejas = ['p1', 'p2'];
  assert.deepEqual([0, 1, 2, 3].map((k) => parejaAlterna(parejas, k)), ['p1', 'p2', 'p1', 'p2']);
  assert.equal(parejaAlterna(undefined, 3), undefined);
});

test('app.js usa las sesiones del niño para la regla y la pareja; el contador de la tableta solo sin niño', async () => {
  const { readFileSync } = await import('node:fs');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /const previasConActividad = s\.codigo \? sesionesPreviasConActividad\(sesiones\.rows\(\), s\.codigo, ficha\.id, s\.id\) : null;/);
  assert.match(app, /s\.orden\[ficha\.id\] \?\?= previasConActividad === null \? shuffle\(ficha\.dimensiones, rand\) : ordenAlterno\(ficha\.dimensiones, previasConActividad, s\.codigo\);/);
  assert.match(app, /const pareja = parejaAlterna\(ficha\.parejas, previasConActividad \?\? s\.numero\);/);
});
