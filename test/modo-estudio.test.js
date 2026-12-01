// Revisión integral (PRO-06, SEG-01, SEG-02, SEG-03): el modo de estudio no depende de que cargue un
// archivo, no se activa con las llaves de prueba del repositorio y no convive con el niño de
// demostración; R16 también vale para la descarga de indicadores.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createLog, SESION_COLUMNS } from '../src/engine/logger.js';
import { crearAuditoria, AUDITORIA_COLUMNS } from '../src/auditoria.js';
import { NINO_COLUMNS, NINO_DEMO, esNinoDemo } from '../src/ninos.js';
import { COLUMNAS_HISTORIAL } from '../src/transporte/formato.js';
import { crearSalida, modoEstudio } from '../src/transporte/salida.js';
import { crearTransporte } from '../src/transporte/index.js';
import { crearDemo } from '../src/demo.js';
import { filasConIndicadoresVisibles } from '../src/sesiones.js';
import { prepararConfiguracion } from '../tools/configuracion.mjs';

const leer = (ruta) => JSON.parse(readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8'));
const publicas = leer('config/investigador.json');
const privadas = leer('test/fixtures/llaves-prueba.json');
const sesionConfig = leer('fichas/sesion.json');

function memoria() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

function tableta({ prueba = false } = {}) {
  const storage = memoria();
  const log = createLog(storage, { key: 'r' });
  const sesiones = createLog(storage, { key: 's', columns: SESION_COLUMNS });
  const historial = createLog(storage, { key: 'h', columns: COLUMNAS_HISTORIAL });
  const ninos = createLog(storage, { key: 'n', columns: NINO_COLUMNS });
  const auditoria = crearAuditoria(createLog(storage, { key: 'a', columns: AUDITORIA_COLUMNS }));
  const transporte = crearTransporte('archivo', { descargar: () => {} });
  const llaves = { cifrado: publicas.cifrado, firma: publicas.firma, ...(prueba ? { prueba: true } : {}) };
  const salida = crearSalida({ storage, log, historial, sesiones, auditoria, ninos, llaves, transporte, exportables: () => log.rows() });
  return { log, sesiones, historial, ninos, auditoria, salida };
}

async function configuracionPara(t, numero = 1) {
  const { configuracion } = await prepararConfiguracion({ numero, dispositivos: [t.salida.dispositivo()], ninos: [{ edad_meses: 70, consentimiento: 'vigente', modo_fase: 'fase1' }] }, privadas);
  return configuracion;
}

test('SEG-02: si no cargan las llaves del investigador, la tableta se comporta como en modo de estudio', () => {
  assert.equal(modoEstudio(null), true);
  assert.equal(modoEstudio({ estudio: false }), false);
  assert.equal(modoEstudio({ estudio: true }), true);
});

test('SEG-01: con las llaves de prueba no se acepta una configuración firmada (no se entra al modo de estudio)', async () => {
  const t = tableta({ prueba: true });
  await assert.rejects(t.salida.aplicarConfiguracion(await configuracionPara(t)), /llaves de prueba/);
  assert.equal(t.salida.estudio, false);
  assert.equal(t.auditoria.entradas().at(-1).tipo, 'configuracion_rechazada');
});

test('SEG-03: la configuración quita al niño de demostración y su historia; en modo de estudio no se puede crear', async () => {
  const t = tableta();
  const historia = leer('config/demo-historia.json');
  crearDemo(t, historia);
  assert.ok(t.ninos.rows().some(esNinoDemo));
  await t.salida.aplicarConfiguracion(await configuracionPara(t));
  assert.equal(t.salida.estudio, true);
  assert.ok(!t.ninos.rows().some(esNinoDemo), 'el niño de demostración ya no está en el padrón');
  assert.ok(!t.log.rows().some((r) => r.codigo_nino === NINO_DEMO));
  assert.ok(!t.sesiones.rows().some((r) => r.codigo_nino === NINO_DEMO));
  assert.deepEqual(crearDemo(t, historia, { estudio: true }), { sesiones: 0, ensayos: 0, bloqueado: true });
  assert.ok(!t.ninos.rows().some(esNinoDemo));
});

test('PRO-06 (R16): la descarga de indicadores solo lleva sesiones en las que el panel muestra indicadores', () => {
  const sesiones = [
    { sesion_id: 'S-1', modo_fase: 'fase1' },
    { sesion_id: 'S-2', modo_fase: 'fase3' },
    { sesion_id: 'DEMO-1', modo_fase: null },
  ];
  const filas = [{ sesion_id: 'S-1', modo_fase: 'fase1' }, { sesion_id: 'S-2', modo_fase: 'fase3' }, { sesion_id: 'DEMO-1', modo_fase: 'prototipo' }, { sesion_id: 'X-9', modo_fase: 'fase2' }];
  const r = filasConIndicadoresVisibles(filas, sesiones, sesionConfig);
  assert.deepEqual(r.filas.map((f) => f.sesion_id), ['S-2', 'DEMO-1']);
  assert.deepEqual(r.sesiones.map((s) => s.sesion_id), ['S-2', 'DEMO-1']);
});
