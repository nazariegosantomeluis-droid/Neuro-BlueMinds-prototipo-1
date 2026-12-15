// Redactor con IA generativa (tanda 15; reforzado en la etapa 1, hallazgos E-01 y E-02).
//
// Pide un borrador en prosa de los resultados de los modelos de un niño, para que el terapeuta lo
// revise. AutiPal funciona completa sin él: es una capa opcional de redacción, nunca controla una
// sesión ni escribe en el registro.
//
// Reglas:
// - La tableta NUNCA guarda ni manda la clave del servicio de IA. Habla solo con un servidor
//   intermediario (del consultorio o de Neuro-BlueMinds) que guarda la clave, fija las instrucciones
//   y el modelo, vuelve a limpiar lo que recibe y limita el uso (referencia: docs/servidor/redactor/).
// - La dirección del intermediario se publica con la aplicación (config/redactor.json) y es el único
//   sitio externo que la política de seguridad del contenido deja contactar
//   (`node tools/redactor-origen.mjs https://…`). Sin intermediario publicado, el redactor no existe.
// - Apagado por defecto: el administrador lo activa en «Personas y tableta». Puede guardar un código
//   de acceso del consultorio (lo emite el intermediario; no es la clave del servicio de IA), cifrado
//   en el almacén.
// - Nunca en el modo de estudio: ahí el panel solo usa plantillas fijas (Arquitectura 8.3).
// - Solo sale un resumen numérico sin el código del niño, sin fechas y sin texto libre (RNF-07). Lo
//   que se manda se muestra antes de mandarlo.
// - El borrador se muestra aparte, marcado como borrador asistido por IA, y no se guarda en el
//   registro: las frases fijas del panel siguen siendo la fuente.
export const CLAVE_REDACTOR = 'nbm.redactor';

// Tareas que el intermediario sabe hacer (las instrucciones de cada una viven en el intermediario).
// Etapa 5: tareas fijas. Cada una dice qué datos necesita (`usa`); solo esos salen de la tableta.
//   resultados: los modelos de cada actividad; series: indicadores por sesión con intervalo y banda;
//   periodos: medianas de la primera y la segunda mitad de las sesiones; condiciones: comparaciones
//   n-de-1 cerradas (diferencia, intervalo, p y bloques).
export const DEFINICION_TAREAS = {
  informe: { nombre: 'Informe descriptivo', texto: 'Redacta un informe descriptivo breve de los resultados de los modelos.', usa: ['resultados'] },
  tendencias: { nombre: 'Resumen de lo observado en las sesiones', texto: 'Resume cómo se movió cada indicador a lo largo de las sesiones, con sus intervalos y su posición frente a la variación habitual. Un punto fuera de la banda en una sola sesión no es un cambio.', usa: ['series'] },
  indicadores: { nombre: 'Qué mide cada indicador', texto: 'Explica en lenguaje sencillo qué mide cada indicador presente y cómo leer su valor, sin interpretar al niño.', usa: ['series'] },
  incertidumbre: { nombre: 'Explicar la incertidumbre', texto: 'Explica qué tan seguros son estos números: los intervalos, cuántos datos hay y qué no está disponible y por qué.', usa: ['resultados', 'series'] },
  periodos: { nombre: 'Comparar periodos', texto: 'Compara la primera y la segunda mitad de las sesiones con las medianas dadas, sin decir que hubo mejoría o deterioro; di cuántas sesiones tiene cada periodo.', usa: ['periodos'] },
  condiciones: { nombre: 'Diferencias entre condiciones', texto: 'Describe las diferencias entre condiciones de la tarea (n-de-1) con su intervalo y valor p. Aclara que comparar condiciones de una tarea no prueba que una intervención funcione.', usa: ['condiciones'] },
  reunion: { nombre: 'Hallazgos para la reunión clínica', texto: 'Organiza los hallazgos en una lista breve para una reunión clínica: qué se midió, qué se observó con su incertidumbre y qué no se puede decir todavía.', usa: ['resultados', 'series', 'condiciones'] },
  preguntas: { nombre: 'Preguntas para el terapeuta', texto: 'Propón de 3 a 5 preguntas que el terapeuta podría considerar al observar las próximas sesiones. No son recomendaciones ni cambios de intervención.', usa: ['series', 'condiciones'] },
};
export const TAREAS = Object.fromEntries(Object.entries(DEFINICION_TAREAS).map(([k, t]) => [k, t.texto]));

// Instrucciones fijas del intermediario de referencia. Se exportan para que el intermediario y las
// pruebas usen el mismo texto; la tableta no las manda.
export const INSTRUCCIONES = [
  'Eres un asistente que redacta, en español de México, un borrador breve para un terapeuta a partir de resultados numéricos de una plataforma de medición en tableta para niños autistas de 4 a 10 años.',
  'Reglas obligatorias:',
  '1. Usa solo los números y etiquetas que recibes. No inventes datos, normas, percentiles ni comparaciones con otros niños.',
  '2. Di siempre la incertidumbre (intervalo) y cuántos datos hay. Si algo no está disponible, dilo y di por qué.',
  '3. No diagnostiques, no etiquetes al niño, no uses lenguaje de déficit ni de puntaje. No digas «progreso», «retroceso», «mejoró», «empeoró» ni «sin cambio»: describe lo que se midió.',
  '4. No recomiendes tratamientos ni cambios de intervención. Puedes sugerir qué observar en la próxima sesión.',
  '5. Los modelos son descriptivos y algunos son propuestas sin validar (dilo cuando lo indique el resumen). Una correlación no es una causa.',
  '6. Máximo 180 palabras, en párrafos cortos, sin títulos.',
  '7. Recibes una tarea y un resumen. Haz solo esa tarea. Si el resumen no trae los datos que la tarea necesita, dilo en una oración y no los inventes.',
  '8. Cuando la tarea pide preguntas o una lista, puedes usar una lista corta; cada pregunta es para observar, no para cambiar la intervención.',
].join('\n');

const PROHIBIDAS = /codigo|sesion_id|fecha|nota|comentario|dispositivo|persona|nombre|descripcion|inicio|fin$/i;
const MAXIMO_TEXTO = 80;

// Resumen que sale de la tableta: solo números, booleanos y etiquetas cortas de los modelos, sin
// identificadores ni texto libre. El intermediario lo vuelve a limpiar con esta misma función.
export function limpiar(v) {
  if (v === null || v === undefined) return v ?? null;
  if (Array.isArray(v)) return v.map(limpiar);
  if (typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => !PROHIBIDAS.test(k)).map(([k, x]) => [k, limpiar(x)]));
  if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null;
  if (typeof v === 'string') return v.length <= MAXIMO_TEXTO ? v : v.slice(0, MAXIMO_TEXTO);
  return typeof v === 'boolean' ? v : null;
}

// Medianas de la primera y la segunda mitad de las sesiones de cada serie (con 4 o más sesiones con
// dato). Solo números: el intermediario y el servicio de IA no calculan nada.
export function periodosDeSeries(series) {
  const med = (xs) => {
    const o = [...xs].sort((a, b) => a - b);
    const k = Math.floor(o.length / 2);
    return o.length % 2 ? o[k] : (o[k - 1] + o[k]) / 2;
  };
  const out = {};
  for (const [a, porId] of Object.entries(series?.actividades ?? {})) {
    for (const [id, puntos] of Object.entries(porId)) {
      const con = puntos.filter((p) => Number.isFinite(p.valor));
      if (con.length < 4) continue;
      const mitad = Math.floor(con.length / 2);
      const [p1, p2] = [con.slice(0, mitad), con.slice(mitad)];
      (out[a] ??= {})[id] = {
        primera: { sesiones: [p1[0].sesion, p1.at(-1).sesion], n_sesiones: p1.length, mediana: med(p1.map((p) => p.valor)) },
        segunda: { sesiones: [p2[0].sesion, p2.at(-1).sesion], n_sesiones: p2.length, mediana: med(p2.map((p) => p.valor)) },
      };
    }
  }
  return out;
}

// Series compactas para el redactor: sesión, valor, intervalo, n y lado fuera de la banda.
const seriesCompactas = (series) =>
  Object.fromEntries(
    Object.entries(series?.actividades ?? {}).map(([a, porId]) => [
      a,
      Object.fromEntries(
        Object.entries(porId).map(([id, puntos]) => [
          id,
          puntos.filter((p) => Number.isFinite(p.valor)).map((p) => ({ sesion: p.sesion, valor: p.valor, ic: [p.inferior, p.superior], n: p.n, banda: p.banda ? [p.banda.minimo, p.banda.maximo] : null, fuera_de_banda: p.fuera ?? null })),
        ]),
      ),
    ]),
  );

// Resumen de lo que sale de la tableta para una tarea: solo las partes que la tarea usa.
// fuentes: { resultados, series, condiciones }.
export function resumenParaRedactar({ edadMeses = null, sesiones = 0, resultados = {}, series = null, condiciones = null, tarea = 'informe' }) {
  const usa = new Set(DEFINICION_TAREAS[tarea]?.usa ?? ['resultados']);
  const r = { tarea_titulo: DEFINICION_TAREAS[tarea]?.nombre ?? tarea, edad_meses: edadMeses, sesiones };
  if (usa.has('resultados')) r.resultados = limpiar(resultados);
  if (usa.has('series')) r.indicadores_por_sesion = limpiar(seriesCompactas(series));
  if (usa.has('periodos')) r.periodos = limpiar(periodosDeSeries(series));
  if (usa.has('condiciones')) r.condiciones = limpiar(condiciones ?? []);
  return r;
}

// Tareas con datos para hacerse (las demás se muestran deshabilitadas, con el motivo).
export function tareasDisponibles({ series = null, condiciones = null, resultados = {} } = {}) {
  const hay = {
    resultados: Object.keys(resultados ?? {}).length > 0,
    series: Object.keys(series?.actividades ?? {}).length > 0,
    periodos: Object.keys(periodosDeSeries(series)).length > 0,
    condiciones: (condiciones ?? []).length > 0,
  };
  const motivo = { resultados: 'todavía no hay modelos calculados', series: 'todavía no hay sesiones con indicadores', periodos: 'hacen falta 4 sesiones con indicadores', condiciones: 'no hay comparaciones n-de-1 cerradas' };
  return Object.fromEntries(
    Object.entries(DEFINICION_TAREAS).map(([k, t]) => {
      const falta = t.usa.find((u) => !hay[u]);
      // reunion y preguntas sirven con lo que haya; las demás necesitan todo lo que usan.
      const parcial = k === 'reunion' || k === 'preguntas';
      const ok = parcial ? t.usa.some((u) => hay[u]) : !falta;
      return [k, ok ? { disponible: true } : { disponible: false, motivo: motivo[falta ?? t.usa[0]] }];
    }),
  );
}

// Resultados de los planes n-de-1 cerrados de un niño, sin identificadores: pregunta, condiciones,
// actividad, diferencia, intervalo, p y bloques. resultadoDe: resultadoDelPlan (src/clinico/n-de-1.js).
export function condicionesParaRedactar(planes, { preguntas = [], resultadoDe }) {
  return (planes ?? [])
    .map((p) => ({ p, r: resultadoDe(p) }))
    .filter(({ r }) => r?.disponible)
    .map(({ p, r }) => {
      const q = preguntas.find((x) => x.id === p.pregunta);
      return { pregunta: q?.texto ?? p.pregunta, condiciones: q?.condiciones ?? null, actividad: p.actividad, diferencia: r.diferencia, ic: r.ic, p: r.p, bloques: r.bloques, aviso: 'Comparación de condiciones de la tarea, no prueba de un tratamiento' };
    });
}

// servicio: la dirección publicada en config/redactor.json; local: { activo, codigo } del almacén.
// Una dirección HTTPS (intermediario aparte) o la ruta /api/<nombre> del mismo origen (función de
// Cloudflare Pages del entorno de revisión, fase 2): la política connect-src 'self' ya la permite.
export const servicioValido = (servicio) => typeof servicio === 'string' && (/^https:\/\/[^\s/]+(\/[^\s]*)?$/.test(servicio) || /^\/api\/[a-z][a-z-]{0,40}$/.test(servicio));
export const configuracionValida = (servicio, local) => servicioValido(servicio) && Boolean(local?.activo);

// Pide el borrador al intermediario. fetch se inyecta (pruebas). Devuelve { texto } o lanza un error
// legible. Sin cabecera de autorización del servicio de IA: solo el código del consultorio, si hay.
// consentimiento: true solo si está registrado el consentimiento del niño para IA externa (fase 3); el
// servidor no manda datos de un niño a un proveedor externo sin esta declaración y su propia autorización.
export async function pedirBorrador({ servicio, local, resumen, tarea = 'informe', modo, fetch = globalThis.fetch, consentimiento = false }) {
  if (modo === 'estudio') throw new Error('En el modo de estudio el redactor con IA no se usa.');
  if (!TAREAS[tarea]) throw new Error(`Tarea desconocida: ${tarea}.`);
  if (!configuracionValida(servicio, local)) throw new Error('El redactor con IA no está activado (Ajustes → Personas y tableta).');
  const respuesta = await fetch(servicio, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(local.codigo ? { 'X-Codigo-Consultorio': local.codigo } : {}) },
    body: JSON.stringify({ tarea, resumen: limpiar(resumen), ...(consentimiento ? { consentimiento: { ia_externa: true, version: 1 } } : {}) }),
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
    cache: 'no-store',
  });
  if (!respuesta.ok) throw new Error(`El servidor del redactor respondió ${respuesta.status}.`);
  const j = await respuesta.json();
  if (!j || typeof j.texto !== 'string' || !j.texto.trim()) throw new Error('La respuesta del servidor no trae texto.');
  return { texto: j.texto.trim(), simulado: j.simulado === true };
}

export async function leerConfiguracion(storage) {
  try {
    const c = JSON.parse((await storage.getItem?.(CLAVE_REDACTOR)) ?? 'null');
    // Configuraciones de la tanda 15 traían dirección, modelo y clave: no se conservan.
    return c ? { activo: Boolean(c.activo), codigo: typeof c.codigo === 'string' ? c.codigo : '' } : null;
  } catch {
    return null;
  }
}
