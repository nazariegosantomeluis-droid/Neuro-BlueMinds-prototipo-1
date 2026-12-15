// Etapa 1 de la evolución (docs/revision/2026-12-auditoria-evolucion.md): una prueba por hallazgo
// corregido. Cada una falla con el código anterior.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { simularSesiones } from '../tools/simular-sesiones.mjs';
import { historialDelNino, sesionesDeLineaBase } from '../src/panel/panel.js';
import { comoSeExporta } from '../src/engine/logger.js';
import { modelosDelNino, sinApoyo, bandaPrincipal } from '../src/modelos/datos.js';
import { inferirEstado } from '../src/modelos/estado.js';
import { conectarA, publicar } from '../tools/redactor-origen.mjs';
import { crearServidor, POR_MINUTO } from '../docs/servidor/redactor/servidor.mjs';
import { INSTRUCCIONES } from '../src/modelos/redactor.js';
import worker from '../docs/servidor/redactor/worker.mjs';
import { almacenMemoria } from '../docs/servidor/redactor/uso.mjs';
import { PresupuestoIA } from '../docs/servidor/redactor/presupuesto-do.mjs';
// Espacio de Durable Objects falso (una instancia con almacenamiento en memoria), como el de Cloudflare.
const espacioDurable = () => {
  const m = new Map();
  const obj = new PresupuestoIA({ storage: { get: async (ks) => new Map(ks.filter((k) => m.has(k)).map((k) => [k, m.get(k)])), put: async (o) => Object.entries(o).forEach(([k, v]) => m.set(k, v)) } });
  return { idFromName: (n) => n, get: () => ({ fetch: (url, op) => obj.fetch(new Request(url, op)) }) };
};
// Fase 6: la IA real se declara explícitamente (una clave sola no la activa).
const REAL = { REDACTOR_MODO: 'real', REDACTOR_INTERRUPTOR: 'real-activada', REDACTOR_PRECIO_ENTRADA_MTOK: '0.1', REDACTOR_PRECIO_SALIDA_MTOK: '0.5', REDACTOR_PRESUPUESTO_DIA_USD: '0.5', REDACTOR_PRESUPUESTO_MES_USD: '1.5', REDACTOR_MAXIMO_SOLICITUD_USD: '0.01', REDACTOR_DATOS_NINO_EXTERNO: 'autorizado-tras-revision-legal' };

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');
const items = JSON.parse(leer('items/items.json')).items;
let hist = null;
async function historial() {
  if (hist) return hist;
  const h = await simularSesiones({ ninos: 1, semilla: 5, secuencia: [['familiarizacion', 1], ['fase1', 6], ['fase3', 4]] });
  hist = historialDelNino({ codigo: h.sesiones[0].codigo_nino, sesiones: h.sesiones, ensayos: comoSeExporta(h.ensayos), fichas: {}, items });
  return hist;
}

test('E-02: la política de seguridad solo deja conexiones propias y, si se publica, un solo intermediario', () => {
  assert.match(leer('index.html'), /connect-src 'self';/);
  assert.equal(JSON.parse(leer('config/redactor.json')).servicio, null);
  const html = `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'self'; img-src 'self'">`;
  const con = conectarA(html, 'https://ia.consultorio.mx');
  assert.match(con, /connect-src 'self' https:\/\/ia\.consultorio\.mx;/);
  assert.match(conectarA(con, null), /connect-src 'self';/);
  const raiz = mkdtempSync(join(tmpdir(), 'csp-'));
  mkdirSync(join(raiz, 'config'));
  writeFileSync(join(raiz, 'index.html'), html);
  writeFileSync(join(raiz, 'config/redactor.json'), '{"servicio":null}');
  publicar('https://ia.consultorio.mx/borrador', { raiz: pathToFileURL(raiz + '/') });
  assert.equal(JSON.parse(readFileSync(join(raiz, 'config/redactor.json'), 'utf8')).servicio, 'https://ia.consultorio.mx/borrador');
  assert.throws(() => publicar('http://inseguro.mx', { raiz: pathToFileURL(raiz + '/') }), /https/);
});

test('E-01: el intermediario guarda la clave, vuelve a limpiar, limita y no registra contenido', async () => {
  const llamadas = [];
  const registro = [];
  const fetch = async (url, op) => {
    llamadas.push({ url, op, cuerpo: JSON.parse(op.body) });
    return { ok: true, json: async () => ({ content: [{ type: 'text', text: 'Borrador del servicio.' }] }) };
  };
  const env = { ...REAL, REDACTOR_API_CLAVE: 'clave-secreta', REDACTOR_MODELO: 'modelo-x', REDACTOR_ORIGEN: 'https://app.mx', REDACTOR_CODIGOS: 'c-1' };
  assert.throws(() => crearServidor({ env: {}, fetch }), /REDACTOR_ORIGEN/);
  assert.throws(() => crearServidor({ env: { REDACTOR_MODO: 'real', REDACTOR_ORIGEN: 'https://app.mx' }, fetch }), /REDACTOR_API_CLAVE/);
  assert.throws(() => crearServidor({ env, fetch }), /almacén persistente/, 'la IA real en Node exige REDACTOR_USO_ARCHIVO');
  const srv = crearServidor({ env, fetch, registrar: (x) => registro.push(x), almacen: almacenMemoria() });
  await new Promise((r) => srv.listen(0, r));
  const url = `http://127.0.0.1:${srv.address().port}/borrador`;
  const pedir = (cuerpo, cab = {}) => globalThis.fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://app.mx', 'X-Codigo-Consultorio': 'c-1', ...cab }, body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify({ consentimiento: { ia_externa: true, version: 1 }, ...cuerpo }) });
  try {
    assert.equal((await pedir({ tarea: 'informe', resumen: {} }, { Origin: 'https://otro.mx' })).status, 403);
    assert.equal((await pedir({ tarea: 'informe', resumen: {} }, { 'X-Codigo-Consultorio': 'malo' })).status, 401);
    assert.equal((await pedir({ tarea: 'borrar', resumen: {} })).status, 400);
    assert.equal((await pedir('{no')).status, 400);
    assert.equal((await pedir({ tarea: 'informe', resumen: { x: 'a'.repeat(40000) } })).status, 413);
    const r = await pedir({ tarea: 'informe', resumen: { codigo_nino: 'abc', fecha: 'hoy', tau: 300.12345, nota: 'Juan' } });
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { texto: 'Borrador del servicio.' });
    const ll = llamadas.at(-1);
    assert.equal(ll.op.headers['x-api-key'], 'clave-secreta');
    assert.equal(ll.cuerpo.model, 'modelo-x');
    assert.equal(ll.cuerpo.system, INSTRUCCIONES, 'instrucciones fijas del servidor');
    assert.deepEqual(JSON.parse(ll.cuerpo.messages[0].content).resumen, { tau: 300.123 }, 'sin código, fecha ni nota');
    assert.ok(registro.every((x) => !JSON.stringify(x).includes('300.123') && !JSON.stringify(x).includes('Juan')), 'el registro no guarda el contenido');
    let estado = 200;
    for (let k = 0; k < POR_MINUTO + 1 && estado !== 429; k++) estado = (await pedir({ tarea: 'informe', resumen: {} })).status;
    assert.equal(estado, 429);
  } finally {
    srv.close();
  }
});

test('E-03: los modelos se calculan en un Web Worker y la pantalla espera sin bloquear', () => {
  const app = leer('src/app.js');
  assert.match(app, /new Worker\(new URL\('\.\/modelos\/trabajador\.js', import\.meta\.url\), \{ type: 'module' \}\)/);
  assert.match(app, /calcular: calcularModelos, vigente: \(\) => location\.hash === hash/);
  assert.match(leer('src/modelos/trabajador.js'), /self\.postMessage\(\{ ok: true, m: modelosDelNino\(e\.data\) \}\)/);
  assert.match(leer('src/modelos/modelos-pantalla.js'), /export async function renderModelos/);
  assert.ok(JSON.parse(leer('sw-archivos.json')).archivos.includes('src/modelos/trabajador.js'), 'el worker funciona sin conexión');
});

test('E-04: los modelos usan solo ensayos sin apoyo del terapeuta y dicen cuántos dejaron fuera', async () => {
  assert.equal(sinApoyo({ apoyo: null }), true);
  assert.equal(sinApoyo({ apoyo: 'ninguno' }), true);
  assert.equal(sinApoyo({ apoyo: 'verbal' }), false);
  const h = (await historial()).map((x) => ({ ...x, ensayos: x.ensayos.map((r, i) => (r.actividad === 'ACT-02' && i % 2 ? { ...r, apoyo: 'fisico' } : r)) }));
  const m = modelosDelNino({ historial: h, items });
  const total = h.flatMap((x) => x.ensayos).filter((r) => r.actividad === 'ACT-02').length;
  assert.ok(m.actividades['ACT-02'].conApoyo > 0);
  assert.equal(m.actividades['ACT-02'].ensayos + m.actividades['ACT-02'].conApoyo, total);
});

test('E-05: la ex-Gaussiana y EZ usan una sola banda, la de más ensayos', async () => {
  assert.equal(bandaPrincipal([{ banda: 'B1' }, { banda: 'B2' }, { banda: 'B2' }]), 'B2');
  assert.equal(bandaPrincipal([]), null);
  const m = modelosDelNino({ historial: await historial(), items });
  const r = m.actividades['ACT-02'];
  const validos = (await historial()).flatMap((x) => x.ensayos).filter((x) => x.actividad === 'ACT-02' && x.banda === r.bandaTiempos);
  assert.ok(r.exgauss.n <= validos.length);
  assert.ok(r.bandaTiempos);
});

test('E-06: el cambio fiable se mide contra la línea base del Protocolo (D3)', async () => {
  const h = await historial();
  const base = sesionesDeLineaBase(h);
  assert.ok(base, 'el historial simulado tiene línea base');
  const m = modelosDelNino({ historial: h, items, fiabilidad: { 'ACT-02': { A1: 0.9 } } });
  const c = m.actividades['ACT-02'].cambio.A1;
  if (c.disponible) assert.ok(Number.isFinite(c.rci));
  else assert.match(c.motivo, /línea base/);
  const sinBase = modelosDelNino({ historial: h.slice(0, 3), items, fiabilidad: { 'ACT-02': { A1: 0.9 } } });
  assert.match(sinBase.actividades['ACT-02']?.cambio.A1.motivo ?? 'línea base', /línea base/);
});

test('E-07: la red bayesiana no lee sesiones de calidad baja y dice cuánto pesó cada señal', () => {
  assert.equal(inferirEstado({ regulacion: true }, undefined, { calidad: 0.6 }).disponible, false);
  const r = inferirEstado({ regulacion: true, omisiones: false }, undefined, { calidad: 0.95 });
  assert.ok(r.disponible && r.contribuciones.regulacion.desregulacion > 0 && r.contribuciones.omisiones.desregulacion < 0);
  const solo = inferirEstado({ omisiones: false });
  assert.ok(Math.abs(r.desregulacion - r.contribuciones.regulacion.desregulacion - solo.desregulacion) < 1e-12, 'contribución = lo que cambia al quitar la señal');
});

test('E-01b: la versión para Cloudflare Workers usa el mismo núcleo y exige sus variables', async () => {
  const sinConfig = await worker.fetch(new Request('https://w.dev/', { method: 'POST', body: '{}' }), {});
  assert.equal(sinConfig.status, 500);
  assert.match((await sinConfig.json()).error, /REDACTOR_ORIGEN/);
  const realSinClave = await worker.fetch(new Request('https://w.dev/', { method: 'POST', body: '{}' }), { REDACTOR_MODO: 'real', REDACTOR_ORIGEN: 'https://app.mx' });
  assert.match((await realSinClave.json()).error, /REDACTOR_API_CLAVE/);
  const original = globalThis.fetch;
  const llamadas = [];
  globalThis.fetch = async (url, op) => {
    llamadas.push({ url, op });
    return new Response(JSON.stringify({ content: [{ type: 'text', text: 'Texto.' }] }), { status: 200 });
  };
  try {
    const env = { ...REAL, REDACTOR_API_CLAVE: 'k', REDACTOR_MODELO: 'm', REDACTOR_ORIGEN: 'https://app.mx', REDACTOR_PRESUPUESTO: espacioDurable() };
    const pedir = (o = {}) => worker.fetch(new Request('https://w.dev/', { method: 'POST', headers: { Origin: o.origen ?? 'https://app.mx', 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' }, body: JSON.stringify({ tarea: 'informe', resumen: { codigo_nino: 'x', a: 1 }, consentimiento: { ia_externa: true, version: 1 } }) }), env);
    assert.equal((await pedir({ origen: 'https://otro.mx' })).status, 403);
    const r = await pedir();
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('access-control-allow-origin'), 'https://app.mx');
    assert.deepEqual(await r.json(), { texto: 'Texto.' });
    assert.deepEqual(JSON.parse(JSON.parse(llamadas.at(-1).op.body).messages[0].content).resumen, { a: 1 });
    const pre = await worker.fetch(new Request('https://w.dev/', { method: 'OPTIONS', headers: { Origin: 'https://app.mx' } }), env);
    assert.equal(pre.status, 204);
  } finally {
    globalThis.fetch = original;
  }
  const toml = leer('docs/servidor/redactor/wrangler.toml');
  assert.match(toml, /main = "worker\.mjs"/);
  assert.doesNotMatch(toml, /REDACTOR_API_CLAVE\s*=/, 'la clave nunca va en el archivo');
});
