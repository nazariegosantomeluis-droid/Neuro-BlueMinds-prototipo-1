// Orquestación del asistente educativo (etapa 8C). Independiente del proveedor: la tableta solo habla
// con el intermediario de Neuro-BlueMinds o del consultorio (config/redactor.json), que guarda la clave
// y elige el proveedor (Claude, OpenAI u otro compatible) sin que cambie nada aquí. Si no hay
// intermediario, red o presupuesto, las tareas que tienen versión local la dan sin IA, etiquetada.
//
// Protección: nunca en el modo de estudio; apagado por defecto (Ajustes); consentimiento por niño para
// las tareas que mandan datos del niño (sin identificadores); entrada limpiada y acotada; presupuesto
// diario; registro de cada tarea SIN su contenido; salida verificada (verificarSalida).
import { TAREAS_EDUCATIVAS, construirEntrada, limpiarEducativo, dentroDelLimite, tamano, verificarSalida, TIPOS_BLOQUE } from './tareas.js';
import { configuracionValida } from '../modelos/redactor.js';
import { generarLocal } from '../biblioteca/variantes.js';

export const CLAVE_REGISTRO_IA = 'neuro-blueminds.ia.registro';
export const CLAVE_CONSENTIMIENTO_IA = 'neuro-blueminds.ia.consentimiento';
export const PRESUPUESTO_DIARIO = 40;

const leer = (s, k, v) => {
  try {
    return JSON.parse(s.getItem(k) ?? 'null') ?? v;
  } catch {
    return v;
  }
};

// Consentimiento para mandar datos (sin identificadores) de un niño al asistente. Lo registra el
// profesional tras informar a la familia; se puede retirar en cualquier momento.
export const consentimientoIA = (storage, codigo) => leer(storage, CLAVE_CONSENTIMIENTO_IA, {})[codigo] ?? null;
export function fijarConsentimientoIA(storage, codigo, si, { persona = null, ahora = Date.now() } = {}) {
  const todos = leer(storage, CLAVE_CONSENTIMIENTO_IA, {});
  todos[codigo] = si ? { otorgado: true, persona, fecha: ahora } : null;
  storage.setItem(CLAVE_CONSENTIMIENTO_IA, JSON.stringify(todos));
}

export const registroIA = (storage) => leer(storage, CLAVE_REGISTRO_IA, []);
const anotar = (storage, fila) => storage.setItem(CLAVE_REGISTRO_IA, JSON.stringify([...registroIA(storage), fila].slice(-300)));
export const usadasHoy = (storage, ahora = Date.now()) => registroIA(storage).filter((f) => f.modo === 'ia' && new Date(f.fecha).toDateString() === new Date(ahora).toDateString()).length;

// ¿Se puede pedir esta tarea a la IA? Devuelve { si, motivo }.
export function disponibilidad(tarea, { modo, servicio, local, storage, codigo = null, ahora = Date.now() }) {
  const t = TAREAS_EDUCATIVAS[tarea];
  if (!t) return { si: false, motivo: 'Tarea desconocida.' };
  if (modo === 'estudio') return { si: false, motivo: 'En el modo de estudio el asistente no se usa.' };
  if (!configuracionValida(servicio, local)) return { si: false, motivo: 'El asistente IA no está configurado o está apagado (Ajustes, «Asistente de IA»).' };
  if (t.usaNino && !consentimientoIA(storage, codigo)) return { si: false, motivo: 'Falta registrar el consentimiento para usar el asistente con los datos de este niño.' };
  if (usadasHoy(storage, ahora) >= PRESUPUESTO_DIARIO) return { si: false, motivo: `Se alcanzó el límite de ${PRESUPUESTO_DIARIO} tareas de IA por día en esta tableta.` };
  return { si: true };
}

// Lo que saldría de la tableta (para mostrarlo antes de mandarlo).
export function vistaPrevia(tarea, fuentes) {
  const entrada = limpiarEducativo(construirEntrada(tarea, fuentes));
  return { entrada, bytes: tamano(entrada), dentro: dentroDelLimite(entrada) };
}

// Pide la tarea a la IA. fetch se inyecta (pruebas). Nunca lanza: devuelve { ok, ... }.
export async function pedirTarea(tarea, fuentes, { modo, servicio, local, storage, codigo = null, fetch = globalThis.fetch, ahora = Date.now(), actividadesValidas = [] }) {
  const d = disponibilidad(tarea, { modo, servicio, local, storage, codigo, ahora });
  if (!d.si) return { ok: false, motivo: d.motivo, local: TAREAS_EDUCATIVAS[tarea]?.local ?? false };
  const { entrada, bytes, dentro } = vistaPrevia(tarea, fuentes);
  if (!dentro) return { ok: false, motivo: 'Los datos son demasiados para mandarlos; reduce el periodo.', local: TAREAS_EDUCATIVAS[tarea].local };
  const fila = { fecha: ahora, tarea, modo: 'ia', bytes, ok: false, proveedor: null };
  try {
    const r = await fetch(servicio, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(local.codigo ? { 'X-Codigo-Consultorio': local.codigo } : {}) },
      // Fase 3: con datos de un niño se declara el consentimiento específico para IA externa (ya
      // comprobado en disponibilidad); el servidor exige esta declaración y su propia autorización.
      body: JSON.stringify({ tarea, resumen: entrada, ...(TAREAS_EDUCATIVAS[tarea].usaNino ? { consentimiento: { ia_externa: true, version: 1 } } : {}) }),
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
      cache: 'no-store',
    });
    if (!r.ok) {
      anotar(storage, { ...fila, estado: r.status });
      return { ok: false, motivo: r.status === 429 ? 'El servidor alcanzó su límite de uso; intenta más tarde.' : `El servidor del asistente respondió ${r.status}.`, local: TAREAS_EDUCATIVAS[tarea].local };
    }
    const j = await r.json();
    const v = verificarSalida(tarea, j?.texto, entrada, { actividadesValidas });
    // Fase 6: la respuesta dice si fue SIMULADA y trae la traza del servidor (sin contenido). El
    // registro local guarda la traza y el estado de revisión profesional, nunca el texto.
    const simulado = j?.simulado === true;
    const t = j?.traza && typeof j.traza === 'object' ? j.traza : null;
    const traza = t ? { id: String(t.id ?? ''), modelo: t.modelo ?? null, version_prompt: t.version_prompt ?? null, version_app: t.version_app ?? null, tokens_entrada: t.tokens_entrada ?? null, tokens_salida: t.tokens_salida ?? null, coste_usd: t.coste_usd ?? null } : null;
    anotar(storage, { ...fila, ok: v.ok, proveedor: j?.proveedor ?? null, avisos: v.avisos?.length ?? 0, simulado, traza, revision: 'pendiente' });
    return { ...v, proveedor: j?.proveedor ?? 'intermediario', origen: simulado ? 'simulado' : 'ia', simulado, traza, entrada };
  } catch {
    anotar(storage, { ...fila, estado: 'sin_conexion' });
    return { ok: false, motivo: 'No se pudo contactar al asistente (¿sin conexión?).', local: TAREAS_EDUCATIVAS[tarea].local };
  }
}

// ---------- Versiones locales, sin IA (deterministas, etiquetadas) ----------
const b = (tipo, texto) => ({ tipo, texto, apoyo: [], verificado: true });
const pct = (x) => `${Math.round(100 * x)} %`;

export function tareaLocal(tarea, f, { storage = null, ahora = Date.now() } = {}) {
  const fila = (ok) => storage && anotar(storage, { fecha: ahora, tarea, modo: 'local', bytes: 0, ok });
  let bloques = [];
  let propuestas = [];
  switch (tarea) {
    case 'explicar_recomendacion': {
      const r = f.recomendacion;
      bloques = [b('propuesta', r.que), b('interpretacion', `Por qué: ${r.porque}`), ...(r.datos ?? []).slice(0, 6).map((d) => b(d.tipo === 'medido' ? 'dato' : d.tipo === 'observacion' ? 'observacion' : 'interpretacion', `${d.etiqueta}: ${d.valor}`)), b('interpretacion', `Incertidumbre ${r.incertidumbre?.nivel}: ${r.incertidumbre?.detalle ?? ''}`), b('propuesta', `Qué observar: ${r.esperado} Se evaluará así: ${r.evaluacion?.criterio ?? ''}`)];
      break;
    }
    case 'resumir_sesiones': {
      const e = construirEntrada('resumir_sesiones', f);
// Una línea por sesión, de la más reciente a la más antigua. Solo se dice lo que se aparta de lo normal.
      const parte = (s) => `${s.actividad}${s.banda ? `, banda ${s.banda}` : ''}: ${s.aciertos_sin_apoyo} de ${s.sin_apoyo} sin apoyo${s.sin_apoyo ? ` (${pct(s.aciertos_sin_apoyo / s.sin_apoyo)})` : ''}${s.omisiones ? `, ${s.omisiones} sin respuesta` : ''}${s.con_apoyo ? `, ${s.con_apoyo} con apoyo` : ''}${s.calidad !== null && s.calidad < 1 ? `, calidad del dato ${s.calidad.toFixed(2)}` : ''}`;
      const ids = [...new Set(e.sesiones.map((s) => s.sesion))].sort((x, y) => y - x);
      bloques = ids.length ? ids.map((id) => b('dato', `Sesión ${id}. ${e.sesiones.filter((s) => s.sesion === id).map(parte).join('; ')}.`)) : [b('observacion', 'Todavía no hay sesiones.')];
      break;
    }
    case 'oportunidades_generalizacion': {
      const e = construirEntrada('oportunidades_generalizacion', f);
      bloques = e.habilidades.length ? e.habilidades.map((h) => b('propuesta', `${h.titulo}: buscar una situación cotidiana distinta de la tableta${e.contextos_registrados.some((c) => c.habilidad === h.habilidad) ? ' además de los contextos ya registrados' : ''} y registrarla en «Fuera de la tableta».`)) : [b('observacion', 'Ninguna habilidad tiene todavía dominio en la tarea.')];
      break;
    }
    case 'informe_longitudinal':
      bloques = (f.informe?.secciones ?? []).flatMap((s) => s.lineas.map((l) => b(l.tipo === 'hecho' ? 'observacion' : 'interpretacion', `${s.titulo}: ${l.texto}`)));
      break;
    case 'interpretar_patrones':
      bloques = (f.patrones ?? []).length ? f.patrones.map((p) => b('interpretacion', `${p.descripcion}. Lecturas posibles: práctica con la misma tarea, cambios del día o del entorno, o un cambio en el niño. Para distinguirlas: ${p.distinguir}`)) : [b('observacion', 'No hay patrones con datos suficientes.')];
      break;
    case 'variantes':
      propuestas = generarLocal(f.actividad, { recursos: f.recursos ?? [], categoria: f.categoria ?? null });
      bloques = [b('generado', `${propuestas.length} variantes generadas por reglas, sin IA.`)];
      break;
    default:
      fila(false);
      return { ok: false, motivo: 'Esta tarea necesita el asistente IA; no tiene versión local.' };
  }
  fila(true);
  return { ok: true, origen: 'local', proveedor: 'Versión local sin IA', bloques, propuestas, avisos: [] };
}

// Patrones para «interpretar patrones»: tendencias, retención y calidad, ya calculados por el motor.
export function patronesDe(analisis, mapa, { tendenciaDe, serieHabilidad, retencionesDe }) {
  const out = [];
  for (const h of analisis.perfil.habilidades.filter((x) => (x.n ?? 0) > 0)) {
    const def = mapa.habilidades.find((x) => x.id === h.id);
    const s = serieHabilidad(def, analisis.perfil.observaciones);
    const t = tendenciaDe(s);
    if (t.estado === 'sube' || t.estado === 'baja') out.push({ habilidad: h.id, descripcion: `${def.nombre}: la precisión ${t.estado} entre sesiones (pendiente con IC que no incluye el cero, ${t.n} sesiones)`, distinguir: 'comparar con una condición nueva (otra modalidad u otro ejemplar) y revisar si cambió la banda o el apoyo.' });
    const r = retencionesDe(s);
    for (const c of r.controles) out.push({ habilidad: h.id, descripcion: `${def.nombre}: tras ${c.dias} días sin práctica, la precisión fue ${pct(c.p)} (${c.sostenida ? 'se sostuvo' : 'no se sostuvo'})`, distinguir: 'otro control de retención tras un intervalo parecido.' });
  }
  for (const a of analisis.anomalias) out.push({ habilidad: null, descripcion: `Sesión con calidad del dato marcada (${a.actividad}: ${a.motivos.join(', ')})`, distinguir: 'revisar las condiciones de esa sesión antes de usar sus datos.' });
  return out.slice(0, 20);
}

export { TIPOS_BLOQUE, TAREAS_EDUCATIVAS };
