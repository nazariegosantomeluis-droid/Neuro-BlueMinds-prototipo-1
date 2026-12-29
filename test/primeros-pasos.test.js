// Fase 1 (lote 1.1, TAB-01): primeros pasos en el Inicio y niño ficticio con un toque desde Niños.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { primerosPasosDe, primerosPasosHTML, centroHTML } from '../src/inicio-centro.js';
import { renderNinos, COMO_FUNCIONA, pruebaHTML } from '../src/ninos-pantalla.js';
import { createLog } from '../src/engine/logger.js';
import { NINO_KEY, NINO_COLUMNS, NINO_DEMO, crearNino } from '../src/ninos.js';

const memoryStorage = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)) };
};
const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('primeros pasos: tres pasos que se marcan solos; el primero pendiente es el siguiente', () => {
  const nada = primerosPasosDe({});
  assert.deepEqual(nada.map((p) => p.id), ['nino', 'plan', 'calibrar']);
  assert.deepEqual(nada.map((p) => p.estado), ['actual', 'pendiente', 'pendiente']);
  assert.equal(nada[1].accion, null, 'sin niño no hay plan que abrir');
  const conNino = primerosPasosDe({ conNino: true, planHref: '#aprendizaje?nino=demo-nino&vista=plan' });
  assert.deepEqual(conNino.map((p) => p.estado), ['hecho', 'actual', 'pendiente']);
  assert.equal(conNino[1].accion.href, '#aprendizaje?nino=demo-nino&vista=plan');
  assert.equal(primerosPasosHTML({ conNino: true, conPlan: true, calibrada: true }), '', 'desaparece al terminar');
});

test('primeros pasos: el estado no depende solo del color y los botones miden 44 px', () => {
  const html = primerosPasosHTML({ conNino: true });
  assert.match(html, /aria-current="step"/);
  assert.match(html, /data-tono="ok">Hecho</);
  assert.match(html, /1 de 3 hechos/);
  assert.match(leer('src/diseno/sistema.css'), /\.nb-primeros-lista :is\(a\.boton, button\) \{\s*min-height: 44px;/);
});

test('primeros pasos: revisión carga un escenario, demostración crea el niño, el clínico inscribe y el estudio no los muestra', () => {
  assert.match(primerosPasosHTML({ entorno: 'revision' }), /data-primeros-nino>Cargar y abrir su perfil/);
  assert.match(primerosPasosHTML({}), /data-primeros-nino>Crear y abrir su perfil/);
  assert.match(primerosPasosHTML({ clinico: true }), /href="#ninos">Ir a Niños/);
  assert.deepEqual(primerosPasosDe({ estudio: true }), []);
  assert.doesNotMatch(centroHTML({ primeros: { estudio: true } }), /data-primeros-pasos/);
  // v6: sin niños se ve la bienvenida, con el mismo botón; con el primero en la lista, los pasos que faltan.
  assert.match(centroHTML({ primeros: {} }), /data-sin-ninos-inicio[\s\S]*class="primario" data-primeros-nino>Probar con un niño de ejemplo/);
  assert.doesNotMatch(centroHTML({ primeros: { clinico: true } }), /data-primeros-nino/, 'en el modo clínico no se ofrece un niño ficticio');
  assert.doesNotMatch(centroHTML({ primeros: { estudio: true } }), /data-primeros-nino/);
  const lista = [{ codigo: 'demo-nino', nombre: 'Estrella verde', ejemplo: true }];
  assert.match(centroHTML({ lista, primeros: { conNino: true } }), /data-primeros-pasos/);
  assert.match(centroHTML({ lista, primeros: { conNino: true } }), /data-primer-paso="calibrar"/);
});

test('app.js: el niño ficticio nunca se crea en el modo de estudio y abre el perfil', () => {
  const app = leer('src/app.js');
  assert.match(app, /async function crearNinoDePrueba\(\) \{\s*if \(enEstudio\(\)\) throw new Error/);
  assert.match(app, /if \(enRevision\(\)\) \{[\s\S]*?await cargarEscenarioFicticio\(primero\.id\);/);
  assert.match(app, /location\.hash = `#perfil\?nino=\$\{encodeURIComponent\(NINO_DEMO\)\}`;/);
  assert.match(app, /renderNinos\(app, \{[^}]*crearPrueba: crearNinoDePrueba \}\)/);
});

const pantalla = () => ({ innerHTML: '', querySelector: () => ({}), querySelectorAll: () => [] });

test('Niños vacío: explica cómo funciona y ofrece el niño ficticio con un toque (fuera del modo clínico)', () => {
  const app = pantalla();
  renderNinos(app, { ninos: createLog(memoryStorage(), { key: NINO_KEY, columns: NINO_COLUMNS }) });
  assert.match(app.innerHTML, /data-como-funciona open>/);
  for (const t of COMO_FUNCIONA) assert.ok(app.innerHTML.includes(t.replaceAll('«', '&laquo;').replaceAll('»', '&raquo;')) || app.innerHTML.includes(t), t);
  assert.match(app.innerHTML, /data-crear-prueba>Crear el niño de demostración y abrir su perfil/);
  assert.doesNotMatch(app.innerHTML, /crea el niño de demostración en el inicio/);
  const rev = pantalla();
  renderNinos(rev, { ninos: createLog(memoryStorage(), { key: NINO_KEY, columns: NINO_COLUMNS }), revision: true });
  assert.match(rev.innerHTML, /data-crear-prueba>Cargar un escenario ficticio y abrir su perfil/);
});

test('Niños: en el modo clínico y en el de estudio no aparece el niño ficticio', () => {
  const clinico = pantalla();
  renderNinos(clinico, { ninos: createLog(memoryStorage(), { key: NINO_KEY, columns: NINO_COLUMNS }), clinico: true });
  assert.doesNotMatch(clinico.innerHTML, /data-crear-prueba/);
  const estudio = pantalla();
  renderNinos(estudio, { ninos: createLog(memoryStorage(), { key: NINO_KEY, columns: NINO_COLUMNS }), estudio: { numero: 3 } });
  assert.doesNotMatch(estudio.innerHTML, /data-crear-prueba/);
});

test('Niños con el niño de demostración: se abre su perfil en vez de crearlo otra vez', () => {
  const padron = createLog(memoryStorage(), { key: NINO_KEY, columns: NINO_COLUMNS });
  padron.add({ ...crearNino({ edad_meses: 70 }, []), codigo: NINO_DEMO });
  const app = pantalla();
  renderNinos(app, { ninos: padron });
  assert.match(app.innerHTML, /data-abrir-prueba>Abrir el perfil del niño ficticio/);
  assert.doesNotMatch(app.innerHTML, /data-crear-prueba/);
  assert.match(pruebaHTML({ hayDemo: true }), /href="#aprendizaje\?nino=demo-nino"/);
});
