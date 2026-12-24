// Datos que guarda el profesional para el motor (etapa 7): objetivos, plan, contexto, registros de
// habilidades que la tableta no mide y decisiones sobre las recomendaciones. Lógica pura.
//
// Viven en el almacén cifrado de la tableta (src/almacen.js: AES-GCM con la llave de la persona),
// como los planes n-de-1. No salen en los lotes del estudio ni van a ningún servicio. Todo es por
// niño (código) y se puede exportar y borrar por niño. Nada de un niño se usa para otro.
import { DECISIONES } from './decisiones.js';

export const CLAVES = Object.freeze({
  objetivos: 'neuro-blueminds.aprendizaje.objetivos',
  plan: 'neuro-blueminds.aprendizaje.plan',
  contexto: 'neuro-blueminds.aprendizaje.contexto',
  registros: 'neuro-blueminds.aprendizaje.registros',
  decisiones: 'neuro-blueminds.aprendizaje.decisiones',
});

export const ESTADOS_OBJETIVO = { borrador: 'Borrador', activo: 'Activo', logrado: 'Logrado', pausado: 'En pausa', retirado: 'Retirado' };
export const ESTADOS_PLAN = { borrador: 'Borrador', aprobado: 'Aprobado', en_curso: 'En curso', evaluado: 'Evaluado' };
export const NIVELES_REGISTRO = { no_observado: 'No observado', con_apoyo: 'Con apoyo', independiente: 'Sin apoyo' };
export const COMUNICACION = { habla: 'Habla', pictogramas: 'Pictogramas', dispositivo: 'Dispositivo generador de voz', senas: 'Señas', gestos: 'Gestos', otra: 'Otra' };
export const PREFERENCIA_AUDIO = { sin_preferencia: 'Sin preferencia conocida', bajo: 'Volumen bajo', evitar: 'Evitar el audio' };
export const PREFERENCIA_ANIMACION = { sin_preferencia: 'Sin preferencia conocida', reducida: 'Animación reducida' };

export class AprendizajeError extends Error {}

function leer(storage, clave, vacio) {
  try {
    const v = JSON.parse(storage.getItem(clave) ?? 'null');
    return v ?? vacio;
  } catch {
    return vacio;
  }
}
const escribir = (storage, clave, v) => storage.setItem(clave, JSON.stringify(v));
const texto = (s, max = 300) => String(s ?? '').trim().slice(0, max);

export const leerTodo = (storage, codigo) => ({
  objetivos: leer(storage, CLAVES.objetivos, []).filter((o) => o.codigo === codigo),
  plan: leer(storage, CLAVES.plan, {})[codigo] ?? null,
  contexto: leer(storage, CLAVES.contexto, {})[codigo] ?? null,
  registros: leer(storage, CLAVES.registros, []).filter((r) => r.codigo === codigo),
  decisiones: leer(storage, CLAVES.decisiones, []).filter((d) => d.codigo === codigo),
});

// ---------- Objetivos ----------
export function nuevoObjetivo({ codigo, habilidad, actividades = [], descripcion, criterio = '', apoyos = '', persona = null, origen = 'profesional' }, mapa, ahora = Date.now()) {
  if (!codigo) throw new AprendizajeError('Falta el código del niño.');
  const h = mapa.habilidades.find((x) => x.id === habilidad);
  if (!h) throw new AprendizajeError('Elige una habilidad del mapa.');
  if (!texto(descripcion)) throw new AprendizajeError('Describe el objetivo con tus palabras.');
  const validas = new Set((h.actividades ?? []).map((a) => a.id));
  const acts = actividades.filter((a) => validas.has(a));
  return { id: `O-${ahora.toString(36)}`, codigo, habilidad, actividades: acts.length ? acts : [...validas], descripcion: texto(descripcion), criterio: texto(criterio), apoyos: texto(apoyos), estado: 'activo', creado: ahora, actualizado: ahora, persona, origen };
}
export function guardarObjetivo(storage, objetivo) {
  const todos = leer(storage, CLAVES.objetivos, []).filter((o) => o.id !== objetivo.id);
  escribir(storage, CLAVES.objetivos, [...todos, objetivo]);
}
export function cambiarEstadoObjetivo(storage, id, estado, ahora = Date.now()) {
  if (!ESTADOS_OBJETIVO[estado]) throw new AprendizajeError(`Estado desconocido: ${estado}.`);
  const todos = leer(storage, CLAVES.objetivos, []);
  const o = todos.find((x) => x.id === id);
  if (!o) throw new AprendizajeError('El objetivo no existe.');
  o.estado = estado;
  o.actualizado = ahora;
  escribir(storage, CLAVES.objetivos, todos);
  return o;
}

// ---------- Plan (aprobación del profesional) ----------
export function cambiarPlan(storage, codigo, { estado, persona = null, notas = '' }, ahora = Date.now()) {
  if (!ESTADOS_PLAN[estado]) throw new AprendizajeError(`Estado de plan desconocido: ${estado}.`);
  const objetivos = leer(storage, CLAVES.objetivos, []).filter((o) => o.codigo === codigo && o.estado === 'activo');
  if (estado === 'aprobado' && !objetivos.length) throw new AprendizajeError('Para aprobar el plan hace falta al menos un objetivo activo.');
  const todos = leer(storage, CLAVES.plan, {});
  const antes = todos[codigo] ?? { historial: [] };
  todos[codigo] = { estado, persona, notas: texto(notas, 500), fecha: ahora, objetivos: objetivos.map((o) => o.id), historial: [...(antes.historial ?? []), { estado, persona, fecha: ahora }].slice(-50) };
  escribir(storage, CLAVES.plan, todos);
  return todos[codigo];
}

// ---------- Contexto (lo da o confirma quien conoce al niño) ----------
export function normalizarContexto(c) {
  const lista = (xs, valido) => [...new Set((Array.isArray(xs) ? xs : []).filter((x) => valido(x)))];
  return {
    comunicacion: lista(c.comunicacion, (x) => x in COMUNICACION),
    intereses: texto(c.intereses),
    materiales: texto(c.materiales),
    sensorial: {
      audio: c.sensorial?.audio in PREFERENCIA_AUDIO ? c.sensorial.audio : 'sin_preferencia',
      animacion: c.sensorial?.animacion in PREFERENCIA_ANIMACION ? c.sensorial.animacion : 'sin_preferencia',
      notas: texto(c.sensorial?.notas),
    },
    accesibilidad: texto(c.accesibilidad),
    idioma: texto(c.idioma, 40) || 'es-MX',
    contextoEducativo: texto(c.contextoEducativo),
    apoyos: texto(c.apoyos),
    fuente: ['profesional', 'familia_confirmada'].includes(c.fuente) ? c.fuente : 'profesional',
  };
}
export function guardarContexto(storage, codigo, c, { persona = null, ahora = Date.now() } = {}) {
  const todos = leer(storage, CLAVES.contexto, {});
  todos[codigo] = { ...normalizarContexto(c), persona, fecha: ahora };
  escribir(storage, CLAVES.contexto, todos);
  return todos[codigo];
}

// ---------- Registros del profesional (habilidades que la tableta no mide) ----------
export function guardarRegistro(storage, { codigo, habilidad, nivel, texto: t = '', persona = null }, mapa, ahora = Date.now()) {
  if (!mapa.habilidades.some((h) => h.id === habilidad)) throw new AprendizajeError('Habilidad desconocida.');
  if (!NIVELES_REGISTRO[nivel]) throw new AprendizajeError('Elige el nivel observado.');
  const r = { id: `G-${ahora.toString(36)}`, codigo, habilidad, nivel: NIVELES_REGISTRO[nivel], texto: texto(t), persona, fecha: ahora };
  escribir(storage, CLAVES.registros, [...leer(storage, CLAVES.registros, []), r]);
  return r;
}

// ---------- Decisiones ----------
export function guardarDecision(storage, d) {
  if (!DECISIONES[d?.decision]) throw new AprendizajeError('Decisión desconocida.');
  escribir(storage, CLAVES.decisiones, [...leer(storage, CLAVES.decisiones, []), d]);
}

// ---------- Exportar y borrar por niño ----------
export const exportarDelNino = (storage, codigo) => JSON.stringify({ formato: 'autipal-aprendizaje', version: 1, codigo, ...leerTodo(storage, codigo) }, null, 2);

export function borrarDelNino(storage, codigo) {
  const sin = (xs) => xs.filter((x) => x.codigo !== codigo);
  const sinClave = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== codigo));
  escribir(storage, CLAVES.objetivos, sin(leer(storage, CLAVES.objetivos, [])));
  escribir(storage, CLAVES.registros, sin(leer(storage, CLAVES.registros, [])));
  escribir(storage, CLAVES.decisiones, sin(leer(storage, CLAVES.decisiones, [])));
  escribir(storage, CLAVES.plan, sinClave(leer(storage, CLAVES.plan, {})));
  escribir(storage, CLAVES.contexto, sinClave(leer(storage, CLAVES.contexto, {})));
}

// ---------- ACT-20 «Lo uso en mi día» (etapa 8B): oportunidades de generalización ----------
// Observaciones fuera de la tableta, con su fuente. No son mediciones estandarizadas: el seguimiento
// longitudinal las muestra como «contexto» con su fuente, nunca como una precisión.
export const CONTEXTOS = { casa: 'Casa', aula: 'Aula', comunidad: 'Comunidad', terapia: 'Terapia (fuera de la tableta)', otro: 'Otro' };
export const APOYOS = { ninguno: 'Sin apoyo', visual: 'Apoyo visual', gestual: 'Gestual', verbal: 'Verbal', fisico: 'Físico' };
export const FUENTES = { profesional: 'Observado por el profesional', familia: 'Reportado por la familia', docente: 'Reportado por el docente' };
export const EVIDENCIAS = { directa: 'Observación directa', reporte: 'Reporte de otra persona', producto: 'Producto o registro escrito (no se guarda el archivo)' };

// Un campo <input type="date"> entrega «AAAA-MM-DD» sin hora. Date.parse lo lee como medianoche UTC, que en
// México (UTC−6) cae el día anterior. Se guarda el mediodía local de ese día: queda en la fecha elegida en
// cualquier zona horaria del continente. Las marcas con hora completa se leen sin cambio.
function instanteDeFecha(fecha) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha ?? '');
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12).getTime() : Date.parse(fecha ?? '');
}

export function nuevaGeneralizacion({ codigo, habilidad, contexto, situacion, apoyo, observacion = '', fuente, fecha, evidencia, persona = null }, mapa, ahora = Date.now()) {
  if (!codigo) throw new AprendizajeError('Falta el código del niño.');
  if (!mapa.habilidades.some((h) => h.id === habilidad)) throw new AprendizajeError('Elige una habilidad del mapa.');
  if (!CONTEXTOS[contexto]) throw new AprendizajeError('Elige el contexto.');
  if (!APOYOS[apoyo]) throw new AprendizajeError('Elige el tipo de apoyo.');
  if (!FUENTES[fuente]) throw new AprendizajeError('Elige la fuente de la información.');
  if (!EVIDENCIAS[evidencia]) throw new AprendizajeError('Elige el tipo de evidencia.');
  if (fuente !== 'profesional' && evidencia === 'directa') throw new AprendizajeError('Un reporte de la familia o del docente no es una observación directa del profesional: elige «Reporte de otra persona».');
  const t = instanteDeFecha(fecha);
  if (!Number.isFinite(t) || t > ahora + 86400000) throw new AprendizajeError('Escribe una fecha válida que no esté en el futuro.');
  if (!texto(situacion)) throw new AprendizajeError('Describe la situación en pocas palabras.');
  return { id: `G-${ahora.toString(36)}`, tipo: 'generalizacion', actividad: 'ACT-20', codigo, habilidad, contexto: CONTEXTOS[contexto], situacion: texto(situacion), nivel: APOYOS[apoyo], apoyo, observacion: texto(observacion, 500), texto: texto(observacion, 500), fuente, evidencia, fecha: t, registrado: ahora, persona };
}

export function guardarGeneralizacion(storage, g) {
  escribir(storage, CLAVES.registros, [...leer(storage, CLAVES.registros, []), g]);
  return g;
}

// ---------- Contexto de cada sesión (lote 3.5, 23 dic 2026) ----------
// Al cerrar una sesión con un niño, el terapeuta puede marcar en segundos dónde fue, cuánto ruido hubo,
// en qué momento del día y si la familia contó cambios de rutina. Es una OBSERVACIÓN con su fuente: la
// síntesis «¿Por qué pudo cambiar?» la muestra como coincidencia; el motor no la usa. Sin sensores.
// Va en el mismo almacén cifrado que los registros (tipo «contexto_sesion»), sin una clave nueva.
export const LUGARES_SESION = { consultorio: 'Consultorio', casa: 'Casa', escuela: 'Escuela', otro: 'Otro lugar' };
export const RUIDO_SESION = { bajo: 'Tranquilo', medio: 'Algo de ruido', alto: 'Mucho ruido' };
export const MOMENTOS_SESION = { manana: 'Mañana', mediodia: 'Mediodía', tarde: 'Tarde' };
export const CAMBIOS_RUTINA = { no: 'No', si: 'Sí', no_se_sabe: 'No se sabe' };
const CAMPOS_CONTEXTO = { lugar: LUGARES_SESION, ruido: RUIDO_SESION, momento: MOMENTOS_SESION, cambiosRutina: CAMBIOS_RUTINA };

export function guardarContextoSesion(storage, { codigo, sesion, persona = null, ...campos }, ahora = Date.now()) {
  if (!codigo || !sesion) throw new AprendizajeError('Falta el niño o la sesión.');
  const todos = leer(storage, CLAVES.registros, []);
  const previo = todos.find((r) => r.tipo === 'contexto_sesion' && r.sesion === sesion && r.codigo === codigo);
  const limpio = {};
  for (const [k, opciones] of Object.entries(CAMPOS_CONTEXTO)) {
    const v = campos[k] ?? previo?.[k] ?? null;
    if (v !== null && v !== '' && !opciones[v]) throw new AprendizajeError(`Valor no válido para ${k}.`);
    limpio[k] = v || null;
  }
  const r = { id: previo?.id ?? `CX-${ahora.toString(36)}`, tipo: 'contexto_sesion', codigo, sesion, ...limpio, fuente: 'terapeuta', persona, fecha: ahora };
  escribir(storage, CLAVES.registros, [...todos.filter((x) => x !== previo), r]);
  return r;
}

export const contextosDeSesion = (registros = []) => new Map(registros.filter((r) => r.tipo === 'contexto_sesion').map((r) => [r.sesion, r]));
