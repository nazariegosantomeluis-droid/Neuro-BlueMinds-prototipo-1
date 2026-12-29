// Lote L5: perfil del niño con seis pestañas y una cabecera común (docs/propuesta/propuesta.md, A.4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PESTANAS_NINO, pestanasDisponibles, ubicacionEnPerfil, cabeceraNinoHTML, rutaVistaHTML, consentimientoVistaHTML } from '../src/perfil-nino.js';
import { rutaDelNino } from '../src/ruta-nino.js';
import { rutaPermitida } from '../src/perfiles.js';
import { VISTAS } from '../src/inteligencia/aprendizaje-pantalla.js';
import { filaHTML } from '../src/ninos-pantalla.js';
import { navHTML } from '../src/paginas.js';

const ruta = (extra = {}) => rutaDelNino({ codigo: 'NB-007', objetivos: [{ codigo: 'NB-007', estado: 'activo', actividades: [] }], sesiones: [{ codigo_nino: 'NB-007', registros_completos: 'false' }], ...extra });

test('v6: tres grupos en una sola lista, sin pestañas dentro de pestañas', () => {
  assert.deepEqual(PESTANAS_NINO.map((p) => p.nombre), ['Trabajo', 'Compartir y permisos', 'Más']);
  assert.deepEqual(PESTANAS_NINO[0].secciones.map((s) => s.nombre), ['Resumen', 'Objetivos', 'Avance', 'Mapa de habilidades', 'Sugerencias']);
});

test('cada vista del plan de aprendizaje pertenece a exactamente una pestaña', () => {
  const secciones = PESTANAS_NINO.flatMap((p) => p.secciones.map((s) => s.id));
  assert.equal(new Set(secciones).size, secciones.length, 'ninguna sección repetida');
  for (const [v] of VISTAS) assert.ok(secciones.includes(v), `la vista ${v} tiene pestaña`);
  for (const r of ['panel', 'modelos', 'clinico']) assert.ok(secciones.includes(r), r);
});

test('en el modo de estudio quedan Resumen, Avance (el Panel) y Consentimiento', () => {
  const estudio = pestanasDisponibles({ estudio: true });
  assert.deepEqual(estudio.flatMap((p) => p.secciones.map((s) => s.id)), ['ruta', 'panel', 'consentimiento']);
  assert.equal(pestanasDisponibles().length, 3);
});

test('cada dirección se ubica en su grupo y sección', () => {
  assert.deepEqual(ubicacionEnPerfil('perfil'), { pestana: 'trabajo', seccion: 'ruta' });
  assert.deepEqual(ubicacionEnPerfil('perfil', 'consentimiento'), { pestana: 'compartir', seccion: 'consentimiento' });
  assert.deepEqual(ubicacionEnPerfil('aprendizaje'), { pestana: 'mas', seccion: 'resumen' });
  assert.deepEqual(ubicacionEnPerfil('aprendizaje', 'plan'), { pestana: 'trabajo', seccion: 'plan' });
  assert.deepEqual(ubicacionEnPerfil('aprendizaje', 'familia'), { pestana: 'compartir', seccion: 'familia' });
  assert.deepEqual(ubicacionEnPerfil('aprendizaje', 'habilidades'), { pestana: 'mas', seccion: 'habilidades' });
  assert.deepEqual(ubicacionEnPerfil('panel'), { pestana: 'trabajo', seccion: 'panel' });
  assert.deepEqual(ubicacionEnPerfil('clinico'), { pestana: 'mas', seccion: 'clinico' });
  assert.deepEqual(ubicacionEnPerfil('modelos'), { pestana: 'mas', seccion: 'modelos' });
  assert.equal(ubicacionEnPerfil('aprendizaje', 'inventada'), null);
});

test('la cabecera marca la sección actual y tiene dos regresos con el nombre del destino', () => {
  const html = cabeceraNinoHTML({ codigo: 'NB-007', etiqueta: 'Gato azul NB-007', ubicacion: ubicacionEnPerfil('aprendizaje', 'contexto') });
  assert.match(html, /data-seccion-nino="contexto" aria-current="page"/);
  assert.equal((html.match(/aria-current="page"/g) ?? []).length, 1);
  assert.match(html, /aria-label="Página de Gato azul NB-007"/);
  assert.match(html, /href="#panel\?nino=NB-007" data-seccion-nino="panel"/, 'Avance lleva al Panel');
  assert.match(html, /<details class="nb-mas" open>/, 'el grupo plegado se abre si la sección está dentro');
  assert.match(cabeceraNinoHTML({ codigo: 'NB-007', etiqueta: 'x', ubicacion: ubicacionEnPerfil('panel') }), /<details class="nb-mas"><summary>Más/);
  // v7: cada pantalla lleva el regreso que le toca; las secciones siempre están arriba.
  assert.match(cabeceraNinoHTML({ codigo: 'NB-007', etiqueta: 'x', ubicacion: ubicacionEnPerfil('perfil') }), /nb-volver-lista" href="#inicio">Niños</);
  assert.match(html, /nb-volver-nino" href="#perfil\?nino=NB-007">Gato azul NB-007</);
});

test('en el estudio la cabecera no enlaza nada del motor', () => {
  const html = cabeceraNinoHTML({ codigo: 'NB-007', etiqueta: 'x', ruta: ruta({ estudio: true }), ubicacion: ubicacionEnPerfil('panel'), estudio: true });
  assert.doesNotMatch(html, /#aprendizaje|#modelos|#clinico/);
  assert.match(html, /modo de estudio/);
});

test('lo que viene del padrón se escapa en la cabecera', () => {
  const html = cabeceraNinoHTML({ codigo: '<x>', etiqueta: '<img src=x onerror=1>', ubicacion: ubicacionEnPerfil('perfil') });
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
