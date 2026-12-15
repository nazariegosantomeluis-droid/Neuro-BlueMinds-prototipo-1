// Fase 6 (controles sin coste): modo simulado, esquema, límites por tarea, presupuestos en USD,
// interruptor de emergencia, tiempo límite y trazabilidad del intermediario. Ninguna prueba llama a
// un proveedor real: el fetch del proveedor es siempre falso.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearManejador, faltantes, MODOS } from '../docs/servidor/redactor/nucleo.mjs';
import { LIMITES_TAREA, costeUSD, estimarTokens } from '../docs/servidor/redactor/limites.mjs';
import { almacenMemoria, clavesDeGasto, gastado } from '../docs/servidor/redactor/uso.mjs';
import { respuestaSimulada } from '../docs/servidor/redactor/simulador.mjs';
import { TAREAS_EDUCATIVAS, verificarSalida } from '../src/ia/tareas.js';
import { TAREAS } from '../src/modelos/redactor.js';
import worker from '../docs/servidor/redactor/worker.mjs';

const ORIGEN = 'https://app.mx';
const REAL = { REDACTOR_MODO: 'real', REDACTOR_ORIGEN: ORIGEN, REDACTOR_API_CLAVE: 'k', REDACTOR_MODELO: 'modelo-barato', REDACTOR_INTERRUPTOR: 'real-activada', REDACTOR_PRECIO_ENTRADA_MTOK: '0.1', REDACTOR_PRECIO_SALIDA_MTOK: '0.5', REDACTOR_PRESUPUESTO_DIA_USD: '0.5', REDACTOR_PRESUPUESTO_MES_USD: '1.5', REDACTOR_MAXIMO_SOLICITUD_USD: '0.01' };
const T = Date.parse('2026-12-14T18:00:00Z');

// Entradas ficticias pequeñas, una por tarea educativa.
const ENTRADAS = {
  explicar_recomendacion: { recomendacion: { tipo: 'mantener', regla: 'R2', propuesta: 'Mantener la banda', datos: [{ etiqueta: 'Respuestas', valor: '18', procedencia: 'medido' }], incertidumbre: { nivel: 'alta' } } },
  resumir_sesiones: { sesiones: [{ sesion: 1, actividad: 'ACT-02', respuestas: 10, aciertos_sin_apoyo: 7, omisiones: 1 }] },
  proponer_actividades: { habilidades: [{ habilidad: 'H-REC-01', respuestas: 20, aciertos: 15 }], catalogo: [{ actividad: 'ACT-02', titulo: 'Pictograma e imagen' }] },
  variantes: { actividad: { actividad: 'ACT-18', titulo: 'Mi rutina', bandas: [{ id: 'B1', pasos: 2 }] }, recursos: [] },
  adaptar_instrucciones: { actividad: { actividad: 'ACT-19', titulo: 'Elige y pide', consigna: 'Elige lo que quieres.' }, comunicacion: ['pictogramas'] },
  apoyos_visuales: { actividad: { actividad: 'ACT-18', titulo: 'Mi rutina', consigna: 'Toca los pasos en orden.' }, comunicacion: ['habla'], recursos: [] },
  plan_educativo: { habilidades: [{ habilidad: 'H-SEC-01', respuestas: 12, aciertos: 9 }], objetivos_activos: [] },
  oportunidades_generalizacion: { habilidades: [{ habilidad: 'H-REC-01', respuestas: 40, aciertos: 36 }], contextos_registrados: [{ habilidad: 'H-REC-01', contexto: 'Casa' }] },
  informe_longitudinal: { secciones: [{ titulo: 'Resumen', lineas: [{ naturaleza: 'hecho', texto: '12 sesiones con datos.' }] }] },
  interpretar_patrones: { patrones: [{ habilidad: 'H-REC-01', tendencia: 'sube', sesiones: 6 }] },
};

const pedirCon = (manejar) => (cuerpo, { ip = '1.1.1.1', origen = ORIGEN } = {}) => manejar(new Request('https://srv.mx/', { method: 'POST', headers: { origin: origen, 'content-type': 'application/json' }, body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) }), ip);

const proveedorFalso = (respuesta = { content: [{ type: 'text', text: '{"suficiente":true,"bloques":[{"tipo":"dato","texto":"7 aciertos sin apoyo","apoyo":["sesiones"]}]}' }], usage: { input_tokens: 400, output_tokens: 60 }, stop_reason: 'end_turn' }) => {
  const llamadas = [];
  const fetch = async (url, op) => {
    llamadas.push({ url, op });
    return { ok: true, status: 200, json: async () => respuesta };
  };
  return { fetch, llamadas };
};

test('modo simulado por omisión: sin clave, sin proveedor y todo marcado SIMULADO', async () => {
  assert.deepEqual(MODOS, ['simulado', 'real', 'apagado']);
  assert.deepEqual(faltantes({ REDACTOR_ORIGEN: ORIGEN }), [], 'el modo simulado no necesita clave');
  const { fetch, llamadas } = proveedorFalso();
  const registro = [];
  // Una clave configurada NO activa la IA real: sin REDACTOR_MODO=real se simula.
  const manejar = crearManejador({ env: { REDACTOR_ORIGEN: ORIGEN, REDACTOR_API_CLAVE: 'k', REDACTOR_MODELO: 'm' }, fetch, registrar: (x) => registro.push(x), ahora: () => T });
  const pedir = pedirCon(manejar);
  for (const [tarea, entrada] of Object.entries(ENTRADAS)) {
    const r = await pedir({ tarea, resumen: entrada }, { ip: tarea });
    assert.equal(r.status, 200, tarea);
    const j = await r.json();
    assert.equal(j.simulado, true, tarea);
    assert.equal(j.proveedor, 'simulado');
    assert.equal(j.traza.modo, 'simulado');
    assert.equal(j.traza.coste_usd.reportado, 0);
    const v = verificarSalida(tarea, j.texto, entrada, { actividadesValidas: ['ACT-02', 'ACT-18', 'ACT-19'] });
    assert.ok(v.ok, `${tarea}: la respuesta simulada pasa la misma verificación que la real (${v.motivo ?? ''})`);
    assert.ok(v.bloques.every((b) => b.texto.includes('SIMULADO')), `${tarea}: cada bloque dice SIMULADO`);
    if (tarea === 'variantes') assert.ok(v.propuestas[0].titulo.includes('SIMULADO'));
  }
  assert.equal(Object.keys(ENTRADAS).length, Object.keys(TAREAS_EDUCATIVAS).length, 'las diez tareas, ninguna más');
  const vieja = await (await pedir({ tarea: 'informe', resumen: { a: 1 } }, { ip: 'v' })).json();
  assert.match(vieja.texto, /^SIMULADO/);
  assert.equal(vieja.simulado, true);
  const vacia = JSON.parse(respuestaSimulada('resumir_sesiones', { sesiones: [] }));
  assert.equal(vacia.suficiente, false, 'sin datos dice que no alcanzan');
  assert.equal(llamadas.length, 0, 'nunca se llamó a un proveedor');
  assert.equal(registro.length, 11);
});

test('esquema estricto: tarea conocida, resumen objeto y nada más', async () => {
  const pedir = pedirCon(crearManejador({ env: { REDACTOR_ORIGEN: ORIGEN }, registrar: () => {} }));
  const casos = [
    [{ tarea: 'resumir_sesiones', resumen: {}, extra: 1 }, 'campos extra'],
    [{ tarea: 'resumir_sesiones', resumen: [1, 2] }, 'resumen lista'],
    [{ tarea: 'resumir_sesiones', resumen: null }, 'resumen nulo'],
    [{ tarea: 42 }, 'tarea no texto'],
    [{ tarea: 'constructor' }, 'clave del prototipo'],
    [{ tarea: 'toString' }, 'clave del prototipo'],
    [{ tarea: 'diagnosticar' }, 'tarea inventada'],
    [[{ tarea: 'resumir_sesiones' }], 'cuerpo lista'],
    ['"texto"', 'cuerpo texto'],
  ];
  for (const [i, [cuerpo, nombre]] of casos.entries()) assert.equal((await pedir(cuerpo, { ip: `e${i}` })).status, 400, nombre);
});

test('límites por tarea: entrada y salida de cada una de las diez; los topes globales solo bajan', async () => {
  for (const id of Object.keys(TAREAS_EDUCATIVAS)) {
    assert.ok(LIMITES_TAREA[id].entrada > 0 && LIMITES_TAREA[id].salida === TAREAS_EDUCATIVAS[id].maxTokens, id);
  }
  for (const id of Object.keys(TAREAS)) assert.ok(LIMITES_TAREA[id], `tarea de la etapa 5: ${id}`);
  const registro = [];
  const pedir = pedirCon(crearManejador({ env: { REDACTOR_ORIGEN: ORIGEN }, registrar: (x) => registro.push(x) }));
  const grande = { actividad: { actividad: 'ACT-19', titulo: 'x', consigna: 'y' }, comunicacion: Array.from({ length: 60 }, () => 'a'.repeat(250)) };
  const r = await pedir({ tarea: 'adaptar_instrucciones', resumen: grande });
  assert.equal(r.status, 413);
  assert.equal(registro.at(-1).error, 'limite_entrada');
  const bajo = pedirCon(crearManejador({ env: { REDACTOR_ORIGEN: ORIGEN, REDACTOR_MAX_ENTRADA_TOKENS: '200' }, registrar: () => {} }));
  assert.equal((await bajo({ tarea: 'resumir_sesiones', resumen: ENTRADAS.resumir_sesiones })).status, 413, 'tope global más bajo');
});

test('apagado: nunca llama al proveedor', async () => {
  const { fetch, llamadas } = proveedorFalso();
  const pedir = pedirCon(crearManejador({ env: { ...REAL, REDACTOR_MODO: 'apagado' }, fetch, registrar: () => {} }));
  assert.equal((await pedir({ tarea: 'resumir_sesiones', resumen: ENTRADAS.resumir_sesiones })).status, 503);
  assert.equal(llamadas.length, 0);
  assert.deepEqual(faltantes({ REDACTOR_ORIGEN: ORIGEN, REDACTOR_MODO: 'otro' }), ['REDACTOR_MODO']);
});

test('IA real: exige configuración completa y válida', () => {
  const falta = faltantes({ REDACTOR_MODO: 'real', REDACTOR_ORIGEN: ORIGEN });
  for (const v of ['REDACTOR_API_CLAVE', 'REDACTOR_MODELO', 'REDACTOR_PRECIO_ENTRADA_MTOK', 'REDACTOR_PRESUPUESTO_DIA_USD', 'REDACTOR_PRESUPUESTO_MES_USD', 'REDACTOR_MAXIMO_SOLICITUD_USD']) assert.ok(falta.includes(v), v);
  assert.ok(faltantes({ ...REAL, REDACTOR_PRESUPUESTO_DIA_USD: '-1' }).some((x) => x.startsWith('REDACTOR_PRESUPUESTO_DIA_USD')));
  assert.ok(faltantes({ ...REAL, REDACTOR_PRECIO_SALIDA_MTOK: 'gratis' }).some((x) => x.startsWith('REDACTOR_PRECIO')));
  assert.throws(() => crearManejador({ env: REAL, requierePersistencia: true }), /almacén persistente/, 'en Workers y Pages la IA real exige KV');
});

test('interruptor de emergencia: variable y almacén; si no se puede leer, no se llama', async () => {
  const { fetch, llamadas } = proveedorFalso();
  const cuerpo = { tarea: 'resumir_sesiones', resumen: ENTRADAS.resumir_sesiones };
  const sinVariable = pedirCon(crearManejador({ env: { ...REAL, REDACTOR_INTERRUPTOR: undefined }, fetch, registrar: () => {} }));
  assert.equal((await sinVariable(cuerpo)).status, 503);
  const persistente = (valor, falla = false) => ({ persistente: true, obtener: async (k) => { if (falla) throw new Error('kv'); return k === 'interruptor' ? valor : null; }, poner: async () => {} });
  assert.equal((await pedirCon(crearManejador({ env: REAL, fetch, almacen: persistente('apagada'), registrar: () => {} }))(cuerpo)).status, 503, 'apagado en el almacén');
  assert.equal((await pedirCon(crearManejador({ env: REAL, fetch, almacen: persistente(null), registrar: () => {} }))(cuerpo)).status, 503, 'sin valor en el almacén');
  const reg = [];
  assert.equal((await pedirCon(crearManejador({ env: REAL, fetch, almacen: persistente('real-activada', true), registrar: (x) => reg.push(x) }))(cuerpo)).status, 503, 'almacén ilegible');
  assert.equal(reg.at(-1).error, 'interruptor_ilegible');
  assert.equal(llamadas.length, 0, 'ninguna llamada con el interruptor apagado o ilegible');
  assert.equal((await pedirCon(crearManejador({ env: REAL, fetch, almacen: persistente('real-activada'), registrar: () => {} }))(cuerpo)).status, 200, 'encendido en los dos lados');
  assert.equal(llamadas.length, 1);
});

test('presupuestos en USD: por solicitud, diario y mensual; reserva el máximo y ajusta a lo reportado', async () => {
  const cuerpo = { tarea: 'resumir_sesiones', resumen: ENTRADAS.resumir_sesiones };
  const { fetch, llamadas } = proveedorFalso();
  // Por solicitud: el coste máximo posible supera el límite → no se llama.
  const caro = pedirCon(crearManejador({ env: { ...REAL, REDACTOR_MAXIMO_SOLICITUD_USD: '0.0000001' }, fetch, registrar: () => {} }));
  assert.equal((await caro(cuerpo)).status, 429);
  assert.equal(llamadas.length, 0);
  // Ajuste: se reserva el máximo y luego queda lo que reporta el proveedor.
  const almacen = almacenMemoria();
  const registro = [];
  const manejar = crearManejador({ env: REAL, fetch, almacen, registrar: (x) => registro.push(x), ahora: () => T });
  const r = await pedirCon(manejar)(cuerpo);
  assert.equal(r.status, 200);
  const real = costeUSD({ entrada: 0.1, salida: 0.5 }, 400, 60);
  const c = clavesDeGasto(T);
  assert.ok(Math.abs((await gastado(almacen, c.dia)) - real) < 1e-12, 'queda el coste calculado con los tokens del proveedor');
  const t = registro.at(-1);
  assert.equal(t.tokens_entrada.origen, 'proveedor');
  assert.equal(t.tokens_entrada.valor, 400);
  assert.ok(t.coste_usd.maximo >= t.coste_usd.reportado, 'el máximo reservado es una cota superior');
  // Diario: con el gasto acumulado, la siguiente no cabe.
  await almacen.poner(c.dia, String(0.5 - real / 2));
  assert.equal((await pedirCon(manejar)(cuerpo, { ip: 'd' })).status, 429);
  assert.equal(registro.at(-1).error, 'presupuesto_dia');
  // Mensual.
  await almacen.poner(c.dia, '0');
  await almacen.poner(c.mes, '1.5');
  assert.equal((await pedirCon(manejar)(cuerpo, { ip: 'm' })).status, 429);
  assert.equal(registro.at(-1).error, 'presupuesto_mes');
  assert.equal(llamadas.length, 1, 'solo la llamada que cabía');
  // Sin uso reportado: queda reservado el máximo (cuenta de más, nunca de menos).
  const sinUso = proveedorFalso({ content: [{ type: 'text', text: '{"suficiente":false,"motivo":"x"}' }] });
  const a2 = almacenMemoria();
  const reg2 = [];
  await pedirCon(crearManejador({ env: REAL, fetch: sinUso.fetch, almacen: a2, registrar: (x) => reg2.push(x), ahora: () => T }))(cuerpo);
  assert.ok(Math.abs((await gastado(a2, c.dia)) - reg2.at(-1).coste_usd.maximo) < 1e-6);
  assert.equal(reg2.at(-1).tokens_entrada.origen, 'estimado');
});

test('tiempo límite: la llamada se corta, responde 504 y no reintenta', async () => {
  let llamadas = 0;
  const colgado = (url, op) => {
    llamadas++;
    return new Promise((_, no) => op.signal.addEventListener('abort', () => no(Object.assign(new Error('abort'), { name: 'AbortError' }))));
  };
  const registro = [];
  const almacen = almacenMemoria();
  const pedir = pedirCon(crearManejador({ env: { ...REAL, REDACTOR_TIEMPO_MS: '1000' }, fetch: colgado, almacen, registrar: (x) => registro.push(x), ahora: () => T }));
  const inicio = Date.now();
  const r = await pedir({ tarea: 'resumir_sesiones', resumen: ENTRADAS.resumir_sesiones });
  assert.equal(r.status, 504);
  assert.ok(Date.now() - inicio < 5000);
  assert.equal(llamadas, 1, 'sin reintentos');
  assert.equal(registro.at(-1).error, 'tiempo');
  assert.ok((await gastado(almacen, clavesDeGasto(T).dia)) > 0, 'el máximo queda contado: el proveedor pudo cobrar');
  const caido = pedirCon(crearManejador({ env: REAL, fetch: async () => ({ ok: false, status: 529, json: async () => ({}) }), registrar: () => {} }));
  assert.equal((await caido({ tarea: 'resumir_sesiones', resumen: ENTRADAS.resumir_sesiones })).status, 502);
});

test('trazabilidad: cada ejecución registra id, tarea, proveedor, modelo, prompt, tokens, coste y estado, sin contenido', async () => {
  const { fetch } = proveedorFalso();
  const registro = [];
  const pedir = pedirCon(crearManejador({ env: REAL, fetch, registrar: (x) => registro.push(x), ahora: () => T }));
  const r = await pedir({ tarea: 'resumir_sesiones', resumen: { sesiones: [{ sesion: 1, actividad: 'ACT-02', respuestas: 17, aciertos_sin_apoyo: 13 }], nota: 'Juanito' } });
  const j = await r.json();
  const t = registro.at(-1);
  for (const k of ['id', 'hora', 'tarea', 'modo', 'proveedor', 'modelo', 'version_prompt', 'version_app', 'tokens_entrada', 'tokens_salida', 'coste_usd', 'estado', 'error', 'ms']) assert.ok(k in t, k);
  assert.match(t.version_prompt, /^[0-9a-f]{12}$/);
  assert.equal(t.modelo, 'modelo-barato');
  assert.equal(t.estado, 200);
  assert.equal(j.traza.id, t.id, 'la tableta recibe el identificador de la ejecución');
  assert.equal(j.simulado, false);
  const s = JSON.stringify(registro);
  assert.ok(!s.includes('Juanito') && !s.includes('aciertos_sin_apoyo'), 'el registro no guarda el contenido');
  await pedir({ tarea: 'resumir_sesiones', resumen: ENTRADAS.resumir_sesiones }, { ip: 'b' });
  assert.notEqual(registro.at(-1).id, registro.at(-2).id);
  assert.equal(registro.at(-1).version_prompt, t.version_prompt, 'misma tarea, misma versión de prompt');
  assert.ok(estimarTokens('a'.repeat(300)) === 100);
});

test('Worker: la IA real sin espacio KV no arranca; el modo simulado sí', async () => {
  const pedir = (env) => worker.fetch(new Request('https://w.dev/', { method: 'POST', headers: { Origin: ORIGEN }, body: JSON.stringify({ tarea: 'resumir_sesiones', resumen: ENTRADAS.resumir_sesiones }) }), env);
  const sinKV = await pedir(REAL);
  assert.equal(sinKV.status, 500);
  assert.match((await sinKV.json()).error, /almacén persistente/);
  const sim = await pedir({ REDACTOR_ORIGEN: ORIGEN, REDACTOR_MODO: 'simulado' });
  assert.equal(sim.status, 200);
  assert.equal((await sim.json()).simulado, true);
});
