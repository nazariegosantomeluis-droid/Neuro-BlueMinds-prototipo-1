// «¿De dónde sale este número?» (docs/propuesta/innovacion.md, propuesta 2). Para una cifra del perfil o
// del panel, busca los ensayos que la producen. Lógica pura, sin DOM.
//
// No calcula indicadores ni cambia los que hay: elige los ensayos con las MISMAS condiciones exportadas
// por el núcleo y por el motor (utilizable, validoLatencia, respuestaValida, conApoyo) y vuelve a contar.
// Si la cuenta no coincide con la cifra mostrada, lo dice (coincide: false) en lugar de ocultarlo.
import { utilizable, validoLatencia, interrupcionTecnica, rtDe, ultimasPresentaciones, presentacionA10 } from './indicadores/nucleo.js';
import { conApoyo, respuestaValida } from './inteligencia/observaciones.js';
import { NOMBRES } from './indicadores/parametros.js';

const pct = (a, n) => (n ? `${Math.round((100 * a) / n)} %` : '—');
const conEnsayos = (historial) => (historial ?? []).filter((h) => !h.resumen && h.ensayos?.length);
const filasDe = (historial, cond) => conEnsayos(historial).flatMap((h) => h.ensayos.filter(cond).map((r) => ({ h, r })));

// Un ensayo listo para mostrarse. Nada se interpreta: solo lo que quedó en el registro.
export function filaDeEnsayo({ h, r }) {
  const t = rtDe(r);
  return {
    sesion_id: r.sesion_id,
    numero: h.numero,
    inicio: h.sesion.inicio ?? null,
    bloque: r.bloque,
    ensayo: r.ensayo,
    actividad: r.actividad,
    item: r.item,
    banda: r.banda,
    respuesta: r.omision ? 'Sin respuesta' : `${r.acierto ? 'Acierto' : 'Otra opción'}${r.opcion_elegida_id ? `: ${r.opcion_elegida_id}` : ''}${r.anticipatoria ? ' (anticipada)' : ''}`,
    tiempo: !r.omision && Number.isFinite(t) ? Math.round(t) : null,
    apoyo: r.apoyo || null,
    calidad: Number.isFinite(r.peso_calidad) ? r.peso_calidad : null,
  };
}

// Por qué quedaron fuera los demás ensayos de la misma actividad: un solo motivo por ensayo.
function excluidos(candidatos, usados) {
  const dentro = new Set(usados.map((x) => x.r));
  const cuenta = new Map();
  for (const { r } of candidatos) {
    if (dentro.has(r)) continue;
    const motivo = interrupcionTecnica(r) ? 'con pausa, pérdida de foco o fallo técnico' : r.sonda ? 'sondas de generalización' : r.omision ? 'sin respuesta' : conApoyo(r) ? 'con apoyo marcado' : 'fuera de la condición de esta cifra';
    cuenta.set(motivo, (cuenta.get(motivo) ?? 0) + 1);
  }
  return [...cuenta].map(([motivo, n]) => ({ motivo, n }));
}

function parte({ titulo, cifra, regla, usados, candidatos, historial, esperado }) {
  const aciertos = usados.filter((x) => x.r.acierto).length;
  const resumidas = (historial ?? []).filter((h) => h.resumen).length;
  return {
    titulo,
    cifra,
    regla,
    filas: usados.map(filaDeEnsayo),
    n: usados.length,
    aciertos,
    excluidos: excluidos(candidatos, usados),
    resumidas,
    coincide: !esperado || (esperado.n === usados.length && (esperado.aciertos === undefined || esperado.aciertos === null || esperado.aciertos === aciertos)),
  };
}

// ---------- Dificultad y banda de una actividad (MOD-20) ----------
// d: lo que da perfilDeDificultad. Las sesiones, la banda y la cantidad de respuestas son las del motor.
export function origenDeDificultad(d, historial) {
  if (!d?.banda) return null;
  const sesiones = new Set(d.sesiones ?? []);
  const candidatos = filasDe(historial, (r) => r.actividad === d.actividad && sesiones.has(r.sesion_id) && r.banda === d.banda);
  const validas = candidatos.filter(({ r }) => respuestaValida(r) && !conApoyo(r));
  const usados = d.n ? validas.slice(-d.n) : [];
  return parte({
    titulo: `${d.actividad} en la banda ${d.banda}`,
    cifra: d.n ? `${d.a} aciertos de ${d.n} respuestas sin apoyo: ${pct(d.a, d.n)}` : 'Sin respuestas sin apoyo en esta banda',
    regla: `Son las ${d.n} respuestas sin apoyo más recientes en ${d.banda}, de ${sesiones.size === 1 ? 'la última sesión' : `las últimas ${sesiones.size} sesiones`} con esa banda. La banda es la de la última sesión con esta actividad.`,
    usados,
    candidatos,
    historial,
    esperado: { n: d.n ?? 0, aciertos: d.a ?? 0 },
  });
}

// ---------- Habilidad del mapa (dominio en la tarea) ----------
// def: la habilidad del mapa (actividades, medida); mostrado: { n, a } de la cifra en pantalla.
export function origenDeHabilidad(def, mostrado, historial) {
  if (!def?.actividades?.length) return null;
  const acts = new Map(def.actividades.map((a) => [a.id, a]));
  const deModalidad = (r) => !acts.get(r.actividad).modalidad || acts.get(r.actividad).modalidad === r.modalidad;
  const candidatos = filasDe(historial, (r) => acts.has(r.actividad) && deModalidad(r));
  const respuesta = def.medida === 'respuesta';
  const usados = candidatos.filter(({ r }) => (respuesta ? utilizable(r) && !r.sonda : respuestaValida(r) && !conApoyo(r)));
  // En «participación» la cuenta es de ensayos con respuesta, no de aciertos.
  const a = respuesta ? usados.filter(({ r }) => !r.omision).length : usados.filter(({ r }) => r.acierto).length;
  const resumidas = (historial ?? []).some((h) => h.resumen);
  const p = parte({
    titulo: def.nombre,
    cifra: `${a} ${respuesta ? 'ensayos con respuesta' : 'aciertos'} de ${usados.length}: ${pct(a, usados.length)}`,
    regla: respuesta
      ? 'Cuenta todos los ensayos utilizables de sus actividades y, de ellos, en cuántos hubo respuesta.'
      : 'Cuenta todas las respuestas sin apoyo de sus actividades, en todas las sesiones. No entran las sondas, los ensayos sin respuesta ni los interrumpidos.',
    usados,
    candidatos,
    historial,
  });
  return { ...p, coincide: resumidas || !mostrado || (mostrado.n === usados.length && (mostrado.a === null || mostrado.a === undefined || mostrado.a === a)) };
}

// ---------- Aciertos por actividad (resumen visual del panel) ----------
export function origenDeActividad(actividad, historial, mostrado = null) {
  const candidatos = filasDe(historial, (r) => r.actividad === actividad);
  const usados = candidatos.filter(({ r }) => utilizable(r) && !r.sonda && !r.omision);
  const a = usados.filter(({ r }) => r.acierto).length;
  const resumidas = (historial ?? []).some((h) => h.resumen);
  const p = parte({ titulo: `Aciertos en ${actividad}`, cifra: `${a} aciertos de ${usados.length} respuestas: ${pct(a, usados.length)}`, regla: 'Cuenta todas las respuestas de esta actividad, con y sin apoyo, en todas las sesiones y bandas. No entran las sondas, los ensayos sin respuesta ni los interrumpidos.', usados, candidatos, historial, esperado: resumidas ? null : mostrado });
  return p;
}

// ---------- Indicador de una sesión (panel) ----------
const error = (r) => r.opcion_elegida !== null && r.opcion_elegida !== undefined && !r.omision && !r.acierto;
function pares(xs) {
  return xs.slice(1).map((b, k) => [xs[k], b]).filter(([a, b]) => a.r.bloque === b.r.bloque && a.r.ensayo + 1 === b.r.ensayo && utilizable(a.r) && utilizable(b.r));
}
const INDICADOR = {
  A1: [(xs) => xs.filter(({ r }) => utilizable(r) && !r.omision), 'Parte de los aciertos sobre las respuestas de la sesión y descuenta los que se esperan al azar según el número de opciones.'],
  A2: [(xs) => xs.filter(({ r }) => validoLatencia(r)), 'Es la mediana de los tiempos de las respuestas válidas para la latencia (en escala logarítmica, devuelta en ms).'],
  A3: [(xs) => xs.filter(({ r }) => validoLatencia(r)), 'Mide cuánto varían entre sí los tiempos de las respuestas válidas para la latencia.'],
  A4: [(xs) => xs.filter(({ r }) => utilizable(r)), 'Es la proporción de ensayos con una respuesta anticipada (antes de 150 ms).'],
  A5: [(xs) => xs.filter(({ r }) => utilizable(r)), 'Es la proporción de ensayos sin respuesta antes del límite.'],
  A6: [(xs) => xs.filter(({ r }) => validoLatencia(r) && r.t_opciones !== null && r.t_opciones !== undefined), 'Es la pendiente de los tiempos a lo largo de la sesión.'],
  A7: [(xs) => pares(xs).filter(([, b]) => b.r.acierto && validoLatencia(b.r)).map(([, b]) => b), 'Compara el tiempo de los aciertos que siguen a un error con el de los que siguen a un acierto. Se listan esos aciertos; el intervalo cuenta el grupo más chico de los dos.'],
  A8: [(xs) => pares(xs).filter(([a]) => error(a.r)).map(([, b]) => b), 'Es la proporción de aciertos en el ensayo que sigue a un error. Se listan esos ensayos.'],
  A10: [null, 'Cuenta los ítems que vuelven a aparecer después de un error y en cuántos se elige la misma opción. Se listan esas presentaciones.'],
};
export const INDICADORES_CON_ORIGEN = Object.freeze(Object.keys(INDICADOR));

export function origenDeIndicador({ indicador, actividad, sesion_id }, historial, mostrado = null) {
  const def = INDICADOR[indicador];
  const k = (historial ?? []).findIndex((h) => h.sesion.sesion_id === sesion_id);
  if (!def || k < 0) return null;
  const candidatos = filasDe([historial[k]], (r) => r.actividad === actividad);
  let usados;
  if (indicador === 'A10') {
    const previas = filasDe(historial.slice(0, k), (r) => r.actividad === actividad).map((x) => x.r);
    const ultima = ultimasPresentaciones(previas);
    usados = candidatos.filter(({ r }) => {
      if (!utilizable(r)) return false;
      const antes = ultima.get(r.item);
      ultima.set(r.item, presentacionA10(r));
      return Boolean(antes?.error && !antes.sonda);
    });
  } else usados = def[0](candidatos);
  const conResumidas = historial.slice(0, k).some((h) => h.resumen);
  const n = indicador === 'A7' ? null : mostrado?.n;
  return parte({
    titulo: `${NOMBRES[indicador] ?? indicador} · ${actividad}`,
    cifra: `Sesión ${historial[k].numero}, con ${usados.length} ${usados.length === 1 ? 'ensayo' : 'ensayos'}`,
    regla: def[1],
    usados,
    candidatos,
    historial: [historial[k]],
    esperado: Number.isFinite(n) && !(indicador === 'A10' && conResumidas) ? { n } : null,
  });
}

// ---------- Banda por sesión (línea de bandas del panel) ----------
export function origenDeBandas(actividad, historial) {
  const usados = filasDe(historial, (r) => r.actividad === actividad);
  return { ...parte({ titulo: `Bandas de ${actividad}`, cifra: `${usados.length} ensayos en ${new Set(usados.map((x) => x.r.sesion_id)).size} sesiones`, regla: 'La banda es la que quedó escrita en cada ensayo. La línea sigue la banda con la que empezó cada sesión.', usados, candidatos: usados, historial }), excluidos: [] };
}

// ---------- Recomendación ----------
// Una recomendación se apoya en la habilidad que nombra, en la dificultad de su actividad, o en las dos.
// Devuelve [] si no sale de ensayos (por ejemplo, «registrar el contexto»).
export function origenDeRecomendacion(rec, { perfil, mapa, historial }) {
  const partes = [];
  if (rec?.habilidad) {
    const h = perfil.habilidades.find((x) => x.id === rec.habilidad);
    const def = mapa.habilidades.find((x) => x.id === rec.habilidad);
    if (def && h?.n) partes.push(origenDeHabilidad(def, { n: h.n, a: h.a }, historial));
  }
  if (rec?.actividad) {
    const d = perfil.dificultad.find((x) => x.actividad === rec.actividad);
    if (d?.n) partes.push(origenDeDificultad(d, historial));
  }
  return partes.filter(Boolean);
}

// Referencia escrita en el botón («tipo|a|b|c») → partes. ctx: { historial, perfil, mapa, recomendaciones,
// habilidades (Map id → { def, n, a }) }.
export function resolverOrigen(ref, ctx) {
  const [tipo, a, b, c, n] = String(ref).split('|');
  const lista = (x) => (x ? [x] : []);
  if (tipo === 'dificultad') return lista(origenDeDificultad(ctx.perfil?.dificultad.find((d) => d.actividad === a), ctx.historial));
  if (tipo === 'habilidad') {
    const h = ctx.habilidades?.get(a) ?? { def: ctx.mapa?.habilidades.find((x) => x.id === a), ...ctx.perfil?.habilidades.find((x) => x.id === a) };
    return lista(origenDeHabilidad(h.def, { n: h.n, a: h.a }, ctx.historial));
  }
  if (tipo === 'actividad') return lista(origenDeActividad(a, ctx.historial));
  if (tipo === 'bandas') return lista(origenDeBandas(a, ctx.historial));
  if (tipo === 'indicador') return lista(origenDeIndicador({ indicador: a, actividad: b, sesion_id: c }, ctx.historial, n ? { n: Number(n) } : null));
  if (tipo === 'recomendacion') return origenDeRecomendacion(ctx.recomendaciones?.find((r) => r.id === a), ctx);
  return [];
}
