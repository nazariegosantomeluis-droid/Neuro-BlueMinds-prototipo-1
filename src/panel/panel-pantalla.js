// Pantalla del panel del terapeuta (#panel?nino=CÓDIGO&sesion=k). Dibuja lo que arma panel.js con
// los datos del dispositivo y guarda las marcas «coincide / no coincide» (H5.5). Funciona sin
// conexión: todo sale del registro local. El niño aparece por su ícono y su código abreviado.
import { vacioHTML } from '../diseno/vacio.js';
import { esc, navHTML } from '../paginas.js';
import { iconoSVG } from '../ninos-pantalla.js';
import { nombreNino, abreviar } from '../ninos.js';
import { historialDelNino, historialHTML, sesionHTML, evolucionHTML, texto, marcaRegistro } from './panel.js';
import { bandasHTML } from './bandas.js';
import { tableroHTML } from './tablero.js';
import { modelosInterpretablesHTML } from './modelos-interpretables.js';
import { botonOrigenHTML, enlazarOrigen } from '../trazabilidad-pantalla.js';
import { certificadoDeSesion, certificadoHTML, enlazarCertificados } from '../certificado.js';
import { fichaDeCalidad, fichaHTML } from '../clinico/ficha-calidad.js';
import { conteoDe, serieHTML, textoConteo } from '../caratula.js';
import { muestraIndicadores } from '../sesiones.js';

// ---------- Fase 3: seguimiento longitudinal ----------

const PERIODOS = [['todas', 'Todas'], ['8', 'Últimas 8'], ['4', 'Últimas 4']];
const pct = (x) => (Number.isFinite(x) ? `${Math.round(100 * x)} %` : '—');
const fechaDe = (iso) => {
  const t = Date.parse(iso ?? '');
  return Number.isFinite(t) ? new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
};
const naturaleza = (tipo, texto) => `<span class="nb-naturaleza" data-naturaleza="${tipo}">${texto}</span>`;

// Leyenda de las gráficas de evolución (evolucionSVG): lo mismo que dibujan, con su forma.
export const LEYENDA_EVOLUCION = `
  <ul class="nb-leyenda" data-leyenda>
    <li><svg viewBox="0 0 28 16" aria-hidden="true"><circle cx="14" cy="8" r="4" fill="currentColor"/></svg>Un punto por sesión (medición)</li>
    <li><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M14 1v14" stroke="currentColor" stroke-width="2"/></svg>Intervalo de 95 % (incertidumbre)</li>
    <li><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M14 1.5L20.5 8L14 14.5L7.5 8Z" fill="currentColor"/></svg>Última sesión (rombo)</li>
    <li><svg viewBox="0 0 28 16" aria-hidden="true"><rect x="1" y="4" width="26" height="8" fill="currentColor" opacity="0.2"/></svg>Variación habitual en la línea base</li>
  </ul>`;

// Cómo leer el panel: la naturaleza de cada dato (observación, medición, inferencia, hipótesis, decisión).
export const COMO_LEER = `
  <details class="nb-panel panel-como-leer" data-como-leer>
    <summary>Cómo leer este panel</summary>
    <ul class="nb-leyenda">
      <li>${naturaleza('observacion', 'Observación')} lo que registró el terapeuta (participación, eventos, marcas).</li>
      <li>${naturaleza('medicion', 'Medición')} indicadores calculados de los ensayos, con su intervalo.</li>
      <li>${naturaleza('inferencia', 'Inferencia')} estado de cada habilidad, tendencia, retención y generalización, que estima el motor.</li>
      <li>${naturaleza('hipotesis', 'Hipótesis')} lecturas posibles de un patrón; hay que comprobarlas.</li>
      <li>${naturaleza('decision', 'Decisión profesional')} lo que el terapeuta decide y registra en el plan.</li>
    </ul>
    <p class="meta">Que dos cosas cambien juntas no prueba que una cause la otra. Ningún dato de esta pantalla es un diagnóstico.</p>
  </details>`;

// datos: resumenLongitudinal(...) (src/panel/resumen-longitudinal.js).
export function resumenLongitudinalHTML(d, { aprendizaje = '#' } = {}) {
  if (!d || d.desactivado) return '<p class="meta">En el modo de estudio el panel muestra solo los indicadores del Protocolo.</p>';
  if (!d.habilidades.length) return vacioHTML({ icono: 'evolucion', titulo: 'Todavía no hay habilidades con respuestas.', texto: 'Después de la primera sesión con ensayos válidos aparecerán aquí sus porcentajes, con su intervalo de confianza.', boceto: 'barras', acciones: [{ href: '#inicio?ir=nueva-sesion', texto: 'Preparar una sesión' }] });
  const ret = d.habilidades.filter((h) => h.retencion);
  const gen = d.habilidades.filter((h) => h.generalizacion === 'observada').length;
  return `
    <dl class="nb-kpis">
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Habilidades con respuestas</dt><dd class="nb-kpi-valor">${d.habilidades.length}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Calidad media del dato</dt><dd class="nb-kpi-valor">${d.calidad ? pct(d.calidad.media) : '—'}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Retención comprobada</dt><dd class="nb-kpi-valor">${ret.length}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Generalización observada</dt><dd class="nb-kpi-valor">${gen}</dd></div>
    </dl>
    <div class="tabla-ancha" tabindex="0" role="region" aria-label="Tabla por habilidad; se desplaza a los lados"><table class="catalogo nb-tabla-apilable" data-tabla-longitudinal>
      <caption class="meta">Cada fila es una habilidad. ${naturaleza('medicion', 'Medición')} respuestas e intervalo, ${naturaleza('inferencia', 'Inferencia')} estado, tendencia, retención y generalización.</caption>
      <thead><tr><th scope="col">Habilidad</th><th scope="col">Estado (inferencia)</th><th scope="col">Respuestas</th><th scope="col">Aciertos, IC 95 %</th><th scope="col">Tendencia</th><th scope="col">Retención</th><th scope="col">Generalización</th></tr></thead>
      <tbody>${d.habilidades
        .map(
          (h) => `<tr>
            <th scope="row" data-etiqueta="">${esc(h.nombre)}</th>
            <td data-etiqueta="Estado">${esc(h.estadoTexto)}</td>
            <td data-etiqueta="Respuestas">${h.n}</td>
            <td data-etiqueta="Aciertos, IC 95 %">${h.ic ? `${pct(h.ic[0])} a ${pct(h.ic[1])}` : '—'}${h.def ? ` ${botonOrigenHTML(`habilidad|${h.id}`, h.nombre)}` : ''}</td>
            <td data-etiqueta="Tendencia">${esc(h.tendenciaTexto)}${h.variabilidad !== null ? ` <span class="meta">(variabilidad ${pct(h.variabilidad)})</span>` : ''}</td>
            <td data-etiqueta="Retención">${h.retencion ? `${h.retencion.sostenida ? 'Se mantuvo' : 'No se mantuvo'} tras ${h.retencion.dias} días` : 'Sin comprobar'}</td>
            <td data-etiqueta="Generalización">${esc(h.generalizacionTexto)}</td>
          </tr>`,
        )
        .join('')}</tbody>
    </table></div>
    <p class="meta">La retención solo cuenta tras 7 días o más sin práctica; la generalización, solo si cambia la actividad, el material, la modalidad o el contexto. «Dominio en la tarea» no es competencia en la vida diaria. <a href="${esc(aprendizaje)}">Ver la evolución detallada por periodo</a>.</p>`;
}

// Código del ensayo de ACT-07 → regla (para las lecturas de la ficha).
const reglasDe = (items) => new Map(items.filter((i) => i.actividad === 'ACT-07' && i.ensayos).flatMap((i) => i.ensayos.map((e) => [e.codigo, e.regla])));

// Ficha de confiabilidad del dato de una sesión (etapa 3; modo clínico y demostración, nunca en el
// estudio): la misma de la tanda 11, comparada con las sesiones anteriores del niño. Las sesiones
// que ya salieron con recibo solo guardan sus medidas, así que su ficha no se rehace.
function fichaDeLaSesion(historial, k, state) {
  const h = historial[k];
  if (!state.plantillasClinico || !h.ensayos.length) return '';
  const previas = historial.slice(0, k).filter((p) => p.ensayos.length).map((p) => p.ensayos);
  const medidasPrevias = historial.slice(0, k).filter((p) => !p.ensayos.length && p.resumen?.medidas).map((p) => p.resumen.medidas);
  return fichaHTML(fichaDeCalidad(h.ensayos, previas, { medidasPrevias }), state.plantillasClinico, esc);
}

// ctx: { state, ensayos, resumenes, clinico, sesiones, ninos, editSesion, params, auditar, resultados }.
// ensayos(): los del registro; resumenes(): el historial resumido de las sesiones que ya salieron en
// un lote con recibo (decisión D6; src/historia.js).
// resultados(codigo): los del entorno de análisis que trajo la configuración firmada.
// resumenLongitudinal(nino, historial) → Promise<datos>: lo da app.js (carga el mapa y corre el motor).
// DISP-20 (hallazgo en tableta física): las gráficas y las redes existían, pero no se encontraban.
// Este bloque las reúne en el perfil del niño (el panel) y en la vista de cada sesión.
export function graficasYRedesHTML(codigo, { enSesion = false } = {}) {
  const c = encodeURIComponent(codigo);
  const tesela = (href, titulo, linea, dato) => `<a class="nb-tesela nb-tesela-sin-icono" href="${href}" data-grafica="${dato}"><strong class="nb-tesela-titulo">${titulo}</strong><span class="nb-tesela-linea">${linea}</span></a>`;
  return `<section class="nb-seccion graficas-redes" aria-labelledby="graficas-titulo" data-graficas-redes>
    <header><h2 id="graficas-titulo">Gráficas y redes</h2></header>
    <div class="nb-mosaico">
      ${enSesion ? tesela(`#panel?nino=${c}`, 'Evolución de los indicadores', 'Las gráficas de todas las sesiones de este niño, en su panel.', 'indicadores') : ''}
      ${tesela(`#aprendizaje?nino=${c}&vista=evolucion`, 'Evolución por habilidad', 'Tendencia, variabilidad e incertidumbre de cada habilidad a lo largo del tiempo.', 'evolucion')}
      ${tesela(`#aprendizaje?nino=${c}&vista=mapa`, 'Red de habilidades', 'El mapa de habilidades y sus relaciones, con el estado de la evidencia de cada una.', 'mapa')}
      ${tesela(`#modelos?nino=${c}&ir=red`, 'Red de indicadores', 'Qué indicadores varían juntos en este niño. Exploratoria: no indica causas.', 'red')}
    </div>
  </section>`;
}

// Lo primero de Avance (v8): cada actividad, sesión por sesión, con sus dos últimos conteos en palabras. Solo
// las sesiones cuyos resultados puede ver el terapeuta (R16) y que siguen completas en la tableta.
export function porActividadHTML(historial, { fichas = {}, config = null, nivel = 2 } = {}) {
  const actividades = new Map();
  historial.forEach((h, i) => {
    if (!muestraIndicadores(h.sesion?.modo_fase, config)) return;
    for (const id of new Set((h.ensayos ?? []).map((r) => r.actividad))) {
      const c = conteoDe(h.ensayos.filter((r) => r.actividad === id));
      if (c.respuestas) actividades.set(id, [...(actividades.get(id) ?? []), { id: h.sesion.sesion_id, numero: i + 1, ...c }]);
    }
  });
  if (!actividades.size) return '';
  const una = ([id, cs]) => {
    const nombre = fichas[id]?.nombre ?? id;
    const [ultima, previa] = [cs.at(-1), cs.at(-2)];
    return `<section aria-labelledby="act-${esc(id)}"><h${nivel} id="act-${esc(id)}">${esc(nombre)}</h${nivel}>
      <p class="nb-dicho">Sesión ${ultima.numero}: ${textoConteo(ultima)}.${previa ? ` En la ${previa.numero}, ${previa.aciertos} en ${previa.respuestas}.` : ' Es la única.'}</p>
      ${serieHTML(cs, { titulo: `${nombre}: aciertos por sesión`, enlace: (s) => `#sesiones?sesion=${encodeURIComponent(s)}` })}</section>`;
  };
  // La que más se ha practicado, primero.
  return `<div class="nb-por-actividad" data-por-actividad>${[...actividades].sort((a, b) => b[1].length - a[1].length).map(una).join('')}</div>
    <p class="meta">Cada punto es una sesión, con su margen de error. Si los márgenes se enciman, la diferencia puede ser azar. Toca un punto para abrir la sesión.</p>`;
}
const abre = (titulo, dentro, atributo = '') => (dentro ? `<details class="nb-abre" ${atributo}><summary>${titulo}</summary>${dentro}</details>` : '');

export function renderPanel(app, { state, ensayos, resumenes = () => [], clinico = false, sesiones, ninos, editSesion, params, auditar = () => {}, resultados = () => null, resumenLongitudinal = null, cabeceraNino = null, decisiones = () => [], certificados = null, enPanel = false }) {
  const plantillas = state.plantillas;
  const nino = ninos.rows().find((n) => n.codigo === params.get('nino'));
  // v9: en el panel de la página del niño se llama como el renglón que lo abre; «Avance» es la parte de la hoja.
  const titulo = enPanel && clinico ? '<h1>Más gráficas</h1>' : `<h1 data-plantilla="ETQ-01">${esc(plantillas ? texto(plantillas, 'ETQ-01') : 'Avance')}</h1>`;
  // Lote L5: con un niño, el Panel es la pestaña «Evolución» de su perfil (cabecera común con su ruta).
  const perfil = nino && cabeceraNino ? cabeceraNino(nino) : '';
  const cabecera = perfil
    ? `${navHTML('ninos')}${perfil}<header class="nb-cabecera nb-cabecera-pagina">${titulo}</header>`
    : `${navHTML('ninos')}<header class="nb-cabecera nb-cabecera-pagina">${titulo}${nino ? `<div class="nino-celda">${iconoSVG(nino)}<span class="nino-nombre">${esc(nombreNino(nino))}</span> <strong>${esc(abreviar(nino.codigo))}</strong></div>` : ''}</header>`;
  if (!plantillas || !nino) {
    app.innerHTML = `<div class="adulto ancho panel-terapeuta">${cabecera}${!plantillas ? '<p class="mensaje">No se pudieron cargar las plantillas del panel (src/panel/plantillas.json).</p>' : vacioHTML({ icono: 'lista', titulo: 'Elige un niño.', texto: 'El panel muestra la evolución de un niño a la vez: sus sesiones, sus habilidades y la calidad de sus datos.', boceto: 'linea', acciones: [{ href: '#ninos', texto: 'Niños inscritos', primario: true }], atributos: 'data-panel-sin-nino' })}</div>`;
    return;
  }
  const historial = historialDelNino({ codigo: nino.codigo, sesiones: sesiones.rows(), ensayos: ensayos(), resumenes: resumenes(), fichas: state.fichas, items: state.items });
  const k = Number(params.get('sesion'));
  const enSesion = params.has('sesion') && Number.isInteger(k) && k >= 0 && k < historial.length;
  const base = `#panel?nino=${encodeURIComponent(nino.codigo)}`;
  // Periodo de la lista de sesiones (las gráficas usan siempre toda la historia: su franja de variación
  // sale de la línea base del Protocolo y no debe cambiar al mirar un periodo).
  const periodo = PERIODOS.some(([k]) => k === params.get('periodo')) ? params.get('periodo') : 'todas';
  const desde = periodo === 'todas' ? 0 : Math.max(0, historial.length - Number(periodo));
  const periodoHTML = `<nav class="nb-filtro panel-periodo" aria-label="Periodo de la lista de sesiones">${PERIODOS.map(([k, l]) => `<a class="boton" href="${esc(`${base}${k === 'todas' ? '' : `&periodo=${k}`}`)}"${k === periodo ? ' aria-current="true"' : ''}>${esc(l)}</a>`).join('')}</nav>`;
  const ultima = historial.at(-1)?.sesion?.inicio;
  const kpis = `<dl class="nb-kpis" data-panel-kpis>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Sesiones</dt><dd class="nb-kpi-valor">${historial.length}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Última sesión</dt><dd class="nb-kpi-valor">${esc(fechaDe(ultima))}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Consentimiento</dt><dd class="nb-kpi-valor">${esc({ vigente: 'Vigente', suspendido: 'Suspendido', retirado: 'Retirado' }[nino.consentimiento] ?? '—')}</dd></div>
    </dl>`;
  const enlaces = clinico && !perfil
    ? `<div class="acciones panel-enlaces"><a class="boton primario" href="#aprendizaje?nino=${encodeURIComponent(nino.codigo)}" data-enlace-aprendizaje>Plan de aprendizaje</a><a class="boton" href="#aprendizaje?nino=${encodeURIComponent(nino.codigo)}&vista=evolucion">Evolución por periodo</a><a class="boton" href="#modelos?nino=${encodeURIComponent(nino.codigo)}" data-enlace-modelos>Modelos del niño</a><a class="boton" href="#clinico?nino=${encodeURIComponent(nino.codigo)}" data-enlace-clinico>Modo clínico: n-de-1 y apoyo</a></div>`
    : '';
  // Gráficas de evolución: solo fuera del modo de estudio.
  const evolucion = !enSesion && (clinico ? evolucionHTML(historial, { config: state.sesion, fichas: state.fichas }) : '');
  // Lote L6: línea de tiempo de bandas por actividad, con quién decidió cada cambio (fuera del estudio).
  const bandas = !enSesion && clinico ? bandasHTML(historial, { decisiones: decisiones(nino.codigo), fichas: state.fichas }) : '';
  // Certificado de medición de la sesión abierta (propuesta 1). Fuera del modo de estudio.
  const certificado = enSesion && clinico && certificados ? certificadoDeSesion(historial[k].sesion, historial[k].ensayos, { ...certificados, resumen: historial[k].resumen }) : null;
  const cuerpo = enSesion
    ? `${certificado ? certificadoHTML(certificado, { abierto: true, nivel: 3 }) : ''}${clinico ? fichaDeLaSesion(historial, k, state) : ''}${sesionHTML(plantillas, historial, k, { config: state.sesion, fichas: state.fichas, reglas: reglasDe(state.items), resultados: resultados(nino.codigo), graficas: clinico })}
       <div class="acciones"><a class="boton" href="${esc(base)}" data-plantilla="ETQ-17">${esc(texto(plantillas, 'ETQ-17'))}</a></div>
       ${clinico ? graficasYRedesHTML(nino.codigo, { enSesion: true }) : ''}`
    : `${clinico ? abre('Cómo respondió y cuánto tardó', tableroHTML(historial, { fichas: state.fichas })) + abre('Modelos interpretables', modelosInterpretablesHTML(historial, { codigo: nino?.codigo ?? null })) : ''}${abre('Indicadores por sesión', evolucion ? `<section class="nb-seccion panel-evolucion" aria-label="Evolución de los indicadores">${evolucion.replace('</p>', `</p>${LEYENDA_EVOLUCION}`)}</section>` : '')}${abre('Bandas y quién las cambió', bandas)}
       ${clinico ? `<details class="nb-abre"${params.has('periodo') ? ' open' : ''}><summary>Todas las sesiones</summary>` : ''}<section class="nb-seccion panel-sesiones" aria-labelledby="panel-sesiones-titulo"><header><h2 id="panel-sesiones-titulo">Sesiones del periodo</h2>${historial.length > 4 ? periodoHTML : ''}</header>
       ${historialHTML(plantillas, historial.slice(desde), { config: state.sesion, fichas: state.fichas, enlace: (i) => `${base}&sesion=${desde + i}` })}</section>${clinico ? '</details>' : ''}`;
  app.innerHTML = `
    <div class="adulto ancho panel-terapeuta">
      ${cabecera}
      ${enSesion ? '' : `${perfil ? '' : kpis}${enlaces}${clinico && !enPanel ? porActividadHTML(historial, { fichas: state.fichas, config: state.sesion }) : ''}`}
      ${enSesion ? '' : '<div class="nb-abren">'}
      ${!enSesion && clinico && resumenLongitudinal ? `<details class="nb-abre"><summary>Cada habilidad, en una tabla</summary><section class="nb-seccion" aria-labelledby="resumen-longitudinal-titulo"><header><h2 id="resumen-longitudinal-titulo">Resumen longitudinal</h2></header><div data-resumen-longitudinal aria-busy="true"><p class="nb-cargando" role="status">Calculando el resumen con el motor…</p></div></section></details>` : ''}
      <div class="panel" id="contenido">${cuerpo}</div>${enSesion ? '' : `</div>${clinico ? graficasYRedesHTML(nino.codigo) : ''}${COMO_LEER}`}
      <p class="mensaje" role="status" data-panel-mensaje></p>
    </div>`;
  if (!enSesion && clinico && resumenLongitudinal) {
    const caja = app.querySelector('[data-resumen-longitudinal]');
    Promise.resolve()
      .then(() => resumenLongitudinal(nino, historial))
      .then((d) => {
        if (!caja.isConnected) return;
        caja.innerHTML = resumenLongitudinalHTML(d, { aprendizaje: `#aprendizaje?nino=${encodeURIComponent(nino.codigo)}&vista=evolucion` });
        caja.removeAttribute('aria-busy');
        enlazarOrigen(caja, () => ({ historial, habilidades: new Map((d.habilidades ?? []).map((h) => [h.id, { def: h.def, n: h.n, a: h.aciertos }])) }));
      })
      .catch((e) => {
        if (!caja.isConnected) return;
        caja.innerHTML = `<p class="aviso" role="alert">No se pudo calcular el resumen: ${esc(e.message)}. Los indicadores de abajo no dependen de él.</p>`;
        caja.removeAttribute('aria-busy');
      });
  }
  // «¿De dónde sale este número?» (propuesta 2), solo fuera del modo de estudio.
  if (clinico) enlazarOrigen(app, () => ({ historial }));
  // Auditoría (Arquitectura 10.1): qué se mostró en el panel y cuándo (las plantillas usadas).
  auditar('panel', {
    codigo_nino: nino.codigo,
    sesion_id: enSesion ? historial[k].sesion.sesion_id : null,
    plantillas: [...new Set([...app.querySelectorAll('[data-plantilla]')].map((e) => e.dataset.plantilla))],
    version_plantillas: plantillas.version,
  });
  if (!enSesion) return;
  if (certificado) enlazarCertificados(app, { certificado: () => certificado });
  // Marca «coincide / no coincide con mi observación» (H5.5): un dato más de la sesión.
  const sesionId = historial[k].sesion.sesion_id;
  for (const b of app.querySelectorAll('[data-marca]')) {
    b.onclick = () => {
      const comentario = app.querySelector(`[data-comentario][data-actividad="${CSS.escape(b.dataset.actividad)}"][data-indicador="${CSS.escape(b.dataset.indicador)}"]`)?.value.trim() ?? '';
      const marca = marcaRegistro({ actividad: b.dataset.actividad, indicador: b.dataset.indicador, coincide: b.dataset.coincide === 'true', comentario, hora: new Date().toISOString() });
      editSesion(sesionId, (r) => (r.marcas_observacion = [...(r.marcas_observacion ?? []), marca]));
      for (const otro of app.querySelectorAll(`[data-marca][data-actividad="${CSS.escape(b.dataset.actividad)}"][data-indicador="${CSS.escape(b.dataset.indicador)}"]`)) otro.setAttribute('aria-pressed', String(otro === b));
      app.querySelector('[data-panel-mensaje]').textContent = texto(plantillas, 'PNL-09');
    };
  }
}
