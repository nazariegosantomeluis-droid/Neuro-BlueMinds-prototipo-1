// Decisión de las tandas 9 y 10 (tanda 11): la huella de la auditoría se copia en cada lote y la tableta
// pide exportar al terminar cada día con sesiones; así hay copia diaria en los días de trabajo
// (desviación documentada de Arquitectura 10.1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createLog, SESION_COLUMNS } from '../src/engine/logger.js';
import { crearAuditoria, AUDITORIA_COLUMNS } from '../src/auditoria.js';
import { NINO_COLUMNS } from '../src/ninos.js';
import { COLUMNAS_HISTORIAL } from '../src/transporte/formato.js';
import { crearSalida } from '../src/transporte/salida.js';
import { crearTransporte } from '../src/transporte/index.js';

const publicas = JSON.parse(readFileSync(new URL('../config/investigador.json', import.meta.url), 'utf8'));
function memoria() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

test('con sesiones de niños sin exportar del día, la tableta pide exportar; exportado, ya no', async () => {
  const storage = memoria();
  let ahora = new Date(2026, 10, 30, 18, 0).getTime();
  const log = createLog(storage, { key: 'r' });
  const sesiones = createLog(storage, { key: 's', columns: SESION_COLUMNS });
  const inicio = new Date(2026, 10, 30, 10, 0).toISOString();
  sesiones.add({ sesion_id: 'S-1', codigo_nino: 'a'.repeat(32), inicio, modo_fase: 'fase1' });
  log.add({ sesion_id: 'S-1', codigo_nino: 'a'.repeat(32), actividad: 'ACT-02', bloque: 1, ensayo: 1 });
  const salida = crearSalida({
    storage, log, sesiones, historial: createLog(storage, { key: 'h', columns: COLUMNAS_HISTORIAL }), ninos: createLog(storage, { key: 'n', columns: NINO_COLUMNS }),
    auditoria: crearAuditoria(createLog(storage, { key: 'a', columns: AUDITORIA_COLUMNS })), llaves: { cifrado: publicas.cifrado, firma: publicas.firma },
    transporte: crearTransporte('archivo', { descargar: () => {} }), exportables: () => log.rows(), ahora: () => ahora,
  });
  assert.deepEqual(salida.avisoDiario(), { hoy: 1, anteriores: 0 });
  ahora += 24 * 3600e3; // al día siguiente, la sesión de ayer sigue sin exportar
  assert.deepEqual(salida.avisoDiario(), { hoy: 0, anteriores: 1 });
  await salida.exportar();
  assert.equal(salida.avisoDiario(), null);
});

test('el inicio muestra el aviso diario', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /const diario = salida\.avisoDiario\(\);/);
  assert.match(app, /data-aviso-diario/);
});
