// PLANIFICAR (etapa 7): recomendaciones educativas explicadas (MOD-19). Lógica pura, sin DOM.
// docs/ai/recommendation-engine.md.
//
// Cada recomendación responde las siete preguntas de la sección 4.1 del plan: qué, por qué, con qué
// datos, con qué evidencia, con qué incertidumbre, qué se espera observar y cómo se sabrá si sirvió.
// Son para la SESIÓN SIGUIENTE y las decide el profesional; dentro de la sesión, la única adaptación
// automática sigue siendo la regla C8 con su envolvente C9, sin cambios. Ninguna recomendación sale
// de comparar al niño con otros niños: solo se usa su propio historial.
import { robustezDificultad } from './robustez.js';
import { sha256 } from '../huella.js';
import { PARAMETROS_MOTOR as M, VERSION_MOTOR, huellaDelMotor, dato } from './parametros.js';
import { REGLAS, aplicarReglas } from './reglas.js';
import { actividadesDe } from './mapa.js';

export const TIPOS = {
  pausa: 'Pausas y duración',
  bajar_dificultad: 'Bajar la dificultad',
  apoyo: 'Apoyo',
  datos: 'Recoger datos',
  subir_dificultad: 'Subir la dificultad',
  repaso: 'Repaso',
  generalizacion: 'Generalización',
  objetivo: 'Objetivos',
  siguiente_actividad: 'Siguiente actividad',
};

export const REGLAS_RECOMENDACION = Object.freeze({
  'REC-01': { nombre: 'Planear pausas y sesiones más cortas', fundamento: 'Dos sesiones seguidas terminadas por malestar o cansancio, o las omisiones suben en la segunda mitad. El niño puede detener la actividad sin penalización (sección 8 del plan); la pausa guiada ACT-17 es previsible y la inicia el terapeuta.' },
  'REC-02': { nombre: 'Bajar un nivel', fundamento: 'La banda parece difícil (MOD-20). Bajar un nivel mantiene oportunidades de acierto; no implica falta de capacidad.' },
  'REC-03': { nombre: 'Ajustar el apoyo sin bajar de banda', fundamento: 'La banda más fácil parece difícil: conviene cambiar el apoyo, la modalidad o la duración, no exigir más.' },
  'REC-04': { nombre: 'Subir un nivel', fundamento: 'La banda parece fácil, con poco apoyo y pocas omisiones (MOD-20).' },
  'REC-05': { nombre: 'Desvanecer el apoyo', fundamento: 'Desvanecimiento gradual de apoyos (prompting y prompt fading, práctica basada en evidencia; Steinbrenner et al., 2020).' },
  'REC-06': { nombre: 'Completar datos', fundamento: 'Sin datos suficientes, cualquier cambio sería una suposición.' },
  'REC-07': { nombre: 'Revisar la calidad del dato', fundamento: 'Datos de calidad baja (Modelo 3.4): antes de decidir, revisar calibración, autoprueba y entorno.' },
  'REC-08': { nombre: 'Repaso para comprobar la retención', fundamento: 'Práctica distribuida (Cepeda et al., 2006): un repaso tras días sin práctica muestra si lo aprendido se sostiene.' },
  'REC-09': { nombre: 'Probar la generalización', fundamento: 'Un dominio en la tarea no basta: otra modalidad, otro ejemplar u otra actividad (Catálogo 7.3).' },
  'REC-10': { nombre: 'Revisar un objetivo', fundamento: 'Objetivo activo sin práctica reciente, o con su habilidad consolidada en la tarea.' },
  'REC-11': { nombre: 'Definir objetivos individualizados', fundamento: 'Sin objetivos, el motor solo describe. Los objetivos los fija el profesional según las fortalezas, necesidades y contexto del niño.' },
  'REC-12': { nombre: 'Registrar el contexto del niño', fundamento: 'La personalización usa lo que dicen o confirman quienes conocen al niño, nunca el diagnóstico.' },
  'OPO-01': { nombre: 'Siguiente mejor oportunidad de aprendizaje', fundamento: 'Alternativas ordenadas por criterios explícitos (objetivo activo, calidad del dato, tipo de oportunidad, práctica reciente). No es un itinerario: el profesional elige o propone otra.' },
});

const DIA = 86400000;
const pct = (x) => `${Math.round(100 * x)} %`;
const incertidumbre = (nivel, detalle) => ({ nivel, detalle });

export function nueva(campos) {
  const base = { version: VERSION_MOTOR, huellaMotor: huellaDelMotor(), modelos: [], ...campos };
  const clave = JSON.stringify([base.regla, base.tipo, base.actividad ?? null, base.habilidad ?? null, base.banda ?? null, base.bandaPropuesta ?? null, base.ancla ?? null, VERSION_MOTOR]);
  return { id: `R-${sha256(clave).slice(0, 12)}`, ...base, fundamento: REGLAS_RECOMENDACION[base.regla]?.fundamento ?? '' };
}

// Recomendaciones de dificultad, apoyo y datos de una actividad.
function deActividad(d, ficha, ultimaSesion) {
  const out = [];
  const bandas = (ficha?.bandas ?? []).map((b) => b.id);
  // MOD-28 (lote L10): qué tan firme es la decisión de precisión. Describe; no entra en «modelos»
  // porque no respalda la recomendación (R7) ni la cambia.
  const robustez = robustezDificultad(d);
  const comun = { actividad: d.actividad, banda: d.banda, bandas, datos: d.datos, ancla: ultimaSesion, ...(robustez.disponible ? { robustez } : {}) };
  const evaluar = (que) => ({ criterio: que, sesiones: M.evaluacion.sesiones, medida: 'precision_sin_apoyo_y_omisiones' });
  if (d.estado === 'calidad_baja')
    out.push(nueva({ ...comun, regla: 'REC-07', tipo: 'datos', que: `Revisar las condiciones de la sesión antes de decidir sobre ${d.actividad}: calibración de la pantalla, autoprueba de la tableta y entorno; repetir la banda ${d.banda}.`, porque: d.razones.join(' '), evidencia: REGLAS_RECOMENDACION['REC-07'].fundamento, incertidumbre: incertidumbre('alta', 'Con calidad baja no se sabe si el desempeño refleja la tarea o un problema de la sesión.'), esperado: 'Una sesión con calidad de 0.80 o más.', evaluacion: evaluar('La calidad de la sesión siguiente es de 0.80 o más.'), modelos: ['MOD-25'] }));
  else if (d.estado === 'insuficiente')
    out.push(nueva({ ...comun, regla: 'REC-06', tipo: 'datos', que: `Seguir en ${d.actividad} banda ${d.banda} hasta tener al menos ${M.reciente.minimo} respuestas sin apoyo antes de cambiar la dificultad.`, porque: d.razones.join(' '), evidencia: REGLAS_RECOMENDACION['REC-06'].fundamento, incertidumbre: incertidumbre('alta', 'Con pocos datos el motor no hace recomendaciones específicas.'), esperado: `${M.reciente.minimo} respuestas o más en ${d.banda}.`, evaluacion: evaluar('El perfil de dificultad deja de decir «Datos insuficientes».'), modelos: ['MOD-20'] }));
  else if (d.estado === 'demasiado_dificil') {
    if (d.indice > 0) {
      const destino = bandas[d.indice - 1];
      out.push(nueva({ ...comun, regla: 'REC-02', tipo: 'bajar_dificultad', bandaPropuesta: destino, que: `Bajar ${d.actividad} de ${d.banda} a ${destino} en la próxima sesión.`, porque: d.razones.join(' '), evidencia: REGLAS_RECOMENDACION['REC-02'].fundamento, incertidumbre: incertidumbre(d.n >= 20 ? 'media' : 'alta', `Basado en ${d.n} respuestas sin apoyo. Los umbrales son una propuesta sin validar.`), esperado: `Más aciertos sin apoyo y menos omisiones en ${destino}.`, evaluacion: evaluar(`En las ${M.evaluacion.sesiones} sesiones siguientes en ${destino}, la precisión sin apoyo sube o las omisiones bajan respecto de ${d.banda}.`), modelos: ['MOD-20'] }));
    } else
      out.push(nueva({ ...comun, regla: 'REC-03', tipo: 'apoyo', que: `Mantener ${d.actividad} en ${d.banda} y ajustar el apoyo: bloques más cortos, otra modalidad o un nivel de apoyo más, según lo que el profesional observe.`, porque: `${d.razones.join(' ')} Ya está en la banda más fácil.`, evidencia: REGLAS_RECOMENDACION['REC-03'].fundamento, incertidumbre: incertidumbre('media', 'El motor no sabe por qué la tarea resulta difícil; el profesional sí puede observarlo.'), esperado: 'Más respuestas y más aciertos con el ajuste elegido.', evaluacion: evaluar('Comparar precisión y omisiones antes y después del ajuste.'), modelos: ['MOD-20'] }));
  } else if (d.estado === 'demasiado_facil' && d.indice < bandas.length - 1) {
    const destino = bandas[d.indice + 1];
    out.push(nueva({ ...comun, regla: 'REC-04', tipo: 'subir_dificultad', bandaPropuesta: destino, que: `Subir ${d.actividad} de ${d.banda} a ${destino} en la próxima sesión.`, porque: d.razones.join(' '), evidencia: REGLAS_RECOMENDACION['REC-04'].fundamento, incertidumbre: incertidumbre(d.n >= 20 ? 'media' : 'alta', `Basado en ${d.n} respuestas sin apoyo. Los umbrales son una propuesta sin validar.`), esperado: `La precisión sin apoyo en ${destino} se mantiene sobre ${pct(d.umbrales.bajo)} (umbral bajo de esa banda si tiene las mismas opciones).`, evaluacion: evaluar(`En las ${M.evaluacion.sesiones} sesiones siguientes en ${destino}, la precisión sin apoyo no cae bajo el umbral bajo y las omisiones no suben.`), modelos: ['MOD-20'] }));
  }
  if (d.apoyo !== null && d.apoyo >= M.apoyo.alto && d.estado !== 'demasiado_dificil' && d.estado !== 'calidad_baja')
    out.push(nueva({ ...comun, regla: 'REC-05', tipo: 'apoyo', que: `Planear el desvanecimiento del apoyo en ${d.actividad}: un nivel menos (físico → verbal → gestual → ninguno) y marcarlo ensayo por ensayo.`, porque: `Hubo apoyo en ${pct(d.apoyo)} de los ensayos recientes.`, evidencia: REGLAS_RECOMENDACION['REC-05'].fundamento, incertidumbre: incertidumbre('media', 'El motor ve cuánto apoyo se marcó, no qué tipo de apoyo funciona mejor para el niño.'), esperado: 'Menos ensayos con apoyo con una precisión sin apoyo que no baja.', evaluacion: evaluar('La proporción de ensayos con apoyo baja y la precisión sin apoyo se mantiene.'), modelos: ['MOD-20'] }));
  return out;
}

// Pausas y duración para la sesión siguiente, desde las sesiones recientes.
function dePausas(perfil) {
  const ses = perfil.sesiones ?? [];
  const ultimas = ses.slice(-M.fatiga.terminacionesSeguidas);
  const malestar = ultimas.length === M.fatiga.terminacionesSeguidas && ultimas.every((s) => s.terminadaAntes && /malestar|Cansancio/i.test(s.motivo ?? ''));
  const peticion = ultimas.length === M.fatiga.terminacionesSeguidas && ultimas.every((s) => s.terminadaAntes && /Petición/.test(s.motivo ?? ''));
  const ultima = ses.at(-1)?.sesion_id;
  const subida = perfil.observaciones.filter((o) => o.sesion_id === ultima && o.mitades && o.mitades.omisionesSegunda - o.mitades.omisionesPrimera >= M.fatiga.subidaOmisiones);
  const out = [];
  const datosSes = ultimas.map((s) => dato('Sesión', `${s.sesion_id}: ${s.terminadaAntes ? `terminó antes (${s.motivo ?? 'sin motivo'})` : 'completa'}`, 'observacion', 'sesiones.csv'));
  if (malestar || subida.length)
    out.push(nueva({ regla: 'REC-01', tipo: 'pausa', porMalestar: malestar, ancla: ultima, que: 'Planear la próxima sesión más corta (menos bloques) y ofrecer la pausa guiada (ACT-17) entre bloques. Respetar si el niño quiere terminar.', porque: malestar ? `Las ${ultimas.length} últimas sesiones terminaron antes por malestar o cansancio.` : `En la última sesión, las omisiones subieron ${pct(subida[0].mitades.omisionesSegunda - subida[0].mitades.omisionesPrimera)} de la primera a la segunda mitad en ${subida.map((o) => o.actividad).join(', ')}.`, datos: [...datosSes, ...subida.map((o) => dato(`Omisiones en ${o.actividad}`, `${pct(o.mitades.omisionesPrimera)} → ${pct(o.mitades.omisionesSegunda)}`, 'medido', o.sesion_id))], evidencia: REGLAS_RECOMENDACION['REC-01'].fundamento, incertidumbre: incertidumbre('media', 'Las omisiones y las terminaciones tienen muchas causas posibles; el motor no infiere emociones ni estados internos.'), esperado: 'La sesión se completa sin terminar antes y las omisiones no suben al final.', evaluacion: { criterio: 'Las sesiones siguientes terminan sin motivo de malestar o cansancio.', sesiones: M.evaluacion.sesiones, medida: 'terminaciones' } }));
  if (peticion)
    out.push(nueva({ regla: 'REC-01', tipo: 'pausa', ancla: `${ultima}-peticion`, que: 'Hablar con el niño y su familia sobre las actividades y ofrecer elegir entre dos al iniciar.', porque: 'Las últimas sesiones terminaron antes a petición del niño o de la familia. Es una señal que se respeta.', datos: datosSes, evidencia: 'Respetar la autonomía y las señales de rechazo comunicadas por el niño (sección 8 del plan).', incertidumbre: incertidumbre('alta', 'El motor no sabe el motivo.'), esperado: 'El niño participa en la elección de la actividad.', evaluacion: { criterio: 'Las sesiones siguientes no terminan antes a petición del niño.', sesiones: M.evaluacion.sesiones, medida: 'terminaciones' } }));
  return out;
}

// Repaso y generalización de las habilidades con dominio en la tarea.
function deHabilidades(perfil, mapa, fichas, contexto, ahora) {
  const out = [];
  for (const h of perfil.habilidades) {
    if (!['dominio_estadistico', 'consolidada'].includes(h.estado)) continue;
    const def = mapa.habilidades.find((x) => x.id === h.id);
    const act = actividadesDe(def)[0]?.id;
    const dias = h.ultimaPractica ? (ahora - h.ultimaPractica) / DIA : null;
    const comun = { habilidad: h.id, actividad: act, datos: h.datos, modelos: ['MOD-18', ...(h.bkt?.disponible ? ['MOD-17'] : [])] };
    if (h.estado === 'dominio_estadistico' && !h.retencion && dias !== null && dias >= M.repaso.diasSinPractica)
      out.push(nueva({ ...comun, regla: 'REC-08', tipo: 'repaso', ancla: Math.floor(h.ultimaPractica / DIA), modelos: [...comun.modelos, 'MOD-22'], que: `Un bloque breve de repaso de ${act} (${h.nombre}) para comprobar la retención.`, porque: `Alcanzó el dominio en la tarea y lleva ${Math.round(dias)} días sin practicarla.`, evidencia: REGLAS_RECOMENDACION['REC-08'].fundamento, incertidumbre: incertidumbre('media', 'Un solo bloque de repaso puede variar por factores del día.'), esperado: `Precisión sin apoyo de ${pct(h.criterio.thetaEstrella)} o más tras el intervalo.`, evaluacion: { criterio: `El perfil marca la retención como sostenida.`, sesiones: 1, medida: 'retencion' } }));
    if (h.generalizacion?.estado === 'sin_comprobar') {
      const ficha = fichas[act];
      const mods = ficha?.modalidades ?? [];
      const usadas = new Set(perfil.observaciones.filter((o) => o.actividad === act).flatMap((o) => o.modalidades));
      const otra = mods.find((m) => !usadas.has(m) && !(m === 'AV' && contexto?.sensorial?.audio === 'evitar'));
      const via = otra ? `Ofrecer ${act} en la modalidad ${otra === 'AV' ? 'con audio (AV)' : 'visual (V)'}` : act === 'ACT-02' ? 'Seguir con ACT-02: las sondas con ejemplar reservado se programan solas tras el dominio (Catálogo 7.3)' : `Ofrecer ${act} con ítems nuevos o la otra actividad de la habilidad`;
      out.push(nueva({ ...comun, regla: 'REC-09', tipo: 'generalizacion', modalidad: otra ?? null, modelos: [...comun.modelos, 'MOD-21'], que: `${via} para comprobar si ${h.nombre.toLowerCase()} se generaliza.`, porque: `Tiene dominio en la tarea, pero la generalización está sin comprobar (${h.generalizacion.via}).`, evidencia: REGLAS_RECOMENDACION['REC-09'].fundamento, incertidumbre: incertidumbre('media', 'La otra modalidad o el ejemplar nuevo pueden ser más difíciles por sí mismos.'), esperado: `Precisión sin apoyo de ${pct(h.criterio.thetaEstrella)} o más en la condición nueva.`, evaluacion: { criterio: 'El perfil marca la generalización como observada.', sesiones: M.evaluacion.sesiones, medida: 'generalizacion' } }));
    }
  }
  return out;
}

function deObjetivos(perfil, objetivos, mapa, ahora) {
  const out = [];
  const activos = objetivos.filter((o) => o.estado === 'activo');
  if (!activos.length) {
    const cerca = perfil.habilidades.filter((h) => h.estado === 'emergente').map((h) => h.nombre);
    out.push(nueva({ regla: 'REC-11', tipo: 'objetivo', ancla: 'sin-objetivos', que: 'Definir uno a tres objetivos individualizados en «Objetivos» según las fortalezas, necesidades, contexto y preferencias del niño.', porque: 'El niño no tiene objetivos activos: sin ellos el motor solo puede describir.', datos: [dato('Habilidades emergentes en la tarea', cerca.length ? cerca.join('; ') : 'Ninguna todavía', 'inferencia', 'Perfil dinámico'), dato('Objetivos activos', '0', 'profesional', 'Plan')], evidencia: REGLAS_RECOMENDACION['REC-11'].fundamento, incertidumbre: incertidumbre('baja', 'No hay incertidumbre estadística: es una tarea del profesional. Las habilidades emergentes son solo un dato, no un orden a seguir.'), esperado: 'Objetivos activos registrados.', evaluacion: { criterio: 'Hay al menos un objetivo activo.', sesiones: 0, medida: 'objetivos' } }));
    return out;
  }
  for (const o of activos) {
    const h = perfil.habilidades.find((x) => x.id === o.habilidad);
    const nombre = mapa.habilidades.find((x) => x.id === o.habilidad)?.nombre ?? o.habilidad;
    const ultima = perfil.observaciones.filter((x) => (o.actividades ?? []).includes(x.actividad) && x.fecha).at(-1)?.fecha ?? null;
    const dias = ultima ? (ahora - ultima) / DIA : null;
    if (h?.estado === 'consolidada')
      out.push(nueva({ regla: 'REC-10', tipo: 'objetivo', habilidad: o.habilidad, ancla: o.id, que: `Revisar si el objetivo «${o.descripcion ?? nombre}» se logró y decidir el siguiente paso con el niño y su contexto.`, porque: `${nombre} está consolidada en la tarea (dominio, retención${h.generalizacion?.estado === 'observada' ? ' y generalización' : ''}).`, datos: h.datos, evidencia: REGLAS_RECOMENDACION['REC-10'].fundamento, incertidumbre: incertidumbre('media', 'Consolidada en la tarea no quiere decir lograda en la vida diaria: eso lo juzga el profesional.'), esperado: 'El objetivo se marca como logrado o se ajusta.', evaluacion: { criterio: 'El profesional actualiza el estado del objetivo.', sesiones: 0, medida: 'objetivos' }, modelos: ['MOD-18'] }));
    else if (dias === null || dias >= 14)
      out.push(nueva({ regla: 'REC-10', tipo: 'siguiente_actividad', habilidad: o.habilidad, actividad: (o.actividades ?? [])[0] ?? null, ancla: o.id, que: `Retomar ${(o.actividades ?? []).join(', ') || nombre} para el objetivo «${o.descripcion ?? nombre}».`, porque: dias === null ? 'El objetivo está activo y todavía no se ha practicado.' : `El objetivo está activo y lleva ${Math.round(dias)} días sin práctica.`, datos: [dato('Objetivo', o.descripcion ?? nombre, 'profesional', 'Plan'), dato('Última práctica', ultima ? new Date(ultima).toLocaleDateString('es-MX') : 'Nunca', 'observacion', '')], evidencia: REGLAS_RECOMENDACION['REC-10'].fundamento, incertidumbre: incertidumbre('baja', 'Es un recordatorio del plan, no una inferencia.'), esperado: 'Práctica del objetivo en la próxima sesión.', evaluacion: { criterio: 'Hay una sesión con la actividad del objetivo.', sesiones: 1, medida: 'practica' } }));
  }
  return out;
}

function deContexto(contexto) {
  if (contexto && Object.keys(contexto).length) return [];
  return [nueva({ regla: 'REC-12', tipo: 'datos', ancla: 'sin-contexto', que: 'Registrar en «Contexto» cómo se comunica el niño, sus intereses y sus preferencias sensoriales conocidas.', porque: 'No hay contexto registrado: la presentación no se puede personalizar.', datos: [dato('Contexto', 'Sin registrar', 'profesional', '')], evidencia: REGLAS_RECOMENDACION['REC-12'].fundamento, incertidumbre: incertidumbre('baja', 'Es un dato que falta, no una inferencia.'), esperado: 'Contexto registrado y confirmado por quien conoce al niño.', evaluacion: { criterio: 'Hay contexto registrado.', sesiones: 0, medida: 'contexto' } })];
}

// Etapa 8 (brecha de la etapa 7): solo se recomienda sobre actividades vigentes, es decir, practicadas
// en las últimas 3 sesiones del niño o incluidas en un objetivo activo. Así ACT-01, que solo se usa en
// la familiarización, no genera recomendaciones meses después.
export function actividadVigente(actividad, perfil, objetivos = []) {
  if (objetivos.some((o) => o.estado === 'activo' && (o.actividades ?? []).includes(actividad))) return true;
  const ultimas = new Set((perfil.sesiones ?? []).slice(-M.reciente.sesiones).map((s) => s.sesion_id));
  return perfil.observaciones.some((o) => o.actividad === actividad && ultimas.has(o.sesion_id));
}

// Todas las recomendaciones: candidatas → reglas de nivel 1 → orden por prioridad.
export function recomendar({ perfil, mapa, fichas = {}, nino = null, contexto = null, objetivos = [], estudio = false, ahora = Date.now() }) {
  const ultimaSesion = perfil.sesiones.at(-1)?.sesion_id ?? null;
  const candidatas = [
    ...dePausas(perfil),
    ...perfil.dificultad.filter((d) => actividadVigente(d.actividad, perfil, objetivos)).flatMap((d) => deActividad(d, fichas[d.actividad], ultimaSesion)),
    ...deHabilidades(perfil, mapa, fichas, contexto, ahora),
    ...deObjetivos(perfil, objetivos, mapa, ahora),
    ...deContexto(contexto),
  ];
  const { pasan, bloqueadas } = aplicarReglas(candidatas, { estudio, nino, perfil, contexto, objetivos });
  const orden = (r) => M.prioridad.indexOf(r.tipo);
  return {
    recomendaciones: pasan.sort((a, b) => orden(a) - orden(b)),
    bloqueadas,
    reglas: REGLAS,
  };
}
