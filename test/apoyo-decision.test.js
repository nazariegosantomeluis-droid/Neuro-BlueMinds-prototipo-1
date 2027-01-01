// v8 (docs/design/redesign/v8-apoyo-a-la-decision.md): la propuesta donde se decide, la nota de la sesión,
// las preguntas y el informe. Todo sale de lo registrado y de las mismas reglas: aquí se comprueba que no se
// inventa nada, que no se empuja a aceptar y que lo que R16 oculta sigue oculto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { enLlano, enLista, nombresDe } from '../src/llano.js';
import { notaDeSesion, notaHTML, enlazarNota } from '../src/nota-sesion.js';
import { propuestasDeSesion, proximaHTML } from '../src/inteligencia/proxima-sesion.js';
import { recomendacionHTML, MOTIVOS_NO, PREPARAN_EXPEDIENTE, destinoDe } from '../src/inteligencia/aprendizaje-pantalla.js';
import { asistenteHTML, resultadoHTML } from '../src/ia/asistente-pantalla.js';
import { PREGUNTA_TAREA } from '../src/ia/asistente-lateral.js';
import { TAREAS_EDUCATIVAS } from '../src/ia/tareas.js';
import { informeHTML } from '../src/inteligencia/evolucion-pantalla.js';
import { tiraHTML } from '../src/caratula.js';
import { porActividadHTML } from '../src/panel/panel-pantalla.js';
import { iconoSVG } from '../src/ninos-pantalla.js';
import { analizar } from '../src/inteligencia/motor.js';
import { historialDelNino } from '../src/panel/panel.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const j = (f) => JSON.parse(leer(f));
const fichas = Object.fromEntries(readdirSync(new URL('../fichas/', import.meta.url)).filter((f) => /^ACT-\d+\.json$/.test(f)).map((f) => [f.slice(0, 6), j(`fichas/${f}`)]));
const mapa = j('config/mapa-habilidades.json');
const demo = j('config/demo-historia.json');
const sesiones = demo.sesiones.map((s) => ({ ...s, codigo_nino: 'demo-nino' }));
const ensayos = demo.ensayos.map((r) => ({ ...r, codigo_nino: 'demo-nino' }));
const vacio = { contexto: null, objetivos: [], registros: [], decisiones: [], plan: null };
const T = Date.parse('2026-12-30T12:00:00Z');
const analisis = () => analizar({ historial: historialDelNino({ codigo: 'demo-nino', sesiones, ensayos, fichas, items: [] }), fichas, mapa, nino: { codigo: 'demo-nino' }, guardado: vacio, estudio: false, ahora: T });
const memoria = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const REC = { id: 'REC-1', regla: 'REC-04', tipo: 'subir_dificultad', actividad: 'ACT-07', banda: 'B1', bandaPropuesta: 'B2', que: 'Subir ACT-07 (Cambio de criterio) a B2.', porque: 'La banda parece fácil (MOD-20).', datos: [{ etiqueta: 'Aciertos', valor: '18 de 20', tipo: 'medido' }, { etiqueta: 'Seguimiento P(L)', valor: '100 %', tipo: 'hipotesis' }], incertidumbre: { nivel: 'media', detalle: '' }, esperado: 'x', evaluacion: { criterio: 'c', sesiones: 1 }, version: 't', modelos: ['MOD-20'] };

test('en llano: los códigos se cambian por el nombre conocido y lo desconocido no se inventa', () => {
  const n = nombresDe({ a: { id: 'ACT-07', nombre: 'Cambia la regla' } });
  assert.equal(enLlano('Repaso de ACT-07 (Cambio de criterio de clasificación) hoy (MOD-20, MOD-07).', n), 'Repaso de «Cambia la regla» hoy.');
  assert.equal(enLlano('Repaso de ACT-99 (Otra).', n), 'Repaso de ACT-99 (Otra).');
  assert.equal(enLlano('en 1 sesiones y 11 sesiones'), 'en 1 sesión y 11 sesiones');
  assert.equal(enLista(['agua', 'pan', 'imán']), 'agua, pan e imán');
  assert.equal(enLista(['agua', 'hielo']), 'agua y hielo');
});

test('la propuesta no empuja a aceptar: tres respuestas iguales, ninguna elegida, y el motivo es opcional', () => {
  const h = recomendacionHTML(REC, { nombres: { 'ACT-07': 'Cambia la regla' } });
  assert.match(h, /Subir «Cambia la regla» a B2\./);
  const decidir = h.slice(h.indexOf('<form class="decidir"'), h.indexOf('</form>'));
  assert.doesNotMatch(decidir, /class="primario"|checked|type="submit"/, 'nada destacado ni marcado, e Intro no decide');
  for (const d of ['aceptada', 'modificada', 'rechazada']) assert.match(decidir, new RegExp(`data-decision="${d}"`));
  for (const m of MOTIVOS_NO) assert.ok(decidir.includes(m));
  // Los códigos y los modelos siguen ahí para auditar, plegados.
  const aLaVista = h.slice(0, h.indexOf('rec-tecnico'));
  assert.match(aLaVista, /18 de 20/);
  assert.doesNotMatch(aLaVista, /MOD-20|P\(L\)|100 %/, 'la probabilidad de un modelo sin validar no se enseña como certeza');
  assert.match(h, /rec-tecnico[\s\S]*Cálculos del motor[\s\S]*100 %[\s\S]*Regla REC-04/);
});

test('para la próxima sesión: respeta el orden del motor y deja aparte lo que solo prepara el expediente', () => {
  const r = analisis();
  const quedan = propuestasDeSesion(r);
  assert.ok(quedan.length >= 1);
  assert.ok(quedan.every((x) => !PREPARAN_EXPEDIENTE.includes(x.regla)));
  assert.deepEqual(quedan.map((x) => x.id), r.recomendaciones.filter((x) => !PREPARAN_EXPEDIENTE.includes(x.regla)).map((x) => x.id));
  const h = proximaHTML({ analisis: r, codigo: 'demo-nino', nombres: nombresDe(fichas) });
  assert.equal((h.match(/data-recomendacion=/g) ?? []).length, 1, 'de una en una');
  assert.doesNotMatch(h.slice(0, h.indexOf('<details')), /ACT-\d|MOD-|REC-\d\d/);
  // Decididas todas, no queda nada que mostrar.
  const nada = { ...r, recomendaciones: r.recomendaciones.map((x) => ({ ...x, decidida: true })), oportunidades: { alternativas: [] } };
  assert.equal(proximaHTML({ analisis: nada, codigo: 'demo-nino' }), '');
  assert.equal(destinoDe({ regla: 'REC-11' }, 'x').href, '#aprendizaje?nino=x&vista=plan');
  assert.match(leer('src/app.js'), /proxima: !estudio && historia\.length > 0/, 'en el estudio el motor no se usa');
});

test('la nota dice solo lo registrado, coincide con los ensayos y señala lo que falta', () => {
  const s = { ...sesiones.at(-1), inicio: '2026-11-12T10:00:00', fin: '2026-11-12T10:24:00' };
  const suyos = ensayos.filter((r) => r.sesion_id === s.sesion_id);
  const n = notaDeSesion({ sesion: s, ensayos: suyos, fichas });
  assert.match(n.lineas[0], /^Sesión del 12 de noviembre de 2026, de 10:00 a 10:24\.$/);
  const regla = suyos.filter((r) => r.actividad === 'ACT-07' && !r.omision);
  assert.ok(n.texto.includes(`${regla.filter((r) => r.acierto).length} aciertos sin apoyo en ${regla.length} respuestas`));
  assert.match(n.texto, /Participación: 5 de 6\./);
  assert.match(n.texto, /Lo que observé:\n$/, 'la interpretación queda vacía para el terapeuta');
  assert.deepEqual(n.falta, ['El nivel de apoyo de la sesión.']);
  assert.doesNotMatch(n.texto, /mejor|empeor|progres|logr|diagn|ACT-\d/i);
  const sin = notaDeSesion({ sesion: { inicio: 'x', terminada_antes: true }, ensayos: [], fichas });
  assert.deepEqual(sin.falta, ['La sesión no tiene ensayos guardados.', 'La participación.', 'Por qué terminó antes.']);
});

test('la nota respeta R16: sin indicadores solo cuenta los ensayos', () => {
  const s = sesiones.at(-1);
  const n = notaDeSesion({ sesion: s, ensayos: ensayos.filter((r) => r.sesion_id === s.sesion_id), fichas, resultados: false, decisiones: [{ decision: 'aceptada', fecha: T, recomendacion: { que: 'Bajar' } }] });
  assert.doesNotMatch(n.texto, /acierto|respuesta|banda|Propuesta/i);
  assert.match(n.texto, /30 ensayos/);
  const app = leer('src/app.js');
  assert.match(app, /if \(!s \|\| !s\.codigo_nino \|\| enEstudio\(\)\) return null;/);
  assert.match(app, /resultados: resultadosVisibles\(s\)/);
});

test('la nota no se guarda en la tableta: se copia o se descarga, y si no se puede copiar queda seleccionada', async () => {
  assert.doesNotMatch(leer('src/nota-sesion.js'), /setItem|localStorage|indexedDB|fetch\(/);
  const oyente = () => ({ addEventListener(_, f) { this.f = f; } });
  const [copiar, bajar, estado] = [oyente(), oyente(), {}];
  const texto = { value: 'nota', focus() {}, select() { this.sel = true; } };
  const caja = { dataset: { nota: 'S1' }, querySelector: (q) => ({ '[data-nota-texto]': texto, '[data-nota-estado]': estado, '[data-nota-copiar]': copiar, '[data-nota-descargar]': bajar })[q] };
  const pasos = [];
  enlazarNota({ querySelectorAll: () => [caja] }, { descargar: (n, t) => pasos.push([n, t]), auditar: (...a) => pasos.push(a), portapapeles: { writeText: async () => { throw new Error(); } } });
  await copiar.f();
  assert.ok(texto.sel);
  assert.match(estado.textContent, /quedó seleccionado/);
  bajar.f();
  assert.deepEqual(pasos, [['nota-S1.txt', 'nota'], ['nota_sesion', { sesion: 'S1', accion: 'descargar' }]], 'la auditoría no lleva el texto');
  assert.match(notaHTML({ lineas: [], falta: [], texto: '<b>' }, { id: 'x' }), /&lt;b&gt;/);
});

test('las diez tareas son preguntas; sin IA contesta la tableta y nada lleva a un botón apagado', () => {
  assert.deepEqual(Object.keys(PREGUNTA_TAREA).sort(), Object.keys(TAREAS_EDUCATIVAS).sort());
  for (const p of Object.values(PREGUNTA_TAREA)) assert.match(p, /^¿.+\?$/);
  const h = asistenteHTML({ analisis: analisis(), storage: memoria(), codigo: 'demo-nino', modo: 'clinico', servicio: null, redactor: null, biblioteca: { prototipos: { actividades: [{ id: 'ACT-02', nombre: 'Imagen' }] } }, nombres: nombresDe(fichas) });
  for (const k of Object.keys(TAREAS_EDUCATIVAS)) assert.equal((h.match(new RegExp(`data-tarea="${k}"`, 'g')) ?? []).length, 1, k);
  assert.doesNotMatch(h, /data-pedir|disabled|data-governance|docs\//);
  assert.match(h, /Modelo de IA externo: apagado/);
  assert.match(h, /data-consentimiento="1"/, 'el permiso de la familia sigue a la mano');
});

test('la respuesta separa lo registrado de lo que se puede leer y marca lo que escribió una IA', () => {
  const bloques = [{ tipo: 'interpretacion', texto: 'Quizá', verificado: true }, { tipo: 'dato', texto: '3 de 5', verificado: false }];
  const h = resultadoHTML({ ok: true, origen: 'ia', proveedor: 'X', bloques, avisos: [] });
  assert.ok(h.indexOf('Lo que se registró') < h.indexOf('Cómo se puede leer'));
  assert.match(h, /data-naturaleza="hecho"[\s\S]*3 de 5 <span class="etiqueta">números sin verificar/);
  assert.match(h, /Borrador generado por IA \(X\)/);
  assert.doesNotMatch(resultadoHTML({ ok: true, origen: 'local', bloques, avisos: [] }), /Borrador generado por IA/);
  assert.match(resultadoHTML({ ok: true, simulado: true, bloques, avisos: [] }), /Respuesta SIMULADA/);
});

test('el informe pone lo medido en una tabla y la lectura del sistema aparte, con lugar para la firma', () => {
  const r = analisis();
  const h = informeHTML({ analisis: r, mapa, guardado: vacio, codigo: 'demo-nino', ahora: T, nombres: nombresDe(fichas) });
  assert.equal((h.match(/<th scope="row">/g) ?? []).length, r.perfil.habilidades.filter((x) => (x.n ?? 0) > 0).length);
  for (const x of r.perfil.habilidades.filter((y) => (y.n ?? 0) > 0)) assert.ok(h.includes(`${x.a} de ${x.n}`), x.id);
  assert.ok(h.indexOf('Lo que se midió') < h.indexOf('Cómo lo lee el sistema'));
  assert.match(h, /no es una evaluación ni un diagnóstico/);
  assert.match(h, /Revisó[\s\S]*Cédula/);
  assert.doesNotMatch(h, /\b1 sesiones|>Hecho</);
});

test('la tira de ensayos: una marca por ensayo, sin depender del color y neutra cuando no hay indicadores', () => {
  const base = ensayos.find((r) => r.acierto && !r.omision);
  const e = [base, { ...base, acierto: false }, { ...base, acierto: false, omision: true, t_toque: null }];
  const h = tiraHTML(e);
  assert.match(h, /aria-label="3 ensayos en orden: 1 acierto en 2 respuestas"/);
  assert.equal((h.match(/class="t-otra" d="([^"]+)"/)[1].match(/M/g) ?? []).length, 2, 'la otra respuesta va partida');
  const n = tiraHTML(e, { neutra: true });
  assert.match(n, /t-neutra/);
  assert.doesNotMatch(n, /t-acierto|t-otra|acierto/);
  assert.equal(tiraHTML([]), '');
});

test('las ocho figuras de los niños conservan su nombre y su contorno', () => {
  for (const icono of ['circulo', 'cuadrado', 'triangulo', 'estrella', 'rombo', 'corazon', 'luna', 'hexagono']) {
    const h = iconoSVG({ icono, color: 'verde' }, 40);
    assert.match(h, /<path d="M[^"]{60,}"/, icono);
    assert.match(h, /stroke="#1d2226"/);
  }
  assert.doesNotMatch(leer('src/activities/patron.js'), /ninos-pantalla/, 'las figuras de la tarea del niño son otras');
});

test('avance empieza por cada actividad, en palabras y con su nombre; las fases sin indicadores no entran (R16)', () => {
  const historial = historialDelNino({ codigo: 'demo-nino', sesiones, ensayos, fichas, items: [] });
  const config = j('fichas/sesion.json');
  const h = porActividadHTML(historial, { fichas, config });
  assert.match(h, /<h2 id="act-ACT-07">Cambia la regla<\/h2>\s*<p class="nb-dicho">Sesión 12: 27 aciertos en 30 respuestas\. En la 11, 26 en 30\.<\/p>/);
  assert.doesNotMatch(h, /mejor|empeor|subi|baj/i, 'con dos conteos no se dice que cambió');
  assert.doesNotMatch(h, /sesion=DN-0[1-8]"/, 'solo la fase 3');
  assert.match(h, /<a href="#sesiones\?sesion=DN-12"/);
  assert.equal(porActividadHTML(historial.slice(0, 5), { fichas, config }), '');
  assert.match(leer('src/panel/panel-pantalla.js'), /\$\{clinico && !enPanel \? porActividadHTML\(/, 'nunca en el modo de estudio; en el panel lateral no se repite lo de la hoja');
  assert.match(leer('src/app.js'), /porActividad: estudio \? '' : porActividadHTML\(historial, \{ fichas: state\.fichas, config: state\.sesion, nivel: 3 \}\)/, 'v9: va en la parte Avance de la hoja, con la misma regla');
});
