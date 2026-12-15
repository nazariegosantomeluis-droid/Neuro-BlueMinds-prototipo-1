// DISP-07 y DISP-08: la pantalla del niño solo se abre en una tableta con calibración válida.
// Los perfiles usan medidas reales de fábrica: el px CSS por cm sale de ppp ÷ escala ÷ 2,54.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aptitudPantallaNino, crearCalibracion, leerCalibracion, estadoCalibracion, huellaPantalla, clasificarDispositivo,
  UMBRAL_DIAGONAL_PULGADAS, VERSION_CALIBRACION,
} from '../src/aptitud-pantalla.js';

const pxCm = (ppp, escala) => ppp / escala / 2.54;
// Pantallas en píxeles CSS (screen.width × screen.height en vertical) y escala.
const IPAD = { ancho: 810, alto: 1080, escala: 2, px: pxCm(264, 2) }; // iPad 10,2"
const TAB_S4 = { ancho: 712, alto: 1138, escala: 2.25, px: pxCm(287, 2.25) }; // Galaxy Tab S4 10,5"
const IPHONE = { ancho: 390, alto: 844, escala: 3, px: pxCm(460, 3) }; // iPhone 13 6,1"
const PIXEL = { ancho: 412, alto: 915, escala: 2.625, px: pxCm(416, 2.625) }; // Pixel 7 6,3"
const PORTATIL = { ancho: 1440, alto: 900, escala: 2, px: 45 }; // portátil de 14" calibrado

const calibrar = (d, extra = {}) => JSON.stringify(crearCalibracion({ pxPorCm: d.px, huella: huellaPantalla(d), confirmada: true, ...extra }));
const evaluar = (d, registroTexto, extra = {}) => aptitudPantallaNino({ registro: leerCalibracion(registroTexto), ancho: d.ancho, alto: d.alto, escala: d.escala, ...extra });
const girar = (d) => ({ ...d, ancho: d.alto, alto: d.ancho });

test('tableta sin calibrar: bloqueada y pide calibrar; no usa la estimación', () => {
  for (const d of [IPAD, TAB_S4]) {
    const r = evaluar(d, null);
    assert.equal(r.apta, false);
    assert.equal(r.calibracion.estado, 'sin_calibrar');
    assert.equal(r.clasificacion.clase, 'desconocido');
    assert.match(r.mensaje, /hay que calibrar esta pantalla con una regla o una tarjeta/);
  }
});

test('tableta calibrada: apta, con su diagonal física', () => {
  const ipad = evaluar(IPAD, calibrar(IPAD));
  assert.equal(ipad.apta, true);
  assert.equal(ipad.clasificacion.clase, 'tableta');
  assert.equal(ipad.clasificacion.diagonalPulgadas, 5.1 * 2); // 10,2"
  const tab = evaluar(TAB_S4, calibrar(TAB_S4));
  assert.equal(tab.apta, true);
  assert.equal(tab.clasificacion.diagonalPulgadas, 10.5);
  assert.equal(evaluar(PORTATIL, calibrar(PORTATIL)).apta, true);
  assert.equal(ipad.mensaje, '');
});

test('calibración inválida: formato viejo, fuera de rango, ilegible, otra pantalla, otro zoom', () => {
  // La calibración anterior (solo un número en nbm.cm) no sirve: no registra el dispositivo.
  const legado = aptitudPantallaNino({ registro: null, legado: true, ancho: IPAD.ancho, alto: IPAD.alto, escala: IPAD.escala });
  assert.equal(legado.apta, false);
  assert.equal(legado.calibracion.estado, 'invalida');
  assert.match(legado.mensaje, /versión anterior/);
  // JSON roto o no objeto.
  assert.equal(leerCalibracion('{roto'), null);
  assert.equal(leerCalibracion('37.8'), null);
  assert.equal(evaluar(IPAD, '{roto').calibracion.estado, 'sin_calibrar');
  // Otra versión o fuera de rango.
  const reg = JSON.parse(calibrar(IPAD));
  assert.equal(evaluar(IPAD, JSON.stringify({ ...reg, version: VERSION_CALIBRACION + 1 })).calibracion.estado, 'invalida');
  for (const px of [5, 300, NaN, '52']) assert.equal(evaluar(IPAD, JSON.stringify({ ...reg, pxPorCm: px })).calibracion.estado, 'invalida', String(px));
  // Calibrada en el iPad, usada en la Tab S4 (otra resolución).
  assert.match(evaluar(TAB_S4, calibrar(IPAD)).mensaje, /Cambió la resolución/);
  // Zoom del navegador en una computadora: cambia la escala (y la resolución CSS).
  const zoom = evaluar({ ...PORTATIL, ancho: 1200, alto: 750, escala: 2.4 }, calibrar(PORTATIL));
  assert.equal(zoom.apta, false);
  assert.equal(zoom.calibracion.estado, 'invalida');
  // Solo la escala cambia (otra pantalla de la misma resolución CSS).
  assert.match(evaluar({ ...IPAD, escala: 3 }, calibrar(IPAD)).mensaje, /zoom del navegador o la escala/);
  // Ampliación con los dedos: no invalida la calibración, pero no deja empezar.
  const pellizco = evaluar(IPAD, calibrar(IPAD), { zoom: 1.6 });
  assert.equal(pellizco.apta, false);
  assert.equal(pellizco.calibracion.estado, 'zoom');
  assert.equal(evaluar(IPAD, calibrar(IPAD), { zoom: 1 }).apta, true);
  // No se puede guardar sin confirmar la medida física, fuera de rango o sin leer la pantalla.
  assert.throws(() => crearCalibracion({ pxPorCm: IPAD.px, huella: huellaPantalla(IPAD), confirmada: false }), /regla o una tarjeta real/);
  assert.throws(() => crearCalibracion({ pxPorCm: 10, huella: huellaPantalla(IPAD), confirmada: true }), /entre 20 y 120/);
  assert.throws(() => crearCalibracion({ pxPorCm: 50, huella: huellaPantalla({ ancho: 0, alto: 0, escala: 0 }), confirmada: true }), /No se pudo leer/);
  // Pantalla ilegible ahora.
  assert.equal(aptitudPantallaNino({ registro: reg, ancho: 0, alto: 0, escala: 0 }).apta, false);
});

test('cambio de orientación: la calibración sigue valiendo y la decisión no cambia', () => {
  const reg = calibrar(IPAD);
  assert.deepEqual(huellaPantalla(IPAD), huellaPantalla(girar(IPAD)));
  assert.equal(evaluar(girar(IPAD), reg).apta, true);
  assert.equal(evaluar(girar(TAB_S4), calibrar(TAB_S4)).apta, true);
  // Calibrar en horizontal y usar en vertical, también.
  assert.equal(evaluar(IPAD, calibrar(girar(IPAD))).apta, true);
});

test('teléfono vertical: bloqueado aunque esté bien calibrado', () => {
  for (const d of [IPHONE, PIXEL]) {
    const r = evaluar(d, calibrar(d));
    assert.equal(r.calibracion.estado, 'valida');
    assert.equal(r.clasificacion.clase, 'telefono');
    assert.ok(r.clasificacion.diagonalPulgadas < UMBRAL_DIAGONAL_PULGADAS);
    assert.equal(r.apta, false);
    assert.match(r.mensaje, /no se puede usar en un teléfono.*El espacio del adulto sigue disponible/);
  }
  assert.equal(evaluar(IPHONE, calibrar(IPHONE)).clasificacion.diagonalPulgadas, 6.1);
});

test('teléfono horizontal: bloqueado igual', () => {
  for (const d of [IPHONE, PIXEL]) {
    const r = evaluar(girar(d), calibrar(d));
    assert.equal(r.apta, false);
    assert.equal(r.clasificacion.clase, 'telefono');
    assert.equal(evaluar(girar(d), calibrar(girar(d))).apta, false);
  }
});

test('teléfono con calibración falseada: la comprobación independiente lo bloquea', () => {
  // Alguien guarda 25 px por cm en un iPhone: la diagonal «calibrada» daría 14,6".
  const falsa = JSON.stringify({ ...JSON.parse(calibrar(IPHONE)), pxPorCm: 25 });
  const r = evaluar(IPHONE, falsa);
  assert.ok(r.clasificacion.diagonalPulgadas >= UMBRAL_DIAGONAL_PULGADAS);
  assert.equal(r.clasificacion.clase, 'telefono');
  assert.match(r.mensaje, /lado corto de la pantalla \(390 px\) es de teléfono/);
  assert.equal(r.apta, false);
  // El navegador que se declara móvil también bloquea una tableta «grande».
  assert.equal(evaluar(IPAD, calibrar(IPAD), { movil: true }).apta, false);
  assert.equal(evaluar(IPAD, calibrar(IPAD), { movil: false }).apta, true);
});

test('dispositivo desconocido: sin datos de pantalla o sin calibración, bloquea', () => {
  const sin = aptitudPantallaNino({ registro: null, ancho: undefined, alto: undefined, escala: undefined });
  assert.equal(sin.apta, false);
  assert.equal(sin.clasificacion.clase, 'desconocido');
  const reg = leerCalibracion(calibrar(IPAD));
  const ilegible = aptitudPantallaNino({ registro: reg, ancho: NaN, alto: NaN, escala: NaN });
  assert.equal(ilegible.apta, false);
  assert.equal(ilegible.clasificacion.clase, 'desconocido');
  assert.equal(clasificarDispositivo({ estado: 'invalida', motivo: 'x' }, huellaPantalla(IPAD)).clase, 'desconocido');
});

test('persistencia: el registro guardado se lee igual y sigue valiendo tras reabrir', () => {
  const texto = calibrar(TAB_S4, { fecha: '2026-12-15T10:00:00.000Z' });
  const leido = leerCalibracion(texto);
  assert.deepEqual(leido, { version: VERSION_CALIBRACION, pxPorCm: TAB_S4.px, huella: huellaPantalla(TAB_S4), metodo: 'regla-o-tarjeta', fecha: '2026-12-15T10:00:00.000Z' });
  // «Reabrir»: otra lectura del mismo texto, otra evaluación.
  assert.equal(evaluar(TAB_S4, texto).apta, true);
  assert.equal(estadoCalibracion(leerCalibracion(texto), huellaPantalla(TAB_S4)).pxPorCm, TAB_S4.px);
});

test('la decisión no depende del modo: el módulo no recibe ni lee el modo', async () => {
  const { readFileSync } = await import('node:fs');
  const fuente = readFileSync(new URL('../src/aptitud-pantalla.js', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  assert.doesNotMatch(fuente, /estudio|clinico|demo|modo/i);
  assert.doesNotMatch(fuente, /userAgent\b|navigator|localStorage|innerWidth/);
});
