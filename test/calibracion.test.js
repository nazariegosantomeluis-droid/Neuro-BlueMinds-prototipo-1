// MOD-29 · Calibración del motor (lote L11). Datos SINTÉTICOS de calibración conocida: prueban el
// cálculo, no validan nada con niños.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calibracionDelMotor, MINIMO_CALIBRACION } from '../src/inteligencia/calibracion.js';
import { modeloPorId, habilitadoParaRecomendar } from '../src/inteligencia/registro-modelos.js';
import { calibracionHTML } from '../src/inteligencia/aprendizaje-pantalla.js';

// Generador con semilla (mulberry32), para que la prueba sea reproducible.
function azar(semilla) {
  let t = semilla >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const ficha = { id: 'ACT-05', bandas: [{ id: 'B1' }, { id: 'B2' }, { id: 'B3' }] };
// Sesiones de 10 respuestas sin apoyo en B2 con probabilidad de acierto p(k).
function sesiones(total, p, semilla) {
  const r = azar(semilla);
  return Array.from({ length: total }, (_, k) => {
    const secuencia = Array.from({ length: 10 }, () => ({ banda: 'B2', acierto: r() < p(k), opciones: 2 }));
    const aciertos = secuencia.filter((s) => s.acierto).length;
    return { actividad: 'ACT-05', sesion_id: `s${k}`, fecha: Date.UTC(2026, 0, 1 + k), banda: 'B2', resumida: false, secuencia, ensayos: 10, n: 10, omisiones: 0, prematuras: 0, apoyoMarcado: false, conApoyo: 0, calidad: 0.95, nSinApoyo: 10, aciertosSinApoyo: aciertos, rtMediana: 1500 };
  });
}

test('con un proceso estable, cerca del 80 % de los resultados cae dentro del intervalo', () => {
  let dentro = 0;
  let n = 0;
  for (let semilla = 1; semilla <= 20; semilla += 1) {
    const c = calibracionDelMotor(sesiones(30, () => 0.7, semilla), { 'ACT-05': ficha });
    dentro += c.dentro;
    n += c.n;
  }
  const p = dentro / n;
  assert.ok(n > 300, `hay suficientes predicciones (${n})`);
  assert.ok(p > 0.72 && p < 0.92, `proporción dentro ${p.toFixed(3)}: compatible con el 80 % (el intervalo discreto cubre algo más)`);
});

test('si el desempeño cambia de golpe, el motor se equivoca más de lo que dice («estrecho»)', () => {
  const c = calibracionDelMotor(sesiones(40, (k) => (k % 8 < 4 ? 0.2 : 0.95), 7), { 'ACT-05': ficha });
  assert.ok(c.n >= MINIMO_CALIBRACION);
  assert.equal(c.estado, 'estrecho', c.lectura);
  assert.match(c.lectura, /se equivoca más de lo que dice/);
});

test('con pocas predicciones comprobables no juzga', () => {
  const c = calibracionDelMotor(sesiones(4, () => 0.7, 3), { 'ACT-05': ficha });
  assert.equal(c.estado, 'insuficiente');
  assert.match(c.lectura, /hacen falta 10/);
  assert.equal(calibracionDelMotor([]).n, 0);
});

test('cada predicción usa solo datos anteriores (sin mirar el futuro)', () => {
  const obs = sesiones(20, () => 0.7, 11);
  const c1 = calibracionDelMotor(obs.slice(0, 15), { 'ACT-05': ficha });
  const c2 = calibracionDelMotor(obs, { 'ACT-05': ficha });
  // Las predicciones hechas en los primeros 15 puntos no cambian al agregar el futuro.
  for (const caso of c1.casos) {
    const mismo = c2.casos.find((x) => x.desde === caso.desde);
    assert.deepEqual(mismo.intervalo, caso.intervalo);
  }
});

test('MOD-29 describe al motor y nunca respalda recomendaciones', () => {
  assert.equal(modeloPorId('MOD-29').uso, 'descriptivo');
  assert.equal(habilitadoParaRecomendar('MOD-29'), false);
  const h = calibracionHTML(calibracionDelMotor(sesiones(30, () => 0.7, 5), { 'ACT-05': ficha }));
  assert.match(h, /¿Acierta el motor en lo que espera\?/);
  assert.match(h, /Describe al motor, no al niño/);
  assert.equal(calibracionHTML(null), '');
});
