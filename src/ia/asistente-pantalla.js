// Vista «Asistente» de #aprendizaje (etapa 8C). Diez tareas educativas con datos estructurados del
// motor. Cada resultado distingue observaciones, datos, interpretaciones, propuestas, contenido
// generado y evidencia externa; dice si viene de la IA (borrador) o de la versión local sin IA; y
// muestra los avisos de la verificación. Nada se ejecuta sobre el niño: las propuestas se revisan.
import { esc } from '../paginas.js';
import { TAREAS_EDUCATIVAS, TIPOS_BLOQUE } from './tareas.js';
import { disponibilidad, vistaPrevia, pedirTarea, tareaLocal, patronesDe, consentimientoIA, fijarConsentimientoIA, registroIA, usadasHoy, PRESUPUESTO_DIARIO } from './asistente.js';
import { informeLongitudinal, serieHabilidad, tendenciaDe, retencionesDe } from '../inteligencia/longitudinal.js';
import { nuevaVariante } from '../biblioteca/variantes.js';
import { leerVariantes, CLAVE_VARIANTES } from '../biblioteca/biblioteca-pantalla.js';
import { icono } from '../diseno/iconos.js';
import { revelar } from '../diseno/movimiento.js';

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
  ['Entender los datos', 'Explicaciones y resúmenes de lo que ya registró la tableta.', ['explicar_recomendacion', 'resumir_sesiones', 'interpretar_patrones', 'informe_longitudinal']],
  ['Planear', 'Borradores para decidir el siguiente paso con el niño.', ['proponer_actividades', 'plan_educativo', 'oportunidades_generalizacion']],
  ['Preparar materiales', 'Variantes, consignas y apoyos; no usan datos del niño.', ['variantes', 'adaptar_instrucciones', 'apoyos_visuales']],
]);

export function asistenteHTML({ analisis, guardado, storage, codigo, modo, servicio, redactor, biblioteca, pedida = null, recomendacion = null }) {
  const consentido = consentimientoIA(storage, codigo);
  const recs = [...analisis.recomendaciones, ...(analisis.oportunidades?.alternativas ?? [])];
  const protos = (biblioteca?.prototipos?.actividades ?? []).filter((a) => a.tipo !== 'registro');
  const usos = registroIA(storage).slice(-8).reverse();
  return `
    <p class="entradilla">El asistente usa los datos estructurados del motor, sin el código del niño, sin fechas y sin lo que escribiste a mano. Responde con bloques que distinguen lo observado de lo interpretado y lo propuesto. Todo es un borrador para que lo revises; nada se aplica solo.</p>
    <div class="nb-kpis">
      <div class="nb-kpi"><span class="nb-kpi-valor">${redactor ? 'Activo' : 'Apagado'}</span><span class="nb-kpi-etiqueta">asistente IA${servicio ? '' : ' (sin intermediario publicado)'}</span></div>
      <div class="nb-kpi"><span class="nb-kpi-valor">${usadasHoy(storage)} / ${PRESUPUESTO_DIARIO}</span><span class="nb-kpi-etiqueta">tareas de IA hoy en esta tableta</span></div>
      <div class="nb-kpi"><span class="nb-kpi-valor">${consentido ? 'Registrado' : 'Sin registrar'}</span><span class="nb-kpi-etiqueta">consentimiento para usar datos de este niño</span></div>
    </div>
    <div class="nb-compuerta"><strong>Consentimiento</strong><span>${consentido ? `Registrado el ${new Date(consentido.fecha).toLocaleDateString('es-MX')}. ` : 'Las tareas que usan datos del niño necesitan que registres que informaste a la familia y que aceptó. '}Las tareas de actividades (variantes, instrucciones, apoyos) no usan datos del niño. Antes de activar un proveedor externo, revisa los requisitos legales y el contrato (docs/privacy/data-governance.md).</span>
      <div class="acciones"><button type="button" data-consentimiento="${consentido ? '0' : '1'}">${consentido ? 'Retirar el consentimiento' : 'Registrar el consentimiento de la familia'}</button></div></div>
    <form class="formulario-motor asistente-seleccion" data-seleccion>
      <label class="campo">Recomendación (para «Explicar»)<select name="recomendacion">${recs.map((x) => `<option value="${esc(x.id)}"${x.id === recomendacion ? ' selected' : ''}>${esc(x.que.slice(0, 90))}</option>`).join('')}</select></label>
      <label class="campo">Actividad (para variantes, instrucciones y apoyos)<select name="actividad">${protos.map((a) => `<option value="${esc(a.id)}">${esc(a.id)} ${esc(a.nombre)}</option>`).join('')}</select></label>
      <label class="campo">Categoría de pictogramas (opcional)<input name="categoria" maxlength="60" placeholder="Alimentos"></label>
    </form>
    ${GRUPOS_TAREAS.map(
      ([grupo, descripcion, claves]) => `<details class="nb-acordeon asistente-grupo" data-grupo-tareas${claves.includes(pedida) || (!pedida && grupo === GRUPOS_TAREAS[0][0]) ? ' open' : ''}>
      <summary>${esc(grupo)} <span class="meta">(${claves.length})</span></summary>
      <div class="nb-acordeon-cuerpo"><p class="meta">${esc(descripcion)}</p><ul class="asistente-tareas">${claves
        .map((k) => {
          const t = TAREAS_EDUCATIVAS[k];
          const d = disponibilidad(k, { modo, servicio, local: redactor, storage, codigo });
          return `<li class="nb-panel" data-tarea="${k}"${k === pedida ? ' data-tarea-pedida' : ''}><h3>${esc(t.titulo)}</h3><p class="meta">${t.usaNino ? 'Usa datos del niño (sin identificadores)' : 'No usa datos del niño'}${t.local ? ' · tiene versión local sin IA' : ''}</p>
          <div class="acciones"><button type="button" class="primario" data-pedir="${k}"${d.si ? '' : ' disabled'}>${icono('ia')} Pedir al asistente</button>${t.local ? `<button type="button" data-local="${k}">Versión local (sin IA)</button>` : ''}</div>
          ${d.si ? '' : `<p class="ayuda">${esc(d.motivo)}</p>`}
          <details data-previa="${k}"><summary>Ver lo que se enviaría</summary><pre></pre></details>
          <div class="asistente-resultado" data-resultado="${k}" aria-live="polite"></div></li>`;
        })
        .join('')}</ul></div></details>`,
    ).join('')}
    <details class="nb-panel"><summary>Registro de tareas (sin contenido)</summary>${usos.length ? `<ul>${usos.map((u) => `<li>${new Date(u.fecha).toLocaleString('es-MX')} · ${esc(TAREAS_EDUCATIVAS[u.tarea]?.titulo ?? u.tarea)} · ${u.modo === 'ia' ? (u.simulado ? 'SIMULADA' : `IA${u.proveedor ? ` (${esc(u.proveedor)})` : ''}`) : 'local'}${u.traza?.modelo ? ` · ${esc(u.traza.modelo)}` : ''}${u.traza?.version_prompt ? ` · prompt ${esc(u.traza.version_prompt)}` : ''}${u.traza?.tokens_entrada?.valor ? ` · ${esc(String(u.traza.tokens_entrada.valor))}+${esc(String(u.traza.tokens_salida?.valor ?? '?'))} tokens (${esc(u.traza.tokens_entrada.origen ?? '')})` : ''}${u.revision ? ` · revisión: ${esc(u.revision)}` : ''} · ${u.ok ? 'correcta' : `sin resultado${u.estado ? ` (${esc(String(u.estado))})` : ''}`}${u.bytes ? ` · ${u.bytes} bytes` : ''}</li>`).join('')}</ul>` : '<p>Sin tareas todavía.</p>'}</details>`;
}

export function resultadoHTML(res) {
  if (!res.ok) return `<p class="aviso" role="alert">${esc(res.motivo)}${res.local ? ' Puedes usar la versión local.' : ''}</p>`;
  if (res.insuficiente) return `<p class="mensaje">El asistente dice que los datos no alcanzan: ${esc(res.motivo)}</p>`;
  return `<div class="asistente-bloques">
    ${res.simulado ? '<p class="nb-compuerta" data-simulada><strong>Respuesta SIMULADA</strong><span>La generó el servidor en modo de prueba, sin ningún modelo de IA y sin coste. Sirve para revisar el flujo, no el contenido.</span></p>' : ''}
    <p class="nb-supra">${res.simulado ? 'SIMULADA · no la generó ningún modelo' : res.origen === 'ia' ? `Borrador generado por IA (${esc(res.proveedor)}) · revísalo antes de usarlo` : 'Versión local sin IA'}${res.traza?.id ? ` · ejecución ${esc(res.traza.id.slice(0, 8))}` : ''}</p>
    ${res.avisos?.length ? `<ul class="asistente-avisos">${res.avisos.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
    <ul>${res.bloques.map((b) => `<li data-bloque="${b.tipo}"><span class="naturaleza" data-naturaleza="${b.tipo === 'observacion' || b.tipo === 'dato' ? 'hecho' : 'interpretacion'}">${esc(TIPOS_BLOQUE[b.tipo])}</span>${b.verificado ? '' : ' <span class="etiqueta">números sin verificar</span>'} ${esc(b.texto)}</li>`).join('')}</ul>
    ${res.propuestas?.length ? `<p>${res.propuestas.length} variantes propuestas.</p><button type="button" data-llevar-variantes>Llevarlas al constructor de variantes (se verifican ahí)</button>` : ''}
  </div>`;
}

export function enlazarAsistente(app, ctx) {
  // Rediseño R7: si se llegó desde otra pantalla con una tarea elegida, se lleva ahí la vista y el foco.
  const pedida = app.querySelector('[data-tarea-pedida]');
  if (pedida) {
    const h = pedida.querySelector('h3');
    h.tabIndex = -1;
    pedida.scrollIntoView({ block: 'start' });
    h.focus({ preventScroll: true });
  }
  const sel = () => Object.fromEntries(new FormData(app.querySelector('[data-seleccion]')));
  const fuentes = () => fuentesDe({ ...ctx, seleccion: sel() });
  const opciones = { modo: ctx.modo, servicio: ctx.servicio, local: ctx.redactor, storage: ctx.storage, codigo: ctx.codigo, actividadesValidas: Object.keys(ctx.fichas ?? {}) };
  for (const d of app.querySelectorAll('[data-previa]'))
    d.addEventListener('toggle', () => {
      if (!d.open) return;
      try {
        const v = vistaPrevia(d.dataset.previa, fuentes());
        d.querySelector('pre').textContent = `${JSON.stringify(v.entrada, null, 2)}\n\n${v.bytes} bytes${v.dentro ? '' : ' (demasiado grande: no se enviaría)'}`;
      } catch (e) {
        d.querySelector('pre').textContent = `No hay datos para esta tarea: ${e.message}`;
      }
    });
  const mostrar = (tarea, res) => {
    const caja = app.querySelector(`[data-resultado="${tarea}"]`);
    caja.innerHTML = resultadoHTML(res);
    revelar(caja.querySelectorAll('li'), { paso: 30 });
    ctx.auditar?.('asistente_tarea', { codigo: ctx.codigo, tarea, origen: res.origen ?? null, ok: res.ok });
    caja.querySelector('[data-llevar-variantes]')?.addEventListener('click', () => {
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
  for (const b of app.querySelectorAll('[data-local]'))
    b.addEventListener('click', () => {
      try {
        mostrar(b.dataset.local, tareaLocal(b.dataset.local, fuentes(), { storage: ctx.storage }));
      } catch (e) {
        mostrar(b.dataset.local, { ok: false, motivo: `No hay datos para esta tarea: ${e.message}` });
      }
    });
  app.querySelector('[data-consentimiento]')?.addEventListener('click', (e) => {
    const si = e.currentTarget.dataset.consentimiento === '1';
    fijarConsentimientoIA(ctx.storage, ctx.codigo, si, { persona: ctx.persona });
    ctx.auditar?.('asistente_consentimiento', { codigo: ctx.codigo, otorgado: si });
    ctx.volver?.();
  });
}

export { ACTIVIDAD_TAREAS };
