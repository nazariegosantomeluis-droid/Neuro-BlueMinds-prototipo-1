// DISP-07 y DISP-08 en la aplicación: una sola decisión (aptitud-pantalla.js) cierra todas las
// entradas a la pantalla del niño, en todos los modos, y el inicio lo muestra sin quitar el espacio
// del adulto. Las pruebas de la decisión en sí están en aptitud-pantalla.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cargarCatalogo } from '../src/catalogo.js';
import { renderInicio } from '../src/inicio.js';
import { renderCalibracion } from '../src/paginas.js';
import { pendientesDe } from '../src/inicio-centro.js';
import { aptitudPantallaNino, crearCalibracion, huellaPantalla } from '../src/aptitud-pantalla.js';

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');
const app = leer('src/app.js');
const cuerpo = (nombre) => {
  const i = app.indexOf(`function ${nombre}(`);
  assert.ok(i >= 0, nombre);
  return app.slice(i, app.indexOf('\n}\n', i));
};

const IPAD = { ancho: 810, alto: 1080, escala: 2, px: 264 / 2 / 2.54 };
const IPHONE = { ancho: 390, alto: 844, escala: 3, px: 460 / 3 / 2.54 };
const aptitud = (d, calibrada = true) =>
  aptitudPantallaNino({ registro: calibrada ? crearCalibracion({ pxPorCm: d.px, huella: huellaPantalla(d), confirmada: true }) : null, ancho: d.ancho, alto: d.alto, escala: d.escala });

test('la compuerta es lo primero en cada entrada a la pantalla del niño', () => {
  for (const f of ['start', 'empezarSesion']) {
    const c = cuerpo(f);
    const primeras = c.split('\n').slice(1, 6).join('\n');
    assert.match(primeras, /const bloqueo = pantallaNinoBloqueada\(\);\n\s*if \(bloqueo\) return renderInicio\(bloqueo\);/, f);
    // Antes que el participante, el modo de estudio, la autoprueba o cualquier bloque.
    assert.ok(c.indexOf('pantallaNinoBloqueada()') < c.indexOf('participante('), f);
  }
  const montar = cuerpo('montarNino');
  assert.ok(montar.indexOf('pantallaNinoBloqueada()') < montar.indexOf('app.innerHTML'), 'montarNino decide antes de dibujar');
  assert.match(montar, /throw new Error\('Pantalla del niño bloqueada: '/);
});

test('navegación directa: ninguna ruta abre la pantalla del niño sin pasar por la compuerta', () => {
  // Solo dos funciones dibujan la pantalla del niño, y las dos pasan por montarNino.
  const llamadas = [...app.matchAll(/montarNino\(/g)].length;
  assert.equal(llamadas, 3, 'la definición y sus dos usos');
  assert.match(cuerpo('ejecutarReferencia'), /montarNino\(\{ claseStage: 'referencia' \}\)/);
  assert.match(cuerpo('ejecutarBloque'), /montarNino\(\{ experto: s\.experto/);
  // El enrutador no llama a start, empezarSesion, runBlock ni a los ejecutores.
  const enrutador = cuerpo('route');
  for (const f of ['start(', 'empezarSesion(', 'runBlock(', 'ejecutarBloque(', 'ejecutarReferencia(', 'montarNino(', 'mostrarRutina(']) {
    assert.ok(!enrutador.includes(f), `el enrutador no llama a ${f}`);
  }
  // La única pantalla del niño a la que se llega por la dirección (#pausa) también pasa por la compuerta.
  assert.match(enrutador, /ruta === 'pausa' && state\.pausa && pausaGuiadaPermitida\(\{ sesion: state\.session, estudio: enEstudio\(\) \}\) && !pantallaNinoBloqueada\(\)\) renderPausa\(\)/);
  // Solo estas funciones escriben el contenedor del niño; todas corren dentro de una sesión ya abierta.
  const escriben = new Set();
  for (const m of app.matchAll(/class="nino[ "]/g)) {
    const k = Math.max(app.lastIndexOf('\nfunction ', m.index), app.lastIndexOf('\nasync function ', m.index));
    escriben.add(app.slice(k + 1, app.indexOf('(', k)).replace('async ', ''));
  }
  assert.deepEqual([...escriben].sort(), ['function empezarSesion', 'function montarNino', 'function mostrarRutina', 'function renderFin', 'function renderPausa']);
  // mostrarRutina solo se usa dentro de empezarSesion, después de la compuerta.
  const ses = cuerpo('empezarSesion');
  assert.ok(ses.indexOf('mostrarRutina(') > ses.indexOf('pantallaNinoBloqueada()'));
  assert.equal([...app.matchAll(/mostrarRutina\(/g)].length, 4, 'definición y tres usos, todos en empezarSesion');
});

test('la misma decisión en demostración, clínico y estudio (no recibe el modo)', () => {
  const decision = cuerpo('pantallaNinoBloqueada');
  assert.doesNotMatch(decision, /enEstudio|enClinico|enRevision|DEMO|experto/);
  const apt = app.slice(app.indexOf('const aptitudNino = () =>'), app.indexOf('// Única decisión para abrir la pantalla del niño'));
  assert.doesNotMatch(apt, /enEstudio|enClinico|enRevision|DEMO|experto/);
  // Y no usa la estimación de 10 pulgadas: solo la calibración guardada.
  assert.doesNotMatch(apt, /estimated/);
  assert.match(apt, /registro: calibracionGuardada\(\)/);
});

test('la calibración se guarda con su huella y se verifica que quedó escrita; borrarla bloquea', () => {
  const ruta = app.slice(app.indexOf("else if (ruta === 'calibracion')"), app.indexOf('} else {\n    renderInicio();'));
  assert.match(ruta, /crearCalibracion\(\{ pxPorCm: px, confirmada, huella: huellaPantalla\(/);
  assert.match(ruta, /prefs\.set\('nbm\.calibracion', JSON\.stringify\(registro\)\)/);
  assert.match(ruta, /if \(calibracionGuardada\(\)\?\.fecha !== registro\.fecha\) throw new Error\('El navegador no dejó guardar la calibración/);
  assert.match(ruta, /prefs\.set\('nbm\.calibracion', ''\)/);
});

// --- Interfaz ---

const nada = new Proxy(function () {}, {
  get: (_, k) => (k === Symbol.toPrimitive ? () => '' : k === 'querySelectorAll' ? () => [] : k === 'then' || k === Symbol.iterator ? undefined : nada),
  apply: () => nada,
  set: () => true,
});
Object.assign(globalThis, { innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1, addEventListener: () => {}, removeEventListener: () => {}, getComputedStyle: () => ({ getPropertyValue: () => '59' }), document: { documentElement: {}, createElement: () => nada } });
const fakeApp = () => ({ innerHTML: '', querySelector: () => nada, querySelectorAll: () => [] });

const fetchLocal = async (url) => ({ ok: true, json: async () => JSON.parse(leer(url)) });
const { catalogo, fichas, problemas, pausa } = await cargarCatalogo(fetchLocal);
const items = JSON.parse(leer('items/items.json')).items;
const conceptos = JSON.parse(leer('items/conceptos.json')).conceptos;

function inicioCon(apt) {
  const a = fakeApp();
  renderInicio(a, {
    state: { catalogo, fichas, problemas, pausa, items, conceptos, form: {}, session: null, revision: null },
    volumen: () => 80, calibrada: apt?.calibracion?.estado === 'valida', aptitud: apt, padron: () => [], avisoSinRevision: () => '',
    registroHTML: () => '', bindRegistro: () => {}, bindVolumen: () => {}, cerrarSesion: () => {}, empezar: () => {}, desbloquearAudio: () => {},
  });
  return a.innerHTML;
}
const boton = (html) => html.match(/<button type="submit" class="primario"[^>]*>Empezar<\/button>/)[0];

test('inicio: tableta calibrada deja empezar; sin calibrar o en teléfono, Empezar desactivado con el motivo', () => {
  const bien = inicioCon(aptitud(IPAD));
  assert.doesNotMatch(boton(bien), /disabled/);
  assert.doesNotMatch(bien, /data-pantalla-nino-bloqueada/);

  const sin = inicioCon(aptitud(IPAD, false));
  assert.match(boton(sin), /disabled aria-describedby="pantalla-nino-motivo"/);
  assert.match(sin, /La pantalla del niño está bloqueada en este dispositivo\.<\/strong> Antes de empezar hay que calibrar/);
  assert.match(sin, /<a class="boton primario" href="#calibracion">Calibrar la pantalla<\/a>/);

  const tel = inicioCon(aptitud(IPHONE));
  assert.match(boton(tel), /disabled/);
  assert.match(tel, /La pantalla del niño no se usa en teléfonos\.<\/strong> La pantalla mide unas 6,1 pulgadas de diagonal según la calibración; la pantalla del niño necesita al menos 7\. El espacio del adulto sigue disponible\./);
  assert.doesNotMatch(tel, /no se puede usar en un teléfono/, 'sin repetir el título');
  // El espacio del adulto sigue: navegación, datos y registro.
  for (const html of [sin, tel]) {
    assert.match(html, /<nav class="nav"/);
    assert.match(html, /data-ir="datos"/);
  }
});

test('pendientes del inicio: sin calibrar pide calibrar; en teléfono avisa del bloqueo', () => {
  const sin = pendientesDe({ calibrada: false, pantallaNino: aptitud(IPAD, false) });
  assert.match(sin.find((p) => p.titulo === 'Pantalla sin calibrar').detalle, /no se abre hasta calibrar/);
  const tel = pendientesDe({ calibrada: true, pantallaNino: aptitud(IPHONE) }).find((p) => p.tono === 'bloqueo');
  assert.equal(tel.titulo, 'La pantalla del niño no se usa en teléfonos');
  assert.equal(pendientesDe({ calibrada: true, pantallaNino: aptitud(IPAD) }).filter((p) => p.enlace === '#calibracion').length, 0);
});

test('página de calibración: pasos, tarjeta estándar, confirmación física y borrar en lugar de «estimado»', () => {
  const a = fakeApp();
  renderCalibracion(a, { estimated: 37.8, saved: null, preview: () => {}, save: () => {}, reset: () => {}, aptitud: () => aptitud(IPAD, false) });
  const h = a.innerHTML;
  assert.match(h, /<ol class="cal-pasos">/);
  assert.match(h, /8,56 cm de ancho en todo el mundo/);
  assert.match(h, /class="cal-tarjeta"/);
  assert.match(h, /<input type="checkbox" id="cm-confirmo"> Comprobé con una regla o una tarjeta real/);
  assert.match(h, /Borrar la calibración/);
  assert.doesNotMatch(h, /Volver al valor estimado/);
  assert.match(h, /Sin ella, la pantalla del niño no se abre/);
});

test('preservación: la compuerta no cambia tamaños de estímulos ni ACT-18, 19 y 20', () => {
  const css = leer('src/referencia.css');
  assert.match(css, /--objetivo: calc\(var\(--cm\) \* 2\.5\);/);
  assert.ok(app.includes("set: (px) => document.documentElement.style.setProperty('--cm', `${px}px`),"));
  // Los prototipos siguen fuera de las sesiones: la compuerta no los toca.
  assert.doesNotMatch(leer('src/aptitud-pantalla.js'), /ACT-1[89]|ACT-20|prototipo/);
});

test('si cambian el zoom o la pantalla con el inicio abierto, el botón se actualiza respetando el PIN', () => {
  const i = app.indexOf("addEventListener('resize', () => {\n    const apta = aptitudNino().apta;");
  assert.ok(i > 0);
  const manejador = app.slice(i, app.indexOf('});', i));
  assert.match(manejador, /if \(apta === aptaAntes\) return;/);
  // route() y no renderInicio(): route() pide el PIN si la tableta está bloqueada.
  assert.match(manejador, /route\(\);/);
  assert.doesNotMatch(manejador, /renderInicio\(/);
  assert.match(manejador, /!state\.running/);
});
