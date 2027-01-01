// v6: el diseño «La lista» (docs/design/redesign/v6-lista.md). Conserva las garantías de v5 (escuadra).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fijarInstrumento, instrumentoHTML, navHTML } from '../src/paginas.js';
import { cerrarVentanas } from '../src/trazabilidad-pantalla.js';
import { centroHTML } from '../src/inicio-centro.js';
import { alEntrarVista, barraGuiaHTML, estadoGuia, pieGuiaHTML } from '../src/sesion-guiada.js';
import { participanteDeSesion } from '../src/sesiones.js';
import { rutaDelNino } from '../src/ruta-nino.js';
import { catalogoEducativoHTML, actividadesDelCatalogo } from '../src/catalogo-educativo.js';
import { catalogoModelosHTML } from '../src/modelos/modelos-pantalla.js';

const leer = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const css = leer('src/diseno/lista.css').replace(/\/\*[\s\S]*?\*\//g, '');

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

test('la barra: marca, dos destinos, el buscador y Ajustes, todo con su nombre; «Saltar al contenido» sigue primero', () => {
  const h = navHTML('inicio');
  assert.ok(h.indexOf('class="saltar"') < h.indexOf('class="nb-barra"'), 'el enlace de salto va antes de la barra');
  for (const t of ['>Niños</a>', '>Actividades</a>', '>Busca o pregunta</span>', '>Ajustes</a>']) assert.ok(h.includes(t), t);
  assert.match(h, /No es una herramienta diagnóstica/, 'el aviso está en todas las pantallas');
  assert.doesNotMatch(h, /nb-marco|nb-instrumento-estado/, 'sin marco lateral');
});

test('el centímetro solo se dibuja con una calibración válida', () => {
  fijarInstrumento({ calibrada: false });
  assert.match(instrumentoHTML(), /Pantalla sin calibrar/);
  assert.doesNotMatch(instrumentoHTML(), /nb-un-cm|1 cm/, 'sin calibrar no se afirma ninguna medida');
  fijarInstrumento({ calibrada: true });
  assert.match(instrumentoHTML(), /nb-un-cm/);
  assert.match(instrumentoHTML(), /Esta barra mide 1 cm/);
  fijarInstrumento();
  assert.match(instrumentoHTML(), /Pantalla sin calibrar/, 'si falta el dato, no se da por calibrada');
  // El dato sale de la misma compuerta que abre la pantalla del niño, no de una regla nueva.
  assert.match(leer('src/app.js'), /const calibrada = aptitudNino\(\)\.calibracion\.estado === 'valida';[\s\S]{0,160}fijarInstrumento\(\{ calibrada, ajustando \}\);/);
});

test('un ajuste de calibración sin guardar no se afirma como 1 cm ni queda en los estímulos al salir', () => {
  fijarInstrumento({ calibrada: true, ajustando: true });
  assert.match(instrumentoHTML(), /Ajuste sin guardar/);
  assert.doesNotMatch(instrumentoHTML(), /nb-un-cm|Esta barra mide/);
  fijarInstrumento({ calibrada: false, ajustando: true });
  assert.match(instrumentoHTML(), /Pantalla sin calibrar/);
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

test('lista.css solo compone el espacio del adulto: no toca la pantalla del niño ni los estímulos', () => {
  assert.doesNotMatch(css, /\.(nino|stage|estimulo|opcion|muestra)(?![\w-])/, 'sin selectores de la pantalla del niño');
  assert.doesNotMatch(css, /--(cm|objetivo|opcion|lado)\s*:/, 'lee --cm, nunca lo cambia');
  const hojas = [...leer('index.html').matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(hojas.slice(-3), ['src/diseno/lista.css', 'src/diseno/caratula.css', 'src/diseno/hoja.css'], 'van al final, sobre el sistema de diseño');
  assert.match(leer('sw-archivos.json'), /src\/diseno\/lista\.css/, 'disponible sin conexión');
});

test('lista.css: sin @keyframes ni animaciones infinitas; toda duración entre 150 y 450 ms o de un token', () => {
  assert.doesNotMatch(css, /@keyframes|infinite/);
  for (const [d, n, u] of css.matchAll(/(\d*\.?\d+)(ms|s)\b/g)) {
    const ms = Number(n) * (u === 's' ? 1000 : 1);
    assert.ok(ms === 0 || (ms >= 150 && ms <= 450), d);
  }
  for (const t of css.match(/transition:[^;]+;/g) ?? []) assert.match(t, /var\(--nb-(rapido|medio|lento)\)/, t);
});

test('lista.css: los colores se definen como tokens, nunca sueltos en una regla', () => {
  const sueltos = [...css.matchAll(/^\s*(?!--)([\w-]+):[^;]*(#[0-9a-f]{3,8})/gim)].map((m) => m[2].toLowerCase());
  assert.deepEqual([...new Set(sueltos)].filter((c) => !['#fff', '#ffffff', '#000', '#000000'].includes(c)), []);
});


test('Inicio: los niños van primero y lo pendiente después, en el orden de lectura', () => {
  const h = centroHTML({ lista: [{ codigo: 'a', nombre: 'A' }], pendientes: [{ titulo: 'T', detalle: 'D', enlace: '#sesiones', accion: 'Ver' }] });
  assert.ok(h.indexOf('data-lista-ninos') > 0 && h.indexOf('data-lista-ninos') < h.indexOf('data-pendientes'));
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

test('sesión directa: desde la página del niño no hay pasos; sin niño elegido, la guía sigue', () => {
  alEntrarVista('centro');
  alEntrarVista('sesion', { directo: true });
  assert.equal(estadoGuia().directo, true);
  assert.equal(barraGuiaHTML(), '');
  assert.equal(pieGuiaHTML(), '');
  alEntrarVista('centro');
  assert.equal(estadoGuia().directo, false, 'al salir se olvida');
  alEntrarVista('sesion');
  assert.match(barraGuiaHTML(), /aria-label="Pasos de la nueva sesión"/);
  // La dirección trae al niño y la app lo elige antes de dibujar.
  assert.match(leer('src/app.js'), /if \(elegido && !state\.session && ninos\.rows\(\)\.some\([^\n]*participante: elegido/, 'solo si está en el padrón');
  assert.match(leer('src/app.js'), /else if \(pedida && !state\.session && [^\n]*participante: '' \};/, 'desde Actividades no se hereda al último niño abierto');
  assert.match(leer('src/app.js'), /querySelector\('\[data-inscribir\]'\)/, '«Agregar niño» llega al formulario');
  const toda = rutaDelNino({ codigo: 'A 1', objetivos: [{ codigo: 'A 1', estado: 'activo', actividades: ['ACT-05'] }] });
  assert.equal(toda.siguiente.href, '#inicio?ir=nueva-sesion&nino=A%201', 'el siguiente paso también lleva al niño');
});

test('la pantalla de la sesión directa conserva la compuerta: el botón sigue apagado con su motivo', () => {
  const js = leer('src/inicio.js');
  assert.match(js, /data-pantalla-nino-bloqueada/);
  assert.match(js, /Calibrar la pantalla/);
  assert.match(leer('src/sesion-guiada.js'), /\[data-pantalla-nino-bloqueada\]'\)\) form\.prepend\(barra\);/, 'bloqueada, el aviso va primero');
  // Solo se ocultan grupos que no aplican; «Empezar» y la compuerta están en el grupo «empezar».
  assert.match(leer('src/sesion-guiada.js'), /\['nino', 'empezar'\]\.includes\(g\.dataset\.guia\)/);
});

test('una sesión del niño de demostración se lista con su nombre y conserva la etiqueta de ficticio', () => {
  const sesion = { sesion_id: 'DN-01', codigo_nino: 'demo-nino' };
  assert.equal(participanteDeSesion(sesion), 'niño de demostración (ficticio)');
  assert.doesNotMatch(participanteDeSesion(sesion, [{ codigo: 'demo-nino', icono: 'estrella', color: 'verde' }]), /demo-nino/);
  assert.match(leer('src/sesiones.js'), /'demo-nino': 'Niño de demostración'/);
});

test('desde la página del niño se llega a una sesión concreta, ya abierta', () => {
  assert.match(leer('src/perfil-nino.js'), /const enlaceSesion = \(id\) => `#sesiones\?sesion=\$\{encodeURIComponent\(id\)\}`;/);
  assert.match(leer('src/app.js'), /renderSesiones\(app, \{ pedida: params\.get\('sesion'\)/);
  assert.match(leer('src/sesiones.js'), /x\.dataset\.sesion === ctx\.pedida/, 'se compara, no se arma un selector con texto de la dirección');
});

test('las series de las gráficas se distinguen del fondo (3:1) en claro y oscuro', () => {
  const [claro, oscuro] = [...css.matchAll(/--serie-1: (#[0-9a-f]{6});\s*--serie-2: (#[0-9a-f]{6});\s*--serie-3: (#[0-9a-f]{6});/g)].map((m) => m.slice(1, 4));
  const fondos = [...leer('src/styles.css').matchAll(/--tarjeta: (#[0-9a-f]{3,6});/g)].map((m) => (m[1].length === 4 ? '#' + [...m[1].slice(1)].map((c) => c + c).join('') : m[1]));
  for (const c of claro) assert.ok(contraste(c, '#ffffff') >= 3, `${c} claro`);
  const noche = fondos.find((f) => lum(f) < 0.05);
  assert.ok(noche);
  for (const c of oscuro) assert.ok(contraste(c, noche) >= 3, `${c} sobre ${noche}`);
});

test('ningún botón queda vacío: solo se oculta el icono de los que llevan su nombre escrito', () => {
  const regla = css.match(/([^{}]*button[^{}]*> svg[^{}]*)\{\s*display: none;/)[1];
  assert.match(regla, /:not\(\[aria-label\]\)/);
  // Las ventanas se cierran con la palabra, no con una equis.
  for (const f of ['src/trazabilidad-pantalla.js', 'src/buscador.js', 'src/inteligencia/mapa-pantalla.js']) assert.match(leer(f), /aria-label="Cerrar[^"]*">Cerrar<\/button>/, f);
});

test('«Tamaño del texto» de Ajustes agranda también esta hoja', () => {
  assert.match(css, /html\[data-texto='grande'\] \{\s*--escala: 1\.125;/);
  assert.match(css, /html\[data-texto='muy-grande'\] \{\s*--escala: 1\.25;/);
  assert.doesNotMatch(css, /font-size: [\d.]+rem;/, 'todo tamaño se multiplica por --escala');
});
