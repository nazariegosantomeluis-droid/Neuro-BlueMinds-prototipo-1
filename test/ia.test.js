// Etapa 8C: asistente educativo con IA. Minimización de la entrada, disponibilidad (modo, servicio,
// consentimiento, presupuesto), verificación de la salida contra invenciones, versiones locales sin IA e
// intermediario con proveedores intercambiables. Ningún servicio real se contacta: fetch es un doble.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { TAREAS_EDUCATIVAS, INSTRUCCIONES_EDUCATIVAS, construirEntrada, limpiarEducativo, verificarSalida, ocultarTextoLibre } from '../src/ia/tareas.js';
import { disponibilidad, pedirTarea, tareaLocal, fijarConsentimientoIA, registroIA, PRESUPUESTO_DIARIO, CLAVE_REGISTRO_IA } from '../src/ia/asistente.js';
import { fuentesDe } from '../src/ia/asistente-pantalla.js';
import { analizar } from '../src/inteligencia/motor.js';
import { historialDelNino } from '../src/panel/panel.js';
import { crearManejador } from '../docs/servidor/redactor/nucleo.mjs';
// Fase 6: la IA real se declara explícitamente (una clave sola no la activa).
const REAL = { REDACTOR_MODO: 'real', REDACTOR_INTERRUPTOR: 'real-activada', REDACTOR_PRECIO_ENTRADA_MTOK: '0.1', REDACTOR_PRECIO_SALIDA_MTOK: '0.5', REDACTOR_PRESUPUESTO_DIA_USD: '0.5', REDACTOR_PRESUPUESTO_MES_USD: '1.5', REDACTOR_MAXIMO_SOLICITUD_USD: '0.01', REDACTOR_DATOS_NINO_EXTERNO: 'autorizado-tras-revision-legal' };
import { bibliotecaDeRecursos } from '../src/biblioteca/recursos.js';
import { parsearCSV } from '../src/compuerta.js';

const j = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const mapa = j('config/mapa-habilidades.json');
const fichas = Object.fromEntries(readdirSync(new URL('../fichas/', import.meta.url)).filter((f) => /^ACT-\d+\.json$/.test(f)).map((f) => [f.slice(0, 6), j(`fichas/${f}`)]));
const almacen = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m };
};
const SERVICIO = 'https://ia.neuro-blueminds.mx/redactor';
const LOCAL = { activo: true, codigo: '' };
const T = Date.parse('2026-12-14T12:00:00Z');

const objetivo = { id: 'O1', codigo: 'demo-nino', habilidad: 'HAB-CR-01', actividades: ['ACT-02'], descripcion: 'Que Mateo Pérez pida su lonche', criterio: 'en la escuela Benito Juárez', apoyos: '', estado: 'activo', creado: T - 864e5 };
function fuentes() {
  const d = j('config/demo-historia.json');
  const historial = historialDelNino({ codigo: 'demo-nino', sesiones: d.sesiones.map((s) => ({ ...s, codigo_nino: 'demo-nino' })), ensayos: d.ensayos.map((r) => ({ ...r, codigo_nino: 'demo-nino' })), fichas, items: [] });
  const guardado = { objetivos: [objetivo], decisiones: [], registros: [], plan: null, contexto: { comunicacion: ['pictogramas'] } };
  const analisis = analizar({ historial, fichas, mapa, nino: { codigo: 'demo-nino', consentimiento: 'vigente' }, guardado, ahora: T });
  const biblioteca = { prototipos: j('config/actividades-prototipo.json'), recursos: bibliotecaDeRecursos(parsearCSV(readFileSync(new URL('../items/licencias.csv', import.meta.url), 'utf8')), j('items/conceptos.json')) };
  return fuentesDe({ analisis, mapa, guardado, fichas, biblioteca, codigo: 'demo-nino' });
}
const F = fuentes();

test('diez tareas educativas con su instrucción, y reglas del sistema contra invenciones y diagnósticos', () => {
  assert.equal(Object.keys(TAREAS_EDUCATIVAS).length, 10);
  for (const t of Object.values(TAREAS_EDUCATIVAS)) assert.ok(t.titulo && t.texto && t.maxTokens && typeof t.usaNino === 'boolean');
  assert.match(INSTRUCCIONES_EDUCATIVAS, /No inventes números/);
  assert.match(INSTRUCCIONES_EDUCATIVAS, /No diagnostiques/);
  assert.match(INSTRUCCIONES_EDUCATIVAS, /Nunca te diriges al niño/);
});

test('minimización: ninguna entrada lleva el código del niño, fechas, claves prohibidas ni el texto que escribió el profesional', () => {
  for (const tarea of Object.keys(TAREAS_EDUCATIVAS)) {
    const e = JSON.stringify(limpiarEducativo(construirEntrada(tarea, F)));
    assert.doesNotMatch(e, /demo-nino/, `${tarea}: código`);
    assert.doesNotMatch(e, /\d{4}-\d{2}-\d{2}/, `${tarea}: fecha`);
    assert.doesNotMatch(e, /"(codigo|sesion_id|fecha|nota|nombre|descripcion|persona)"/, `${tarea}: clave prohibida`);
    assert.doesNotMatch(e, /Mateo|Benito Juárez/, `${tarea}: texto libre del profesional`);
  }
  assert.equal(ocultarTextoLibre('Retomar el objetivo «abc def»', ['abc def']), 'Retomar el objetivo «[objetivo del profesional]»');
});

test('disponibilidad: estudio, sin servicio, sin consentimiento y presupuesto agotado', () => {
  const s = almacen();
  assert.equal(disponibilidad('resumir_sesiones', { modo: 'estudio', servicio: SERVICIO, local: LOCAL, storage: s, codigo: 'N1' }).si, false);
  assert.equal(disponibilidad('resumir_sesiones', { modo: 'clinico', servicio: null, local: LOCAL, storage: s, codigo: 'N1' }).si, false);
  assert.match(disponibilidad('resumir_sesiones', { modo: 'clinico', servicio: SERVICIO, local: LOCAL, storage: s, codigo: 'N1' }).motivo, /consentimiento/);
  assert.equal(disponibilidad('variantes', { modo: 'clinico', servicio: SERVICIO, local: LOCAL, storage: s, codigo: 'N1' }).si, true, 'las tareas sin datos del niño no piden consentimiento');
  fijarConsentimientoIA(s, 'N1', true, { persona: 'P1', ahora: T });
  assert.equal(disponibilidad('resumir_sesiones', { modo: 'clinico', servicio: SERVICIO, local: LOCAL, storage: s, codigo: 'N1', ahora: T }).si, true);
  s.setItem(CLAVE_REGISTRO_IA, JSON.stringify(Array.from({ length: PRESUPUESTO_DIARIO }, () => ({ fecha: T, modo: 'ia' }))));
  assert.match(disponibilidad('resumir_sesiones', { modo: 'clinico', servicio: SERVICIO, local: LOCAL, storage: s, codigo: 'N1', ahora: T }).motivo, /límite/);
});

const respuesta = (texto, status = 200) => async () => ({ ok: status === 200, status, json: async () => ({ texto, proveedor: 'anthropic' }) });

test('pedirTarea: salida verificada; descarta datos con números inventados, lenguaje clínico y actividades inexistentes', async () => {
  const s = almacen();
  fijarConsentimientoIA(s, 'demo-nino', true, { ahora: T });
  const n = construirEntrada('resumir_sesiones', F).sesiones[0].aciertos_sin_apoyo; // un número que sí se envía
  const salida = JSON.stringify({ suficiente: true, bloques: [
    { tipo: 'dato', texto: `Hay ${n} respuestas sin apoyo.`, apoyo: ['habilidades'] },
    { tipo: 'dato', texto: 'Acertó 97.3 % en 412 ensayos.' },
    { tipo: 'interpretacion', texto: 'Podría indicar un trastorno de atención.' },
    { tipo: 'propuesta', texto: 'Probar ACT-99 la próxima vez.' },
    { tipo: 'propuesta', texto: 'Ofrecer ACT-07 en la otra modalidad.' },
  ] });
  const r = await pedirTarea('resumir_sesiones', F, { modo: 'clinico', servicio: SERVICIO, local: LOCAL, storage: s, codigo: 'demo-nino', fetch: respuesta(salida), ahora: T, actividadesValidas: Object.keys(fichas) });
  assert.equal(r.ok, true);
  assert.deepEqual(r.bloques.map((b) => b.tipo), ['dato', 'propuesta']);
  assert.equal(r.avisos.length, 3);
  assert.equal(r.origen, 'ia');
  const reg = registroIA(s);
  assert.equal(reg.length, 1);
  // Fase 8: el registro suma si fue simulada, la traza técnica del servidor y el estado de revisión
  // profesional; sigue sin guardar contenido.
  assert.deepEqual(Object.keys(reg[0]).sort(), ['avisos', 'bytes', 'fecha', 'modo', 'ok', 'proveedor', 'revision', 'simulado', 'tarea', 'traza'], 'el registro no guarda contenido');
  assert.equal(reg[0].revision, 'pendiente');
  assert.ok(!JSON.stringify(reg[0]).includes('bloques') && !JSON.stringify(reg[0]).includes('texto'), 'ni el texto ni los bloques de la respuesta');
});

test('pedirTarea: errores legibles y nunca lanza (JSON inválido, 429, sin conexión)', async () => {
  const s = almacen();
  const o = { modo: 'clinico', servicio: SERVICIO, local: LOCAL, storage: s, codigo: 'x', ahora: T };
  assert.match((await pedirTarea('variantes', F, { ...o, fetch: respuesta('Hola, claro que sí') })).motivo, /JSON/);
  assert.match((await pedirTarea('variantes', F, { ...o, fetch: respuesta('', 429) })).motivo, /límite/);
  const sin = await pedirTarea('variantes', F, { ...o, fetch: async () => { throw new Error('red'); } });
  assert.equal(sin.ok, false);
  assert.equal(sin.local, true, 'ofrece la versión local');
  assert.equal(verificarSalida('variantes', JSON.stringify({ suficiente: false, motivo: 'No hay recursos' }), {}).insuficiente, true);
});

test('versiones locales sin IA: funcionan sin red y dicen que son locales', () => {
  for (const t of ['explicar_recomendacion', 'resumir_sesiones', 'oportunidades_generalizacion', 'informe_longitudinal', 'interpretar_patrones', 'variantes']) {
    const r = tareaLocal(t, F);
    assert.equal(r.ok, true, t);
    assert.equal(r.origen, 'local');
    assert.ok(r.bloques.length > 0, t);
  }
  assert.equal(tareaLocal('proponer_actividades', F).ok, false);
});

test('intermediario: tareas educativas con su limpieza, proveedor intercambiable y tope diario', async () => {
  const llamadas = [];
  const fetchA = async (url, op) => {
    llamadas.push({ url, op });
    return { ok: true, json: async () => ({ content: [{ type: 'text', text: '{"suficiente":true,"bloques":[]}' }] }) };
  };
  const env = { ...REAL, REDACTOR_API_CLAVE: 'k', REDACTOR_MODELO: 'm', REDACTOR_ORIGEN: 'https://app.mx', REDACTOR_MAXIMO_DIA: '2' };
  const manejar = crearManejador({ env, fetch: fetchA, registrar: () => {}, ahora: () => T });
  const pedir = () => manejar(new Request('https://srv.mx', { method: 'POST', headers: { origin: 'https://app.mx' }, body: JSON.stringify({ tarea: 'resumir_sesiones', resumen: { codigo: 'N1', sesiones: [{ sesion: 1, aciertos_sin_apoyo: 5 }] }, consentimiento: { ia_externa: true, version: 1 } }) }), '1.1.1.1');
  const r = await pedir();
  assert.equal(r.status, 200);
  assert.equal((await r.json()).proveedor, 'anthropic');
  const cuerpo = JSON.parse(llamadas[0].op.body);
  assert.equal(cuerpo.system, INSTRUCCIONES_EDUCATIVAS);
  assert.doesNotMatch(cuerpo.messages[0].content, /N1/, 'el intermediario vuelve a limpiar');
  await pedir();
  assert.equal((await pedir()).status, 429, 'tope diario');
  const fetchO = async (url, op) => {
    llamadas.push({ url, op });
    return { ok: true, json: async () => ({ choices: [{ message: { content: '{"suficiente":true,"bloques":[]}' } }] }) };
  };
  const m2 = crearManejador({ env: { ...env, REDACTOR_PROVEEDOR: 'openai', REDACTOR_MAXIMO_DIA: undefined }, fetch: fetchO, registrar: () => {} });
  const r2 = await m2(new Request('https://srv.mx', { method: 'POST', body: JSON.stringify({ tarea: 'variantes', resumen: {} }) }), '2.2.2.2');
  assert.equal((await r2.json()).proveedor, 'openai');
  assert.match(llamadas.at(-1).url, /openai\.com/);
  assert.match(llamadas.at(-1).op.headers.Authorization, /^Bearer k$/);
  assert.throws(() => crearManejador({ env: { ...env, REDACTOR_PROVEEDOR: 'otro' } }), /Proveedor desconocido/);
});
