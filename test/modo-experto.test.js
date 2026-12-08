// Modo experto de la aplicación (tanda 2b; tanda 15). Desde la tanda 15 ya no esconde actividades:
// las 17 se ven siempre, con el modo experto encendido o apagado. Solo permite sesiones de revisión
// sin niño (código del ítem y «Siguiente»).
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cargarCatalogo, PILOTO } from '../src/catalogo.js';
import { CLAVE_MODO_EXPERTO, fijarModoExperto, leerModoExperto, modoExpertoActivo, actividadesVisibles, filasVisibles } from '../src/modo-experto.js';
import { renderGaleria, navHTML } from '../src/paginas.js';
import { renderInicio } from '../src/inicio.js';
import { renderSesiones } from '../src/sesiones.js';

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');
const fetchLocal = async (url) => ({ ok: true, json: async () => JSON.parse(leer(url)) });
const { catalogo, fichas, problemas, pausa } = await cargarCatalogo(fetchLocal);
const items = [...JSON.parse(leer('items/items.json')).items, ...JSON.parse(leer('items/items-posteriores.json')).items];
const conceptos = JSON.parse(leer('items/conceptos.json')).conceptos;
const TODAS = Object.keys(fichas).sort();
const FUERA = TODAS.filter((id) => !PILOTO.includes(id));

// DOM mínimo: la página escribe su HTML; lo demás (eventos, campos) se ignora.
const nada = new Proxy(function () {}, {
  get: (_, k) => (k === Symbol.toPrimitive ? () => '' : k === 'querySelectorAll' ? () => [] : k === 'then' || k === Symbol.iterator ? undefined : nada),
  apply: () => nada,
  set: () => true,
});
// Lo que lee el inicio de la ventana.
Object.assign(globalThis, { innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1, addEventListener: () => {}, removeEventListener: () => {}, getComputedStyle: () => ({ getPropertyValue: () => '59' }), document: { documentElement: {}, createElement: () => nada } });
const fakeApp = () => ({ innerHTML: '', querySelector: () => nada, querySelectorAll: () => [] });
const state = (extra = {}) => ({ catalogo, fichas, problemas, pausa, items, conceptos, form: {}, session: null, revision: null, ...extra });
const log = (rows) => ({ rows: () => rows });

function paginas() {
  const html = {};
  let app = fakeApp();
  renderInicio(app, {
    state: state(),
    volumen: () => 80,
    calibrada: true,
    padron: () => [],
    avisoSinRevision: () => '',
    registroHTML: () => '',
    bindRegistro: () => {},
    bindVolumen: () => {},
    cerrarSesion: () => {},
    empezar: () => {},
    desbloquearAudio: () => {},
  });
  html.inicio = app.innerHTML;
  html.galeria = TODAS.map((id) => {
    app = fakeApp();
    renderGaleria(app, state(), new URLSearchParams(`actividad=${id}`));
    return app.innerHTML;
  });
  // Una sesión con un bloque del piloto y otro de una actividad posterior.
  const filas = [
    { sesion_id: 'EXP-1', bloque: 1, actividad: 'ACT-02', item: 'x', banda: 'B1', modalidad: 'V', acierto: true },
    { sesion_id: 'EXP-1', bloque: 2, actividad: 'ACT-05', item: 'y', banda: 'B1', modalidad: 'AV', acierto: true },
  ];
  app = fakeApp();
  renderSesiones(app, { state: state(), log: log(filas), sesiones: log([{ sesion_id: 'EXP-1', inicio: '2026-11-15T10:00:00Z' }]), registroHTML: () => '', bindRegistro: () => {} });
  html.sesiones = app.innerHTML;
  return html;
}

const radios = (html) => [...html.matchAll(/name="actividad" value="(ACT-\d\d)"/g)].map((m) => m[1]);

afterEach(() => fijarModoExperto(false));

afterEach(() => fijarModoExperto(false));

test('apagado por defecto, también sin nada guardado', () => {
  assert.equal(modoExpertoActivo(), false);
  assert.equal(leerModoExperto({ get: (_, d) => d }), false);
  assert.equal(leerModoExperto({ get: () => '1' }), true);
  assert.equal(CLAVE_MODO_EXPERTO, 'nbm.modoExperto');
});

test('tanda 15: las 17 actividades se ven con el modo experto apagado o encendido', () => {
  for (const encendido of [false, true]) {
    fijarModoExperto(encendido);
    assert.deepEqual(actividadesVisibles(TODAS), TODAS);
    const html = paginas();
    assert.deepEqual(radios(html.inicio).sort(), TODAS, `inicio con el modo experto ${encendido ? 'encendido' : 'apagado'}`);
    assert.equal(filasVisibles([{ actividad: 'ACT-05' }, { actividad: 'ACT-02' }]).length, 2);
    assert.match(html.sesiones, /ACT-05/);
  }
  assert.equal(FUERA.length, 13, 'ACT-03 a ACT-16 (la pausa guiada, ACT-17, va aparte)');
});

test('la aplicación lee el modo al arrancar y lo guarda al cambiarlo; ya no protege actividades', () => {
  const app = leer('src/app.js');
  assert.match(app, /fijarModoExperto\(leerModoExperto\(prefs\)\);/);
  assert.match(app, /prefs\.set\(CLAVE_MODO_EXPERTO, e\.target\.checked \? '1' : '0'\);/);
  assert.doesNotMatch(app, /if \(!modoExpertoActivo\(\) && requiereModoExperto\(ficha\)\)/);
  assert.match(app, /const forzado = requiereModoExperto\(ficha, enEstudio\(\)\);/);
});
