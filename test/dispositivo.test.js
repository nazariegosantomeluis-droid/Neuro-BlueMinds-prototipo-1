// Revisión integral, TIE-04: Chrome para Android ya no trae el modelo en navigator.userAgent; se pide
// a navigator.userAgentData (getHighEntropyValues) y se registra en cada sesión y ensayo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describirDispositivo, modeloDelDispositivo } from '../src/dispositivo.js';

test('la descripción empieza con el modelo cuando se conoce', () => {
  assert.equal(describirDispositivo({ modelo: 'SM-X200', ua: 'Mozilla/5.0 (Linux; Android 10; K)', ancho: 1200, alto: 1920, escala: 1.5 }), 'modelo SM-X200 | Mozilla/5.0 (Linux; Android 10; K) | 1200x1920 @1.5x');
  assert.equal(describirDispositivo({ modelo: '', ua: 'UA', ancho: 800, alto: 1280, escala: 2 }), 'modelo desconocido | UA | 800x1280 @2x');
});

test('modeloDelDispositivo usa userAgentData y no falla sin él', async () => {
  assert.equal(await modeloDelDispositivo({ userAgentData: { getHighEntropyValues: async (k) => (k.includes('model') ? { model: 'Lenovo TB-X606F' } : {}) } }), 'Lenovo TB-X606F');
  assert.equal(await modeloDelDispositivo({}), '');
  assert.equal(await modeloDelDispositivo({ userAgentData: { getHighEntropyValues: async () => { throw new Error('no'); } } }), '');
});

test('app.js registra el dispositivo con el modelo', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /const dispositivo = \(\) => describirDispositivo\(\{ modelo: state\.modelo, ua: navigator\.userAgent/);
  assert.match(app, /state\.modelo = await modeloDelDispositivo\(navigator\);/);
});
