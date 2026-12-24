// Resumen para la familia (etapa 3, lote L8). Lógica pura, sin DOM.
//
// Plantillas CERRADAS, sin IA: el terapeuta genera el borrador, quita lo que no quiera compartir, puede
// añadir una nota con sus palabras y decide compartirlo. La familia ve solo lo compartido, con la fecha
// y quién lo compartió. El desempeño se describe respecto de la propia variación habitual del niño, con
// las frases neutrales y simétricas de las decisiones R15 y R17 (nunca «progreso» o «retroceso»).
// Fuera del modo de estudio: en el estudio la familia solo ve la participación (decisión 2 de la etapa 2).
import { bandaDeVariacion, ladoFuera } from './panel/panel.js';
import { lecturaDeSerie } from './panel/graficas.js';
import { nuevaGeneralizacion } from './inteligencia/almacen-aprendizaje.js';

export const CLAVE_RESUMEN_FAMILIA = 'neuro-blueminds.familia.resumen';
export const NOTA_MAXIMA = 500;
export const SESIONES_LINEA_BASE = 5;
export const MINIMO_POR_SESION = 5;
export const PIE_FAMILIA = 'Se compara solo con él o ella misma, nunca con otros niños. No es una evaluación ni un diagnóstico: si algo no queda claro, pregúntale al terapeuta.';
export const FRASES = Object.freeze({
  dentro: 'En la última sesión estuvo dentro de su variación habitual.',
  arriba: 'En las dos últimas sesiones estuvo por arriba de su variación habitual.',
  abajo: 'En las dos últimas sesiones estuvo por abajo de su variación habitual.',
  una_fuera: 'La última sesión fue distinta de lo habitual; una sola sesión no basta para describirlo.',
  insuficiente: 'Todavía no hay sesiones suficientes para compararla con su propia variación.',
});

export class ResumenError extends Error {}

const fechaLarga = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

// Precisión sin apoyo por sesión en una actividad (solo sesiones con 5 respuestas sin apoyo o más).
export function valoresPorSesion(observaciones, actividad) {
  return observaciones
    .filter((o) => o.actividad === actividad && !o.resumida && Array.isArray(o.secuencia))
    .sort((a, b) => (a.fecha ?? 0) - (b.fecha ?? 0))
    .map((o) => o.secuencia)
    .filter((s) => s.length >= MINIMO_POR_SESION)
    .map((s) => s.filter((x) => x.acierto).length / s.length);
}

// ¿La última sesión, fuera de la línea base, está dentro, arriba o abajo de la banda de las 5 primeras?
// Decisión P16, la misma regla que el Panel y sus gráficas (lecturaDeSerie): «por arriba» o «por abajo»
// solo si la última sesión y la anterior salen hacia el mismo lado. Una sola sesión fuera no se compara.
export function lugarRespectoDeSuVariacion(valores) {
  if (valores.length < SESIONES_LINEA_BASE + 1) return 'insuficiente';
  const banda = bandaDeVariacion(valores.slice(0, SESIONES_LINEA_BASE));
  if (!banda) return 'insuficiente';
  const lectura = lecturaDeSerie(valores.map((v) => ({ valor: v, banda, fuera: ladoFuera(v, banda) })));
  return lectura === 'sin_dato' || lectura === 'sin_base' ? 'insuficiente' : lectura;
}

export function borradorResumen({ codigo, sesiones = [], observaciones = [], objetivos = [], nombreActividad = (id) => id, nombreHabilidad = (id) => id }) {
  const lineas = [];
  const propias = sesiones.filter((s) => s.codigo_nino === codigo && s.inicio).sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
  if (propias.length) {
    const d1 = fechaLarga(propias[0].inicio);
    const d2 = fechaLarga(propias.at(-1).inicio);
    lineas.push({ id: 'participacion', tipo: 'participacion', texto: propias.length === 1 ? `El ${d1} tuvo una sesión con el terapeuta.` : `Entre el ${d1} y el ${d2} tuvo ${propias.length} sesiones con el terapeuta.` });
  } else {
    lineas.push({ id: 'participacion', tipo: 'participacion', texto: 'Todavía no hay sesiones registradas.' });
  }
  for (const o of objetivos.filter((x) => x.codigo === codigo && x.estado === 'activo')) {
    lineas.push({ id: `objetivo:${o.id}`, tipo: 'objetivo', texto: `Se está trabajando: ${nombreHabilidad(o.habilidad)}.` });
  }
  const actividades = [...new Set(observaciones.filter((o) => !o.resumida).map((o) => o.actividad))].sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
  for (const act of actividades) {
    const n = new Set(observaciones.filter((o) => o.actividad === act).map((o) => o.sesion_id)).size;
    const lugar = lugarRespectoDeSuVariacion(valoresPorSesion(observaciones, act));
    lineas.push({ id: `actividad:${act}`, tipo: 'actividad', lugar, texto: `${nombreActividad(act)}: ${n} ${n === 1 ? 'sesión' : 'sesiones'}. ${FRASES[lugar]}` });
  }
  // Fase 2 (lote 2.3, P-23): una invitación a observar en casa por cada objetivo activo. No receta
  // nada: pide contar lo que la familia ve, que es como empieza la generalización (Stokes y Baer, 1977).
  for (const o of objetivos.filter((x) => x.codigo === codigo && x.estado === 'activo')) {
    lineas.push({ id: `casa:${o.id}`, tipo: 'casa', texto: `Para casa: si ves que usa «${nombreHabilidad(o.habilidad)}» en su día, cuéntaselo al terapeuta.` });
  }
  return { codigo, lineas, pie: PIE_FAMILIA };
}

const leerMapa = (storage) => {
  try {
    return JSON.parse(storage.getItem(CLAVE_RESUMEN_FAMILIA) ?? '{}') ?? {};
  } catch {
    return {};
  }
};

// lineas: los textos elegidos del borrador (el terapeuta puede quitar líneas, no reescribirlas).
export function compartirResumen(storage, codigo, { borrador, elegidas, nota = '', persona = null, ahora = Date.now() }) {
  if (!codigo) throw new ResumenError('Falta el niño.');
  const ids = new Set(elegidas ?? []);
  const lineas = borrador.lineas.filter((l) => ids.has(l.id)).map((l) => l.texto);
  const limpia = String(nota ?? '').trim();
  if (limpia.length > NOTA_MAXIMA) throw new ResumenError(`La nota puede tener hasta ${NOTA_MAXIMA} caracteres.`);
  if (!lineas.length && !limpia) throw new ResumenError('Elige al menos una línea o escribe una nota.');
  const mapa = leerMapa(storage);
  mapa[codigo] = { fecha: ahora, por: persona?.nombre ?? null, lineas, nota: limpia, pie: PIE_FAMILIA };
  storage.setItem(CLAVE_RESUMEN_FAMILIA, JSON.stringify(mapa));
  return mapa[codigo];
}

export const leerResumenCompartido = (storage, codigo) => leerMapa(storage)[codigo] ?? null;

export function retirarResumen(storage, codigo) {
  const mapa = leerMapa(storage);
  delete mapa[codigo];
  storage.setItem(CLAVE_RESUMEN_FAMILIA, JSON.stringify(mapa));
}

// «Lo uso en mi día» contado por la familia (ACT-20). La familia no elige la fuente ni el tipo de evidencia:
// siempre es su reporte, nunca una observación directa del profesional (regla del almacén de aprendizaje).
// Solo admite las habilidades de los objetivos activos que el terapeuta definió.
export function usoFamiliar(datos, { codigo, mapa, habilidades, persona = null, ahora = Date.now() }) {
  if (!habilidades.some((h) => h.id === datos.habilidad)) throw new ResumenError('Elige una de las habilidades que se trabajan.');
  return nuevaGeneralizacion({ codigo, habilidad: datos.habilidad, contexto: datos.contexto, situacion: datos.situacion, apoyo: datos.apoyo, observacion: '', fuente: 'familia', fecha: datos.fecha, evidencia: 'reporte', persona }, mapa, ahora);
}
