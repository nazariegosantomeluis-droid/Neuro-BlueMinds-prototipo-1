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
export const TAREAS = { informe: 'Borrador descriptivo de los resultados' };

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

export function resumenParaRedactar({ edadMeses = null, sesiones = 0, resultados = {} }) {
  return { edad_meses: edadMeses, sesiones, resultados: limpiar(resultados) };
}

// servicio: la dirección publicada en config/redactor.json; local: { activo, codigo } del almacén.
export const servicioValido = (servicio) => typeof servicio === 'string' && /^https:\/\/[^\s/]+(\/[^\s]*)?$/.test(servicio);
export const configuracionValida = (servicio, local) => servicioValido(servicio) && Boolean(local?.activo);

// Pide el borrador al intermediario. fetch se inyecta (pruebas). Devuelve { texto } o lanza un error
// legible. Sin cabecera de autorización del servicio de IA: solo el código del consultorio, si hay.
export async function pedirBorrador({ servicio, local, resumen, tarea = 'informe', modo, fetch = globalThis.fetch }) {
  if (modo === 'estudio') throw new Error('En el modo de estudio el redactor con IA no se usa.');
  if (!TAREAS[tarea]) throw new Error(`Tarea desconocida: ${tarea}.`);
  if (!configuracionValida(servicio, local)) throw new Error('El redactor con IA no está activado (Ajustes → Personas y tableta).');
  const respuesta = await fetch(servicio, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(local.codigo ? { 'X-Codigo-Consultorio': local.codigo } : {}) },
    body: JSON.stringify({ tarea, resumen: limpiar(resumen) }),
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
    cache: 'no-store',
  });
  if (!respuesta.ok) throw new Error(`El servidor del redactor respondió ${respuesta.status}.`);
  const j = await respuesta.json();
  if (!j || typeof j.texto !== 'string' || !j.texto.trim()) throw new Error('La respuesta del servidor no trae texto.');
  return { texto: j.texto.trim() };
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
