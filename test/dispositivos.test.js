// Fase 4 (pruebas en dispositivos): las correcciones de interfaz quedan fijas y los tamaños de los
// estímulos de la pantalla del niño no cambian. docs/testing/physical-devices/issues.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OPCION_MIN_CM, LUGAR_MIN_CM } from '../src/ajuste-pantalla.js';
import { pendientesDe } from '../src/inicio-centro.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const regla = (css, selector) => {
  const i = css.indexOf(`${selector} {`);
  assert.ok(i >= 0, selector);
  return css.slice(i, css.indexOf('}', i));
};

test('DISP-04: la navegación y los enlaces sueltos tienen 44 px de zona de toque', () => {
  const estilos = leer('src/styles.css');
  assert.match(estilos, /--toque: 2\.75rem;/);
  // La última regla «.nav a» (barra superior) ya no baja a 2,5 rem.
  const ultima = estilos.slice(estilos.lastIndexOf('\n.nav a {'));
  assert.match(ultima.slice(0, ultima.indexOf('}')), /min-height: var\(--toque\);/);
  assert.match(regla(leer('src/diseno/sistema.css'), '.adulto a.nb-enlace'), /min-height: var\(--toque\)/);
  // v6: los enlaces sueltos del inicio y de Actividades son filas completas de 60 px.
  assert.match(leer('src/paginas.js'), /<a class="nb-fila" href="#biblioteca">/);
  const lista = leer('src/diseno/lista.css');
  assert.match(lista, /--fila: 3\.5rem;/);
  assert.match(regla(lista, '.nb-fila'), /min-height: var\(--fila\)/);
  assert.match(leer('src/app.js'), /<a class="nb-enlace" href="#sesiones">Ver sesión por sesión<\/a>/);
});

test('DISP-05: pastillas y etiquetas de casillas y radios con 44 px de alto', () => {
  assert.match(leer('src/styles.css'), /\.adulto \.chip span \{\s*min-height: var\(--toque\);/);
  assert.match(regla(leer('src/diseno/sistema.css'), ".adulto label:has(> input[type='radio'], > input[type='checkbox'])"), /min-height: var\(--toque\)/);
  assert.doesNotMatch(leer('src/styles.css'), /\.adulto \.chip span \{\s*min-height: 2\.5rem/);
});

test('DISP-02: los campos de los filtros tienen 16 px (Safari no amplía la página al tocarlos)', () => {
  const css = leer('src/diseno/sistema.css');
  assert.match(css, /\.nb-filtros :is\(input, select\),\s*\.adulto \.nino-tabla select \{\s*font-size: 1rem;/);
});

test('DISP-03: cada nodo del mapa tiene una zona de toque invisible; el dibujo no cambia', () => {
  const m = leer('src/inteligencia/mapa-pantalla.js');
  assert.match(m, /<circle class="zona-toque" r="22"\/><circle r="7"\/>/);
  assert.match(m, /<circle class="zona-toque" r="24"\/><g class="glifo">/);
  const css = regla(leer('src/inteligencia/aprendizaje.css'), '.aprendizaje :is(.nodo, .nodo-dominio) circle.zona-toque');
  assert.match(css, /fill: transparent;/);
  assert.match(css, /stroke: none;/);
});

test('DISP-07: sin calibrar, el inicio lo avisa con claridad y lo pone como pendiente para atender', () => {
  assert.match(leer('src/inicio.js'), /<strong>Pantalla sin calibrar\.<\/strong>[^']*hace falta antes de medir/);
  const p = pendientesDe({ calibrada: false }).find((x) => x.titulo === 'Pantalla sin calibrar');
  assert.equal(p.tono, 'atencion');
  assert.equal(p.enlace, '#calibracion');
});

test('preservación: la fase 4 no cambia los tamaños de los estímulos ni la estimación sin calibrar', () => {
  assert.equal(OPCION_MIN_CM, 2);
  assert.equal(LUGAR_MIN_CM, 1);
  assert.match(leer('src/referencia.css'), /--objetivo: calc\(var\(--cm\) \* 2\.5\);/);
  assert.match(leer('src/referencia.css'), /--columnas: 4;\s*--filas: 3;/);
  // La estimación sin calibrar sigue suponiendo una tableta de 10 pulgadas (no se tocó).
  assert.ok(leer('src/app.js').includes("matchMedia('(pointer: coarse)').matches ? Math.hypot(screen.width, screen.height) / (10 * 2.54) : 96 / 2.54"));
});

test('DISP-11: al saltar a una sección, la barra fija de arriba no tapa el título', () => {
  const css = leer('src/diseno/sistema.css');
  assert.match(css, /\.adulto :is\(\[data-ir\], \.nb-ajustes section\[id\]\) \{\s*scroll-margin-top: calc\(var\(--toque\) \+ var\(--esp-6\)\);/);
  // v9: lo mismo para las cinco partes de la página del niño. La barra mide 5.5rem; la tira vertical, 3.25rem.
  const hoja = leer('src/diseno/hoja.css');
  const margenes = [...hoja.matchAll(/\.adulto \.nb-parte \{[^}]*scroll-margin-top: ([\d.]+)rem/g)].map((m) => Number(m[1]));
  assert.equal(margenes.length, 2);
  assert.ok(margenes[0] > 5.5 && margenes[1] > 3.25, margenes.join());
});

test('DISP-12: el salto a una sección del inicio se hace después de subir la página, no antes', () => {
  const app = leer('src/app.js');
  const subir = app.indexOf('    scrollTo(0, 0);\n    if (rutaAnterior !== null');
  assert.ok(subir > 0);
  assert.ok(app.indexOf('  irA(irInicio);') > subir, 'irA va después de scrollTo(0, 0)');
  assert.ok(!/irA\(new URLSearchParams\(query\)\.get\('ir'\)\);\n  \}\n  scrollTo\(0, 0\);/.test(app));
});

test('DISP-14: la barra lleva pocos destinos y lo secundario sigue a un toque de donde se usa', () => {
  assert.match(leer('src/diseno/sistema.css'), /@media \(min-width: 40\.01rem\) and \(max-width: 60rem\) \{\s*\.adulto \.nav a\[data-nav='secundaria'\]:not\(\[aria-current='page'\]\) \{\s*display: none;/);
  // v6: Modelos ya no está en la barra; se abre desde Ajustes y desde la página del niño. Biblioteca, desde Actividades.
  assert.match(leer('src/personas-pantalla.js'), /titulo: 'Modelos y cálculos',[^}]*href: '#modelos'/);
  assert.match(leer('src/perfil-nino.js'), /id: 'modelos'/);
  assert.match(leer('src/paginas.js'), /href="#biblioteca"/);
});
