// Movimiento reducido y cifras sin animar (etapa 3, lote L1; docs/propuesta/propuesta.md, C.1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { contar, aplicarPreferencia, movimientoReducido } from '../src/diseno/movimiento.js';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');

test('el ajuste propio «Reducir movimiento» apaga transiciones, animaciones y transiciones entre vistas', () => {
  const css = leer('src/diseno/sistema.css');
  const regla = css.match(/:root\[data-movimiento='reducido'\] \*,[\s\S]*?\{([\s\S]*?)\}/);
  assert.ok(regla, 'falta la regla general del ajuste');
  assert.match(regla[1], /transition: none !important;/);
  assert.match(regla[1], /animation: none !important;/);
  assert.match(regla[1], /scroll-behavior: auto !important;/);
  assert.match(css, /:root\[data-movimiento='reducido'\]::view-transition-group\(\*\)/);
  // Y la preferencia del sistema operativo sigue apagándolo todo.
  assert.match(leer('src/styles.css'), /@media \(prefers-reduced-motion: reduce\) \{\s*\*,\s*\*::before,\s*\*::after \{\s*transition: none !important;\s*animation: none !important;/);
});

test('el ajuste se aplica y se reconoce en el documento', () => {
  const doc = { documentElement: { dataset: {} } };
  aplicarPreferencia('reducido', doc);
  assert.equal(movimientoReducido(doc, { matchMedia: () => ({ matches: false }) }), true);
  aplicarPreferencia('', doc);
  assert.equal(movimientoReducido(doc, { matchMedia: () => ({ matches: false }) }), false);
  assert.equal(movimientoReducido(doc, { matchMedia: () => ({ matches: true }) }), true);
});

test('las cifras se muestran con su valor final, sin contar desde cero (E2-05)', () => {
  const antes = globalThis.requestAnimationFrame;
  let pedidas = 0;
  globalThis.requestAnimationFrame = () => { pedidas += 1; };
  try {
    const el = { textContent: '' };
    contar(el, 0.734, { decimales: 2, sufijo: ' %' });
    assert.equal(el.textContent, '0.73 %');
    assert.equal(pedidas, 0, 'no debe pedir cuadros de animación');
  } finally {
    globalThis.requestAnimationFrame = antes;
  }
});

test('ninguna hoja de estilo anima en bucle (sin destellos ni movimiento continuo)', () => {
  const hojas = ['src/styles.css', 'src/actividades.css', 'src/referencia.css', 'src/diseno/sistema.css', 'src/ninos.css', 'src/revision.css', 'src/inteligencia/aprendizaje.css'];
  for (const h of hojas) assert.doesNotMatch(leer(h), /\binfinite\b/, h);
  // Ni en las hojas que se agreguen después.
  const todas = readdirSync(new URL('../src/', import.meta.url), { recursive: true }).filter((f) => String(f).endsWith('.css'));
  for (const h of todas) assert.doesNotMatch(leer(`src/${h}`), /\binfinite\b/, h);
});
