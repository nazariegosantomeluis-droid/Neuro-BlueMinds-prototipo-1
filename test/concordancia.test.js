// L12 · Concordancia de evidencia. Series SINTÉTICAS: prueban el cálculo, no validan nada con niños.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { concordanciaDe, serieDeBanda } from '../src/inteligencia/concordancia.js';
import { concordanciaHTML } from '../src/inteligencia/aprendizaje-pantalla.js';

// Una sesión de 10 respuestas sin apoyo en B2 con k aciertos.
const sesion = (k, i, banda = 'B2') => ({ actividad: 'ACT-05', fecha: Date.UTC(2026, 0, 1 + i), resumida: false, secuencia: Array.from({ length: 10 }, (_, x) => ({ banda, acierto: x < k })) });
const serie = (aciertos) => aciertos.map((k, i) => sesion(k, i));
const rec = (regla) => ({ regla, actividad: 'ACT-05', banda: 'B2' });

test('una precisión que sube coincide con «subir» y va en contra de «bajar»', () => {
  const obs = serie([3, 4, 4, 5, 6, 6, 7, 8, 8, 9]);
  const subir = concordanciaDe(rec('REC-04'), obs);
  assert.equal(subir.lecturas.find((l) => l.componente === 'MOD-07').estado, 'coincide');
  assert.equal(subir.discrepan, 0);
  const bajar = concordanciaDe(rec('REC-02'), obs);
  assert.equal(bajar.lecturas.find((l) => l.componente === 'MOD-07').estado, 'discrepa');
  assert.match(bajar.resumen, /en contra: conviene mirar el registro/);
});

test('un cambio de nivel reciente hacia arriba va en contra de «bajar un nivel»', () => {
  const obs = serie([2, 3, 2, 3, 2, 3, 9, 9, 10]);
  const c = concordanciaDe(rec('REC-02'), obs);
  const pc = c.lecturas.find((l) => l.componente === 'MOD-08');
  assert.equal(pc.estado, 'discrepa', pc.texto);
  assert.match(pc.texto, /hacia arriba/);
});

test('sin sesiones suficientes no hay segunda lectura, y solo aplica a REC-02 a REC-05', () => {
  const c = concordanciaDe(rec('REC-03'), serie([3, 4, 3]));
  assert.ok(c.lecturas.every((l) => l.estado === 'sin_datos'));
  assert.match(c.resumen, /Todavía no hay sesiones suficientes/);
  for (const regla of ['REC-01', 'REC-06', 'REC-08', 'REC-09']) assert.equal(concordanciaDe({ regla, actividad: 'ACT-05', banda: 'B2' }, serie([5, 5, 5, 5, 5, 5])), null, regla);
});

test('la serie usa solo esa actividad y esa banda, con 5 respuestas o más por sesión', () => {
  const obs = [...serie([5, 6]), sesion(9, 3, 'B3'), { ...sesion(9, 4), actividad: 'ACT-07' }, { actividad: 'ACT-05', fecha: 9, resumida: false, secuencia: [{ banda: 'B2', acierto: true }] }];
  assert.deepEqual(serieDeBanda(obs, 'ACT-05', 'B2'), [0.5, 0.6]);
});

test('la ficha dice que es una segunda lectura que no cambia la recomendación, sin depender del color', () => {
  const h = concordanciaHTML(concordanciaDe(rec('REC-04'), serie([3, 4, 4, 5, 6, 6, 7, 8, 8, 9])));
  assert.match(h, /Qué dicen otros modelos/);
  assert.match(h, /<strong>✓ Coincide<\/strong> · MOD-07/);
  assert.match(h, /no cambia ni respalda la recomendación/);
});
