// Lote L6: visualizaciones (docs/propuesta/propuesta.md, B.6). Cada gráfica lleva unidades, n, lectura
// en lenguaje claro con las frases de R15 y R17 (y la regla P16) y una alternativa en texto o tabla.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lecturaDeSerie, LECTURAS_SERIE, PIE_LECTURA, evolucionSVG } from '../src/panel/graficas.js';
import { redSVG, LECTURA_RED } from '../src/modelos/red-grafica.js';
import { lineaDeBandas, bandasSVG, bandasHTML, recorridoDe } from '../src/panel/bandas.js';

const banda = { minimo: 0.4, maximo: 0.6 };
const p = (valor, fuera = null) => ({ valor, banda, fuera });

test('lectura de una serie: P16, dos sesiones seguidas del mismo lado para decir «por arriba» o «por abajo»', () => {
  assert.equal(lecturaDeSerie([p(0.5), p(0.5)]), 'dentro');
  assert.equal(lecturaDeSerie([p(0.5), p(0.9, 'arriba')]), 'una_fuera');
  assert.equal(lecturaDeSerie([p(0.1, 'abajo'), p(0.9, 'arriba')]), 'una_fuera', 'lados opuestos');
  assert.equal(lecturaDeSerie([p(0.9, 'arriba'), p(0.9, 'arriba')]), 'arriba');
  assert.equal(lecturaDeSerie([p(0.1, 'abajo'), p(0.1, 'abajo')]), 'abajo');
  assert.equal(lecturaDeSerie([p(null), p(0.9, 'arriba')]), 'una_fuera', 'la anterior sin dato no cuenta');
  assert.equal(lecturaDeSerie([p(0.5), { valor: 0.5, banda: null, fuera: null }]), 'sin_base');
  assert.equal(lecturaDeSerie([p(0.5), p(null)]), 'sin_dato');
  assert.equal(lecturaDeSerie([]), 'sin_dato');
});

test('las frases son neutrales y simétricas (R15) y nunca dicen «sin cambio» (R17)', () => {
  for (const f of Object.values(LECTURAS_SERIE)) {
    assert.doesNotMatch(f, /progres|retroces|mejor|peor|bien\b|mal\b|sin cambio/i, f);
  }
  assert.equal(LECTURAS_SERIE.arriba.replace('arriba', 'X'), LECTURAS_SERIE.abajo.replace('abajo', 'X'));
  assert.doesNotMatch(LECTURAS_SERIE.una_fuera, /arriba|abajo/);
  assert.match(PIE_LECTURA, /no una causa/);
});

test('nb-serie: la última sesión es un rombo, la lectura va debajo y la tabla dice el lado de cada sesión', () => {
  const puntos = [1, 2, 3, 4].map((sesion) => ({ sesion, valor: 0.5, inferior: 0.4, superior: 0.6, n: 20, banda, fuera: null }));
  puntos.push({ sesion: 5, valor: 0.9, inferior: 0.8, superior: 0.95, n: 20, banda, fuera: 'arriba' });
  const html = evolucionSVG({ titulo: 'Precisión', unidad: '', puntos, proporcion: true });
  assert.match(html, /class="grafica grafica-evolucion nb-serie"/);
  assert.match(html, /data-lectura="una_fuera"/);
  assert.equal((html.match(/g-ultima/g) ?? []).length, 1, 'un solo rombo');
  assert.match(html, /<title>Última sesión\. Sesión 5/);
  assert.match(html, new RegExp(LECTURAS_SERIE.una_fuera.replace(/[.:]/g, '\\$&')));
  assert.match(html, /<th scope="col">Respecto de la franja<\/th>/);
  assert.match(html, /<td>Por arriba<\/td><\/tr><\/tbody>/);
  assert.equal((html.match(/<td>Dentro<\/td>/g) ?? []).length, 4);
});

const red = { disponible: true, n: 18, aristas: [{ a: 'A1', b: 'A2', peso: 0.42, ic: [0.1, 0.7], estable: true }, { a: 'A1', b: 'A3', peso: -0.35, ic: [-0.6, -0.05], estable: true }, { a: 'A2', b: 'A3', peso: 0.05, ic: [-0.3, 0.4], estable: false }] };

test('red de indicadores: solo pares estables; grosor = magnitud y estilo = signo', () => {
  const html = redSVG(red, { nombre: (id) => ({ A1: 'precisión', A2: 'latencia', A3: 'variabilidad' })[id] });
  assert.equal((html.match(/class="g-arista/g) ?? []).length, 2, 'el par inestable no se dibuja');
  assert.equal((html.match(/g-arista g-negativa/g) ?? []).length, 1);
  assert.match(html, /stroke-dasharray="4 3"/, 'la leyenda muestra la discontinua');
  assert.match(html, /18 sesiones · 2 pares estables/);
  assert.match(html, /aria-label="Red de 3 indicadores con 2 pares estables: A1 y A2, suben y bajan juntos \(0\.42\); A1 y A3, cuando uno sube, el otro baja \(-0\.35\)/);
  assert.ok(html.includes(LECTURA_RED));
  assert.match(LECTURA_RED, /no indica causas/);
  assert.equal(redSVG({ disponible: false }), '');
  const grueso = (peso) => Number(redSVG({ ...red, aristas: [{ a: 'A1', b: 'A2', peso, estable: true }] }).match(/stroke-width="([\d.]+)"/)[1]);
  assert.ok(grueso(0.8) > grueso(0.2));
});

// Historial mínimo: sesión con ensayos { actividad, banda } en orden.
const ses = (numero, fase, bandas, extra = {}) => ({ numero, sesion: { sesion_id: `S${numero}`, inicio: `2026-11-${String(numero).padStart(2, '0')}T10:00:00Z`, modo_fase: fase, ...extra }, ensayos: bandas.map((banda) => ({ actividad: 'ACT-02', banda })) });

test('bandas: se sigue la banda de inicio; lo de dentro de la sesión se anota aparte', () => {
  const h = [ses(1, 'familiarizacion', ['B1', 'B2', 'B3']), ses(2, 'fase1', ['B2']), ses(3, 'fase3', ['B2', 'B1'], { adaptacion_propuestas: [{ ejecutada: true }] }), ses(4, 'fase3', ['B2', 'B1'])];
  const l = lineaDeBandas(h, 'ACT-02');
  assert.deepEqual(l.sesiones.map((s) => s.banda), ['B1', 'B2', 'B2', 'B2']);
  assert.deepEqual(l.cambios.map((c) => [c.numero, c.momento, c.tipo]), [
    [1, 'inicio', 'inicial'],
    [1, 'durante', 'escalera'],
    [2, 'entre', 'profesional'],
    [3, 'durante', 'c8'],
    [4, 'durante', 'c8_sin_registro'],
  ]);
});

test('bandas: el cambio se atribuye al motor solo con una decisión que coincide en actividad, banda y fechas', () => {
  const h = [ses(1, 'fase1', ['B1']), ses(5, 'fase1', ['B2'])];
  const dec = (extra) => ({ decision: 'aceptada', fecha: Date.parse('2026-11-03T10:00:00Z'), recomendacion: { actividad: 'ACT-02', bandaPropuesta: 'B2' }, ...extra });
  assert.equal(lineaDeBandas(h, 'ACT-02', { decisiones: [dec()] }).cambios.at(-1).tipo, 'motor');
  assert.equal(lineaDeBandas(h, 'ACT-02', { decisiones: [dec({ decision: 'modificada' })] }).cambios.at(-1).tipo, 'motor_modificada');
  assert.equal(lineaDeBandas(h, 'ACT-02', { decisiones: [dec({ decision: 'rechazada' })] }).cambios.at(-1).tipo, 'profesional');
  assert.equal(lineaDeBandas(h, 'ACT-02', { decisiones: [dec({ recomendacion: { actividad: 'ACT-07', bandaPropuesta: 'B2' } })] }).cambios.at(-1).tipo, 'profesional', 'otra actividad');
  assert.equal(lineaDeBandas(h, 'ACT-02', { decisiones: [dec({ recomendacion: { actividad: 'ACT-02', bandaPropuesta: 'B3' } })] }).cambios.at(-1).tipo, 'profesional', 'otra banda');
  assert.equal(lineaDeBandas(h, 'ACT-02', { decisiones: [dec({ fecha: Date.parse('2026-11-06T10:00:00Z') })] }).cambios.at(-1).tipo, 'profesional', 'decidida después');
});

test('bandas: la gráfica marca quién decidió por la forma y lista cada cambio en texto', () => {
  const h = [ses(1, 'fase1', ['B1']), ses(2, 'fase1', ['B2']), ses(3, 'fase3', ['B2', 'B1'])];
  const html = bandasSVG(lineaDeBandas(h, 'ACT-02'), { nombre: 'ACT-02 Pictograma', ordenBandas: ['B1', 'B2', 'B3', 'B4'] });
  assert.match(html, /class="g-punto g-profesional"/);
  assert.match(html, /class="g-recorrido"/);
  assert.match(html, /Sesión 2 \(\d+ nov\.?\)<\/strong>: B1 → B2 al empezar\. El profesional, al preparar la sesión\./);
  assert.match(html, /B2 → B1 durante la sesión\. La sesión no guardó el registro de la regla C8\./);
  assert.match(html, /aria-label="ACT-02 Pictograma: banda de inicio por sesión, sesión 1 B1; sesión 2 B2; sesión 3 B2\."/);
  assert.equal(bandasHTML([]), '');
});

test('bandas: las sesiones resumidas usan las bandas recorridas del resumen', () => {
  assert.deepEqual(recorridoDe({ ensayos: [], resumen: { recorridas: [['ACT-02', ['B2', 'B1']]] } }, 'ACT-02'), ['B2', 'B1']);
  assert.deepEqual(recorridoDe({ ensayos: [], resumen: null }, 'ACT-02'), []);
});

test('modelos: la red se dibuja en «Entre actividades» y la predicción sin entrenar no aparece', async () => {
  const { globalHTML } = await import('../src/modelos/modelos-pantalla.js');
  const sin = globalHTML({ red, prediccion: { disponible: false, motivo: 'Sin modelo entrenado.' } });
  assert.match(sin, /data-grafica="red"/);
  assert.match(sin, /<table class="tabla-modelo">/, 'la tabla sigue como alternativa');
  assert.doesNotMatch(sin, /Predicción entrenada/);
  assert.match(sin, /data-prediccion-oculta/);
  const con = globalHTML({ red: { disponible: false, motivo: 'x' }, prediccion: { disponible: true, probabilidad: 0.23, auc: 0.74, brier: 0.17, n: 240, fecha: '2027-03-01' } });
  assert.match(con, /De cada 10 sesiones con señales parecidas, en unas 2 se terminó antes\. Es una señal para mirar la sesión, no un estado del niño\./);
  assert.match(con, /AUC 0[.,]74/);
});
