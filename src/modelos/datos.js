// Modelos del niño (tanda 15, modo clínico): arma los datos de cada modelo con el registro del niño y
// los calcula. Todo sale del registro local; nada decide ni cambia la sesión. Arquitectura 6.1 dejaba
// estos modelos al entorno de análisis; por decisión de Luis (8 dic 2026) también se calculan en la
// tableta, solo fuera del modo de estudio.
import { validoLatencia, utilizable, rtDe } from '../indicadores/nucleo.js';
import { exGaussiana, difusion } from './tiempos.js';
import { refuerzo, curvaDeAdquisicion, retencion } from './aprendizaje.js';
import { tendencia, puntosDeCambio, redDeIndicadores, cambioFiable } from './longitudinal.js';
import { inferirEstado, senalesDeSesion } from './estado.js';
import { habilidad } from './irt.js';
import { predecir, variablesDeSesion } from './prediccion.js';

export const INDICADORES_SERIE = ['A1', 'A2', 'A3', 'A4', 'A5'];
const conRespuesta = (r) => utilizable(r) && !r.sonda && !r.omision && r.opcion_elegida_id;

// Ensayos del niño por actividad, en orden de sesión, bloque y ensayo.
function porActividad(ensayos) {
  const m = new Map();
  for (const r of ensayos) m.set(r.actividad, [...(m.get(r.actividad) ?? []), r]);
  return m;
}

// Matriz de confusión de ACT-14 (M7.3): emoción real → emoción elegida.
export function matrizEmociones(filas, items) {
  const porCodigo = new Map(items.filter((i) => i.actividad === 'ACT-14').map((i) => [i.codigo, i]));
  const m = {};
  let n = 0;
  for (const r of filas.filter(conRespuesta)) {
    const real = porCodigo.get(r.item)?.emocion;
    if (!real) continue;
    m[real] ??= {};
    m[real][r.opcion_elegida_id] = (m[real][r.opcion_elegida_id] ?? 0) + 1;
    n++;
  }
  return n >= 20 ? { disponible: true, n, matriz: m } : { disponible: false, n, motivo: `Hacen falta 20 respuestas de ACT-14; hay ${n}.` };
}

// Elecciones de ACT-12 para el modelo de refuerzo: opción 0/1 y si tenía la estrella.
export function eleccionesCofres(filas, items) {
  const ensayos = new Map(items.filter((i) => i.actividad === 'ACT-12').flatMap((i) => (i.ensayos ?? []).map((e) => [e.codigo, e])));
  return filas
    .filter((r) => !r.interrumpido && r.opcion_elegida_id)
    .map((r) => {
      const e = ensayos.get(r.item);
      const o = e?.opciones.find((x) => x.id === r.opcion_elegida_id);
      return o ? { opcion: o.cofre === 'b' ? 1 : 0, recompensa: o.premio ? 1 : 0 } : null;
    })
    .filter(Boolean);
}

// Presentaciones sucesivas de cada ítem (M4.1).
export function presentacionesPorItem(filas) {
  const m = new Map();
  for (const r of filas.filter(conRespuesta)) {
    const lista = m.get(r.item) ?? [];
    lista.push({ t: lista.length + 1, acierto: Boolean(r.acierto), g: 1 / Math.max(2, Number(r.n_opciones) || 2) });
    m.set(r.item, lista);
  }
  return [...m.values()];
}

const valorDe = (h, actividad, id) => h.indicadores.find((x) => x.actividad === actividad && x.indicador === id && x.disponible)?.valor ?? null;
const ofrecioRegulacion = (sesion, actividad) => {
  const props = Array.isArray(sesion.adaptacion_propuestas) ? sesion.adaptacion_propuestas : [];
  const deAct = props.filter((p) => p.actividad === actividad);
  return deAct.length ? deAct.some((p) => p.accion === 'pausa_y_bajar' || Boolean(p.senal)) : null;
};

// ctx: { historial (historialDelNino), items, banco (config/modelos.json), modeloPrediccion, fiabilidad,
// edadMeses }. Devuelve los resultados por actividad y los del niño.
export function modelosDelNino({ historial, items = [], banco = null, modeloPrediccion = null, fiabilidad = null, semilla = 'modelos' }) {
  const ensayos = historial.flatMap((h) => h.ensayos);
  const actividades = porActividad(ensayos);
  const resumidas = historial.filter((h) => h.resumen).length;
  const porAct = {};
  for (const [act, filas] of actividades) {
    const tiempos = filas.filter((r) => validoLatencia(r) && !r.sonda).map(rtDe);
    const dosOpciones = filas.filter((r) => utilizable(r) && !r.sonda && !r.omision && !r.anticipatoria && rtDe(r) > 0 && Number(r.n_opciones) === 2);
    const reap = filas.filter((r) => utilizable(r) && !r.omision && Number(r.reaparicion) > 0).map((r) => ({ demora: Number(r.reaparicion), acierto: Boolean(r.acierto) }));
    const serie = (id) => historial.map((h) => valorDe(h, act, id));
    const tendencias = Object.fromEntries(
      INDICADORES_SERIE.map((id) => {
        const ys = serie(id);
        const t = tendencia(ys);
        return [id, t.disponible ? { ...t, cambios: puntosDeCambio(ys.filter((y) => y !== null)) } : t];
      }),
    );
    // Cambio fiable de A1 y A2: primera mitad frente a la última sesión, solo con la fiabilidad del piloto.
    const cambio = Object.fromEntries(
      ['A1', 'A2'].map((id) => {
        const ys = serie(id).filter((y) => y !== null);
        if (ys.length < 6) return [id, { disponible: false, motivo: 'Hacen falta 6 sesiones con el indicador.' }];
        const base = ys.slice(0, 5);
        const m = base.reduce((s, y) => s + y, 0) / 5;
        const sd = Math.sqrt(base.reduce((s, y) => s + (y - m) ** 2, 0) / 4);
        return [id, cambioFiable({ pre: m, post: ys[ys.length - 1], sd, fiabilidad: fiabilidad?.[act]?.[id] ?? null })];
      }),
    );
    const ultima = [...historial].reverse().find((h) => h.indicadores.some((x) => x.actividad === act));
    const idx = ultima ? historial.indexOf(ultima) : -1;
    const estado = ultima
      ? inferirEstado(
          senalesDeSesion({
            indicadores: ultima.indicadores.filter((x) => x.actividad === act),
            anteriores: historial.slice(0, idx).map((h) => h.indicadores.filter((x) => x.actividad === act)).filter((l) => l.length),
            ofrecioRegulacion: ofrecioRegulacion(ultima.sesion, act),
          }),
        )
      : { disponible: false, motivo: 'Sin sesiones con esta actividad.' };
    porAct[act] = {
      ensayos: filas.length,
      exgauss: exGaussiana(tiempos, { semilla: `${semilla}:${act}:exg` }),
      ez: difusion(dosOpciones.map((r) => ({ acierto: Boolean(r.acierto), tiempo_ms: rtDe(r) })), { semilla: `${semilla}:${act}:ez` }),
      curva: curvaDeAdquisicion(presentacionesPorItem(filas), { semilla: `${semilla}:${act}:curva` }),
      retencion: retencion(reap, { semilla: `${semilla}:${act}:ret` }),
      irt: habilidad(filas.filter(conRespuesta).map((r) => ({ item: r.item, acierto: Boolean(r.acierto), opciones: Number(r.n_opciones) })), banco?.actividades?.[act] ?? null),
      tendencias,
      cambio,
      estado,
      ...(act === 'ACT-12' ? { refuerzo: refuerzo(eleccionesCofres(filas, items)) } : {}),
      ...(act === 'ACT-14' ? { emociones: matrizEmociones(filas, items) } : {}),
    };
  }
  // Red de indicadores entre sesiones (M13): una fila por sesión y actividad principal.
  const filasRed = historial.flatMap((h) => [...new Set(h.indicadores.map((x) => x.actividad))].map((act) => Object.fromEntries(INDICADORES_SERIE.map((id) => [id, valorDe(h, act, id)]))));
  const ultimaSesion = historial[historial.length - 1];
  return {
    sesiones: historial.length,
    resumidas,
    actividades: porAct,
    red: redDeIndicadores(filasRed, INDICADORES_SERIE, { semilla: `${semilla}:red` }),
    prediccion: ultimaSesion ? predecir(modeloPrediccion, variablesDeSesion({ indicadores: ultimaSesion.indicadores, sesion: ultimaSesion.sesion })) : { disponible: false, motivo: 'Sin sesiones.' },
  };
}
