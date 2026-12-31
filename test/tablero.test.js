// Rediseño R3: tablero visual del niño (dona, histograma, barras) y resumen del consultorio.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tiposDeRespuesta, donaSVG, aciertosPorActividad, barrasActividadSVG, tableroHTML, TIPOS_RESPUESTA } from '../src/panel/tablero.js';
import { resumenConsultorio, consultorioHTML, inicioDeSemana } from '../src/consultorio.js';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');

const ensayo = (o) => ({ actividad: 'ACT-02', acierto: false, omision: false, anticipatoria: false, tr_bruto_ms: 900, ...o });
function historial() {
  const ens = [];
  for (let i = 0; i < 12; i++) ens.push(ensayo({ acierto: true, tr_bruto_ms: 700 + 10 * i }));
  for (let i = 0; i < 4; i++) ens.push(ensayo({ tr_bruto_ms: 1200 }));
  ens.push(ensayo({ omision: true, tr_bruto_ms: null }));
  ens.push(ensayo({ anticipatoria: true, tr_bruto_ms: 90 }));
  ens.push(ensayo({ interrumpido: true }));
  ens.push(ensayo({ sonda: true, acierto: true }));
  for (let i = 0; i < 5; i++) ens.push(ensayo({ actividad: 'ACT-07', acierto: i < 4 }));
  return [{ numero: 1, sesion: {}, ensayos: ens, resumen: null }, { numero: 2, sesion: {}, ensayos: [], resumen: { por_actividad: { 'ACT-07': { respuestas: { aciertos: 3, n: 5 } } } } }];
}

test('tipos de respuesta: acierto, otra opción, sin respuesta y no válida; las sondas no cuentan', () => {
  const t = tiposDeRespuesta(historial());
  assert.deepEqual(t.cuentas, { acierto: 16, error: 5, omision: 1, noValida: 2 });
  assert.equal(t.total, 24);
  assert.equal(t.resumidas, 1, 'avisa de las sesiones que solo traen resumen');
});

test('la dona lleva nombre, número y porcentaje de cada parte, y su tabla', () => {
  const partes = TIPOS_RESPUESTA.map(([id, etiqueta, color]) => ({ id, etiqueta, color, n: { acierto: 16, error: 5, omision: 1, noValida: 2 }[id] }));
  const html = donaSVG({ titulo: '¿Cómo respondió?', pregunta: 'x', partes });
  assert.match(html, /role="img" aria-label="¿Cómo respondió\?: Acierto 16 \(67 %\); Otra opción 5 \(21 %\); Sin respuesta 1 \(4 %\); No válida \(anticipada o interrumpida\) 2 \(8 %\)\."/);
  assert.equal((html.match(/class="nb-tablero-valor"/g) ?? []).length, 4, 'cada color con su número escrito');
  assert.match(html, /<details class="g-tabla"><summary>Ver los datos<\/summary>/);
  // El orden de los colores es fijo y sigue al tipo, nunca a su tamaño.
  assert.deepEqual(TIPOS_RESPUESTA.map((t) => t[2]), ['serie-1', 'serie-2', 'serie-3', 'serie-neutra']);
  assert.match(donaSVG({ titulo: 'x', pregunta: 'y', partes: partes.map((p) => ({ ...p, n: 1 })) }), /data-insuficiente/);
});

test('barras por actividad: intervalo de 95 %, eje de 0 a 100 y advertencia de comparación', () => {
  const filas = aciertosPorActividad(historial());
  assert.deepEqual(filas.map((f) => [f.actividad, f.aciertos, f.n]), [['ACT-02', 12, 17], ['ACT-07', 7, 10]]);
  assert.ok(filas[0].ic[0] < 0.7 && filas[0].ic[1] > 0.7);
  const svg = barrasActividadSVG({ titulo: 't', pregunta: 'p', filas });
  assert.match(svg, />0<\/text>[\s\S]*>100<\/text>/);
  assert.match(svg, /compararlas no dice qué habilidad está «más avanzada»/);
});

test('el tablero no usa verde ni rojo para el resultado y define sus colores en los dos temas', () => {
  const html = tableroHTML(historial());
  assert.equal((html.match(/<figure/g) ?? []).length, 3);
  assert.doesNotMatch(html, /#(?:0aac23|008a17|ec4647|dc3c3d)|\bverde\b|\brojo\b/i);
  const css = leer('src/diseno/sistema.css');
  for (const v of ['--serie-1', '--serie-2', '--serie-3', '--serie-neutra']) assert.equal((css.match(new RegExp(`${v}: #`, 'g')) ?? []).length, 2, `${v} en claro y en oscuro`);
  assert.match(leer('src/panel/panel-pantalla.js'), /\$\{clinico \? abre\('[^']+', tableroHTML\(historial, \{ fichas: state\.fichas \}\)\) \+ abre\('[^']+', modelosInterpretablesHTML\(historial, \{ codigo: nino\?\.codigo \?\? null \}\)\) : ''\}/, 'solo fuera del modo de estudio');
});

test('resumen del consultorio: solo cuentas de uso, sin códigos de niños ni resultados', () => {
  const ahora = Date.parse('2026-12-20T12:00:00');
  const sesiones = [
    { sesion_id: 'a', codigo_nino: 'A-07', inicio: '2026-12-18T10:00:00', duracion_uso_ms: 600000 },
    { sesion_id: 'b', codigo_nino: 'B-02', inicio: '2026-12-15T10:00:00', duracion_uso_ms: 300000 },
    { sesion_id: 'c', codigo_nino: 'A-07', inicio: '2026-10-01T10:00:00', duracion_uso_ms: 300000 },
  ];
  const r = resumenConsultorio({ sesiones, ninos: [{ codigo: 'A-07' }, { codigo: 'B-02' }, { codigo: 'C-01', consentimiento: 'retirado' }], ensayos: [{ actividad: 'ACT-02' }, { actividad: 'ACT-02' }, { actividad: 'ACT-07' }, { actividad: 'ACT-07', sonda: true }], ahora });
  assert.equal(r.ninos, 2);
  assert.equal(r.activos, 2);
  assert.equal(r.sesiones30, 2);
  assert.equal(r.minutos30, 15);
  assert.equal(r.porSemana.at(-1).n, 2, 'las dos de esta semana (lunes 14 a domingo 20)');
  assert.deepEqual(r.actividades, [{ actividad: 'ACT-02', n: 2 }, { actividad: 'ACT-07', n: 1 }]);
  const html = consultorioHTML(r);
  assert.doesNotMatch(html, /A-07|B-02|acierto|precisi/i);
  assert.match(html, /Cuenta ensayos, no resultados/);
  assert.equal(new Date(inicioDeSemana(ahora)).getDay(), 1, 'las semanas empiezan en lunes');
});

test('RED-09: en el teléfono, las tablas de las gráficas se desplazan de lado y la ruta del perfil no ensancha la página', () => {
  const html = tableroHTML(historial());
  assert.equal((html.match(/<div class="nb-tabla-desplazable" tabindex="0" role="region" aria-label="Datos de la gráfica"><table>/g) ?? []).length, 2);
  const css = leer('src/diseno/sistema.css');
  assert.match(css, /\.nb-perfil-ruta \.nb-ruta \{\s*grid-auto-columns: minmax\(0, 1fr\);/);
});
