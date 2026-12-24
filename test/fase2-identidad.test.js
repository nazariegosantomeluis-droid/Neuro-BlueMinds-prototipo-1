// Fase 2 (lote 2.1): el isotipo pasa de la carga a la cabecera y cada sección tiene su color.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { entradaDeMarca, NOMBRE_ISOTIPO } from '../src/diseno/movimiento.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('sin pantalla de carga, sin soporte o con movimiento reducido, la entrada es un dibujo directo', () => {
  let dibujos = 0;
  entradaDeMarca(() => dibujos++, { querySelector: () => null });
  const img = { style: {} };
  entradaDeMarca(() => dibujos++, { querySelector: () => img }); // sin startViewTransition
  assert.equal(dibujos, 2);
  assert.equal(img.style.viewTransitionName, undefined, 'sin soporte no se nombra nada');
});

test('con soporte, el isotipo de la carga y el de la cabecera comparten nombre de transición', () => {
  const origen = { style: {} };
  const destino = { style: {} };
  let dibujado = false;
  const doc = {
    documentElement: { dataset: {} },
    defaultView: { matchMedia: () => ({ matches: false }) },
    querySelector: (s) => (s.includes('carga-inicial') ? origen : destino),
    startViewTransition: (f) => (f(), { finished: Promise.resolve() }),
  };
  entradaDeMarca(() => (dibujado = true), doc);
  assert.ok(dibujado);
  assert.equal(origen.style.viewTransitionName, NOMBRE_ISOTIPO);
  assert.equal(destino.style.viewTransitionName, NOMBRE_ISOTIPO);
  assert.match(leer('src/app.js'), /entradaDeMarca\(\(\) => route\(\)\);/);
  assert.match(leer('src/diseno/sistema.css'), /::view-transition-group\(autipal-isotipo\) \{\s*animation-duration: 450ms;/);
});

test('cada sección tiene su color solo en iconos y marcas, con contraste documentado', () => {
  const css = leer('src/diseno/sistema.css');
  for (const s of ['inicio', 'ninos', 'nueva-sesion', 'sesiones', 'galeria', 'modelos']) assert.match(css, new RegExp(`\\.nav a\\[data-destino='${s}'\\] \\{ --sec: var\\(--sec-${s}\\); \\}`), s);
  assert.match(css, /\.adulto \.nav a\[data-destino\]::before \{\s*background-color: var\(--sec, currentColor\);/);
  assert.doesNotMatch(css.slice(css.indexOf('lote 2.1, P-02')), /(?<![-\w])color: var\(--sec/, 'el texto no toma el color de la sección');
  assert.match(leer('docs/design/redesign/colores-seccion.md'), /WCAG 1\.4\.11/);
});

// Fase 2 (lote 2.3, P-23): el resumen para la familia se ve como lo verá la familia antes de compartir.
test('la vista previa usa el mismo componente que el espacio de la familia, sin repetir ids', async () => {
  const { paraLaFamiliaHTML, previaFamiliaHTML } = await import('../src/inteligencia/aprendizaje-pantalla.js');
  const html = paraLaFamiliaHTML({ lineas: [{ id: 'participacion', texto: 'Tuvo 3 sesiones.' }], pie: 'Pie.' }, null);
  assert.match(html, /<aside class="nb-previa-familia" aria-labelledby="previa-familia-titulo">/);
  assert.match(html, /data-previa-familia aria-live="polite"><section class="nb-seccion" aria-labelledby="previa-fam-resumen"/);
  assert.doesNotMatch(html, /id="fam-resumen"/, 'no choca con el id del espacio de la familia');
  assert.match(previaFamiliaHTML([], '', 'Pie.'), /Elige al menos una línea o escribe una nota\./);
  assert.match(previaFamiliaHTML([], 'Hola.', 'Pie.'), /<strong>Nota del terapeuta:<\/strong> Hola\./);
  const js = leer('src/inteligencia/aprendizaje-pantalla.js');
  assert.match(js, /form\.addEventListener\('input', actualizarPrevia\);/);
});
