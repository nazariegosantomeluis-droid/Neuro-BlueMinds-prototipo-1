// Rediseño R1 y R2 (revisión de Josesito y Luis, 20 de diciembre de 2026): espacios separados del
// terapeuta y de la familia, y el Inicio dividido en «Inicio» y «Nueva sesión».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { marcaHTML, navHTML } from '../src/paginas.js';
import { familiaHTML, cifrasFamiliaHTML, graficaMinutosHTML } from '../src/familia-pantalla.js';
import { PERFILES, participacion } from '../src/perfiles.js';
import { centroHTML } from '../src/inicio-centro.js';
import { cabeceraNinoHTML } from '../src/perfil-nino.js';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');

test('cada espacio se nombra con icono y texto en la cabecera (no solo con color)', () => {
  assert.match(navHTML('inicio'), /data-espacio-etiqueta="terapeuta"><svg[^>]*aria-hidden="true"[\s\S]*?<span>Espacio del terapeuta<\/span>/);
  assert.match(marcaHTML({ espacio: 'familia' }), /<span>Espacio de la familia<\/span>/);
  assert.doesNotMatch(marcaHTML(), /data-espacio-etiqueta/, 'la entrada (antes del PIN) no es de ningún espacio');
  assert.doesNotMatch(marcaHTML({ espacio: 'otro' }), /data-espacio-etiqueta/);
});

test('la entrada presenta dos tarjetas con lo que ve cada espacio', () => {
  assert.match(PERFILES.terapeuta.descripcion, /sesiones/);
  assert.match(PERFILES.familia.descripcion, /lo que el terapeuta le comparte/);
  const js = leer('src/bloqueo.js');
  assert.match(js, /class="nb-perfil" data-espacio="\$\{id\}"><input type="radio" name="perfil"/);
  assert.match(js, /<span class="nb-perfil-desc">\$\{esc\(p\.descripcion\)\}<\/span>/);
  // La marca del elegido es una forma (círculo con palomita), además del color.
  assert.match(leer('src/diseno/sistema.css'), /\.nb-perfil:has\(input:checked\) \.nb-perfil-marca::after \{/);
});

const sesiones = [
  { sesion_id: 's1', codigo_nino: 'A-07', inicio: '2026-12-01T10:00:00Z', duracion_uso_ms: 600000, ensayos: 30 },
  { sesion_id: 's2', codigo_nino: 'B-02', inicio: '2026-12-02T10:00:00Z', duracion_uso_ms: 300000, ensayos: 10 },
  { sesion_id: 's3', codigo_nino: 'A-07', inicio: '2026-12-05T10:00:00Z', duracion_uso_ms: 240000, ensayos: 12, terminada_antes: 'true' },
];

test('espacio de la familia: su propia identidad, sin la barra ni nada del terapeuta', () => {
  const html = familiaHTML({ persona: { rol: 'familia', codigo: 'A-07' }, nino: { codigo: 'A-07' }, sesiones });
  assert.match(html, /<span>Espacio de la familia<\/span>/);
  assert.doesNotMatch(html, /<nav class="nav"/, 'sin la navegación del terapeuta');
  assert.doesNotMatch(html, /Espacio del terapeuta|Nueva sesión|Modelos|Modo experto/);
  assert.doesNotMatch(html, /B-02/, 'nunca otro niño');
  assert.match(html, /class="fam-portada"/);
  // La tabla completa queda en un acordeón; la lectura, también.
  assert.match(html, /<details class="nb-acordeon fam-acordeon" data-familia-tabla><summary>Ver todas las sesiones \(2\)<\/summary>/);
  assert.match(html, /data-familia-lectura><summary>Cómo prefieres leer<\/summary>/);
});

test('cifras y gráfica de la familia: solo hechos registrados, con su número escrito', () => {
  const filas = participacion(sesiones, 'A-07');
  const cifras = cifrasFamiliaHTML(filas);
  assert.match(cifras, />2<\/span><span class="fam-cifra-rotulo">sesiones registradas/);
  assert.match(cifras, />14 min<\/span>/);
  const g = graficaMinutosHTML(filas);
  assert.match(g, /role="img" aria-label="Minutos de las últimas 2 sesiones: entre 4 y 10 minutos\."/);
  // Cada barra lleva su número: no hace falta distinguir colores.
  assert.equal((g.match(/class="fam-barra-num"/g) ?? []).length, 2);
  assert.match(g, /Más minutos no quiere decir que fuera mejor/);
  assert.doesNotMatch(cifras + g, /precisi|acierto|recomend|modelo|percentil|promedio de otros/i);
  assert.equal(graficaMinutosHTML(filas.slice(0, 1)), '', 'con una sola sesión no hay gráfica');
});

test('el espacio de la familia tiene su paleta propia, solo dentro de .familia', () => {
  const css = leer('src/diseno/sistema.css');
  assert.match(css, /\.adulto\.familia \{\s*--acento: var\(--fam-acento\);\s*--acento-suave: var\(--fam-suave\);/);
  assert.match(css, /:root:has\(\.adulto\.familia\) body \{\s*background: var\(--fam-fondo\);/);
  // La pantalla del niño no toma ningún color de los espacios.
  assert.doesNotMatch(css, /^\.(nino|stage)\b[^{]*\{[^}]*--fam-/m);
});

test('Inicio y Nueva sesión son dos vistas: la barra marca la que está abierta', () => {
  const js = leer('src/inicio.js');
  assert.match(js, /const vista = ctx\.vista === 'sesion' \? 'sesion' : 'centro';/);
  assert.match(js, /navHTML\(enSesion \? 'nueva-sesion' : 'inicio',/);
  assert.match(js, /data-ir="nueva-sesion" aria-labelledby="nueva-sesion-titulo"\$\{enSesion \? '' : ' hidden'\}/);
  assert.match(navHTML('nueva-sesion'), /data-destino="inicio" aria-current="page">Niños/, 'v6: la sesión pertenece al niño');
  const app = leer('src/app.js');
  assert.match(app, /vistaInicio = irInicio === 'nueva-sesion' \? 'sesion' : 'centro';/);
  // Desde el plan de aprendizaje, «Preparar» abre directamente la vista de la sesión.
  assert.equal((app.match(/location\.hash = '#inicio\?ir=nueva-sesion'/g) ?? []).length, 2);
});

test('al abrir están los niños y cada uno lleva a su página, donde se empieza la sesión', () => {
  const html = centroHTML({ lista: [{ codigo: 'A-07', nombre: 'Gato azul', edad: '6 años', ultima: '2026-11-12T10:00:00Z' }] });
  assert.match(html, /<h1 class=\"visualmente-oculto\">Niños<\/h1>/);
  assert.match(html, /data-lista-ninos data-cuantos="1"><li data-destacado><a class="nb-nino-campo" href="#perfil\?nino=A-07" data-fila-nino="A-07"/);
  const pagina = cabeceraNinoHTML({ codigo: 'A-07', etiqueta: 'Gato azul' });
  assert.match(pagina, /<a class="boton primario" href="#inicio\?ir=nueva-sesion&amp;nino=A-07" data-empezar-nino>Preparar la sesión<\/a>/);
  assert.equal((pagina.match(/primario/g) ?? []).length, 1, 'un solo botón principal');
  // Sin poder empezar, no hay botón: hay un motivo.
  const sin = cabeceraNinoHTML({ codigo: 'A-07', etiqueta: 'Gato azul', empezar: null, motivo: 'Consentimiento suspendido.' });
  assert.doesNotMatch(sin, /data-empezar-nino/);
  assert.match(sin, /data-sin-empezar>Consentimiento suspendido\./);
});

test('la ruta del niño no aprieta los nombres de los pasos (se desplaza si no caben)', () => {
  const css = leer('src/diseno/sistema.css');
  assert.match(css, /\.nb-ruta \{[^}]*grid-auto-columns: minmax\(4\.5rem, 1fr\);[^}]*overflow-x: auto;/);
});

test('acordeón: se despliega con transición solo si no se pidió reducir el movimiento', () => {
  const css = leer('src/diseno/sistema.css');
  assert.match(css, /\.nb-acordeon::details-content \{\s*interpolate-size: allow-keywords;/);
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\) \{\s*\.nb-acordeon::details-content \{\s*transition: block-size var\(--nb-medio\)/);
  // Y el ajuste propio lo apaga (regla general con !important de sistema.css).
  assert.match(css, /:root\[data-movimiento='reducido'\] \*,[\s\S]*?transition: none !important;/);
});
