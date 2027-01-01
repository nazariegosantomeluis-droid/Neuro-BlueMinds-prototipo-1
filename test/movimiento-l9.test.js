// Lote L9: transición entre pantallas del adulto, gráficas que se dibujan una vez y relleno de la ruta
// (docs/propuesta/propuesta.md, B.5). Todo respeta el movimiento reducido y nada toca la pantalla del niño.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { debeTransicionar, claveDeGrafica, DURACION_PANTALLA, DURACION_GRAFICA, DURACION } from '../src/diseno/movimiento.js';

// Enlace y documento mínimos.
const enlace = (href, { adulto = true, clase = '', target = '' } = {}) => ({
  getAttribute: (k) => (k === 'href' ? href : null),
  closest: (sel) => (sel === '.adulto' && adulto ? {} : null),
  classList: { contains: (c) => clase.split(' ').includes(c) },
  target,
  hasAttribute: () => false,
});
const doc = ({ reducido = false, vt = true, ids = [] } = {}) => ({
  startViewTransition: vt ? () => ({}) : undefined,
  documentElement: { dataset: reducido ? { movimiento: 'reducido' } : {} },
  getElementById: (id) => (ids.includes(id) ? {} : null),
});

test('hay transición al cambiar de pantalla desde el espacio del adulto', () => {
  assert.equal(debeTransicionar(enlace('#perfil?nino=x'), { hashActual: '#ninos', doc: doc() }), true);
  assert.equal(debeTransicionar(enlace('#panel?nino=x'), { hashActual: '#perfil?nino=y', doc: doc() }), true);
  // v9: desde la hoja del mismo niño se abre un panel; la pantalla no cambia y no hay dos movimientos a la vez.
  for (const a of ['#panel?nino=x', '#aprendizaje?nino=x&vista=mapa', '#perfil?nino=x&vista=historia', '#sesiones?sesion=S-1']) assert.equal(debeTransicionar(enlace(a), { hashActual: '#perfil?nino=x', doc: doc() }), false, a);
  assert.equal(debeTransicionar(enlace('#ajustes?seccion=pin'), { hashActual: '#ajustes', doc: doc() }), false);
  assert.equal(debeTransicionar(enlace('#ajustes'), { hashActual: '#perfil?nino=x', doc: doc() }), true);
});

test('no hay transición entre secciones de una misma pantalla, ni a la misma dirección', () => {
  assert.equal(debeTransicionar(enlace('#aprendizaje?nino=x&vista=plan'), { hashActual: '#aprendizaje?nino=x&vista=mapa', doc: doc() }), false);
  assert.equal(debeTransicionar(enlace('#ninos'), { hashActual: '#ninos', doc: doc() }), false);
});

test('sin transición: movimiento reducido, sin soporte, fuera del adulto, «Saltar al contenido» o anclas de la página', () => {
  assert.equal(debeTransicionar(enlace('#perfil'), { hashActual: '#ninos', doc: doc({ reducido: true }) }), false);
  assert.equal(debeTransicionar(enlace('#perfil'), { hashActual: '#ninos', doc: doc({ vt: false }) }), false);
  assert.equal(debeTransicionar(enlace('#perfil', { adulto: false }), { hashActual: '#ninos', doc: doc() }), false, 'pantalla del niño');
  assert.equal(debeTransicionar(enlace('#contenido', { clase: 'saltar' }), { hashActual: '#ninos', doc: doc() }), false);
  assert.equal(debeTransicionar(enlace('#ap-plan'), { hashActual: '#ninos', doc: doc({ ids: ['ap-plan'] }) }), false);
  assert.equal(debeTransicionar(enlace('https://x.org'), { hashActual: '#ninos', doc: doc() }), false);
  assert.equal(debeTransicionar(null, { hashActual: '#ninos', doc: doc() }), false);
});

test('las duraciones son las aprobadas y caben en el sistema de movimiento', () => {
  assert.equal(DURACION_PANTALLA, 280);
  assert.equal(DURACION_GRAFICA, 400);
  for (const ms of [DURACION_PANTALLA, DURACION_GRAFICA]) assert.ok(ms >= DURACION.rapido && ms <= DURACION.maximo);
});

test('la clave de una gráfica depende de la pantalla y de lo que dibuja, no de los parámetros de la dirección', () => {
  const linea = { closest: () => ({ getAttribute: () => 'PA: sesión 1 0.5; sesión 2 0.6.' }) };
  assert.equal(claveDeGrafica(linea, '#panel?nino=a'), claveDeGrafica(linea, '#panel?nino=a&periodo=5'));
  assert.notEqual(claveDeGrafica(linea, '#panel?nino=a'), claveDeGrafica(linea, '#aprendizaje?nino=a'));
});

test('la gráfica ya no se redibuja en cada visita a la vista del plan; lo hace el módulo de movimiento una sola vez', () => {
  const ap = readFileSync(new URL('../src/inteligencia/aprendizaje-pantalla.js', import.meta.url), 'utf8');
  assert.doesNotMatch(ap, /\bdibujar\(/);
  const mov = readFileSync(new URL('../src/diseno/movimiento.js', import.meta.url), 'utf8');
  assert.match(mov, /yaVistas\.has\(clave\)/);
  assert.match(mov, /movimientoReducido\(linea\.ownerDocument\)/);
  assert.match(mov, /pseudoElement: '::view-transition-new\(root\)'/);
});

test('el módulo de movimiento se instala una vez y la pantalla del niño no lo usa', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.equal((app.match(/instalarMovimiento\(app\)/g) ?? []).length, 1);
  const nino = /<div class="nino">/;
  assert.match(app, nino, 'la pantalla del niño no usa .adulto, así que sus enlaces nunca transicionan');
  assert.doesNotMatch(readFileSync(new URL('../src/diseno/sistema.css', import.meta.url), 'utf8'), /@keyframes/);
});
