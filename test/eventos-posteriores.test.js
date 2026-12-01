// Revisión integral, PRO-03: un evento adverso que aparece después (en las 24 horas siguientes o en el
// aviso semanal de la familia) se puede agregar a una sesión cuyos registros ya están completos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSesiones } from '../src/sesiones.js';

const nada = { addEventListener() {}, set onclick(_) {} };
const fakeApp = () => ({ innerHTML: '', querySelector: () => nada, querySelectorAll: () => [] });
const log = (rows) => ({ rows: () => rows });
const ctx = (sesion) => ({ state: { fichas: {}, items: [], sesion: null, session: null }, log: log([]), sesiones: log([sesion]), padron: [], registroHTML: () => '', bindRegistro: () => {} });

test('sesión de un niño con registros completos: botón para agregar un evento adverso posterior', () => {
  const app = fakeApp();
  renderSesiones(app, ctx({ sesion_id: 'S-1', codigo_nino: 'a'.repeat(32), inicio: '2026-11-20T10:00:00Z', registros_completos: true, registros_hora: '2026-11-20T10:20:00Z' }));
  assert.match(app.innerHTML, /data-completar="S-1"[^>]*>Agregar un evento adverso posterior</);
});

test('sesión sin niño (demostración o modo experto): no pide registros ni eventos', () => {
  const app = fakeApp();
  renderSesiones(app, ctx({ sesion_id: 'EXP-1', inicio: '2026-11-20T10:00:00Z' }));
  assert.doesNotMatch(app.innerHTML, /data-completar/);
});
