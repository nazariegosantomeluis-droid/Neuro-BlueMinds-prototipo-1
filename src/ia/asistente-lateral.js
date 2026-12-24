// Fase 1 (lote 1.4, TAB-02, P-29): el asistente a la vista.
//
// Un botón «Asistente» en la cabecera del terapeuta abre un panel lateral (<dialog>) con las tareas
// que tienen sentido en la pantalla abierta. Cada tarea dice en una línea qué hace, qué datos usa y
// qué devuelve, y abre la misma tarea de siempre en la pestaña «Asistente» del plan del niño
// (vista=asistente&tarea=…). El panel no llama a ningún proveedor ni envía nada: solo lleva a la
// tarea, donde siguen el consentimiento, la vista previa de lo que se enviaría y el presupuesto.
import { esc } from '../html.js';
import { icono } from '../diseno/iconos.js';
import { TAREAS_EDUCATIVAS } from './tareas.js';

// Qué hace, qué usa y qué devuelve cada tarea, para el terapeuta (las diez de la PR #35, sin quitar
// ni añadir ninguna). El texto de TAREAS_EDUCATIVAS es la instrucción para el modelo, no para el adulto.
export const EN_UNA_LINEA_TAREA = Object.freeze({
  explicar_recomendacion: 'Explica en palabras sencillas por qué el motor propone algo, con qué datos y con cuánta incertidumbre.',
  resumir_sesiones: 'Resume las sesiones recientes por actividad: respuestas, aciertos sin apoyo, omisiones y calidad del dato.',
  interpretar_patrones: 'Ofrece dos o tres lecturas posibles de una tendencia, incluidas las que no dependen del niño, y qué dato ayudaría a distinguirlas.',
  informe_longitudinal: 'Redacta el borrador del informe a partir de sus líneas, separando hechos de interpretaciones.',
  proponer_actividades: 'Propone de 1 a 3 actividades del catálogo para las habilidades del plan, con la razón de cada una.',
  plan_educativo: 'Ordena un borrador del plan: objetivos activos, lo que muestran los datos y qué observar después.',
  oportunidades_generalizacion: 'Sugiere situaciones de la vida diaria donde observar lo que el niño ya domina en la tableta.',
  variantes: 'Propone variantes de una actividad con los mismos recursos: cambia la presentación, nunca la corrección ni las bandas.',
  adaptar_instrucciones: 'Propone consignas más cortas y concretas, sin cambiar lo que la tarea pide hacer.',
  apoyos_visuales: 'Propone apoyos visuales (secuencias, primero-después) con los recursos de la biblioteca.',
});

// Tareas por pantalla: lo que se pregunta el terapeuta donde está. El resto sigue a un toque.
export const TAREAS_POR_RUTA = Object.freeze({
  inicio: ['proponer_actividades', 'plan_educativo', 'resumir_sesiones'],
  'nueva-sesion': ['proponer_actividades', 'adaptar_instrucciones', 'apoyos_visuales'],
  ninos: ['resumir_sesiones', 'plan_educativo', 'informe_longitudinal'],
  perfil: ['resumir_sesiones', 'plan_educativo', 'informe_longitudinal'],
  aprendizaje: ['explicar_recomendacion', 'plan_educativo', 'oportunidades_generalizacion'],
  panel: ['resumir_sesiones', 'interpretar_patrones', 'informe_longitudinal'],
  sesiones: ['resumir_sesiones', 'interpretar_patrones', 'informe_longitudinal'],
  galeria: ['variantes', 'adaptar_instrucciones', 'apoyos_visuales'],
  biblioteca: ['variantes', 'adaptar_instrucciones', 'apoyos_visuales'],
  modelos: ['interpretar_patrones', 'explicar_recomendacion', 'resumir_sesiones'],
});
const PREDETERMINADAS = ['resumir_sesiones', 'proponer_actividades', 'variantes'];

export const tareasDeRuta = (ruta) => TAREAS_POR_RUTA[ruta] ?? PREDETERMINADAS;

export const enlaceTarea = (codigo, tarea) => `#aprendizaje?nino=${encodeURIComponent(codigo)}&vista=asistente&tarea=${encodeURIComponent(tarea)}`;

// ruta: la pantalla abierta; codigo: el niño de esa pantalla (o el de demostración); etiquetaNino:
// texto corto para decir de quién son los datos; activo: si hay un asistente configurado.
export function asistenteLateralHTML({ ruta = 'inicio', codigo = null, etiquetaNino = '', activo = false } = {}) {
  const tareas = tareasDeRuta(ruta);
  const tarea = (k) => {
    const t = TAREAS_EDUCATIVAS[k];
    return `<li class="nb-asistente-tarea" data-tarea-lateral="${k}">
        <p class="nb-asistente-tarea-titulo"><strong>${esc(t.titulo)}</strong></p>
        <p>${esc(EN_UNA_LINEA_TAREA[k])}</p>
        <p class="meta">${t.usaNino ? 'Usa datos del niño, sin su código' : 'No usa datos del niño'}${t.local ? ' · tiene versión local sin IA' : ''}</p>
        ${codigo ? `<a class="boton" href="${esc(enlaceTarea(codigo, k))}" data-cerrar-asistente>Abrir esta tarea</a>` : ''}
      </li>`;
  };
  return `<form method="dialog" class="nb-asistente-cabeza">
      <h2 id="asistente-lateral-titulo">${icono('ia')} Asistente</h2>
      <button type="submit" class="nb-icono-boton" aria-label="Cerrar el asistente">${icono('cerrar')}</button>
    </form>
    <p class="entradilla">Prepara borradores con los datos que ya tiene la tableta. Nada se aplica solo: todo lo revisas tú.</p>
    <p class="nb-tono-aviso nb-asistente-estado" role="note">${activo ? 'Asistente configurado. Antes de enviar, cada tarea muestra lo que se enviaría.' : 'Sin asistente configurado: las tareas con versión local funcionan sin IA y las demás se ven en modo simulado. No se envía nada.'}</p>
    ${codigo ? `<p class="meta" data-asistente-nino>Datos de: <strong>${esc(etiquetaNino || codigo)}</strong></p>` : `<div class="nb-vacio"><p><strong>Elige un niño primero.</strong> Las tareas se abren en su plan de aprendizaje.</p><div class="acciones"><a class="boton primario" href="#ninos" data-cerrar-asistente>Ir a Niños</a></div></div>`}
    <h3 class="nb-asistente-sub">Útiles en esta pantalla</h3>
    <ul class="nb-asistente-tareas">${tareas.map(tarea).join('')}</ul>
    ${codigo ? `<p><a class="nb-enlace" href="${esc(`#aprendizaje?nino=${encodeURIComponent(codigo)}&vista=asistente`)}" data-cerrar-asistente>Ver las diez tareas</a></p>` : ''}`;
}
