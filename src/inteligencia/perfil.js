// COMPRENDER (etapa 7): perfil dinámico de aprendizaje del niño. Lógica pura, sin DOM.
// docs/architecture/adaptive-learning-engine.md, sección «Perfil».
//
// El perfil se vuelve a calcular cada vez desde el historial: no se guarda como una etiqueta del
// niño. Cada estado es el de hoy, con sus datos, su procedencia y su incertidumbre, y cambia con la
// siguiente sesión. Distingue lo observado, lo medido, lo inferido, las hipótesis del modelo y lo que
// dijo el profesional (PROCEDENCIA). «Dominio estadístico» quiere decir que el niño acierta esta
// tarea con el criterio fijado, no que tenga la competencia en su vida diaria (sección 5.1).
import { betaCDF, wilson } from '../indicadores/estadistica.js';
import { PARAMETROS_MOTOR as M, VERSION_MOTOR, dato } from './parametros.js';
import { criterioDeHabilidad } from './mapa.js';
import { observaciones as observar, sesionesDe } from './observaciones.js';
import { seguimiento } from './bkt.js';
import { perfilDeDificultad } from './dificultad.js';

export const ESTADOS_HABILIDAD = {
  sin_datos: 'Sin datos todavía',
  en_aprendizaje: 'En aprendizaje',
  emergente: 'Emergente',
  dominio_estadistico: 'Dominio en la tarea',
  consolidada: 'Consolidada en la tarea',
  registro_profesional: 'La registra el profesional',
};

const DIA = 86400000;
const pct = (x) => `${Math.round(100 * x)} %`;

// Observaciones que cuentan para una habilidad: las de sus actividades (y su modalidad, si la fija).
function deHabilidad(h, obs) {
  const acts = new Map((h.actividades ?? []).map((a) => [a.id, a]));
  return obs
    .filter((o) => acts.has(o.actividad))
    .map((o) => {
      const mod = acts.get(o.actividad).modalidad;
      if (!mod) return o;
      const pm = o.porModalidad?.[mod];
      if (o.resumida || !pm) return null;
      return { ...o, nSinApoyo: pm.n, aciertosSinApoyo: pm.aciertos, secuencia: o.secuencia.filter((s) => s.modalidad === mod) };
    })
    .filter(Boolean);
}

// Retención: una sesión con la habilidad a la que le precede una pausa de práctica de `dias` o más,
// después de alcanzar el dominio estadístico. La más reciente decide.
function retencion(obs, desde, { dias, theta }) {
  let ultima = null;
  for (let k = 1; k < obs.length; k++) {
    const o = obs[k];
    const gap = o.fecha && obs[k - 1].fecha ? (o.fecha - obs[k - 1].fecha) / DIA : null;
    if (k < desde || gap === null || gap < dias || o.nSinApoyo < 5) continue;
    ultima = { sesion_id: o.sesion_id, dias: Math.round(gap), precision: o.aciertosSinApoyo / o.nSinApoyo, sostenida: o.aciertosSinApoyo / o.nSinApoyo >= theta };
  }
  return ultima;
}

function generalizacion(h, obs, criterio) {
  if (!criterio.generalizacion) return { estado: 'no_aplica' };
  const th = criterio.thetaEstrella;
  const sondas = obs.reduce((t, o) => ({ n: t.n + o.sondas.n, a: t.a + o.sondas.aciertos }), { n: 0, a: 0 });
  if (sondas.n >= 3) return { estado: sondas.a / sondas.n >= th ? 'observada' : 'no_observada', via: `sondas con ejemplar reservado (${sondas.a} de ${sondas.n})` };
  const porMod = {};
  for (const o of obs) for (const [m, v] of Object.entries(o.porModalidad ?? {})) porMod[m] = { n: (porMod[m]?.n ?? 0) + v.n, a: (porMod[m]?.a ?? 0) + v.aciertos };
  const mods = Object.entries(porMod).filter(([, v]) => v.n >= 5);
  if (mods.length >= 2) return { estado: mods.every(([, v]) => v.a / v.n >= th) ? 'observada' : 'no_observada', via: `modalidades ${mods.map(([m, v]) => `${m} ${v.a}/${v.n}`).join(', ')}` };
  const porAct = {};
  for (const o of obs) porAct[o.actividad] = { n: (porAct[o.actividad]?.n ?? 0) + o.nSinApoyo, a: (porAct[o.actividad]?.a ?? 0) + o.aciertosSinApoyo };
  const acts = Object.entries(porAct).filter(([, v]) => v.n >= 10);
  if ((h.actividades ?? []).length >= 2 && acts.length >= 2) return { estado: acts.every(([, v]) => v.a / v.n >= th) ? 'observada' : 'no_observada', via: `actividades ${acts.map(([a, v]) => `${a} ${v.a}/${v.n}`).join(', ')}` };
  return { estado: 'sin_comprobar', via: criterio.formaGeneralizacion ?? 'Una sonda, otra modalidad u otra actividad.' };
}

export function estadoDeHabilidad(h, obsTodas, mapa, { registros = [] } = {}) {
  const criterio = { ...criterioDeHabilidad(mapa, h), oportunidadesMinimas: criterioDeHabilidad(mapa, h).oportunidadesMinimas ?? M.dominio.oportunidadesMinimas };
  const propios = registros.filter((r) => r.habilidad === h.id).sort((a, b) => (a.fecha ?? 0) - (b.fecha ?? 0));
  const base = { id: h.id, nombre: h.nombre, dominio: h.dominio, estadoValidacion: h.estadoValidacion, criterio, registros: propios };
  if (h.medida === 'observacion_profesional' || !(h.actividades ?? []).length) {
    const ultimo = propios.at(-1);
    return {
      ...base,
      estado: 'registro_profesional',
      datos: ultimo ? [dato('Último registro del profesional', `${ultimo.nivel ?? ''} ${ultimo.texto ?? ''}`.trim(), 'profesional', new Date(ultimo.fecha).toLocaleDateString('es-MX'))] : [],
      razones: ['La tableta no mide esta habilidad. Su estado es el que registra el profesional.'],
    };
  }
  const obs = deHabilidad(h, obsTodas);
  const respuesta = h.medida === 'respuesta';
  const a = obs.reduce((t, o) => t + (respuesta ? o.n : o.aciertosSinApoyo), 0);
  const n = obs.reduce((t, o) => t + (respuesta ? o.ensayos : o.nSinApoyo), 0);
  const e = n - a;
  const sesiones = new Set(obs.filter((o) => (respuesta ? o.ensayos : o.nSinApoyo) > 0).map((o) => o.sesion_id)).size;
  const ultima = obs.filter((o) => o.fecha).at(-1)?.fecha ?? null;
  if (!n) return { ...base, estado: 'sin_datos', n: 0, datos: [], razones: ['Todavía no hay respuestas de sus actividades.'] };

  const pDominio = 1 - betaCDF(criterio.thetaEstrella, 1 + a, 1 + e);
  const secuencia = respuesta ? [] : obs.filter((o) => !o.resumida).flatMap((o) => o.secuencia);
  const bkt = respuesta ? { disponible: false, motivo: 'La participación no es un conocimiento que se aprende.' } : seguimiento(secuencia);
  const resumidas = obs.filter((o) => o.resumida).length;
  const suficiente = n >= criterio.oportunidadesMinimas && sesiones >= criterio.sesionesMinimas;
  const betaOk = pDominio > criterio.confianza;
  const bktOk = !bkt.disponible || bkt.pL >= M.dominio.bktUmbral;
  const ic = wilson(a, n);

  // Índice de la observación desde la que el acumulado cumple el criterio (para la retención).
  let acumA = 0;
  let acumN = 0;
  let desde = Infinity;
  obs.forEach((o, k) => {
    acumA += respuesta ? o.n : o.aciertosSinApoyo;
    acumN += respuesta ? o.ensayos : o.nSinApoyo;
    if (desde === Infinity && acumN >= criterio.oportunidadesMinimas && 1 - betaCDF(criterio.thetaEstrella, 1 + acumA, 1 + acumN - acumA) > criterio.confianza) desde = k + 1;
  });
  const ret = retencion(obs, desde, { dias: criterio.retencionDias, theta: criterio.thetaEstrella });
  const gen = generalizacion(h, obs, criterio);

  let estado;
  const razones = [];
  if (suficiente && betaOk && bktOk) {
    estado = 'dominio_estadistico';
    razones.push(`Acierta ${a} de ${n} sin apoyo en ${sesiones} sesiones: la probabilidad de que su precisión en la tarea supere ${pct(criterio.thetaEstrella)} es ${pct(pDominio)}.`);
    if (ret?.sostenida && (gen.estado === 'observada' || gen.estado === 'no_aplica')) {
      estado = 'consolidada';
      razones.push(`Lo sostuvo tras ${ret.dias} días sin practicar${gen.estado === 'observada' ? ` y en ${gen.via}` : ''}.`);
    } else {
      if (!ret) razones.push(`Falta comprobar la retención: una sesión tras ${criterio.retencionDias} días o más sin practicar.`);
      else if (!ret.sostenida) razones.push(`Tras ${ret.dias} días sin practicar acertó ${pct(ret.precision)}: la retención no se sostuvo.`);
      if (gen.estado === 'sin_comprobar') razones.push(`Falta comprobar la generalización: ${gen.via}`);
      if (gen.estado === 'no_observada') razones.push(`La generalización no se observó (${gen.via}).`);
    }
  } else if (pDominio >= 0.5 || (bkt.disponible && bkt.pL >= 0.5)) {
    estado = 'emergente';
    if (!suficiente) razones.push(`Hacen falta ${criterio.oportunidadesMinimas} respuestas en ${criterio.sesionesMinimas} sesiones o más; hay ${n} en ${sesiones}.`);
    if (betaOk && !bktOk) razones.push(`El acumulado cumple el criterio, pero el seguimiento por ensayo (P(L) = ${pct(bkt.pL)}) todavía no: los errores recientes pesan más.`);
    if (!betaOk) razones.push(`La probabilidad de superar ${pct(criterio.thetaEstrella)} es ${pct(pDominio)}; el criterio pide más de ${pct(criterio.confianza)}.`);
  } else {
    estado = 'en_aprendizaje';
    razones.push(`Acierta ${a} de ${n} sin apoyo. Es el estado de hoy en esta tarea, no un límite del niño.`);
  }

  const datos = [
    dato('Respuestas sin apoyo', `${a} de ${n}${respuesta ? ' ensayos con respuesta' : ' aciertos'} en ${sesiones} sesiones`, 'medido', (h.actividades ?? []).map((x) => x.id).join(', ')),
    dato('Precisión', `${pct(a / n)}${ic ? ` (IC 95 %: ${pct(ic[0])} a ${pct(ic[1])})` : ''}`, 'inferencia', 'Intervalo de Wilson'),
    dato(`Probabilidad de superar ${pct(criterio.thetaEstrella)}`, pct(pDominio), 'inferencia', 'Posterior Beta(1 + a, 1 + e), criterio A9'),
    bkt.disponible
      ? dato('Seguimiento por ensayo P(L)', `${pct(bkt.pL)} (sensibilidad ${pct(bkt.sensibilidad[0])} a ${pct(bkt.sensibilidad[1])})`, 'hipotesis', `BKT con parámetros declarados, ${bkt.n} oportunidades`)
      : dato('Seguimiento por ensayo P(L)', bkt.motivo, 'observacion', 'BKT'),
    dato('Retención', ret ? `${ret.sostenida ? 'Sostenida' : 'No sostenida'} tras ${ret.dias} días (${pct(ret.precision)})` : 'Sin comprobar', ret ? 'observacion' : 'hipotesis', ret?.sesion_id ?? ''),
    dato('Generalización', { observada: 'Observada', no_observada: 'No observada', sin_comprobar: 'Sin comprobar', no_aplica: 'No aplica a esta habilidad' }[gen.estado], gen.estado === 'no_aplica' ? 'hipotesis' : 'observacion', gen.via ?? ''),
    dato('Última práctica', ultima ? new Date(ultima).toLocaleDateString('es-MX') : '—', 'observacion', ''),
  ];
  if (resumidas) datos.push(dato('Sesiones resumidas', `${resumidas} entran en el acumulado, no en el seguimiento por ensayo`, 'observacion', 'Historial resumido tras el recibo'));
  if (h.estadoValidacion === 'investigacion') razones.push('Habilidad de una actividad de investigación: su estado es descriptivo.');
  return { ...base, estado, n, a, e, sesiones, pDominio, ic, bkt, retencion: ret, generalizacion: gen, ultimaPractica: ultima, datos, razones };
}

// Perfil completo. historial: historialDelNino; fichas: { id: ficha }; nino: fila del padrón;
// contexto, objetivos y registros: lo que guardó el profesional (src/inteligencia/almacen-aprendizaje.js).
export function construirPerfil({ historial = [], fichas = {}, mapa, nino = null, contexto = null, objetivos = [], registros = [], ahora = Date.now() }) {
  const obs = observar(historial);
  const actividades = [...new Set(obs.map((o) => o.actividad))].sort();
  const dificultad = actividades
    .filter((id) => fichas[id]?.bandas?.length)
    .map((id) => perfilDeDificultad(obs.filter((o) => o.actividad === id), { ficha: fichas[id], bandaFijada: nino?.bandas?.[id] ?? null }));
  const habilidades = mapa.habilidades.map((h) => estadoDeHabilidad(h, obs, mapa, { registros }));
  const resumidas = (historial ?? []).filter((h) => h.resumen).length;
  return {
    version: VERSION_MOTOR,
    generado: ahora,
    codigo: nino?.codigo ?? null,
    sesiones: sesionesDe(historial),
    observaciones: obs,
    actividades,
    dificultad,
    habilidades,
    contexto,
    objetivos,
    datos: {
      sesiones: (historial ?? []).length,
      resumidas,
      respuestas: obs.reduce((t, o) => t + o.n, 0),
      conApoyoMarcado: obs.some((o) => o.apoyoMarcado),
    },
    avisos: [
      ...(resumidas ? [`${resumidas} sesiones ya salieron con recibo y solo conservan su resumen: no tienen el orden de los ensayos, el apoyo ni la banda.`] : []),
      'El perfil describe el desempeño en las tareas de la tableta. No es una evaluación ni un diagnóstico, y cambia con cada sesión.',
    ],
  };
}
