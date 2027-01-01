// Hallazgos en la tableta física (Galaxy Tab A9+, 2026-12-15): DISP-17 a DISP-20.
// DISP-15 está en ficha-dispositivo.test.js y DISP-16 en biblioteca.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cargarCatalogo } from '../src/catalogo.js';
import { renderGaleria } from '../src/paginas.js';
import { actividadesDelCatalogo } from '../src/catalogo-educativo.js';
import { graficasYRedesHTML } from '../src/panel/panel-pantalla.js';

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');
const fetchLocal = async (url) => ({ ok: true, json: async () => JSON.parse(leer(url)) });
const { catalogo, fichas } = await cargarCatalogo(fetchLocal);
const items = [...JSON.parse(leer('items/items.json')).items, ...JSON.parse(leer('items/items-posteriores.json')).items];
const conceptos = JSON.parse(leer('items/conceptos.json')).conceptos;
const prototipos = JSON.parse(leer('config/actividades-prototipo.json'));
const nada = new Proxy(function () {}, {
  get: (_, k) => (k === Symbol.toPrimitive ? () => '' : k === 'querySelectorAll' ? () => [] : k === 'then' || k === Symbol.iterator ? undefined : nada),
  apply: () => nada,
  set: () => true,
});
const fakeApp = () => ({ innerHTML: '', querySelector: () => nada, querySelectorAll: () => [] });
const galeria = (q) => {
  const a = fakeApp();
  renderGaleria(a, { items, fichas, conceptos, catalogo, revision: null, prototipos }, new URLSearchParams(q));
  return a.innerHTML;
};

test('DISP-17: la ayuda tras los botones no se encima dentro de un formulario en rejilla', () => {
  const css = leer('src/diseno/sistema.css');
  assert.match(css, /:is\(\.formulario-motor, \[data-generar\], \.ficha-manual\) > \.acciones \+ \.ayuda \{\s*margin-top: 0;/);
  // DISP-26: la regla general ya tampoco sube la ayuda (su margen negativo era la causa de raíz).
  assert.match(leer('src/styles.css'), /\.acciones \+ \.ayuda \{\s*margin-top: var\(--esp-2\);/);
});

test('DISP-18: cada actividad se ve como adulto y aparte se inicia con un niño (con compuerta)', () => {
  const ids = Object.keys(fichas).sort();
  const lista = actividadesDelCatalogo({ ids, fichas, items, mapa: null, prototipos: prototipos.actividades, variantes: [] });
  for (const a of lista.filter((x) => !x.experimental)) {
    assert.equal(a.accion, 'Ver la actividad', a.id);
    assert.equal(a.enlace, `#galeria?actividad=${a.id}&ver=items`, a.id);
    assert.equal(a.iniciar, `#inicio?ir=nueva-sesion&actividad=${a.id}`, a.id);
  }
  // Los prototipos: se ven en su página; no hay «iniciar con un niño» (siguen cerrados para niños reales).
  for (const id of ['ACT-18', 'ACT-19']) {
    const p = lista.find((x) => x.id === id);
    assert.equal(p.enlace, `#prototipo?actividad=${id}`);
    assert.equal(p.iniciar, null);
  }
  // El inicio acepta la actividad pedida solo si existe y no hay una sesión en curso.
  const app = leer('src/app.js');
  assert.match(app, /if \(pedida && state\.fichas\[pedida\] && !state\.session\) state\.form = \{ \.\.\.state\.form, actividad: pedida \};/);
  // El prototipo: la vista del adulto siempre; «Empezar» pasa por la compuerta al mostrarse y al enviarse.
  const proto = leer('src/biblioteca/prototipo-pantalla.js');
  assert.match(proto, /if \(!gate\.permitido\) return \(app\.innerHTML = cab\(`[^`]*\$\{vistaAdulto\}`\)\);/);
  assert.match(proto, /const bloqueo = ctx\.motivoPantallaNino\?\.\(\) \?\? null;/);
  assert.match(proto, /\$\{bloqueo \? ' disabled aria-describedby="proto-bloqueo"' : ''\}>Empezar<\/button>/);
  assert.match(proto, /if \(ctx\.pantallaNino\?\.\(\)\) return renderPrototipo\(app, ctx\);/);
  assert.match(app, /pantallaNino: pantallaNinoBloqueada \}\);/);
});

test('DISP-18: la causa era que la página volvía arriba después de bajar a los ítems', () => {
  // Ya no se baja a los ítems de la misma página: «Ver la actividad» abre una vista propia.
  assert.doesNotMatch(leer('src/paginas.js'), /if \(params\.get\('ver'\) === 'items'\) app\.querySelector\('\[data-ir="items"\]'\)\?\.scrollIntoView/);
});

test('DISP-19: «Ver la actividad» muestra solo esa actividad, sin el catálogo ni las demás, y con «Volver»', () => {
  const normal = galeria('actividad=ACT-05');
  assert.match(normal, /id="catalogo-titulo"/);
  assert.match(normal, /<legend>Actividades del piloto<\/legend>/);

  const sola = galeria('actividad=ACT-05&ver=items');
  assert.doesNotMatch(sola, /id="catalogo-titulo"/, 'sin el catálogo');
  assert.doesNotMatch(sola, /Actividades del piloto/, 'sin el recuadro de las del piloto');
  assert.doesNotMatch(sola, /En preparación: uso posterior|<legend>En investigación<\/legend>/, 'sin los otros grupos');
  assert.doesNotMatch(sola, /name="actividad" value="ACT-0[^5]/, 'sin chips de otras actividades');
  assert.match(sola, /<input type="hidden" name="actividad" value="ACT-05"><input type="hidden" name="ver" value="items">/);
  assert.match(sola, /<a class="boton" href="#galeria" data-volver-actividades>← Volver a Actividades<\/a>/);
  assert.match(sola, /href="#inicio\?ir=nueva-sesion&amp;actividad=ACT-05" data-iniciar-con-nino>Iniciar con un niño<\/a>/);
  assert.match(sola, /Ítems de ACT-05 · /);
  assert.match(sola, /<legend>Banda<\/legend>/, 'conserva el filtro de banda');
  // Ninguna otra actividad aparece en la página.
  for (const id of Object.keys(fichas).filter((x) => x !== 'ACT-05')) assert.ok(!sola.includes(`Ítems de ${id}`), id);
});

test('DISP-20: gráficas y redes visibles desde el perfil del niño y desde la sesión', () => {
  const perfil = graficasYRedesHTML('DN-01');
  for (const [dato, href] of [['evolucion', '#aprendizaje?nino=DN-01&vista=evolucion'], ['mapa', '#aprendizaje?nino=DN-01&vista=mapa'], ['red', '#modelos?nino=DN-01&ir=red']]) {
    assert.ok(perfil.includes(`href="${href}" data-grafica="${dato}"`), dato);
  }
  assert.doesNotMatch(perfil, /data-grafica="indicadores"/, 'en el panel ya se ven las de los indicadores');
  const sesion = graficasYRedesHTML('DN-01', { enSesion: true });
  assert.match(sesion, /href="#panel\?nino=DN-01" data-grafica="indicadores"/);
  assert.match(sesion, /Exploratoria: no indica causas/);
  const panel = leer('src/panel/panel-pantalla.js');
  assert.match(panel, /\$\{clinico \? graficasYRedesHTML\(nino\.codigo, \{ enSesion: true \}\) : ''\}/);
  // v8: primero cada actividad; «Gráficas y redes» y cómo leerlas van después, siempre a la vista (sin plegar).
  assert.match(panel, /<\/div>\$\{clinico \? graficasYRedesHTML\(nino\.codigo\) : ''\}\$\{COMO_LEER\}/);
  // Fuera del modo de estudio (clinico = !enEstudio()): en el estudio no se muestran, como antes.
  assert.match(leer('src/app.js'), /renderPanel\(raiz, \{ enPanel: Boolean\(delLugar\), state, ensayos: ensayosHistoricos, resumenes: \(\) => resumenes\.rows\(\), clinico: !enEstudio\(\)/);
  assert.match(leer('src/modelos/modelos-pantalla.js'), /if \(ctx\.ir === 'red'\) \(app\.querySelector\('\[data-modelo="red"\]'\) \?\? app\.querySelector\('#mod-global'\)\)\?\.scrollIntoView/);
});

test('Gráficas y redes: cada tesela pone el título arriba y la descripción debajo (lote L1, tableta en vertical)', () => {
  const perfil = graficasYRedesHTML('DN-01');
  assert.equal((perfil.match(/class="nb-tesela nb-tesela-sin-icono"/g) ?? []).length, 3);
  assert.match(perfil, /<strong class="nb-tesela-titulo">Evolución por habilidad<\/strong>/);
  assert.match(leer('src/diseno/sistema.css'), /\.nb-tesela-sin-icono \{\s*grid-template-columns: minmax\(0, 1fr\);/);
});

// Revisión de Josesito (2026-12-20): DISP-26, la ayuda de la ficha de una actividad se encimaba sobre
// «Volver a Actividades» e «Iniciar con un niño». Se corrige en el origen: ninguna regla sube la ayuda.
test('DISP-26: ninguna regla sube la ayuda que va después de los botones', () => {
  for (const ruta of ['src/styles.css', 'src/diseno/sistema.css']) {
    const css = readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/([^{}]*\.acciones\s*\+\s*\.ayuda[^{}]*)\{([^}]*)\}/g)) {
      assert.doesNotMatch(m[2], /margin(-top)?\s*:\s*calc\(-|margin(-top)?\s*:\s*-/, `${ruta}: ${m[1].trim()}`);
    }
  }
});
