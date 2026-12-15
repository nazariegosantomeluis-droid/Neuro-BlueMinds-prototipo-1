// Tareas del asistente educativo con IA (etapa 8C; docs/architecture/generative-education-ai.md).
// Lógica pura, compartida por la tableta y por el intermediario (docs/servidor/redactor/nucleo.mjs).
//
// Evoluciona el redactor (src/modelos/redactor.js): mismo intermediario, misma limpieza de claves
// prohibidas y la misma regla de no mandar identificadores. Lo nuevo:
// - Diez tareas educativas con datos ESTRUCTURADOS del sistema (nunca texto libre del profesional ni
//   fechas: las sesiones van numeradas y los días como intervalos).
// - Salida en JSON con bloques tipados (observación, dato, interpretación, propuesta, contenido
//   generado, evidencia externa) para que la pantalla los distinga.
// - Verificación de la salida: números que no están en la entrada, actividades o recursos que no
//   existen y lenguaje clínico se marcan o se rechazan. La IA no puede inventar resultados.
// - Las propuestas nunca se ejecutan: se revisan y, si aplica, pasan por las reglas del motor o por
//   la verificación de variantes.
import { limpiar as limpiarRedactor } from '../modelos/redactor.js';

export const TIPOS_BLOQUE = Object.freeze({
  observacion: 'Observación registrada',
  dato: 'Dato cuantitativo',
  interpretacion: 'Interpretación',
  propuesta: 'Propuesta para revisar',
  generado: 'Contenido generado',
  evidencia_externa: 'Evidencia externa (sin verificar)',
});

// usaNino: la tarea manda datos (sin identificadores) del niño → pide su consentimiento para IA.
// local: hay una versión sin IA (determinista) que la pantalla ofrece siempre.
export const TAREAS_EDUCATIVAS = Object.freeze({
  explicar_recomendacion: { titulo: 'Explicar una recomendación', usaNino: true, local: true, maxTokens: 500, texto: 'Explica en lenguaje sencillo, para el profesional, por qué el sistema propone esta recomendación, con qué datos y con qué incertidumbre. No agregues razones que no estén en la entrada.' },
  resumir_sesiones: { titulo: 'Resumir las sesiones recientes', usaNino: true, local: true, maxTokens: 600, texto: 'Resume las sesiones recientes por actividad: respuestas, aciertos sin apoyo, omisiones, calidad y apoyo. Describe; no califiques.' },
  proponer_actividades: { titulo: 'Proponer actividades', usaNino: true, local: false, maxTokens: 700, texto: 'Propón de 1 a 3 actividades del catálogo dado (solo sus identificadores) que podrían servir para las habilidades dadas, con la razón de cada una. Son propuestas para que el profesional decida.' },
  variantes: { titulo: 'Crear variantes de una actividad', usaNino: false, local: true, maxTokens: 900, texto: 'Propón de 1 a 3 variantes de la actividad usando solo los recursos dados. Cambia la presentación (estímulos, consigna, contexto), nunca el objetivo, la corrección, el registro ni las bandas. Devuelve "propuestas": [{"titulo","cambios","justificacion"}].' },
  adaptar_instrucciones: { titulo: 'Adaptar instrucciones', usaNino: false, local: false, maxTokens: 500, texto: 'Propón de 2 a 4 versiones de la consigna, más cortas y concretas, adecuadas a las formas de comunicación dadas. No cambies lo que la tarea pide hacer.' },
  apoyos_visuales: { titulo: 'Proponer apoyos visuales', usaNino: false, local: false, maxTokens: 500, texto: 'Propón apoyos visuales (por ejemplo, secuencias, tarjetas de primero-después) para la actividad, usando solo recursos de la lista. Explica para qué sirve cada uno.' },
  plan_educativo: { titulo: 'Borrador de plan educativo', usaNino: true, local: false, maxTokens: 900, texto: 'Organiza un borrador de plan para revisión: objetivos activos (por habilidad), lo que muestran los datos, qué observar y qué podría evaluarse después. No fijes objetivos nuevos: sugiérelos como propuesta.' },
  oportunidades_generalizacion: { titulo: 'Oportunidades de generalización', usaNino: true, local: true, maxTokens: 600, texto: 'Propón situaciones cotidianas en las que el profesional o la familia podrían observar las habilidades con dominio en la tarea, según los contextos ya registrados. Son propuestas para observar, no tareas para el niño.' },
  informe_longitudinal: { titulo: 'Redactar el informe longitudinal', usaNino: true, local: true, maxTokens: 1000, texto: 'Redacta el informe a partir de sus líneas. Conserva para cada bloque si es hecho (observacion o dato) o interpretación. No agregues contenido.' },
  interpretar_patrones: { titulo: 'Ayudar a interpretar patrones', usaNino: true, local: true, maxTokens: 700, texto: 'Para cada patrón dado (tendencias, retención, calidad), ofrece dos o tres lecturas posibles, incluidas las que no atribuyen el cambio al niño (práctica, día, entorno). Marca todo como interpretación y di qué dato ayudaría a distinguirlas.' },
});

export const INSTRUCCIONES_EDUCATIVAS = [
  'Eres el asistente educativo de AutiPal (Neuro-BlueMinds), una herramienta de apoyo y medición para profesionales que trabajan con niños autistas de 4 a 10 años. Respondes en español de México.',
  'Reglas obligatorias:',
  '1. Usa solo los datos de la entrada. No inventes números, sesiones, normas, percentiles, estudios ni comparaciones con otros niños. Si los datos no alcanzan, responde {"suficiente": false, "motivo": "..."}.',
  '2. Responde SOLO un objeto JSON: {"suficiente": true, "bloques": [{"tipo": "observacion|dato|interpretacion|propuesta|generado|evidencia_externa", "texto": "...", "apoyo": ["claves de la entrada que lo sostienen"]}]}. Máximo 10 bloques de hasta 80 palabras.',
  '3. «observacion» y «dato» solo repiten lo que dice la entrada. Lo que infieres es «interpretacion». Lo que sugieres hacer es «propuesta». Texto nuevo (consignas, historias) es «generado». Si mencionas conocimiento general, es «evidencia_externa» y debes decir que no está verificado aquí.',
  '4. No diagnostiques, no etiquetes al niño, no uses lenguaje de déficit, de puntaje ni de cura. La velocidad no es competencia. Un error no es falta de capacidad. Una correlación no es una causa.',
  '5. No propongas cambios dentro de una sesión ni decisiones automáticas: todo lo revisa el profesional. Nunca te diriges al niño.',
  '6. Haz solo la tarea indicada.',
].join('\n');

const PROHIBIDO = /diagn[oó]stic|trastorno|d[eé]ficit|\bcura\b|curar|retraso mental|coeficiente intelectual|\bCI\b|anormal|severidad|grave del niño/i;
const MAXIMO_TEXTO = 300;
const MAXIMO_BYTES = 24 * 1024;

// Limpieza de la entrada educativa: las mismas claves prohibidas del redactor (código, fechas,
// notas, nombres, descripciones…) y textos cortos. La aplica la tableta y la repite el intermediario.
export function limpiarEducativo(v, profundidad = 0) {
  if (profundidad > 8) return null;
  if (typeof v === 'string') return v.length <= MAXIMO_TEXTO ? v : v.slice(0, MAXIMO_TEXTO);
  if (Array.isArray(v)) return v.slice(0, 60).map((x) => limpiarEducativo(x, profundidad + 1));
  if (v && typeof v === 'object') {
    const base = limpiarRedactor(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'string' ? 0 : x])));
    return Object.fromEntries(Object.keys(base ?? {}).map((k) => [k, limpiarEducativo(v[k], profundidad + 1)]));
  }
  return limpiarRedactor(v);
}

export const tamano = (x) => new TextEncoder().encode(JSON.stringify(x)).length;
export const dentroDelLimite = (x) => tamano(x) <= MAXIMO_BYTES;

// Oculta en los textos del sistema lo que escribió el profesional (descripciones de objetivos).
export function ocultarTextoLibre(texto, libres = []) {
  let t = String(texto ?? '');
  for (const l of libres.filter((x) => x && x.length >= 3)) t = t.split(l).join('[objetivo del profesional]');
  return t;
}

const pct = (x) => (x === null || x === undefined ? null : Math.round(100 * x));

// ---------- Entradas por tarea (solo datos estructurados del sistema) ----------
// fuentes: { analisis, mapa, guardado, fichas, recomendacion, actividad, recursos, informe }
export function construirEntrada(tarea, f) {
  const libres = (f.guardado?.objetivos ?? []).flatMap((o) => [o.descripcion, o.criterio, o.apoyos]);
  const ocultar = (t) => ocultarTextoLibre(t, libres);
  const p = f.analisis?.perfil;
  const habilidades = () => (p?.habilidades ?? []).filter((h) => (h.n ?? 0) > 0).map((h) => ({ habilidad: h.id, titulo: f.mapa.habilidades.find((x) => x.id === h.id)?.nombre, estado: h.estado, respuestas: h.n, aciertos: h.a, sesiones: h.sesiones, ic: h.ic?.map(pct), retencion: h.retencion ? { dias: h.retencion.dias, sostenida: h.retencion.sostenida } : null, generalizacion: h.generalizacion?.estado ?? null }));
  const sesiones = () => {
    const obs = p?.observaciones ?? [];
    const ids = [...new Set(obs.map((o) => o.sesion_id))];
    return obs.filter((o) => ids.indexOf(o.sesion_id) >= ids.length - 5).map((o) => ({ sesion: ids.indexOf(o.sesion_id) + 1, actividad: o.actividad, banda: o.banda, respuestas: o.n, aciertos_sin_apoyo: o.aciertosSinApoyo, sin_apoyo: o.nSinApoyo, omisiones: o.omisiones, ensayos: o.ensayos, calidad: o.calidad, con_apoyo: o.conApoyo, resumida: o.resumida }));
  };
  const comunicacion = f.guardado?.contexto?.comunicacion ?? [];
  switch (tarea) {
    case 'explicar_recomendacion': {
      const r = f.recomendacion;
      return { recomendacion: { tipo: r.tipo, regla: r.regla, propuesta: ocultar(r.que), razon: ocultar(r.porque), datos: (r.datos ?? []).map((d) => ({ etiqueta: d.etiqueta, valor: ocultar(String(d.valor)), procedencia: d.tipo })), incertidumbre: r.incertidumbre, esperado: r.esperado, evaluacion: r.evaluacion?.criterio, fundamento: r.fundamento } };
    }
    case 'resumir_sesiones':
      return { sesiones: sesiones() };
    case 'proponer_actividades':
      return { habilidades: habilidades(), catalogo: Object.values(f.fichas ?? {}).filter((x) => x.bandas?.length).map((x) => ({ actividad: x.id, titulo: x.nombre })), brechas: (f.analisis?.cobertura ?? []).filter((c) => c.estado === 'brecha').map((c) => c.dominio) };
    case 'variantes':
      return { actividad: { actividad: f.actividad.id, titulo: f.actividad.nombre, objetivo: f.actividad.objetivo, tipo: f.actividad.tipo, bandas: f.actividad.bandas }, objetivo_variante: String(f.objetivoVariante ?? '').slice(0, 200), recursos: (f.recursos ?? []).slice(0, 60).map((r) => ({ ruta: r.ruta, titulo: r.nombre, categoria: r.categoria })) };
    case 'adaptar_instrucciones':
      return { actividad: { actividad: f.actividad.id, titulo: f.actividad.nombre, consigna: f.actividad.instrucciones ?? f.actividad.mecanica ?? '' }, comunicacion };
    case 'apoyos_visuales':
      return { actividad: { actividad: f.actividad.id, titulo: f.actividad.nombre, consigna: f.actividad.instrucciones ?? f.actividad.mecanica ?? '' }, comunicacion, recursos: (f.recursos ?? []).slice(0, 40).map((r) => ({ ruta: r.ruta, titulo: r.nombre })) };
    case 'plan_educativo':
      return { habilidades: habilidades(), objetivos_activos: (f.guardado?.objetivos ?? []).filter((o) => o.estado === 'activo').map((o) => ({ habilidad: o.habilidad, actividades: o.actividades })), alternativas: (f.analisis?.oportunidades?.alternativas ?? []).map((a) => ({ oportunidad: a.oportunidad, habilidad: a.habilidad, actividad: a.actividad, propuesta: ocultar(a.que) })) };
    case 'oportunidades_generalizacion':
      return { habilidades: habilidades().filter((h) => ['dominio_estadistico', 'consolidada'].includes(h.estado)), contextos_registrados: (f.guardado?.registros ?? []).filter((g) => g.tipo === 'generalizacion').map((g) => ({ habilidad: g.habilidad, contexto: g.contexto, fuente: g.fuente, apoyo: g.apoyo })), comunicacion };
    case 'informe_longitudinal':
      return { secciones: (f.informe?.secciones ?? []).map((s) => ({ titulo: s.titulo, lineas: s.lineas.map((l) => ({ naturaleza: l.tipo, texto: ocultar(l.texto) })) })) };
    case 'interpretar_patrones':
      return { patrones: f.patrones ?? [] };
    default:
      throw new Error(`Tarea desconocida: ${tarea}.`);
  }
}

// ---------- Verificación de la salida ----------
const numerosDe = (s) => (String(s).match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number(n.replace(',', '.')));

export function permitidos(entrada) {
  const set = new Set();
  const visitar = (v) => {
    if (typeof v === 'number' && Number.isFinite(v)) {
      set.add(v);
      set.add(Math.round(v));
      set.add(Math.round(v * 100));
      set.add(Math.round(v * 1000) / 10);
    } else if (typeof v === 'string') for (const n of numerosDe(v)) set.add(n);
    else if (Array.isArray(v)) v.forEach(visitar);
    else if (v && typeof v === 'object') Object.values(v).forEach(visitar);
  };
  visitar(entrada);
  for (const n of [0, 1, 2, 3, 4, 5, 10, 100]) set.add(n);
  return set;
}

// Devuelve { ok, bloques, propuestas, avisos, motivo }. Un bloque de observación o dato con un número
// que no está en la entrada se rechaza; en los demás tipos se marca «no verificado».
export function verificarSalida(tarea, texto, entrada, { actividadesValidas = [] } = {}) {
  let j;
  try {
    const crudo = String(texto ?? '').trim().replace(/^```(?:json)?\s*|```$/g, '');
    j = JSON.parse(crudo);
  } catch {
    return { ok: false, motivo: 'La respuesta no es el JSON esperado; no se muestra.' };
  }
  if (j?.suficiente === false) return { ok: true, insuficiente: true, motivo: String(j.motivo ?? 'Los datos no alcanzan.').slice(0, 300), bloques: [], avisos: [] };
  if (!Array.isArray(j?.bloques)) return { ok: false, motivo: 'La respuesta no trae bloques.' };
  const ok = permitidos(entrada);
  const avisos = [];
  const bloques = [];
  for (const b of j.bloques.slice(0, 12)) {
    if (!TIPOS_BLOQUE[b?.tipo] || typeof b.texto !== 'string') {
      avisos.push('Se descartó un bloque sin tipo válido.');
      continue;
    }
    const t = b.texto.slice(0, 700);
    if (PROHIBIDO.test(t)) {
      avisos.push('Se descartó un bloque con lenguaje clínico o diagnóstico.');
      continue;
    }
    const ajenos = numerosDe(t).filter((n) => !ok.has(n));
    if (ajenos.length && (b.tipo === 'observacion' || b.tipo === 'dato')) {
      avisos.push(`Se descartó un ${TIPOS_BLOQUE[b.tipo].toLowerCase()} con números que no están en los datos (${ajenos.slice(0, 3).join(', ')}).`);
      continue;
    }
    const actividades = (t.match(/ACT-\d{2}/g) ?? []).filter((a) => actividadesValidas.length && !actividadesValidas.includes(a));
    if (actividades.length) {
      avisos.push(`Se descartó un bloque que menciona actividades que no existen (${actividades.join(', ')}).`);
      continue;
    }
    bloques.push({ tipo: b.tipo, texto: t, apoyo: Array.isArray(b.apoyo) ? b.apoyo.slice(0, 6).map(String) : [], verificado: ajenos.length === 0 });
  }
  const propuestas = tarea === 'variantes' && Array.isArray(j.propuestas) ? j.propuestas.slice(0, 3).filter((x) => x && typeof x.titulo === 'string' && x.cambios && typeof x.cambios === 'object') : [];
  if (!bloques.length && !propuestas.length) return { ok: false, motivo: 'Ningún bloque pasó la verificación.', avisos };
  return { ok: true, bloques, propuestas, avisos };
}
