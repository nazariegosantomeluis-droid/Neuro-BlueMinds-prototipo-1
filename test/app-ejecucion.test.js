// Revisión integral, COD-03: ninguna prueba ejecutaba src/app.js (solo se buscaba texto en él). Estas
// pruebas ejecutan funciones reales de app.js con dobles mínimos (test/ayudas/extraer-funcion.mjs),
// además de las de test/resumen-bloque.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fuenteDeFuncion, ejecutarModulo } from './ayudas/extraer-funcion.mjs';
import { simularSesiones } from '../tools/simular-sesiones.mjs';

const url = (r) => new URL(`../${r}`, import.meta.url).href;

test('src/app.js es un módulo sin errores de sintaxis', () => {
  execFileSync(process.execPath, ['--check', new URL('../src/app.js', import.meta.url).pathname]);
});

test('auditarIndicadores registra solo los indicadores de la sesión, con la historia del niño hasta ella', async () => {
  const h = await simularSesiones({ ninos: 1, semilla: 7, secuencia: [['fase1', 2], ['fase3', 2]] });
  const s = { id: h.sesiones[2].sesion_id, codigo: h.sesiones[2].codigo_nino };
  globalThis.__datos = { sesiones: h.sesiones, ensayos: h.ensayos, auditado: [] };
  const mod = await ejecutarModulo(`
    import { calcularIndicadores } from '${url('src/indicadores/exportar.js')}';
    import { VERSION_INDICADORES } from '${url('src/indicadores/parametros.js')}';
    import { conHistoria } from '${url('src/ninos.js')}';
    import { huellaDe } from '${url('src/huella.js')}';
    const d = globalThis.__datos;
    const sesiones = { rows: () => d.sesiones };
    const ensayosHistoricos = () => d.ensayos;
    const resumenes = { rows: () => [] };
    const state = { fichas: {}, items: [] };
    const auditar = (tipo, datos) => d.auditado.push({ tipo, datos });
    ${fuenteDeFuncion('../../src/app.js', 'auditarIndicadores')}
    export const correr = (s) => auditarIndicadores(s);
  `);
  mod.correr(s);
  const [e] = globalThis.__datos.auditado;
  assert.equal(e.tipo, 'indicadores');
  assert.ok(e.datos.resultado.length > 0);
  assert.ok(e.datos.resultado.every((r) => r.sesion_id === s.id), 'solo la sesión auditada');
  assert.match(e.datos.huella_entrada, /^[0-9a-f]{64}$/);
  delete globalThis.__datos;
});
