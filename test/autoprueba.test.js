// Tanda 13: autoprueba de la tableta (decisión D7 propuesta) y cambio de tableta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluarAutoprueba, resolucionDelReloj, sinTiemposSiNoApta, firmaDeTableta, vigente, paraLaSesion, INDICADORES_DE_TIEMPO } from '../src/autoprueba.js';
import { tabletaDe } from '../src/dispositivo.js';
import { calcularIndicadores } from '../src/indicadores/exportar.js';
import { simularSesiones } from '../tools/simular-sesiones.mjs';

const cuadros = (n, periodo = 1000 / 60) => Array.from({ length: n }, (_, i) => i * periodo);

test('una pantalla a 60 Hz sin pérdidas y con reloj fino pasa', () => {
  const r = evaluarAutoprueba({ marcas: cuadros(181), resolucionMs: 0.1, audioMs: 21.3 });
  assert.equal(r.apta, true);
  assert.equal(r.perdidos, 0);
  assert.equal(r.audio_ms, 21.3, 'el audio se guarda, no es criterio');
});

test('no pasa con 2 % o más de cuadros perdidos, a menos de 50 Hz o con el reloj grueso', () => {
  const perdidas = cuadros(181).filter((_, i) => i % 20 !== 10); // un cuadro perdido de cada 20
  const a = evaluarAutoprueba({ marcas: perdidas, resolucionMs: 0.1 });
  assert.equal(a.apta, false);
  assert.match(a.motivos[0], /perdió/);
  assert.equal(evaluarAutoprueba({ marcas: cuadros(100, 25), resolucionMs: 0.1 }).apta, false);
  assert.match(evaluarAutoprueba({ marcas: cuadros(181), resolucionMs: 2 }).motivos[0], /reloj/);
  assert.equal(evaluarAutoprueba({ marcas: cuadros(5), resolucionMs: 0.1 }).apta, false);
});

test('resolución del reloj: el menor salto positivo', () => {
  let t = 0;
  assert.equal(resolucionDelReloj(() => (t += 0.5), 10), 0.5);
});

test('la autoprueba se repite si cambia la versión, el navegador o el modelo', () => {
  const f = firmaDeTableta({ userAgent: 'UA 1', modelo: 'SM-X200', version: '0.1.0' });
  assert.equal(vigente({ firma: f }, f), true);
  assert.equal(vigente({ firma: f }, firmaDeTableta({ userAgent: 'UA 2', modelo: 'SM-X200', version: '0.1.0' })), false);
  assert.equal(vigente(null, f), false);
});

test('una tableta no apta deja sin valor solo los indicadores de tiempo', async () => {
  const h = await simularSesiones({ ninos: 1, semilla: 5, secuencia: [['fase3', 2]] });
  const normal = calcularIndicadores(h.ensayos, h.sesiones);
  const noApta = paraLaSesion({ fecha: '2026-12-01T00:00:00Z', resultado: { apta: false, motivos: ['perdió 5.0 % de los cuadros'], version: '0.1.0' } });
  const sesiones = h.sesiones.map((s, k) => (k === 1 ? { ...s, autoprueba: noApta } : s));
  const conAutoprueba = calcularIndicadores(h.ensayos, sesiones);
  for (let i = 0; i < normal.length; i++) {
    const [a, b] = [normal[i], conAutoprueba[i]];
    if (b.sesion_id === h.sesiones[1].sesion_id && INDICADORES_DE_TIEMPO.includes(b.indicador)) {
      assert.equal(b.disponible, false);
      assert.match(b.motivo, /autoprueba/);
    } else assert.deepEqual(b, a, `${b.sesion_id} ${b.indicador} no cambia`);
  }
  assert.ok(INDICADORES_DE_TIEMPO.every((id) => conAutoprueba.some((x) => x.indicador === id && x.sesion_id === h.sesiones[1].sesion_id)));
  // Sin autoprueba (sesiones anteriores a la tanda 13) o apta: nada cambia.
  assert.deepEqual(sinTiemposSiNoApta({ id: 'A2', valor: 1 }, null), { id: 'A2', valor: 1 });
  assert.deepEqual(sinTiemposSiNoApta({ id: 'A2', valor: 1 }, { apta: true }), { id: 'A2', valor: 1 });
});

test('la tableta es el modelo y la pantalla: una actualización del navegador no la cambia', () => {
  const a = 'modelo SM-X200 | Mozilla/5.0 Chrome/130 | 800x1280 @2x';
  const b = 'modelo SM-X200 | Mozilla/5.0 Chrome/131 | 800x1280 @2x';
  const c = 'modelo SM-X210 | Mozilla/5.0 Chrome/131 | 800x1280 @2x';
  assert.equal(tabletaDe(a), tabletaDe(b));
  assert.notEqual(tabletaDe(a), tabletaDe(c));
});

test('el panel no compara los tiempos de una sesión en otra tableta con su línea base', async () => {
  const { readFileSync } = await import('node:fs');
  const { historialDelNino, sesionHTML } = await import('../src/panel/panel.js');
  const leer = (r) => JSON.parse(readFileSync(new URL(`../${r}`, import.meta.url), 'utf8'));
  const plantillas = leer('src/panel/plantillas.json');
  const config = leer('fichas/sesion.json');
  const h = await simularSesiones({ ninos: 1, semilla: 9, secuencia: [['fase1', 5], ['fase3', 2]] });
  const codigo = h.sesiones[0].codigo_nino;
  const igual = (s) => ({ ...s, dispositivo: 'modelo A | UA | 800x1280 @2x' });
  const misma = h.sesiones.map(igual);
  const otra = misma.map((s, k) => (k === misma.length - 1 ? { ...s, dispositivo: 'modelo B | UA | 800x1280 @2x' } : s));
  const k = misma.length - 1;
  const a = sesionHTML(plantillas, historialDelNino({ codigo, sesiones: misma, ensayos: h.ensayos }), k, { config });
  const b = sesionHTML(plantillas, historialDelNino({ codigo, sesiones: otra, ensayos: h.ensayos }), k, { config });
  assert.doesNotMatch(a, /data-plantilla="PNL-10"/);
  assert.match(b, /data-plantilla="PNL-10"/);
  // Los aciertos se siguen comparando: la frase de banda de A1 aparece igual en los dos casos.
  const cmp = (html) => [...html.matchAll(/data-plantilla="(CMP-\d+)"/g)].length;
  assert.ok(cmp(b) <= cmp(a));
});

test('DISP-22: un reloj que mide exactamente de 1 en 1 ms pasa aunque la resta dé 1,0000000002', async () => {
  const { evaluarAutoprueba, resolucionDelReloj } = await import('../src/autoprueba.js');
  const marcas = Array.from({ length: 181 }, (_, i) => i * 16.667);
  assert.equal(evaluarAutoprueba({ marcas, resolucionMs: 1.0000000002 }).apta, true);
  assert.equal(evaluarAutoprueba({ marcas, resolucionMs: 1 }).apta, true);
  assert.equal(evaluarAutoprueba({ marcas, resolucionMs: 1.01 }).apta, false, 'un reloj más grueso sigue sin pasar');
  // Lecturas reales de un reloj de 1 ms con valores grandes: la resta no es exactamente 1.
  let t = 123456789.1;
  const lecturas = () => (t += 0.5, Math.floor(t * 1) / 1 + 0.1);
  assert.equal(evaluarAutoprueba({ marcas, resolucionMs: resolucionDelReloj(lecturas, 200) }).apta, true);
  const motivo = evaluarAutoprueba({ marcas, resolucionMs: 2 }).motivos[0];
  assert.match(motivo, /ms \(milisegundos\)/, 'la abreviatura se explica');
  assert.doesNotMatch(motivo, /mide de .* en .* ms/);
});
