// v5, tarea 5: el rediseño «La escuadra» (docs/design/redesign/v5-escuadra.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fijarInstrumento, instrumentoHTML, navHTML } from '../src/paginas.js';
import { cerrarVentanas } from '../src/trazabilidad-pantalla.js';
import { centroHTML } from '../src/inicio-centro.js';
import { catalogoEducativoHTML, actividadesDelCatalogo } from '../src/catalogo-educativo.js';
import { catalogoModelosHTML } from '../src/modelos/modelos-pantalla.js';

const leer = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const css = leer('src/diseno/escuadra.css').replace(/\/\*[\s\S]*?\*\//g, '');

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

test('el marco reúne marca, secciones, enlaces y estado del instrumento, y «Saltar al contenido» sigue primero', () => {
  const h = navHTML('ninos');
  assert.ok(h.indexOf('class="saltar"') < h.indexOf('class="nb-marco"'), 'el enlace de salto va antes del marco');
  for (const parte of ['class="nav"', 'nb-enlaces-cabecera', 'nb-instrumento-estado']) assert.ok(h.indexOf(parte) > h.indexOf('class="nb-marco"'), parte);
  assert.match(h, /data-destino="ninos" aria-current="page"/);
});

test('el centímetro del marco solo se dibuja con una calibración válida', () => {
  fijarInstrumento({ calibrada: false });
  assert.match(instrumentoHTML(), /Sin calibrar/);
  assert.doesNotMatch(instrumentoHTML(), /nb-un-cm|1 cm/, 'sin calibrar no se afirma ninguna medida');
  fijarInstrumento({ calibrada: true });
  assert.match(instrumentoHTML(), /nb-un-cm/);
  assert.match(instrumentoHTML(), /Esta barra mide 1 cm/);
  fijarInstrumento();
  assert.match(instrumentoHTML(), /Sin calibrar/, 'si falta el dato, no se da por calibrada');
  // El dato sale de la misma compuerta que abre la pantalla del niño, no de una regla nueva.
  assert.match(leer('src/app.js'), /const calibrada = aptitudNino\(\)\.calibracion\.estado === 'valida';[\s\S]{0,160}fijarInstrumento\(\{ calibrada, ajustando \}\);/);
});

test('un ajuste de calibración sin guardar no se afirma como 1 cm ni queda en los estímulos al salir', () => {
  fijarInstrumento({ calibrada: true, ajustando: true });
  assert.match(instrumentoHTML(), /Ajuste sin guardar/);
  assert.doesNotMatch(instrumentoHTML(), /nb-un-cm|Esta barra mide/);
  fijarInstrumento({ calibrada: false, ajustando: true });
  assert.match(instrumentoHTML(), /Sin calibrar/);
  fijarInstrumento();
  const app = leer('src/app.js');
  const ruta = app.slice(app.indexOf('function route() {'), app.indexOf("if (ruta === 'familia') {"));
  assert.match(ruta, /if \(ruta !== 'calibracion'\) applyCm\(\);/, 'cada cambio de pantalla vuelve a la calibración guardada');
  assert.ok(ruta.indexOf('applyCm()') < ruta.indexOf('return pedirPin()'), 'antes de cualquier salida');
});

test('las ventanas del adulto se cierran y se vacían al bloquear con el PIN y al cambiar de pantalla', () => {
  const app = leer('src/app.js');
  assert.match(app, /async function pedirPin\(mensaje = ''\) \{\s*cerrarVentanas\(\);/);
  assert.match(app, /function route\(\) \{[\s\S]{0,260}cerrarVentanas\(\);/);
  const ventana = (open) => ({ open, innerHTML: '<p>ensayos</p>', close() { this.open = false; } });
  const ds = [ventana(true), ventana(false)];
  cerrarVentanas({ querySelectorAll: () => ds });
  assert.ok(ds.every((d) => !d.open && d.innerHTML === ''));
});

test('escuadra.css solo compone el espacio del adulto: no toca la pantalla del niño ni los estímulos', () => {
  assert.doesNotMatch(css, /\.(nino|stage|estimulo|opcion|muestra)(?![\w-])/, 'sin selectores de la pantalla del niño');
  assert.doesNotMatch(css, /--(cm|objetivo|opcion|lado)\s*:/, 'lee --cm, nunca lo cambia');
  const hojas = [...leer('index.html').matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(hojas.at(-1), 'src/diseno/escuadra.css', 'va al final, sobre el sistema de diseño');
  assert.match(leer('sw-archivos.json'), /src\/diseno\/escuadra\.css/, 'disponible sin conexión');
});

test('escuadra.css: sin @keyframes ni animaciones infinitas; toda duración entre 150 y 450 ms o de un token', () => {
  assert.doesNotMatch(css, /@keyframes|infinite/);
  for (const [d, n, u] of css.matchAll(/(\d*\.?\d+)(ms|s)\b/g)) {
    const ms = Number(n) * (u === 's' ? 1000 : 1);
    assert.ok(ms === 0 || (ms >= 150 && ms <= 450), d);
  }
  for (const t of css.match(/transition:[^;]+;/g) ?? []) assert.match(t, /var\(--nb-(rapido|medio|lento)\)/, t);
});

test('escuadra.css reutiliza los tokens: los colores escritos solo definen la tinta y la hoja', () => {
  const sueltos = [...css.matchAll(/^\s*(?!--)([\w-]+):[^;]*(#[0-9a-f]{3,8})/gim)].map((m) => m[2].toLowerCase());
  // Blanco, la tinta del destino activo sobre blanco, su icono y el ámbar de aviso sobre tinta.
  assert.deepEqual([...new Set(sueltos)].sort(), ['#0d2a3b', '#16587b', '#ffd98a', '#ffffff']);
});

test('contraste de la tinta: texto y controles cumplen AA', () => {
  const tinta = leer('src/diseno/sistema.css').match(/--nb-tinta: (#[0-9a-f]{6})/)[1];
  const bloque = css.slice(css.indexOf('--texto:'), css.indexOf('--sec-tinta:'));
  const t = Object.fromEntries([...bloque.matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
  for (const n of ['texto', 'titulo', 'suave', 'acento']) {
    assert.ok(contraste(t[n], tinta) >= 4.5, `${n} sobre la tinta`);
    assert.ok(contraste(t[n], t['acento-suave']) >= 4.5, `${n} sobre el fondo de control`);
    assert.ok(contraste(t[n], t.tarjeta) >= 4.5, `${n} sobre la tarjeta`);
  }
  assert.ok(contraste(t['acento-texto'], t.acento) >= 4.5, 'botón principal');
  assert.ok(contraste(t['borde-campo'], tinta) >= 3, 'borde de los campos');
  assert.ok(contraste('#ffd98a', tinta) >= 4.5, 'aviso');
  assert.ok(contraste('#0d2a3b', '#ffffff') >= 4.5, 'destino activo');
});

test('Inicio: lo que hay que hacer va antes que las cifras en el orden de lectura', () => {
  const src = leer('src/inicio-centro.js');
  assert.ok(src.indexOf('class="nb-centro-principal"') < src.indexOf('class="nb-centro-lateral"'));
  assert.equal(typeof centroHTML, 'function');
});

test('catálogos: lo esencial a la vista y el resto en «Ficha completa», sin quitar ningún dato', () => {
  const j = (p) => JSON.parse(leer(p));
  const m = catalogoModelosHTML();
  const fichas = m.split('data-modelo="').slice(1);
  for (const f of fichas) {
    const [vista, resto] = f.split('<details class="nb-ficha-mas">');
    assert.match(vista, /<dt>No puede concluir<\/dt>/, 'el límite del modelo nunca queda plegado');
    assert.match(vista, /No validado con niños/, 'la validación nunca queda plegada');
    for (const c of ['Datos', 'Requisitos', 'Funcionamiento', 'Resultado', 'Implementación']) assert.match(resto, new RegExp(`<dt>${c}</dt>`));
  }
  const fichaDe = { nombre: 'Prueba', version: '0.1.0', bandas: [{ id: 'B1' }], modalidades: ['V'] };
  const h = catalogoEducativoHTML(actividadesDelCatalogo({ ids: ['ACT-02', 'ACT-05'], fichas: { 'ACT-02': fichaDe, 'ACT-05': fichaDe }, mapa: j('config/mapa-habilidades.json') }));
  for (const f of h.split('data-actividad-catalogo="').slice(1)) {
    const [vista, resto] = f.split('<details class="nb-ficha-mas">');
    assert.match(vista, /<dt>Revisión<\/dt>/, 'el estado de revisión nunca queda plegado');
    assert.match(vista, /nb-tono/);
    for (const c of ['Dominio', 'Adaptaciones', 'Materiales', 'Variantes', 'Procedencia']) assert.match(resto, new RegExp(`<dt>${c}</dt>`));
  }
});

test('los rótulos de sección sobre la tinta cumplen AA en claro y oscuro', () => {
  // Misma mezcla que --sec-tinta: 48 % del color de la sección con blanco, en oklab.
  const lin = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const lab = ([r, g, b]) => {
    const [l, m, s] = [0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b, 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b, 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b].map(Math.cbrt);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const y = ([L, a, b]) => {
    const [l, m, s] = [L + 0.3963377774 * a + 0.2158037573 * b, L - 0.1055613458 * a - 0.0638541728 * b, L - 0.0894841775 * a - 1.291485548 * b].map((v) => v ** 3);
    const c = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => Math.min(1, Math.max(0, v)));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  assert.match(css, /--sec-tinta: color-mix\(in oklab, var\(--sec-actual, #84b3ce\) 48%, #ffffff\)/);
  const sistema = leer('src/diseno/sistema.css');
  const tinta = lum(sistema.match(/--nb-tinta: (#[0-9a-f]{6})/)[1]);
  const colores = [...sistema.matchAll(/--sec-\w+: (#[0-9a-f]{6})/g)].map((m) => m[1]);
  assert.ok(colores.length >= 10);
  for (const h of colores) {
    const mezcla = lab(lin(h)).map((v, i) => 0.48 * v + 0.52 * lab([1, 1, 1])[i]);
    assert.ok((y(mezcla) + 0.05) / (tinta + 0.05) >= 4.5, h);
  }
});
