// Lote L5 y v9: la página del niño es una hoja con cinco partes; cada sección se abre desde una sola de ellas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PARTES_NINO, partesDisponibles, ubicacionEnPerfil, cabeceraNinoHTML, cabeceraPanelHTML, seccionDe, rutaVistaHTML, consentimientoVistaHTML } from '../src/perfil-nino.js';
import { rutaDelNino } from '../src/ruta-nino.js';
import { rutaPermitida } from '../src/perfiles.js';
import { VISTAS } from '../src/inteligencia/aprendizaje-pantalla.js';
import { filaHTML } from '../src/ninos-pantalla.js';
import { navHTML } from '../src/paginas.js';

const ruta = (extra = {}) => rutaDelNino({ codigo: 'NB-007', objetivos: [{ codigo: 'NB-007', estado: 'activo', actividades: [] }], sesiones: [{ codigo_nino: 'NB-007', registros_completos: 'false' }], ...extra });

test('v9: cinco partes, siempre en el mismo orden y todas a la vista', () => {
  assert.deepEqual(PARTES_NINO.map((p) => p.nombre), ['Resumen', 'Plan', 'Avance', 'Familia', 'Su ficha']);
  const html = cabeceraNinoHTML({ codigo: 'NB-007', etiqueta: 'Gato azul' });
  assert.deepEqual([...html.matchAll(/data-ir-parte="(\w+)"/g)].map((m) => m[1]), ['resumen', 'plan', 'avance', 'familia', 'ficha']);
  assert.doesNotMatch(html, /<details/, 'nada escondido detrás de «Más»');
});

test('cada vista del plan de aprendizaje pertenece a exactamente una parte', () => {
  const secciones = PARTES_NINO.flatMap((p) => p.secciones.map((s) => s.id));
  assert.equal(new Set(secciones).size, secciones.length, 'ninguna sección repetida');
  for (const [v] of VISTAS) assert.ok(secciones.includes(v), `la vista ${v} tiene su parte`);
  for (const r of ['panel', 'modelos', 'clinico']) assert.ok(secciones.includes(r), r);
});

test('en el modo de estudio quedan Resumen, Avance (el Panel) y Su ficha (el consentimiento)', () => {
  const estudio = partesDisponibles({ estudio: true });
  assert.deepEqual(estudio.flatMap((p) => p.secciones.map((s) => s.id)), ['ruta', 'panel', 'consentimiento']);
  assert.deepEqual(estudio.map((p) => p.id), ['resumen', 'avance', 'ficha']);
  assert.equal(partesDisponibles().length, 5);
});

test('cada dirección se ubica en su parte y sección', () => {
  assert.deepEqual(ubicacionEnPerfil('perfil'), { parte: 'resumen', seccion: 'ruta' });
  assert.deepEqual(ubicacionEnPerfil('perfil', 'consentimiento'), { parte: 'ficha', seccion: 'consentimiento' });
  assert.deepEqual(ubicacionEnPerfil('perfil', 'historia'), { parte: 'avance', seccion: 'historia' });
  assert.deepEqual(ubicacionEnPerfil('aprendizaje'), { parte: 'avance', seccion: 'resumen' });
  assert.deepEqual(ubicacionEnPerfil('aprendizaje', 'plan'), { parte: 'plan', seccion: 'plan' });
  assert.deepEqual(ubicacionEnPerfil('aprendizaje', 'familia'), { parte: 'familia', seccion: 'familia' });
  assert.deepEqual(ubicacionEnPerfil('aprendizaje', 'habilidades'), { parte: 'avance', seccion: 'habilidades' });
  assert.deepEqual(ubicacionEnPerfil('panel'), { parte: 'avance', seccion: 'panel' });
  assert.deepEqual(ubicacionEnPerfil('clinico'), { parte: 'avance', seccion: 'clinico' });
  assert.deepEqual(ubicacionEnPerfil('modelos'), { parte: 'avance', seccion: 'modelos' });
  assert.equal(ubicacionEnPerfil('aprendizaje', 'inventada'), null);
});

test('la cabecera marca una sola parte y lleva el nombre del niño como título', () => {
  const html = cabeceraNinoHTML({ codigo: 'NB-007', etiqueta: 'Gato azul NB-007', numero: 13, valores: { plan: '1 objetivo' } });
  assert.match(html, /data-ir-parte="resumen" aria-current="true"/);
  assert.equal((html.match(/aria-current/g) ?? []).length, 1);
  assert.match(html, /aria-label="Página de Gato azul NB-007"/);
  assert.match(html, /<h1 class="nb-perfil-nombre" data-viaja="nombre">Gato azul NB-007<\/h1>/);
  assert.match(html, /data-empezar-nino>Preparar la sesión 13</);
  assert.match(html, /data-valor-parte="plan">1 objetivo</);
  // Cada parte tiene su propia dirección: se puede guardar o compartir el enlace.
  assert.match(html, /href="#perfil\?nino=NB-007&amp;parte=avance"/);
});

test('el panel dice de quién es y junta las maneras de ver lo mismo', () => {
  const html = cabeceraPanelHTML({ codigo: 'NB-007', etiqueta: 'Gato azul', seccion: 'mapa' });
  assert.match(html, /data-panel-de="NB-007">Gato azul</);
  assert.deepEqual([...html.matchAll(/data-lateral-cambia[^>]*>([^<]+)</g)].map((m) => m[1]), ['Lista', 'Mapa', 'Detalle']);
  assert.match(html, /vista=mapa" data-lateral-cambia aria-current="page">Mapa/);
  assert.match(cabeceraPanelHTML({ codigo: 'x', etiqueta: 'x', seccion: 'clinico' }), /Dos fechas[\s\S]*Dos condiciones/);
  assert.doesNotMatch(cabeceraPanelHTML({ codigo: 'x', etiqueta: 'x', seccion: 'plan' }), /<nav/);
  // Lo que se junta comparte nombre: en la hoja es un solo renglón.
  for (const g of ['habilidad', 'comparar']) assert.equal(new Set(PARTES_NINO.flatMap((p) => p.secciones).filter((s) => s.juntas === g).map((s) => s.nombre)).size, 1, g);
  assert.equal(seccionDe('inventada'), null);
});

test('en el estudio la cabecera no enlaza nada del motor', () => {
  const html = cabeceraNinoHTML({ codigo: 'NB-007', etiqueta: 'x', estudio: true });
  assert.doesNotMatch(html, /#aprendizaje|#modelos|#clinico/);
  assert.match(html, /modo de estudio/);
});

test('lo que viene del padrón se escapa en la cabecera', () => {
  const html = cabeceraNinoHTML({ codigo: '<x>', etiqueta: '<img src=x onerror=1>' }) + cabeceraPanelHTML({ codigo: '<x>', etiqueta: '<img src=x onerror=1>', seccion: 'plan' });
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /&lt;img src=x/);
});

test('vista Ruta: la ruta grande, el siguiente paso y conteos que no califican', () => {
  const html = rutaVistaHTML({ codigo: 'NB-007', ruta: ruta(), sesiones: 1, registrosPendientes: 1, objetivosActivos: 1 });
  assert.match(html, /nb-ruta-grande/);
  assert.match(html, /data-siguiente-paso/);
  assert.match(html, /1 sesión guardada/);
  assert.match(html, /no un orden de desarrollo/);
  assert.match(html, /no calificaciones del niño/);
  const estudio = rutaVistaHTML({ codigo: 'NB-007', ruta: ruta({ estudio: true }), sesiones: 0, estudio: true });
  assert.doesNotMatch(estudio, /objetivo/);
  assert.match(estudio, /Protocolo fija las sesiones/);
});

test('vista Consentimiento: solo lectura, cada cambio se hace donde ya se hacía', () => {
  const html = consentimientoVistaHTML({ codigo: 'NB-007', consentimiento: 'vigente', video: false, consentimientoIA: { otorgado: true, fecha: Date.UTC(2026, 10, 20, 18) }, resumenFamilia: null });
  assert.doesNotMatch(html, /<form|<button|data-cambiar/);
  assert.match(html, /Participación<\/span><span class="nb-consentimiento-valor">Vigente/);
  assert.match(html, /Video<\/span><span class="nb-consentimiento-valor">No autorizado/);
  assert.match(html, /Asistente IA<\/span><span class="nb-consentimiento-valor">Registrado/);
  assert.match(html, /Nada compartido/);
  assert.match(html, /href="#ninos"/);
  assert.match(html, /vista=asistente/);
  const retirado = consentimientoVistaHTML({ codigo: 'NB-007', consentimiento: 'retirado' });
  assert.match(retirado, /No se puede revertir/);
  const estudio = consentimientoVistaHTML({ codigo: 'NB-007', consentimiento: 'vigente', estudio: true });
  assert.doesNotMatch(estudio, /href="#ninos"|vista=asistente|vista=familia/);
  assert.match(estudio, /configuración firmada/);
  assert.match(consentimientoVistaHTML({ codigo: 'x', consentimiento: 'raro' }), /Desconocido/);
});

test('la familia no puede abrir el perfil del niño', () => {
  for (const r of ['perfil', 'aprendizaje', 'panel', 'modelos', 'clinico']) assert.equal(rutaPermitida({ rol: 'familia', codigo: 'NB-007' }, r), false, r);
  assert.equal(rutaPermitida({ rol: 'terapeuta' }, 'perfil'), true);
});

test('el padrón abre el perfil del niño', () => {
  const html = filaHTML({ codigo: 'NB-007', icono: 'gato', color: 'azul', edad_meses: 60, consentimiento: 'vigente', video: false, bandas: {} }, {});
  assert.match(html, /href="#perfil\?nino=NB-007" data-abrir-perfil/);
});

test('la navegación marca «Niños» dentro de la página del niño', () => {
  for (const r of ['perfil', 'aprendizaje', 'panel', 'clinico', 'ninos']) assert.match(navHTML(r), /data-destino="inicio" aria-current="page">Niños/, r);
});

test('toda tabla que se desplaza a los lados se puede alcanzar con el teclado (axe: scrollable-region-focusable)', async () => {
  const { readdirSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const raiz = new URL('../src/', import.meta.url).pathname;
  const archivos = [];
  const recorrer = (d) => { for (const f of readdirSync(d)) { const r = join(d, f); if (statSync(r).isDirectory()) recorrer(r); else if (f.endsWith('.js')) archivos.push(r); } };
  recorrer(raiz);
  let vistas = 0;
  for (const f of archivos) {
    for (const m of readFileSync(f, 'utf8').matchAll(/<div class="tabla-ancha"[^>]*>/g)) {
      vistas += 1;
      assert.match(m[0], /tabindex="0"/, f);
      assert.match(m[0], /role="region"/, f);
      assert.match(m[0], /aria-label="[^"]+"/, f);
    }
  }
  assert.ok(vistas >= 3);
});

test('el número de cada filtro del mapa no se atenúa (axe: color-contrast, 3,8:1 con opacidad)', () => {
  const css = readFileSync(new URL('../src/inteligencia/aprendizaje.css', import.meta.url), 'utf8');
  const regla = css.match(/\.aprendizaje \.nb-herramientas \.cuenta \{[^}]*\}/)?.[0] ?? '';
  assert.ok(regla);
  assert.doesNotMatch(regla, /opacity/);
});

test('el tramo de la ruta solo une dos pasos seguidos ya hechos (o hecho y actual)', () => {
  const css = readFileSync(new URL('../src/diseno/sistema.css', import.meta.url), 'utf8');
  assert.match(css, /\.nb-ruta li\[data-estado='hecho'\] \+ li\[data-estado='hecho'\]::before/);
  assert.match(css, /\.nb-ruta li\[data-estado='hecho'\] \+ li\[data-estado='actual'\]::before/);
  assert.doesNotMatch(css, /^\.nb-ruta li\[data-estado='actual'\]::before/m, 'un paso actual tras uno pendiente no se une');
});

test('el enlace de Ajustes va en su propia línea, sin flotar sobre el contenido', () => {
  const css = readFileSync(new URL('../src/diseno/sistema.css', import.meta.url), 'utf8');
  const regla = css.match(/\.adulto \.nb-ajustes-enlace \{[^}]*\}/)?.[0] ?? '';
  assert.ok(regla);
  assert.doesNotMatch(regla, /^\s*float\s*:/m);
  assert.match(regla, /min-height: var\(--toque\)/);
});

test('las pestañas del perfil bajan de línea en lugar de esconderse a los lados (reflujo)', () => {
  const css = readFileSync(new URL('../src/diseno/sistema.css', import.meta.url), 'utf8');
  const regla = css.match(/\.nb-pestanas-nino,\s*\.nb-subpestanas \{[^}]*\}/)?.[0] ?? '';
  assert.match(regla, /flex-wrap: wrap/);
  assert.doesNotMatch(regla, /overflow-x/);
});
