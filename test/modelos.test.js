// Modelos del modo clínico (tanda 15): Documento Maestro, anexo M. Cada modelo recupera parámetros
// conocidos con datos simulados, dice «no disponible» por debajo de su mínimo y nada se usa en el
// modo de estudio.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generador, nelderMead, Phi, logPhi } from '../src/modelos/numerico.js';
import { ez, ajustarExGauss, exGaussiana, difusion, MINIMO_EXGAUSS } from '../src/modelos/tiempos.js';
import { refuerzo, curvaDeAdquisicion, retencion } from '../src/modelos/aprendizaje.js';
import { tendencia, cambioFiable, puntosDeCambio, redDeIndicadores } from '../src/modelos/longitudinal.js';
import { inferirEstado, senalesDeSesion, PARAMETROS_RED } from '../src/modelos/estado.js';
import { ladoFuera } from '../src/panel/panel.js';
import { predecir, entrenarLogistica, auc, REQUISITOS } from '../src/modelos/prediccion.js';
import { habilidad, calibrarRasch } from '../src/modelos/irt.js';
import { resumenParaRedactar, pedirBorrador, configuracionValida, INSTRUCCIONES, leerConfiguracion } from '../src/modelos/redactor.js';
import { modelosDelNino } from '../src/modelos/datos.js';
import { simularSesiones } from '../tools/simular-sesiones.mjs';
import { historialDelNino } from '../src/panel/panel.js';
import { comoSeExporta } from '../src/engine/logger.js';
import { entrenar } from '../tools/entrenar-prediccion.mjs';
import { calibrar } from '../tools/calibrar-irt.mjs';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');
const normal = (u) => () => {
  let s = 0;
  for (let i = 0; i < 12; i++) s += u();
  return s - 6;
};

test('numérico: Φ, ln Φ en la cola y Nelder–Mead', () => {
  assert.ok(Math.abs(Phi(1.96) - 0.975) < 1e-4);
  assert.ok(Math.abs(logPhi(-8) - Math.log(6.22096e-16)) < 0.01);
  const r = nelderMead(([x, y]) => (x - 3) ** 2 + (y + 1) ** 2, [0, 0]);
  assert.ok(Math.abs(r.x[0] - 3) < 1e-3 && Math.abs(r.x[1] + 1) < 1e-3);
});

test('EZ reproduce el ejemplo de Wagenmakers et al. (2007): v = .100, a = .140, Ter = .300', () => {
  const r = ez({ pc: 0.802, vrt: 0.112, mrt: 0.723, n: 100 });
  assert.ok(Math.abs(r.v - 0.0999) < 5e-4 && Math.abs(r.a - 0.14) < 5e-4 && Math.abs(r.ter - 0.3) < 5e-4);
  assert.equal(difusion([{ acierto: true, tiempo_ms: 500 }]).disponible, false);
});

test('ex-Gaussiana: recupera μ = 500, σ = 60, τ = 250 y pide 150 tiempos', () => {
  const u = generador('exg');
  const g = normal(u);
  const xs = Array.from({ length: 600 }, () => 500 + 60 * g() - 250 * Math.log(u()));
  const p = ajustarExGauss(xs);
  assert.ok(Math.abs(p.mu - 500) < 30 && Math.abs(p.sigma - 60) < 20 && Math.abs(p.tau - 250) < 30, JSON.stringify(p));
  assert.equal(MINIMO_EXGAUSS, 150);
  assert.equal(exGaussiana(xs.slice(0, 149)).disponible, false);
  const r = exGaussiana(xs.slice(0, 200), { remuestras: 50 });
  assert.ok(r.disponible && r.tau.ic[0] < r.tau.valor && r.tau.valor < r.tau.ic[1]);
});

test('refuerzo con dos tasas: recupera α⁺ > α⁻ en un bandido con inversión', () => {
  const u = generador('rl');
  const Q = [0.5, 0.5];
  const P = [0.8, 0.2];
  const el = [];
  for (let k = 0; k < 500; k++) {
    if (k === 250) P.reverse();
    const p1 = 1 / (1 + Math.exp(-5 * (Q[1] - Q[0])));
    const o = u() < p1 ? 1 : 0;
    const r = u() < P[o] ? 1 : 0;
    const d = r - Q[o];
    Q[o] += (d >= 0 ? 0.45 : 0.1) * d;
    el.push({ opcion: o, recompensa: r });
  }
  const r = refuerzo(el);
  assert.ok(r.alfaMas.valor > r.alfaMenos.valor, JSON.stringify(r));
  assert.ok(r.pseudoR2 > 0);
  assert.equal(refuerzo(el.slice(0, 39)).disponible, false);
});

test('curva de adquisición y retención: estiman techo y olvido, con mínimos', () => {
  const u = generador('curva');
  const items = Array.from({ length: 30 }, () => Array.from({ length: 6 }, (_, t) => ({ t: t + 1, g: 0.5, acierto: u() < 0.5 + 0.45 * (1 - Math.exp(-0.8 * t)) })));
  const c = curvaDeAdquisicion(items, { remuestras: 50 });
  assert.ok(c.disponible && c.lambda.valor > 0.85, JSON.stringify(c));
  assert.equal(curvaDeAdquisicion(items.slice(0, 5)).disponible, false);
  const re = [1, 3, 7].flatMap((d) => Array.from({ length: 60 }, () => ({ demora: d, acierto: u() < 0.6 + 0.4 * Math.exp(-d / 3) })));
  const r = retencion(re, { remuestras: 50 });
  assert.ok(r.disponible && r.porDemora[1].n === 60);
  assert.equal(retencion(re.filter((x) => x.demora !== 7)).disponible, false);
});

test('tendencia (Kalman), cambio fiable sin fiabilidad del piloto y puntos de cambio', () => {
  const ys = [0.5, 0.52, 0.55, 0.57, 0.6, 0.62, 0.65, 0.67];
  const t = tendencia(ys);
  assert.ok(t.disponible && t.ultimo.pendiente > 0);
  assert.equal(tendencia([0.5, null, 0.6]).disponible, false);
  assert.equal(cambioFiable({ pre: 0.5, post: 0.8, sd: 0.1 }).disponible, false, 'sin fiabilidad no hay RCI (Modelo 6.3)');
  assert.equal(cambioFiable({ pre: 0.5, post: 0.8, sd: 0.1, fiabilidad: 0.6 }).disponible, false);
  const r = cambioFiable({ pre: 0.5, post: 0.8, sd: 0.1, fiabilidad: 0.8 });
  assert.ok(Math.abs(r.rci - 0.3 / (Math.SQRT2 * 0.1 * Math.sqrt(0.2))) < 1e-9 && r.fiable);
  assert.deepEqual(puntosDeCambio([1, 1.1, 0.9, 1, 1.05, 3, 3.1, 2.9, 3, 3.05]), [5]);
  assert.deepEqual(puntosDeCambio([1, 1.1, 0.9, 1, 1.05, 1, 1.1, 0.9]), []);
});

test('red de indicadores: pide 15 sesiones y encuentra un par relacionado', () => {
  const u = generador('red');
  const g = normal(u);
  const filas = Array.from({ length: 40 }, () => {
    const a = g();
    return { A1: a, A2: 0.9 * a + 0.3 * g(), A3: g() };
  });
  const r = redDeIndicadores(filas, ['A1', 'A2', 'A3'], { remuestras: 100 });
  assert.ok(r.disponible && r.aristas.find((x) => x.a === 'A1' && x.b === 'A2').estable);
  assert.equal(redDeIndicadores(filas.slice(0, 10), ['A1', 'A2', 'A3']).disponible, false);
});

test('red bayesiana: inferencia exacta, una señal de regulación sube la desregulación y sin señales no está disponible', () => {
  assert.equal(inferirEstado({}).disponible, false);
  const nada = inferirEstado({ regulacion: false, omisiones: false });
  const reg = inferirEstado({ regulacion: true, omisiones: false });
  assert.ok(reg.desregulacion > nada.desregulacion && reg.desregulacion > PARAMETROS_RED.previa.D);
  // A mano: una sola señal (enlentecimiento) presente.
  const p = PARAMETROS_RED;
  const s = p.senales.enlentecimiento;
  let tot = 0;
  let c1 = 0;
  for (const c of [0, 1])
    for (const d of [0, 1]) {
      const w = (c ? p.previa.C : 1 - p.previa.C) * (d ? p.previa.D : 1 - p.previa.D) * (1 - (1 - s.fuga) * (c ? 1 - s.C : 1) * (d ? 1 - s.D : 1));
      tot += w;
      if (c) c1 += w;
    }
  assert.ok(Math.abs(inferirEstado({ enlentecimiento: true }).cansancio - c1 / tot) < 1e-12);
  const bandas = new Map([['ACT-02|A5', { tipo: 'binomial', p0: 0.05, alfa: 0.2 }]]);
  const sen = senalesDeSesion({ indicadores: [{ indicador: 'A5', disponible: true, valor: 0.5, n: 30 }], bandas, ladoFuera, actividad: 'ACT-02' });
  assert.equal(sen.omisiones, true, 'la misma banda binomial del panel (E-07)');
  assert.equal(sen.prematuras, null, 'sin datos, la señal no entra');
});

test('predicción: sin modelo entrenado no hay probabilidad; el entrenamiento valida por niño', () => {
  assert.equal(predecir(null, {}).disponible, false);
  const u = generador('pred');
  const filas = Array.from({ length: 400 }, (_, i) => {
    const A5 = u() * 0.4;
    return { A1: u(), A3: u(), A4: u() * 0.2, A5, duracion_min: 10 + 5 * u(), participacion: 1 + Math.floor(6 * u()), y: u() < 0.1 + 1.8 * A5 ? 1 : 0, nino: `n${i % 40}` };
  });
  const m = entrenar(filas, { fecha: '2026-12-08' });
  assert.ok(m.auc_cv > 0.65, String(m.auc_cv));
  const p = predecir({ ...m, auc_cv: Math.max(m.auc_cv, REQUISITOS.auc) }, { A5: 0.35 });
  assert.ok(p.disponible && p.probabilidad > 0.3 && p.faltantes.includes('A1'));
  assert.equal(predecir({ ...m, n: 50 }, {}).disponible, false, 'menos de 200 sesiones');
  assert.equal(auc([0.9, 0.8, 0.2, 0.1], [1, 1, 0, 0]), 1);
  assert.ok(entrenarLogistica(filas).coeficientes.length === 6);
});

test('IRT: sin banco calibrado no hay θ; Rasch ordena los ítems por dificultad', () => {
  assert.equal(habilidad([{ item: 'x', acierto: true, opciones: 2 }], null).disponible, false);
  const u = generador('irt');
  const g = normal(u);
  const b = { f: -1.5, m: 0, d: 1.5 };
  const filas = [];
  for (let n = 0; n < 60; n++) {
    const th = g();
    for (const [it, bi] of Object.entries(b)) for (let k = 0; k < 4; k++) filas.push({ actividad: 'ACT-02', codigo_nino: `n${n}`, item: it, acierto: String(u() < 1 / (1 + Math.exp(-(th - bi)))), opcion_elegida_id: 'x', sonda: 'false', omision: 'false', interrumpido: 'false' });
  }
  const banco = calibrar(filas, { fecha: '2026-12-08' });
  const it = banco.actividades['ACT-02'].items;
  assert.ok(it.f.b < it.m.b && it.m.b < it.d.b, JSON.stringify(it));
  const resp = Array.from({ length: 30 }, (_, k) => ({ item: ['f', 'm', 'd'][k % 3], acierto: k % 3 !== 2, opciones: 2 }));
  const h = habilidad(resp, banco.actividades['ACT-02']);
  assert.ok(h.disponible && h.ic[0] < h.theta && h.theta < h.ic[1]);
  assert.ok(Object.keys(calibrarRasch({ a: [{ item: 'x', acierto: true }, { item: 'y', acierto: false }] })).length === 2);
});

test('redactor con IA: nunca en el modo de estudio, apagado por defecto, sin identificadores y sin clave en la tableta (E-01)', async () => {
  const servicio = 'https://ia.consultorio.mx/borrador';
  assert.equal(configuracionValida(null, { activo: true }), false, 'sin servidor publicado no existe');
  assert.equal(configuracionValida('http://x.mx/b', { activo: true }), false, 'solo https');
  assert.equal(configuracionValida(servicio, { activo: false }), false, 'apagado por defecto');
  const local = { activo: true, codigo: 'c-1' };
  await assert.rejects(pedirBorrador({ servicio, local, resumen: {}, modo: 'estudio', fetch: async () => assert.fail('no debe llamar') }), /modo de estudio/);
  const r = resumenParaRedactar({ edadMeses: 70, sesiones: 3, resultados: { 'ACT-02': { codigo_nino: 'abc', sesion_id: 'S-1', fecha: 'x', nota: 'Juan', exgauss: { tau: { valor: 300.123456 } } } } });
  assert.deepEqual(r, { tarea_titulo: 'Informe descriptivo', edad_meses: 70, sesiones: 3, resultados: { 'ACT-02': { exgauss: { tau: { valor: 300.123 } } } } }, 'el informe solo manda los modelos (etapa 5)');
  let enviado = null;
  const fetch = async (url, op) => {
    enviado = { url, op };
    return { ok: true, json: async () => ({ texto: ' Borrador.\n\nOtro párrafo. ' }) };
  };
  const b = await pedirBorrador({ servicio, local, resumen: r, modo: 'clinico', fetch });
  assert.equal(b.texto, 'Borrador.\n\nOtro párrafo.');
  assert.equal(enviado.url, servicio);
  assert.deepEqual(Object.keys(enviado.op.headers).sort(), ['Content-Type', 'X-Codigo-Consultorio'], 'sin cabecera de autorización del servicio de IA');
  assert.equal(enviado.op.credentials, 'omit');
  assert.deepEqual(JSON.parse(enviado.op.body), { tarea: 'informe', resumen: r }, 'la tableta no manda instrucciones ni modelo');
  assert.match(INSTRUCCIONES, /«sin cambio»/, 'R17: nunca «sin cambio»');
  // Configuraciones de la tanda 15 (dirección, modelo y clave) no se conservan.
  const viejo = { getItem: () => JSON.stringify({ activo: true, url: 'https://x', modelo: 'm', clave: 'secreta' }) };
  assert.deepEqual(await leerConfiguracion(viejo), { activo: true, codigo: '' });
  // Ningún archivo de la aplicación manda una clave del servicio de IA.
  for (const f of ['src/modelos/redactor.js', 'src/personas-pantalla.js', 'src/app.js', 'src/modelos/modelos-pantalla.js']) assert.doesNotMatch(leer(f), /Authorization|x-api-key|name="clave"/, f);
});

test('modelos del niño con el motor real: las actividades con datos, y nada de esto en el modo de estudio', async () => {
  const items = JSON.parse(leer('items/items.json')).items;
  const h = await simularSesiones({ ninos: 1, semilla: 5, secuencia: [['familiarizacion', 1], ['fase1', 6], ['fase3', 4]] });
  const codigo = h.sesiones[0].codigo_nino;
  const hist = historialDelNino({ codigo, sesiones: h.sesiones, ensayos: comoSeExporta(h.ensayos), fichas: {}, items });
  const m = modelosDelNino({ historial: hist, items });
  assert.equal(m.actividades['ACT-02'].bandaTiempos !== null, true);
  assert.deepEqual(Object.keys(m.actividades).sort(), ['ACT-01', 'ACT-02', 'ACT-07']);
  assert.equal(m.actividades['ACT-02'].exgauss.disponible, true);
  assert.equal(m.actividades['ACT-01'].exgauss.disponible, false);
  assert.equal(m.prediccion.disponible, false, 'la aplicación no trae un modelo entrenado');
  const pantalla = leer('src/modelos/modelos-pantalla.js');
  assert.match(pantalla, /if \(modo === 'estudio'\) \{/);
  const app = leer('src/app.js');
  assert.match(app, /renderModelos\(raiz, \{ state, nino, historial: historia, modo: modoActual\(\)/);
  const config = JSON.parse(leer('config/modelos.json'));
  assert.equal(config.banco, null, 'no se incluye un banco calibrado sin datos reales');
  assert.equal(config.prediccion, null, 'no se incluye un modelo entrenado sin datos reales');
});
