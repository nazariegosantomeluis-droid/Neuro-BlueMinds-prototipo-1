// Rediseño R4: mapa de habilidades por dominios, cambio de vista y escalera de estados explicada.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mapaHTML, dominiosHTML, escaleraHTML } from '../src/inteligencia/mapa-pantalla.js';
import { ESTADOS_VISUALES } from '../src/inteligencia/grafo.js';

const mapa = {
  dominios: [{ id: 'rec', nombre: 'Comunicación receptiva' }, { id: 'vis', nombre: 'Discriminación visual' }, { id: 'vacio', nombre: 'Sin habilidades' }],
  habilidades: [
    { id: 'H1', nombre: 'Vocabulario', dominio: 'rec', actividades: [] },
    { id: 'H2', nombre: 'Oraciones', dominio: 'rec', actividades: [] },
    { id: 'H3', nombre: 'Identidad', dominio: 'vis', actividades: [] },
  ],
};
const analisis = { perfil: { habilidades: [{ id: 'H1', estado: 'emergente', n: 30 }, { id: 'H2', estado: 'sin_datos' }, { id: 'H3', estado: 'practica', n: 4 }] } };
const guardado = { objetivos: [{ estado: 'activo', habilidad: 'H1' }], decisiones: [], registros: [] };

test('cada estado trae su explicación en lenguaje claro, sin presentarlo como nivel clínico', () => {
  for (const e of Object.values(ESTADOS_VISUALES)) assert.ok(e.descripcion.length > 30, e.nombre);
  assert.match(ESTADOS_VISUALES.consistente.descripcion, /no competencia en la vida diaria/);
  const html = escaleraHTML();
  assert.match(html, /<summary>¿Qué significa cada estado\?<\/summary>/);
  assert.equal((html.match(/<li data-estado=/g) ?? []).length, 7);
  assert.match(html, /No son niveles clínicos ni etiquetas del niño/);
});

test('vista por dominios: una tarjeta por dominio con sus habilidades como botones con estado escrito', () => {
  const html = dominiosHTML({ analisis, mapa, guardado });
  assert.equal((html.match(/<section class="mapa-dominio"/g) ?? []).length, 2, 'los dominios sin habilidades no se muestran');
  const botones = [...html.matchAll(/<button type="button" class="mapa-habilidad"[^>]*>/g)].map((m) => m[0]);
  assert.equal(botones.length, 3);
  assert.match(html, /data-habilidad="H1" data-estado="emergente" data-objetivo aria-pressed="false"/);
  assert.match(html, />Evidencia emergente · con objetivo activo<\/span>/);
  assert.match(html, /data-habilidad="H3" data-estado="observacion"/, 'menos de 12 respuestas: en observación');
  assert.match(html, />1 de 2 con datos<\/span>/);
});

test('el mapa abre por dominios y deja cambiar a la red; periodo y avisos valen para las dos vistas', () => {
  const html = mapaHTML({ analisis, mapa, guardado, total: 5, periodo: 5 });
  assert.match(html, /data-mapa-vista="dominios" aria-pressed="true">Por dominios/);
  assert.match(html, /data-mapa-vista="red" aria-pressed="false">Red de relaciones/);
  assert.match(html, /<div class="mapa-cuerpo" data-mapa-modo="dominios">/);
  // El periodo y el aviso quedan fuera del lienzo oscuro, que se oculta en la vista por dominios.
  const lienzo = html.slice(html.indexOf('mapa-lienzo'), html.indexOf('mapa-ficha'));
  assert.doesNotMatch(lienzo, /data-periodo|data-aviso-mapa/);
  const css = readFileSync(new URL('../src/inteligencia/aprendizaje.css', import.meta.url), 'utf8');
  assert.match(css, /\.mapa-cuerpo\[data-mapa-modo='dominios'\] \.mapa-lienzo,\s*\.aprendizaje \.mapa-cuerpo\[data-mapa-modo='red'\] \.mapa-dominios \{\s*display: none;/);
  const js = readFileSync(new URL('../src/inteligencia/mapa-pantalla.js', import.meta.url), 'utf8');
  assert.match(js, /if \(doc\?\.startViewTransition && !movimientoReducido\(doc\)\) doc\.startViewTransition\(cambiar\);\s*else cambiar\(\);/, 'la transición respeta el movimiento reducido');
});
