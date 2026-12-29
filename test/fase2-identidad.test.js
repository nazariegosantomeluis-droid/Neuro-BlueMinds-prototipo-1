// Fase 2 (lote 2.1): el isotipo pasa de la carga a la cabecera y cada sección tiene su color.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { entradaDeMarca } from '../src/diseno/movimiento.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('sin pantalla de carga, sin soporte o con movimiento reducido, la entrada es un dibujo directo', async () => {
  let dibujos = 0;
  const win = { matchMedia: () => ({ matches: false }) };
  await entradaDeMarca(() => dibujos++, { querySelector: () => null }, win);
  await entradaDeMarca(() => dibujos++, { querySelector: () => ({}) }, win); // sin Web Animations
  const doc = { documentElement: { dataset: { movimiento: 'reducido' } }, querySelector: () => ({ animate: () => assert.fail('no se anima') }), createElement: () => assert.fail('no hay velo') };
  await entradaDeMarca(() => dibujos++, doc, win);
  await entradaDeMarca(() => dibujos++, { ...doc, documentElement: { dataset: {} } }, { matchMedia: () => ({ matches: true }) });
  assert.equal(dibujos, 4);
});

// Un documento mínimo con la marca de la carga y, si se pide, la de la esquina.
function escena({ conDestino = true } = {}) {
  const animaciones = [];
  const nodo = (rect) => {
    const n = { style: {}, dataset: {}, getBoundingClientRect: () => rect, setAttribute() {}, append() {}, quitado: 0, remove: () => (n.quitado += 1), ownerDocument: doc };
    n.animate = (cuadros, opciones) => {
      const a = { cuadros, opciones, terminada: false, finished: Promise.resolve(), finish: () => (a.terminada = true) };
      animaciones.push({ n, ...a, a });
      return a;
    };
    return n;
  };
  const doc = { documentElement: { dataset: {} }, body: { append() {} } };
  const marca = nodo({ left: 400, top: 300, width: 440, height: 120 });
  const copia = nodo({});
  copia.querySelector = () => nodo({});
  marca.cloneNode = () => copia;
  const destino = conDestino ? nodo({ left: 1100, top: 26, width: 132, height: 36 }) : null;
  const velo = nodo({});
  doc.createElement = () => velo;
  doc.querySelector = (s) => (s.includes('carga-inicial') ? marca : destino);
  return { doc, copia, velo, destino, animaciones };
}

test('la entrada: el logo de la carga viaja a la esquina, en piezas de 250 a 450 ms, y el velo se quita', async () => {
  const e = escena();
  const escuchas = {};
  const win = { matchMedia: () => ({ matches: false }), addEventListener: (t, f) => (escuchas[t] = f), removeEventListener() {} };
  let dibujado = false;
  await entradaDeMarca(async () => (dibujado = true), e.doc, win);
  assert.ok(dibujado, 'la pantalla se dibuja debajo, antes de animar');
  const viaje = e.animaciones.find((x) => x.n === e.copia);
  assert.match(viaje.cuadros[1].transform, /^translate\(700px, -274px\) scale\(0\.3\)$/, 'llega justo a donde está el logo');
  for (const { opciones: o } of e.animaciones) assert.ok(o.duration >= 150 && o.duration <= 450 && o.iterations === 1, `${o.duration}`);
  assert.ok(Math.max(...e.animaciones.map(({ opciones: o }) => (o.delay ?? 0) + o.duration)) <= 1000, 'menos de un segundo en total');
  assert.equal(e.velo.quitado, 1);
  // Un toque o una tecla la terminan en el acto; el velo no recibe toques.
  assert.equal(typeof escuchas.pointerdown, 'function');
  escuchas.keydown();
  assert.ok(e.animaciones.every((x) => x.a.terminada));
  assert.match(leer('src/diseno/caratula.css'), /\.nb-entrada \{[^}]*pointer-events: none;/);
  assert.match(leer('src/app.js'), /entradaDeMarca\(\(\) => route\(\)\);/);
});

test('si no hay logo a dónde ir, o falla el dibujo, el velo se quita y no tapa nada', async () => {
  const win = { matchMedia: () => ({ matches: false }) };
  const sin = escena({ conDestino: false });
  await entradaDeMarca(() => {}, sin.doc, win);
  assert.equal(sin.velo.quitado, 1);
  const mal = escena();
  await assert.rejects(entradaDeMarca(() => Promise.reject(new Error('x')), mal.doc, win), /x/);
  assert.equal(mal.velo.quitado, 1);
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
