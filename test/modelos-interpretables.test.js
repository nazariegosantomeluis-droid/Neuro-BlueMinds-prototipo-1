// Rediseño R6: MOD-30 (préstamo entre actividades) y MOD-31 (rachas). Pruebas técnicas con casos de
// resultado conocido; ninguna valida los modelos con niños.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { betaRegularizada, betaCuantil, lnGamma, prestamoEntreActividades, rachas, rachasPorSesion, FUERZA } from '../src/modelos/interpretables.js';
import { betaCDF } from '../src/indicadores/estadistica.js';
import { modelosInterpretablesHTML } from '../src/panel/modelos-interpretables.js';
import { modeloPorId, habilitadoParaRecomendar } from '../src/inteligencia/registro-modelos.js';

const cerca = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} frente a ${b}`);

test('Beta incompleta: coincide con la de parámetros enteros y con valores conocidos', () => {
  for (const [x, a, b] of [[0.3, 3, 5], [0.7, 2, 9], [0.5, 10, 10]]) cerca(betaRegularizada(x, a, b), betaCDF(x, a, b), 1e-9, `I(${x}; ${a}, ${b})`);
  cerca(betaRegularizada(0.5, 2.5, 2.5), 0.5, 1e-12, 'simetría');
  cerca(lnGamma(5), Math.log(24), 1e-10, 'Γ(5) = 24');
  cerca(lnGamma(0.5), Math.log(Math.sqrt(Math.PI)), 1e-10, 'Γ(1/2) = √π');
  cerca(betaCuantil(0.975, 1, 1), 0.975, 1e-9, 'uniforme');
  cerca(betaRegularizada(betaCuantil(0.025, 7.3, 2.1), 7.3, 2.1), 0.025, 1e-9, 'el cuantil invierte la distribución');
});

test('MOD-30: cada estimación queda entre su porcentaje bruto y el promedio, y se acerca menos con más respuestas', () => {
  const r = prestamoEntreActividades([
    { actividad: 'A', aciertos: 3, n: 4 },
    { actividad: 'B', aciertos: 40, n: 60 },
    { actividad: 'C', aciertos: 20, n: 40 },
    { actividad: 'D', aciertos: 90, n: 100 },
  ]);
  assert.equal(r.disponible, true);
  assert.ok(r.fuerza >= FUERZA.min && r.fuerza <= FUERZA.max);
  for (const f of r.actividades) {
    const [lo, hi] = [Math.min(f.bruta, r.media), Math.max(f.bruta, r.media)];
    assert.ok(f.estimada >= lo - 1e-12 && f.estimada <= hi + 1e-12, f.actividad);
    assert.ok(f.ic[0] < f.estimada && f.estimada < f.ic[1], `${f.actividad}: el intervalo contiene la estimación`);
  }
  const peso = Object.fromEntries(r.actividades.map((f) => [f.actividad, f.peso]));
  assert.ok(peso.A > peso.C && peso.C > peso.B && peso.B > peso.D, 'menos respuestas, más préstamo');
  assert.match(r.limite, /No usa datos de otros niños/);
  assert.equal(prestamoEntreActividades([{ actividad: 'A', aciertos: 3, n: 4 }, { actividad: 'B', aciertos: 1, n: 2 }]).disponible, false);
});

test('MOD-31: rachas con resultados conocidos', () => {
  const bloques = rachas([...Array(8).fill(true), ...Array(6).fill(false), ...Array(8).fill(true)]);
  assert.equal(bloques.rachas, 3);
  assert.ok(bloques.z < -1.96, 'errores juntos: menos rachas de las esperadas');
  const alterna = rachas(Array.from({ length: 16 }, (_, i) => i % 2 === 0));
  assert.equal(alterna.rachas, 16);
  assert.ok(alterna.z > 1.96);
  cerca(rachas([true, false, true, true, false, false, true, false, true, true]).esperado, 1 + (2 * 6 * 4) / 10, 1e-12, 'E[R]');
  assert.equal(rachas(Array(12).fill(true)).disponible, false, 'sin errores no se calcula');
  assert.equal(rachas([true, false, true]).disponible, false, 'menos de 10 respuestas');
  const h = [{ numero: 1, sesion: { sesion_id: 'S1' }, resumen: null, ensayos: [...Array(8).fill(1), ...Array(6).fill(0), ...Array(8).fill(1)].map((a) => ({ acierto: Boolean(a), omision: false, sonda: false })) }];
  const r = rachasPorSesion(h);
  assert.equal(r.agrupadas, 1);
  assert.match(r.limite, /no dicen por qué/);
});

test('los dos modelos describen y no respaldan recomendaciones; el panel los explica', () => {
  for (const id of ['MOD-30', 'MOD-31']) {
    assert.equal(modeloPorId(id).uso, 'descriptivo');
    assert.equal(habilitadoParaRecomendar(id), false);
  }
  const ens = (act, k, n) => Array.from({ length: n }, (_, i) => ({ actividad: act, acierto: i < k, omision: false, sonda: false, tr_bruto_ms: 900 }));
  const historial = [{ numero: 1, sesion: { sesion_id: 'S1' }, resumen: null, ensayos: [...ens('ACT-01', 3, 4), ...ens('ACT-02', 15, 20), ...ens('ACT-07', 10, 20)] }];
  const html = modelosInterpretablesHTML(historial);
  assert.match(html, /data-modelo-panel="MOD-30"/);
  assert.match(html, /data-modelo-panel="MOD-31"/);
  assert.match(html, /describen y no recomiendan; ninguno está validado con niños/);
  assert.equal((html.match(/<details class="g-tabla">/g) ?? []).length, 2, 'cada gráfica con su tabla');
});
