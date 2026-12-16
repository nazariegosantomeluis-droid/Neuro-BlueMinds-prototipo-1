// COMPRENDER (etapa 7): perfil de dificultad de una actividad en su banda actual. Lógica pura.
// Componente MOD-20 del registro de modelos.
//
// No juzga solo con la precisión (sección 3.3 del plan): mira a la vez la posterior de la precisión
// sin apoyo, cuánta ayuda hizo falta, las omisiones, las prematuras, la tendencia entre sesiones y la
// calidad del dato. La velocidad nunca decide: el tiempo de respuesta se muestra, pero no sube ni baja
// la dificultad (sección 19: la velocidad no es sinónimo de competencia).
import { betaCDF, wilson, theilSen } from '../indicadores/estadistica.js';
import { PARAMETROS_MOTOR as M, umbralesDePrecision, dato } from './parametros.js';

export const ESTADOS_DIFICULTAD = {
  insuficiente: 'Datos insuficientes',
  calidad_baja: 'Calidad del dato baja',
  demasiado_facil: 'Parece fácil',
  adecuada: 'Parece adecuada',
  demasiado_dificil: 'Parece difícil',
};

const pct = (x) => `${Math.round(100 * x)} %`;

// parametros (F1): solo el laboratorio de reglas de los especialistas pasa una COPIA modificada; el motor
// siempre usa PARAMETROS_MOTOR (valor por omisión) y su huella no cambia.
export function perfilDeDificultad(obs, { ficha = null, bandaFijada = null, parametros = M } = {}) {
  const P = parametros;
  const conBanda = obs.filter((o) => !o.resumida && o.banda);
  const banda = conBanda.at(-1)?.banda ?? null;
  const bandas = (ficha?.bandas ?? []).map((b) => b.id);
  const indice = banda ? bandas.indexOf(banda) : -1;
  const base = { actividad: obs[0]?.actividad ?? ficha?.id ?? null, banda, indice, totalBandas: bandas.length, fijada: bandaFijada, datos: [], razones: [] };
  if (!banda) return { ...base, estado: 'insuficiente', razones: ['Ninguna sesión con ensayos de esta actividad conserva la banda (las resumidas no la guardan).'] };

  const recientes = conBanda.filter((o) => o.banda === banda).slice(-P.reciente.sesiones);
  const secuencia = recientes.flatMap((o) => o.secuencia.filter((s) => s.banda === banda)).slice(-P.reciente.respuestas);
  const a = secuencia.filter((s) => s.acierto).length;
  const e = secuencia.length - a;
  const opciones = mediana(secuencia.map((s) => s.opciones).filter(Boolean));
  const u = umbralesDePrecision(opciones, P.precision);
  const ensayos = recientes.reduce((t, o) => t + o.ensayos, 0);
  const respuestas = recientes.reduce((t, o) => t + o.n, 0);
  const omisiones = ensayos ? recientes.reduce((t, o) => t + o.omisiones, 0) / ensayos : 0;
  const prematuras = ensayos ? recientes.reduce((t, o) => t + o.prematuras, 0) / ensayos : 0;
  const apoyoMarcado = recientes.some((o) => o.apoyoMarcado);
  const apoyo = apoyoMarcado && respuestas ? recientes.reduce((t, o) => t + o.conApoyo, 0) / respuestas : null;
  const calidades = recientes.map((o) => o.calidad).filter((c) => c !== null && c !== undefined);
  const calidadMin = calidades.length ? Math.min(...calidades) : null;
  const n = secuencia.length;

  const pAlto = n ? 1 - betaCDF(u.alto, 1 + a, 1 + e) : null;
  const pBajo = n ? betaCDF(u.bajo, 1 + a, 1 + e) : null;
  const ic = wilson(a, n);
  const props = recientes.filter((o) => o.nSinApoyo >= 5).map((o) => o.aciertosSinApoyo / o.nSinApoyo);
  const ts = props.length >= 4 ? theilSen(props.map((_, k) => k), props) : null;
  const tendencia = !ts ? 'insuficiente' : ts.ic[0] > 0 ? 'sube' : ts.ic[1] < 0 ? 'baja' : 'estable';
  const rt = recientes.map((o) => o.rtMediana).filter(Number.isFinite);

  const datos = [
    dato('Banda actual', banda, 'observacion', 'Registro por ensayo'),
    dato('Respuestas sin apoyo consideradas', `${n} (${a} aciertos)`, 'medido', `Últimas ${P.reciente.respuestas} de hasta ${P.reciente.sesiones} sesiones en ${banda}`),
    dato('Precisión sin apoyo', n ? `${pct(a / n)}${ic ? ` (IC 95 %: ${pct(ic[0])} a ${pct(ic[1])})` : ''}` : '—', 'inferencia', 'Intervalo de Wilson'),
    dato('Umbrales de esta banda', `azar ${pct(u.azar)}, bajo ${pct(u.bajo)}, alto ${pct(u.alto)}`, 'hipotesis', 'Parámetros del motor (propuesta)'),
    dato('Probabilidad de estar sobre el umbral alto', pAlto === null ? '—' : pct(pAlto), 'inferencia', 'Posterior Beta(1 + a, 1 + e)'),
    dato('Probabilidad de estar bajo el umbral bajo', pBajo === null ? '—' : pct(pBajo), 'inferencia', 'Posterior Beta(1 + a, 1 + e)'),
    dato('Sin respuesta', pct(omisiones), 'medido', `${ensayos} ensayos`),
    dato('Respuestas anticipatorias', pct(prematuras), 'medido', `${ensayos} ensayos`),
    dato('Ensayos con apoyo', apoyo === null ? 'No se marcó apoyo por ensayo' : pct(apoyo), apoyo === null ? 'observacion' : 'medido', 'Columna «apoyo» (modo clínico)'),
    dato('Tendencia entre sesiones', { sube: 'Sube', baja: 'Baja', estable: 'Sin cambio claro', insuficiente: 'Menos de 4 sesiones' }[tendencia], tendencia === 'insuficiente' ? 'observacion' : 'inferencia', 'Pendiente de Theil-Sen con IC 95 %'),
    dato('Calidad mínima del dato', calidadMin === null ? '—' : calidadMin.toFixed(2), 'medido', 'Peso de calidad (Modelo 3.4)'),
    dato('Mediana del tiempo de respuesta', rt.length ? `${Math.round(mediana(rt))} ms` : '—', 'medido', 'Solo informativo: no decide la dificultad'),
  ];
  const r = { ...base, n, a, e, opciones, umbrales: u, pAlto, pBajo, ic, omisiones, prematuras, apoyo, calidadMin, tendencia, sesiones: recientes.map((o) => o.sesion_id), datos };

  if (calidadMin !== null && calidadMin + 1e-9 < P.calidadMinima) return { ...r, estado: 'calidad_baja', razones: [`Una de las sesiones recientes tiene calidad ${calidadMin.toFixed(2)}, menor de ${P.calidadMinima}: no se juzga la dificultad con esos datos.`] };
  if (n < P.reciente.minimo) return { ...r, estado: 'insuficiente', razones: [`Solo ${n} respuestas sin apoyo en ${banda}; hacen falta ${P.reciente.minimo}.`] };

  const razones = [];
  const dificil = [];
  if (pBajo > P.precision.certeza) dificil.push(`La precisión sin apoyo probablemente está bajo ${pct(u.bajo)} (probabilidad ${pct(pBajo)}).`);
  if (omisiones >= P.omisiones.dificultad) dificil.push(`Sin respuesta en ${pct(omisiones)} de los ensayos. Puede ser dificultad, cansancio, falta de interés o algo del entorno: no indica falta de capacidad.`);
  if (dificil.length) return { ...r, estado: 'demasiado_dificil', razones: dificil };

  const facil = pAlto > P.precision.certeza;
  if (facil && apoyo !== null && apoyo >= P.apoyo.alto) razones.push(`Acierta mucho, pero con apoyo en ${pct(apoyo)} de los ensayos: antes de subir conviene retirar apoyo.`);
  if (facil && omisiones >= P.omisiones.aviso) razones.push(`Acierta mucho, pero no responde en ${pct(omisiones)} de los ensayos.`);
  if (facil && tendencia === 'baja') razones.push('Acierta mucho, pero la precisión baja de una sesión a otra.');
  if (facil && !razones.length) return { ...r, estado: 'demasiado_facil', razones: [`La precisión sin apoyo probablemente está sobre ${pct(u.alto)} (probabilidad ${pct(pAlto)}), con pocas omisiones${apoyo === null ? '' : ' y poco apoyo'}.`] };
  return { ...r, estado: 'adecuada', razones: razones.length ? razones : ['La precisión está entre los umbrales o no hay certeza suficiente para decir que es fácil o difícil.'] };
}

function mediana(xs) {
  if (!xs.length) return null;
  const s = [...xs].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
