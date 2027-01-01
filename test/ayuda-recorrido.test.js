// Rediseño R5: glosario (abreviaturas siempre explicadas) y recorrido guiado del terapeuta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GLOSARIO, ayudaHTML } from '../src/ayuda.js';
import { PASOS_INICIO, pasoHTML, invitacionHTML } from '../src/recorrido.js';
import { navHTML } from '../src/paginas.js';
import { centroHTML } from '../src/inicio-centro.js';
import { buscadorHTML } from '../src/buscador.js';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');
const terminos = GLOSARIO.flatMap(([, t]) => t);

test('el glosario explica las abreviaturas que usa AutiPal, con su nombre completo', () => {
  const claves = terminos.map(([t]) => t).join(' | ');
  for (const sigla of ['TR', 'ms', 'Hz', 'IC 95 %', 'BKT', 'B1, B2, B3', 'V', 'AV', 'PIN', 'n']) assert.ok(terminos.some(([t]) => t === sigla), `falta ${sigla}`);
  // Los doce indicadores del panel (A1 a A12) con su sigla y su nombre.
  for (let k = 1; k <= 12; k++) assert.match(claves, new RegExp(`A${k} · `));
  for (const [t, , texto] of terminos) assert.ok(texto.length > 20, `«${t}» necesita una explicación`);
  assert.ok(terminos.find(([t]) => t === 'B1, B2, B3')[2].includes('no un nivel del niño'));
  assert.match(terminos.find(([t]) => t === 'Anticipada')[2], /menos de 150 ms \(milisegundos\)/);
});

test('la página de ayuda se puede buscar y ofrece repetir el recorrido', () => {
  const html = ayudaHTML();
  assert.match(html, /<input type="search" data-glosario-buscar/);
  assert.match(html, /href="#inicio\?recorrido=1" data-repetir-recorrido/);
  assert.equal((html.match(/<div class="glosario-termino"/g) ?? []).length, terminos.length);
  // La búsqueda ignora acentos: el término se guarda normalizado.
  assert.match(html, /data-termino="[^"]*intervalo de confianza/);
  // v9: se llega desde el buscador, sin escribir, y desde Ajustes, que queda marcado.
  assert.match(buscadorHTML(), /href="#ayuda" data-ayuda-enlace/);
  assert.match(navHTML('ayuda'), /data-ajustes-enlace aria-current="page"/);
});

// v6: tres pasos (eran siete), del contenido a la ayuda.
test('el recorrido: tres pasos que se entienden solos, con el patrón de popover manual', () => {
  assert.deepEqual(PASOS_INICIO.map((p) => p.selector), ['[data-lista-ninos] strong, [data-sin-ninos-inicio] [data-caratula]', '.nav', '[data-buscar-abrir]']);
  // Cada paso señala algo que existe, con niños y sin ellos.
  assert.match(centroHTML({}), /data-sin-ninos-inicio/);
  assert.match(centroHTML({ lista: [{ codigo: 'a', nombre: 'A' }] }), /data-lista-ninos/);
  for (const p of PASOS_INICIO) {
    assert.ok(p.texto.length > 60, p.titulo);
    assert.doesNotMatch(p.texto, /\b(aquí|haz clic|esto)\b/i, 'sin depender de lo que se ve alrededor');
  }
  const html = pasoHTML(PASOS_INICIO[0], 0, 3);
  assert.match(html, /Paso 1 de 3/);
  assert.match(html, /<h2 id="recorrido-titulo">/);
  assert.doesNotMatch(html, /data-recorrido-anterior/, 'el primer paso no tiene «Anterior»');
  assert.match(pasoHTML(PASOS_INICIO[2], 2, 3), />Terminar<\/button>/);
  const js = leer('src/recorrido.js');
  assert.match(js, /pop\.setAttribute\('popover', 'manual'\)/);
  assert.match(js, /pop\.setAttribute\('role', 'dialog'\);\s*pop\.setAttribute\('aria-labelledby', 'recorrido-titulo'\);/);
  assert.match(js, /objetivo\.before\(pop\)/, 'justo antes de lo que explica');
  assert.match(js, /Object\.hasOwn\(HTMLElement\.prototype, 'popover'\)/, 'detecta el soporte del navegador');
  const css = leer('src/diseno/sistema.css');
  assert.match(css, /@supports \(position-area: block-end\) \{\s*\.nb-recorrido\[popover\] \{\s*position-anchor: --recorrido;\s*inset: auto;/);
});

// Decisión R-09 (prueba en tableta del 23 dic, P-01): el recorrido se abre solo la primera vez, sin
// mover el foco; sigue ofreciéndose con la invitación y nunca aparece en la pantalla del niño.
test('el recorrido se abre solo la primera vez, sin mover el foco, y nunca en la pantalla del niño', () => {
  assert.match(centroHTML({}), /data-recorrido-invitacion/);
  assert.match(invitacionHTML(), /data-recorrido-empezar>Empezar el recorrido<\/button><button type="button" data-recorrido-omitir>Ahora no/);
  const app = leer('src/app.js');
  assert.match(app, /alDibujar: \(\) => \{\s*if \(vistaInicio !== 'centro'\) return;[\s\S]{0,160}enlazarRecorrido\(\);/);
  assert.match(leer('src/inicio.js'), /ctx\.alDibujar\?\.\(app\);/, 'también al redibujar desde el propio inicio');
  assert.match(app, /if \(vistaInicio === 'centro' && new URLSearchParams\(query\)\.get\('recorrido'\) === '1'\) \{/);
  assert.match(app, /if \(prefs\.get\('nbm\.recorrido', ''\) === 'visto'\) invitacion\?\.remove\(\);/);
  assert.match(app, /if \(prefs\.get\('nbm\.recorrido', ''\) !== 'visto' && !recorridoAutomatico\?\.abierto\(\) && invitacion\) \{/, 'solo mientras no se haya visto, y uno a la vez');
  assert.match(app, /iniciarRecorrido\(app, \{ alTerminar: visto, enfocar: false \}\)/, 'el automático no mueve el foco');
  const js = leer('src/recorrido.js');
  assert.match(js, /let conFoco = enfocar;/);
  assert.match(js, /if \(conFoco\) pop\.querySelector\('\[data-recorrido-siguiente\]'\)\.focus\(\);/);
  for (const f of ['src/engine/trial.js', 'src/pantalla-nino.js']) {
    try {
      assert.doesNotMatch(leer(f), /recorrido\.js|iniciarRecorrido/, f);
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
    }
  }
});
