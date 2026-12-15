// Etapa 5 de la evolución: tareas fijas del redactor. Cada tarea manda solo los datos que usa, sin
// identificadores; las que no tienen datos no se pueden pedir; el intermediario acepta las mismas
// tareas y nunca en el modo de estudio.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFINICION_TAREAS, TAREAS, INSTRUCCIONES, resumenParaRedactar, tareasDisponibles, periodosDeSeries, condicionesParaRedactar, pedirBorrador, limpiar } from '../src/modelos/redactor.js';
import { historialDelNino, seriesDelNino } from '../src/panel/panel.js';
import { PREGUNTAS } from '../src/clinico/n-de-1.js';
import { simularSesiones } from '../tools/simular-sesiones.mjs';
import { comoSeExporta } from '../src/engine/logger.js';
import { crearManejador } from '../docs/servidor/redactor/nucleo.mjs';
// Fase 6: la IA real se declara explícitamente (una clave sola no la activa).
const REAL = { REDACTOR_MODO: 'real', REDACTOR_INTERRUPTOR: 'real-activada', REDACTOR_PRECIO_ENTRADA_MTOK: '0.1', REDACTOR_PRECIO_SALIDA_MTOK: '0.5', REDACTOR_PRESUPUESTO_DIA_USD: '0.5', REDACTOR_PRESUPUESTO_MES_USD: '1.5', REDACTOR_MAXIMO_SOLICITUD_USD: '0.01', REDACTOR_DATOS_NINO_EXTERNO: 'autorizado-tras-revision-legal' };

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');
const config = JSON.parse(leer('fichas/sesion.json'));
const items = JSON.parse(leer('items/items.json')).items;

let cache = null;
async function series() {
  if (cache) return cache;
  const h = await simularSesiones({ ninos: 1, semilla: 21, secuencia: [['familiarizacion', 1], ['fase1', 5], ['fase3', 5]] });
  const historial = historialDelNino({ codigo: h.sesiones[0].codigo_nino, sesiones: h.sesiones, ensayos: comoSeExporta(h.ensayos), items });
  cache = seriesDelNino(historial, { config });
  return cache;
}

const condiciones = condicionesParaRedactar(
  [
    { id: 'NINO-SECRETO:audio:ACT-02:2026-12-01', codigo: 'NINO-SECRETO', pregunta: 'audio', actividad: 'ACT-02', n: 4, hechos: [] },
    { id: 'x', codigo: 'NINO-SECRETO', pregunta: 'audio', actividad: 'ACT-07', n: 4, hechos: [] },
  ],
  { preguntas: PREGUNTAS, resultadoDe: (p) => (p.actividad === 'ACT-02' ? { disponible: true, diferencia: 0.12, ic: [-0.05, 0.3], p: 0.33, bloques: 4 } : { disponible: false }) },
);

test('las ocho tareas del plan existen, cada una con sus datos', () => {
  assert.deepEqual(Object.keys(DEFINICION_TAREAS), ['informe', 'tendencias', 'indicadores', 'incertidumbre', 'periodos', 'condiciones', 'reunion', 'preguntas']);
  for (const [k, t] of Object.entries(DEFINICION_TAREAS)) {
    assert.ok(t.nombre && t.texto && t.usa.length, k);
    assert.equal(TAREAS[k], t.texto);
  }
  assert.match(DEFINICION_TAREAS.condiciones.texto, /no prueba que una intervención funcione/);
  assert.match(DEFINICION_TAREAS.preguntas.texto, /No son recomendaciones/);
  assert.match(INSTRUCCIONES, /no los inventes/);
});

test('cada tarea manda solo lo que usa, y nunca identificadores ni fechas', async () => {
  const s = await series();
  const fuentes = { resultados: { 'ACT-02': { exgauss: { tau: { valor: 250 } } } }, series: s, condiciones };
  for (const tarea of Object.keys(DEFINICION_TAREAS)) {
    const r = resumenParaRedactar({ edadMeses: 72, sesiones: 11, ...fuentes, tarea });
    const usa = new Set(DEFINICION_TAREAS[tarea].usa);
    assert.equal('resultados' in r, usa.has('resultados'), `${tarea}: resultados`);
    assert.equal('indicadores_por_sesion' in r, usa.has('series'), `${tarea}: series`);
    assert.equal('periodos' in r, usa.has('periodos'), `${tarea}: periodos`);
    assert.equal('condiciones' in r, usa.has('condiciones'), `${tarea}: condiciones`);
    const texto = JSON.stringify(limpiar(r));
    assert.doesNotMatch(texto, /NINO-SECRETO|codigo|sesion_id|fecha|20\d\d-\d\d-\d\d/, tarea);
    assert.deepEqual(limpiar(r), r, `${tarea}: lo que se muestra es lo que sale`);
  }
});

test('periodos: medianas de la primera y la segunda mitad, con cuántas sesiones tiene cada una', () => {
  const s = { actividades: { 'ACT-02': { A1: [1, 2, 3, 4, 5].map((k) => ({ sesion: k, valor: k * 10 })), A2: [{ sesion: 1, valor: 900 }, { sesion: 2, valor: null }] } } };
  const p = periodosDeSeries(s);
  assert.deepEqual(p['ACT-02'].A1, { primera: { sesiones: [1, 2], n_sesiones: 2, mediana: 15 }, segunda: { sesiones: [3, 5], n_sesiones: 3, mediana: 40 } });
  assert.equal(p['ACT-02'].A2, undefined, 'con menos de 4 sesiones no hay periodos');
});

test('sin datos, la tarea no se puede pedir y dice por qué; reunión y preguntas sirven con lo que haya', async () => {
  const vacio = tareasDisponibles({ resultados: {}, series: { actividades: {} }, condiciones: [] });
  for (const t of Object.values(vacio)) assert.equal(t.disponible, false);
  assert.match(vacio.condiciones.motivo, /n-de-1/);
  const s = await series();
  const algo = tareasDisponibles({ resultados: { 'ACT-02': {} }, series: s, condiciones: [] });
  assert.equal(algo.tendencias.disponible, true);
  assert.equal(algo.condiciones.disponible, false);
  assert.equal(algo.reunion.disponible, true);
  assert.equal(algo.preguntas.disponible, true);
});

test('las comparaciones n-de-1 salen sin el código ni el identificador del plan y con su aviso', () => {
  assert.equal(condiciones.length, 1, 'solo los planes cerrados');
  assert.deepEqual(Object.keys(condiciones[0]).sort(), ['actividad', 'aviso', 'bloques', 'condiciones', 'diferencia', 'ic', 'p', 'pregunta']);
  assert.match(condiciones[0].aviso, /no prueba de un tratamiento/);
});

test('el intermediario acepta las tareas nuevas, manda su texto fijo y rechaza las demás', async () => {
  const llamadas = [];
  const fetch = async (url, op) => {
    llamadas.push(JSON.parse(op.body));
    return new Response(JSON.stringify({ content: [{ type: 'text', text: 'Ok.' }] }));
  };
  const manejar = crearManejador({ env: { ...REAL, REDACTOR_API_CLAVE: 'k', REDACTOR_MODELO: 'm', REDACTOR_ORIGEN: 'https://app.mx' }, fetch, registrar: () => {} });
  const pedir = (tarea) => manejar(new Request('https://w.dev/', { method: 'POST', headers: { Origin: 'https://app.mx' }, body: JSON.stringify({ tarea, resumen: { a: 1 }, consentimiento: { ia_externa: true, version: 1 } }) }), `ip-${tarea}`);
  for (const t of Object.keys(DEFINICION_TAREAS)) {
    assert.equal((await pedir(t)).status, 200, t);
    assert.equal(JSON.parse(llamadas.at(-1).messages[0].content).tarea, TAREAS[t]);
  }
  assert.equal((await pedir('diagnosticar')).status, 400);
});

test('la pantalla elige la tarea, muestra lo que manda y nunca corre en el modo de estudio', async () => {
  const pantalla = leer('src/modelos/modelos-pantalla.js');
  assert.match(pantalla, /<select data-tarea>/);
  assert.match(pantalla, /selector\.onchange = \(\) => \(app\.querySelector\('\[data-enviar\]'\)\.textContent = JSON\.stringify\(resumenDe\(selector\.value\)/);
  assert.match(pantalla, /pedirBorrador\(\{ servicio: ctx\.servicio, local: ctx\.redactor, resumen, tarea, modo/);
  assert.match(leer('src/app.js'), /planes: nino \? leerPlanes\(almacen\.storage\)\.filter\(\(p\) => p\.codigo === nino\.codigo\) : \[\]/);
  await assert.rejects(pedirBorrador({ servicio: 'https://ia.mx/b', local: { activo: true }, resumen: {}, tarea: 'reunion', modo: 'estudio', fetch: async () => assert.fail() }), /modo de estudio/);
});
