// Pantalla del panel del terapeuta (#panel?nino=CÓDIGO&sesion=k). Dibuja lo que arma panel.js con
// los datos del dispositivo y guarda las marcas «coincide / no coincide» (H5.5). Funciona sin
// conexión: todo sale del registro local. El niño aparece por su ícono y su código abreviado.
import { esc, navHTML } from '../paginas.js';
import { iconoSVG } from '../ninos-pantalla.js';
import { nombreNino, abreviar } from '../ninos.js';
import { historialDelNino, historialHTML, sesionHTML, evolucionHTML, texto, marcaRegistro } from './panel.js';
import { fichaDeCalidad, fichaHTML } from '../clinico/ficha-calidad.js';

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
export function renderPanel(app, { state, ensayos, resumenes = () => [], clinico = false, sesiones, ninos, editSesion, params, auditar = () => {}, resultados = () => null }) {
  const plantillas = state.plantillas;
  const nino = ninos.rows().find((n) => n.codigo === params.get('nino'));
  const cabecera = `${navHTML('ninos')}<h1 data-plantilla="ETQ-01">${esc(plantillas ? texto(plantillas, 'ETQ-01') : 'Panel del terapeuta')}</h1>`;
  if (!plantillas || !nino) {
    app.innerHTML = `<div class="adulto ancho panel-terapeuta">${cabecera}<p class="mensaje">${!plantillas ? 'No se pudieron cargar las plantillas del panel (src/panel/plantillas.json).' : 'Elige un niño desde «Niños inscritos».'}</p><div class="acciones"><a class="boton" href="#ninos">Niños inscritos</a></div></div>`;
    return;
  }
  const historial = historialDelNino({ codigo: nino.codigo, sesiones: sesiones.rows(), ensayos: ensayos(), resumenes: resumenes(), fichas: state.fichas, items: state.items });
  const k = Number(params.get('sesion'));
  const enSesion = params.has('sesion') && Number.isInteger(k) && k >= 0 && k < historial.length;
  const base = `#panel?nino=${encodeURIComponent(nino.codigo)}`;
  const cuerpo = enSesion
    ? `${clinico ? fichaDeLaSesion(historial, k, state) : ''}${sesionHTML(plantillas, historial, k, { config: state.sesion, fichas: state.fichas, reglas: reglasDe(state.items), resultados: resultados(nino.codigo), graficas: clinico })}
       <div class="acciones"><a class="boton" href="${esc(base)}" data-plantilla="ETQ-17">${esc(texto(plantillas, 'ETQ-17'))}</a></div>`
    : `${clinico ? evolucionHTML(historial, { config: state.sesion, fichas: state.fichas }) : ''}${historialHTML(plantillas, historial, { config: state.sesion, fichas: state.fichas, enlace: (i) => `${base}&sesion=${i}` })}${
        // Modo clínico (tanda 12): comparación n-de-1 y apoyo por ensayo; nunca en modo de estudio.
        clinico ? `<div class="acciones"><a class="boton primario" href="#aprendizaje?nino=${encodeURIComponent(nino.codigo)}" data-enlace-aprendizaje>Plan de aprendizaje</a><a class="boton" href="#modelos?nino=${encodeURIComponent(nino.codigo)}" data-enlace-modelos>Modelos del niño</a><a class="boton" href="#clinico?nino=${encodeURIComponent(nino.codigo)}" data-enlace-clinico>Modo clínico: n-de-1 y apoyo</a></div>` : ''
      }`;
  app.innerHTML = `
    <div class="adulto ancho panel-terapeuta">
      ${cabecera}
      <div class="nino-celda">${iconoSVG(nino)}<span class="nino-nombre">${esc(nombreNino(nino))}</span> <strong>${esc(abreviar(nino.codigo))}</strong></div>
      <div class="panel" id="contenido">${cuerpo}</div>
      <p class="mensaje" role="status" data-panel-mensaje></p>
    </div>`;
  // Auditoría (Arquitectura 10.1): qué se mostró en el panel y cuándo (las plantillas usadas).
  auditar('panel', {
    codigo_nino: nino.codigo,
    sesion_id: enSesion ? historial[k].sesion.sesion_id : null,
    plantillas: [...new Set([...app.querySelectorAll('[data-plantilla]')].map((e) => e.dataset.plantilla))],
    version_plantillas: plantillas.version,
  });
  if (!enSesion) return;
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
