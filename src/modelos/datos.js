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
import { sesionesDeLineaBase, bandasDeLineaBase, ladoFuera, calidadDe } from '../panel/panel.js';

export const INDICADORES_SERIE = ['A1', 'A2', 'A3', 'A4', 'A5'];
const conRespuesta = (r) => utilizable(r) && !r.sonda && !r.omision && r.opcion_elegida_id;
// Doble canal (etapa 1, E-04): los modelos de lo que hace el niño usan solo ensayos sin apoyo del
// terapeuta. Un ensayo sin marcar (null) cuenta como sin apoyo: el apoyo por ensayo es opcional y el
// del bloque va en sesiones.csv. Los ensayos con apoyo se cuentan y se dicen.
export const sinApoyo = (r) => !r.apoyo || r.apoyo === 'ninguno';

// Etapa 1, E-05: una distribución de tiempos por condición. Se usa la banda con más ensayos válidos
// y se dice cuál; mezclar bandas de distinta dificultad deforma la distribución.
export function bandaPrincipal(filas) {
  const n = new Map();
  for (const r of filas) n.set(r.banda, (n.get(r.banda) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))[0]?.[0] ?? null;
}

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
  const base = sesionesDeLineaBase(historial);
  const bandas = bandasDeLineaBase(historial);
  for (const [act, todas] of actividades) {
    const filas = todas.filter(sinApoyo);
    const conApoyo = todas.length - filas.length;
    const validas = filas.filter((r) => validoLatencia(r) && !r.sonda);
    const bandaT = bandaPrincipal(validas);
    const tiempos = validas.filter((r) => r.banda === bandaT).map(rtDe);
    const decisiones = filas.filter((r) => utilizable(r) && !r.sonda && !r.omision && !r.anticipatoria && rtDe(r) > 0 && Number(r.n_opciones) === 2);
    const bandaEZ = bandaPrincipal(decisiones);
    const dosOpciones = decisiones.filter((r) => r.banda === bandaEZ);
    const reap = filas.filter((r) => utilizable(r) && !r.omision && Number(r.reaparicion) > 0).map((r) => ({ demora: Number(r.reaparicion), acierto: Boolean(r.acierto) }));
    const serie = (id) => historial.map((h) => valorDe(h, act, id));
    const tendencias = Object.fromEntries(
      INDICADORES_SERIE.map((id) => {
        const ys = serie(id);
        const t = tendencia(ys);
        return [id, t.disponible ? { ...t, cambios: puntosDeCambio(ys.filter((y) => y !== null)) } : t];
      }),
    );
    // Cambio fiable de A1 y A2 (etapa 1, E-06): la línea base del Protocolo (D3: las 5 primeras
    // sesiones válidas de la fase 1) frente a la última sesión fuera de ella, solo con la fiabilidad
    // test-retest del piloto.
    const cambio = Object.fromEntries(
      ['A1', 'A2'].map((id) => {
        if (!base) return [id, { disponible: false, motivo: 'Todavía no hay línea base (5 sesiones válidas de la fase 1).' }];
        const ys = base.map((h) => valorDe(h, act, id)).filter((y) => y !== null);
        const ultimaFuera = [...historial].reverse().find((h) => !base.includes(h) && valorDe(h, act, id) !== null);
        if (ys.length < base.length || !ultimaFuera) return [id, { disponible: false, motivo: 'Faltan valores del indicador en la línea base o una sesión después de ella.' }];
        const m = ys.reduce((s, y) => s + y, 0) / ys.length;
        const sd = Math.sqrt(ys.reduce((s, y) => s + (y - m) ** 2, 0) / (ys.length - 1));
        return [id, cambioFiable({ pre: m, post: valorDe(ultimaFuera, act, id), sd, fiabilidad: fiabilidad?.[act]?.[id] ?? null })];
      }),
    );
    const ultima = [...historial].reverse().find((h) => h.indicadores.some((x) => x.actividad === act));
    const estado = ultima
      ? inferirEstado(
          senalesDeSesion({
            indicadores: ultima.indicadores.filter((x) => x.actividad === act),
            bandas,
            ladoFuera,
            actividad: act,
            ofrecioRegulacion: ofrecioRegulacion(ultima.sesion, act),
          }),
          undefined,
          { calidad: calidadDe(ultima) ?? null },
        )
      : { disponible: false, motivo: 'Sin sesiones con esta actividad.' };
    porAct[act] = {
      ensayos: filas.length,
      conApoyo,
      bandaTiempos: bandaT,
      bandaDecision: bandaEZ,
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
