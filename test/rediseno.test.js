// Fase 3: rediseño de las siete pantallas del adulto. Comprueba la navegación, el centro de
// orientación, el seguimiento longitudinal, las sesiones, la biblioteca educativa, el catálogo de
// modelos y las preferencias de accesibilidad. Nada de esto cambia la medición: lo comprueban, aparte,
// motor-sin-cambios, envolvente y las pruebas de cada actividad.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { navHTML, cabeceraHTML, NAVEGACION } from '../src/paginas.js';
import { pendientesDe, recientesDe, centroHTML } from '../src/inicio-centro.js';
import { ayudaHTML, COMO_ES_UNA_SESION } from '../src/ayuda.js';
import { resumenLongitudinal } from '../src/panel/resumen-longitudinal.js';
import { resumenLongitudinalHTML, COMO_LEER, LEYENDA_EVOLUCION } from '../src/panel/panel-pantalla.js';
import { historialDelNino } from '../src/panel/panel.js';
import { resumenSesionHTML } from '../src/sesiones.js';
import { actividadesDelCatalogo, catalogoEducativoHTML, estadoDe } from '../src/catalogo-educativo.js';
import { catalogoModelosHTML, USO_MODELO } from '../src/modelos/modelos-pantalla.js';
import { MODELOS } from '../src/inteligencia/registro-modelos.js';
import { GRUPOS_AJUSTES, filasAjustes, aplicarPreferenciasVisuales } from '../src/personas-pantalla.js';
import { resumenPadronHTML } from '../src/ninos-pantalla.js';

const j = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const leer = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const fichas = Object.fromEntries(readdirSync(new URL('../fichas/', import.meta.url)).filter((f) => /^ACT-\d+\.json$/.test(f)).map((f) => [f.slice(0, 6), j(`fichas/${f}`)]));
const mapa = j('config/mapa-habilidades.json');
const items = j('items/items.json').items;

test('navegación: dos destinos con su nombre, y el buscador y Ajustes aparte', () => {
  // v9 (docs/design/redesign/v9-una-hoja.md): las sesiones de un niño están en su página; «Todas las sesiones» y
  // Modelos se abren desde Ajustes y desde el buscador.
  assert.deepEqual(NAVEGACION.map(([id, nombre]) => [id, nombre]), [['inicio', 'Niños'], ['galeria', 'Actividades']]);
  const h = navHTML('inicio');
  const barra = h.slice(h.indexOf('<nav class="nav"'), h.indexOf('</nav>'));
  assert.equal((barra.match(/<a href="#/g) ?? []).length, 2, 'dos destinos en la barra');
  assert.doesNotMatch(barra, /<svg/, 'con su nombre, sin iconos de adorno');
  assert.equal((h.match(/data-ajustes-enlace/g) ?? []).length, 1, 'y el enlace de Ajustes fuera de la barra');
  assert.match(h, /data-destino="inicio" aria-current="page">Niños/);
  assert.match(h, /data-buscar-abrir/);
  const filas = filasAjustes().flatMap(([, xs]) => xs.map((x) => x.href));
  for (const href of ['#sesiones', '#ninos', '#modelos', '#ayuda', '#creditos', '#calibracion']) assert.ok(filas.includes(href), `${href} sigue a la vista en Ajustes`);
  assert.match(navHTML('sesiones'), /data-ajustes-enlace aria-current="page"/);
  assert.equal((h.match(/aria-current/g) ?? []).length, 1);
  assert.match(navHTML('biblioteca'), /data-destino="galeria" aria-current="page">Actividades/, 'la biblioteca es parte de Actividades');
  assert.match(navHTML('ajustes'), /href="#ajustes" data-ajustes-enlace aria-current="page"/);
  assert.match(cabeceraHTML({ supra: 'X', titulo: 'T', descripcion: 'D' }), /<h1>T<\/h1>/);
});

test('centro de orientación: solo lo pendiente que existe, en orden, y sin datos que identifiquen', () => {
  assert.deepEqual(pendientesDe({}), [], 'nada pendiente');
  const p = pendientesDe({ sesiones: [{ registros_completos: false }, { registros_completos: true }], ninos: [{ consentimiento: 'suspendido' }], salidaAviso: { dias: 3 }, persistente: false, calibrada: false, entorno: 'revision', escenario: '' });
  assert.deepEqual(p.map((x) => x.enlace), ['#sesiones', '#ajustes?seccion=datos', '#ninos', '#ajustes?seccion=datos', '#calibracion', '#inicio?ir=escenarios']);
  assert.match(p[0].titulo, /Una sesión sin los registros/);
  assert.equal(pendientesDe({ persistente: false, estudio: true }).length, 0, 'en el estudio la salida tiene su propio aviso');
  const r = recientesDe(
    [
      { sesion_id: 'A', inicio: '2026-11-01T10:00:00Z', ensayos: 10, codigo_nino: 'x' },
      { sesion_id: 'B', inicio: '2026-11-05T10:00:00Z', ensayos: 20, codigo_nino: 'x', registros_completos: false },
    ],
    { etiqueta: () => 'Estrella verde DEMO' },
  );
  assert.deepEqual(r.map((x) => x.id), ['B', 'A']);
  assert.equal(r[0].pendiente, true);
  const lista = [{ codigo: 'cod-secreto', nombre: 'Estrella verde', ultima: '2026-11-05T10:00:00Z', falta: 'Faltan registros' }, { codigo: 'b', nombre: 'Luna roja', ultima: '2026-11-09T10:00:00Z' }];
  const sin = centroHTML({ lista, pendientes: [] });
  assert.doesNotMatch(sin, /data-pendientes/, 'sin pendientes no hay sección vacía');
  // v9: el lugar de cada niño es fijo (por nombre); quien tiene algo por completar se destaca donde está.
  assert.ok(sin.indexOf('Estrella verde') < sin.indexOf('Luna roja'), 'por nombre');
  assert.match(sin, /data-destacado><a[^>]*data-fila-nino="cod-secreto"/, 'se destaca quien tiene algo por completar, aunque no sea el más reciente');
  assert.doesNotMatch(sin, />[^<]*cod-secreto/, 'el código no se escribe en pantalla');
  assert.doesNotMatch(sin, /nb-kpi/, 'sin cifras sueltas');
  const con = centroHTML({ lista, pendientes: p });
  assert.equal((con.slice(con.indexOf('data-pendientes')).match(/class="nb-fila"/g) ?? []).length, p.length);
  // v6: los pasos de una sesión se leen en Ayuda, con los nombres de los botones.
  const ayuda = ayudaHTML();
  assert.equal(COMO_ES_UNA_SESION.length, 5);
  for (const t of ['Preparar la sesión', 'Para el adulto', 'Avance']) assert.ok(ayuda.includes(t), t);
  assert.match(ayuda, /no un diagnóstico/);
});

test('panel longitudinal: datos del motor, naturaleza de cada dato y sin causalidad; nunca en el estudio', () => {
  const demo = j('config/demo-historia.json');
  const historial = historialDelNino({ codigo: 'demo-nino', sesiones: demo.sesiones, ensayos: demo.ensayos, fichas, items });
  assert.equal(resumenLongitudinal({ historial, fichas, mapa, nino: demo.nino, estudio: true }).desactivado, true);
  const d = resumenLongitudinal({ historial, fichas, mapa, nino: demo.nino, ahora: Date.parse('2026-12-14T12:00:00Z') });
  assert.equal(d.sesiones, historial.length);
  assert.ok(d.habilidades.length > 0 && d.habilidades.every((h) => h.estadoTexto && h.tendenciaTexto && h.generalizacionTexto));
  assert.ok(d.calidad.media >= 0 && d.calidad.media <= 1);
  const h = resumenLongitudinalHTML(d);
  assert.match(h, /data-naturaleza="medicion"/);
  assert.match(h, /data-naturaleza="inferencia"/);
  assert.match(h, /tras 7 días o más/);
  assert.doesNotMatch(h, /diagn[oó]stic/i);
  assert.match(COMO_LEER, /no prueba que una cause la otra/);
  for (const t of ['observacion', 'medicion', 'inferencia', 'hipotesis', 'decision']) assert.match(COMO_LEER, new RegExp(`data-naturaleza="${t}"`));
  assert.match(LEYENDA_EVOLUCION, /Intervalo de 95 %/);
  assert.match(resumenLongitudinalHTML({ habilidades: [], sesiones: 0, calidad: null }), /nb-vacio/, 'estado vacío');
  const pantalla = leer('src/panel/panel-pantalla.js');
  assert.doesNotMatch(pantalla, /fetch\(/, 'el panel sigue sin pedir nada a la red');
  assert.match(leer('src/app.js'), /resumenLongitudinal: enEstudio\(\) \? null :/);
});

test('sesiones: qué se midió, cuántas respuestas válidas, apoyo marcado y qué falta', () => {
  const filas = [
    { actividad: 'ACT-02', apoyo: 'verbal' },
    { actividad: 'ACT-02', omision: true },
    { actividad: 'ACT-07', apoyo: 'ninguno' },
    { actividad: 'ACT-07', fallo_tecnico: true },
  ];
  const h = resumenSesionHTML({ registros_completos: false }, filas);
  assert.match(h, /Midió ACT-02, ACT-07/);
  assert.match(h, /2 de 4 ensayos con respuesta válida/);
  assert.match(h, /Apoyo marcado en 1 respuesta/);
  assert.match(h, /data-tono="atencion">Faltan los registros del terapeuta/);
  assert.match(resumenSesionHTML({ registros_completos: true }, []), /Registros completos/);
  assert.match(resumenSesionHTML({}, [], { resumida: true }), /Solo el resumen/);
});

test('biblioteca educativa: lo experimental se distingue y las compuertas de ACT-18, 19 y 20 no cambian', () => {
  const prot = j('config/actividades-prototipo.json').actividades;
  const ids = Object.keys(fichas).sort();
  const acts = actividadesDelCatalogo({ ids, fichas, items, mapa, prototipos: prot, variantes: [{ actividad: 'ACT-18', estado: 'aprobada' }, { actividad: 'ACT-18', estado: 'borrador' }] });
  const de = (id) => acts.find((a) => a.id === id);
  assert.equal(de('ACT-02').experimental, false);
  assert.equal(estadoDe('ACT-02'), 'piloto');
  assert.ok(acts.filter((a) => a.estado !== 'piloto').every((a) => a.experimental), 'todo lo que no es el piloto es experimental');
  assert.equal(de('ACT-18').enlace, '#prototipo?actividad=ACT-18', 'ACT-18 sigue por la compuerta del prototipo');
  assert.equal(de('ACT-20').enlace, '#ninos', 'ACT-20 se usa desde el plan de cada niño');
  assert.equal(de('ACT-18').variantes, 1, 'solo las aprobadas');
  assert.match(de('ACT-18').revision, /sin aprobación de los revisores/);
  assert.ok(de('ACT-02').habilidades.some((h) => h.id === 'HAB-CR-01'));
  const h = catalogoEducativoHTML(acts);
  assert.equal((h.match(/data-actividad-catalogo=/g) ?? []).length, acts.length);
  assert.equal((h.match(/data-experimental/g) ?? []).length, acts.filter((a) => a.experimental).length);
  for (const campo of ['Habilidad', 'Complejidad', 'Adaptaciones', 'Materiales', 'Variantes', 'Revisión', 'Procedencia']) assert.match(h, new RegExp(`<dt>${campo}</dt>`));
});

test('catálogo de modelos: 31 componentes, ninguno validado con niños, ningún exploratorio recomienda', () => {
  // 27 hasta la etapa 2; MOD-28 (robustez, L10) y MOD-29 (calibración del motor, L11) describen y no recomiendan.
  // MOD-30 (préstamo entre actividades) y MOD-31 (rachas), rediseño R6: también describen y no recomiendan.
  assert.equal(MODELOS.length, 31);
  assert.ok(!MODELOS.some((m) => m.tipo === 'exploratorio' && m.uso === 'recomendaciones'));
  // Lote L7: la vista de los usuarios muestra solo los que están en uso (8 respaldan el motor y 14 describen);
  // los 9 que esperan datos o están en diseño no quedan expuestos sin uso.
  const enUsoN = MODELOS.filter((m) => m.estado === 'motor' || m.estado === 'implementado').length;
  assert.equal(enUsoN, 22);
  const h = catalogoModelosHTML();
  assert.equal((h.match(/data-modelo=/g) ?? []).length, 22);
  assert.equal((h.match(/No validado con niños/g) ?? []).length, 22);
  assert.match(h, /Validados con niños<\/dt><dd class="nb-kpi-valor">0</);
  assert.equal((h.match(new RegExp(USO_MODELO.recomendaciones, 'g')) ?? []).length - 1, MODELOS.filter((m) => m.uso === 'recomendaciones').length, 'la etiqueta solo en los que recomiendan (más la opción del filtro)');
  assert.doesNotMatch(h, new RegExp(USO_MODELO.ninguno), 'ningún componente sin uso a la vista');
  for (const id of ['MOD-09', 'MOD-11', 'MOD-13', 'MOD-14', 'MOD-15', 'MOD-16', 'MOD-23', 'MOD-24', 'MOD-27']) assert.doesNotMatch(h, new RegExp(`data-modelo="${id}"`), id);
  assert.match(h, /data-modelos-fuera>9 componentes más esperan datos del piloto/);
  // En el entorno de revisión, los especialistas ven los 9 aparte, con lo que los desbloquearía.
  const r = catalogoModelosHTML(MODELOS, { revision: true });
  assert.equal((r.match(/data-modelo-pendiente=/g) ?? []).length, 9);
  assert.equal((r.match(/data-modelo=/g) ?? []).length, 22);
  for (const campo of ['Propósito', 'Datos', 'Requisitos', 'Funcionamiento', 'Resultado', 'No puede concluir', 'Implementación', 'Validación']) assert.match(h, new RegExp(`<dt>${campo}</dt>`));
});

test('ajustes: cada cosa en su renglón; las direcciones de siempre siguen; contraste y texto solo en las pantallas del adulto', () => {
  const ids = GRUPOS_AJUSTES.map(([id]) => id);
  for (const id of ['preferencias', 'personas', 'modo', 'privacidad', 'ia', 'datos', 'tableta']) assert.ok(ids.includes(id), `#ajustes?seccion=${id}`);
  assert.equal(new Set(ids).size, ids.length);
  const raiz = { dataset: {} };
  aplicarPreferenciasVisuales({ contraste: 'alto', texto: 'grande' }, raiz);
  assert.deepEqual({ ...raiz.dataset }, { contraste: 'alto', texto: 'grande' });
  aplicarPreferenciasVisuales({ contraste: '', texto: 'otro' }, raiz);
  assert.deepEqual({ ...raiz.dataset }, {}, 'valores desconocidos se quitan');
  const css = leer('src/diseno/sistema.css');
  for (const regla of css.match(/html\[data-(texto|contraste)[^{]*\{/g)) assert.match(regla, /\.adulto/, `solo el adulto: ${regla}`);
  const p = leer('src/personas-pantalla.js');
  assert.match(p, /data-preferencia="\$\{nombre\}"/);
  assert.match(p, /<div id="ajustes-\$\{cual\}">\$\{cuerpo\[cual\]\(\)\}<\/div>/, 'solo se dibuja la sección pedida, con su id de siempre');
  assert.match(p, /if \(cual === 'datos'\) ctx\.bindRegistro\?\.\(app/, 'exportar e importar funcionan también desde Ajustes');
  assert.match(leer('src/app.js'), /aplicarPreferenciasVisuales\(\{ contraste: prefs\.get\(CLAVE_CONTRASTE/);
});

test('niños: resumen del padrón sin datos de identidad y consentimiento separado de la navegación', () => {
  const h = resumenPadronHTML([{ codigo: 'a', consentimiento: 'vigente' }, { codigo: 'b', consentimiento: 'retirado' }]);
  assert.match(h, /Inscritos<\/dt><dd class="nb-kpi-valor">2/);
  assert.doesNotMatch(h, />a<|>b</);
  const src = leer('src/ninos-pantalla.js');
  assert.match(src, /<details class="nino-consentimiento"><summary>Cambiar<\/summary>/, '«Retirar» no queda al lado de «Panel»');
  assert.match(src, /class="peligro" data-cambiar="retirado"/);
  assert.match(src, /nb-tabla-apilable/);
});
