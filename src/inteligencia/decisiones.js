// EVALUAR y APRENDER (etapa 7): registro de decisiones del profesional y descripción de lo que pasó
// después (MOD-26). Lógica pura.
//
// El motor registra qué recomendó, qué decidió el profesional y qué se observó. La comparación
// antes/después es DESCRIPTIVA: no permite atribuir el cambio a la decisión (maduración, práctica,
// otras terapias y el día también cambian). Para una pregunta causal, el camino es un plan n-de-1 del
// modo clínico (src/clinico/n-de-1.js). El motor nunca cambia sus propios parámetros con estos
// resultados: un cambio de regla es una versión nueva, revisada por personas.
import { wilson } from '../indicadores/estadistica.js';
import { PARAMETROS_MOTOR as M, VERSION_MOTOR } from './parametros.js';

export const DECISIONES = { aceptada: 'Aceptada', modificada: 'Modificada', rechazada: 'Rechazada' };

export class DecisionError extends Error {}

// Copia mínima de la recomendación (sin los datos completos: se recalculan del historial).
const instantanea = (r) => ({ id: r.id, regla: r.regla, tipo: r.tipo, actividad: r.actividad ?? null, habilidad: r.habilidad ?? null, banda: r.banda ?? null, bandaPropuesta: r.bandaPropuesta ?? null, modalidad: r.modalidad ?? null, que: r.que, esperado: r.esperado, evaluacion: r.evaluacion, incertidumbre: r.incertidumbre?.nivel ?? null, version: r.version, huellaMotor: r.huellaMotor });

export function nuevaDecision(rec, { codigo, decision, modificacion = '', motivo = '', persona = null, ahora = Date.now() }) {
  if (!DECISIONES[decision]) throw new DecisionError(`Decisión desconocida: ${decision}.`);
  if (decision === 'modificada' && !modificacion.trim()) throw new DecisionError('Escribe qué cambiaste de la recomendación.');
  if (!codigo) throw new DecisionError('Falta el código del niño.');
  return {
    id: `D-${ahora.toString(36)}-${rec.id.slice(2, 8)}`,
    codigo,
    fecha: ahora,
    decision,
    modificacion: modificacion.trim().slice(0, 500),
    motivo: motivo.trim().slice(0, 500),
    persona,
    versionMotor: VERSION_MOTOR,
    recomendacion: instantanea(rec),
  };
}

const grupo = (obs) => {
  const a = obs.reduce((t, o) => t + o.aciertosSinApoyo, 0);
  const n = obs.reduce((t, o) => t + o.nSinApoyo, 0);
  const ens = obs.reduce((t, o) => t + o.ensayos, 0);
  const om = obs.reduce((t, o) => t + o.omisiones, 0);
  return { sesiones: obs.map((o) => o.sesion_id), aciertos: a, n, precision: n ? a / n : null, ic: wilson(a, n), omisiones: ens ? om / ens : null };
};

// Lo que se observó con la actividad de la recomendación antes y después de la decisión.
export function evaluarDecision(d, obs, { sesiones = M.evaluacion.sesiones } = {}) {
  const r = d.recomendacion;
  if (!r.actividad) return { estado: 'sin_medida', texto: 'Esta recomendación no tiene una actividad que medir; su seguimiento es el registro del profesional.' };
  const deA = obs.filter((o) => o.actividad === r.actividad && o.fecha);
  const antes = deA.filter((o) => o.fecha < d.fecha).slice(-sesiones);
  const despuesTodas = deA.filter((o) => o.fecha >= d.fecha);
  const destino = d.decision === 'aceptada' && r.bandaPropuesta ? r.bandaPropuesta : null;
  const aplicada = destino ? despuesTodas.some((o) => o.banda === destino || o.bandas.includes(destino)) : despuesTodas.length > 0;
  const despues = (destino ? despuesTodas.filter((o) => o.banda === destino) : despuesTodas).slice(0, sesiones);
  if (despues.length < sesiones) return { estado: 'pendiente', aplicada, faltan: sesiones - despues.length, texto: `Faltan ${sesiones - despues.length} sesiones con ${r.actividad}${destino ? ` en ${destino}` : ''} para describir el resultado.` };
  const A = grupo(antes);
  const B = grupo(despues);
  let direccion = null;
  if (A.precision !== null && B.precision !== null && A.ic && B.ic) {
    if (B.ic[0] > A.ic[1]) direccion = 'sube';
    else if (B.ic[1] < A.ic[0]) direccion = 'baja';
    else direccion = 'se_solapa';
  }
  const esperada = r.tipo === 'bajar_dificultad' || r.tipo === 'apoyo' ? direccion === 'sube' : r.tipo === 'subir_dificultad' ? B.precision !== null && B.precision >= 0.5 : null;
  return {
    estado: 'descrita',
    aplicada,
    antes: A,
    despues: B,
    direccion,
    enDireccionEsperada: esperada,
    texto: 'Comparación descriptiva antes y después: no permite decir que la decisión causó el cambio. Para probarlo, usa un plan n-de-1 del modo clínico.',
  };
}

// Resumen por regla de lo decidido y lo observado (para revisar las reglas en la próxima versión).
export function resumenPorRegla(decisiones, evaluaciones) {
  const out = {};
  for (const d of decisiones) {
    const k = d.recomendacion.regla;
    const s = (out[k] ??= { aceptada: 0, modificada: 0, rechazada: 0, descritas: 0, enDireccionEsperada: 0 });
    s[d.decision]++;
    const e = evaluaciones[d.id];
    if (e?.estado === 'descrita') {
      s.descritas++;
      if (e.enDireccionEsperada) s.enDireccionEsperada++;
    }
  }
  return out;
}
