// Revisión integral, PRO-04: el resumen de un bloque suelto (demostración o modo experto) no debe
// fallar. Se ejecuta la función real de src/app.js con dobles mínimos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fuenteDeFuncion, ejecutarModulo } from './ayudas/extraer-funcion.mjs';

test('renderResumen de un bloque de demostración no lanza errores y muestra los indicadores', async () => {
  const cuerpo = fuenteDeFuncion('../../src/app.js', 'renderResumen');
  const mod = await ejecutarModulo(`
    const state = { last: { ficha: { id: 'ACT-01', nombre: 'Igual a la muestra', lecturasNoPermitidas: [] }, banda: 'B1', modalidad: 'V', lineas: ['10 ensayos'] },
      session: { id: 'DEMO-1', bloque: 1 }, sesion: { modos: {} } };
    const sesiones = { rows: () => [{ sesion_id: 'DEMO-1', nivel_apoyo: [] }] };
    let visto = null;
    const muestraIndicadores = (modo, config) => { visto = { modo }; return !modo; };
    const app = { innerHTML: '', querySelectorAll: () => [], querySelector: () => ({ addEventListener() {}, insertAdjacentHTML() {} }) };
    const esc = (t) => String(t), marcaHTML = () => '', tituloHTML = () => '', chipHTML = () => '', registroHTML = () => '';
    const campoDeCierre = () => '';
    const NIVELES_APOYO = ['ninguno']; const editSesion = () => {}; const bindRegistro = () => {}; const renderInicio = () => {};
    const twoTaps = () => {}; const empezarBloque = () => {}; const cerrarSesion = () => {}; const runBlock = () => {};
    const cambiosDelBloque = () => []; const anularDesdeResumen = () => ''; // decisión P11
    ${cuerpo}
    export function correr() { renderResumen(); return { html: app.innerHTML, visto }; }
  `);
  const { html, visto } = mod.correr();
  assert.match(html, /Resumen del bloque|resumen/);
  assert.equal(visto.modo, undefined, 'un bloque suelto no tiene modo de fase');
});
