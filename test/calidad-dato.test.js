// Revisión integral, motor y calidad del dato:
// - TIE-01 (= MOD-02 = TRA-01): la anticipatoria se marca con el tiempo corregido cuando hay latencia
//   del dispositivo (Modelo 3.3; Arquitectura 5.2).
// - TIE-02: si el navegador nunca confirmó que la consigna empezó a sonar y tampoco avisó el fin, el
//   ensayo AV es fallo técnico (no se sabe si el niño oyó la consigna).
// - TIE-03: un congelamiento cuenta todos los cuadros que no se dibujaron, no uno solo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { derive, VERSION_PARAMETROS } from '../src/engine/quality.js';
import { frameMonitor } from '../src/engine/clock.js';
import { createTrial, startBlock } from '../src/engine/trial.js';
import { createLog } from '../src/engine/logger.js';
import { simEnv } from '../tools/sim-env.mjs';

const fila = (cambios = {}) => ({ t_opciones: 1000, t_toque: 1200, perdida_foco: false, cuadros_total: 100, cuadros_perdidos: 0, fallo_tecnico: false, ...cambios });

test('TIE-01: con latencia de 80 ms, un toque a 200 ms (120 ms corregido) es anticipatorio; decisión P6: su peso de calidad no baja', () => {
  const d = derive(fila(), 80);
  assert.equal(d.tr_bruto_ms, 200);
  assert.equal(d.tr_corregido_ms, 120);
  assert.equal(d.anticipatoria, true);
  assert.equal(d.peso_calidad, 1);
});

test('TIE-01: sin latencia medida nada cambia (se usa el tiempo bruto)', () => {
  const d = derive(fila());
  assert.deepEqual({ ...d }, { tr_bruto_ms: 200, tr_corregido_ms: null, anticipatoria: false, peso_calidad: 1 });
  assert.equal(derive(fila({ t_toque: 1100 })).anticipatoria, true);
});

test('TIE-01: el bloque usa la latencia de la base para la anticipatoria', async () => {
  const ficha = JSON.parse(readFileSync(new URL('../fichas/ACT-01.json', import.meta.url), 'utf8'));
  const env = simEnv();
  const opciones = [{ id: 'a', correcta: true }, { id: 'b', correcta: false }];
  let block;
  const view = { clear() {}, showPrompt() {}, prepareOptions: async () => {}, showOptions: () => env.at(200, () => block.pointer({ t: env.now(), pos: 1 })), showFeedback() {}, positionOf: () => 1 };
  const log = createLog(null);
  block = startBlock({ ficha, modalidad: 'V', trials: [{ codigo: 'x', consigna: { texto: '' }, opciones }], env, view, log, base: { latencia_dispositivo_ms: 80 }, rand: () => 0.5 });
  await env.run(block.done);
  const [r] = log.rows();
  assert.equal(r.tr_corregido_ms, r.tr_bruto_ms - 80);
  assert.equal(r.anticipatoria, r.tr_corregido_ms < 150);
  assert.equal(r.version_parametros, VERSION_PARAMETROS);
});

test('TIE-02: sin inicio confirmado y sin fin, la consigna AV es fallo técnico; con inicio confirmado, no', async () => {
  const ficha = JSON.parse(readFileSync(new URL('../fichas/ACT-01.json', import.meta.url), 'utf8'));
  const correr = async (inicioConfirmado) => {
    const env = simEnv({ audio: { play: async () => ({ tInicio: env.now(), fuente: 'sintesis', inicioConfirmado, fin: new Promise(() => {}) }) } });
    let trial;
    const view = { clear() {}, showPrompt() {}, prepareOptions: async () => {}, showOptions: () => env.at(500, () => trial.pointer({ t: env.now(), pos: 1 })), showFeedback() {} };
    trial = createTrial({ ficha, modalidad: 'AV', consigna: { audio: 'k', texto: 't' }, opciones: [{ id: 'a', correcta: true }, { id: 'b' }], posCorrecta: 1, disposicion: '1x2', env, view });
    return env.run(trial.run());
  };
  const sinInicio = await correr(false);
  assert.equal(sinInicio.audio_fin_por_tope, true);
  assert.equal(sinInicio.fallo_tecnico, true);
  assert.equal(sinInicio.peso_calidad, 0);
  const conInicio = await correr(true);
  assert.equal(conInicio.audio_fin_por_tope, true);
  assert.equal(conInicio.fallo_tecnico, false);
});

test('TIE-03: un congelamiento de 500 ms a 60 Hz cuenta unos 29 cuadros perdidos', async () => {
  const P = 1000 / 60;
  const marcas = [0, P, 2 * P, 2 * P + 500, 3 * P + 500];
  let i = 0;
  const raf = (cb) => (i < marcas.length ? setImmediate(() => cb(marcas[i++])) : null);
  const m = frameMonitor(P, raf, () => {});
  m.start();
  for (let k = 0; k < 10; k++) await new Promise((r) => setImmediate(r));
  const { total, late } = m.stop();
  assert.equal(late, 29);
  assert.equal(total, 33);
});
