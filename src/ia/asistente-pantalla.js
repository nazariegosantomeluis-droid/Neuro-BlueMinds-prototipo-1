// Vista «Asistente» de #aprendizaje (etapa 8C). Diez tareas educativas con datos estructurados del
// motor. Cada resultado distingue observaciones, datos, interpretaciones, propuestas, contenido
// generado y evidencia externa; dice si viene de la IA (borrador) o de la versión local sin IA; y
// muestra los avisos de la verificación. Nada se ejecuta sobre el niño: las propuestas se revisan.
import { esc } from '../paginas.js';
import { TAREAS_EDUCATIVAS } from './tareas.js';
import { PREGUNTA_TAREA } from './asistente-lateral.js';
import { enLlano, nombresDe } from '../llano.js';
import { disponibilidad, vistaPrevia, pedirTarea, tareaLocal, patronesDe, consentimientoIA, fijarConsentimientoIA, registroIA, usadasHoy, PRESUPUESTO_DIARIO } from './asistente.js';
import { informeLongitudinal, serieHabilidad, tendenciaDe, retencionesDe } from '../inteligencia/longitudinal.js';
import { nuevaVariante } from '../biblioteca/variantes.js';
import { leerVariantes, CLAVE_VARIANTES } from '../biblioteca/biblioteca-pantalla.js';

const ACTIVIDAD_TAREAS = new Set(['variantes', 'adaptar_instrucciones', 'apoyos_visuales']);

export function fuentesDe({ analisis, mapa, guardado, fichas, biblioteca, codigo, seleccion = {} }) {
  const recs = [...analisis.recomendaciones, ...(analisis.oportunidades?.alternativas ?? [])];
  const protos = biblioteca?.prototipos?.actividades ?? [];
  const actividad = protos.find((a) => a.id === seleccion.actividad) ?? protos.find((a) => a.tipo !== 'registro');
  return {
    analisis,
    mapa,
    guardado,
    fichas,
    recursos: (biblioteca?.recursos ?? []).filter((r) => r.usable && r.tipo === 'pictograma'),
    recomendacion: recs.find((x) => x.id === seleccion.recomendacion) ?? recs[0] ?? null,
    actividad,
    objetivoVariante: seleccion.objetivo ?? '',
    categoria: seleccion.categoria ?? null,
    informe: informeLongitudinal({ codigo, analisis, mapa, guardado }),
    patrones: patronesDe(analisis, mapa, { tendenciaDe, serieHabilidad, retencionesDe }),
  };
}

// Rediseño R7: las diez tareas (sin quitar ni añadir ninguna) en tres grupos por lo que busca el
// terapeuta. Las demás pantallas abren la tarea indicada (vista=asistente&tarea=…).
export const GRUPOS_TAREAS = Object.freeze([
  ['Sobre sus datos', 'Explicaciones y resúmenes de lo que ya registró la tableta.', ['explicar_recomendacion', 'resumir_sesiones', 'interpretar_patrones', 'informe_longitudinal']],
  ['Para planear', 'Borradores para decidir el siguiente paso con el niño.', ['proponer_actividades', 'plan_educativo', 'oportunidades_generalizacion']],
  ['Para preparar material', 'Variantes, consignas y apoyos; no usan datos del niño.', ['variantes', 'adaptar_instrucciones', 'apoyos_visuales']],
]);

// v8: cada tarea es una pregunta. Si la tableta puede contestarla con reglas, la respuesta sale al abrirla.
// El modelo de IA externo es un extra: solo se ofrece cuando está encendido, y todo lo suyo (estado,
// consentimiento, límite y registro) está junto, al final.
export function asistenteHTML({ analisis, storage, codigo, modo, servicio, redactor, biblioteca, pedida = null, recomendacion = null, nombres = {} }) {
  const consentido = consentimientoIA(storage, codigo);
  const activa = Boolean(redactor && servicio);
  const recs = [...analisis.recomendaciones, ...(analisis.oportunidades?.alternativas ?? [])];
  const protos = (biblioteca?.prototipos?.actividades ?? []).filter((a) => a.tipo !== 'registro');
  const usos = registroIA(storage).slice(-8).reverse();
  const pregunta = (k) => {
    const t = TAREAS_EDUCATIVAS[k];
    const d = disponibilidad(k, { modo, servicio, local: redactor, storage, codigo });
    return `<li data-tarea="${k}"${k === pedida ? ' data-tarea-pedida' : ''}><details class="nb-pregunta"${t.local ? ` data-local="${k}"` : ''}${k === pedida ? ' open' : ''}>
        <summary><h3 class="nb-pregunta-titulo">${esc(PREGUNTA_TAREA[k])}</h3></summary>
        <div class="nb-pregunta-cuerpo">
          ${k === 'explicar_recomendacion' && recs.length > 1 ? `<label class="campo">Propuesta<select name="recomendacion">${recs.map((x) => `<option value="${esc(x.id)}"${x.id === recomendacion ? ' selected' : ''}>${esc(enLlano(x.que, nombres))}</option>`).join('')}</select></label>` : ''}
          <div class="asistente-resultado" data-resultado="${k}" aria-live="polite"></div>
          ${
            activa
              ? `<div class="nb-pregunta-ia"><button type="button" data-pedir="${k}"${d.si ? '' : ' disabled'}>${t.local ? 'Pedir también un borrador a la IA' : 'Pedir un borrador a la IA'}</button>${d.si ? '' : `<p class="ayuda">${esc(d.motivo)}</p>`}
          <details data-previa="${k}"><summary>Ver lo que se enviaría</summary><p class="meta">${t.usaNino ? 'Usa datos del niño, sin su código, sin fechas y sin lo que escribiste.' : 'No usa datos del niño.'}</p><pre></pre></details></div>`
              : ''
          }
        </div></details></li>`;
  };
  const conIA = Object.keys(TAREAS_EDUCATIVAS).filter((k) => !TAREAS_EDUCATIVAS[k].local);
  const grupos = GRUPOS_TAREAS.map(([grupo, descripcion, claves]) => [grupo, descripcion, claves.filter((k) => activa || TAREAS_EDUCATIVAS[k].local)]).filter(([, , claves]) => claves.length);
  return `
    <p class="entradilla">Toca una pregunta. La tableta contesta con lo que ya tiene registrado.</p>
    <form class="nb-preguntas" data-seleccion>
    ${grupos
      .map(
        ([grupo, , claves]) => `<section data-grupo-tareas><h2 class="nb-rotulo">${esc(grupo)}</h2>
      ${claves.some((k) => ACTIVIDAD_TAREAS.has(k)) ? `<div class="nb-pregunta-datos"><label class="campo">Actividad<select name="actividad">${protos.map((a) => `<option value="${esc(a.id)}">${esc(a.nombre)}</option>`).join('')}</select></label><label class="campo">Tema de las imágenes, si quieres uno<input name="categoria" maxlength="60" placeholder="Alimentos"></label></div>` : ''}
      <ul class="nb-lista-preguntas">${claves.map(pregunta).join('')}</ul></section>`,
      )
      .join('')}
    </form>
    <details class="nb-ia-externa" data-ia-externa${!activa && conIA.includes(pedida) ? ' open data-tarea-pedida' : ''}>
      <summary><h3 class="nb-pregunta-titulo">Modelo de IA externo: ${activa ? 'encendido' : 'apagado'}</h3></summary>
      ${activa ? `<p>Escribe borradores que tú revisas. Hoy se usaron ${usadasHoy(storage)} de ${PRESUPUESTO_DIARIO} en esta tableta.</p>` : `<p>Todo lo de arriba funciona sin él. Encendido, además escribiría borradores para estas preguntas:</p><ul>${conIA.map((k) => `<li data-tarea="${k}">${esc(PREGUNTA_TAREA[k])}</li>`).join('')}</ul><p class="meta">Se enciende en Ajustes, en Personas y tableta, cuando el centro tenga contrato y aviso de privacidad para usarlo.</p>`}
      <h4>Permiso de la familia</h4>
      <p>${consentido ? `Registrado el ${new Date(consentido.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'Sin registrar. Sin este permiso, ningún dato de este niño se manda a la IA.'}</p>
      <div class="acciones"><button type="button" data-consentimiento="${consentido ? '0' : '1'}">${consentido ? 'Retirar el consentimiento' : 'Registrar el consentimiento de la familia'}</button></div>
      <details><summary>Registro de uso</summary><p class="meta">Qué se preguntó y cuándo, sin el contenido.</p>${usos.length ? `<ul>${usos.map((u) => `<li>${esc([new Date(u.fecha).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }), PREGUNTA_TAREA[u.tarea] ?? u.tarea, u.modo === 'ia' ? (u.simulado ? 'SIMULADA' : `IA${u.proveedor ? ` (${u.proveedor})` : ''}`) : 'contestó la tableta', u.traza?.modelo, u.traza?.version_prompt ? `prompt ${u.traza.version_prompt}` : '', u.traza?.tokens_entrada?.valor ? `${u.traza.tokens_entrada.valor}+${u.traza.tokens_salida?.valor ?? '?'} tokens (${u.traza.tokens_entrada.origen ?? ''})` : '', u.revision ? `revisión: ${u.revision}` : '', u.ok ? '' : `sin resultado${u.estado ? ` (${u.estado})` : ''}`, u.bytes ? `${u.bytes} bytes` : ''].filter(Boolean).join(', '))}</li>`).join('')}</ul>` : '<p>Todavía no hay preguntas.</p>'}</details>
    </details>`;
}

// La respuesta, en partes: lo que se registró nunca se mezcla con cómo se puede leer ni con lo que se propone.
const PARTES = [
  ['Lo que se registró', ['observacion', 'dato'], 'hecho'],
  ['Cómo se puede leer', ['interpretacion'], 'interpretacion'],
  ['Para decidir', ['propuesta'], 'interpretacion'],
  ['Texto nuevo', ['generado'], 'interpretacion'],
  ['De fuera de AutiPal, sin verificar', ['evidencia_externa'], 'interpretacion'],
];

export function resultadoHTML(res, { nombres = {} } = {}) {
  if (!res.ok) return `<p class="aviso" role="alert">${esc(res.motivo)}${res.local ? ' Arriba sigue la respuesta de la tableta.' : ''}</p>`;
  if (res.insuficiente) return `<p class="mensaje">Los datos no alcanzan para contestar: ${esc(res.motivo)}</p>`;
  const externa = res.simulado || res.origen === 'ia';
  return `<div class="asistente-bloques" data-origen-respuesta="${res.simulado ? 'simulada' : esc(res.origen ?? 'local')}">
    ${res.simulado ? '<p class="nb-compuerta" data-simulada><strong>Respuesta SIMULADA</strong><span>La generó el servidor en modo de prueba, sin ningún modelo de IA y sin coste. Sirve para revisar el flujo, no el contenido.</span></p>' : ''}
    ${externa && !res.simulado ? `<p class="nb-borrador-ia"><strong>Borrador generado por IA (${esc(res.proveedor)}).</strong> Revísalo antes de usarlo.</p>` : ''}
    ${res.avisos?.length ? `<ul class="asistente-avisos">${res.avisos.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
    ${PARTES.map(([titulo, tipos, naturaleza]) => {
      const bs = res.bloques.filter((b) => tipos.includes(b.tipo));
      return bs.length ? `<section class="nb-respuesta" data-naturaleza="${naturaleza}"><h4>${titulo}</h4>${bs.map((b) => `<p data-bloque="${b.tipo}">${esc(enLlano(b.texto, nombres))}${b.verificado ? '' : ' <span class="etiqueta">números sin verificar</span>'}</p>`).join('')}</section>` : '';
    }).join('')}
    ${res.propuestas?.length ? `<button type="button" data-llevar-variantes>${res.propuestas.length === 1 ? 'Revisar la variante' : `Revisar las ${res.propuestas.length} variantes`}</button>` : ''}
    ${externa && res.traza?.id ? `<p class="meta">Ejecución ${esc(res.traza.id.slice(0, 8))}</p>` : ''}
  </div>`;
}

export function enlazarAsistente(app, ctx) {
  const nombres = nombresDe(ctx.fichas);
  // Si se llegó desde otra pantalla con una pregunta elegida, se lleva ahí la vista y el foco.
  const pedida = app.querySelector('[data-tarea-pedida]');
  if (pedida) {
    pedida.scrollIntoView({ block: 'start' });
    pedida.querySelector('summary').focus({ preventScroll: true });
  }
  const formulario = app.querySelector('[data-seleccion]');
  if (!formulario) return;
  formulario.addEventListener('submit', (e) => e.preventDefault());
  const sel = () => Object.fromEntries(new FormData(formulario));
  const fuentes = () => fuentesDe({ ...ctx, seleccion: sel() });
  const opciones = { modo: ctx.modo, servicio: ctx.servicio, local: ctx.redactor, storage: ctx.storage, codigo: ctx.codigo, actividadesValidas: Object.keys(ctx.fichas ?? {}) };
  for (const d of app.querySelectorAll('[data-previa]'))
    d.addEventListener('toggle', () => {
      if (!d.open) return;
      try {
        const v = vistaPrevia(d.dataset.previa, fuentes());
        d.querySelector('pre').textContent = `${JSON.stringify(v.entrada, null, 2)}\n\n${v.bytes} bytes${v.dentro ? '' : ' (demasiado grande: no se enviaría)'}`;
      } catch (e) {
        d.querySelector('pre').textContent = `No hay datos para esta pregunta: ${e.message}`;
      }
    });
  // La respuesta de la IA se agrega debajo de la de la tableta: no la reemplaza.
  const mostrar = (tarea, res) => {
    const caja = app.querySelector(`[data-resultado="${tarea}"]`);
    const parte = document.createElement('div');
    parte.dataset.respuestaDe = res.origen === 'local' ? 'tableta' : 'ia';
    parte.innerHTML = resultadoHTML(res, { nombres });
    caja.querySelector(`[data-respuesta-de="${parte.dataset.respuestaDe}"]`)?.remove();
    caja.append(parte);
    ctx.auditar?.('asistente_tarea', { codigo: ctx.codigo, tarea, origen: res.origen ?? null, ok: res.ok });
    parte.querySelector('[data-llevar-variantes]')?.addEventListener('click', () => {
      const f = fuentes();
      const nuevas = res.propuestas.map((p) => nuevaVariante({ ...p, actividad: f.actividad.id, origen: res.origen === 'ia' ? 'ia' : res.simulado ? 'simulado' : 'local', generadoPor: res.simulado ? 'Respuesta SIMULADA del servidor (sin IA, solo para probar el flujo)' : res.origen === 'ia' ? `Asistente IA (${res.proveedor}), borrador` : 'Generador local por reglas (sin IA)' }, f.actividad, { recursos: f.recursos }));
      ctx.storage.setItem(CLAVE_VARIANTES, JSON.stringify([...leerVariantes(ctx.storage), ...nuevas]));
      location.hash = '#biblioteca?vista=variantes';
    });
  };
  for (const b of app.querySelectorAll('[data-pedir]'))
    b.addEventListener('click', async () => {
      b.setAttribute('aria-busy', 'true');
      b.disabled = true;
      const res = await pedirTarea(b.dataset.pedir, fuentes(), opciones);
      b.removeAttribute('aria-busy');
      b.disabled = false;
      mostrar(b.dataset.pedir, res);
    });
  // La tableta contesta al abrir la pregunta, y otra vez si se cambia de qué se pregunta.
  const contestar = (tarea) => {
    try {
      mostrar(tarea, tareaLocal(tarea, fuentes(), { storage: ctx.storage }));
    } catch (e) {
      mostrar(tarea, { ok: false, origen: 'local', motivo: `No hay datos para contestar: ${e.message}` });
    }
  };
  for (const d of app.querySelectorAll('details[data-local]')) {
    const abrir = () => {
      if (!d.open || d.dataset.contestada) return;
      d.dataset.contestada = '1';
      contestar(d.dataset.local);
    };
    d.addEventListener('toggle', abrir);
    abrir();
  }
  formulario.addEventListener('change', (e) => {
    const tareas = e.target.name === 'recomendacion' ? ['explicar_recomendacion'] : [...ACTIVIDAD_TAREAS];
    for (const k of tareas) if (app.querySelector(`details[data-local="${k}"][data-contestada]`)) contestar(k);
  });
  app.querySelector('[data-consentimiento]')?.addEventListener('click', (e) => {
    const si = e.currentTarget.dataset.consentimiento === '1';
    fijarConsentimientoIA(ctx.storage, ctx.codigo, si, { persona: ctx.persona });
    ctx.auditar?.('asistente_consentimiento', { codigo: ctx.codigo, otorgado: si });
    ctx.volver?.();
  });
}

export { ACTIVIDAD_TAREAS };
