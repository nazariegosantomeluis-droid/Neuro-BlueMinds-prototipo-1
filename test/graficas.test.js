// Etapa 3 de la evolución: gráficas del panel (src/panel/graficas.js). Describen, con unidad, n,
// intervalo y banda; dicen cuando faltan datos; nunca en el modo de estudio.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { intervaloSVG, evolucionSVG, histogramaSVG, marcas, dominio, MINIMO_HISTOGRAMA } from '../src/panel/graficas.js';
import { historialDelNino, sesionHTML, evolucionHTML, historialHTML } from '../src/panel/panel.js';
import { simularSesiones } from '../tools/simular-sesiones.mjs';
import { comoSeExporta } from '../src/engine/logger.js';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');
const plantillas = JSON.parse(leer('src/panel/plantillas.json'));
const config = JSON.parse(leer('fichas/sesion.json'));
const items = JSON.parse(leer('items/items.json')).items;
const fichas = Object.fromEntries(['ACT-02', 'ACT-07'].map((a) => [a, JSON.parse(leer(`fichas/${a}.json`))]));

let cache = null;
async function historial() {
  if (cache) return cache;
  const h = await simularSesiones({ ninos: 1, semilla: 11, secuencia: [['familiarizacion', 1], ['fase1', 5], ['fase2', 1], ['fase3', 3]] });
  cache = historialDelNino({ codigo: h.sesiones[0].codigo_nino, sesiones: h.sesiones, ensayos: comoSeExporta(h.ensayos), fichas, items });
  return cache;
}

test('ejes: marcas redondas y dominio con margen; las proporciones de 0 a 1', () => {
  assert.deepEqual(marcas([0, 1]), [0, 0.2, 0.4, 0.6, 0.8, 1]);
  assert.deepEqual(dominio([0.3, 0.5], { proporcion: true }), [0, 1]);
  const [lo, hi] = dominio([800, 1200]);
  assert.ok(lo < 800 && hi > 1200);
});

test('intervalo: el valor, su intervalo, n y la banda, también en texto para lectores de pantalla', () => {
  const svg = intervaloSVG({ nombre: 'PA', valor: 0.54, inferior: 0.21, superior: 0.77, n: 28, banda: { minimo: 0.43, maximo: 0.77 }, proporcion: true });
  assert.match(svg, /role="img" aria-label="PA: 0\.54, intervalo de 95 % de 0\.21 a 0\.77 \(n = 28\); variación habitual de 0\.43 a 0\.77\."/);
  assert.match(svg, /class="g-banda"/);
  assert.match(intervaloSVG({ nombre: 'LPR', unidad: ' ms', valor: 1026, n: 27 }), /1026 ms \(n = 27\); sin línea base/);
  assert.equal(intervaloSVG({ nombre: 'PA', valor: null }), '', 'sin valor no hay gráfica');
});

test('evolución: con menos de 2 sesiones dice que faltan datos; con huecos no une la línea; trae la tabla', () => {
  const pocos = evolucionSVG({ titulo: 'PA', puntos: [{ sesion: 1, valor: 0.5 }, { sesion: 2, valor: null }] });
  assert.match(pocos, /data-insuficiente/);
  assert.match(pocos, /Faltan datos/);
  const svg = evolucionSVG({ titulo: 'LPR', unidad: 'ms', puntos: [
    { sesion: 1, valor: 900, inferior: 850, superior: 950, n: 30, banda: { minimo: 880, maximo: 990 } },
    { sesion: 2, valor: 950, n: 30, banda: { minimo: 880, maximo: 990 } },
    { sesion: 3, valor: null },
    { sesion: 4, valor: 1000, n: 30, banda: { minimo: 880, maximo: 990 } },
    { sesion: 5, valor: 1010, n: 30, banda: { minimo: 880, maximo: 990 } },
  ] });
  assert.equal((svg.match(/<polyline/g) ?? []).length, 2, 'dos tramos: el hueco de la sesión 3 no se une');
  assert.equal((svg.match(/<tr><td>/g) ?? []).length, 5, 'una fila por sesión en «Ver los datos»');
  assert.match(svg, /4 de 5 sesiones con dato/);
  assert.match(svg, /\(ms\)/);
});

test('histograma: cuenta todos los tiempos, marca la mediana y pide un mínimo', () => {
  const ts = Array.from({ length: 40 }, (_, i) => 600 + i * 20);
  const svg = histogramaSVG({ titulo: 'Tiempos', tiempos: ts });
  const cuentas = [...svg.matchAll(/ms: (\d+)<\/title>/g)].map((m) => Number(m[1]));
  assert.equal(cuentas.reduce((a, b) => a + b, 0), 40);
  assert.match(svg, /mediana \(990 ms\)/);
  assert.match(histogramaSVG({ titulo: 'Tiempos', tiempos: ts.slice(0, MINIMO_HISTOGRAMA - 1) }), /data-insuficiente/);
});

test('sin verde ni rojo, sin puntuación global: un solo color de dato y grises', () => {
  const sinComentarios = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const css = sinComentarios(leer('src/panel/panel.css'));
  const js = sinComentarios(leer('src/panel/graficas.js'));
  for (const t of [css, js]) assert.doesNotMatch(t, /green|red\b|#0f0|#f00|verde|rojo/i);
  assert.doesNotMatch(js, /puntuaci[oó]n|score|mejor[oó]|empeor/i);
});

test('modo de estudio: el panel queda igual (sin gráficas); fuera del estudio las agrega', async () => {
  const h = await historial();
  const k = h.length - 1;
  const base = sesionHTML(plantillas, h, k, { config, fichas });
  assert.doesNotMatch(base, /data-grafica/);
  const con = sesionHTML(plantillas, h, k, { config, fichas, graficas: true });
  assert.match(con, /data-grafica="intervalo"/);
  assert.match(con, /data-grafica="histograma"/);
  assert.equal(con.replace(/<figure class="grafica[\s\S]*?<\/figure>/g, ''), base, 'las gráficas solo se agregan; las frases fijas no cambian');
  const pantalla = leer('src/panel/panel-pantalla.js');
  assert.match(pantalla, /graficas: clinico/);
  assert.match(pantalla, /clinico \? evolucionHTML\(/);
  assert.match(pantalla, /clinico \? fichaDeLaSesion\(/);
  assert.match(leer('src/app.js'), /renderPanel\(raiz, \{[^}]*clinico: !enEstudio\(\)/);
  assert.ok(historialHTML(plantillas, h, { config, fichas }));
});

test('evolución del niño: solo sesiones con panel completo (fase 3, R16) y con la banda de la línea base', async () => {
  const h = await historial();
  const html = evolucionHTML(h, { config, fichas });
  const fase3 = h.filter((x) => config.modos[x.sesion.modo_fase]?.panel === 'completo').map((x) => x.numero);
  assert.ok(fase3.length >= 2);
  const sesiones = [...new Set([...html.matchAll(/<tr><td>(\d+)<\/td>/g)].map((m) => Number(m[1])))];
  assert.deepEqual(sesiones.sort((a, b) => a - b), fase3, 'no muestra las sesiones de las fases 1 y 2');
  assert.match(html, /franja gris es su variación habitual/);
  assert.match(html, /no basta para hablar de cambio/);
  assert.equal(evolucionHTML(h.filter((x) => x.sesion.modo_fase !== 'fase3'), { config, fichas }), '');
});

test('la ficha de calidad del dato dice qué ensayos cuenta', () => {
  assert.match(leer('src/clinico/plantillas.json'), /"Ensayos válidos para medir tiempos: \{n\} de \{total\}"/);
});
