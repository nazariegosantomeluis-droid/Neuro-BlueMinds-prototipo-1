// MOD-28 · Robustez de la decisión de dificultad (lote L10). Datos sintéticos: prueban el cálculo,
// no validan nada con niños.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { robustezDificultad, ladoPrecision, betaBinomial, intervaloPredictivo, PREVIAS, MARGEN_FRAGIL } from '../src/inteligencia/robustez.js';
import { umbralesDePrecision, PARAMETROS_MOTOR as M } from '../src/inteligencia/parametros.js';
import { habilitadoParaRecomendar, modeloPorId } from '../src/inteligencia/registro-modelos.js';
import { recomendacionHTML } from '../src/inteligencia/aprendizaje-pantalla.js';

const u = umbralesDePrecision(2);
const perfil = (a, e, estado = 'adecuada') => ({ estado, a, e, n: a + e, umbrales: u });

test('beta-binomial: con Beta(1, 1) y 10 respuestas, cada resultado vale 1/11 (resultado cerrado)', () => {
  const pmf = betaBinomial(10, 1, 1);
  assert.equal(pmf.length, 11);
  for (const p of pmf) assert.ok(Math.abs(p - 1 / 11) < 1e-12);
  const otra = betaBinomial(10, 18, 4);
  assert.ok(Math.abs(otra.reduce((s, p) => s + p, 0) - 1) < 1e-12, 'suma 1');
  const [lo, hi] = intervaloPredictivo(otra, 0.8);
  assert.ok(lo <= hi && lo >= 0 && hi <= 10);
});

test('una banda claramente difícil tiene margen amplio y no depende de la previa', () => {
  const r = robustezDificultad(perfil(2, 18));
  assert.equal(r.disponible, true);
  assert.equal(r.lado, 'dificil');
  assert.equal(r.estable, true);
  assert.ok(r.margen.k > MARGEN_FRAGIL);
  assert.equal(r.fragil, false);
  assert.equal(r.firmeza, 'amplio');
  assert.equal(r.prediccion.intervalo.length, 2);
  assert.ok(r.prediccion.intervalo[1] <= 6);
});

test('hallazgo L10: dentro de 20 respuestas, «parece fácil» siempre queda a 1 o 2 errores de cambiar', () => {
  for (const opciones of [2, 3, 4, 6]) {
    const uo = umbralesDePrecision(opciones);
    for (let e = 0; e <= 20; e += 1) {
      const r = robustezDificultad({ estado: 'adecuada', a: 20 - e, e, umbrales: uo });
      if (r.lado === 'facil') assert.ok(r.margen.k <= MARGEN_FRAGIL, `${opciones} opciones, ${20 - e}/${e}: margen ${r.margen.k}`);
    }
  }
});

test('el margen es exacto: k respuestas en contra cambian el lado y k − 1 no', () => {
  for (const [a, e] of [[20, 0], [18, 2], [17, 3]]) {
    const r = robustezDificultad(perfil(a, e));
    if (r.lado !== 'facil') continue;
    const k = r.margen.k;
    assert.notEqual(ladoPrecision(a, e + k, u).lado, 'facil', `${a}/${e}: con ${k} errores`);
    if (k > 1) assert.equal(ladoPrecision(a, e + k - 1, u).lado, 'facil', `${a}/${e}: con ${k - 1} errores`);
  }
  const d = robustezDificultad(perfil(2, 18));
  assert.equal(d.lado, 'dificil');
  assert.equal(d.margen.hacia, 'aciertos');
  assert.notEqual(ladoPrecision(2 + d.margen.k, 18, u).lado, 'dificil');
});

test('una decisión justo sobre el umbral de certeza se marca como frágil', () => {
  // Busca el primer caso «fácil» con margen de 1 o 2 entre 12 y 20 respuestas.
  let fragil = null;
  for (let n = 12; n <= 20 && !fragil; n += 1) {
    for (let a = n; a >= 0; a -= 1) {
      const r = robustezDificultad(perfil(a, n - a));
      if (r.lado === 'facil' && r.margen.k <= MARGEN_FRAGIL) { fragil = r; break; }
      if (r.lado !== 'facil') break;
    }
  }
  assert.ok(fragil, 'debe existir un caso frágil');
  assert.equal(fragil.fragil, true);
  assert.equal(fragil.firmeza, 'estrecho');
});

test('la parte de precisión coincide con la regla de certeza del motor (previa uniforme)', () => {
  for (const [a, e] of [[20, 0], [12, 8], [3, 17], [15, 5]]) {
    const r = robustezDificultad(perfil(a, e));
    const { lado, pAlto, pBajo } = ladoPrecision(a, e, u, PREVIAS[0]);
    assert.equal(r.lado, lado);
    assert.equal(r.motor.pAlto, pAlto);
    if (pBajo > M.precision.certeza) assert.equal(lado, 'dificil');
    else if (pAlto > M.precision.certeza) assert.equal(lado, 'facil');
  }
});

test('sin decisión de MOD-20 (datos insuficientes o calidad baja) no hay análisis', () => {
  assert.equal(robustezDificultad(perfil(3, 1, 'insuficiente')).disponible, false);
  assert.equal(robustezDificultad(perfil(15, 2, 'calidad_baja')).disponible, false);
  assert.equal(robustezDificultad(null).disponible, false);
});

test('MOD-28 describe y nunca respalda recomendaciones (R7); no cambia el perfil', () => {
  assert.equal(modeloPorId('MOD-28').uso, 'descriptivo');
  assert.equal(habilitadoParaRecomendar('MOD-28'), false);
  const p = perfil(18, 2);
  const copia = JSON.stringify(p);
  robustezDificultad(p);
  assert.equal(JSON.stringify(p), copia);
});

test('la ficha de la recomendación muestra la firmeza solo si hay análisis', () => {
  const base = { id: 'R-x', tipo: 'subir_dificultad', regla: 'REC-04', version: 't', que: 'Subir', porque: 'p', datos: [], incertidumbre: { nivel: 'media', detalle: '' }, esperado: 'e', evaluacion: { criterio: 'c', sesiones: 3 }, modelos: ['MOD-20'] };
  const sin = recomendacionHTML(base);
  assert.doesNotMatch(sin, /Qué tan firme es/);
  const con = recomendacionHTML({ ...base, robustez: robustezDificultad(perfil(2, 18)) });
  assert.match(con, /Qué tan firme es/);
  assert.match(con, /data-firmeza="amplio">Margen amplio</);
  const estrecho = recomendacionHTML({ ...base, robustez: robustezDificultad(perfil(20, 0)) });
  assert.match(estrecho, /data-firmeza="estrecho">Margen estrecho</);
  assert.match(con, /Las cuatro previas/);
  assert.match(con, /No cambia la recomendación/);
});

test('integración: en el escenario ficticio E4 las recomendaciones de dificultad llevan su análisis, y las de datos no', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const j = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
  const { analizar } = await import('../src/inteligencia/motor.js');
  const { historialDelNino } = await import('../src/panel/panel.js');
  const { NINO_DEMO } = await import('../src/ninos.js');
  const fichas = Object.fromEntries(readdirSync(new URL('../fichas/', import.meta.url)).filter((f) => /^ACT-\d+\.json$/.test(f)).map((f) => [f.slice(0, 6), j(`fichas/${f}`)]));
  const mapa = j('config/mapa-habilidades.json');
  const items = j('items/items.json').items;
  const correr = (id) => {
    const e = j(`docs/review/escenarios/${id}.json`);
    return analizar({ historial: historialDelNino({ codigo: NINO_DEMO, sesiones: e.historia.sesiones, ensayos: e.historia.ensayos, fichas, items }), fichas, mapa, nino: e.historia.nino, guardado: { registros: e.generalizacion }, ahora: Date.parse('2026-12-14T12:00:00Z') });
  };
  const e4 = correr('E4-omisiones-variabilidad').recomendaciones.filter((r) => r.regla === 'REC-03');
  assert.ok(e4.length >= 1);
  for (const r of e4) {
    assert.equal(r.robustez?.disponible, true);
    assert.equal(r.robustez.lado, 'dificil');
    assert.ok(!r.modelos.includes('MOD-28'), 'MOD-28 no respalda la recomendación');
  }
  for (const r of correr('E6-datos-insuficientes').recomendaciones) assert.equal(r.robustez, undefined, `${r.regla} sin decisión de dificultad`);
});
