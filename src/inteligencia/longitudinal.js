// Inteligencia longitudinal (etapa 8E; docs/architecture/longitudinal-intelligence.md). Lógica pura.
//
// De resultados por sesión a trayectorias: evolución por habilidad y por objetivo, retención tras
// intervalos definidos, generalización entre fuentes, comparación descriptiva de estrategias e
// informe. Todo dato lleva su naturaleza: «hecho» (lo observado o medido) o «interpretación» (lo que
// el sistema infiere), y ninguna comparación se presenta como causa.
import { wilson, theilSen, mediana } from '../indicadores/estadistica.js';
import { PARAMETROS_MOTOR as M } from './parametros.js';

const DIA = 86400000;
const pct = (x) => (x === null || x === undefined ? '—' : `${Math.round(100 * x)} %`);

// Observaciones que cuentan para una habilidad (las de sus actividades; modalidad si la fija).
export function observacionesDeHabilidad(def, obs) {
  const acts = new Map((def.actividades ?? []).map((a) => [a.id, a]));
  return obs.filter((o) => acts.has(o.actividad)).map((o) => {
    const mod = acts.get(o.actividad).modalidad;
    if (!mod || o.resumida) return o;
    const pm = o.porModalidad?.[mod] ?? { n: 0, aciertos: 0 };
    return { ...o, nSinApoyo: pm.n, aciertosSinApoyo: pm.aciertos };
  });
}

// Serie por sesión de una habilidad: precisión sin apoyo con su intervalo, calidad, apoyo y fase.
export function serieHabilidad(def, obs) {
  const porSesion = new Map();
  for (const o of observacionesDeHabilidad(def, obs)) {
    const s = porSesion.get(o.sesion_id) ?? { sesion_id: o.sesion_id, fecha: o.fecha, fase: o.modo_fase, aciertos: 0, n: 0, conApoyo: 0, respuestas: 0, calidad: [], actividades: new Set(), bandas: new Set(), modalidades: new Set(), sondas: { n: 0, aciertos: 0 } };
    s.aciertos += def.medida === 'respuesta' ? o.n : o.aciertosSinApoyo;
    s.n += def.medida === 'respuesta' ? o.ensayos : o.nSinApoyo;
    s.conApoyo += o.conApoyo;
    s.respuestas += o.n;
    if (o.calidad !== null && o.calidad !== undefined) s.calidad.push(o.calidad);
    s.actividades.add(o.actividad);
    for (const b of o.bandas ?? []) s.bandas.add(b);
    for (const m of o.modalidades ?? []) s.modalidades.add(m);
    s.sondas.n += o.sondas?.n ?? 0;
    s.sondas.aciertos += o.sondas?.aciertos ?? 0;
    porSesion.set(o.sesion_id, s);
  }
  return [...porSesion.values()].map((s, k) => ({
    k: k + 1,
    sesion_id: s.sesion_id,
    fecha: s.fecha,
    fase: s.fase,
    aciertos: s.aciertos,
    n: s.n,
    p: s.n ? s.aciertos / s.n : null,
    ic: wilson(s.aciertos, s.n),
    calidad: s.calidad.length ? Math.min(...s.calidad) : null,
    calidadBaja: s.calidad.length ? Math.min(...s.calidad) + 1e-9 < M.calidadMinima : false,
    apoyo: s.respuestas ? s.conApoyo / s.respuestas : 0,
    actividades: [...s.actividades],
    bandas: [...s.bandas],
    modalidades: [...s.modalidades],
    sondas: s.sondas,
  }));
}

// Tendencia y variabilidad de una serie (solo sesiones con 5 respuestas o más y calidad suficiente).
export function tendenciaDe(serie) {
  const ok = serie.filter((s) => s.n >= 5 && !s.calidadBaja);
  const ps = ok.map((s) => s.p);
  const variabilidad = ps.length >= 3 ? mediana(ps.map((p) => Math.abs(p - mediana(ps)))) : null;
  if (ps.length < 4) return { estado: 'insuficiente', n: ps.length, variabilidad, texto: `Hacen falta 4 sesiones con 5 respuestas o más; hay ${ps.length}.` };
  const ts = theilSen(ok.map((s) => s.k), ps);
  const estado = ts.ic[0] > 0 ? 'sube' : ts.ic[1] < 0 ? 'baja' : 'estable';
  return { estado, n: ps.length, pendiente: ts.pendiente, ic: ts.ic, variabilidad, texto: { sube: 'La precisión sube de sesión a sesión (el intervalo de la pendiente no incluye el cero).', baja: 'La precisión baja de sesión a sesión.', estable: 'Sin cambio claro entre sesiones: el intervalo de la pendiente incluye el cero.' }[estado] };
}

// Periodos de observación: tramos consecutivos de la misma fase del Protocolo o del modo clínico.
export function periodosDe(serie) {
  const out = [];
  for (const s of serie) {
    const ultimo = out.at(-1);
    if (ultimo && ultimo.fase === s.fase) {
      ultimo.hasta = s.k;
      ultimo.aciertos += s.aciertos;
      ultimo.n += s.n;
    } else out.push({ fase: s.fase, desde: s.k, hasta: s.k, aciertos: s.aciertos, n: s.n });
  }
  return out.map((p) => ({ ...p, p: p.n ? p.aciertos / p.n : null, ic: wilson(p.aciertos, p.n) }));
}

// Retención: cada sesión precedida por un intervalo sin práctica de `dias` o más. Las sesiones el mismo
// día o al día siguiente son repetición inmediata y se cuentan aparte: no son retención.
export function retencionesDe(serie, { dias = M.dominio.retencionDias, theta = M.dominio.thetaEstrella } = {}) {
  const controles = [];
  let inmediatas = 0;
  for (let k = 1; k < serie.length; k++) {
    const a = serie[k - 1];
    const b = serie[k];
    if (!a.fecha || !b.fecha) continue;
    const gap = (b.fecha - a.fecha) / DIA;
    if (gap < 1.5) inmediatas++;
    if (gap >= dias && b.n >= 5) controles.push({ sesion_id: b.sesion_id, dias: Math.round(gap), p: b.p, n: b.n, sostenida: b.p >= theta, antes: a.p });
  }
  return { controles, inmediatas, intervaloDias: dias, texto: controles.length ? `${controles.length} control(es) tras ${dias} días o más sin práctica.` : `Ningún control todavía: hace falta una sesión tras ${dias} días o más sin práctica.` };
}

// Generalización: evidencia por fuente. Afirmarla exige al menos dos fuentes distintas con datos (otra
// actividad, otra modalidad, sondas con ejemplar reservado o registros fuera de la tableta). Repetir
// la misma tarea no es generalización.
export function generalizacionDe(def, serie, registros = []) {
  const fuentes = [];
  const acum = (clave, etiqueta, tipo, filtro) => {
    const xs = serie.filter(filtro);
    const a = xs.reduce((t, s) => t + s.aciertos, 0);
    const n = xs.reduce((t, s) => t + s.n, 0);
    if (n) fuentes.push({ clave, etiqueta, tipo, aciertos: a, n, p: a / n, ic: wilson(a, n) });
  };
  for (const act of [...new Set(serie.flatMap((s) => s.actividades))]) acum(`act:${act}`, `Actividad ${act}`, 'actividad', (s) => s.actividades.includes(act));
  for (const mod of [...new Set(serie.flatMap((s) => s.modalidades))]) acum(`mod:${mod}`, `Modalidad ${mod === 'AV' ? 'con audio' : 'visual'}`, 'modalidad', (s) => s.modalidades.includes(mod) && s.modalidades.length === 1);
  const sondas = serie.reduce((t, s) => ({ n: t.n + s.sondas.n, a: t.a + s.sondas.aciertos }), { n: 0, a: 0 });
  if (sondas.n) fuentes.push({ clave: 'sondas', etiqueta: 'Sondas con ejemplar reservado', tipo: 'material', aciertos: sondas.a, n: sondas.n, p: sondas.a / sondas.n, ic: wilson(sondas.a, sondas.n) });
  const propios = registros.filter((r) => r.habilidad === def.id);
  for (const r of propios) fuentes.push({ clave: `reg:${r.id}`, etiqueta: `${r.contexto ?? 'Fuera de la tableta'}${r.situacion ? `: ${r.situacion}` : ''}`, tipo: 'contexto', fuente: r.fuente ?? 'profesional', nivel: r.nivel, fecha: r.fecha, texto: r.texto ?? r.observacion ?? '' });
  // Hay generalización posible solo si varía al menos una dimensión: dos actividades, dos modalidades,
  // sondas con otro ejemplar o un registro fuera de la tableta.
  const cuantas = (tipo) => fuentes.filter((f) => f.tipo === tipo).length;
  const soloMisma = cuantas('actividad') < 2 && cuantas('modalidad') < 2 && !cuantas('material') && !cuantas('contexto');
  return {
    fuentes,
    estado: soloMisma ? 'solo_misma_tarea' : 'varias_fuentes',
    texto: soloMisma ? 'Solo hay datos de una condición: no se puede hablar de generalización.' : 'Hay evidencia de más de una condición. Compárala: los registros fuera de la tableta son observaciones, no mediciones estandarizadas.',
  };
}

// Evolución de un objetivo: desde que se creó, con qué actividades, qué evidencia y qué cambió.
export function evolucionObjetivo(objetivo, { obs, decisiones = [], plan = null, perfil = null }) {
  const deO = obs.filter((o) => (objetivo.actividades ?? []).includes(o.actividad) && (o.fecha ?? 0) >= objetivo.creado);
  const a = deO.reduce((t, o) => t + o.aciertosSinApoyo, 0);
  const n = deO.reduce((t, o) => t + o.nSinApoyo, 0);
  const primeras = deO.slice(0, 3);
  const ultimas = deO.length > 3 ? deO.slice(-3) : [];
  const g = (xs) => {
    const aa = xs.reduce((t, o) => t + o.aciertosSinApoyo, 0);
    const nn = xs.reduce((t, o) => t + o.nSinApoyo, 0);
    return { aciertos: aa, n: nn, p: nn ? aa / nn : null, ic: wilson(aa, nn) };
  };
  const cambios = [
    { fecha: objetivo.creado, texto: `Se creó el objetivo (${objetivo.origen === 'profesional' ? 'por el profesional' : objetivo.origen}).` },
    ...(plan?.historial ?? []).filter((h) => h.fecha >= objetivo.creado).map((h) => ({ fecha: h.fecha, texto: `Plan: ${h.estado}.` })),
    ...decisiones.filter((d) => d.recomendacion.habilidad === objetivo.habilidad || (objetivo.actividades ?? []).includes(d.recomendacion.actividad)).map((d) => ({ fecha: d.fecha, texto: `Decisión ${d.decision}: ${d.recomendacion.que}` })),
    ...(objetivo.actualizado && objetivo.actualizado !== objetivo.creado ? [{ fecha: objetivo.actualizado, texto: `Estado actual: ${objetivo.estado}.` }] : []),
  ].sort((x, y) => x.fecha - y.fecha);
  const h = perfil?.habilidades.find((x) => x.id === objetivo.habilidad);
  return {
    id: objetivo.id,
    descripcion: objetivo.descripcion,
    inicio: objetivo.creado,
    actividadesUsadas: [...new Set(deO.map((o) => o.actividad))],
    sesiones: new Set(deO.map((o) => o.sesion_id)).size,
    evidencia: { aciertos: a, n, p: n ? a / n : null, ic: wilson(a, n) },
    primeras: g(primeras),
    ultimas: ultimas.length ? g(ultimas) : null,
    cambios,
    estado: objetivo.estado,
    estadoHabilidad: h?.estado ?? null,
    incertidumbre: n < 20 ? 'alta' : n < 60 ? 'media' : 'baja',
  };
}

// Comparación descriptiva de estrategias: cada decisión aplicada con lo observado antes y después.
export function compararEstrategias(decisiones, evaluaciones) {
  return decisiones
    .filter((d) => d.decision !== 'rechazada')
    .map((d) => {
      const e = evaluaciones[d.id];
      return {
        id: d.id,
        estrategia: d.recomendacion.que,
        modificacion: d.modificacion || null,
        tipo: d.recomendacion.tipo,
        actividad: d.recomendacion.actividad,
        cuando: d.fecha,
        apoyos: d.recomendacion.tipo === 'apoyo' ? d.recomendacion.que : null,
        estado: e?.estado ?? 'sin_medida',
        antes: e?.antes ?? null,
        despues: e?.despues ?? null,
        aplicada: e?.aplicada ?? null,
        limitaciones: [
          'Antes y después no prueba que la estrategia causara el cambio (maduración, práctica, otras terapias, el día).',
          ...(e?.aplicada === false ? ['Las sesiones posteriores no siguieron la estrategia tal cual.'] : []),
          ...(e?.estado === 'pendiente' ? [e.texto] : []),
        ],
      };
    });
}

// Informe longitudinal: secciones con cada línea marcada como hecho o interpretación.
export function informeLongitudinal({ codigo, analisis, mapa, guardado, ahora = Date.now() }) {
  const p = analisis.perfil;
  const hecho = (texto) => ({ tipo: 'hecho', texto });
  const interp = (texto) => ({ tipo: 'interpretacion', texto });
  const trabajadas = p.habilidades.filter((h) => (h.n ?? 0) > 0);
  const fechas = p.sesiones.map((s) => s.fecha).filter(Boolean);
  const secciones = [];
  secciones.push({ titulo: 'Resumen', lineas: [hecho(`${p.sesiones.length} sesiones${fechas.length ? `, del ${new Date(Math.min(...fechas)).toLocaleDateString('es-MX')} al ${new Date(Math.max(...fechas)).toLocaleDateString('es-MX')}` : ''}.`), hecho(`${trabajadas.length} habilidades con respuestas registradas.`), interp(`${trabajadas.filter((h) => ['dominio_estadistico', 'consolidada'].includes(h.estado)).length} con evidencia consistente en la tarea (criterio A9 y seguimiento por ensayo).`)] });
  secciones.push({ titulo: 'Objetivos', lineas: guardado.objetivos.length ? guardado.objetivos.map((o) => { const ev = evolucionObjetivo(o, { obs: p.observaciones, decisiones: guardado.decisiones, plan: guardado.plan, perfil: p }); return hecho(`${o.descripcion} (${o.estado}): ${ev.evidencia.n} respuestas sin apoyo en ${ev.sesiones} sesiones desde ${new Date(o.creado).toLocaleDateString('es-MX')}${ev.evidencia.p !== null ? `, ${pct(ev.evidencia.p)}` : ''}.`); }) : [hecho('Sin objetivos registrados.')] });
  const evidencia = [];
  const tendencias = [];
  const retencion = [];
  const generalizacion = [];
  for (const h of trabajadas) {
    const def = mapa.habilidades.find((x) => x.id === h.id);
    const serie = serieHabilidad(def, p.observaciones);
    const t = tendenciaDe(serie);
    const r = retencionesDe(serie);
    const g = generalizacionDe(def, serie, guardado.registros ?? []);
    evidencia.push(hecho(`${h.nombre}: ${h.a ?? 0} de ${h.n} aciertos sin apoyo en ${h.sesiones} sesiones.`));
    tendencias.push(t.estado === 'insuficiente' ? hecho(`${h.nombre}: ${t.texto}`) : interp(`${h.nombre}: ${t.texto}`));
    retencion.push(r.controles.length ? hecho(`${h.nombre}: ${r.controles.map((c) => `tras ${c.dias} días, ${pct(c.p)} (${c.n} respuestas)`).join('; ')}. Repeticiones inmediatas aparte: ${r.inmediatas}.`) : hecho(`${h.nombre}: ${r.texto}`));
    generalizacion.push(g.estado === 'solo_misma_tarea' ? hecho(`${h.nombre}: ${g.texto}`) : interp(`${h.nombre}: ${g.fuentes.map((f) => (f.n ? `${f.etiqueta} ${pct(f.p)} (n ${f.n})` : `${f.etiqueta}: ${f.nivel ?? ''}`)).join('; ')}.`));
  }
  secciones.push({ titulo: 'Evidencia', lineas: evidencia.length ? evidencia : [hecho('Sin respuestas registradas.')] });
  secciones.push({ titulo: 'Tendencias', lineas: tendencias.length ? tendencias : [hecho('Sin datos suficientes.')] });
  secciones.push({ titulo: 'Retención', lineas: retencion.length ? retencion : [hecho('Sin datos suficientes.')] });
  secciones.push({ titulo: 'Generalización', lineas: generalizacion.length ? generalizacion : [hecho('Sin datos suficientes.')] });
  secciones.push({ titulo: 'Calidad de los datos', lineas: analisis.anomalias.length ? analisis.anomalias.map((a) => hecho(`${a.sesion_id} · ${a.actividad}: ${a.motivos.join(', ')}.`)) : [hecho('Ninguna sesión marcada por calidad del dato.')] });
  secciones.push({ titulo: 'Recomendaciones del sistema', lineas: [...analisis.recomendaciones, ...(analisis.oportunidades?.alternativas ?? [])].slice(0, 6).map((r) => interp(`${r.que} (${r.regla}; incertidumbre ${r.incertidumbre?.nivel}).`)) });
  secciones.push({ titulo: 'Limitaciones', lineas: [hecho('Describe el desempeño en tareas de la tableta; no es una evaluación ni un diagnóstico.'), hecho('Los umbrales, reglas y el mapa de habilidades son propuestas sin revisión de especialistas ni validación con niños.'), hecho('Las comparaciones antes y después no permiten atribuir causas.'), hecho('Los registros fuera de la tableta son observaciones del profesional o de la familia, no mediciones estandarizadas.')] });
  return { titulo: `Informe longitudinal · ${codigo}`, fecha: ahora, version: analisis.version, secciones };
}

export const NATURALEZA = { hecho: 'Hecho observado o medido', interpretacion: 'Interpretación del sistema' };
