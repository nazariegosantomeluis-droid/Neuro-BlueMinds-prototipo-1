// Redactor con IA generativa (tanda 15, modo clínico; decisión de Luis, 8 dic 2026).
//
// Pide a un servicio de lenguaje un borrador en prosa de los resultados de los modelos de un niño,
// para que el terapeuta lo revise. Reglas:
// - Apagado por defecto. Lo configura un administrador (dirección del servicio, modelo y clave) y la
//   configuración se guarda cifrada en el almacén de la tableta.
// - Nunca en el modo de estudio: ahí el panel solo usa plantillas fijas (Arquitectura 8.3).
// - Solo sale un resumen numérico sin el código del niño, sin fechas y sin texto libre del terapeuta
//   (RNF-07). Lo que se manda se muestra antes de mandarlo.
// - El borrador se muestra aparte, marcado como generado por IA, y no se guarda en el registro: las
//   frases fijas del panel siguen siendo la fuente.
// El servicio debe aceptar el formato de chat por mensajes (rol «system» y rol «user») por HTTPS. Se
// recomienda que sea un servidor del consultorio que haga de intermediario y guarde la clave.
export const CLAVE_REDACTOR = 'nbm.redactor';

export const INSTRUCCIONES = [
  'Eres un asistente que redacta, en español de México, un borrador breve para un terapeuta a partir de resultados numéricos de una plataforma de medición en tableta para niños autistas de 4 a 10 años.',
  'Reglas obligatorias:',
  '1. Usa solo los números y etiquetas que recibes. No inventes datos, normas, percentiles ni comparaciones con otros niños.',
  '2. Di siempre la incertidumbre (intervalo) y cuántos datos hay. Si algo no está disponible, dilo y di por qué.',
  '3. No diagnostiques, no etiquetes al niño, no uses lenguaje de déficit ni de puntaje. No digas «progreso», «retroceso», «mejoró», «empeoró» ni «sin cambio»: describe lo que se midió.',
  '4. No recomiendes tratamientos ni cambios de intervención. Puedes sugerir qué observar en la próxima sesión.',
  '5. Los modelos son descriptivos y algunos son propuestas sin validar (dilo cuando lo indique el resumen).',
  '6. Máximo 180 palabras, en párrafos cortos, sin títulos.',
].join('\n');

// Resumen que sale de la tableta: solo números y etiquetas de los modelos, sin identificadores.
export function resumenParaRedactar({ edadMeses = null, sesiones = 0, resultados = {} }) {
  const limpiar = (v) => {
    if (v === null || v === undefined) return v;
    if (Array.isArray(v)) return v.map(limpiar);
    if (typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => !/codigo|sesion_id|fecha|nota|comentario|dispositivo|persona/i.test(k)).map(([k, x]) => [k, limpiar(x)]));
    return typeof v === 'number' ? Math.round(v * 1000) / 1000 : v;
  };
  return { edad_meses: edadMeses, sesiones, resultados: limpiar(resultados) };
}

export const configuracionValida = (c) => Boolean(c && c.activo && /^https:\/\/[^\s]+$/.test(c.url ?? '') && c.modelo);

// Pide el borrador. fetch se inyecta (pruebas). Devuelve { texto } o lanza un error legible.
export async function pedirBorrador({ config, resumen, modo, fetch = globalThis.fetch }) {
  if (modo === 'estudio') throw new Error('En el modo de estudio el redactor con IA no se usa.');
  if (!configuracionValida(config)) throw new Error('El redactor con IA no está configurado (Ajustes → Personas y tableta).');
  const respuesta = await fetch(config.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(config.clave ? { Authorization: `Bearer ${config.clave}` } : {}) },
    body: JSON.stringify({ model: config.modelo, temperature: 0.2, max_tokens: 600, messages: [{ role: 'system', content: INSTRUCCIONES }, { role: 'user', content: JSON.stringify(resumen) }] }),
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
  });
  if (!respuesta.ok) throw new Error(`El servicio respondió ${respuesta.status}.`);
  const j = await respuesta.json();
  const texto = j?.choices?.[0]?.message?.content ?? (Array.isArray(j?.content) ? j.content.map((c) => c.text ?? '').join('') : null) ?? j?.texto ?? null;
  if (!texto || typeof texto !== 'string') throw new Error('La respuesta del servicio no trae texto.');
  return { texto: texto.trim() };
}

export async function leerConfiguracion(storage) {
  try {
    return JSON.parse((await storage.getItem?.(CLAVE_REDACTOR)) ?? 'null');
  } catch {
    return null;
  }
}
