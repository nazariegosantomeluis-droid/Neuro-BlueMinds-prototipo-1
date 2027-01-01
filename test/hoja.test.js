// v9 «Una hoja por niño» (docs/design/redesign/v9-una-hoja.md): dónde está cada cosa, el panel, la historia, el
// buscador, los niños de lado a lado y la lista de Ajustes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lugarDe, mismaHoja, pasosDelPanel } from '../src/lugares.js';
import { rutaVistaHTML, PARTES_NINO } from '../src/perfil-nino.js';
import { rutaDelNino } from '../src/ruta-nino.js';
import { historiaDelNino, historiaCortaHTML, historiaHTML } from '../src/su-historia.js';
import { buscar, buscadorHTML, indiceDelBuscador, normalizar, resultadosHTML } from '../src/buscador.js';
import { cualesSeVen } from '../src/arrastre-ninos.js';
import { centroHTML, destacadoDe, ordenarNinos } from '../src/inicio-centro.js';
import { ajustesHTML, filasAjustes, GRUPOS_AJUSTES, resumenPreferencias } from '../src/personas-pantalla.js';
import { fijarEnPanel, navHTML } from '../src/paginas.js';
import { GLOSARIO } from '../src/ayuda.js';
import { PASOS_CAMBIO } from '../src/recorrido.js';

const leer = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const css = leer('src/diseno/hoja.css').replace(/\/\*[\s\S]*?\*\//g, '');

// ---------- Lugares ----------
test('las direcciones de siempre de un niño se abren sobre su hoja', () => {
  for (const h of ['#panel?nino=A', '#aprendizaje?nino=A&vista=mapa', '#modelos?nino=A', '#clinico?nino=A', '#perfil?nino=A&vista=consentimiento', '#perfil?nino=A&vista=historia', '#perfil?nino=A&sesion=S-1']) {
    assert.deepEqual(lugarDe(h), { hoja: 'nino:A', panel: true, codigo: 'A', base: '#perfil?nino=A' }, h);
  }
  assert.equal(lugarDe('#perfil?nino=A').panel, false);
  assert.equal(lugarDe('#perfil?nino=A&parte=plan').panel, false, 'una parte es la hoja, no un panel');
  assert.equal(lugarDe('#ajustes').panel, false);
  assert.equal(lugarDe('#ajustes?seccion=datos').panel, true);
  for (const h of ['#inicio', '#modelos', '#panel', '#galeria?actividad=ACT-02', '#inicio?ir=nueva-sesion&nino=A', '', null]) assert.equal(lugarDe(h), null, String(h));
  assert.equal(lugarDe('#perfil?nino=A%201').base, '#perfil?nino=A%201');
});

test('misma hoja: solo entre lo de un mismo niño o dentro de Ajustes', () => {
  assert.equal(mismaHoja('#perfil?nino=A', '#aprendizaje?nino=A&vista=plan'), true);
  assert.equal(mismaHoja('#perfil?nino=A', '#sesiones?sesion=S-1'), true);
  assert.equal(mismaHoja('#perfil?nino=A', '#perfil?nino=B'), false);
  assert.equal(mismaHoja('#ajustes', '#sesiones?sesion=S-1'), false);
  assert.equal(mismaHoja('#inicio', '#perfil?nino=A'), false);
});

test('«Cerrar» regresa a la hoja por el mismo camino, a uno o a varios paneles de distancia', () => {
  const hoja = lugarDe('#perfil?nino=A');
  const p1 = lugarDe('#perfil?nino=A&vista=historia');
  assert.equal(pasosDelPanel(p1, { ...hoja, pasos: 0 }), 1);
  assert.equal(pasosDelPanel(lugarDe('#perfil?nino=A&sesion=S'), { ...p1, pasos: 1 }), 2);
  assert.equal(pasosDelPanel(p1, null), 0, 'se llegó directo: cerrar pone la hoja en su lugar');
  assert.equal(pasosDelPanel(p1, { ...lugarDe('#perfil?nino=B'), pasos: 0 }), 0);
  assert.equal(pasosDelPanel(p1, { ...p1, pasos: 0 }), 0);
  assert.equal(pasosDelPanel(hoja, { ...p1, pasos: 1 }), 0);
});

test('dentro de un panel no se repite la barra; y el panel lo vacía el bloqueo por PIN', () => {
  fijarEnPanel(true);
  assert.equal(navHTML('inicio'), '');
  fijarEnPanel(false);
  assert.match(navHTML('inicio'), /No es una herramienta diagnóstica/);
  const app = leer('src/app.js');
  const ruta = app.slice(app.indexOf('function route() {'));
  assert.ok(ruta.indexOf('fijarEnPanel(false)') < ruta.indexOf('return pedirPin()'), 'la pantalla del PIN siempre lleva la marca y el aviso');
  assert.ok(ruta.indexOf('return pedirPin()') < ruta.indexOf('prepararLugar(ruta, params)'), 'nada se dibuja antes del PIN');
  assert.ok(ruta.indexOf('rutaPermitida(almacen.persona, ruta)') < ruta.indexOf('prepararLugar(ruta, params)'), 'ni antes de revisar el rol');
  const panel = leer('src/hoja-lateral.js');
  assert.match(panel, /createElement\('dialog'\)/, 'es un <dialog>: lo cierra cerrarVentanas()');
  assert.match(panel, /showModal\(\)/, 'modal: lo de abajo no recibe foco ni toques');
  assert.match(panel, /d\.oncancel = /, 'Escape y «Atrás» del sistema');
});

// ---------- La hoja ----------
const ruta = (extra = {}) => rutaDelNino({ codigo: 'A', objetivos: [], sesiones: [{ codigo_nino: 'A', registros_completos: 'true' }], ...extra });
test('la hoja: cinco partes con su título, en el orden del índice, y cada sección se alcanza desde alguna', () => {
  const h = rutaVistaHTML({ codigo: 'A', ruta: ruta(), sesiones: 3, serie: '<i></i>', decisiones: 2, ultimaDecision: 'La última, el 3 de mayo', historia: '<ul></ul>', consentimiento: 'Vigente', porActividad: '<p>x</p>' });
  assert.deepEqual([...h.matchAll(/<section class="nb-parte" id="parte-(\w+)"/g)].map((m) => m[1]), PARTES_NINO.map((p) => p.id));
  const vistas = new Set([...h.matchAll(/data-seccion-nino="(\w+)"/g)].map((m) => m[1]));
  // Lo que se junta en un panel (Lista, Mapa, Detalle) solo necesita un renglón.
  const juntas = new Set();
  for (const s of PARTES_NINO.flatMap((p) => p.secciones)) {
    if (['ruta', 'plan'].includes(s.id)) continue;
    if (s.juntas) {
      if (vistas.has(s.id)) juntas.add(s.juntas);
      continue;
    }
    assert.ok(vistas.has(s.id), s.id);
  }
  assert.deepEqual([...juntas].sort(), ['comparar', 'habilidad']);
  assert.match(h, /data-agregar-objetivo>Agregar un objetivo</);
  assert.match(h, /ni un diagnóstico/, 'el límite va junto a los resultados');
});

test('lo que falta se ve al llegar: permiso suspendido y registros, arriba de todo', () => {
  const h = rutaVistaHTML({ codigo: 'A', ruta: ruta(), sesiones: 2, permiso: 'Participación suspendida', consentimiento: 'Suspendido', registrosPendientes: 1, pendientes: [{ id: 'S-9', numero: 9 }], proxima: true });
  const [permiso, registro, proxima] = ['data-falta-permiso', 'data-falta-registro', 'data-proxima-sesion'].map((x) => h.indexOf(x));
  assert.ok(permiso > 0 && permiso < registro && registro < proxima);
  assert.match(h, /Faltan los registros de la sesión 9/);
  assert.match(h, /href="#sesiones\?sesion=S-9" data-falta-registro/);
  assert.match(h, /nb-falta">Suspendido</, 'y también en Su ficha');
});

test('un niño nuevo no ve cajas vacías: cada parte dice qué hacer', () => {
  const h = rutaVistaHTML({ codigo: 'A', ruta: ruta({ sesiones: [] }), consentimiento: 'Vigente' });
  assert.match(h, /Después de la primera verás aquí cómo le fue/);
  assert.match(h, /Con uno o dos basta para empezar/);
  assert.match(h, /Aquí verás un punto por cada una/);
  assert.doesNotMatch(h, /data-seccion-nino="(habilidades|panel|modelos|recomendaciones)"/, 'sin sesiones no se ofrecen gráficas vacías');
});

test('en las fases sin indicadores (R16) la hoja lo dice, en vez de parecer vacía', () => {
  const h = rutaVistaHTML({ codigo: 'A', ruta: ruta(), sesiones: 4, recientes: [{ id: 'S-4', fecha: '3 may', ensayos: 30 }], consentimiento: 'Vigente' });
  assert.match(h, /Última sesión: 3 may/);
  assert.match(h, /Los aciertos se muestran solo en la fase 3 del Protocolo/);
  assert.doesNotMatch(h, /Todavía no hay sesiones/);
});

test('en el estudio la hoja no enlaza el motor ni habla de resultados', () => {
  const h = rutaVistaHTML({ codigo: 'A', ruta: ruta({ estudio: true }), estudio: true, sesiones: 2, recientes: [{ id: 'S-1', fecha: '3 may', ensayos: 30 }], consentimiento: 'Vigente' });
  assert.deepEqual([...h.matchAll(/id="parte-(\w+)"/g)].map((m) => m[1]), ['resumen', 'avance', 'ficha']);
  assert.doesNotMatch(h, /#aprendizaje|#modelos|#clinico|vista=historia|acierto/);
  assert.match(h, /id="parte-resumen"[\s\S]*El Protocolo fija las sesiones[\s\S]*id="parte-avance"/, 'Resumen no queda vacío');
  const app = leer('src/app.js');
  assert.match(app, /params\.get\('vista'\) === 'historia' && !enEstudio\(\)/, 'ni escribiendo la dirección');
  assert.match(app, /historia: estudio \? '' : historiaCortaHTML/);
});

// ---------- Su historia ----------
const DIA = 86400000;
const T = Date.UTC(2026, 10, 12, 18);
const entradas = () =>
  historiaDelNino({
    codigo: 'A',
    nombres: { 'ACT-07': 'Cambia la regla' },
    sesiones: [
      { id: 'S-1', numero: 1, inicio: new Date(T - 20 * DIA).toISOString(), ensayos: 30, conteo: null },
      { id: 'S-2', numero: 2, inicio: new Date(T).toISOString(), ensayos: 60, conteo: { aciertos: 48, respuestas: 58 }, pendiente: true },
      { id: 'S-3', numero: 3, inicio: '', ensayos: 5, conteo: null },
    ],
    decisiones: [{ decision: 'aceptada', fecha: T - DIA, recomendacion: { que: 'Repasar ACT-07 (MOD-03).' } }],
    objetivos: [{ id: 'O', descripcion: 'Seguir <dos> reglas.', creado: T - 9 * DIA, actualizado: T - 2 * DIA, estado: 'logrado' }],
    registros: [{ tipo: 'generalizacion', fecha: T - 3 * DIA, situacion: 'Guardó sus juguetes', contexto: 'Casa', fuente: 'familia' }, { tipo: 'contexto_sesion', fecha: T }],
    compartido: { fecha: T - 4 * DIA },
  });

test('su historia junta todo lo que tiene fecha, de lo más reciente a lo más antiguo, sin inventar fechas', () => {
  const xs = entradas();
  assert.deepEqual(xs.map((x) => x.titulo), ['Sesión 2', 'De acuerdo con la propuesta', 'Objetivo logrado', 'Guardó sus juguetes', 'Compartiste un resumen con su familia', 'Objetivo nuevo', 'Sesión 1']);
  assert.equal(xs[0].detalle, '48 aciertos en 58 respuestas');
  assert.equal(xs.at(-1).detalle, '30 ensayos', 'sin resultados visibles (R16) solo se cuentan los ensayos');
  assert.match(xs[1].detalle, /Repasar «Cambia la regla»/);
  assert.equal(xs[3].detalle, 'Casa, lo contó su familia', 'cada dato dice de dónde sale');
});

test('su historia se escapa, avisa lo que falta y se puede filtrar', () => {
  const h = historiaHTML(entradas());
  assert.doesNotMatch(h, /<dos>/);
  assert.match(h, /Faltan registros/);
  assert.deepEqual([...h.matchAll(/data-filtro-historia="(\w+)" aria-pressed="(\w+)"/g)].map((m) => `${m[1]} ${m[2]}`), ['todo true', 'sesion false', 'plan false', 'familia false']);
  assert.equal((h.match(/data-mes/g) ?? []).length, 2, 'por mes');
  assert.equal((historiaCortaHTML(entradas()).match(/data-entrada/g) ?? []).length, 4);
  assert.equal(historiaCortaHTML([]), '');
  assert.match(historiaHTML([]), /Todavía no hay nada con fecha/);
  assert.doesNotMatch(historiaHTML(entradas().filter((x) => x.tipo === 'sesion')), /data-filtro-historia/, 'con un solo tipo no hay nada que filtrar');
});

// ---------- Buscador ----------
const indice = (extra = {}) =>
  indiceDelBuscador({
    ninos: [{ codigo: 'A', nombre: 'Estrella verde' }, { codigo: 'B', nombre: 'Luna azul', sePuede: false }],
    sesiones: [{ id: 'S-12', codigo: 'A', numero: 12, fecha: '12 de noviembre' }],
    actividades: [{ id: 'ACT-07', nombre: 'Cambia la regla' }],
    ajustes: filasAjustes().flatMap(([, xs]) => xs),
    glosario: GLOSARIO,
    ...extra,
  });
const primero = (q, o) => buscar(indice(), q, o)[0];

test('el buscador entiende otras palabras y los nombres de las versiones anteriores', () => {
  const casos = {
    reporte: 'Informe de avance', 'imprimir pdf': 'Informe de avance', sugerencias: 'Todas las propuestas', 'lo uso en mi dia': 'Fuera de la tableta', consentimiento: 'Permisos', 'mapa de habilidades': 'Cada habilidad: mapa',
    papás: 'Resumen para su familia', calibrar: 'Calibrar la pantalla', CALIBRACIÓN: 'Calibrar la pantalla', respaldo: 'Copias, exportar e importar', contraseña: 'Mi PIN', 'letra grande': 'Letra, contraste y movimiento', padrón: 'Niños inscritos', 'act-07': 'Cambia la regla', 'sesion 12': 'Sesión 12', estrella: 'Estrella verde',
  };
  for (const [q, t] of Object.entries(casos)) assert.equal(primero(q)?.titulo, t, q);
  assert.match(primero('TR').titulo, /^TR: Tiempo de respuesta$/, 'las abreviaturas se explican ahí mismo');
});

test('el niño abierto va primero; quien no puede tener sesión no la ofrece; en el estudio no aparece el motor', () => {
  assert.equal(primero('informe', { actual: 'B' }).linea, 'Luna azul');
  assert.equal(primero('informe', { actual: 'A' }).linea, 'Estrella verde');
  assert.deepEqual(buscar(indice(), 'preparar la sesion').filter((x) => x.titulo === 'Preparar la sesión').map((x) => x.linea), ['Estrella verde']);
  const estudio = indice({ estudio: true }).map((x) => x.href).join(' ');
  assert.doesNotMatch(estudio, /#aprendizaje|#modelos\?|#clinico/);
});

test('sin resultados se dice qué probar; lo escrito se escapa; antes de escribir hay a dónde ir', () => {
  assert.deepEqual(buscar(indice(), 'zzzz'), []);
  assert.deepEqual(buscar(indice(), '   '), []);
  assert.match(resultadosHTML([], '<img src=x>'), /No encontré «&lt;img src=x&gt;»/);
  assert.equal(resultadosHTML([], ''), '');
  assert.ok(buscar(indice(), 'a').length <= 8);
  const h = buscadorHTML({ preguntasHTML: '<section>P</section>' });
  for (const href of ['#ayuda', '#sesiones']) assert.ok(h.includes(`href="${href}"`), href);
  assert.match(h, /role="search"/);
  assert.match(h, /role="status" data-buscar-cuenta/);
  assert.equal(normalizar('  Niño ÁRBOL, 2!'), 'nino arbol 2');
});

test('todo lo que el buscador encuentra de un niño existe como sección de su página', () => {
  const hrefs = PARTES_NINO.flatMap((p) => p.secciones).map((s) => s.href('A'));
  for (const x of indice().filter((y) => y.codigo === 'A' && !/ir=nueva-sesion|sesiones\?/.test(y.href))) assert.ok(hrefs.includes(x.href), x.href);
});

// ---------- Niños ----------
test('Niños: el orden es fijo y destaca en su lugar a quien tiene algo por completar o al más reciente', () => {
  const a = { codigo: '1', nombre: 'Luna azul', ultima: '2026-11-10' };
  const b = { codigo: '2', nombre: 'Círculo rojo', ultima: '2026-11-01' };
  const d = { codigo: '3', nombre: 'Estrella verde', ultima: '2026-10-01', falta: 'Faltan registros' };
  assert.deepEqual(ordenarNinos([a, d, b]).map((n) => n.nombre), ['Círculo rojo', 'Estrella verde', 'Luna azul']);
  assert.equal(destacadoDe([a, b, d]), '3');
  assert.equal(destacadoDe([a, b]), '1');
  assert.equal(destacadoDe([]), null);
  const h = centroHTML({ lista: [a, b, d] });
  assert.equal((h.match(/data-destacado/g) ?? []).length, 1);
});

test('Niños: con más de cinco se arrastra, y también hay botones y lista (WCAG 2.5.7)', () => {
  const lista = Array.from({ length: 12 }, (_, k) => ({ codigo: `c${k}`, nombre: `N${String(k).padStart(2, '0')}`, color: 'azul' }));
  const h = centroHTML({ lista });
  assert.match(h, /data-cuantos="muchos" tabindex="0" aria-label="Niños\. Se desplaza de lado"/);
  assert.match(h, /data-mover="-1" disabled>Anteriores<[\s\S]*data-cuales>1 a 5 de 12<[\s\S]*data-mover="1">Siguientes<[\s\S]*href="#inicio\?ver=lista"/);
  assert.doesNotMatch(h, /data-destacado/, 'todas las columnas iguales');
  const enLista = centroHTML({ lista, enLista: true });
  assert.equal((enLista.match(/data-nino-lista/g) ?? []).length, 12);
  assert.match(enLista, /<h1>Niños<\/h1>/);
  assert.match(enLista, /data-filtrar-ninos/);
  assert.doesNotMatch(centroHTML({ lista: lista.slice(0, 5) }), /data-mover/);
});

test('cuáles se ven al mover la lista', () => {
  const v = (scrollLeft, total = 12) => cualesSeVen({ scrollLeft, clientWidth: 1340, columna: 268, total });
  assert.deepEqual([v(0), v(268), v(1340), v(99999)].map((x) => `${x.desde}-${x.hasta}`), ['1-5', '2-6', '6-10', '8-12']);
  assert.deepEqual(cualesSeVen({ scrollLeft: 0, clientWidth: 0, columna: 0, total: 3 }), { desde: 0, hasta: 0 });
});

// ---------- Ajustes ----------
test('Ajustes: una lista que dice cómo está cada cosa y abre solo lo suyo', () => {
  const h = ajustesHTML({ calibrada: false, autoprueba: 'ok', preferencias: 'Letra grande', modo: 'Demostración', experto: 'Apagado', sesiones: 1, ninos: 3, aviso: 9 });
  for (const [id] of GRUPOS_AJUSTES) assert.ok(h.includes(`href="#ajustes?seccion=${id}" data-ir-ajuste="${id}"`), id);
  assert.match(h, /nb-falta">Sin calibrar</);
  assert.match(h, /nb-fila-valor">1 sesión</);
  assert.match(h, /nb-falta">9 días sin exportar</);
  assert.doesNotMatch(h, /<(input|select|textarea|form)\b/, 'ningún control suelto en la lista');
  const hrefs = filasAjustes().flatMap(([, xs]) => xs.map((x) => x.href));
  assert.equal(new Set(hrefs).size, hrefs.length);
  assert.ok(hrefs.length <= 17);
  // Lo que no se sabe no se dice.
  assert.doesNotMatch(ajustesHTML({}), /nb-fila-valor/);
});

test('Ajustes: las preferencias en una frase', () => {
  assert.equal(resumenPreferencias(), 'Normal');
  assert.equal(resumenPreferencias({ contraste: 'alto', texto: 'muy-grande', movimiento: 'reducido' }), 'Letra muy grande, contraste alto, sin movimiento');
  assert.equal(resumenPreferencias({ contraste: 'alto' }), 'Contraste alto');
});

// ---------- Estilos y alcance ----------
test('hoja.css: solo el espacio del adulto, tokens, sin bucles y con duraciones del sistema', () => {
  assert.doesNotMatch(css, /@keyframes|infinite/);
  assert.doesNotMatch(css, /\.(nino|stage|estimulo|opcion|muestra)(?![\w-])/, 'sin selectores de la pantalla del niño');
  assert.doesNotMatch(css, /--(cm|objetivo|opcion|lado)\s*:/);
  for (const t of css.match(/transition:[^;]+;/g) ?? []) assert.match(t, /var\(--nb-(rapido|medio|lento)\)/, t);
  const sueltos = [...css.matchAll(/^\s*(?!--)([\w-]+):[^;]*(#[0-9a-f]{3,8})/gim)].map((m) => m[2].toLowerCase());
  assert.deepEqual([...new Set(sueltos)].filter((c) => c !== '#ffffff'), []);
  for (const f of css.match(/font-size: [^;]+;/g)) assert.match(f, /--escala/, f);
  assert.match(leer('sw-archivos.json'), /src\/diseno\/hoja\.css/, 'disponible sin conexión');
});

test('los módulos nuevos son del adulto: la pantalla del niño y el motor de ensayos no los conocen', () => {
  for (const f of ['src/engine/trial.js', 'src/engine/quality.js']) assert.doesNotMatch(leer(f), /hoja-lateral|lugares|buscador|arrastre/);
  const lateral = leer('src/hoja-lateral.js');
  for (const [, n] of lateral.matchAll(/duration: (\d+)/g)) assert.ok(Number(n) >= 150 && Number(n) <= 450, n);
});

test('quien ya usaba la versión anterior ve una sola vez qué cambió de lugar; quien empieza, no', () => {
  assert.equal(PASOS_CAMBIO.length, 2);
  // Cada nombre viejo que menciona se encuentra de verdad.
  for (const [q, t] of [['Sugerencias', 'Todas las propuestas'], ['Mapa de habilidades', 'Cada habilidad: mapa'], ['Sesiones', 'Todas las sesiones']]) {
    assert.ok(PASOS_CAMBIO[1].texto.includes(`«${q}»`), q);
    assert.ok(buscar(indice(), q).some((x) => x.titulo === t), q);
  }
  for (const n of PARTES_NINO.map((p) => p.nombre)) assert.ok(PASOS_CAMBIO[0].texto.includes(n), n);
  const app = leer('src/app.js');
  assert.match(app, /const visto = \(\) => \{\s*prefs\.set\('nbm\.recorrido', 'visto'\);\s*prefs\.set\(CLAVE_CAMBIO, 'visto'\);/, 'hacer el recorrido nuevo ya cuenta');
  assert.match(app, /pasos: PASOS_CAMBIO, enfocar: false/, 'no mueve el foco');
  // Las dos preferencias nuevas son de la tableta: no guardan nada de un niño.
  assert.match(app, /const CLAVE_CAMBIO = 'nbm\.cambio-v9';/);
  assert.match(app, /prefs\.set\(CLAVE_INICIO, ver === 'lista' \? 'lista' : ''\);/);
});

test('imprimir desde un panel imprime el panel, sin la hoja de abajo y sin repetirse en cada página', () => {
  const papel = css.slice(css.lastIndexOf('@media print'));
  assert.match(papel, /> :not\(dialog\.nb-lateral\),[\s\S]*display: none !important/);
  assert.match(papel, /dialog\.nb-lateral\[open\] \{\s*position: absolute;[\s\S]*height: auto;\s*overflow: visible;/);
});
