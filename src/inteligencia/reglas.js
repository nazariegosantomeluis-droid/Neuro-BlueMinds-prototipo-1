// Nivel 1 del motor (etapa 7): reglas deterministas de seguridad, límites y calidad. Lógica pura.
// docs/ai/guardrails.md. Ninguna recomendación llega al profesional sin pasar por aquí, y nada de los
// niveles 2 (modelos) y 3 (IA generativa) puede saltarse estas reglas: el nivel 3 solo redacta el
// texto de recomendaciones que ya pasaron.
//
// Igual que la envolvente C9 (src/envolvente.js), una recomendación bloqueada no se descarta en
// silencio: queda en la lista de bloqueadas con la regla que la bloqueó, para auditarla.
import { habilitadoParaRecomendar } from './registro-modelos.js';
import { INVESTIGACION } from '../catalogo.js';

export const REGLAS = Object.freeze({
  'R1': 'En el modo de estudio el motor no recomienda nada: el Protocolo fija lo que se hace en cada sesión.',
  'R2': 'Sin consentimiento vigente no se planean sesiones con el niño.',
  'R3': 'El terapeuta fijó la banda de esta actividad: el motor no propone cambiarla.',
  'R4': 'La dificultad cambia como máximo un nivel por recomendación y solo a una banda que existe.',
  'R5': 'Con datos de calidad baja no se propone cambiar la dificultad.',
  'R6': 'Con datos insuficientes no se propone cambiar la dificultad: primero se recogen más.',
  'R7': 'Solo pueden respaldar una recomendación los componentes habilitados en el registro de modelos.',
  'R8': 'El motor no propone por su cuenta actividades de investigación (ACT-12 y ACT-13).',
  'R9': 'El contexto del niño indica que el audio no le conviene: no se propone audio.',
  'R10': 'Después de señales de malestar o cansancio no se propone subir la dificultad.',
  'R11': 'Cada recomendación debe explicar qué, por qué, con qué datos, con qué evidencia, con qué incertidumbre, qué se espera y cómo se evaluará.',
});

const CAMBIA_DIFICULTAD = new Set(['subir_dificultad', 'bajar_dificultad']);
const PROPONE_POR_SU_CUENTA = new Set(['subir_dificultad', 'repaso', 'generalizacion', 'objetivo', 'siguiente_actividad']);
const CAMPOS_EXPLICACION = ['que', 'porque', 'datos', 'evidencia', 'incertidumbre', 'esperado', 'evaluacion'];
const ACTIVIDADES_CON_AUDIO = new Set(['ACT-05', 'ACT-15']);

// Primera regla que bloquea la recomendación, o null.
export function reglaQueBloquea(rec, { estudio, nino, perfil, contexto, objetivos = [] }) {
  if (estudio) return 'R1';
  if (nino && nino.consentimiento && nino.consentimiento !== 'vigente') return 'R2';
  if (CAMPOS_EXPLICACION.some((c) => rec[c] === undefined || rec[c] === null || rec[c] === '' || (Array.isArray(rec[c]) && !rec[c].length))) return 'R11';
  if ((rec.modelos ?? []).some((id) => !habilitadoParaRecomendar(id))) return 'R7';
  const dif = perfil?.dificultad?.find((d) => d.actividad === rec.actividad);
  if (CAMBIA_DIFICULTAD.has(rec.tipo)) {
    if (dif?.fijada) return 'R3';
    if (!dif || dif.estado === 'calidad_baja') return 'R5';
    if (dif.estado === 'insuficiente') return 'R6';
    const destino = rec.bandaPropuesta;
    const ids = (rec.bandas ?? []);
    if (!ids.includes(destino) || Math.abs(ids.indexOf(destino) - ids.indexOf(dif.banda)) !== 1) return 'R4';
  }
  const enObjetivo = objetivos.some((o) => o.estado === 'activo' && (o.actividades ?? []).includes(rec.actividad));
  if (INVESTIGACION.includes(rec.actividad) && PROPONE_POR_SU_CUENTA.has(rec.tipo) && !enObjetivo) return 'R8';
  if (contexto?.sensorial?.audio === 'evitar' && (rec.modalidad === 'AV' || ACTIVIDADES_CON_AUDIO.has(rec.actividad))) return 'R9';
  return null;
}

// Aplica las reglas a todas las candidatas. R10 mira el conjunto: si hay una pausa por malestar o
// cansancio, ninguna subida pasa.
export function aplicarReglas(candidatas, ctx) {
  const pasan = [];
  const bloqueadas = [];
  const hayMalestar = candidatas.some((r) => r.tipo === 'pausa' && r.porMalestar);
  for (const rec of candidatas) {
    const regla = reglaQueBloquea(rec, ctx) ?? (hayMalestar && rec.tipo === 'subir_dificultad' ? 'R10' : null);
    if (regla) bloqueadas.push({ ...rec, bloqueadaPor: regla, motivoBloqueo: REGLAS[regla] });
    else pasan.push(rec);
  }
  return { pasan, bloqueadas };
}
