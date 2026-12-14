// Siguiente mejor oportunidad de aprendizaje (etapa 8A, OPO-01). Lógica pura, sin DOM.
// docs/architecture/adaptive-learning-engine.md, sección «Siguiente mejor oportunidad».
//
// Propone de 1 a 3 ALTERNATIVAS de qué trabajar a continuación, cada una con su ventaja y su límite,
// para que el profesional compare y elija (o proponga otra). No impone un itinerario: el orden sale de
// criterios explícitos y lexicográficos, no de una puntuación opaca, y ninguno viene de otros niños:
//   1. Está en un objetivo activo del profesional.
//   2. Los datos de su actividad tienen calidad suficiente.
//   3. Tipo de oportunidad: consolidar (retención pendiente) > practicar (dificultad adecuada o
//      ajustable) > generalizar > observar (datos insuficientes).
//   4. Menos días desde la última práctica primero (o nunca practicada).
// Considera: objetivos, evidencia, desempeño reciente, historial, retención, generalización, apoyos,
// contexto (audio a evitar), calidad, incertidumbre y decisiones anteriores (una alternativa rechazada
// hace menos de 14 días baja al final y lo dice).
import { PARAMETROS_MOTOR as M, dato } from './parametros.js';
import { actividadesDe } from './mapa.js';
import { nueva, actividadVigente } from './recomendador.js';
import { aplicarReglas } from './reglas.js';
import { INVESTIGACION } from '../catalogo.js';

const DIA = 86400000;
export const OPORTUNIDADES = {
  consolidar: { nombre: 'Consolidar', ventaja: 'Comprueba si lo logrado en la tarea se sostiene con el tiempo.', limite: 'No agrega habilidades nuevas en esa sesión.' },
  practicar: { nombre: 'Practicar', ventaja: 'Más oportunidades de aprendizaje en una banda que parece adecuada o ajustable.', limite: 'Si la banda resulta difícil ese día, conviene bajarla o agregar apoyo.' },
  generalizar: { nombre: 'Generalizar', ventaja: 'Comprueba si lo aprendido vale con otra modalidad, otro ejemplar u otra actividad.', limite: 'La condición nueva puede ser más difícil por sí misma; un tropiezo no borra lo logrado.' },
  observar: { nombre: 'Observar más', ventaja: 'Reúne datos para que las próximas propuestas sean más específicas.', limite: 'Con pocos datos, el motor no sabe todavía si la banda es la adecuada.' },
};
const ORDEN = ['consolidar', 'practicar', 'generalizar', 'observar'];

function tipoDe(h, dif) {
  if (h.estado === 'dominio_estadistico' && !h.retencion) return 'consolidar';
  if (h.estado === 'dominio_estadistico' && h.generalizacion?.estado === 'sin_comprobar') return 'generalizar';
  if (h.estado === 'consolidada') return null; // ya consolidada: la revisa REC-10
  if (!dif || dif.estado === 'insuficiente' || h.estado === 'sin_datos') return 'observar';
  if (dif.estado === 'calidad_baja') return 'observar';
  return 'practicar';
}

export function siguientesOportunidades({ perfil, mapa, fichas = {}, nino = null, contexto = null, objetivos = [], decisiones = [], estudio = false, ahora = Date.now(), maximo = 3 }) {
  const activos = objetivos.filter((o) => o.estado === 'activo');
  const conObjetivo = new Map(activos.map((o) => [o.habilidad, o]));
  const rechazadas = new Set(decisiones.filter((d) => d.decision === 'rechazada' && ahora - d.fecha < 14 * DIA).map((d) => d.recomendacion.habilidad).filter(Boolean));
  const candidatos = [];
  for (const h of perfil.habilidades) {
    const def = mapa.habilidades.find((x) => x.id === h.id);
    if (!def || h.estado === 'registro_profesional') continue;
    const objetivo = conObjetivo.get(h.id);
    // Sin objetivos, solo habilidades que ya se trabajan: el motor no elige por su cuenta qué empezar.
    if (!objetivo && (h.estado === 'sin_datos' || def.estadoValidacion === 'investigacion')) continue;
    const acts = (objetivo?.actividades?.length ? objetivo.actividades : actividadesDe(def).map((a) => a.id)).filter((a) => !(contexto?.sensorial?.audio === 'evitar' && fichas[a]?.modalidades?.length === 1 && fichas[a].modalidades[0] === 'AV'));
    const act = acts[0];
    if (!act || (INVESTIGACION.includes(act) && !objetivo)) continue;
    const dif = perfil.dificultad.find((d) => d.actividad === act);
    const tipo = tipoDe(h, dif);
    if (!tipo) continue;
    const dias = h.ultimaPractica ? (ahora - h.ultimaPractica) / DIA : Infinity;
    if (tipo === 'consolidar' && dias < M.repaso.diasSinPractica) continue; // repetir de inmediato no es retención
    // Practicar u observar sin objetivo: solo con actividades que se están usando (no se reabre ACT-01).
    if (!objetivo && (tipo === 'practicar' || tipo === 'observar') && !actividadVigente(act, perfil, objetivos)) continue;
    const principal = (def.actividades ?? []).some((a) => a.id === act && a.peso === 'principal');
    candidatos.push({ h, def, objetivo, act, dif, tipo, dias, principal, rechazada: rechazadas.has(h.id) });
  }
  candidatos.sort(
    (a, b) =>
      Number(a.rechazada) - Number(b.rechazada) ||
      Number(!a.objetivo) - Number(!b.objetivo) ||
      Number(a.dif?.estado === 'calidad_baja') - Number(b.dif?.estado === 'calidad_baja') ||
      ORDEN.indexOf(a.tipo) - ORDEN.indexOf(b.tipo) ||
      Number(!a.principal) - Number(!b.principal) ||
      b.dias - a.dias ||
      a.h.id.localeCompare(b.h.id),
  );
  // Una alternativa por actividad y tipo: dos habilidades con la misma actividad no son dos opciones.
  const vistos = new Set();
  const unicos = candidatos.filter((c) => {
    const k = `${c.act}|${c.tipo}`;
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
  const alternativas = unicos.slice(0, maximo * 2).map((c, k) => {
    const o = OPORTUNIDADES[c.tipo];
    const banda = c.dif?.banda ?? null;
    const porque = [
      c.objetivo ? `Está en el objetivo activo «${c.objetivo.descripcion}».` : 'No hay objetivo activo para esta habilidad: es una opción a considerar, no una indicación.',
      `${c.h.nombre}: ${c.h.razones?.[0] ?? ''}`,
      c.dif ? `En ${c.act}${banda ? ` banda ${banda}` : ''}: ${c.dif.razones.join(' ')}` : `Todavía no hay sesiones de ${c.act}.`,
      Number.isFinite(c.dias) ? `Última práctica hace ${Math.round(c.dias)} días.` : 'Nunca se ha practicado.',
      c.rechazada ? 'Una propuesta parecida se rechazó hace menos de 14 días: queda al final.' : '',
    ].filter(Boolean).join(' ');
    const que = {
      consolidar: `Repasar ${c.act}${banda ? ` en ${banda}` : ''} para comprobar si ${c.h.nombre.toLowerCase()} se sostiene.`,
      practicar: `Practicar ${c.h.nombre.toLowerCase()} con ${c.act}${banda ? ` en ${banda}` : ''}.`,
      generalizar: `Probar ${c.h.nombre.toLowerCase()} en una condición nueva (${c.h.generalizacion?.via ?? 'otra modalidad u otro ejemplar'}).`,
      observar: `Reunir más datos de ${c.h.nombre.toLowerCase()} con ${c.act}${banda ? ` en ${banda}` : ''}.`,
    }[c.tipo];
    return nueva({
      regla: 'OPO-01',
      tipo: c.objetivo ? 'siguiente_actividad' : 'objetivo',
      oportunidad: c.tipo,
      habilidad: c.h.id,
      actividad: c.act,
      banda,
      ancla: `${c.h.id}-${c.tipo}-${perfil.sesiones.at(-1)?.sesion_id ?? 'sin-sesiones'}`,
      orden: k + 1,
      que,
      porque,
      ventaja: o.ventaja,
      limite: o.limite,
      datos: [
        dato('Criterio de orden', [c.objetivo ? 'objetivo activo' : 'sin objetivo', c.dif?.estado === 'calidad_baja' ? 'calidad baja' : 'calidad suficiente', `tipo «${o.nombre}»`, Number.isFinite(c.dias) ? `${Math.round(c.dias)} días sin práctica` : 'sin práctica'].join(' · '), 'hipotesis', 'Orden lexicográfico declarado (OPO-01)'),
        ...(c.objetivo ? [dato('Objetivo', c.objetivo.descripcion, 'profesional', 'Plan')] : []),
        ...c.h.datos.slice(0, 4),
        ...(c.dif ? c.dif.datos.filter((d) => /Ensayos con apoyo|Calidad|Precisión sin apoyo/.test(d.etiqueta)) : []),
        ...(contexto?.sensorial?.audio === 'evitar' ? [dato('Preferencia comunicada', 'Evitar el audio', 'profesional', 'Contexto')] : []),
      ],
      evidencia: 'Criterios declarados en OPO-01; estados del perfil (MOD-17, MOD-18, MOD-20, MOD-21, MOD-22).',
      incertidumbre: { nivel: c.tipo === 'observar' || c.h.n < 20 ? 'alta' : 'media', detalle: 'El orden entre alternativas es una propuesta de criterios, no una predicción de cuál funcionará mejor.' },
      esperado: { consolidar: 'Precisión sin apoyo igual o mayor que θ* tras el intervalo.', practicar: 'Más respuestas sin apoyo y un estado que avanza o se mantiene.', generalizar: 'Precisión sin apoyo de θ* o más en la condición nueva.', observar: `Al menos ${M.reciente.minimo} respuestas sin apoyo en la banda.` }[c.tipo],
      evaluacion: { criterio: 'El estado de la habilidad en el perfil después de las sesiones siguientes.', sesiones: M.evaluacion.sesiones, medida: 'estado_habilidad' },
      modelos: ['MOD-18', 'MOD-20', ...(c.h.bkt?.disponible ? ['MOD-17'] : []), ...(c.tipo === 'consolidar' ? ['MOD-22'] : []), ...(c.tipo === 'generalizar' ? ['MOD-21'] : [])],
    });
  });
  const { pasan, bloqueadas } = aplicarReglas(alternativas, { estudio, nino, perfil, contexto, objetivos });
  return { alternativas: pasan.slice(0, maximo).map((a, k) => ({ ...a, orden: k + 1 })), bloqueadas, criterios: ['Objetivo activo', 'Calidad del dato', 'Tipo de oportunidad (consolidar, practicar, generalizar, observar)', 'Días sin práctica'] };
}

// Panorama del niño para el profesional: qué se ha trabajado, qué evidencia hay, qué necesita más
// observación, qué objetivos están activos y qué actividades podrían servir.
export function panorama(perfil, objetivos = []) {
  const trabajadas = perfil.habilidades.filter((h) => (h.n ?? 0) > 0);
  return {
    trabajadas: trabajadas.map((h) => ({ id: h.id, nombre: h.nombre, estado: h.estado, n: h.n, sesiones: h.sesiones })),
    conEvidenciaConsistente: trabajadas.filter((h) => ['dominio_estadistico', 'consolidada'].includes(h.estado)).map((h) => h.id),
    necesitanObservacion: trabajadas.filter((h) => h.estado === 'emergente' || h.n < 20).map((h) => h.id),
    objetivosActivos: objetivos.filter((o) => o.estado === 'activo').map((o) => o.id),
  };
}
