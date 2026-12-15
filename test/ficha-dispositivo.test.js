// Ficha del dispositivo para las pruebas físicas (fase 4): describe el equipo, nunca a personas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fichaDispositivo, leerEntorno, leerManual, limpiarManual, CAMPOS_MANUALES } from '../src/ficha-dispositivo.js';

const VENTANA = {
  navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-X200) Chrome/131', language: 'es-MX', serviceWorker: { controller: {} }, storage: { persisted: async () => true } },
  screen: { width: 800, height: 1280 },
  devicePixelRatio: 1.5,
  innerWidth: 1280,
  innerHeight: 720,
  isSecureContext: true,
  matchMedia: (q) => ({ matches: q === '(pointer: coarse)' }),
};

test('leerEntorno y fichaDispositivo: todo lo que pide la matriz de dispositivos', async () => {
  const e = await leerEntorno({ version: '9.9.9', modelo: 'SM-X200', sistema: '14', cmPx: 47.3, calibrada: true }, VENTANA);
  assert.equal(e.orientacion, 'horizontal');
  assert.equal(e.tactil, true);
  assert.equal(e.persistente, true);
  const t = fichaDispositivo(e);
  for (const k of ['Versión de AutiPal: 9.9.9', 'Modelo (según el navegador): SM-X200', 'Sistema, versión mayor (según el navegador): 14', 'Android 14', '800 × 1280', 'Escala (devicePixelRatio): 1.5', '1200 × 1920', '1280 × 720', '47.30 (calibrado en este dispositivo)', '27.1 × 15.2', 'táctil', 'Contexto seguro: sí', 'Trabajador de servicio activo: sí', 'Almacenamiento persistente: sí']) {
    assert.ok(t.includes(k), k);
  }
});

test('sin calibrar lo dice; sin modelo pide anotarlo; no falla sin APIs', async () => {
  const e = await leerEntorno({ version: '1', cmPx: 37.8, calibrada: false }, { navigator: {}, screen: {}, innerWidth: 0, innerHeight: 0 });
  const t = fichaDispositivo({ ...e, ventana: { ancho: 378, alto: 756 } });
  assert.match(t, /ESTIMADO: calibrar antes de medir estímulos/);
  assert.match(t, /Modelo \(según el navegador\): no lo da/);
  assert.match(t, /Modelo \(anotado a mano\): sin anotar/);
  assert.match(t, /Almacenamiento persistente: desconocido/);
  assert.match(t, /Pantalla del niño \(DISP-07 y DISP-08\): desconocido/);
});

test('la ficha registra la decisión sobre la pantalla del niño', () => {
  const base = { fecha: 'x', version: '1', ua: '', pantalla: { ancho: 390, alto: 844 }, escala: 3, ventana: { ancho: 390, alto: 664 }, orientacion: 'vertical', cmPx: 60.4, calibrada: true };
  const tel = fichaDispositivo({ ...base, aptitud: { apta: false, clasificacion: { clase: 'telefono', diagonalPulgadas: 6.1 }, calibracion: { estado: 'valida' } } });
  assert.match(tel, /Pantalla del niño \(DISP-07 y DISP-08\): BLOQUEADA \(teléfono, 6,1" según la calibración; calibración: valida\)/);
  const tab = fichaDispositivo({ ...base, aptitud: { apta: true, clasificacion: { clase: 'tableta', diagonalPulgadas: 10.2 }, calibracion: { estado: 'valida' } } });
  assert.match(tab, /disponible \(tableta, 10,2" según la calibración\)/);
});

test('la ficha no toma datos de personas, niños ni sesiones', () => {
  const fuente = readFileSync(new URL('../src/ficha-dispositivo.js', import.meta.url), 'utf8');
  for (const prohibido of ['almacen\\.', 'persona', 'codigo', 'pin', 'sesion', 'localStorage', 'fetch(']) {
    assert.ok(!new RegExp(`\\b${prohibido.replace('(', '\\(')}`, 'i').test(fuente.replace(/^\s*\/\/.*$/gm, '')), prohibido);
  }
});

test('DISP-15: modelo, sistema y navegador anotados a mano entran en la ficha copiada', async () => {
  const manual = leerManual(JSON.stringify({ modelo: 'Galaxy Tab A9+ (SM-X210)', sistema: 'Android 14\nOne UI 6.1', navegador: 'Chrome 131', otro: 'x' }));
  assert.deepEqual(Object.keys(manual), CAMPOS_MANUALES.map(([k]) => k));
  assert.equal(manual.sistema, 'Android 14 One UI 6.1', 'una sola línea');
  const e = await leerEntorno({ version: '1', cmPx: 50, calibrada: true, manual }, VENTANA);
  const t = fichaDispositivo(e);
  assert.match(t, /- Modelo \(anotado a mano\): Galaxy Tab A9\+ \(SM-X210\)/);
  assert.match(t, /- Sistema \(anotado a mano\): Android 14 One UI 6\.1/);
  assert.match(t, /- Navegador \(anotado a mano\): Chrome 131/);
  assert.equal(limpiarManual('x'.repeat(200)).length, 80);
  assert.deepEqual(leerManual('{roto'), { modelo: '', sistema: '', navegador: '' });
});
