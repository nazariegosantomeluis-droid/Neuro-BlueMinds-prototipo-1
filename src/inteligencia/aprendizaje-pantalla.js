// Pantalla #aprendizaje?nino=CÓDIGO&vista=… (etapa 7): espacio de trabajo del profesional con el
// motor de inteligencia adaptativa. Vistas: resumen, habilidades, recomendaciones, plan, contexto y
// decisiones; cada una tiene su enlace (se puede volver con «Atrás» y compartir la vista).
//
// Solo fuera del modo de estudio. Describe y propone para la sesión siguiente; nada de esta pantalla
// cambia una sesión en curso, la regla C8 ni la envolvente. Todo lo que escribe el profesional va al
// almacén cifrado de la tableta (src/inteligencia/almacen-aprendizaje.js) y se muestra escapado.
import { porQueCambio, porQueCambioHTML } from './por-que-cambio.js';
import { ordenSesion, ordenSesionHTML } from './orden-sesion.js';
import { quePasaria } from './que-pasaria.js';
import { borradorResumen, compartirResumen, leerResumenCompartido, retirarResumen, NOTA_MAXIMA, ResumenError, PIE_FAMILIA } from '../familia-resumen.js';
import { resumenFamiliaHTML } from '../familia-pantalla.js';
import { evidenciaDe } from './evidencia.js';
import { LADOS } from './robustez.js';
import { esc, navHTML } from '../paginas.js';
import { botonOrigenHTML, enlazarOrigen } from '../trazabilidad-pantalla.js';
import { analizar } from './motor.js';
import { PROCEDENCIA } from './parametros.js';
import { ESTADOS_HABILIDAD } from './perfil.js';
import { ESTADOS_DIFICULTAD } from './dificultad.js';
import { TIPOS } from './recomendador.js';
import { DECISIONES, nuevaDecision, DecisionError } from './decisiones.js';
import { ESTADOS_MODELO, modeloPorId } from './registro-modelos.js';
import * as A from './almacen-aprendizaje.js';
import { ETIQUETA_PROCEDENCIA } from './aprendizaje-pantalla-comun.js';
import { mapaHTML, enlazarMapa } from './mapa-pantalla.js';
import { evolucionHTML, informeHTML, informeDescargable } from './evolucion-pantalla.js';
import { icono } from '../diseno/iconos.js';
import { contar, revelar } from '../diseno/movimiento.js';
import { cargarBiblioteca } from '../biblioteca/biblioteca-pantalla.js';
import { puedeUsarse, nivelDe, NOMBRE_NIVEL } from '../biblioteca/compuerta-prototipos.js';
import { esNinoDemo } from '../ninos.js';
import { asistenteHTML, enlazarAsistente } from '../ia/asistente-pantalla.js';
import { hoyLocal } from '../fecha-local.js';
import { enLlano, nombresDe } from '../llano.js';

export const VISTAS = [
  ['resumen', 'Perfil', 'oportunidad', 'Cada habilidad'],
  ['mapa', 'Mapa', 'mapa', 'Cada habilidad'],
  ['recomendaciones', 'Recomendaciones', 'ia', 'Todas las propuestas'],
  ['evolucion', 'Evolución', 'evolucion', 'Comparar dos fechas'],
  ['plan', 'Plan', 'plan', 'Objetivos'],
  ['generalizacion', 'Lo uso en mi día', 'oportunidad', 'Fuera de la tableta'],
  ['contexto', 'Contexto', 'recurso', 'Contexto'],
  ['familia', 'Para la familia', 'recurso', 'Resumen para su familia'],
  ['decisiones', 'Decisiones', 'lista', 'Lo que has decidido'],
  ['informe', 'Informe', 'informe', 'Informe de avance'],
  ['asistente', 'Asistente IA', 'ia', 'Preguntas sobre su trabajo'],
  ['habilidades', 'Lista', 'lista', 'Cada habilidad'],
];

export { ETIQUETA_PROCEDENCIA };
const INCERTIDUMBRE = { baja: 'Hay pocas dudas', media: 'Hay algunas dudas', alta: 'Hay muchas dudas' };
const ESTADO_COBERTURA = { cubierto: 'Con actividad', brecha: 'Sin actividad todavía', fuera_de_alcance: 'Fuera de la tableta', sin_habilidades: 'Sin habilidades' };

let mapaCache = null;
export async function cargarMapaHabilidades(fetcher = globalThis.fetch) {
  mapaCache ??= await (await fetcher('config/mapa-habilidades.json', { cache: 'no-store' })).json();
  return mapaCache;
}

const fecha = (t) => (t ? new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const hrefVista = (codigo, vista) => `#aprendizaje?nino=${encodeURIComponent(codigo)}&vista=${vista}`;

export const datoHTML = (d) =>
  `<li class="dato-motor"><span class="dato-etiqueta">${esc(d.etiqueta)}</span><span class="dato-valor">${esc(d.valor)}</span><span class="procedencia" data-procedencia="${esc(d.tipo)}" title="${esc(PROCEDENCIA[d.tipo] ?? '')}">${esc(ETIQUETA_PROCEDENCIA[d.tipo] ?? d.tipo)}</span>${d.fuente ? `<span class="dato-fuente">${esc(d.fuente)}</span>` : ''}</li>`;
const datosHTML = (ds) => (ds?.length ? `<ul class="datos-motor">${ds.map(datoHTML).join('')}</ul>` : '');

function segmentosHTML(codigo, actual) {
  return `<nav class="segmentos" aria-label="Vistas del plan de aprendizaje">${VISTAS.map(([id, l, ic]) => `<a href="${hrefVista(codigo, id)}"${id === actual ? ' aria-current="page"' : ''}>${icono(ic)}<span>${l}</span></a>`).join('')}</nav>`;
}

// ---------- Recomendaciones ----------
// MOD-28: qué tan firme es la decisión (margen, previas y predicción). No cambia la recomendación.
// F4: de dónde viene la práctica que recomienda la regla (icono y texto, nunca solo color).
const ICONO_EVIDENCIA = { pbe: '◆◆◆', general: '◆◆◇', consenso: '◆◇◇', propuesta: '◇◇◇' };
export function evidenciaEtiquetaHTML(regla) {
  const e = evidenciaDe(regla);
  return `<p class="rec-evidencia" data-evidencia="${esc(e.id)}"><span aria-hidden="true">${ICONO_EVIDENCIA[e.id]}</span> ${esc(e.nombre)}</p>`;
}

// L12: qué dicen otros componentes descriptivos sobre la misma serie.
const MARCA_LECTURA = { coincide: '✓ Coincide', discrepa: '✗ En contra', neutra: '– Neutra', sin_datos: '… Sin datos' };
export function concordanciaHTML(c) {
  return `<section class="rec-concordancia" data-concordancia="${c.discrepan ? 'discrepa' : c.coinciden ? 'coincide' : 'neutra'}">
      <h4>Qué dicen otros modelos</h4>
      <p>${esc(c.resumen)}</p>
      <ul>${c.lecturas.map((l) => `<li data-lectura="${esc(l.estado)}"><strong>${esc(MARCA_LECTURA[l.estado])}</strong> · ${esc(l.componente)}: ${esc(l.texto)}</li>`).join('')}</ul>
      <p class="meta">${esc(c.limite)}</p>
    </section>`;
}

export function robustezHTML(rb) {
  return `<section class="rec-robustez" data-robustez="${esc(rb.firmeza)}">
      <h4>Qué tan firme es</h4>
      <ul>${rb.resumen.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      <details><summary>Las cuatro previas</summary><table class="tabla-compacta"><caption>Misma decisión con otras previas razonables</caption><thead><tr><th scope="col">Previa</th><th scope="col">P(sobre el umbral alto)</th><th scope="col">P(bajo el umbral bajo)</th><th scope="col">Resultado</th></tr></thead><tbody>${rb.sensibilidad.map((s) => `<tr><td>${esc(s.nombre)}</td><td>${Math.round(100 * s.pAlto)} %</td><td>${Math.round(100 * s.pBajo)} %</td><td>${esc(LADOS[s.lado])}</td></tr>`).join('')}</tbody></table></details>
      <p class="meta">${esc(rb.componente)}, ${esc(rb.limite)}</p>
    </section>`;
}

// Motivos que se pueden elegir de un toque al decir que no. Los escribe la persona solo si quiere.
export const MOTIVOS_NO = Object.freeze(['No coincide con lo que veo', 'Ahora no es el momento', 'Ya lo trabajamos fuera de la tableta']);

// A dónde lleva una propuesta aceptada que no es un cambio de nivel.
const DESTINO = { 'REC-10': ['plan', 'Abrir sus objetivos'], 'REC-11': ['plan', 'Elegir sus objetivos'], 'REC-12': ['contexto', 'Contar cómo se comunica'] };
export const destinoDe = (r, codigo) => (DESTINO[r.regla] && codigo ? { href: hrefVista(codigo, DESTINO[r.regla][0]), texto: DESTINO[r.regla][1] } : null);

// A la vista, lo que se contó y su margen; los modelos (probabilidades, BKT), en «Detalle técnico», porque
// un «100 %» de un modelo sin validar se lee como certeza.
const aLaVista = (d) => ['medido', 'observacion', 'observado', 'contexto'].includes(d.tipo) || /^Precisión/.test(d.etiqueta);

// Una propuesta del motor (v8): qué, por qué y la decisión, que siempre es de la persona. Los datos, la
// evidencia y la incertidumbre están a un toque, en «En qué se basa». conOrigen: si las respuestas que la
// respaldan se pueden abrir. nombres: { ACT-07: 'Cambia la regla' }. codigo: el del niño, para sus enlaces.
export function recomendacionHTML(r, { decision = null, evaluacion = null, conOrigen = false, nombres = {}, codigo = null, nivel = 'h3' } = {}) {
  const ev = r.evaluacion ?? {};
  const modelos = (r.modelos ?? []).map((id) => `${id} ${modeloPorId(id)?.nombre ?? ''}`).join('; ');
  const cambia = r.bandaPropuesta && r.actividad;
  const t = (x) => esc(enLlano(x, nombres));
  const destino = destinoDe(r, codigo);
  const e = evidenciaDe(r.regla);
  const datos = (r.datos ?? []).map((d) => ({ ...d, etiqueta: enLlano(d.etiqueta, nombres), valor: enLlano(d.valor, nombres) }));
  // Los tres botones pesan lo mismo a propósito: ninguno se sugiere (docs/research, reglas de la IA en el flujo clínico).
  return `<article class="recomendacion" data-recomendacion="${esc(r.id)}" data-tipo="${esc(r.tipo)}">
    <${nivel} class="rec-que">${t(r.que)}</${nivel}>
    <p class="rec-porque">${t(r.porque)}</p>
    ${r.robustez?.disponible && r.robustez.fragil ? '<p class="rec-aviso">Con pocas respuestas más, esta propuesta podría cambiar.</p>' : ''}
    ${r.ventaja ? `<dl class="rec-comparacion"><div><dt>Qué aporta</dt><dd>${t(r.ventaja)}</dd></div><div><dt>Qué limita</dt><dd>${t(r.limite)}</dd></div></dl>` : ''}
    ${
      decision
        ? `<p class="rec-decidida" role="status"><strong>${esc({ aceptada: 'De acuerdo', modificada: 'Con cambios', rechazada: 'No, por ahora' }[decision.decision])}</strong>, ${fecha(decision.fecha)}.${decision.modificacion ? ` ${esc(decision.modificacion)}` : ''}${decision.motivo ? ` ${esc(decision.motivo)}` : ''}</p>
      ${decision.decision === 'aceptada' && cambia ? `<div class="acciones"><button type="button" class="primario" data-preparar="${esc(r.actividad)}|${esc(r.bandaPropuesta)}">Preparar la sesión con este cambio</button></div>` : decision.decision !== 'rechazada' && destino ? `<div class="acciones"><a class="boton primario" href="${esc(destino.href)}">${esc(destino.texto)}</a></div>` : ''}`
        : `<form class="decidir" data-decidir="${esc(r.id)}">
      <div class="acciones">
        <button type="button" data-decision="aceptada">De acuerdo</button>
        <button type="button" data-abrir-decision="modificada" aria-expanded="false">Con cambios</button>
        <button type="button" data-abrir-decision="rechazada" aria-expanded="false">Ahora no</button>
      </div>
      <div data-solo="modificada" hidden><label class="campo">Qué vas a cambiar<textarea name="modificacion" rows="2" maxlength="500"></textarea></label><button type="button" data-decision="modificada">Guardar el cambio</button></div>
      <div data-solo="rechazada" hidden><fieldset><legend>¿Por qué? Puedes dejarlo en blanco.</legend>${MOTIVOS_NO.map((m) => `<label class="chip"><input type="radio" name="motivo" value="${esc(m)}"><span>${esc(m)}</span></label>`).join('')}</fieldset><button type="button" data-decision="rechazada">Guardar</button></div>
      <p class="error-campo" role="alert" hidden></p>
    </form>`
    }
    ${evaluacion ? evaluacionHTML(evaluacion) : ''}
    <details class="rec-explicacion">
      <summary>En qué se basa</summary>
      <h4>Lo que se registró</h4>${datosHTML(datos.filter(aLaVista))}
      ${conOrigen ? botonOrigenHTML(`recomendacion|${r.id}`, `la propuesta: ${enLlano(r.que, nombres)}`) : ''}
      <h4>Qué tan segura es</h4><p>${esc(INCERTIDUMBRE[r.incertidumbre?.nivel] ?? '')}. ${t(r.incertidumbre?.detalle ?? '')}</p>
      ${r.concordancia ? concordanciaHTML(r.concordancia) : ''}
      <h4>De dónde viene la práctica</h4>${evidenciaEtiquetaHTML(r.regla)}<p class="rec-nivel-evidencia" data-nivel-evidencia="${esc(e.id)}">${esc(e.detalle)} ${esc(e.umbrales)} ${t(r.fundamento || r.evidencia)}</p>
      <h4>Cómo se sabrá si sirvió</h4><p>${t(r.esperado)} ${t(ev.criterio ?? '')}${ev.sesiones ? ` Se revisa en ${ev.sesiones} ${ev.sesiones === 1 ? 'sesión' : 'sesiones'}.` : ''}</p>
      <details class="rec-tecnico"><summary>Detalle técnico</summary>
      ${datos.some((d) => !aLaVista(d)) ? `<h4>Cálculos del motor</h4>${datosHTML(datos.filter((d) => !aLaVista(d)))}` : ''}
      ${r.robustez?.disponible ? `<p><span class="etiqueta" data-firmeza="${esc(r.robustez.firmeza)}">${r.robustez.fragil ? 'Margen estrecho' : 'Margen amplio'}</span></p>${robustezHTML(r.robustez)}` : ''}
      <p class="meta">${esc(e.estado)} ${r.evidencia && r.evidencia !== r.fundamento ? esc(r.evidencia) : ''} Regla ${esc(r.regla)}, motor ${esc(r.version)}${modelos ? `. Componentes: ${esc(modelos)}` : ''}</p></details>
    </details>
  </article>`;
}

// Guarda la decisión al tocar un botón. alGuardar recibe la decisión ya registrada.
export function enlazarDecisiones(raiz, { recomendaciones, codigo, storage, persona = null, auditar = () => {}, ahora = () => Date.now(), alGuardar }) {
  for (const form of raiz.querySelectorAll('form[data-decidir]')) {
    const rec = recomendaciones.find((x) => x.id === form.dataset.decidir);
    if (!rec) continue;
    const abrir = [...form.querySelectorAll('[data-abrir-decision]')];
    for (const b of abrir)
      b.addEventListener('click', () => {
        const cual = b.getAttribute('aria-expanded') === 'true' ? null : b.dataset.abrirDecision;
        for (const x of abrir) x.setAttribute('aria-expanded', String(x.dataset.abrirDecision === cual));
        for (const caja of form.querySelectorAll('[data-solo]')) caja.hidden = caja.dataset.solo !== cual;
        form.querySelector('[data-solo]:not([hidden]) :is(textarea, input)')?.focus();
      });
    // Cada botón dice su decisión: la tecla Intro dentro de un campo nunca decide por la persona.
    form.addEventListener('submit', (ev) => ev.preventDefault());
    const decidir = (decision) => {
      const f = new FormData(form);
      const msg = form.querySelector('.error-campo');
      try {
        const d = nuevaDecision(rec, { codigo, decision, modificacion: decision === 'modificada' ? (f.get('modificacion') ?? '') : '', motivo: decision === 'rechazada' ? (f.get('motivo') ?? '') : '', persona, ahora: ahora() });
        A.guardarDecision(storage, d);
        auditar('aprendizaje_decision', { codigo, decision: d.decision, regla: rec.regla, recomendacion: rec.id, version: rec.version });
        alGuardar(d);
      } catch (err) {
        if (!(err instanceof A.AprendizajeError || err instanceof DecisionError)) throw err;
        msg.hidden = false;
        msg.textContent = err.message;
      }
    };
    for (const b of form.querySelectorAll('[data-decision]')) b.addEventListener('click', () => decidir(b.dataset.decision));
  }
}

function evaluacionHTML(e) {
  if (e.estado === 'pendiente') return `<p class="evaluacion" data-evaluacion="pendiente">Seguimiento: ${esc(e.texto)}</p>`;
  if (e.estado === 'sin_medida') return `<p class="evaluacion">${esc(e.texto)}</p>`;
  const g = (x) => (x.precision === null ? '—' : `${Math.round(100 * x.precision)} % (${x.aciertos} de ${x.n}${x.ic ? `; IC 95 % ${Math.round(100 * x.ic[0])} a ${Math.round(100 * x.ic[1])} %` : ''})`);
  const dir = { sube: 'Los intervalos no se solapan: después es mayor.', baja: 'Los intervalos no se solapan: después es menor.', se_solapa: 'Los intervalos se solapan: no hay diferencia clara.' }[e.direccion] ?? '';
  return `<div class="evaluacion" data-evaluacion="descrita"><p><strong>Lo que se observó.</strong> Precisión sin apoyo antes: ${esc(g(e.antes))}; después: ${esc(g(e.despues))}. ${esc(dir)} ${e.aplicada ? '' : 'Las sesiones posteriores no siguieron la recomendación tal cual.'}</p><p class="nota-modelo">${esc(e.texto)}</p></div>`;
}

// ---------- Vistas ----------
// Fase 2 (lote 2.4): «Qué tendría que pasar» en la próxima sesión para que cambie la sugerencia.
function condicionHTML(observaciones = [], d) {
  const q = d.actividad ? quePasaria(observaciones.filter((o) => o.actividad === d.actividad), { bandaFijada: d.fijada ?? null }) : null;
  return q ? `<p class="tm-condicion" data-que-pasaria><strong>Qué tendría que pasar.</strong> ${esc(q.texto)} <span class="etiqueta">hipótesis</span></p>` : '';
}

// ¿La propuesta nombra una habilidad o una actividad con respuestas? Si no, no hay ensayos que mostrar.
export const conRespuestas = (rec, perfil) => Boolean((rec.habilidad && perfil.habilidades.find((h) => h.id === rec.habilidad)?.n) || (rec.actividad && perfil.dificultad.find((d) => d.actividad === rec.actividad)?.n));

function resumenHTML(r, codigo, guardado, nombres = {}) {
  const p = r.perfil;
  const cuenta = Object.fromEntries(Object.keys(ESTADOS_HABILIDAD).map((k) => [k, p.habilidades.filter((h) => h.estado === k).length]));
  const primeras = r.recomendaciones.filter((x) => !x.decidida).slice(0, 3);
  const porRec = new Map(guardado.decisiones.map((d) => [d.recomendacion.id, d]));
  const alt = r.oportunidades?.alternativas ?? [];
  const pan = r.panorama;
  const nombreHab = (id) => p.habilidades.find((h) => h.id === id)?.nombre ?? id;
  return `
    <section class="oportunidad" aria-labelledby="ap-opo"><h2 id="ap-opo">Siguiente mejor oportunidad</h2>
      <p class="ayuda">Alternativas para comparar, ordenadas por criterios explícitos: ${esc((r.oportunidades?.criterios ?? []).join(', '))}. No es un itinerario: puedes elegir otra cosa.</p>
      ${alt.length ? `<div class="alternativas">${alt.map((a) => `<div class="alternativa" data-alternativa="${a.orden}"><p class="alt-orden">Opción ${a.orden}, ${esc(a.oportunidad === 'consolidar' ? 'Consolidar' : a.oportunidad === 'practicar' ? 'Practicar' : a.oportunidad === 'generalizar' ? 'Generalizar' : 'Observar más')}</p>${recomendacionHTML(a, { nombres, codigo, conOrigen: conRespuestas(a, p), decision: porRec.get(a.id), evaluacion: porRec.get(a.id) ? r.evaluaciones[porRec.get(a.id).id] : null })}</div>`).join('')}</div>` : '<p class="mensaje">No hay alternativas con los datos de hoy. Define un objetivo en «Objetivos» o registra sesiones.</p>'}
    </section>
    ${pan ? `<section aria-labelledby="ap-pan"><h2 id="ap-pan">Panorama</h2>
      <dl class="panorama">
        <div><dt>Habilidades trabajadas</dt><dd>${pan.trabajadas.length ? pan.trabajadas.map((t) => `${esc(t.nombre)} (${t.n} respuestas, ${t.sesiones} sesiones)`).join('; ') : 'Ninguna todavía'}</dd></div>
        <div><dt>Con evidencia consistente en la tarea</dt><dd>${pan.conEvidenciaConsistente.length ? pan.conEvidenciaConsistente.map((id) => esc(nombreHab(id))).join('; ') : 'Ninguna todavía'}</dd></div>
        <div><dt>Necesitan más observación</dt><dd>${pan.necesitanObservacion.length ? pan.necesitanObservacion.map((id) => esc(nombreHab(id))).join('; ') : 'Ninguna'}</dd></div>
        <div><dt>Objetivos activos</dt><dd>${guardado.objetivos.filter((o) => o.estado === 'activo').map((o) => esc(o.descripcion)).join('; ') || 'Ninguno'}</dd></div>
      </dl></section>` : ''}
    ${porQueCambioHTML([...new Set(p.observaciones.map((o) => o.actividad))].map((id) => porQueCambio(p.observaciones.filter((o) => o.actividad === id), { contextos: A.contextosDeSesion(guardado.registros) })), esc)}
    ${ordenSesionHTML(ordenSesion(p.dificultad, { objetivosActividades: guardado.objetivos.filter((o) => o.estado === 'activo').flatMap((o) => o.actividades ?? []) }), esc)}
    <section aria-labelledby="ap-prox"><h2 id="ap-prox">Para la próxima sesión</h2>
      ${primeras.length ? `<ol class="lista-recs">${primeras.map((x) => `<li><a href="${hrefVista(codigo, 'recomendaciones')}#${esc(x.id)}">${esc(enLlano(x.que, nombres))}</a> <span class="etiqueta">${esc(TIPOS[x.tipo])}</span></li>`).join('')}</ol>` : '<p class="mensaje">No hay recomendaciones pendientes.</p>'}
    </section>
    <section aria-labelledby="ap-dif"><h2 id="ap-dif">Dificultad de cada actividad</h2>
      ${p.dificultad.length ? `<ul class="tarjetas-motor">${p.dificultad.map((d) => `<li class="tarjeta-motor" data-dificultad="${esc(d.estado)}"><p class="tm-titulo"><strong>${esc(d.actividad)}</strong> ${d.banda ? `banda ${esc(d.banda)}${d.totalBandas ? ` de ${d.totalBandas}` : ''}` : ''}${d.fijada ? ', banda fijada por el terapeuta' : ''}</p><p class="tm-estado">${esc(ESTADOS_DIFICULTAD[d.estado])}</p><p>${esc(d.razones.join(' '))}</p>${condicionHTML(p.observaciones, d)}${d.n ? botonOrigenHTML(`dificultad|${d.actividad}`, `la dificultad de ${d.actividad}`) : ''}<details><summary>Datos</summary>${datosHTML(d.datos)}</details></li>`).join('')}</ul>` : '<p class="mensaje">Todavía no hay sesiones con ensayos.</p>'}
    </section>
    <section aria-labelledby="ap-hab"><h2 id="ap-hab">Habilidades en la tarea</h2>
      <ul class="conteos">${['consolidada', 'dominio_estadistico', 'emergente', 'en_aprendizaje', 'sin_datos', 'registro_profesional'].map((k) => `<li><span class="conteo">${cuenta[k]}</span> ${esc(ESTADOS_HABILIDAD[k])}</li>`).join('')}</ul>
      <p class="ayuda">«Dominio en la tarea» es acertar con el criterio en las actividades de la tableta; no es la competencia en la vida diaria. <a href="${hrefVista(codigo, 'habilidades')}">Ver el mapa de habilidades</a></p>
    </section>
    <section aria-labelledby="ap-plan"><h2 id="ap-plan">Plan</h2>
      <p>${guardado.plan ? `${esc(A.ESTADOS_PLAN[guardado.plan.estado])} el ${fecha(guardado.plan.fecha)}.` : 'Sin plan.'} ${guardado.objetivos.filter((o) => o.estado === 'activo').length} objetivos activos. <a href="${hrefVista(codigo, 'plan')}">Abrir el plan</a></p>
    </section>
    ${r.anomalias.length ? `<section aria-labelledby="ap-cal"><h2 id="ap-cal">Calidad del dato</h2><ul>${r.anomalias.map((a) => `<li>${esc(a.sesion_id)}, ${esc(a.actividad)}: ${esc(a.motivos.join(', '))}</li>`).join('')}</ul></section>` : ''}
    <ul class="avisos-motor">${p.avisos.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>`;
}

// Preparan el expediente (objetivos y contexto): no son de la próxima sesión y van después.
export const PREPARAN_EXPEDIENTE = Object.freeze(['REC-11', 'REC-12']);

function recomendacionesHTML(r, guardado, { nombres = {}, codigo = null } = {}) {
  const porRec = new Map(guardado.decisiones.map((d) => [d.recomendacion.id, d]));
  const una = (x) => `<li id="${esc(x.id)}">${recomendacionHTML(x, { conOrigen: conRespuestas(x, r.perfil), decision: porRec.get(x.id), evaluacion: porRec.get(x.id) ? r.evaluaciones[porRec.get(x.id).id] : null, nombres, codigo, nivel: 'h3' })}</li>`;
  const faltan = r.recomendaciones.filter((x) => !porRec.has(x.id));
  const deExpediente = faltan.filter((x) => PREPARAN_EXPEDIENTE.includes(x.regla));
  const deSesion = faltan.filter((x) => !PREPARAN_EXPEDIENTE.includes(x.regla));
  const ya = r.recomendaciones.filter((x) => porRec.has(x.id));
  return `
    <p class="entradilla">${faltan.length ? 'Nada cambia hasta que decidas.' : 'No hay propuestas por decidir con los datos de hoy.'}</p>
    ${deSesion.length ? `<h2 class="nb-rotulo">Para la próxima sesión</h2><ol class="nb-propuestas">${deSesion.map(una).join('')}</ol>` : ''}
    ${deExpediente.length ? `<h2 class="nb-rotulo">Para completar su expediente</h2><ol class="nb-propuestas">${deExpediente.map(una).join('')}</ol>` : ''}
    ${ya.length ? `<h2>Ya decidiste</h2><ol class="nb-propuestas">${ya.map(una).join('')}</ol>` : ''}
    <details class="bloqueadas"><summary>Lo que se descartó y por qué (${r.bloqueadas.length})</summary>
      ${r.bloqueadas.length ? `<ul>${r.bloqueadas.map((b) => `<li><strong>${esc(enLlano(b.que, nombres))}</strong> ${esc(enLlano(b.motivoBloqueo, nombres))} <span class="meta">Regla ${esc(b.bloqueadaPor)}</span></li>`).join('')}</ul>` : '<p>Ninguna propuesta se descartó.</p>'}
    </details>`;
}

function habilidadesHTML(r, mapa, codigo) {
  const porDominio = new Map(mapa.dominios.map((d) => [d.id, []]));
  for (const h of r.perfil.habilidades) porDominio.get(h.dominio)?.push(h);
  const cob = new Map(r.cobertura.map((c) => [c.dominio, c]));
  const sinTableta = r.perfil.habilidades.filter((h) => h.estado === 'registro_profesional' && mapa.habilidades.find((x) => x.id === h.id)?.estadoValidacion !== 'fuera_de_alcance');
  return `
    <p class="entradilla">El mapa no es un orden de desarrollo: elige en «Objetivos» qué trabajar con este niño. Cada estado es el de hoy y cambia con la siguiente sesión.</p>
    ${mapa.dominios
      .map((d) => {
        const hs = porDominio.get(d.id) ?? [];
        const c = cob.get(d.id);
        return `<section class="dominio" aria-labelledby="dom-${esc(d.id)}"><h2 id="dom-${esc(d.id)}">${esc(d.nombre)} <span class="etiqueta">${esc(ESTADO_COBERTURA[c?.estado] ?? '')}</span></h2><p class="ayuda">${esc(d.descripcion)}</p>
        ${hs
          .map((h) => {
            const def = mapa.habilidades.find((x) => x.id === h.id);
            return `<details class="habilidad" data-habilidad="${esc(h.id)}" data-estado="${esc(h.estado)}"><summary><span class="hab-nombre">${esc(h.nombre)}</span><span class="etiqueta">${esc(ESTADOS_HABILIDAD[h.estado])}</span></summary>
            <p><strong>Definición operacional.</strong> ${esc(def.definicionOperacional)}</p>
            <p>${esc((h.razones ?? []).join(' '))}</p>${datosHTML(h.datos)}${h.n ? botonOrigenHTML(`habilidad|${h.id}`, h.nombre) : ''}
            <p class="meta">${esc(h.id)}, actividades: ${esc((def.actividades ?? []).map((a) => a.id).join(', ') || 'ninguna')}, evidencia: ${esc(def.evidencia)}, estado: ${esc(def.estadoValidacion)}${def.sinActividad ? `, ${esc(def.sinActividad)}` : ''}</p></details>`;
          })
          .join('')}</section>`;
      })
      .join('')}
    ${
      sinTableta.length
        ? `<section aria-labelledby="ap-reg"><h2 id="ap-reg">Registrar una observación fuera de la tableta</h2>
      <form class="formulario-motor" data-registro>
        <label class="campo">Habilidad<select name="habilidad" required>${sinTableta.map((h) => `<option value="${esc(h.id)}">${esc(h.nombre)}</option>`).join('')}</select></label>
        <label class="campo">Nivel observado<select name="nivel" required>${Object.entries(A.NIVELES_REGISTRO).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
        <label class="campo">Qué observaste (sin datos que identifiquen)<textarea name="texto" rows="2" maxlength="300"></textarea></label>
        <p class="error-campo" role="alert" hidden></p>
        <div class="acciones"><button type="submit">Guardar la observación</button></div>
      </form></section>`
        : ''
    }
    <p class="meta"><a href="${hrefVista(codigo, 'decisiones')}">Componentes analíticos y su estado</a></p>`;
}

function planHTML(r, mapa, guardado, preseleccion = null) {
  const objetivos = guardado.objetivos;
  const nombre = (id) => mapa.habilidades.find((h) => h.id === id)?.nombre ?? id;
  const elegibles = mapa.habilidades.filter((h) => h.estadoValidacion !== 'fuera_de_alcance');
  const plan = guardado.plan;
  return `
    <section aria-labelledby="ap-obj"><h2 id="ap-obj" class="visualmente-oculto">Los de este niño</h2>
      ${
        objetivos.length
          ? `<ul class="objetivos">${objetivos
              .map((o) => {
                const h = r.perfil.habilidades.find((x) => x.id === o.habilidad);
                return `<li class="objetivo-plan" data-objetivo="${esc(o.id)}"><p><strong>${esc(o.descripcion)}</strong> <span class="etiqueta">${esc(A.ESTADOS_OBJETIVO[o.estado])}</span></p>
              <p class="meta">${esc(nombre(o.habilidad))}, ${esc(o.actividades.join(', ') || 'fuera de la tableta')}, hoy: ${esc(ESTADOS_HABILIDAD[h?.estado] ?? '—')}${o.criterio ? `, criterio: ${esc(o.criterio)}` : ''}${o.apoyos ? `, apoyos: ${esc(o.apoyos)}` : ''}</p>
              <div class="acciones">${['activo', 'pausado', 'logrado', 'retirado'].filter((e) => e !== o.estado).map((e) => `<button type="button" data-estado-objetivo="${esc(o.id)}|${e}">${e === 'activo' ? 'Activar' : e === 'pausado' ? 'Pausar' : e === 'logrado' ? 'Marcar logrado' : 'Retirar'}</button>`).join('')}</div></li>`;
              })
              .join('')}</ul>`
          : '<p class="entradilla">Todavía no tiene. Con uno o dos basta para empezar: qué quieres que logre y cómo se verá.</p>'
      }
      <form class="formulario-motor" data-objetivo-nuevo>
        ${objetivos.length ? '<h3>Otro objetivo</h3>' : ''}
        <label class="campo">Habilidad<select name="habilidad" required><option value="">Elige…</option>${mapa.dominios
          .map((d) => {
            const hs = elegibles.filter((h) => h.dominio === d.id);
            return hs.length ? `<optgroup label="${esc(d.nombre)}">${hs.map((h) => `<option value="${esc(h.id)}"${h.id === preseleccion ? ' selected' : ''}>${esc(h.nombre)}</option>`).join('')}</optgroup>` : '';
          })
          .join('')}</select></label>
        <label class="campo">Objetivo, con tus palabras<input name="descripcion" required maxlength="300"></label>
        <details><summary>Agregar criterio de logro y apoyos</summary><label class="campo">Criterio de logro<input name="criterio" maxlength="300" placeholder="Por ejemplo: 4 conceptos nuevos con el criterio de dominio"></label>
        <label class="campo">Apoyos<input name="apoyos" maxlength="300"></label></details>
        <p class="error-campo" role="alert" hidden></p>
        <div class="acciones"><button type="submit" class="primario">Agregar el objetivo</button></div>
      </form>
    </section>
    <details class="nb-abre"><summary>Aprobación del plan: ${plan ? esc(A.ESTADOS_PLAN[plan.estado]).toLowerCase() : 'en borrador'}</summary><section aria-labelledby="ap-aprob"><h2 id="ap-aprob" class="visualmente-oculto">Aprobación del plan</h2>
      <p>${plan ? `${esc(A.ESTADOS_PLAN[plan.estado])} el ${fecha(plan.fecha)}${plan.notas ? `: ${esc(plan.notas)}` : '.'}` : 'El plan está en borrador.'}</p>
      <form class="formulario-motor" data-plan>
        <label class="campo">Estado<select name="estado">${Object.entries(A.ESTADOS_PLAN).map(([k, l]) => `<option value="${k}"${plan?.estado === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="campo">Notas (opcional)<input name="notas" maxlength="500"></label>
        <p class="error-campo" role="alert" hidden></p>
        <div class="acciones"><button type="submit">Guardar el estado del plan</button></div>
      </form>
    </section></details>`;
}

function contextoHTML(guardado) {
  const c = guardado.contexto ?? {};
  const opcion = (obj, sel) => Object.entries(obj).map(([k, l]) => `<option value="${k}"${sel === k ? ' selected' : ''}>${l}</option>`).join('');
  return `
    <p class="entradilla">Lo que dicen o confirman quienes conocen al niño. Se usa para personalizar la presentación, nunca para medir de otra forma. No registres diagnósticos ni datos que lo identifiquen.</p>
    <form class="formulario-motor" data-contexto>
      <fieldset><legend>Cómo se comunica</legend>${Object.entries(A.COMUNICACION).map(([k, l]) => `<label class="chip"><input type="checkbox" name="comunicacion" value="${k}"${(c.comunicacion ?? []).includes(k) ? ' checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>
      <label class="campo">Intereses<input name="intereses" maxlength="300" value="${esc(c.intereses ?? '')}"></label>
      <label class="campo">Materiales que prefiere<input name="materiales" maxlength="300" value="${esc(c.materiales ?? '')}"></label>
      <label class="campo">Audio<select name="audio">${opcion(A.PREFERENCIA_AUDIO, c.sensorial?.audio)}</select></label>
      <label class="campo">Animación<select name="animacion">${opcion(A.PREFERENCIA_ANIMACION, c.sensorial?.animacion)}</select></label>
      <label class="campo">Otras preferencias sensoriales conocidas<input name="notasSensoriales" maxlength="300" value="${esc(c.sensorial?.notas ?? '')}"></label>
      <label class="campo">Accesibilidad<input name="accesibilidad" maxlength="300" value="${esc(c.accesibilidad ?? '')}"></label>
      <label class="campo">Contexto educativo<input name="contextoEducativo" maxlength="300" value="${esc(c.contextoEducativo ?? '')}"></label>
      <label class="campo">Apoyos que le sirven<input name="apoyos" maxlength="300" value="${esc(c.apoyos ?? '')}"></label>
      <label class="campo">Quién lo dio<select name="fuente"><option value="profesional"${c.fuente !== 'familia_confirmada' ? ' selected' : ''}>El profesional</option><option value="familia_confirmada"${c.fuente === 'familia_confirmada' ? ' selected' : ''}>La familia, confirmado por el profesional</option></select></label>
      <p class="error-campo" role="alert" hidden></p>
      <div class="acciones"><button type="submit" class="primario">Guardar el contexto</button></div>
    </form>
    ${c.fecha ? `<p class="meta">Guardado el ${fecha(c.fecha)}.</p>` : ''}`;
}

// MOD-29 (lote L11): calibración del motor con este niño.
export function calibracionHTML(c) {
  if (!c) return '';
  return `<section aria-labelledby="ap-calibracion" data-calibracion="${esc(c.estado)}"><h2 id="ap-calibracion">¿Acierta el motor en lo que espera?</h2>
      <p>${esc(c.lectura)}</p>
      ${c.n ? `<p class="meta">${c.dentro} de ${c.n} dentro del intervalo del ${Math.round(100 * c.esperado)} %${c.ic ? ` (intervalo de Wilson ${Math.round(100 * c.ic[0])} a ${Math.round(100 * c.ic[1])} %)` : ''}.</p>` : ''}
      <p class="meta">${esc(c.componente)}, ${esc(c.limite)}</p>
    </section>`;
}

function decisionesHTML(r, guardado) {
  const filas = [...guardado.decisiones].sort((a, b) => b.fecha - a.fecha);
  const resumen = Object.entries(r.resumenReglas);
  return `
    <p class="entradilla">Qué recomendó el motor, qué decidiste y qué se observó después. Las comparaciones son descriptivas: no prueban que la decisión causara el cambio.</p>
    <section aria-labelledby="ap-dec"><h2 id="ap-dec">Registro</h2>
      ${filas.length ? `<ul class="decisiones">${filas.map((d) => `<li><p><strong>${esc(DECISIONES[d.decision])}</strong> el ${fecha(d.fecha)}: ${esc(d.recomendacion.que)}</p>${d.modificacion ? `<p>Cambio: ${esc(d.modificacion)}</p>` : ''}${d.motivo ? `<p>Motivo: ${esc(d.motivo)}</p>` : ''}${evaluacionHTML(r.evaluaciones[d.id])}<p class="meta">Regla ${esc(d.recomendacion.regla)}, motor ${esc(d.versionMotor)}</p></li>`).join('')}</ul>` : '<p class="mensaje">Todavía no hay decisiones.</p>'}
    </section>
    ${calibracionHTML(r.calibracion)}
    ${resumen.length ? `<section aria-labelledby="ap-reglas"><h2 id="ap-reglas">Por regla</h2><ul>${resumen.map(([k, s]) => `<li>${esc(k)}: ${s.aceptada} aceptadas, ${s.modificada} modificadas, ${s.rechazada} rechazadas; ${s.descritas} con resultado descrito, ${s.enDireccionEsperada} en la dirección esperada.</li>`).join('')}</ul><p class="ayuda">Sirve para revisar las reglas en la próxima versión del motor. El motor no cambia sus reglas solo.</p></section>` : ''}
    <section aria-labelledby="ap-datos"><h2 id="ap-datos">Datos de aprendizaje de este niño</h2>
      <p class="ayuda">Objetivos, plan, contexto, observaciones y decisiones viven cifrados en esta tableta y no salen en los lotes del estudio.</p>
      <div class="acciones"><button type="button" data-exportar>Descargar (JSON)</button><button type="button" class="peligro" data-borrar>Borrar los datos de aprendizaje</button></div>
      <p class="mensaje" data-borrar-msg role="status"></p>
    </section>
    <details class="componentes"><summary>Componentes analíticos (${Object.keys(ESTADOS_MODELO).length} estados)</summary><p>El catálogo completo está en docs/models/catalogo-ampliado.md. Solo los componentes «Implementado en el motor» pueden respaldar recomendaciones.</p></details>`;
}

// ---------- Lote L8: resumen para la familia (plantillas cerradas, revisado y compartido por el terapeuta) ----------
function borradorDe(r, guardado, ctx, mapa, codigo) {
  const nombreActividad = (id) => ctx.fichas?.[id]?.nombre ?? id; // la familia lee el nombre, no el código
  const nombreHabilidad = (id) => mapa.habilidades.find((h) => h.id === id)?.nombre ?? id;
  return borradorResumen({ codigo, sesiones: (ctx.historial ?? []).map((h) => h.sesion).filter(Boolean), observaciones: r.perfil.observaciones, objetivos: guardado.objetivos, nombreActividad, nombreHabilidad });
}

export function paraLaFamiliaHTML(borrador, compartido) {
  const hoy = compartido
    ? `<section aria-labelledby="fam-hoy" data-resumen-compartido><h2 id="fam-hoy">Lo que ve la familia ahora</h2>
        <p class="meta">Compartido el ${esc(new Date(compartido.fecha).toLocaleDateString('es-MX'))}${compartido.por ? ` por ${esc(compartido.por)}` : ''}.</p>
        <ul>${compartido.lineas.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>${compartido.nota ? `<p><strong>Nota:</strong> ${esc(compartido.nota)}</p>` : ''}
        <div class="acciones"><button type="button" class="peligro" data-retirar-resumen>Dejar de compartir</button></div></section>`
    : '<p class="nb-info" data-sin-resumen>Todavía no compartes ningún resumen con la familia: en su espacio solo ve la participación.</p>';
  return `
    <p class="entradilla">Un resumen en lenguaje sencillo para el espacio de la familia. Lo arman plantillas cerradas, sin IA: describe con qué trabajó y dónde estuvo la última sesión respecto de su propia variación habitual. Nunca compara con otros niños ni califica de progreso o retroceso. Quita lo que no quieras compartir y, si quieres, añade una nota con tus palabras.</p>
    ${hoy}
    <div class="nb-familia-editor">
    <form class="formulario-motor" data-form-familia>
      <fieldset><legend>Borrador (elige qué compartir)</legend>
        ${borrador.lineas.map((l) => `<label class="chip-linea"><input type="checkbox" name="linea" value="${esc(l.id)}" checked> <span>${esc(l.texto)}</span></label>`).join('')}
      </fieldset>
      <label class="campo">Nota para la familia (opcional, sin datos que identifiquen)<textarea name="nota" rows="3" maxlength="${NOTA_MAXIMA}"></textarea></label>
      <p class="ayuda">${esc(borrador.pie)}</p>
      <p class="error-campo" role="alert" hidden></p>
      <div class="acciones"><button type="submit" class="primario">Compartir con la familia</button></div>
    </form>
    <aside class="nb-previa-familia" aria-labelledby="previa-familia-titulo"><h3 id="previa-familia-titulo">Así lo verá la familia</h3><p class="meta">Se actualiza al elegir líneas o escribir la nota. Todavía no se comparte.</p><div data-previa-familia aria-live="polite">${previaFamiliaHTML(borrador.lineas.map((l) => l.texto), '', borrador.pie)}</div></aside>
    </div>`;
}

// Fase 2 (lote 2.3, P-23): vista previa de lo que verá la familia, con el mismo componente que su espacio.
export const previaFamiliaHTML = (lineas, nota, pie) =>
  lineas.length || nota ? resumenFamiliaHTML({ fecha: Date.now(), por: '', lineas, nota, pie }).replace('id="fam-resumen"', 'id="previa-fam-resumen"').replace('aria-labelledby="fam-resumen"', 'aria-labelledby="previa-fam-resumen"').replace('Compartido el ', 'Al compartir llevará la fecha: ') : '<p class="nb-vacio-texto">Elige al menos una línea o escribe una nota.</p>';

// ---------- ACT-20 «Lo uso en mi día» ----------
function generalizacionHTML(guardado, mapa, act20, gate) {
  const registros = guardado.registros.filter((g) => g.tipo === 'generalizacion').sort((a, b) => b.fecha - a.fecha);
  const nombre = (id) => mapa.habilidades.find((h) => h.id === id)?.nombre ?? id;
  const opcion = (obj) => Object.entries(obj).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('');
  const hoy = hoyLocal();
  return `
    <p class="entradilla">Registra cuándo y dónde el niño usó fuera de la tableta una habilidad trabajada. Es una observación con su fuente, no una medición estandarizada.</p>
    <div class="nb-compuerta"><strong>${esc(act20.id)}, ${esc(NOMBRE_NIVEL[nivelDe(act20)])}</strong><span>${esc(gate.permitido ? gate.motivo || 'Revisada por los especialistas.' : gate.motivo)}</span></div>
    ${gate.permitido ? `<form class="formulario-motor" data-generalizacion>
      <label class="campo">Habilidad<select name="habilidad" required>${mapa.dominios.map((d) => { const hs = mapa.habilidades.filter((h) => h.dominio === d.id && h.estadoValidacion !== 'fuera_de_alcance'); return hs.length ? `<optgroup label="${esc(d.nombre)}">${hs.map((h) => `<option value="${esc(h.id)}"${h.id === 'HAB-AF-01' ? ' selected' : ''}>${esc(h.nombre)}</option>`).join('')}</optgroup>` : ''; }).join('')}</select></label>
      <label class="campo">Contexto<select name="contexto" required>${opcion(A.CONTEXTOS)}</select></label>
      <label class="campo">Situación<input name="situacion" required maxlength="300" placeholder="Por ejemplo: pidió agua en la comida con su pictograma"></label>
      <label class="campo">Apoyo<select name="apoyo" required>${opcion(A.APOYOS)}</select></label>
      <label class="campo">Observación (opcional, sin datos que identifiquen)<textarea name="observacion" rows="2" maxlength="500"></textarea></label>
      <label class="campo">Fuente<select name="fuente" required>${opcion(A.FUENTES)}</select></label>
      <label class="campo">Evidencia<select name="evidencia" required>${opcion(A.EVIDENCIAS)}</select></label>
      <label class="campo">Fecha<input type="date" name="fecha" required value="${hoy}" max="${hoy}"></label>
      <p class="error-campo" role="alert" hidden></p>
      <div class="acciones"><button type="submit" class="primario">Guardar el registro</button></div>
    </form>` : ''}
    <section aria-labelledby="ap-gen"><h2 id="ap-gen">Registros (${registros.length})</h2>
      ${registros.length ? `<ul class="decisiones">${registros.map((g) => `<li><p><strong>${esc(nombre(g.habilidad))}</strong>, ${esc(g.contexto)}, <time>${new Date(g.fecha).toLocaleDateString('es-MX')}</time></p><p>${esc(g.situacion)}${g.observacion ? `. ${esc(g.observacion)}` : ''}</p><p class="meta">${esc(g.nivel)}, ${esc(A.FUENTES[g.fuente] ?? g.fuente)}, ${esc(A.EVIDENCIAS[g.evidencia] ?? g.evidencia)}${g.demostracion ? ', demostración' : ''}</p></li>`).join('')}</ul>` : `<div class="nb-vacio">${icono('oportunidad')}<p>Todavía no hay registros. Aparecerán también en «Avance por periodo», dentro de Generalización, como observaciones con su fuente.</p></div>`}
    </section>`;
}

// ---------- Pantalla ----------
// ctx: { nino, historial, modo, fichas, storage, persona, auditar, preparar, descargar, params, ahora, mapa? }
export async function renderAprendizaje(app, ctx) {
  const vista = VISTAS.some(([v]) => v === ctx.params?.get('vista')) ? ctx.params.get('vista') : 'resumen';
  // Lote L5: dentro del perfil del niño la cabecera común lleva la ruta y las pestañas, y el título es la sección.
  const cabeceraNino = ctx.nino && ctx.modo !== 'estudio' ? (ctx.cabeceraNino?.(vista) ?? '') : '';
  const titulo = cabeceraNino ? (VISTAS.find(([v]) => v === vista)?.[3] ?? 'Plan de aprendizaje') : 'Plan de aprendizaje';
  const cab = (h) => `<div class="adulto ancho aprendizaje">${navHTML('ninos')}${cabeceraNino}<h1>${esc(titulo)}</h1>${h}</div>`;
  if (ctx.modo === 'estudio') {
    app.innerHTML = cab('<p class="mensaje">En el modo de estudio el motor adaptativo no se usa: el Protocolo fija lo que se hace en cada sesión.</p>');
    return null;
  }
  if (!ctx.nino) {
    app.innerHTML = cab('<p class="mensaje">Elige un niño en la lista de «Niños».</p>');
    return null;
  }
  const mapa = ctx.mapa ?? (await cargarMapaHabilidades());
  const codigo = ctx.nino.codigo;
  const guardado = A.leerTodo(ctx.storage, codigo);
  let r;
  try {
    r = analizar({ historial: ctx.historial, fichas: ctx.fichas, mapa, nino: ctx.nino, guardado, estudio: false, ahora: ctx.ahora?.() ?? Date.now() });
  } catch (e) {
    app.innerHTML = cab(`<p class="aviso" role="alert">No se pudo analizar: ${esc(e.message)}</p>`);
    return null;
  }
  const biblioteca = await (ctx.cargarBiblioteca ?? cargarBiblioteca)();
  const act20 = biblioteca.prototipos.actividades.find((a) => a.id === 'ACT-20');
  const redactor = vista === 'asistente' ? ((await ctx.leerRedactor?.()) ?? null) : null;
  const gate20 = puedeUsarse(act20, { modo: ctx.modo, conNino: !esNinoDemo(ctx.nino) });
  const total = ctx.historial.length;
  const periodo = Math.min(total, Math.max(1, Number(ctx.params?.get('hasta')) || total));
  const ahora = ctx.ahora?.() ?? Date.now();
  const nombres = nombresDe(ctx.fichas);
  const cuerpo = {
    resumen: () => resumenHTML(r, codigo, guardado, nombres),
    mapa: () => mapaHTML({ analisis: r, mapa, guardado, total, periodo: total }),
    recomendaciones: () => recomendacionesHTML(r, guardado, { nombres, codigo }),
    evolucion: () => evolucionHTML({ analisis: r, mapa, guardado, codigo, params: ctx.params }),
    informe: () => informeHTML({ analisis: r, mapa, guardado, codigo, ahora, nino: ctx.nino, nombres }),
    habilidades: () => habilidadesHTML(r, mapa, codigo),
    plan: () => planHTML(r, mapa, guardado, ctx.params?.get('habilidad')),
    generalizacion: () => generalizacionHTML(guardado, mapa, act20, gate20),
    asistente: () => asistenteHTML({ nombres, analisis: r, guardado, storage: ctx.storage, codigo, modo: ctx.modo, servicio: ctx.servicio ?? null, redactor, biblioteca, pedida: ctx.params?.get?.('tarea') ?? null, recomendacion: ctx.params?.get?.('recomendacion') ?? null }),
    contexto: () => contextoHTML(guardado),
    familia: () => paraLaFamiliaHTML(borradorDe(r, guardado, ctx, mapa, codigo), leerResumenCompartido(ctx.storage, codigo)),
    decisiones: () => decisionesHTML(r, guardado),
  }[vista]();
  const pendientes = r.recomendaciones.filter((x) => !x.decidida).length + (r.oportunidades?.alternativas ?? []).filter((x) => !x.decidida).length;
  app.innerHTML = cab(`
    ${/* v6: en las demás secciones, los conteos ya están en la lista del niño. */ vista === 'resumen' || !cabeceraNino ? `<div class="nb-cabecera">
    <ul class="nb-kpis resumen-kpis">
      <li class="nb-kpi"><span class="nb-kpi-valor" data-contar="${r.perfil.datos.sesiones}">${r.perfil.datos.sesiones}</span><span class="nb-kpi-etiqueta">sesiones</span></li>
      <li class="nb-kpi"><span class="nb-kpi-valor" data-contar="${r.panorama.trabajadas.length}">${r.panorama.trabajadas.length}</span><span class="nb-kpi-etiqueta">habilidades trabajadas</span></li>
      <li class="nb-kpi"><span class="nb-kpi-valor" data-contar="${guardado.objetivos.filter((o) => o.estado === 'activo').length}">${guardado.objetivos.filter((o) => o.estado === 'activo').length}</span><span class="nb-kpi-etiqueta">objetivos activos</span></li>
      <li class="nb-kpi"><span class="nb-kpi-valor" data-contar="${pendientes}">${pendientes}</span><span class="nb-kpi-etiqueta">propuestas por decidir</span></li>
    </ul>
    ${cabeceraNino ? '' : `<p class="meta"><a href="#panel?nino=${encodeURIComponent(codigo)}">Panel</a>, <a href="#modelos?nino=${encodeURIComponent(codigo)}">Modelos</a></p>`}</div>` : ''}
    ${cabeceraNino ? '' : segmentosHTML(codigo, vista)}
    <div id="contenido" class="vista-motor" data-vista="${vista}">${cuerpo}</div>
    <p class="pie-motor">Motor adaptativo ${esc(r.version)} (propuesta, sin validar con niños). Describe y propone; no diagnostica ni decide.</p>`);
  enlazar(app, { ctx, r, mapa, codigo, vista });
  // Movimiento con propósito: las cifras llegan a su valor, las trayectorias se dibujan en el sentido del
  // tiempo y el contenido de la vista entra en orden de lectura (nada de esto si se pide menos movimiento).
  for (const el of app.querySelectorAll('[data-contar]')) contar(el, Number(el.dataset.contar));
  // Lote L9: las trayectorias ([data-linea]) se dibujan una sola vez, la primera vez que entran en la vista
  // (instalarMovimiento en src/diseno/movimiento.js); al volver a esta vista aparecen completas.
  revelar(app.querySelectorAll('.vista-motor > section, .vista-motor > .alternativas, .vista-motor > div'), { paso: 50 });
  if (vista === 'mapa') enlazarMapa(app, { analisis: r, mapa, guardado, fichas: ctx.fichas, codigo, reanalizar: (k) => analizar({ historial: ctx.historial.slice(0, k), fichas: ctx.fichas, mapa, nino: ctx.nino, guardado, estudio: false, ahora }) });
  if (vista === 'asistente') enlazarAsistente(app, { analisis: r, mapa, guardado, fichas: ctx.fichas, biblioteca, codigo, modo: ctx.modo, servicio: ctx.servicio ?? null, redactor, storage: ctx.storage, persona: ctx.persona, auditar: ctx.auditar, volver: () => renderAprendizaje(app, { ...ctx, mapa, params: new URLSearchParams(`nino=${codigo}&vista=asistente`) }) });
  if (vista === 'informe') {
    app.querySelector('[data-imprimir]')?.addEventListener('click', () => globalThis.print?.());
    app.querySelector('[data-descargar-informe]')?.addEventListener('click', () => {
      ctx.auditar?.('aprendizaje_informe', { codigo });
      ctx.descargar?.(`informe-${codigo}.html`, informeDescargable(app.querySelector('[data-informe]').outerHTML, `Informe longitudinal ${codigo}`), 'text/html');
    });
  }
  return r;
}

function enlazar(app, { ctx, r, mapa, codigo, vista }) {
  const volver = () => renderAprendizaje(app, { ...ctx, mapa, params: new URLSearchParams(`nino=${codigo}&vista=${vista}`) });
  const persona = ctx.persona ?? null;
  const auditar = ctx.auditar ?? (() => {});
  const conError = (form, fn) => (e) => {
    e.preventDefault();
    const msg = form.querySelector('.error-campo');
    try {
      fn(new FormData(form));
      volver();
    } catch (err) {
      if (!(err instanceof A.AprendizajeError || err instanceof DecisionError || err instanceof ResumenError)) throw err;
      msg.hidden = false;
      msg.textContent = err.message;
    }
  };
  enlazarDecisiones(app, { recomendaciones: [...r.recomendaciones, ...(r.oportunidades?.alternativas ?? [])], codigo, storage: ctx.storage, persona, auditar, ahora: ctx.ahora, alGuardar: volver });
  for (const b of app.querySelectorAll('[data-preparar]')) {
    b.addEventListener('click', () => {
      const [actividad, banda] = b.dataset.preparar.split('|');
      auditar('aprendizaje_preparar', { codigo, actividad, banda });
      ctx.preparar?.({ participante: codigo, actividad, banda });
    });
  }
  // «¿De dónde sale este número?» (propuesta 2): los ensayos detrás de cada cifra de esta pantalla.
  enlazarOrigen(app, () => ({ historial: ctx.historial, perfil: r.perfil, mapa, recomendaciones: [...(r.oportunidades?.alternativas ?? []), ...r.recomendaciones] }));
  const f = (sel) => app.querySelector(sel);
  if (f('form[data-objetivo-nuevo]'))
    f('form[data-objetivo-nuevo]').addEventListener(
      'submit',
      conError(f('form[data-objetivo-nuevo]'), (d) => {
        const o = A.nuevoObjetivo({ codigo, habilidad: d.get('habilidad'), descripcion: d.get('descripcion'), criterio: d.get('criterio'), apoyos: d.get('apoyos'), persona }, mapa, ctx.ahora?.() ?? Date.now());
        A.guardarObjetivo(ctx.storage, o);
        auditar('aprendizaje_objetivo', { codigo, objetivo: o.id, habilidad: o.habilidad, estado: o.estado });
      }),
    );
  for (const b of app.querySelectorAll('[data-estado-objetivo]'))
    b.addEventListener('click', () => {
      const [id, estado] = b.dataset.estadoObjetivo.split('|');
      A.cambiarEstadoObjetivo(ctx.storage, id, estado, ctx.ahora?.() ?? Date.now());
      auditar('aprendizaje_objetivo', { codigo, objetivo: id, estado });
      volver();
    });
  if (f('form[data-plan]'))
    f('form[data-plan]').addEventListener(
      'submit',
      conError(f('form[data-plan]'), (d) => {
        const p = A.cambiarPlan(ctx.storage, codigo, { estado: d.get('estado'), persona, notas: d.get('notas') ?? '' }, ctx.ahora?.() ?? Date.now());
        auditar('aprendizaje_plan', { codigo, estado: p.estado, objetivos: p.objetivos.length });
      }),
    );
  if (f('form[data-contexto]'))
    f('form[data-contexto]').addEventListener(
      'submit',
      conError(f('form[data-contexto]'), (d) => {
        A.guardarContexto(ctx.storage, codigo, { comunicacion: d.getAll('comunicacion'), intereses: d.get('intereses'), materiales: d.get('materiales'), sensorial: { audio: d.get('audio'), animacion: d.get('animacion'), notas: d.get('notasSensoriales') }, accesibilidad: d.get('accesibilidad'), contextoEducativo: d.get('contextoEducativo'), apoyos: d.get('apoyos'), fuente: d.get('fuente') }, { persona, ahora: ctx.ahora?.() ?? Date.now() });
        auditar('aprendizaje_contexto', { codigo });
      }),
    );
  if (f('form[data-form-familia]')) {
    const form = f('form[data-form-familia]');
    const previa = f('[data-previa-familia]');
    const textos = new Map(borradorDe(r, A.leerTodo(ctx.storage, codigo), ctx, mapa, codigo).lineas.map((l) => [l.id, l.texto]));
    const actualizarPrevia = () => {
      if (!previa) return;
      const d = new FormData(form);
      previa.innerHTML = previaFamiliaHTML(d.getAll('linea').map((id) => textos.get(id)).filter(Boolean), String(d.get('nota') ?? '').trim(), PIE_FAMILIA);
    };
    form.addEventListener('input', actualizarPrevia);
    form.addEventListener('change', actualizarPrevia);
    form.addEventListener(
      'submit',
      conError(form, (d) => {
        const borrador = borradorDe(r, A.leerTodo(ctx.storage, codigo), ctx, mapa, codigo);
        compartirResumen(ctx.storage, codigo, { borrador, elegidas: d.getAll('linea'), nota: d.get('nota') ?? '', persona, ahora: ctx.ahora?.() ?? Date.now() });
        auditar('familia_resumen_compartido', { codigo, lineas: d.getAll('linea').length });
      }),
    );
  }
  f('[data-retirar-resumen]')?.addEventListener('click', () => {
    retirarResumen(ctx.storage, codigo);
    auditar('familia_resumen_retirado', { codigo });
    volver();
  });
  if (f('form[data-generalizacion]'))
    f('form[data-generalizacion]').addEventListener(
      'submit',
      conError(f('form[data-generalizacion]'), (d) => {
        const g = A.nuevaGeneralizacion({ codigo, habilidad: d.get('habilidad'), contexto: d.get('contexto'), situacion: d.get('situacion'), apoyo: d.get('apoyo'), observacion: d.get('observacion') ?? '', fuente: d.get('fuente'), fecha: d.get('fecha'), evidencia: d.get('evidencia'), persona }, mapa, ctx.ahora?.() ?? Date.now());
        A.guardarGeneralizacion(ctx.storage, { ...g, demostracion: esNinoDemo(ctx.nino) });
        auditar('aprendizaje_generalizacion', { codigo, habilidad: g.habilidad, contexto: g.contexto, fuente: g.fuente });
      }),
    );
  if (f('form[data-registro]'))
    f('form[data-registro]').addEventListener(
      'submit',
      conError(f('form[data-registro]'), (d) => {
        const g = A.guardarRegistro(ctx.storage, { codigo, habilidad: d.get('habilidad'), nivel: d.get('nivel'), texto: d.get('texto'), persona }, mapa, ctx.ahora?.() ?? Date.now());
        auditar('aprendizaje_registro', { codigo, habilidad: g.habilidad });
      }),
    );
  f('[data-exportar]')?.addEventListener('click', () => {
    auditar('aprendizaje_exportar', { codigo });
    ctx.descargar?.(`aprendizaje-${codigo}.json`, A.exportarDelNino(ctx.storage, codigo));
  });
  let confirmar = false;
  f('[data-borrar]')?.addEventListener('click', () => {
    const msg = f('[data-borrar-msg]');
    if (!confirmar) {
      confirmar = true;
      msg.textContent = 'Toca otra vez para borrar objetivos, plan, contexto, observaciones y decisiones de este niño. Las sesiones no se borran.';
      return;
    }
    A.borrarDelNino(ctx.storage, codigo);
    auditar('aprendizaje_borrar', { codigo });
    volver();
  });
}
